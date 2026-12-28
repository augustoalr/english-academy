import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import {
  findForbiddenPublicCurriculumKeys,
  PublicExercisePromptSchema,
} from '../domain/curriculumSchema';
import {
  ExerciseSubmissionSchema,
  type ExerciseSubmissionInput,
} from '../domain/exerciseAttempt';
import {
  deriveReviewItemLevelId,
  SmartReviewItemIdSchema,
  SmartReviewScheduleSchema,
  SmartReviewTargetTypeSchema,
  SubmitReviewAttemptResponseSchema,
  type ReviewQueueItem,
  type ReviewQueueSnapshot,
  type SmartReviewErrorCode,
  type SmartReviewResult,
  type SubmitReviewAttemptResponse,
} from '../domain/smartReview';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface SmartReviewService {
  readonly getReviewQueue: (
    userId: string,
  ) => Promise<SmartReviewResult<ReviewQueueSnapshot>>;
  readonly submitReviewAttempt: (
    reviewItemId: string,
    submission: ExerciseSubmissionInput,
  ) => Promise<SmartReviewResult<SubmitReviewAttemptResponse>>;
}

interface UserReviewScheduleRow {
  readonly review_item_id: string;
  readonly last_result: string;
  readonly consecutive_successes: number;
  readonly had_recent_error: boolean;
  readonly interval_days: number;
  readonly due_at: string;
  readonly last_reviewed_at: string | null;
  readonly last_attempt_id: string | null;
  readonly review_count: number;
  readonly error_count: number;
}

interface ReviewItemRow {
  readonly id: string;
  readonly unit_id: string;
  readonly lesson_id: string;
  readonly target_type: string;
  readonly target_ref: string;
  readonly linked_exercise_id: string;
  readonly title_es: string;
  readonly rationale_es: string;
  readonly status: string;
}

interface LessonPointerRow {
  readonly id: string;
  readonly current_published_version_id: string | null;
  readonly status: string;
}

interface ExerciseVersionRow {
  readonly id: string;
  readonly exercise_id: string;
  readonly lesson_version_id: string;
  readonly status: string;
  readonly exercise_type: string;
  readonly prompt_payload: unknown;
}

