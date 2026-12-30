import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import {
  computeIsLessonLocked,
  computeIsLevelUnlocked,
  computeIsUnitUnlocked,
  type CefrLevelId,
  type LevelPrerequisiteRule,
  type UnitPrerequisiteRule,
  type UnitVocabularyItem,
} from '../domain/catalog';
import {
  findForbiddenPublicCurriculumKeys,
  PublicExercisePromptSchema,
  PublicLessonVersionSchema,
  PublicUnitSchema,
} from '../domain/curriculumSchema';
import {
  summarizePriorAttempts,
  type LessonPlayerErrorCode,
  type LessonPlayerResult,
  type LoadedLessonData,
  type PriorAttemptRowInput,
  type PublishedLessonExercise,
} from '../domain/lessonPlayer';
import {
  LessonProgressRowSchema,
  mapLessonProgressRowToSummary,
  type LessonProgressSummary,
} from '../domain/lessonProgress';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface LessonPlayerService {
  readonly getPublishedLesson: (
    lessonId: string,
    userId?: string,
  ) => Promise<LessonPlayerResult<LoadedLessonData>>;
}

interface LessonPrerequisiteRow {
  readonly lesson_id: string;
  readonly prerequisite_lesson_id: string;
}

interface LevelPrerequisiteRow {
  readonly level_id: CefrLevelId;
  readonly prerequisite_level_id: CefrLevelId;
  readonly required_assessment_id: string;
}

interface UnitPrerequisiteRow {
  readonly unit_id: string;
  readonly prerequisite_unit_id: string;
  readonly required_assessment_id: string;
}

interface UnitLevelRow {
  readonly id: string;
  readonly level_id: CefrLevelId;
}

interface PassedAssessmentAttemptRow {
  readonly assessment_id: string;
  readonly unit_id: string;
  readonly passed: boolean;
}

interface LessonIdRow {
  readonly id: string;
  readonly unit_id?: string;
}

interface CompletedProgressRow {
  readonly lesson_id: string;
  readonly status: string;
}

interface LessonRow {
  readonly id: string;
  readonly unit_id: string;
  readonly sort_order: number;
  readonly current_published_version_id: string | null;
  readonly status: string;
}

interface ExerciseRow {
  readonly id: string;
  readonly lesson_id: string;
  readonly sort_order: number;
}

interface ExerciseVersionRow {
  readonly id: string;
  readonly exercise_id: string;
  readonly lesson_version_id: string;
  readonly version_number: number;
  readonly status: string;
  readonly exercise_type: string;
  readonly prompt_payload: unknown;
  readonly points: number;
}

