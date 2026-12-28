import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import { findForbiddenPublicCurriculumKeys } from '../domain/curriculumSchema';
import {
  AssessmentAttemptSummarySchema,
  SubmitUnitAssessmentRequestSchema,
  SubmitUnitAssessmentResponseSchema,
  UnitAssessmentDetailSchema,
  type AssessmentAttemptSummary,
  type SubmitUnitAssessmentInput,
  type SubmitUnitAssessmentResponse,
  type UnitAssessmentErrorCode,
  type UnitAssessmentResult,
  type UnitAssessmentWorkspace,
} from '../domain/unitAssessment';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface UnitAssessmentService {
  readonly getUnitAssessmentForUnit: (
    unitId: string,
    userId: string,
  ) => Promise<UnitAssessmentResult<UnitAssessmentWorkspace>>;
  readonly submitUnitAssessment: (
    input: SubmitUnitAssessmentInput,
  ) => Promise<UnitAssessmentResult<SubmitUnitAssessmentResponse>>;
}

interface UnitAssessmentRow {
  readonly id: string;
  readonly unit_id: string;
  readonly current_published_version_id: string | null;
  readonly status: string;
}

interface AssessmentVersionRow {
  readonly id: string;
  readonly assessment_id: string;
  readonly version_number: number;
  readonly status: string;
  readonly title_en: string;
  readonly title_es: string;
  readonly pass_threshold_percent: number;
  readonly estimated_minutes: number;
  readonly blueprint_json: unknown;
  readonly reading_stimulus_json: unknown;
  readonly guided_productive_task_json: unknown;
}

interface AssessmentItemRow {
  readonly id: string;
  readonly assessment_version_id: string;
  readonly item_id: string;
  readonly sort_order: number;
  readonly exercise_type: string;
  readonly outcome_ref: string;
  readonly points: number;
  readonly prompt_payload: unknown;
}

interface PublishedLessonIdRow {
  readonly id: string;
}

interface LessonProgressStatusRow {
  readonly lesson_id: string;
  readonly status: string;
}

interface AssessmentAttemptRow {
  readonly id: string;
  readonly assessment_id: string;
  readonly assessment_version_id: string;
  readonly unit_id: string;
  readonly content_version: number;
  readonly attempt_number: number;
  readonly earned_points: number;
  readonly max_points: number;
  readonly score_percent: number;
  readonly pass_threshold_percent: number;
  readonly passed: boolean;
  readonly item_results: unknown;
  readonly submitted_at: string;
}

