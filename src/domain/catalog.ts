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

export interface LevelPrerequisiteRule {
  readonly levelId: CefrLevelId;
  readonly prerequisiteLevelId: CefrLevelId;
  readonly requiredAssessmentId: string;
}

export interface UnitPrerequisiteRule {
  readonly unitId: string;
  readonly prerequisiteUnitId: string;
  readonly requiredAssessmentId: string;
}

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
  readonly prerequisiteLessonIds: readonly string[];
  readonly isLocked: boolean;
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
  readonly isLocked?: boolean;
  readonly unlockPrerequisiteUnitId?: string | null;
  readonly unlockRequiredAssessmentId?: string | null;
}

export interface CatalogUnitDetail extends CatalogUnitSummary {
  readonly level: CatalogLevelSummary;
  readonly learningOutcomes: readonly UnitLearningOutcome[];
  readonly vocabularyBank: readonly UnitVocabularyItem[];
  readonly lessons: readonly CatalogLessonSummary[];
  readonly isLevelLocked?: boolean;
  readonly unlockPrerequisiteLevelId?: CefrLevelId | null;
  readonly unlockAssessmentUnitId?: string | null;
  readonly canTakePlacementExam?: boolean;
}

export interface CatalogLevelDashboardOverview {
  readonly level: CatalogLevelSummary;
  readonly units: readonly CatalogUnitSummary[];
  readonly publishedLessonsCount: number;
  readonly completedLessonsCount: number;
  readonly recommendedUnit: CatalogUnitSummary | null;
  readonly recommendedLesson: CatalogLessonSummary | null;
  readonly isLocked?: boolean;
  readonly unlockPrerequisiteLevelId?: CefrLevelId | null;
  readonly unlockAssessmentUnitId?: string | null;
  readonly canTakePlacementExam?: boolean;
}

export interface DashboardRecentAssessment {
  readonly attemptId: string;
  readonly assessmentId: string;
  readonly unitId: string;
  readonly unitTitleEs: string;
  readonly levelId: CefrLevelId;
  readonly attemptNumber: number;
  readonly earnedPoints: number;
  readonly maxPoints: number;
  readonly scorePercent: number;
  readonly passThresholdPercent: number;
  readonly passed: boolean;
  readonly submittedAt: string;
}

export interface DashboardSnapshot {
  readonly currentLevel: CatalogLevelSummary | null;
  readonly currentUnit: CatalogUnitSummary | null;
  readonly recommendedLesson: CatalogLessonSummary | null;
  readonly completedLessonsCount: number;
  readonly publishedLessonsCount: number;
  readonly dueReviewCount: number;
  readonly units: readonly CatalogUnitSummary[];
  readonly levels?: readonly CatalogLevelDashboardOverview[];
  readonly recentAssessments?: readonly DashboardRecentAssessment[];
}

/**
 * Resuelve el listado de niveles del Dashboard manteniendo compatibilidad
 * con fixtures o snapshots previos que no incluyen el campo `levels`.
 */
export function resolveDashboardLevels(
  snapshot: DashboardSnapshot,
): readonly CatalogLevelDashboardOverview[] {
  if (Array.isArray(snapshot.levels)) {
    return snapshot.levels;
  }
  if (!snapshot.currentLevel) {
    return [];
  }
  return [
    {
      level: snapshot.currentLevel,
      units: snapshot.units,
      publishedLessonsCount: snapshot.publishedLessonsCount,
      completedLessonsCount: snapshot.completedLessonsCount,
      recommendedUnit: snapshot.currentUnit,
      recommendedLesson: snapshot.recommendedLesson,
    },
  ];
}

/**
 * Deriva el estado de la lección a partir de los intentos reales registrados
 * y el estado de finalización persistido en `lesson_progress`.
 */
export function deriveCatalogLessonStatus(
  practicedExercisesCount: number,
  isCompleted = false,
): CatalogLessonStatus {
  if (isCompleted) {
    return 'completed';
  }
  if (!Number.isFinite(practicedExercisesCount) || practicedExercisesCount <= 0) {
    return 'not_started';
  }
  return 'in_progress';
}

/**
 * Determina si un nivel CEFR está desbloqueado para el estudiante (espejo 1:1 de
 * `private.is_level_unlocked`). Conserva el invariante histórico: si el usuario
 * ya completó alguna lección o aprobó alguna evaluación dentro del nivel, sigue
 * desbloqueado.
 */
export function computeIsLevelUnlocked(
  levelId: CefrLevelId,
  levelPrerequisites: readonly LevelPrerequisiteRule[],
  passedAssessmentIds: ReadonlySet<string>,
  historicalUnlockedLevelIds?: ReadonlySet<CefrLevelId>,
): boolean {
  if (historicalUnlockedLevelIds?.has(levelId)) {
    return true;
  }
  const requiredRules = levelPrerequisites.filter(
    (rule) => rule.levelId === levelId,
  );
  return requiredRules.every((rule) =>
    passedAssessmentIds.has(rule.requiredAssessmentId),
  );
}

/**
 * Determina si una unidad está desbloqueada para el estudiante (espejo 1:1 de
 * `private.is_unit_unlocked`). Conserva el invariante histórico: si el usuario
 * ya completó alguna lección o aprobó alguna evaluación dentro de la unidad,
 * sigue desbloqueada aunque cambien los prerrequisitos.
 */
export function computeIsUnitUnlocked(
  unitId: string,
  isLevelUnlocked: boolean,
  unitRules: readonly UnitPrerequisiteRule[],
  passedAssessmentIds: ReadonlySet<string>,
  historicalUnlockedUnitIds?: ReadonlySet<string>,
): boolean {
  if (historicalUnlockedUnitIds?.has(unitId)) {
    return true;
  }
  if (!isLevelUnlocked) {
    return false;
  }
  const requiredRules = unitRules.filter((rule) => rule.unitId === unitId);
  return requiredRules.every((rule) =>
    passedAssessmentIds.has(rule.requiredAssessmentId),
  );
}

/**
 * Determina si una lección está bloqueada para el estudiante.
 * Invariante de repaso permanente: una lección ya completada nunca se marca bloqueada.
 */
export function computeIsLessonLocked(
  prerequisiteLessonIds: readonly string[],
  completedLessonIds: ReadonlySet<string>,
  lessonId: string,
): boolean {
  if (completedLessonIds.has(lessonId)) {
    return false;
  }
  return prerequisiteLessonIds.some(
    (prerequisiteId) => !completedLessonIds.has(prerequisiteId),
  );
}

/**
 * Verifica que un payload de currículo no contenga claves privadas prohibidas.
 */
export function hasForbiddenCurriculumKeys(payload: unknown): boolean {
  return findForbiddenPublicCurriculumKeys(payload).length > 0;
}
