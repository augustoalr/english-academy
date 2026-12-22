import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import {
  deriveCatalogLessonStatus,
  hasForbiddenCurriculumKeys,
  type CatalogErrorCode,
  type CatalogLessonSummary,
  type CatalogLevelSummary,
  type CatalogResult,
  type CatalogUnitDetail,
  type CatalogUnitSummary,
  type CefrLevelId,
  type DashboardSnapshot,
} from '../domain/catalog';
import { PublicUnitSchema } from '../domain/curriculumSchema';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface CatalogService {
  readonly getDashboardSnapshot: (
    userId?: string,
  ) => Promise<CatalogResult<DashboardSnapshot>>;
  readonly getUnitDetail: (
    unitId: string,
  ) => Promise<CatalogResult<CatalogUnitDetail>>;
  readonly getLessonSummary: (
    lessonId: string,
  ) => Promise<CatalogResult<CatalogLessonSummary>>;
}

interface LevelRow {
  readonly id: CefrLevelId;
  readonly program_id: string;
  readonly sort_order: number;
  readonly title_en: string;
  readonly title_es: string;
  readonly status: string;
}

interface UnitRow {
  readonly id: string;
  readonly level_id: CefrLevelId;
  readonly sort_order: number;
  readonly title_en: string;
  readonly title_es: string;
  readonly summary_es: string;
  readonly learning_outcomes: unknown;
  readonly vocabulary_bank: unknown;
  readonly status: string;
}

interface LessonRow {
  readonly id: string;
  readonly unit_id: string;
  readonly sort_order: number;
  readonly current_published_version_id: string | null;
  readonly status: string;
}

interface LessonVersionMetadataRow {
  readonly id: string;
  readonly lesson_id: string;
  readonly version_number: number;
  readonly status: string;
  readonly title_en: string;
  readonly title_es: string;
  readonly summary_es: string;
  readonly estimated_minutes: number;
}

interface ExerciseAttemptRow {
  readonly lesson_id: string;
  readonly exercise_id: string;
}

interface LessonProgressCatalogRow {
  readonly lesson_id: string;
  readonly status: string;
  readonly submitted_exercises_count: number;
}

interface DueReviewScheduleRow {
  readonly review_item_id: string;
}

interface PublishedReviewItemIdRow {
  readonly id: string;
}

interface SupabaseLikeError {
  readonly code?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

const LEVEL_SELECT_COLUMNS =
  'id, program_id, sort_order, title_en, title_es, status';
const UNIT_SELECT_COLUMNS =
  'id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status';
const LESSON_SELECT_COLUMNS =
  'id, unit_id, sort_order, current_published_version_id, status';
const LESSON_VERSION_METADATA_COLUMNS =
  'id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes';
const ATTEMPT_SELECT_COLUMNS = 'lesson_id, exercise_id';
const LESSON_PROGRESS_SELECT_COLUMNS =
  'lesson_id, status, submitted_exercises_count';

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

function mapCatalogError(error: unknown): CatalogResult<never> {
  const info = extractErrorInfo(error);
  if (
    info.status === 401 ||
    info.code === 'PGRST301' ||
    info.code === '42501'
  ) {
    return createErrorResult<CatalogErrorCode>('UNAUTHENTICATED', false);
  }

  if (
    info.name === 'TypeError' ||
    info.status === 0 ||
    (info.message && info.message.toLowerCase().includes('fetch'))
  ) {
    return createErrorResult<CatalogErrorCode>('NETWORK_ERROR', true);
  }

  return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', true);
}

function countPracticedExercisesByLesson(
  attempts: readonly ExerciseAttemptRow[],
): ReadonlyMap<string, number> {
  const exercisesByLesson = new Map<string, Set<string>>();
  for (const attempt of attempts) {
    let set = exercisesByLesson.get(attempt.lesson_id);
    if (!set) {
      set = new Set<string>();
      exercisesByLesson.set(attempt.lesson_id, set);
    }
    set.add(attempt.exercise_id);
  }

  const counts = new Map<string, number>();
  for (const [lessonId, exerciseSet] of exercisesByLesson.entries()) {
    counts.set(lessonId, exerciseSet.size);
  }
  return counts;
}

function buildLessonSummary(
  lesson: LessonRow,
  version: LessonVersionMetadataRow,
  practicedExercisesCount: number,
  progressRow?: LessonProgressCatalogRow,
): CatalogLessonSummary {
  const isCompleted = progressRow?.status === 'completed';
  const effectivePracticedCount = Math.max(
    practicedExercisesCount,
    typeof progressRow?.submitted_exercises_count === 'number'
      ? progressRow.submitted_exercises_count
      : 0,
  );

  return {
    id: lesson.id,
    unitId: lesson.unit_id,
    sortOrder: lesson.sort_order,
    versionId: version.id,
    versionNumber: version.version_number,
    titleEn: version.title_en,
    titleEs: version.title_es,
    summaryEs: version.summary_es,
    estimatedMinutes: version.estimated_minutes,
    status: deriveCatalogLessonStatus(effectivePracticedCount, isCompleted),
    practicedExercisesCount: effectivePracticedCount,
  };
}

function mapLevelRow(row: LevelRow): CatalogLevelSummary {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    titleEn: row.title_en,
    titleEs: row.title_es,
  };
}