interface RpcLikeError {
  readonly code?: string;
  readonly hint?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

const SCHEDULE_SELECT_COLUMNS =
  'review_item_id, last_result, consecutive_successes, had_recent_error, interval_days, due_at, last_reviewed_at, last_attempt_id, review_count, error_count';
const REVIEW_ITEM_SELECT_COLUMNS =
  'id, unit_id, lesson_id, target_type, target_ref, linked_exercise_id, title_es, rationale_es, status';
const LESSON_POINTER_COLUMNS = 'id, current_published_version_id, status';
const EXERCISE_VERSION_SELECT_COLUMNS =
  'id, exercise_id, lesson_version_id, status, exercise_type, prompt_payload';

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

function mapSmartReviewError(error: unknown): {
  readonly code: SmartReviewErrorCode;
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

  if (info.code === 'P0001' || info.hint === 'REVIEW_ITEM_NOT_DUE') {
    return { code: 'REVIEW_ITEM_NOT_DUE', retryable: false };
  }

  if (info.code === 'P0002') {
    return { code: 'REVIEW_ITEM_NOT_AVAILABLE', retryable: false };
  }

  if (info.code === '22023') {
    return { code: 'INVALID_RESPONSE', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

export function createSmartReviewService(
  clientProvider: BackendClientWrapper = backendClient,
): SmartReviewService {
  const resolveClient = (): SmartReviewResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<SmartReviewErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const getReviewQueue = async (
    userId: string,
  ): Promise<SmartReviewResult<ReviewQueueSnapshot>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }
    const client = clientResult.data;

    try {
      const scheduleRes = await client
        .from('user_review_schedule')
        .select(SCHEDULE_SELECT_COLUMNS)
        .eq('user_id', userId)
        .order('due_at', { ascending: true });

      if (scheduleRes.error) {
        const mapped = mapSmartReviewError(scheduleRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const scheduleRows = (scheduleRes.data ?? []) as UserReviewScheduleRow[];
      if (findForbiddenPublicCurriculumKeys(scheduleRows).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      if (scheduleRows.length === 0) {
        return createSuccessResult({ dueItems: [], upcomingItems: [] });
      }

      const reviewItemIds = scheduleRows.map((row) => row.review_item_id);
      const itemsRes = await client
        .from('review_items')
        .select(REVIEW_ITEM_SELECT_COLUMNS)
        .in('id', reviewItemIds)
        .eq('status', 'published');

      if (itemsRes.error) {
        const mapped = mapSmartReviewError(itemsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const itemRows = (itemsRes.data ?? []) as ReviewItemRow[];
      if (findForbiddenPublicCurriculumKeys(itemRows).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const publishedItemsById = new Map<string, ReviewItemRow>();
      for (const item of itemRows) {
        if (item.status === 'published') {
          publishedItemsById.set(item.id, item);
        }
      }

      if (publishedItemsById.size === 0) {
        return createSuccessResult({ dueItems: [], upcomingItems: [] });
      }

      const lessonIds = Array.from(
        new Set(
          Array.from(publishedItemsById.values()).map((item) => item.lesson_id),
        ),
      );
      const linkedExerciseIds = Array.from(
        new Set(
          Array.from(publishedItemsById.values()).map(
            (item) => item.linked_exercise_id,
          ),
        ),
      );

      const [lessonsRes, exerciseVersionsRes] = await Promise.all([
        client
          .from('lessons')
          .select(LESSON_POINTER_COLUMNS)
          .in('id', lessonIds)
          .eq('status', 'published'),
        client
          .from('exercise_versions')
          .select(EXERCISE_VERSION_SELECT_COLUMNS)
          .in('exercise_id', linkedExerciseIds)
          .eq('status', 'published'),
      ]);

      if (lessonsRes.error) {
        const mapped = mapSmartReviewError(lessonsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }
      if (exerciseVersionsRes.error) {
        const mapped = mapSmartReviewError(exerciseVersionsRes.error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const lessonRows = (lessonsRes.data ?? []) as LessonPointerRow[];
      const exerciseVersionRows = (exerciseVersionsRes.data ??
        []) as ExerciseVersionRow[];

      if (
        findForbiddenPublicCurriculumKeys(lessonRows).length > 0 ||
        findForbiddenPublicCurriculumKeys(exerciseVersionRows).length > 0
      ) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const publishedLessonVersionByLessonId = new Map<string, string>();
      for (const lesson of lessonRows) {
        if (
          lesson.status === 'published' &&
          typeof lesson.current_published_version_id === 'string' &&
          lesson.current_published_version_id.length > 0
        ) {
          publishedLessonVersionByLessonId.set(
            lesson.id,
            lesson.current_published_version_id,
          );
        }
      }

      const exerciseVersionByCompositeKey = new Map<
        string,
        ExerciseVersionRow
      >();
      for (const ev of exerciseVersionRows) {
        if (ev.status === 'published') {
          exerciseVersionByCompositeKey.set(
            `${ev.lesson_version_id}::${ev.exercise_id}`,
            ev,
          );
        }
      }

      const nowMs = Date.now();
      const dueItems: ReviewQueueItem[] = [];
      const upcomingItems: ReviewQueueItem[] = [];

      for (const scheduleRow of scheduleRows) {
        const parsedSchedule = SmartReviewScheduleSchema.safeParse(scheduleRow);
        if (!parsedSchedule.success) {
          continue;
        }
        const schedule = parsedSchedule.data;

        const reviewItem = publishedItemsById.get(schedule.review_item_id);
        if (!reviewItem) {
          continue;
        }

        const parsedTargetType = SmartReviewTargetTypeSchema.safeParse(
          reviewItem.target_type,
        );
        if (!parsedTargetType.success) {
          continue;
        }

        const currentLessonVersionId = publishedLessonVersionByLessonId.get(
          reviewItem.lesson_id,
        );
        if (!currentLessonVersionId) {
          continue;
        }

        const exerciseVersion = exerciseVersionByCompositeKey.get(
          `${currentLessonVersionId}::${reviewItem.linked_exercise_id}`,
        );
        if (!exerciseVersion) {
          continue;
        }

        const parsedPrompt = PublicExercisePromptSchema.safeParse(
          exerciseVersion.prompt_payload,
        );
        if (!parsedPrompt.success) {
          return createErrorResult('UNEXPECTED_ERROR', false);
        }

        const derivedLevelId = deriveReviewItemLevelId(reviewItem.unit_id);
        const queueItem: ReviewQueueItem = {
          reviewItemId: reviewItem.id,
          unitId: reviewItem.unit_id,
          ...(derivedLevelId !== null ? { levelId: derivedLevelId } : {}),
          lessonId: reviewItem.lesson_id,
          targetType: parsedTargetType.data,
          targetRef: reviewItem.target_ref,
          linkedExerciseId: reviewItem.linked_exercise_id,
          exerciseVersionId: exerciseVersion.id,
          titleEs: reviewItem.title_es,
          rationaleEs: reviewItem.rationale_es,
          prompt: parsedPrompt.data,
          lastResult: schedule.last_result,
          consecutiveSuccesses: schedule.consecutive_successes,
          hadRecentError: schedule.had_recent_error,
          intervalDays: schedule.interval_days,
          dueAt: schedule.due_at,
          lastReviewedAt: schedule.last_reviewed_at,
          reviewCount: schedule.review_count,
          errorCount: schedule.error_count,
        };

        if (Date.parse(queueItem.dueAt) <= nowMs) {
          dueItems.push(queueItem);
        } else {
          upcomingItems.push(queueItem);
        }
      }

      return createSuccessResult({ dueItems, upcomingItems });
    } catch (error: unknown) {
      const mapped = mapSmartReviewError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const submitReviewAttempt = async (
    reviewItemId: string,
    submission: ExerciseSubmissionInput,
  ): Promise<SmartReviewResult<SubmitReviewAttemptResponse>> => {
    const parsedItemId = SmartReviewItemIdSchema.safeParse(reviewItemId);
    if (!parsedItemId.success) {
      return createErrorResult('REVIEW_ITEM_NOT_AVAILABLE', false);
    }

    const parsedSubmission = ExerciseSubmissionSchema.safeParse(submission);
    if (!parsedSubmission.success) {
      return createErrorResult('INVALID_RESPONSE', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc(
        'submit_review_attempt',
        {
          p_review_item_id: parsedItemId.data,
          p_response: parsedSubmission.data.response,
        },
      );

      if (error) {
        const mapped = mapSmartReviewError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedResponse = SubmitReviewAttemptResponseSchema.safeParse(data);
      if (!parsedResponse.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedResponse.data);
    } catch (error: unknown) {
      const mapped = mapSmartReviewError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    getReviewQueue,
    submitReviewAttempt,
  };
}

export const smartReviewService: SmartReviewService =
  createSmartReviewService();