interface RpcLikeError {
  readonly code?: string;
  readonly hint?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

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

function mapAssessmentError(error: unknown): {
  readonly code: UnitAssessmentErrorCode;
  readonly retryable: boolean;
} {
  if (isNetworkFailure(error)) {
    return { code: 'NETWORK_ERROR', retryable: true };
  }

  const info = extractErrorInfo(error);

  if (
    info.code === '42501' ||
    info.code === 'PGRST301' ||
    info.status === 401 ||
    info.status === 403
  ) {
    return { code: 'UNAUTHENTICATED', retryable: false };
  }

  if (info.code === 'P0002') {
    return { code: 'NOT_FOUND', retryable: false };
  }

  if (info.code === 'P0001' && info.hint === 'ASSESSMENT_LOCKED') {
    return { code: 'ASSESSMENT_LOCKED', retryable: false };
  }

  if (info.code === '22023') {
    return { code: 'INVALID_RESPONSES', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

function selectBestAttempt(
  attempts: readonly AssessmentAttemptSummary[],
): AssessmentAttemptSummary | null {
  if (attempts.length === 0) {
    return null;
  }

  let best = attempts[0]!;
  for (let index = 1; index < attempts.length; index += 1) {
    const candidate = attempts[index]!;
    if (
      candidate.scorePercent > best.scorePercent ||
      (candidate.scorePercent === best.scorePercent &&
        candidate.earnedPoints > best.earnedPoints) ||
      (candidate.scorePercent === best.scorePercent &&
        candidate.earnedPoints === best.earnedPoints &&
        candidate.attemptNumber > best.attemptNumber)
    ) {
      best = candidate;
    }
  }
  return best;
}

export function createUnitAssessmentService(
  clientProvider: BackendClientWrapper = backendClient,
): UnitAssessmentService {
  const resolveClient = (): UnitAssessmentResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<UnitAssessmentErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const getUnitAssessmentForUnit = async (
    unitId: string,
    userId: string,
  ): Promise<UnitAssessmentResult<UnitAssessmentWorkspace>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }
    const client = clientResult.data;

    try {
      const { data: assessmentData, error: assessmentError } = await client
        .from('unit_assessments')
        .select('id, unit_id, current_published_version_id, status')
        .eq('unit_id', unitId)
        .eq('status', 'published')
        .maybeSingle();

      if (assessmentError) {
        const mapped = mapAssessmentError(assessmentError);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const assessmentRow = assessmentData as UnitAssessmentRow | null;
      if (!assessmentRow || !assessmentRow.current_published_version_id) {
        return createErrorResult('NOT_FOUND', false);
      }

      const [versionRes, itemsRes, lessonsRes, attemptsRes] = await Promise.all([
        client
          .from('assessment_versions')
          .select(
            'id, assessment_id, version_number, status, title_en, title_es, pass_threshold_percent, estimated_minutes, blueprint_json, reading_stimulus_json, guided_productive_task_json',
          )
          .eq('id', assessmentRow.current_published_version_id)
          .eq('status', 'published')
          .maybeSingle(),
        client
          .from('assessment_items')
          .select(
            'id, assessment_version_id, item_id, sort_order, exercise_type, outcome_ref, points, prompt_payload',
          )
          .eq('assessment_version_id', assessmentRow.current_published_version_id)
          .order('sort_order', { ascending: true }),
        client
          .from('lessons')
          .select('id')
          .eq('unit_id', unitId)
          .eq('status', 'published'),
        client
          .from('assessment_attempts')
          .select(
            'id, assessment_id, assessment_version_id, unit_id, content_version, attempt_number, earned_points, max_points, score_percent, pass_threshold_percent, passed, item_results, submitted_at',
          )
          .eq('user_id', userId)
          .eq('assessment_id', assessmentRow.id)
          .order('submitted_at', { ascending: false }),
      ]);

      if (versionRes.error) {
        const mapped = mapAssessmentError(versionRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }
      if (itemsRes.error) {
        const mapped = mapAssessmentError(itemsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }
      if (lessonsRes.error) {
        const mapped = mapAssessmentError(lessonsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }
      if (attemptsRes.error) {
        const mapped = mapAssessmentError(attemptsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const versionRow = versionRes.data as AssessmentVersionRow | null;
      if (!versionRow) {
        return createErrorResult('NOT_FOUND', false);
      }

      const itemRows = (itemsRes.data ?? []) as AssessmentItemRow[];
      const publishedLessonRows = (lessonsRes.data ?? []) as PublishedLessonIdRow[];
      const publishedLessonIds = publishedLessonRows.map((row) => row.id);
      const attemptRows = (attemptsRes.data ?? []) as AssessmentAttemptRow[];

      if (
        findForbiddenPublicCurriculumKeys(versionRow).length > 0 ||
        findForbiddenPublicCurriculumKeys(itemRows).length > 0 ||
        findForbiddenPublicCurriculumKeys(attemptRows).length > 0
      ) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      let completedLessonsCount = 0;
      if (publishedLessonIds.length > 0) {
        const progressRes = await client
          .from('lesson_progress')
          .select('lesson_id, status')
          .eq('user_id', userId)
          .in('lesson_id', publishedLessonIds);

        if (progressRes.error) {
          const mapped = mapAssessmentError(progressRes.error);
          return createErrorResult(mapped.code, mapped.retryable);
        }

        const progressRows = (progressRes.data ?? []) as LessonProgressStatusRow[];
        completedLessonsCount = progressRows.filter(
          (row) => row.status === 'completed',
        ).length;
      }

      const parsedAssessment = UnitAssessmentDetailSchema.safeParse({
        assessmentId: assessmentRow.id,
        unitId: assessmentRow.unit_id,
        versionId: versionRow.id,
        versionNumber: versionRow.version_number,
        titleEn: versionRow.title_en,
        titleEs: versionRow.title_es,
        passThresholdPercent: versionRow.pass_threshold_percent,
        estimatedMinutes: versionRow.estimated_minutes,
        blueprint: versionRow.blueprint_json,
        readingStimulus: versionRow.reading_stimulus_json ?? null,
        guidedProductiveTask: versionRow.guided_productive_task_json ?? null,
        items: itemRows.map((row) => ({
          id: row.id,
          itemId: row.item_id,
          sortOrder: row.sort_order,
          exerciseType: row.exercise_type,
          outcomeRef: row.outcome_ref,
          points: row.points,
          prompt: row.prompt_payload,
        })),
      });

      if (!parsedAssessment.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedAttempts: AssessmentAttemptSummary[] = [];
      for (const row of attemptRows) {
        const parsedAttempt = AssessmentAttemptSummarySchema.safeParse({
          attemptId: row.id,
          assessmentId: row.assessment_id,
          assessmentVersionId: row.assessment_version_id,
          unitId: row.unit_id,
          contentVersion: row.content_version,
          attemptNumber: row.attempt_number,
          earnedPoints: row.earned_points,
          maxPoints: row.max_points,
          scorePercent: row.score_percent,
          passThresholdPercent: row.pass_threshold_percent,
          passed: row.passed,
          submittedAt: row.submitted_at,
          itemResults: row.item_results,
        });

        if (!parsedAttempt.success) {
          return createErrorResult('UNEXPECTED_ERROR', false);
        }
        parsedAttempts.push(parsedAttempt.data);
      }

      const publishedLessonsCount = publishedLessonIds.length;
      const hasPassedAttempt = parsedAttempts.some((attempt) => attempt.passed);
      const isUnlocked =
        hasPassedAttempt ||
        (publishedLessonsCount > 0 &&
          completedLessonsCount >= publishedLessonsCount);

      return createSuccessResult<UnitAssessmentWorkspace>({
        assessment: parsedAssessment.data,
        publishedLessonsCount,
        completedLessonsCount,
        isUnlocked,
        bestAttempt: selectBestAttempt(parsedAttempts),
        latestAttempt: parsedAttempts[0] ?? null,
        attemptsHistory: parsedAttempts,
      });
    } catch (error: unknown) {
      const mapped = mapAssessmentError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const submitUnitAssessment = async (
    input: SubmitUnitAssessmentInput,
  ): Promise<UnitAssessmentResult<SubmitUnitAssessmentResponse>> => {
    const parsedInput = SubmitUnitAssessmentRequestSchema.safeParse(input);
    if (!parsedInput.success) {
      return createErrorResult('INVALID_RESPONSES', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc(
        'submit_unit_assessment',
        {
          p_assessment_version_id: parsedInput.data.assessmentVersionId,
          p_responses: parsedInput.data.responses,
        },
      );

      if (error) {
        const mapped = mapAssessmentError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedResponse = SubmitUnitAssessmentResponseSchema.safeParse(data);
      if (!parsedResponse.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedResponse.data);
    } catch (error: unknown) {
      const mapped = mapAssessmentError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    getUnitAssessmentForUnit,
    submitUnitAssessment,
  };
}

export const unitAssessmentService: UnitAssessmentService =
  createUnitAssessmentService();