async function fetchAttemptsForLessons(
  client: SupabaseClient,
  lessonIds: readonly string[],
): Promise<CatalogResult<ReadonlyMap<string, number>>> {
  if (lessonIds.length === 0) {
    return createSuccessResult(new Map<string, number>());
  }

  const { data, error } = await client
    .from('exercise_attempts')
    .select(ATTEMPT_SELECT_COLUMNS)
    .in('lesson_id', [...lessonIds]);

  if (error) {
    return mapCatalogError(error);
  }

  return createSuccessResult(
    countPracticedExercisesByLesson((data ?? []) as ExerciseAttemptRow[]),
  );
}

async function fetchLessonProgressForLessons(
  client: SupabaseClient,
  lessonIds: readonly string[],
): Promise<CatalogResult<ReadonlyMap<string, LessonProgressCatalogRow>>> {
  if (lessonIds.length === 0) {
    return createSuccessResult(new Map<string, LessonProgressCatalogRow>());
  }

  const { data, error } = await client
    .from('lesson_progress')
    .select(LESSON_PROGRESS_SELECT_COLUMNS)
    .in('lesson_id', [...lessonIds]);

  if (error) {
    return mapCatalogError(error);
  }

  const progressByLesson = new Map<string, LessonProgressCatalogRow>();
  for (const row of (data ?? []) as LessonProgressCatalogRow[]) {
    progressByLesson.set(row.lesson_id, row);
  }

  return createSuccessResult(progressByLesson);
}

async function fetchDueReviewCount(
  client: SupabaseClient,
  userId?: string,
): Promise<CatalogResult<number>> {
  const nowIso = new Date().toISOString();
  let query = client
    .from('user_review_schedule')
    .select('review_item_id')
    .lte('due_at', nowIso);

  if (typeof userId === 'string' && userId.length > 0) {
    query = query.eq('user_id', userId);
  }

  const { data: scheduleData, error: scheduleError } = await query;
  if (scheduleError) {
    return mapCatalogError(scheduleError);
  }

  const dueRows = (scheduleData ?? []) as DueReviewScheduleRow[];
  if (dueRows.length === 0) {
    return createSuccessResult(0);
  }

  const reviewItemIds = Array.from(
    new Set(dueRows.map((row) => row.review_item_id)),
  );
  const { data: itemsData, error: itemsError } = await client
    .from('review_items')
    .select('id')
    .in('id', reviewItemIds)
    .eq('status', 'published');

  if (itemsError) {
    return mapCatalogError(itemsError);
  }

  const publishedIds = new Set(
    ((itemsData ?? []) as PublishedReviewItemIdRow[]).map((row) => row.id),
  );

  let count = 0;
  for (const row of dueRows) {
    if (publishedIds.has(row.review_item_id)) {
      count += 1;
    }
  }

  return createSuccessResult(count);
}

