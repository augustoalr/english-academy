import type { z } from 'zod';
import type { ServiceResult } from './appStatus';
import {
  findForbiddenPublicCurriculumKeys,
  type CefrLevelIdSchema,
  type UnitLearningOutcomeSchema,
  type UnitVocabularyItemSchema,
} from './curriculumSchema';

export type CefrLevelId = z.infer<typeof CefrLevelIdSchema>;
export type UnitLearningOutcome = z.infer<typeof UnitLearningOutcomeSchema>;
export type UnitVocabularyItem = z.infer<typeof UnitVocabularyItemSchema>;

export type CatalogLessonStatus = 'not_started' | 'in_progress' | 'completed';

export type CatalogErrorCode =
  | 'UNAUTHENTICATED'
  | 'NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type CatalogResult<T> = ServiceResult<T, CatalogErrorCode>;

export interface CatalogLevelSummary {
  readonly id: CefrLevelId;
  readonly sortOrder: number;
  readonly titleEn: string;
  readonly titleEs: string;
}

export interface CatalogLessonSummary {
  readonly id: string;
  readonly unitId: string;
  readonly sortOrder: number;
  readonly versionId: string;
  readonly versionNumber: number;
  readonly titleEn: string;
  readonly titleEs: string;
  readonly summaryEs: string;
  readonly estimatedMinutes: number;
  readonly status: CatalogLessonStatus;
  readonly practicedExercisesCount: number;
}

export interface CatalogUnitSummary {
  readonly id: string;
  readonly levelId: CefrLevelId;
  readonly sortOrder: number;
  readonly titleEn: string;
  readonly titleEs: string;
  readonly summaryEs: string;
  readonly publishedLessonsCount: number;
  readonly completedLessonsCount: number;
}

export interface CatalogUnitDetail extends CatalogUnitSummary {
  readonly level: CatalogLevelSummary;
  readonly learningOutcomes: readonly UnitLearningOutcome[];
  readonly vocabularyBank: readonly UnitVocabularyItem[];
  readonly lessons: readonly CatalogLessonSummary[];
}

export interface DashboardSnapshot {
  readonly currentLevel: CatalogLevelSummary | null;
  readonly currentUnit: CatalogUnitSummary | null;
  readonly recommendedLesson: CatalogLessonSummary | null;
  readonly completedLessonsCount: number;
  readonly publishedLessonsCount: number;
  readonly dueReviewCount: number;
  readonly units: readonly CatalogUnitSummary[];
}

/**
 * Deriva el estado de la lección a partir de los intentos reales registrados.
 * En T-06 no existe `lesson_progress` (T-08), por lo que solo se distingue
 * `not_started` (0 ejercicios practicados) e `in_progress` (>= 1).
 */
export function deriveCatalogLessonStatus(
  practicedExercisesCount: number,
): CatalogLessonStatus {
  if (!Number.isFinite(practicedExercisesCount) || practicedExercisesCount <= 0) {
    return 'not_started';
  }
  return 'in_progress';
}

/**
 * Verifica que un payload de currículo no contenga claves privadas prohibidas.
 */
export function hasForbiddenCurriculumKeys(payload: unknown): boolean {
  return findForbiddenPublicCurriculumKeys(payload).length > 0;
}
