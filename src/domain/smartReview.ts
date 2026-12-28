import { z } from 'zod';
import type { ServiceResult } from './appStatus';
import type { CefrLevelId } from './catalog';
import {
  CefrLevelIdSchema,
  findForbiddenPublicCurriculumKeys,
  type PublicExercisePrompt,
} from './curriculumSchema';
import { SubmitAttemptResponseSchema } from './exerciseAttempt';

export type SmartReviewLevelFilter = 'ALL' | CefrLevelId;

export const SMART_REVIEW_LEVEL_FILTERS: readonly SmartReviewLevelFilter[] = [
  'ALL',
  'A1',
  'A2',
  'B1',
] as const;

export const SMART_REVIEW_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;
export type SmartReviewIntervalDays =
  (typeof SMART_REVIEW_INTERVAL_DAYS)[number];

export const MAX_CONSECUTIVE_SUCCESSES = 32767;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const SmartReviewTargetTypeSchema = z.enum([
  'vocabulary_item',
  'grammar_concept',
  'functional_phrase',
  'exercise_template',
  'lesson_objective',
]);

export const SmartReviewLastResultSchema = z.enum([
  'scheduled',
  'correct',
  'incorrect',
]);

export const SmartReviewIntervalDaysSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(3),
  z.literal(7),
  z.literal(14),
  z.literal(30),
]);

export const SmartReviewItemIdSchema = z.string().trim().min(1);

export const SmartReviewScheduleSchema = z
  .object({
    review_item_id: SmartReviewItemIdSchema,
    last_result: SmartReviewLastResultSchema,
    consecutive_successes: z
      .number()
      .int()
      .min(0)
      .max(MAX_CONSECUTIVE_SUCCESSES),
    had_recent_error: z.boolean(),
    interval_days: SmartReviewIntervalDaysSchema,
    due_at: z.string().datetime({ offset: true }),
    last_reviewed_at: z.string().datetime({ offset: true }).nullable(),
    last_attempt_id: z.string().uuid().nullable(),
    review_count: z.number().int().min(0),
    error_count: z.number().int().min(0),
  })
  .strict()
  .superRefine((value, ctx) => {
    const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
    for (const forbiddenPath of forbiddenPaths) {
      ctx.addIssue({
        code: 'custom',
        message: `Clave privada de respuesta prohibida en programación de repaso: ${forbiddenPath}`,
      });
    }

    if (value.error_count > value.review_count) {
      ctx.addIssue({
        code: 'custom',
        message: 'error_count no puede ser mayor que review_count.',
      });
    }

    if (value.last_result === 'scheduled') {
      if (
        value.consecutive_successes !== 0 ||
        value.had_recent_error !== false ||
        value.interval_days !== 0 ||
        value.review_count !== 0 ||
        value.error_count !== 0 ||
        value.last_reviewed_at !== null ||
        value.last_attempt_id !== null
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'Estado scheduled incoherente.',
        });
      }
    } else if (value.last_result === 'incorrect') {
      if (
        value.consecutive_successes !== 0 ||
        value.had_recent_error !== true ||
        value.interval_days !== 0 ||
        value.review_count < 1 ||
        value.error_count < 1 ||
        value.last_reviewed_at === null
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'Estado incorrect incoherente.',
        });
      }
    } else if (value.last_result === 'correct') {
      if (
        value.consecutive_successes < 1 ||
        value.had_recent_error !== false ||
        value.interval_days === 0 ||
        value.review_count < 1 ||
        value.last_reviewed_at === null
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'Estado correct incoherente.',
        });
      }
    }
  });

export const SubmitReviewAttemptResponseSchema = z
  .object({
    review_item_id: SmartReviewItemIdSchema,
    attempt: SubmitAttemptResponseSchema,
    schedule: SmartReviewScheduleSchema,
  })
  .strict()
  .superRefine((value, ctx) => {
    const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
    for (const forbiddenPath of forbiddenPaths) {
      ctx.addIssue({
        code: 'custom',
        message: `Clave privada de respuesta prohibida en respuesta de repaso: ${forbiddenPath}`,
      });
    }

    if (value.review_item_id !== value.schedule.review_item_id) {
      ctx.addIssue({
        code: 'custom',
        message: 'review_item_id no coincide con schedule.review_item_id.',
      });
    }
  });

export type SmartReviewTargetType = z.infer<typeof SmartReviewTargetTypeSchema>;
export type SmartReviewLastResult = z.infer<typeof SmartReviewLastResultSchema>;
export type SmartReviewSchedule = z.infer<typeof SmartReviewScheduleSchema>;
export type SubmitReviewAttemptResponse = z.infer<
  typeof SubmitReviewAttemptResponseSchema
>;

export interface ComputeSmartReviewScheduleInput {
  readonly isCorrect: boolean;
  readonly previousConsecutiveSuccesses: number;
  readonly previousHadRecentError: boolean;
  readonly now: Date;
}