export function createCatalogService(
  clientProvider: BackendClientWrapper = backendClient,
): CatalogService {
  const getClientOrError = (): CatalogResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<CatalogErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  return {
    async getDashboardSnapshot(userId) {
      const clientResult = getClientOrError();
      if (!clientResult.ok) {
        return clientResult;
      }
      const client = clientResult.data;

      try {
        const [levelsRes, unitsRes, lessonsRes, versionsRes] = await Promise.all([
          client
            .from('levels')
            .select(LEVEL_SELECT_COLUMNS)
            .eq('status', 'published')
            .order('sort_order', { ascending: true }),
          client
            .from('units')
            .select(UNIT_SELECT_COLUMNS)
            .eq('status', 'published')
            .order('sort_order', { ascending: true }),
          client
            .from('lessons')
            .select(LESSON_SELECT_COLUMNS)
            .eq('status', 'published')
            .order('sort_order', { ascending: true }),
          client
            .from('lesson_versions')
            .select(LESSON_VERSION_METADATA_COLUMNS)
            .eq('status', 'published'),
        ]);

        if (levelsRes.error) return mapCatalogError(levelsRes.error);
        if (unitsRes.error) return mapCatalogError(unitsRes.error);
        if (lessonsRes.error) return mapCatalogError(lessonsRes.error);
        if (versionsRes.error) return mapCatalogError(versionsRes.error);

        const levelRows = (levelsRes.data ?? []) as LevelRow[];
        const unitRows = (unitsRes.data ?? []) as UnitRow[];
        const lessonRows = (lessonsRes.data ?? []) as LessonRow[];
        const versionRows = (versionsRes.data ?? []) as LessonVersionMetadataRow[];

        if (
          hasForbiddenCurriculumKeys(levelRows) ||
          hasForbiddenCurriculumKeys(unitRows) ||
          hasForbiddenCurriculumKeys(lessonRows) ||
          hasForbiddenCurriculumKeys(versionRows)
        ) {
          return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
        }

        const lessonIds = lessonRows.map((lesson) => lesson.id);
        const [attemptsResult, progressResult, dueReviewResult] =
          await Promise.all([
            fetchAttemptsForLessons(client, lessonIds),
            fetchLessonProgressForLessons(client, lessonIds),
            fetchDueReviewCount(client, userId),
          ]);
        if (!attemptsResult.ok) {
          return attemptsResult;
        }
        if (!progressResult.ok) {
          return progressResult;
        }
        if (!dueReviewResult.ok) {
          return dueReviewResult;
        }
        const practicedByLesson = attemptsResult.data;
        const progressByLesson = progressResult.data;
        const dueReviewCount = dueReviewResult.data;

        const versionById = new Map<string, LessonVersionMetadataRow>();
        for (const version of versionRows) {
          versionById.set(version.id, version);
        }

        const lessonsByUnit = new Map<string, CatalogLessonSummary[]>();
        for (const lesson of lessonRows) {
          if (!lesson.current_published_version_id) {
            continue;
          }
          const version = versionById.get(lesson.current_published_version_id);
          if (!version) {
            continue;
          }
          const summary = buildLessonSummary(
            lesson,
            version,
            practicedByLesson.get(lesson.id) ?? 0,
            progressByLesson.get(lesson.id),
          );
          const list = lessonsByUnit.get(lesson.unit_id) ?? [];
          list.push(summary);
          lessonsByUnit.set(lesson.unit_id, list);
        }

        const units: CatalogUnitSummary[] = unitRows.map((unit) => {
          const unitLessons = lessonsByUnit.get(unit.id) ?? [];
          const unitCompletedCount = unitLessons.filter(
            (lesson) => lesson.status === 'completed',
          ).length;
          return {
            id: unit.id,
            levelId: unit.level_id,
            sortOrder: unit.sort_order,
            titleEn: unit.title_en,
            titleEs: unit.title_es,
            summaryEs: unit.summary_es,
            publishedLessonsCount: unitLessons.length,
            completedLessonsCount: unitCompletedCount,
          };
        });

        const currentLevel = levelRows[0] ? mapLevelRow(levelRows[0]) : null;
        const currentUnit = units[0] ?? null;
        const currentUnitLessons = currentUnit
          ? (lessonsByUnit.get(currentUnit.id) ?? [])
          : [];
        const recommendedLesson =
          currentUnitLessons.find((lesson) => lesson.status !== 'completed') ??
          currentUnitLessons[0] ??
          null;
        const publishedLessonsCount = units.reduce(
          (total, unit) => total + unit.publishedLessonsCount,
          0,
        );
        const completedLessonsCount = units.reduce(
          (total, unit) => total + unit.completedLessonsCount,
          0,
        );

        return createSuccessResult<DashboardSnapshot>({
          currentLevel,
          currentUnit,
          recommendedLesson,
          completedLessonsCount,
          publishedLessonsCount,
          dueReviewCount,
          units,
        });
      } catch (error) {
        return mapCatalogError(error);
      }
    },

    async getUnitDetail(unitId) {
      const clientResult = getClientOrError();
      if (!clientResult.ok) {
        return clientResult;
      }
      const client = clientResult.data;

      try {
        const { data: unitData, error: unitError } = await client
          .from('units')
          .select(UNIT_SELECT_COLUMNS)
          .eq('id', unitId)
          .eq('status', 'published')
          .maybeSingle();

        if (unitError) {
          return mapCatalogError(unitError);
        }

        if (!unitData) {
          return createErrorResult<CatalogErrorCode>('NOT_FOUND', false);
        }

        if (hasForbiddenCurriculumKeys(unitData)) {
          return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
        }

        const parsedUnit = PublicUnitSchema.safeParse(unitData);
        if (!parsedUnit.success) {
          return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
        }
        const unit = parsedUnit.data;

        const [levelRes, lessonsRes] = await Promise.all([
          client
            .from('levels')
            .select(LEVEL_SELECT_COLUMNS)
            .eq('id', unit.level_id)
            .eq('status', 'published')
            .maybeSingle(),
          client
            .from('lessons')
            .select(LESSON_SELECT_COLUMNS)
            .eq('unit_id', unit.id)
            .eq('status', 'published')
            .order('sort_order', { ascending: true }),
        ]);

        if (levelRes.error) return mapCatalogError(levelRes.error);
        if (lessonsRes.error) return mapCatalogError(lessonsRes.error);

        const levelRow = levelRes.data as LevelRow | null;
        if (!levelRow) {
          return createErrorResult<CatalogErrorCode>('NOT_FOUND', false);
        }

        const lessonRows = (lessonsRes.data ?? []) as LessonRow[];
        if (hasForbiddenCurriculumKeys(lessonRows)) {
          return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
        }

        const versionIds = lessonRows
          .map((lesson) => lesson.current_published_version_id)
          .filter((id): id is string => typeof id === 'string' && id.length > 0);

        let versionRows: LessonVersionMetadataRow[] = [];
        if (versionIds.length > 0) {
          const versionsRes = await client
            .from('lesson_versions')
            .select(LESSON_VERSION_METADATA_COLUMNS)
            .in('id', versionIds)
            .eq('status', 'published');

          if (versionsRes.error) {
            return mapCatalogError(versionsRes.error);
          }
          versionRows = (versionsRes.data ?? []) as LessonVersionMetadataRow[];
          if (hasForbiddenCurriculumKeys(versionRows)) {
            return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
          }
        }

        const lessonIds = lessonRows.map((lesson) => lesson.id);
        const [attemptsResult, progressResult] = await Promise.all([
          fetchAttemptsForLessons(client, lessonIds),
          fetchLessonProgressForLessons(client, lessonIds),
        ]);
        if (!attemptsResult.ok) {
          return attemptsResult;
        }
        if (!progressResult.ok) {
          return progressResult;
        }
        const practicedByLesson = attemptsResult.data;
        const progressByLesson = progressResult.data;

        const versionById = new Map<string, LessonVersionMetadataRow>();
        for (const version of versionRows) {
          versionById.set(version.id, version);
        }

        const lessons: CatalogLessonSummary[] = [];
        for (const lesson of lessonRows) {
          if (!lesson.current_published_version_id) {
            continue;
          }
          const version = versionById.get(lesson.current_published_version_id);
          if (!version) {
            continue;
          }
          lessons.push(
            buildLessonSummary(
              lesson,
              version,
              practicedByLesson.get(lesson.id) ?? 0,
              progressByLesson.get(lesson.id),
            ),
          );
        }

        const completedLessonsCount = lessons.filter(
          (lesson) => lesson.status === 'completed',
        ).length;

        return createSuccessResult<CatalogUnitDetail>({
          id: unit.id,
          levelId: unit.level_id,
          sortOrder: unit.sort_order,
          titleEn: unit.title_en,
          titleEs: unit.title_es,
          summaryEs: unit.summary_es,
          publishedLessonsCount: lessons.length,
          completedLessonsCount,
          level: mapLevelRow(levelRow),
          learningOutcomes: unit.learning_outcomes,
          vocabularyBank: unit.vocabulary_bank,
          lessons,
        });
      } catch (error) {
        return mapCatalogError(error);
      }
    },

    async getLessonSummary(lessonId) {
      const clientResult = getClientOrError();
      if (!clientResult.ok) {
        return clientResult;
      }
      const client = clientResult.data;

      try {
        const { data: lessonData, error: lessonError } = await client
          .from('lessons')
          .select(LESSON_SELECT_COLUMNS)
          .eq('id', lessonId)
          .eq('status', 'published')
          .maybeSingle();

        if (lessonError) {
          return mapCatalogError(lessonError);
        }

        const lesson = lessonData as LessonRow | null;
        if (!lesson || !lesson.current_published_version_id) {
          return createErrorResult<CatalogErrorCode>('NOT_FOUND', false);
        }

        const [versionRes, attemptsResult, progressResult] = await Promise.all([
          client
            .from('lesson_versions')
            .select(LESSON_VERSION_METADATA_COLUMNS)
            .eq('id', lesson.current_published_version_id)
            .eq('status', 'published')
            .maybeSingle(),
          fetchAttemptsForLessons(client, [lesson.id]),
          fetchLessonProgressForLessons(client, [lesson.id]),
        ]);

        if (versionRes.error) return mapCatalogError(versionRes.error);
        if (!attemptsResult.ok) return attemptsResult;
        if (!progressResult.ok) return progressResult;

        const version = versionRes.data as LessonVersionMetadataRow | null;
        if (!version) {
          return createErrorResult<CatalogErrorCode>('NOT_FOUND', false);
        }

        if (hasForbiddenCurriculumKeys(version)) {
          return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
        }

        return createSuccessResult(
          buildLessonSummary(
            lesson,
            version,
            attemptsResult.data.get(lesson.id) ?? 0,
            progressResult.data.get(lesson.id),
          ),
        );
      } catch (error) {
        return mapCatalogError(error);
      }
    },
  };
}

export const catalogService = createCatalogService();
