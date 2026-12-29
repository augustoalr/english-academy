import { z } from 'zod';
import type { ServiceResult } from './appStatus';
import { findForbiddenPublicCurriculumKeys } from './curriculumSchema';

const IsoTimestampStringSchema = z
  .string()
  .min(1)
  .refine((value) => Number.isFinite(Date.parse(value)), {
    message: 'Marca de tiempo ISO inválida.',
  });

export const LESSON_PASS_THRESHOLD_PERCENT = 80;

export function computeRequiredCorrectExercisesCount(
  requiredExercisesCount: number,
  thresholdPercent = LESSON_PASS_THRESHOLD_PERCENT,
): number {
  if (
    !Number.isFinite(requiredExercisesCount) ||
    !Number.isFinite(thresholdPercent) ||
    requiredExercisesCount <= 0 ||
    thresholdPercent <= 0
  ) {
    return 0;
  }

  const normalizedRequired = Math.trunc(requiredExercisesCount);
  if (normalizedRequired <= 0) {
    return 0;
  }

  return Math.ceil((normalizedRequired * thresholdPercent) / 100);
}

export function hasMetLessonAccuracyThreshold(
  correctCount: number,
  requiredCount: number,
  thresholdPercent = LESSON_PASS_THRESHOLD_PERCENT,
): boolean {
  if (
    !Number.isFinite(correctCount) ||
    !Number.isFinite(requiredCount) ||
    !Number.isFinite(thresholdPercent) ||
    requiredCount <= 0 ||
    correctCount < 0 ||
    thresholdPercent <= 0
  ) {
    return false;
  }

  const normalizedRequired = Math.trunc(requiredCount);
  if (normalizedRequired <= 0) {
    return false;
  }

  return (
    Math.trunc(correctCount) * 100 >= normalizedRequired * thresholdPercent
  );
}

export const LessonProgressStatusSchema = z.enum(['in_progress', 'completed']);

export const CompleteLessonInputSchema = z.string().uuid();

export const CompleteLessonResponseSchema = z
  .object({
    lesson_id: z.string().min(1),
    lesson_version_id: z.string().uuid(),
    content_version: z.number().int().positive(),
    status: z.literal('completed'),
    required_exercises_count: z.number().int().positive(),
    submitted_exercises_count: z.number().int().nonnegative(),
    correct_exercises_count: z.number().int().nonnegative(),
    started_at: IsoTimestampStringSchema,
    completed_at: IsoTimestampStringSchema,
    completed_lesson_version_id: z.string().uuid(),
    completed_content_version: z.number().int().positive(),
    already_completed: z.boolean(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
    for (const forbiddenPath of forbiddenPaths) {
      ctx.addIssue({
        code: 'custom',
        message: `Clave privada de respuesta prohibida en respuesta de progreso: ${forbiddenPath}`,
      });
    }

    if (value.submitted_exercises_count < value.required_exercises_count) {
      ctx.addIssue({
        code: 'custom',
        message:
          'submitted_exercises_count no puede ser menor que required_exercises_count en una lección completada.',
      });
    }

    if (value.correct_exercises_count > value.submitted_exercises_count) {
      ctx.addIssue({
        code: 'custom',
        message:
          'correct_exercises_count no puede ser mayor que submitted_exercises_count.',
      });
    }
  });

export const LessonProgressRowSchema = z
  .object({
    lesson_id: z.string().min(1),
    lesson_version_id: z.string().uuid(),
    content_version: z.number().int().positive(),
    status: LessonProgressStatusSchema,
    required_exercises_count: z.number().int().positive(),
    submitted_exercises_count: z.number().int().nonnegative(),
    correct_exercises_count: z.number().int().nonnegative(),
    started_at: IsoTimestampStringSchema,
    last_activity_at: IsoTimestampStringSchema,
    completed_at: IsoTimestampStringSchema.nullable(),
    completed_lesson_version_id: z.string().uuid().nullable(),
    completed_content_version: z.number().int().positive().nullable(),
  })
  .superRefine((value, ctx) => {
    const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
    for (const forbiddenPath of forbiddenPaths) {
      ctx.addIssue({
        code: 'custom',
        message: `Clave privada de respuesta prohibida en fila de progreso: ${forbiddenPath}`,
      });
    }

    if (value.correct_exercises_count > value.submitted_exercises_count) {
      ctx.addIssue({
        code: 'custom',
        message:
          'correct_exercises_count no puede ser mayor que submitted_exercises_count.',
      });
    }

    if (value.status === 'completed') {
      if (
        value.completed_at === null ||
        value.completed_lesson_version_id === null ||
        value.completed_content_version === null ||
        value.submitted_exercises_count < value.required_exercises_count
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'Fila completed inconsistente en lesson_progress.',
        });
      }
    } else if (
      value.completed_at !== null ||
      value.completed_lesson_version_id !== null ||
      value.completed_content_version !== null
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Fila in_progress no debe tener metadata de finalización.',
      });
    }
  });

export type LessonProgressStatus = z.infer<typeof LessonProgressStatusSchema>;
export type CompleteLessonResponse = z.infer<
  typeof CompleteLessonResponseSchema
>;
export type LessonProgressRow = z.infer<typeof LessonProgressRowSchema>;

export interface LessonProgressSummary {
  readonly lessonId: string;
  readonly lessonVersionId: string;
  readonly contentVersion: number;
  readonly status: LessonProgressStatus;
  readonly requiredExercisesCount: number;
  readonly submittedExercisesCount: number;
  readonly correctExercisesCount: number;
  readonly startedAt: string;
  readonly lastActivityAt: string;
  readonly completedAt: string | null;
  readonly completedLessonVersionId: string | null;
  readonly completedContentVersion: number | null;
}

export type LessonProgressErrorCode =
  | 'UNAUTHENTICATED'
  | 'LESSON_NOT_AVAILABLE'
  | 'LESSON_LOCKED'
  | 'INCOMPLETE_REQUIRED_EXERCISES'
  | 'INSUFFICIENT_CORRECT_EXERCISES'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type LessonProgressResult<T> = ServiceResult<T, LessonProgressErrorCode>;

export function mapLessonProgressRowToSummary(
  row: LessonProgressRow,
): LessonProgressSummary {
  return {
    lessonId: row.lesson_id,
    lessonVersionId: row.lesson_version_id,
    contentVersion: row.content_version,
    status: row.status,
    requiredExercisesCount: row.required_exercises_count,
    submittedExercisesCount: row.submitted_exercises_count,
    correctExercisesCount: row.correct_exercises_count,
    startedAt: row.started_at,
    lastActivityAt: row.last_activity_at,
    completedAt: row.completed_at,
    completedLessonVersionId: row.completed_lesson_version_id,
    completedContentVersion: row.completed_content_version,
  };
}

export function mapCompleteLessonResponseToSummary(
  response: CompleteLessonResponse,
): LessonProgressSummary {
  return {
    lessonId: response.lesson_id,
    lessonVersionId: response.lesson_version_id,
    contentVersion: response.content_version,
    status: response.status,
    requiredExercisesCount: response.required_exercises_count,
    submittedExercisesCount: response.submitted_exercises_count,
    correctExercisesCount: response.correct_exercises_count,
    startedAt: response.started_at,
    lastActivityAt: response.completed_at,
    completedAt: response.completed_at,
    completedLessonVersionId: response.completed_lesson_version_id,
    completedContentVersion: response.completed_content_version,
  };
}