export interface ComputedSmartReviewSchedule {
  readonly lastResult: 'correct' | 'incorrect';
  readonly consecutiveSuccesses: number;
  readonly hadRecentError: boolean;
  readonly intervalDays: SmartReviewIntervalDays;
  readonly dueAt: Date;
}

/**
 * Planificador puro determinista de Smart Review (espejo 1:1 de
 * `private.compute_smart_review_schedule(...)` en PostgreSQL).
 */
export function computeNextSmartReviewSchedule(
  input: ComputeSmartReviewScheduleInput,
): ComputedSmartReviewSchedule {
  const nowMs = input.now.getTime();
  const prevSuccesses = Math.max(
    0,
    Math.trunc(input.previousConsecutiveSuccesses),
  );

  if (!input.isCorrect) {
    return {
      lastResult: 'incorrect',
      consecutiveSuccesses: 0,
      hadRecentError: true,
      intervalDays: 0,
      dueAt: new Date(nowMs),
    };
  }

  if (input.previousHadRecentError || prevSuccesses <= 0) {
    return {
      lastResult: 'correct',
      consecutiveSuccesses: 1,
      hadRecentError: false,
      intervalDays: 1,
      dueAt: new Date(nowMs + 1 * MS_PER_DAY),
    };
  }

  if (prevSuccesses === 1) {
    return {
      lastResult: 'correct',
      consecutiveSuccesses: 2,
      hadRecentError: false,
      intervalDays: 3,
      dueAt: new Date(nowMs + 3 * MS_PER_DAY),
    };
  }

  if (prevSuccesses === 2) {
    return {
      lastResult: 'correct',
      consecutiveSuccesses: 3,
      hadRecentError: false,
      intervalDays: 7,
      dueAt: new Date(nowMs + 7 * MS_PER_DAY),
    };
  }

  if (prevSuccesses === 3) {
    return {
      lastResult: 'correct',
      consecutiveSuccesses: 4,
      hadRecentError: false,
      intervalDays: 14,
      dueAt: new Date(nowMs + 14 * MS_PER_DAY),
    };
  }

  return {
    lastResult: 'correct',
    consecutiveSuccesses: Math.min(
      prevSuccesses + 1,
      MAX_CONSECUTIVE_SUCCESSES,
    ),
    hadRecentError: false,
    intervalDays: 30,
    dueAt: new Date(nowMs + 30 * MS_PER_DAY),
  };
}

export interface ReviewQueueItem {
  readonly reviewItemId: string;
  readonly unitId: string;
  readonly levelId?: CefrLevelId;
  readonly lessonId: string;
  readonly targetType: SmartReviewTargetType;
  readonly targetRef: string;
  readonly linkedExerciseId: string;
  readonly exerciseVersionId: string;
  readonly titleEs: string;
  readonly rationaleEs: string;
  readonly prompt: PublicExercisePrompt;
  readonly lastResult: SmartReviewLastResult;
  readonly consecutiveSuccesses: number;
  readonly hadRecentError: boolean;
  readonly intervalDays: SmartReviewIntervalDays;
  readonly dueAt: string;
  readonly lastReviewedAt: string | null;
  readonly reviewCount: number;
  readonly errorCount: number;
}

export function deriveReviewItemLevelId(unitId: string): CefrLevelId | null {
  const prefix = unitId.trim().split('-')[0]?.toUpperCase();
  const parsed = CefrLevelIdSchema.safeParse(prefix);
  return parsed.success ? parsed.data : null;
}

export function resolveReviewItemLevelId(
  item: Pick<ReviewQueueItem, 'unitId' | 'levelId'>,
): CefrLevelId | null {
  return item.levelId ?? deriveReviewItemLevelId(item.unitId);
}

export function filterReviewItemsByLevel(
  items: readonly ReviewQueueItem[],
  levelFilter: SmartReviewLevelFilter,
): readonly ReviewQueueItem[] {
  if (levelFilter === 'ALL') {
    return items;
  }
  return items.filter(
    (item) => resolveReviewItemLevelId(item) === levelFilter,
  );
}

export function countReviewItemsByLevel(
  items: readonly ReviewQueueItem[],
): Readonly<Record<SmartReviewLevelFilter, number>> {
  const counts: Record<SmartReviewLevelFilter, number> = {
    ALL: items.length,
    A1: 0,
    A2: 0,
    B1: 0,
  };

  for (const item of items) {
    const levelId = resolveReviewItemLevelId(item);
    if (levelId !== null) {
      counts[levelId] += 1;
    }
  }

  return counts;
}

export interface ReviewQueueSnapshot {
  readonly dueItems: readonly ReviewQueueItem[];
  readonly upcomingItems: readonly ReviewQueueItem[];
}

export type SmartReviewErrorCode =
  | 'UNAUTHENTICATED'
  | 'REVIEW_ITEM_NOT_AVAILABLE'
  | 'REVIEW_ITEM_NOT_DUE'
  | 'INVALID_RESPONSE'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type SmartReviewResult<T> = ServiceResult<T, SmartReviewErrorCode>;
