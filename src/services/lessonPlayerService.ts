import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import type { UnitVocabularyItem } from '../domain/catalog';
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
  ) => Promise<LessonPlayerResult<LoadedLessonData>>;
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

      const versionId = lesson.current_published_version_id;

      const [
        versionQuery,
        unitQuery,
        exercisesQuery,
        exerciseVersionsQuery,
        attemptsQuery,
        progressQuery,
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
        client
          .from('exercise_attempts')
          .select(ATTEMPT_COLUMNS)
          .eq('lesson_version_id', versionId)
          .order('submitted_at', { ascending: true }),
        client
          .from('lesson_progress')
          .select(LESSON_PROGRESS_COLUMNS)
          .eq('lesson_id', lesson.id)
          .maybeSingle(),
      ]);

      if (versionQuery.error) return mapLessonPlayerError(versionQuery.error);
      if (unitQuery.error) return mapLessonPlayerError(unitQuery.error);
      if (exercisesQuery.error) return mapLessonPlayerError(exercisesQuery.error);
      if (exerciseVersionsQuery.error) {
        return mapLessonPlayerError(exerciseVersionsQuery.error);
      }
      if (attemptsQuery.error) return mapLessonPlayerError(attemptsQuery.error);
      if (progressQuery.error) return mapLessonPlayerError(progressQuery.error);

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
      if (progressQuery.data !== null && progressQuery.data !== undefined) {
        if (findForbiddenPublicCurriculumKeys(progressQuery.data).length > 0) {
          return createErrorResult<LessonPlayerErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }
        const parsedProgress = LessonProgressRowSchema.safeParse(
          progressQuery.data,
        );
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