interface SupabaseLikeError {
  readonly code?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

const LESSON_COLUMNS =
  'id, unit_id, sort_order, current_published_version_id, status';
const LESSON_VERSION_COLUMNS =
  'id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json';
const UNIT_COLUMNS =
  'id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status';
const EXERCISE_COLUMNS = 'id, lesson_id, sort_order';
const EXERCISE_VERSION_COLUMNS =
  'id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points';
const ATTEMPT_COLUMNS =
  'exercise_id, exercise_version_id, is_correct, outcome, score, max_score, feedback_es, submitted_at';
const LESSON_PROGRESS_COLUMNS =
  'lesson_id, lesson_version_id, content_version, status, required_exercises_count, submitted_exercises_count, correct_exercises_count, started_at, last_activity_at, completed_at, completed_lesson_version_id, completed_content_version';
const LESSON_PREREQUISITE_COLUMNS = 'lesson_id, prerequisite_lesson_id';
const LEVEL_PREREQUISITE_COLUMNS =
  'level_id, prerequisite_level_id, required_assessment_id';
const UNIT_PREREQUISITE_COLUMNS =
  'unit_id, prerequisite_unit_id, required_assessment_id';

function extractErrorInfo(error: unknown): SupabaseLikeError {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const candidate = error as Record<string, unknown>;
  return {
    code: typeof candidate.code === 'string' ? candidate.code : undefined,
    status: typeof candidate.status === 'number' ? candidate.status : undefined,
    name: typeof candidate.name === 'string' ? candidate.name : undefined,
    message: typeof candidate.message === 'string' ? candidate.message : undefined,
  };
}

function mapLessonPlayerError(error: unknown): LessonPlayerResult<never> {
  const info = extractErrorInfo(error);
  if (
    info.status === 401 ||
    info.status === 403 ||
    info.code === 'PGRST301' ||
    info.code === '42501'
  ) {
    return createErrorResult<LessonPlayerErrorCode>('UNAUTHENTICATED', false);
  }

  if (
    error instanceof TypeError ||
    info.name === 'TypeError' ||
    info.name === 'FetchError' ||
    info.status === 0 ||
    (info.message !== undefined && info.message.toLowerCase().includes('fetch'))
  ) {
    return createErrorResult<LessonPlayerErrorCode>('NETWORK_ERROR', true);
  }

  return createErrorResult<LessonPlayerErrorCode>('UNEXPECTED_ERROR', true);
}

export function createLessonPlayerService(
  clientProvider: BackendClientWrapper = backendClient,
): LessonPlayerService {
  const getPublishedLesson = async (
    lessonId: string,
    userId?: string,
  ): Promise<LessonPlayerResult<LoadedLessonData>> => {
    const trimmedLessonId = lessonId.trim();
    if (!trimmedLessonId) {
      return createErrorResult<LessonPlayerErrorCode>('NOT_FOUND', false);
    }

    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<LessonPlayerErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }

    const client = clientResult.data;
    const hasUserId = typeof userId === 'string' && userId.length > 0;

    try {
      const lessonQuery = await client
        .from('lessons')
        .select(LESSON_COLUMNS)
        .eq('id', trimmedLessonId)
        .eq('status', 'published')
        .maybeSingle();

      if (lessonQuery.error) {
        return mapLessonPlayerError(lessonQuery.error);
      }

      const lesson = lessonQuery.data as LessonRow | null;
      if (!lesson || !lesson.current_published_version_id) {
        return createErrorResult<LessonPlayerErrorCode>('NOT_FOUND', false);
      }

      const prerequisitesQuery = await client
        .from('lesson_prerequisites')
        .select(LESSON_PREREQUISITE_COLUMNS)
        .eq('lesson_id', lesson.id);

      if (prerequisitesQuery.error) {
        return mapLessonPlayerError(prerequisitesQuery.error);
      }

      const prerequisiteLessonIds = Array.from(
        new Set(
          ((prerequisitesQuery.data ?? []) as LessonPrerequisiteRow[]).map(
            (row) => row.prerequisite_lesson_id,
          ),
        ),
      );
      const progressLessonIds = Array.from(
        new Set([lesson.id, ...prerequisiteLessonIds]),
      );

      let progressBuilder = client
        .from('lesson_progress')
        .select(LESSON_PROGRESS_COLUMNS)
        .in('lesson_id', progressLessonIds);
      if (hasUserId) {
        progressBuilder = progressBuilder.eq('user_id', userId);
      }

      const progressQuery = await progressBuilder;
      if (progressQuery.error) {
        return mapLessonPlayerError(progressQuery.error);
      }

      const rawProgressRows = Array.isArray(progressQuery.data)
        ? (progressQuery.data as Array<Record<string, unknown>>)
        : [];

      const completedLessonIds = new Set<string>();
      let ownProgressRaw: Record<string, unknown> | null = null;
      for (const row of rawProgressRows) {
        const rowLessonId =
          typeof row.lesson_id === 'string' ? row.lesson_id : null;
        if (rowLessonId === null) {
          continue;
        }
        if (row.status === 'completed') {
          completedLessonIds.add(rowLessonId);
        }
        if (rowLessonId === lesson.id && ownProgressRaw === null) {
          ownProgressRaw = row;
        }
      }

      if (
        computeIsLessonLocked(
          prerequisiteLessonIds,
          completedLessonIds,
          lesson.id,
        )
      ) {
        return createErrorResult<LessonPlayerErrorCode>('LESSON_LOCKED', false);
      }

      if (!completedLessonIds.has(lesson.id)) {
        const [unitLevelQuery, levelPrereqQuery, unitPrereqQuery] =
          await Promise.all([
            client
              .from('units')
              .select('id, level_id')
              .eq('id', lesson.unit_id)
              .maybeSingle(),
            client
              .from('level_prerequisites')
              .select(LEVEL_PREREQUISITE_COLUMNS),
            client
              .from('unit_prerequisites')
              .select(UNIT_PREREQUISITE_COLUMNS),
          ]);

        if (unitLevelQuery.error) {
          return mapLessonPlayerError(unitLevelQuery.error);
        }
        if (levelPrereqQuery.error) {
          return mapLessonPlayerError(levelPrereqQuery.error);
        }
        if (unitPrereqQuery.error) {
          return mapLessonPlayerError(unitPrereqQuery.error);
        }

        const unitLevelRow = (unitLevelQuery.data ?? null) as UnitLevelRow | null;
        const levelPrereqRows = Array.isArray(levelPrereqQuery.data)
          ? (levelPrereqQuery.data as LevelPrerequisiteRow[])
          : [];
        const unitPrereqRows = Array.isArray(unitPrereqQuery.data)
          ? (unitPrereqQuery.data as UnitPrerequisiteRow[])
          : [];
        const levelRules: LevelPrerequisiteRule[] = levelPrereqRows.map(
          (row) => ({
            levelId: row.level_id,
            prerequisiteLevelId: row.prerequisite_level_id,
            requiredAssessmentId: row.required_assessment_id,
          }),
        );
        const unitRules: UnitPrerequisiteRule[] = unitPrereqRows.map((row) => ({
          unitId: row.unit_id,
          prerequisiteUnitId: row.prerequisite_unit_id,
          requiredAssessmentId: row.required_assessment_id,
        }));

        const hasLevelRule =
          unitLevelRow !== null &&
          levelRules.some((rule) => rule.levelId === unitLevelRow.level_id);
        const hasUnitRule = unitRules.some(
          (rule) => rule.unitId === lesson.unit_id,
        );

        if (hasLevelRule || hasUnitRule) {
          let attemptsLevelBuilder = client
            .from('assessment_attempts')
            .select('assessment_id, unit_id, passed')
            .eq('passed', true);
          if (hasUserId) {
            attemptsLevelBuilder = attemptsLevelBuilder.eq('user_id', userId);
          }

          const [passedAttemptsQuery, levelUnitsQuery] = await Promise.all([
            attemptsLevelBuilder,
            hasLevelRule && unitLevelRow
              ? client
                  .from('units')
                  .select('id, level_id')
                  .eq('level_id', unitLevelRow.level_id)
              : Promise.resolve({ data: [], error: null }),
          ]);

          if (passedAttemptsQuery.error) {
            return mapLessonPlayerError(passedAttemptsQuery.error);
          }
          if (levelUnitsQuery.error) {
            return mapLessonPlayerError(levelUnitsQuery.error);
          }

          const passedAttemptRows = Array.isArray(passedAttemptsQuery.data)
            ? (passedAttemptsQuery.data as PassedAssessmentAttemptRow[])
            : [];
          const levelUnitRows = Array.isArray(levelUnitsQuery.data)
            ? (levelUnitsQuery.data as UnitLevelRow[])
            : levelUnitsQuery.data
              ? [levelUnitsQuery.data as UnitLevelRow]
              : [];

          const levelUnitIds = new Set<string>(
            levelUnitRows.map((row) => row.id),
          );
          levelUnitIds.add(lesson.unit_id);

          const passedAssessmentIds = new Set<string>();
          const historicalUnlockedLevelIds = new Set<CefrLevelId>();
          const historicalUnlockedUnitIds = new Set<string>();
          for (const attemptRow of passedAttemptRows) {
            if (attemptRow.passed) {
              passedAssessmentIds.add(attemptRow.assessment_id);
              if (attemptRow.unit_id === lesson.unit_id) {
                historicalUnlockedUnitIds.add(lesson.unit_id);
              }
              if (unitLevelRow && levelUnitIds.has(attemptRow.unit_id)) {
                historicalUnlockedLevelIds.add(unitLevelRow.level_id);
              }
            }
          }

          let isLevelUnlocked =
            hasLevelRule && unitLevelRow
              ? computeIsLevelUnlocked(
                  unitLevelRow.level_id,
                  levelRules,
                  passedAssessmentIds,
                  historicalUnlockedLevelIds,
                )
              : true;
          let isUnitUnlocked = computeIsUnitUnlocked(
            lesson.unit_id,
            isLevelUnlocked,
            unitRules,
            passedAssessmentIds,
            historicalUnlockedUnitIds,
          );

          if (!isLevelUnlocked || !isUnitUnlocked) {
            const unitsToInspect =
              hasLevelRule && !isLevelUnlocked
                ? Array.from(levelUnitIds)
                : [lesson.unit_id];
            const levelLessonsQuery = await client
              .from('lessons')
              .select('id, unit_id')
              .in('unit_id', unitsToInspect);

            if (levelLessonsQuery.error) {
              return mapLessonPlayerError(levelLessonsQuery.error);
            }

            const levelLessonRows = Array.isArray(levelLessonsQuery.data)
              ? (levelLessonsQuery.data as LessonIdRow[])
              : [];
            const lessonUnitById = new Map<string, string>();
            for (const row of levelLessonRows) {
              lessonUnitById.set(row.id, row.unit_id ?? lesson.unit_id);
            }
            const levelLessonIds = levelLessonRows.map((row) => row.id);

            if (levelLessonIds.length > 0) {
              let completedLevelBuilder = client
                .from('lesson_progress')
                .select('lesson_id, status')
                .eq('status', 'completed')
                .in('lesson_id', levelLessonIds);
              if (hasUserId) {
                completedLevelBuilder = completedLevelBuilder.eq(
                  'user_id',
                  userId,
                );
              }
              const completedLevelQuery = await completedLevelBuilder;
              if (completedLevelQuery.error) {
                return mapLessonPlayerError(completedLevelQuery.error);
              }

              const completedRows = Array.isArray(completedLevelQuery.data)
                ? (completedLevelQuery.data as CompletedProgressRow[])
                : [];
              for (const row of completedRows) {
                if (row.status === 'completed') {
                  const rowUnitId =
                    lessonUnitById.get(row.lesson_id) ?? lesson.unit_id;
                  if (rowUnitId === lesson.unit_id) {
                    historicalUnlockedUnitIds.add(lesson.unit_id);
                  }
                  if (unitLevelRow && levelUnitIds.has(rowUnitId)) {
                    historicalUnlockedLevelIds.add(unitLevelRow.level_id);
                  }
                }
              }
            }

            isLevelUnlocked =
              hasLevelRule && unitLevelRow
                ? computeIsLevelUnlocked(
                    unitLevelRow.level_id,
                    levelRules,
                    passedAssessmentIds,
                    historicalUnlockedLevelIds,
                  )
                : true;
            isUnitUnlocked = computeIsUnitUnlocked(
              lesson.unit_id,
              isLevelUnlocked,
              unitRules,
              passedAssessmentIds,
              historicalUnlockedUnitIds,
            );
          }

          if (!isUnitUnlocked) {
            return createErrorResult<LessonPlayerErrorCode>(
              'LESSON_LOCKED',
              false,
            );
          }
        }
      }

      const versionId = lesson.current_published_version_id;

      let attemptsBuilder = client
        .from('exercise_attempts')
        .select(ATTEMPT_COLUMNS)
        .eq('lesson_version_id', versionId);
      if (hasUserId) {
        attemptsBuilder = attemptsBuilder.eq('user_id', userId);
      }

      const [
        versionQuery,
        unitQuery,
        exercisesQuery,
        exerciseVersionsQuery,
        attemptsQuery,
      ] = await Promise.all([
        client
          .from('lesson_versions')
          .select(LESSON_VERSION_COLUMNS)
          .eq('id', versionId)
          .eq('status', 'published')
          .maybeSingle(),
        client
          .from('units')
          .select(UNIT_COLUMNS)
          .eq('id', lesson.unit_id)
          .eq('status', 'published')
          .maybeSingle(),
        client
          .from('exercises')
          .select(EXERCISE_COLUMNS)
          .eq('lesson_id', lesson.id)
          .order('sort_order', { ascending: true }),
        client
          .from('exercise_versions')
          .select(EXERCISE_VERSION_COLUMNS)
          .eq('lesson_version_id', versionId)
          .eq('status', 'published'),
        attemptsBuilder.order('submitted_at', { ascending: true }),
      ]);

      if (versionQuery.error) return mapLessonPlayerError(versionQuery.error);
      if (unitQuery.error) return mapLessonPlayerError(unitQuery.error);
      if (exercisesQuery.error) return mapLessonPlayerError(exercisesQuery.error);
      if (exerciseVersionsQuery.error) {
        return mapLessonPlayerError(exerciseVersionsQuery.error);
      }
      if (attemptsQuery.error) return mapLessonPlayerError(attemptsQuery.error);

      if (!versionQuery.data || !unitQuery.data) {
        return createErrorResult<LessonPlayerErrorCode>('NOT_FOUND', false);
      }

      if (
        findForbiddenPublicCurriculumKeys(versionQuery.data).length > 0 ||
        findForbiddenPublicCurriculumKeys(unitQuery.data).length > 0
      ) {
        return createErrorResult<LessonPlayerErrorCode>(
          'UNEXPECTED_ERROR',
          false,
        );
      }

      const parsedVersion = PublicLessonVersionSchema.safeParse(
        versionQuery.data,
      );
      const parsedUnit = PublicUnitSchema.safeParse(unitQuery.data);
      if (!parsedVersion.success || !parsedUnit.success) {
        return createErrorResult<LessonPlayerErrorCode>(
          'UNEXPECTED_ERROR',
          false,
        );
      }

      const exerciseRows = (exercisesQuery.data ?? []) as ExerciseRow[];
      const sortOrderByExerciseId = new Map<string, number>();
      for (const row of exerciseRows) {
        sortOrderByExerciseId.set(row.id, row.sort_order);
      }

      const exerciseVersionRows = (exerciseVersionsQuery.data ??
        []) as ExerciseVersionRow[];
      const exercisesById: Record<string, PublishedLessonExercise> = {};

      for (const ev of exerciseVersionRows) {
        if (findForbiddenPublicCurriculumKeys(ev.prompt_payload).length > 0) {
          return createErrorResult<LessonPlayerErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }

        const parsedPrompt = PublicExercisePromptSchema.safeParse(
          ev.prompt_payload,
        );
        if (!parsedPrompt.success) {
          return createErrorResult<LessonPlayerErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }

        exercisesById[ev.exercise_id] = {
          exerciseId: ev.exercise_id,
          exerciseVersionId: ev.id,
          sortOrder: sortOrderByExerciseId.get(ev.exercise_id) ?? 0,
          versionNumber: ev.version_number,
          points: ev.points,
          prompt: parsedPrompt.data,
        };
      }

      const vocabularyById: Record<string, UnitVocabularyItem> = {};
      for (const vocabItem of parsedUnit.data.vocabulary_bank) {
        vocabularyById[vocabItem.vocab_id] = vocabItem;
      }

      const priorAttemptsByExerciseId = summarizePriorAttempts(
        (attemptsQuery.data ?? []) as PriorAttemptRowInput[],
      );

      let lessonProgress: LessonProgressSummary | null = null;
      if (ownProgressRaw !== null) {
        if (findForbiddenPublicCurriculumKeys(ownProgressRaw).length > 0) {
          return createErrorResult<LessonPlayerErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }
        const parsedProgress = LessonProgressRowSchema.safeParse(ownProgressRaw);
        if (!parsedProgress.success) {
          return createErrorResult<LessonPlayerErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }
        lessonProgress = mapLessonProgressRowToSummary(parsedProgress.data);
      }

      return createSuccessResult({
        lessonId: lesson.id,
        unitId: parsedUnit.data.id,
        unitTitleEs: parsedUnit.data.title_es,
        version: parsedVersion.data,
        exercisesById,
        vocabularyById,
        priorAttemptsByExerciseId,
        lessonProgress,
      });
    } catch (error) {
      return mapLessonPlayerError(error);
    }
  };

  return {
    getPublishedLesson,
  };
}

export const lessonPlayerService: LessonPlayerService =
  createLessonPlayerService();
