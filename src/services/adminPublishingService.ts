import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  AdminAuditLogEntrySchema,
  AdminLessonSummarySchema,
  AdminLessonVersionSummarySchema,
  CreateLessonDraftInputSchema,
  CreateLessonDraftResponseSchema,
  PublishLessonVersionInputSchema,
  PublishLessonVersionResponseSchema,
  type AdminAuditLogEntry,
  type AdminLessonVersionSummary,
  type AdminLessonWithVersions,
  type AdminPublishingErrorCode,
  type AdminPublishingResult,
  type AdminPublishingWorkspace,
  type CreateLessonDraftInput,
  type CreateLessonDraftResponse,
  type PublishLessonVersionInput,
  type PublishLessonVersionResponse,
} from '../domain/adminPublishing';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import { findForbiddenPublicCurriculumKeys } from '../domain/curriculumSchema';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface AdminPublishingService {
  readonly checkIsAdmin: (
    userId: string,
  ) => Promise<AdminPublishingResult<boolean>>;
  readonly getAdminWorkspace: (
    userId: string,
  ) => Promise<AdminPublishingResult<AdminPublishingWorkspace>>;
  readonly createDraftFromPublished: (
    input: CreateLessonDraftInput,
  ) => Promise<AdminPublishingResult<CreateLessonDraftResponse>>;
  readonly publishLessonVersion: (
    input: PublishLessonVersionInput,
  ) => Promise<AdminPublishingResult<PublishLessonVersionResponse>>;
}

interface RoleRow {
  readonly id: number;
  readonly code: string;
}

interface UserRoleRow {
  readonly user_id: string;
  readonly role_id: number;
}

interface RpcLikeError {
  readonly code?: string;
  readonly hint?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

const USER_ID_SCHEMA = z.string().uuid();

const ROLES_SELECT_COLUMNS = 'id, code';
const USER_ROLES_SELECT_COLUMNS = 'user_id, role_id';
const LESSONS_SELECT_COLUMNS =
  'id, unit_id, sort_order, current_published_version_id, status';
const LESSON_VERSIONS_SELECT_COLUMNS =
  'id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, published_at, published_by, retired_at, created_at';
const AUDIT_LOGS_SELECT_COLUMNS =
  'id, actor_user_id, action, entity_type, entity_id, lesson_id, metadata, created_at';

const AUDIT_LOGS_LIMIT = 20;

const NETWORK_ERROR_MESSAGE_PATTERN =
  /failed to fetch|fetch failed|networkerror|network request failed|econnrefused|etimedout/i;

const KNOWN_P0001_HINTS: Readonly<Record<string, AdminPublishingErrorCode>> = {
  DRAFT_ALREADY_EXISTS: 'DRAFT_ALREADY_EXISTS',
  LESSON_VERSION_NOT_DRAFT: 'LESSON_VERSION_NOT_DRAFT',
  INCOMPLETE_DRAFT_EXERCISES: 'INCOMPLETE_DRAFT_EXERCISES',
  MISSING_REVIEW_LINKED_EXERCISES: 'MISSING_REVIEW_LINKED_EXERCISES',
};

function extractErrorInfo(error: unknown): RpcLikeError {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const record = error as Record<string, unknown>;
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    hint: typeof record.hint === 'string' ? record.hint : undefined,
    status: typeof record.status === 'number' ? record.status : undefined,
    name: typeof record.name === 'string' ? record.name : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  };
}

function isNetworkFailure(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true;
  }

  const info = extractErrorInfo(error);
  if (
    info.name === 'FetchError' ||
    info.name === 'AuthRetryableFetchError' ||
    info.code === 'request_timeout' ||
    info.status === 0
  ) {
    return true;
  }

  if (
    (info.code === undefined || info.code === '') &&
    info.message !== undefined &&
    NETWORK_ERROR_MESSAGE_PATTERN.test(info.message)
  ) {
    return true;
  }

  return false;
}

