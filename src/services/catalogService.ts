import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import {
  computeIsLessonLocked,
  deriveCatalogLessonStatus,
  hasForbiddenCurriculumKeys,
  type CatalogErrorCode,
  type CatalogLessonSummary,
  type CatalogLevelDashboardOverview,
  type CatalogLevelSummary,
  type CatalogResult,
  type CatalogUnitDetail,
  type CatalogUnitSummary,
  type CefrLevelId,
  type DashboardRecentAssessment,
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
    userId?: string,
  ) => Promise<CatalogResult<CatalogUnitDetail>>;
  readonly getLessonSummary: (
    lessonId: string,
    userId?: string,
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

interface LessonPrerequisiteRow {
  readonly lesson_id: string;
  readonly prerequisite_lesson_id: string;
}

interface DueReviewScheduleRow {
  readonly review_item_id: string;
}

interface PublishedReviewItemIdRow {
  readonly id: string;
}

interface AssessmentAttemptCatalogRow {
  readonly id: string;
  readonly assessment_id: string;
  readonly unit_id: string;
  readonly attempt_number: number;
  readonly earned_points: number;
  readonly max_points: number;
  readonly score_percent: number;
  readonly pass_threshold_percent: number;
  readonly passed: boolean;
  readonly submitted_at: string;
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
const LESSON_PREREQUISITE_SELECT_COLUMNS =
  'lesson_id, prerequisite_lesson_id';
const ASSESSMENT_ATTEMPT_SELECT_COLUMNS =
  'id, assessment_id, unit_id, attempt_number, earned_points, max_points, score_percent, pass_threshold_percent, passed, submitted_at';
const MAX_RECENT_ASSESSMENTS = 5;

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
  prerequisiteLessonIds: readonly string[],
  completedLessonIds: ReadonlySet<string>,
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
    prerequisiteLessonIds,
    isLocked: computeIsLessonLocked(
      prerequisiteLessonIds,
      completedLessonIds,
      lesson.id,
    ),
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

function collectProgressQueryLessonIds(
  lessonIds: readonly string[],
  prerequisitesByLesson: ReadonlyMap<string, readonly string[]>,
): string[] {
  const union = new Set<string>(lessonIds);
  for (const prereqs of prerequisitesByLesson.values()) {
    for (const prereqId of prereqs) {
      union.add(prereqId);
    }
  }
  return Array.from(union);
}

function collectCompletedLessonIds(
  progressByLesson: ReadonlyMap<string, LessonProgressCatalogRow>,
): ReadonlySet<string> {
  const completed = new Set<string>();
  for (const [lessonId, row] of progressByLesson.entries()) {
    if (row.status === 'completed') {
      completed.add(lessonId);
    }
  }
  return completed;
}

async function fetchPrerequisitesForLessons(
  client: SupabaseClient,
  lessonIds: readonly string[],
): Promise<CatalogResult<ReadonlyMap<string, readonly string[]>>> {
  if (lessonIds.length === 0) {
    return createSuccessResult(new Map<string, readonly string[]>());
  }

  const { data, error } = await client
    .from('lesson_prerequisites')
    .select(LESSON_PREREQUISITE_SELECT_COLUMNS)
    .in('lesson_id', [...lessonIds]);

  if (error) {
    return mapCatalogError(error);
  }

  const grouped = new Map<string, string[]>();
  for (const row of (data ?? []) as LessonPrerequisiteRow[]) {
    const existing = grouped.get(row.lesson_id) ?? [];
    if (!existing.includes(row.prerequisite_lesson_id)) {
      existing.push(row.prerequisite_lesson_id);
    }
    grouped.set(row.lesson_id, existing);
  }

  return createSuccessResult(grouped);
}

async function fetchAttemptsForLessons(
  client: SupabaseClient,
  lessonIds: readonly string[],
  userId?: string,
): Promise<CatalogResult<ReadonlyMap<string, number>>> {
  if (lessonIds.length === 0) {
    return createSuccessResult(new Map<string, number>());
  }

  let query = client
    .from('exercise_attempts')
    .select(ATTEMPT_SELECT_COLUMNS)
    .in('lesson_id', [...lessonIds]);

  if (typeof userId === 'string' && userId.length > 0) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;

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
  userId?: string,
): Promise<CatalogResult<ReadonlyMap<string, LessonProgressCatalogRow>>> {
  if (lessonIds.length === 0) {
    return createSuccessResult(new Map<string, LessonProgressCatalogRow>());
  }

  let query = client
    .from('lesson_progress')
    .select(LESSON_PROGRESS_SELECT_COLUMNS)
    .in('lesson_id', [...lessonIds]);

  if (typeof userId === 'string' && userId.length > 0) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;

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

async function fetchRecentAssessmentAttempts(
  client: SupabaseClient,
  userId?: string,
): Promise<CatalogResult<readonly AssessmentAttemptCatalogRow[]>> {
  if (typeof userId !== 'string' || userId.length === 0) {
    return createSuccessResult([]);
  }

  const { data, error } = await client
    .from('assessment_attempts')
    .select(ASSESSMENT_ATTEMPT_SELECT_COLUMNS)
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false });

  if (error) {
    return mapCatalogError(error);
  }

  const rows = (data ?? []) as AssessmentAttemptCatalogRow[];
  if (hasForbiddenCurriculumKeys(rows)) {
    return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
  }

  return createSuccessResult(rows);
}

function selectRecommendedForUnits(
  targetUnits: readonly CatalogUnitSummary[],
  lessonsByUnit: ReadonlyMap<string, readonly CatalogLessonSummary[]>,
): {
  readonly recommendedUnit: CatalogUnitSummary | null;
  readonly recommendedLesson: CatalogLessonSummary | null;
} {
  const unitById = new Map<string, CatalogUnitSummary>();
  const orderedLessons: CatalogLessonSummary[] = [];

  for (const unit of targetUnits) {
    unitById.set(unit.id, unit);
    const unitLessons = lessonsByUnit.get(unit.id) ?? [];
    orderedLessons.push(...unitLessons);
  }

  const firstUnlockedIncomplete =
    orderedLessons.find(
      (lesson) => !lesson.isLocked && lesson.status !== 'completed',
    ) ?? null;
  const completedLessons = orderedLessons.filter(
    (lesson) => lesson.status === 'completed',
  );
  const lastCompleted =
    completedLessons.length > 0
      ? completedLessons[completedLessons.length - 1]!
      : null;
  const recommendedLesson =
    firstUnlockedIncomplete ?? lastCompleted ?? orderedLessons[0] ?? null;
  const recommendedUnit = recommendedLesson
    ? (unitById.get(recommendedLesson.unitId) ?? targetUnits[0] ?? null)
    : (targetUnits[0] ?? null);

  return {
    recommendedUnit,
    recommendedLesson,
  };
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
        const [
          prerequisitesResult,
          attemptsResult,
          dueReviewResult,
          assessmentAttemptsResult,
        ] = await Promise.all([
          fetchPrerequisitesForLessons(client, lessonIds),
          fetchAttemptsForLessons(client, lessonIds, userId),
          fetchDueReviewCount(client, userId),
          fetchRecentAssessmentAttempts(client, userId),
        ]);
        if (!prerequisitesResult.ok) {
          return prerequisitesResult;
        }
        if (!attemptsResult.ok) {
          return attemptsResult;
        }
        if (!dueReviewResult.ok) {
          return dueReviewResult;
        }
        if (!assessmentAttemptsResult.ok) {
          return assessmentAttemptsResult;
        }

        const prerequisitesByLesson = prerequisitesResult.data;
        const progressLessonIds = collectProgressQueryLessonIds(
          lessonIds,
          prerequisitesByLesson,
        );
        const progressResult = await fetchLessonProgressForLessons(
          client,
          progressLessonIds,
          userId,
        );
        if (!progressResult.ok) {
          return progressResult;
        }

        const practicedByLesson = attemptsResult.data;
        const progressByLesson = progressResult.data;
        const completedLessonIds = collectCompletedLessonIds(progressByLesson);
        const dueReviewCount = dueReviewResult.data;
        const assessmentAttemptRows = assessmentAttemptsResult.data;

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
            prerequisitesByLesson.get(lesson.id) ?? [],
            completedLessonIds,
            progressByLesson.get(lesson.id),
          );
          const list = lessonsByUnit.get(lesson.unit_id) ?? [];
          list.push(summary);
          lessonsByUnit.set(lesson.unit_id, list);
        }

        for (const unitLessons of lessonsByUnit.values()) {
          unitLessons.sort(
            (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
          );
        }

        const sortedLevelRows = [...levelRows].sort(
          (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
        );
        const levelSortOrderById = new Map<CefrLevelId, number>();
        for (const levelRow of sortedLevelRows) {
          levelSortOrderById.set(levelRow.id, levelRow.sort_order);
        }

        const units: CatalogUnitSummary[] = unitRows
          .map((unit) => {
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
          })
          .sort((a, b) => {
            const levelOrderA =
              levelSortOrderById.get(a.levelId) ?? Number.MAX_SAFE_INTEGER;
            const levelOrderB =
              levelSortOrderById.get(b.levelId) ?? Number.MAX_SAFE_INTEGER;
            return (
              levelOrderA - levelOrderB ||
              a.sortOrder - b.sortOrder ||
              a.id.localeCompare(b.id)
            );
          });

        const levels: CatalogLevelDashboardOverview[] = sortedLevelRows.map(
          (levelRow) => {
            const level = mapLevelRow(levelRow);
            const levelUnits = units.filter((unit) => unit.levelId === level.id);
            const levelPublishedLessonsCount = levelUnits.reduce(
              (total, unit) => total + unit.publishedLessonsCount,
              0,
            );
            const levelCompletedLessonsCount = levelUnits.reduce(
              (total, unit) => total + unit.completedLessonsCount,
              0,
            );
            const { recommendedUnit, recommendedLesson } =
              selectRecommendedForUnits(levelUnits, lessonsByUnit);
            return {
              level,
              units: levelUnits,
              publishedLessonsCount: levelPublishedLessonsCount,
              completedLessonsCount: levelCompletedLessonsCount,
              recommendedUnit,
              recommendedLesson,
            };
          },
        );

        const primaryLevelOverview = levels[0] ?? null;
        const fallbackRecommended = selectRecommendedForUnits(
          units,
          lessonsByUnit,
        );
        const currentLevel = primaryLevelOverview?.level ?? null;
        const currentUnit =
          primaryLevelOverview?.recommendedUnit ??
          fallbackRecommended.recommendedUnit;
        const recommendedLesson =
          primaryLevelOverview?.recommendedLesson ??
          fallbackRecommended.recommendedLesson;
        const publishedLessonsCount = units.reduce(
          (total, unit) => total + unit.publishedLessonsCount,
          0,
        );
        const completedLessonsCount = units.reduce(
          (total, unit) => total + unit.completedLessonsCount,
          0,
        );

        const publishedUnitById = new Map<string, CatalogUnitSummary>();
        for (const unit of units) {
          publishedUnitById.set(unit.id, unit);
        }

        const recentAssessments: DashboardRecentAssessment[] = [
          ...assessmentAttemptRows,
        ]
          .sort((a, b) => {
            const timeA = Date.parse(a.submitted_at);
            const timeB = Date.parse(b.submitted_at);
            if (
              !Number.isNaN(timeA) &&
              !Number.isNaN(timeB) &&
              timeB !== timeA
            ) {
              return timeB - timeA;
            }
            return b.attempt_number - a.attempt_number;
          })
          .filter((row) => publishedUnitById.has(row.unit_id))
          .slice(0, MAX_RECENT_ASSESSMENTS)
          .map((row) => {
            const unit = publishedUnitById.get(row.unit_id)!;
            return {
              attemptId: row.id,
              assessmentId: row.assessment_id,
              unitId: row.unit_id,
              unitTitleEs: unit.titleEs,
              levelId: unit.levelId,
              attemptNumber: row.attempt_number,
              earnedPoints: row.earned_points,
              maxPoints: row.max_points,
              scorePercent: row.score_percent,
              passThresholdPercent: row.pass_threshold_percent,
              passed: row.passed,
              submittedAt: row.submitted_at,
            };
          });

        return createSuccessResult<DashboardSnapshot>({
          currentLevel,
          currentUnit,
          recommendedLesson,
          completedLessonsCount,
          publishedLessonsCount,
          dueReviewCount,
          units,
          levels,
          recentAssessments,
        });
      } catch (error) {
        return mapCatalogError(error);
      }
    },

    async getUnitDetail(unitId, userId) {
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
        const [prerequisitesResult, attemptsResult] = await Promise.all([
          fetchPrerequisitesForLessons(client, lessonIds),
          fetchAttemptsForLessons(client, lessonIds, userId),
        ]);
        if (!prerequisitesResult.ok) {
          return prerequisitesResult;
        }
        if (!attemptsResult.ok) {
          return attemptsResult;
        }
        const prerequisitesByLesson = prerequisitesResult.data;
        const progressLessonIds = collectProgressQueryLessonIds(
          lessonIds,
          prerequisitesByLesson,
        );
        const progressResult = await fetchLessonProgressForLessons(
          client,
          progressLessonIds,
          userId,
        );
        if (!progressResult.ok) {
          return progressResult;
        }
        const practicedByLesson = attemptsResult.data;
        const progressByLesson = progressResult.data;
        const completedLessonIds = collectCompletedLessonIds(progressByLesson);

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
              prerequisitesByLesson.get(lesson.id) ?? [],
              completedLessonIds,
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

    async getLessonSummary(lessonId, userId) {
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

        const [versionRes, prerequisitesResult, attemptsResult] =
          await Promise.all([
            client
              .from('lesson_versions')
              .select(LESSON_VERSION_METADATA_COLUMNS)
              .eq('id', lesson.current_published_version_id)
              .eq('status', 'published')
              .maybeSingle(),
            fetchPrerequisitesForLessons(client, [lesson.id]),
            fetchAttemptsForLessons(client, [lesson.id], userId),
          ]);

        if (versionRes.error) return mapCatalogError(versionRes.error);
        if (!prerequisitesResult.ok) return prerequisitesResult;
        if (!attemptsResult.ok) return attemptsResult;

        const prerequisitesByLesson = prerequisitesResult.data;
        const progressLessonIds = collectProgressQueryLessonIds(
          [lesson.id],
          prerequisitesByLesson,
        );
        const progressResult = await fetchLessonProgressForLessons(
          client,
          progressLessonIds,
          userId,
        );
        if (!progressResult.ok) return progressResult;

        const version = versionRes.data as LessonVersionMetadataRow | null;
        if (!version) {
          return createErrorResult<CatalogErrorCode>('NOT_FOUND', false);
        }

        if (hasForbiddenCurriculumKeys(version)) {
          return createErrorResult<CatalogErrorCode>('UNEXPECTED_ERROR', false);
        }

        const completedLessonIds = collectCompletedLessonIds(
          progressResult.data,
        );

        return createSuccessResult(
          buildLessonSummary(
            lesson,
            version,
            attemptsResult.data.get(lesson.id) ?? 0,
            prerequisitesByLesson.get(lesson.id) ?? [],
            completedLessonIds,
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
