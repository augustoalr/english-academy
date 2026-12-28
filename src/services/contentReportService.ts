import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import {
  ContentReportRecordSchema,
  ResolveContentReportInputSchema,
  SubmitContentReportInputSchema,
  normalizeContentReportText,
  normalizeOptionalResolutionNote,
  type ContentReportErrorCode,
  type ContentReportRecord,
  type ContentReportResult,
  type ResolveContentReportInput,
  type SubmitContentReportInput,
} from '../domain/contentReport';
import { findForbiddenPublicCurriculumKeys } from '../domain/curriculumSchema';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface ContentReportService {
  readonly submitContentReport: (
    input: SubmitContentReportInput,
  ) => Promise<ContentReportResult<ContentReportRecord>>;
  readonly listReportsForAdmin: () => Promise<
    ContentReportResult<readonly ContentReportRecord[]>
  >;
  readonly resolveContentReport: (
    input: ResolveContentReportInput,
  ) => Promise<ContentReportResult<ContentReportRecord>>;
}

interface RpcLikeError {
  readonly code?: string;
  readonly hint?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

const CONTENT_REPORTS_SELECT_COLUMNS =
  'id, reporter_user_id, target_type, target_id, unit_id, lesson_id, assessment_id, category, description_es, status, resolution_note_es, resolved_by, resolved_at, created_at, updated_at';

const ADMIN_REPORTS_LIMIT = 100;

const NETWORK_ERROR_MESSAGE_PATTERN =
  /failed to fetch|fetch failed|networkerror|network request failed|econnrefused|etimedout/i;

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

function mapContentReportError(error: unknown): {
  readonly code: ContentReportErrorCode;
  readonly retryable: boolean;
} {
  if (isNetworkFailure(error)) {
    return { code: 'NETWORK_ERROR', retryable: true };
  }

  const info = extractErrorInfo(error);

  if (
    info.hint === 'UNAUTHENTICATED' ||
    info.code === 'PGRST301' ||
    info.status === 401
  ) {
    return { code: 'UNAUTHENTICATED', retryable: false };
  }

  if (
    info.hint === 'ADMIN_ROLE_REQUIRED' ||
    info.code === '42501' ||
    info.status === 403
  ) {
    return { code: 'FORBIDDEN', retryable: false };
  }

  if (info.code === 'P0002') {
    if (info.hint === 'TARGET_NOT_AVAILABLE') {
      return { code: 'TARGET_NOT_AVAILABLE', retryable: false };
    }
    return { code: 'NOT_FOUND', retryable: false };
  }

  if (info.code === 'P0001' && info.hint === 'TOO_MANY_OPEN_REPORTS') {
    return { code: 'TOO_MANY_OPEN_REPORTS', retryable: false };
  }

  if (info.code === '22023') {
    return { code: 'INVALID_INPUT', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

export function createContentReportService(
  clientProvider: BackendClientWrapper = backendClient,
): ContentReportService {
  const resolveClient = (): ContentReportResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<ContentReportErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const submitContentReport = async (
    input: SubmitContentReportInput,
  ): Promise<ContentReportResult<ContentReportRecord>> => {
    const parsedInput = SubmitContentReportInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return createErrorResult('INVALID_INPUT', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc(
        'submit_content_report',
        {
          p_target_type: parsedInput.data.targetType,
          p_target_id: normalizeContentReportText(parsedInput.data.targetId),
          p_category: parsedInput.data.category,
          p_description_es: normalizeContentReportText(
            parsedInput.data.descriptionEs,
          ),
        },
      );

      if (error) {
        const mapped = mapContentReportError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedRecord = ContentReportRecordSchema.safeParse(data);
      if (!parsedRecord.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedRecord.data);
    } catch (error: unknown) {
      const mapped = mapContentReportError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const listReportsForAdmin = async (): Promise<
    ContentReportResult<readonly ContentReportRecord[]>
  > => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data
        .from('content_reports')
        .select(CONTENT_REPORTS_SELECT_COLUMNS)
        .order('created_at', { ascending: false })
        .limit(ADMIN_REPORTS_LIMIT);

      if (error) {
        const mapped = mapContentReportError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const rawRows = data ?? [];
      if (findForbiddenPublicCurriculumKeys(rawRows).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const reports: ContentReportRecord[] = [];
      for (const rawRow of rawRows) {
        const parsedRow = ContentReportRecordSchema.safeParse(rawRow);
        if (!parsedRow.success) {
          return createErrorResult('UNEXPECTED_ERROR', false);
        }
        reports.push(parsedRow.data);
      }

      return createSuccessResult(reports);
    } catch (error: unknown) {
      const mapped = mapContentReportError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const resolveContentReport = async (
    input: ResolveContentReportInput,
  ): Promise<ContentReportResult<ContentReportRecord>> => {
    const parsedInput = ResolveContentReportInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return createErrorResult('INVALID_INPUT', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc(
        'resolve_content_report',
        {
          p_report_id: parsedInput.data.reportId,
          p_status: parsedInput.data.status,
          p_resolution_note_es: normalizeOptionalResolutionNote(
            parsedInput.data.resolutionNoteEs,
          ),
        },
      );

      if (error) {
        const mapped = mapContentReportError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedRecord = ContentReportRecordSchema.safeParse(data);
      if (!parsedRecord.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedRecord.data);
    } catch (error: unknown) {
      const mapped = mapContentReportError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    submitContentReport,
    listReportsForAdmin,
    resolveContentReport,
  };
}

export const contentReportService: ContentReportService =
  createContentReportService();