function mapAdminPublishingError(error: unknown): {
  readonly code: AdminPublishingErrorCode;
  readonly retryable: boolean;
} {
  if (isNetworkFailure(error)) {
    return { code: 'NETWORK_ERROR', retryable: true };
  }

  const info = extractErrorInfo(error);

  if (
    info.code === 'PGRST301' ||
    info.status === 401 ||
    info.hint === 'UNAUTHENTICATED'
  ) {
    return { code: 'UNAUTHENTICATED', retryable: false };
  }

  if (
    info.code === '42501' ||
    info.status === 403 ||
    info.hint === 'ADMIN_ROLE_REQUIRED'
  ) {
    return { code: 'FORBIDDEN', retryable: false };
  }

  if (info.code === 'P0002') {
    return { code: 'NOT_FOUND', retryable: false };
  }

  if (info.code === 'P0001') {
    const mappedHint =
      info.hint !== undefined ? KNOWN_P0001_HINTS[info.hint] : undefined;
    return {
      code: mappedHint ?? 'UNEXPECTED_ERROR',
      retryable: false,
    };
  }

  if (info.code === '22023') {
    return { code: 'INVALID_INPUT', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

function normalizeOptionalNote(
  value: string | null | undefined,
): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function createAdminPublishingService(
  clientProvider: BackendClientWrapper = backendClient,
): AdminPublishingService {
  const resolveClient = (): AdminPublishingResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<AdminPublishingErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const checkIsAdmin = async (
    userId: string,
  ): Promise<AdminPublishingResult<boolean>> => {
    if (!USER_ID_SCHEMA.safeParse(userId).success) {
      return createErrorResult('INVALID_INPUT', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }
    const client = clientResult.data;

    try {
      const [rolesRes, userRolesRes] = await Promise.all([
        client
          .from('roles')
          .select(ROLES_SELECT_COLUMNS)
          .eq('code', 'admin'),
        client
          .from('user_roles')
          .select(USER_ROLES_SELECT_COLUMNS)
          .eq('user_id', userId),
      ]);

      if (rolesRes.error) {
        const mapped = mapAdminPublishingError(rolesRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (userRolesRes.error) {
        const mapped = mapAdminPublishingError(userRolesRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const roleRows = (rolesRes.data ?? []) as RoleRow[];
      const userRoleRows = (userRolesRes.data ?? []) as UserRoleRow[];

      const adminRole = roleRows.find((role) => role.code === 'admin');
      if (!adminRole) {
        return createSuccessResult(false);
      }

      const hasAdminRole = userRoleRows.some(
        (row) => row.user_id === userId && row.role_id === adminRole.id,
      );
      return createSuccessResult(hasAdminRole);
    } catch (error: unknown) {
      const mapped = mapAdminPublishingError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const getAdminWorkspace = async (
    userId: string,
  ): Promise<AdminPublishingResult<AdminPublishingWorkspace>> => {
    const adminCheck = await checkIsAdmin(userId);
    if (!adminCheck.ok) {
      return adminCheck;
    }
    if (!adminCheck.data) {
      return createErrorResult('FORBIDDEN', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }
    const client = clientResult.data;

    try {
      const [lessonsRes, versionsRes, auditLogsRes] = await Promise.all([
        client
          .from('lessons')
          .select(LESSONS_SELECT_COLUMNS)
          .order('sort_order', { ascending: true }),
        client
          .from('lesson_versions')
          .select(LESSON_VERSIONS_SELECT_COLUMNS)
          .order('version_number', { ascending: false }),
        client
          .from('audit_logs')
          .select(AUDIT_LOGS_SELECT_COLUMNS)
          .order('created_at', { ascending: false })
          .limit(AUDIT_LOGS_LIMIT),
      ]);

      if (lessonsRes.error) {
        const mapped = mapAdminPublishingError(lessonsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }
      if (versionsRes.error) {
        const mapped = mapAdminPublishingError(versionsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }
      if (auditLogsRes.error) {
        const mapped = mapAdminPublishingError(auditLogsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const rawLessons = lessonsRes.data ?? [];
      const rawVersions = versionsRes.data ?? [];
      const rawAuditLogs = auditLogsRes.data ?? [];

      if (
        findForbiddenPublicCurriculumKeys(rawLessons).length > 0 ||
        findForbiddenPublicCurriculumKeys(rawVersions).length > 0 ||
        findForbiddenPublicCurriculumKeys(rawAuditLogs).length > 0
      ) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const versionsByLessonId = new Map<string, AdminLessonVersionSummary[]>();
      for (const rawVersion of rawVersions) {
        const parsedVersion =
          AdminLessonVersionSummarySchema.safeParse(rawVersion);
        if (!parsedVersion.success) {
          return createErrorResult('UNEXPECTED_ERROR', false);
        }
        const existing =
          versionsByLessonId.get(parsedVersion.data.lesson_id) ?? [];
        existing.push(parsedVersion.data);
        versionsByLessonId.set(parsedVersion.data.lesson_id, existing);
      }

      const lessons: AdminLessonWithVersions[] = [];
      for (const rawLesson of rawLessons) {
        const parsedLesson = AdminLessonSummarySchema.safeParse(rawLesson);
        if (!parsedLesson.success) {
          return createErrorResult('UNEXPECTED_ERROR', false);
        }
        const lessonVersions =
          versionsByLessonId.get(parsedLesson.data.id) ?? [];
        lessonVersions.sort((a, b) => b.version_number - a.version_number);
        lessons.push({
          lesson: parsedLesson.data,
          versions: lessonVersions,
        });
      }

      const auditLogs: AdminAuditLogEntry[] = [];
      for (const rawLog of rawAuditLogs) {
        const parsedLog = AdminAuditLogEntrySchema.safeParse(rawLog);
        if (!parsedLog.success) {
          return createErrorResult('UNEXPECTED_ERROR', false);
        }
        auditLogs.push(parsedLog.data);
      }

      return createSuccessResult({
        lessons,
        auditLogs,
      });
    } catch (error: unknown) {
      const mapped = mapAdminPublishingError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const createDraftFromPublished = async (
    input: CreateLessonDraftInput,
  ): Promise<AdminPublishingResult<CreateLessonDraftResponse>> => {
    const parsedInput = CreateLessonDraftInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return createErrorResult('INVALID_INPUT', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc(
        'create_lesson_draft_from_published',
        {
          p_lesson_id: parsedInput.data.lessonId,
          p_title_es:
            typeof parsedInput.data.titleEs === 'string'
              ? parsedInput.data.titleEs.trim()
              : null,
          p_summary_es:
            typeof parsedInput.data.summaryEs === 'string'
              ? parsedInput.data.summaryEs.trim()
              : null,
          p_change_note_es: normalizeOptionalNote(
            parsedInput.data.changeNoteEs,
          ),
        },
      );

      if (error) {
        const mapped = mapAdminPublishingError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedResponse = CreateLessonDraftResponseSchema.safeParse(data);
      if (!parsedResponse.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedResponse.data);
    } catch (error: unknown) {
      const mapped = mapAdminPublishingError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const publishLessonVersion = async (
    input: PublishLessonVersionInput,
  ): Promise<AdminPublishingResult<PublishLessonVersionResponse>> => {
    const parsedInput = PublishLessonVersionInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return createErrorResult('INVALID_INPUT', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc(
        'publish_lesson_version',
        {
          p_lesson_version_id: parsedInput.data.lessonVersionId,
          p_reason_es: normalizeOptionalNote(parsedInput.data.reasonEs),
        },
      );

      if (error) {
        const mapped = mapAdminPublishingError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedResponse = PublishLessonVersionResponseSchema.safeParse(data);
      if (!parsedResponse.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedResponse.data);
    } catch (error: unknown) {
      const mapped = mapAdminPublishingError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    checkIsAdmin,
    getAdminWorkspace,
    createDraftFromPublished,
    publishLessonVersion,
  };
}

export const adminPublishingService: AdminPublishingService =
  createAdminPublishingService();
