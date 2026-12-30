import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import { createCatalogService } from './catalogService';
import type { BackendClientWrapper } from './supabaseClient';

const SAMPLE_LEVEL = {
  id: 'A1',
  program_id: 'pilot-a1',
  sort_order: 1,
  title_en: 'A1 — Beginner',
  title_es: 'A1 — Principiante',
  status: 'published',
};

const SAMPLE_UNIT = {
  id: 'A1-U01',
  level_id: 'A1',
  sort_order: 1,
  title_en: 'Introductions',
  title_es: 'Presentaciones y saludos',
  summary_es: 'Saludos básicos y presentaciones en contextos cotidianos.',
  learning_outcomes: [
    {
      id: 'lo-1',
      statement_en: 'Greet people politely.',
      statement_es: 'Saludar de forma cordial en distintos momentos del día.',
    },
  ],
  vocabulary_bank: [
    {
      vocab_id: 'v-1',
      lemma: 'hello',
      part_of_speech: 'interjection',
      meaning_es: 'hola',
      example_en: 'Hello, nice to meet you.',
      example_translation_es: 'Hola, mucho gusto.',
      level: 'A1',
      unit_id: 'A1-U01',
      introduced_at: 'A1-U01-L01',
      topic_tags: ['greetings'],
      register: 'neutral',
      us_form: 'hello',
      uk_form: null,
      pronunciation_hint: 'he-LOU',
      audio_asset_id: null,
      review_priority: 'high',
    },
  ],
  status: 'published',
};

const SAMPLE_LESSON = {
  id: 'A1-U01-L01',
  unit_id: 'A1-U01',
  sort_order: 1,
  current_published_version_id: 'lv-1',
  status: 'published',
};

const SAMPLE_VERSION = {
  id: 'lv-1',
  lesson_id: 'A1-U01-L01',
  version_number: 1,
  status: 'published',
  title_en: 'Greetings & Basic Introductions',
  title_es: 'Saludos y presentaciones básicas',
  summary_es: 'Aprende a saludar y presentarte en inglés.',
  estimated_minutes: 15,
};

function createFakeClient(tableResponses: Record<string, unknown>) {
  const queriedTables: string[] = [];
  const eqCalls: Array<{ table: string; column: string; value: unknown }> = [];
  const inCalls: Array<{
    table: string;
    column: string;
    values: readonly unknown[];
  }> = [];

  const buildChain = (tableName: string) => {
    const response = tableResponses[tableName] ?? { data: [], error: null };
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn((column: string, value: unknown) => {
        eqCalls.push({ table: tableName, column, value });
        return chain;
      }),
      lte: vi.fn(() => chain),
      in: vi.fn((column: string, values: readonly unknown[]) => {
        inCalls.push({ table: tableName, column, values });
        return chain;
      }),
      order: vi.fn(() => Promise.resolve(response)),
      maybeSingle: vi.fn(() => Promise.resolve(response)),
      then: (resolve: (val: unknown) => unknown) =>
        Promise.resolve(response).then(resolve),
    };
    return chain;
  };

  const client = {
    from: vi.fn((tableName: string) => {
      queriedTables.push(tableName);
      return buildChain(tableName);
    }),
  } as unknown as SupabaseClient;

  const wrapper: BackendClientWrapper = {
    isConfigured: true,
    getReadiness: () => ({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    }),
    getClient: () => createSuccessResult(client),
  };

  return { wrapper, queriedTables, eqCalls, inCalls };
}

describe('catalogService (T-06)', () => {
  it('carga el dashboard real con 0 intentos (not_started) y sin consultar tablas prohibidas', async () => {
    const { wrapper, queriedTables } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
    });

    const service = createCatalogService(wrapper);
    const result = await service.getDashboardSnapshot();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.currentLevel?.id).toBe('A1');
      expect(result.data.currentUnit?.id).toBe('A1-U01');
      expect(result.data.recommendedLesson?.id).toBe('A1-U01-L01');
      expect(result.data.recommendedLesson?.status).toBe('not_started');
      expect(result.data.completedLessonsCount).toBe(0);
      expect(result.data.publishedLessonsCount).toBe(1);
      expect(result.data.dueReviewCount).toBe(0);
    }

    expect(queriedTables).toContain('lesson_progress');
    expect(queriedTables).toContain('user_review_schedule');
    expect(queriedTables).not.toContain('exercise_answer_keys');
  });

  it('cuenta dueReviewCount real filtrando por user_id y review_items publicados (T-09)', async () => {
    const { wrapper, queriedTables, eqCalls } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      user_review_schedule: {
        data: [
          { review_item_id: 'REV-A1-U01-L01-01' },
          { review_item_id: 'REV-A1-U01-L01-DRAFT' },
        ],
        error: null,
      },
      review_items: {
        data: [{ id: 'REV-A1-U01-L01-01' }],
        error: null,
      },
    });

    const service = createCatalogService(wrapper);
    const result = await service.getDashboardSnapshot('user-a-123');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.dueReviewCount).toBe(1);
    }

    expect(queriedTables).toContain('user_review_schedule');
    expect(queriedTables).toContain('review_items');
    expect(queriedTables).not.toContain('exercise_answer_keys');
    expect(eqCalls).toContainEqual({
      table: 'user_review_schedule',
      column: 'user_id',
      value: 'user-a-123',
    });
  });

  it('refleja estado completed y completedLessonsCount real desde lesson_progress', async () => {
    const { wrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: {
        data: [
          {
            lesson_id: 'A1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
        ],
        error: null,
      },
    });

    const service = createCatalogService(wrapper);
    const dashboardRes = await service.getDashboardSnapshot();
    expect(dashboardRes.ok).toBe(true);
    if (dashboardRes.ok) {
      expect(dashboardRes.data.recommendedLesson?.status).toBe('completed');
      expect(dashboardRes.data.recommendedLesson?.practicedExercisesCount).toBe(
        6,
      );
      expect(dashboardRes.data.completedLessonsCount).toBe(1);
      expect(dashboardRes.data.currentUnit?.completedLessonsCount).toBe(1);
    }

    const { wrapper: unitWrapper } = createFakeClient({
      units: { data: SAMPLE_UNIT, error: null },
      levels: { data: SAMPLE_LEVEL, error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: {
        data: [
          {
            lesson_id: 'A1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
        ],
        error: null,
      },
    });

    const unitRes = await createCatalogService(unitWrapper).getUnitDetail(
      'A1-U01',
    );
    expect(unitRes.ok).toBe(true);
    if (unitRes.ok) {
      expect(unitRes.data.completedLessonsCount).toBe(1);
      expect(unitRes.data.lessons[0]?.status).toBe('completed');
    }
  });

  it('deriva in_progress cuando existen intentos previos de ejercicios distintos', async () => {
    const { wrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: {
        data: [
          { lesson_id: 'A1-U01-L01', exercise_id: 'ex-1' },
          { lesson_id: 'A1-U01-L01', exercise_id: 'ex-1' },
          { lesson_id: 'A1-U01-L01', exercise_id: 'ex-2' },
        ],
        error: null,
      },
    });

    const service = createCatalogService(wrapper);
    const result = await service.getDashboardSnapshot();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.recommendedLesson?.status).toBe('in_progress');
      expect(result.data.recommendedLesson?.practicedExercisesCount).toBe(2);
    }
  });

  it('carga el detalle de unidad A1-U01 y devuelve NOT_FOUND si no existe', async () => {
    const { wrapper } = createFakeClient({
      units: { data: SAMPLE_UNIT, error: null },
      levels: { data: SAMPLE_LEVEL, error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: { data: [], error: null },
    });

    const service = createCatalogService(wrapper);
    const okResult = await service.getUnitDetail('A1-U01');

    expect(okResult.ok).toBe(true);
    if (okResult.ok) {
      expect(okResult.data.learningOutcomes).toHaveLength(1);
      expect(okResult.data.vocabularyBank).toHaveLength(1);
      expect(okResult.data.lessons).toHaveLength(1);
    }

    const { wrapper: notFoundWrapper } = createFakeClient({
      units: { data: null, error: null },
    });
    const notFoundResult = await createCatalogService(
      notFoundWrapper,
    ).getUnitDetail('NO-EXISTE');
    expect(notFoundResult).toEqual(createErrorResult('NOT_FOUND', false));
  });

  it('rechaza payloads que contengan claves privadas de respuesta prohibidas', async () => {
    const { wrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: {
        data: [{ ...SAMPLE_VERSION, expected_answer: 'secret' }],
        error: null,
      },
    });

    const result = await createCatalogService(wrapper).getDashboardSnapshot();
    expect(result).toEqual(createErrorResult('UNEXPECTED_ERROR', false));
  });

  it('propaga BACKEND_NOT_CONFIGURED y mapea errores de red sin filtrar texto técnico', async () => {
    const unconfiguredWrapper: BackendClientWrapper = {
      isConfigured: false,
      getReadiness: () => ({
        status: 'unconfigured',
        isConfigured: false,
        missingVariables: ['VITE_SUPABASE_URL'],
        hasInvalidUrl: false,
      }),
      getClient: () => createErrorResult('BACKEND_NOT_CONFIGURED', false),
    };

    const unconfiguredResult = await createCatalogService(
      unconfiguredWrapper,
    ).getDashboardSnapshot();
    expect(unconfiguredResult).toEqual(
      createErrorResult('BACKEND_NOT_CONFIGURED', false),
    );

    const { wrapper: networkErrorWrapper } = createFakeClient({
      levels: {
        data: null,
        error: { name: 'TypeError', message: 'Failed to fetch' },
      },
      units: { data: [], error: null },
      lessons: { data: [], error: null },
      lesson_versions: { data: [], error: null },
    });

    const networkResult = await createCatalogService(
      networkErrorWrapper,
    ).getDashboardSnapshot();
    expect(networkResult).toEqual(createErrorResult('NETWORK_ERROR', true));
  });

  it('calcula isLocked, prerequisiteLessonIds, recommendedLesson desbloqueada y filtra por userId (T-15)', async () => {
    const lessonL02 = {
      id: 'A1-U01-L02',
      unit_id: 'A1-U01',
      sort_order: 2,
      current_published_version_id: 'lv-2',
      status: 'published',
    };
    const versionL02 = {
      ...SAMPLE_VERSION,
      id: 'lv-2',
      lesson_id: 'A1-U01-L02',
      title_en: 'Pronouns & Verb Be',
      title_es: 'Pronombres y verbo be',
    };
    const lessonL03 = {
      id: 'A1-U01-L03',
      unit_id: 'A1-U01',
      sort_order: 3,
      current_published_version_id: 'lv-3',
      status: 'published',
    };
    const versionL03 = {
      ...SAMPLE_VERSION,
      id: 'lv-3',
      lesson_id: 'A1-U01-L03',
      title_en: 'Questions with Be',
      title_es: 'Preguntas con be',
    };

    // Caso 1: L01 completada -> L02 desbloqueada y recomendada; L03 bloqueada; filtrado por userId
    const {
      wrapper: unitWrapper,
      eqCalls: unitEqCalls,
      inCalls: unitInCalls,
    } = createFakeClient({
      units: { data: SAMPLE_UNIT, error: null },
      levels: { data: SAMPLE_LEVEL, error: null },
      lessons: { data: [SAMPLE_LESSON, lessonL02, lessonL03], error: null },
      lesson_versions: {
        data: [SAMPLE_VERSION, versionL02, versionL03],
        error: null,
      },
      lesson_prerequisites: {
        data: [
          { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
          { lesson_id: 'A1-U01-L03', prerequisite_lesson_id: 'A1-U01-L02' },
        ],
        error: null,
      },
      exercise_attempts: { data: [], error: null },
      lesson_progress: {
        data: [
          {
            lesson_id: 'A1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
        ],
        error: null,
      },
    });

    const unitRes = await createCatalogService(unitWrapper).getUnitDetail(
      'A1-U01',
      'learner-1',
    );
    expect(unitRes.ok).toBe(true);
    if (unitRes.ok) {
      expect(unitRes.data.lessons.map((l) => [l.id, l.isLocked])).toEqual([
        ['A1-U01-L01', false],
        ['A1-U01-L02', false],
        ['A1-U01-L03', true],
      ]);
      expect(unitRes.data.lessons[1]?.prerequisiteLessonIds).toEqual([
        'A1-U01-L01',
      ]);
    }
    expect(unitEqCalls).toContainEqual({
      table: 'exercise_attempts',
      column: 'user_id',
      value: 'learner-1',
    });
    expect(unitEqCalls).toContainEqual({
      table: 'lesson_progress',
      column: 'user_id',
      value: 'learner-1',
    });
    expect(unitInCalls).toContainEqual({
      table: 'lesson_prerequisites',
      column: 'lesson_id',
      values: ['A1-U01-L01', 'A1-U01-L02', 'A1-U01-L03'],
    });

    // Caso 2: Dashboard elige L02 (primera desbloqueada no completada); si todas están completas, elige última completada
    const { wrapper: dashWrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON, lessonL02, lessonL03], error: null },
      lesson_versions: {
        data: [SAMPLE_VERSION, versionL02, versionL03],
        error: null,
      },
      lesson_prerequisites: {
        data: [
          { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
          { lesson_id: 'A1-U01-L03', prerequisite_lesson_id: 'A1-U01-L02' },
        ],
        error: null,
      },
      exercise_attempts: { data: [], error: null },
      lesson_progress: {
        data: [
          {
            lesson_id: 'A1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
        ],
        error: null,
      },
    });
    const dashRes =
      await createCatalogService(dashWrapper).getDashboardSnapshot('learner-1');
    expect(dashRes.ok).toBe(true);
    if (dashRes.ok) {
      expect(dashRes.data.recommendedLesson?.id).toBe('A1-U01-L02');
      expect(dashRes.data.recommendedLesson?.isLocked).toBe(false);
    }

    // Caso 3: getLessonSummary consulta unión [lesson.id, ...prereqIds] y filtra por userId
    const {
      wrapper: summaryWrapper,
      inCalls: summaryInCalls,
      eqCalls: summaryEqCalls,
    } = createFakeClient({
      lessons: { data: lessonL02, error: null },
      lesson_versions: { data: versionL02, error: null },
      lesson_prerequisites: {
        data: [
          { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
        ],
        error: null,
      },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
    });
    const summaryRes = await createCatalogService(
      summaryWrapper,
    ).getLessonSummary('A1-U01-L02', 'admin-1');
    expect(summaryRes.ok).toBe(true);
    if (summaryRes.ok) {
      expect(summaryRes.data.isLocked).toBe(true);
      expect(summaryRes.data.prerequisiteLessonIds).toEqual(['A1-U01-L01']);
    }
    expect(summaryInCalls).toContainEqual({
      table: 'lesson_progress',
      column: 'lesson_id',
      values: ['A1-U01-L02', 'A1-U01-L01'],
    });
    expect(summaryEqCalls).toContainEqual({
      table: 'lesson_progress',
      column: 'user_id',
      value: 'admin-1',
    });
  });

  it('ordena unidades multi-nivel A1/A2/B1 de forma determinista, agrupa levels con recomendaciones independientes y carga hasta 5 recentAssessments filtrados por user_id (T-19)', async () => {
    const levelA2 = {
      id: 'A2',
      program_id: 'pilot-a1',
      sort_order: 2,
      title_en: 'A2 — Elementary',
      title_es: 'A2 — Elemental',
      status: 'published',
    };
    const levelB1 = {
      id: 'B1',
      program_id: 'pilot-a1',
      sort_order: 3,
      title_en: 'B1 — Intermediate',
      title_es: 'B1 — Intermedio',
      status: 'published',
    };

    const unitA2 = {
      ...SAMPLE_UNIT,
      id: 'A2-U01',
      level_id: 'A2',
      sort_order: 1,
      title_en: 'Daily Routines & Past Events',
      title_es: 'Rutinas y eventos pasados',
      summary_es: 'Describe rutinas y experiencias recientes.',
    };
    const unitB1 = {
      ...SAMPLE_UNIT,
      id: 'B1-U01',
      level_id: 'B1',
      sort_order: 1,
      title_en: 'Workplace Decisions',
      title_es: 'Decisiones en el trabajo',
      summary_es: 'Argumenta propuestas y acuerdos laborales.',
    };

    const a1LessonL02 = {
      id: 'A1-U01-L02',
      unit_id: 'A1-U01',
      sort_order: 2,
      current_published_version_id: 'lv-a1-2',
      status: 'published',
    };
    const a2LessonL01 = {
      id: 'A2-U01-L01',
      unit_id: 'A2-U01',
      sort_order: 1,
      current_published_version_id: 'lv-a2-1',
      status: 'published',
    };
    const b1LessonL01 = {
      id: 'B1-U01-L01',
      unit_id: 'B1-U01',
      sort_order: 1,
      current_published_version_id: 'lv-b1-1',
      status: 'published',
    };
    const b1LessonL02 = {
      id: 'B1-U01-L02',
      unit_id: 'B1-U01',
      sort_order: 2,
      current_published_version_id: 'lv-b1-2',
      status: 'published',
    };

    const versions = [
      SAMPLE_VERSION,
      {
        ...SAMPLE_VERSION,
        id: 'lv-a1-2',
        lesson_id: 'A1-U01-L02',
        title_en: 'Verb Be & Jobs',
        title_es: 'El verbo be y profesiones',
      },
      {
        ...SAMPLE_VERSION,
        id: 'lv-a2-1',
        lesson_id: 'A2-U01-L01',
        title_en: 'Past Simple Stories',
        title_es: 'Relatos en pasado simple',
      },
      {
        ...SAMPLE_VERSION,
        id: 'lv-b1-1',
        lesson_id: 'B1-U01-L01',
        title_en: 'Present Perfect Experience',
        title_es: 'Experiencias con presente perfecto',
      },
      {
        ...SAMPLE_VERSION,
        id: 'lv-b1-2',
        lesson_id: 'B1-U01-L02',
        title_en: 'Negotiating Priorities',
        title_es: 'Negociar prioridades',
      },
    ];

    const sixAttempts = [
      {
        id: 'att-6',
        assessment_id: 'B1-U01-ASSESS',
        unit_id: 'B1-U01',
        attempt_number: 2,
        earned_points: 9,
        max_points: 10,
        score_percent: 90,
        pass_threshold_percent: 80,
        passed: true,
        submitted_at: '2026-12-28T10:00:00Z',
      },
      {
        id: 'att-5',
        assessment_id: 'A2-U01-ASSESS',
        unit_id: 'A2-U01',
        attempt_number: 1,
        earned_points: 6,
        max_points: 10,
        score_percent: 60,
        pass_threshold_percent: 80,
        passed: false,
        submitted_at: '2026-12-27T10:00:00Z',
      },
      {
        id: 'att-4',
        assessment_id: 'A1-U01-ASSESS',
        unit_id: 'A1-U01',
        attempt_number: 3,
        earned_points: 8,
        max_points: 10,
        score_percent: 80,
        pass_threshold_percent: 80,
        passed: true,
        submitted_at: '2026-12-26T10:00:00Z',
      },
      {
        id: 'att-draft-unit',
        assessment_id: 'C1-U01-ASSESS',
        unit_id: 'C1-U01',
        attempt_number: 1,
        earned_points: 10,
        max_points: 10,
        score_percent: 100,
        pass_threshold_percent: 80,
        passed: true,
        submitted_at: '2026-12-29T10:00:00Z',
      },
      {
        id: 'att-3',
        assessment_id: 'A1-U01-ASSESS',
        unit_id: 'A1-U01',
        attempt_number: 2,
        earned_points: 7,
        max_points: 10,
        score_percent: 70,
        pass_threshold_percent: 80,
        passed: false,
        submitted_at: '2026-12-25T10:00:00Z',
      },
      {
        id: 'att-2',
        assessment_id: 'A1-U01-ASSESS',
        unit_id: 'A1-U01',
        attempt_number: 1,
        earned_points: 5,
        max_points: 10,
        score_percent: 50,
        pass_threshold_percent: 80,
        passed: false,
        submitted_at: '2026-12-24T10:00:00Z',
      },
      {
        id: 'att-1',
        assessment_id: 'B1-U01-ASSESS',
        unit_id: 'B1-U01',
        attempt_number: 1,
        earned_points: 4,
        max_points: 10,
        score_percent: 40,
        pass_threshold_percent: 80,
        passed: false,
        submitted_at: '2026-12-23T10:00:00Z',
      },
    ];

    // Unidades llegan desordenadas con empate sort_order = 1
    const { wrapper, queriedTables, eqCalls } = createFakeClient({
      levels: { data: [levelB1, SAMPLE_LEVEL, levelA2], error: null },
      units: { data: [unitB1, unitA2, SAMPLE_UNIT], error: null },
      lessons: {
        data: [b1LessonL02, a2LessonL01, a1LessonL02, SAMPLE_LESSON, b1LessonL01],
        error: null,
      },
      lesson_versions: { data: versions, error: null },
      lesson_prerequisites: {
        data: [
          { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
          { lesson_id: 'B1-U01-L02', prerequisite_lesson_id: 'B1-U01-L01' },
        ],
        error: null,
      },
      exercise_attempts: { data: [], error: null },
      lesson_progress: {
        data: [
          {
            lesson_id: 'A1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
          {
            lesson_id: 'B1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
          {
            lesson_id: 'B1-U01-L02',
            status: 'completed',
            submitted_exercises_count: 6,
          },
        ],
        error: null,
      },
      assessment_attempts: { data: sixAttempts, error: null },
    });

    const result =
      await createCatalogService(wrapper).getDashboardSnapshot('learner-multi');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.units.map((u) => u.id)).toEqual([
        'A1-U01',
        'A2-U01',
        'B1-U01',
      ]);
      expect(result.data.currentLevel?.id).toBe('A1');
      expect(result.data.currentUnit?.id).toBe('A1-U01');
      expect(result.data.recommendedLesson?.id).toBe('A1-U01-L02');
      expect(result.data.publishedLessonsCount).toBe(5);
      expect(result.data.completedLessonsCount).toBe(3);

      expect(result.data.levels).toHaveLength(3);
      expect(result.data.levels?.map((l) => l.level.id)).toEqual([
        'A1',
        'A2',
        'B1',
      ]);

      // A1: L01 completada -> recomienda L02
      expect(result.data.levels?.[0]).toMatchObject({
        publishedLessonsCount: 2,
        completedLessonsCount: 1,
        recommendedUnit: { id: 'A1-U01' },
        recommendedLesson: { id: 'A1-U01-L02' },
      });

      // A2: 0 completadas -> recomienda A2-U01-L01
      expect(result.data.levels?.[1]).toMatchObject({
        publishedLessonsCount: 1,
        completedLessonsCount: 0,
        recommendedUnit: { id: 'A2-U01' },
        recommendedLesson: { id: 'A2-U01-L01' },
      });

      // B1: todas completadas -> recomienda última completada B1-U01-L02
      expect(result.data.levels?.[2]).toMatchObject({
        publishedLessonsCount: 2,
        completedLessonsCount: 2,
        recommendedUnit: { id: 'B1-U01' },
        recommendedLesson: { id: 'B1-U01-L02' },
      });

      // Máximo 5 recentAssessments, solo unidades publicadas y enriquecidos
      expect(result.data.recentAssessments).toHaveLength(5);
      expect(result.data.recentAssessments?.map((a) => a.attemptId)).toEqual([
        'att-6',
        'att-5',
        'att-4',
        'att-3',
        'att-2',
      ]);
      expect(result.data.recentAssessments?.[0]).toEqual({
        attemptId: 'att-6',
        assessmentId: 'B1-U01-ASSESS',
        unitId: 'B1-U01',
        unitTitleEs: 'Decisiones en el trabajo',
        levelId: 'B1',
        attemptNumber: 2,
        earnedPoints: 9,
        maxPoints: 10,
        scorePercent: 90,
        passThresholdPercent: 80,
        passed: true,
        submittedAt: '2026-12-28T10:00:00Z',
      });
    }

    expect(eqCalls).toContainEqual({
      table: 'assessment_attempts',
      column: 'user_id',
      value: 'learner-multi',
    });
    expect(queriedTables).not.toContain('exercise_answer_keys');
    expect(queriedTables).not.toContain('assessment_answer_keys');
  });

  it('omite la consulta a assessment_attempts sin userId y rechaza claves privadas en assessment_attempts (T-19)', async () => {
    const { wrapper: noUserWrapper, queriedTables: noUserTables } =
      createFakeClient({
        levels: { data: [SAMPLE_LEVEL], error: null },
        units: { data: [SAMPLE_UNIT], error: null },
        lessons: { data: [SAMPLE_LESSON], error: null },
        lesson_versions: { data: [SAMPLE_VERSION], error: null },
        exercise_attempts: { data: [], error: null },
        lesson_progress: { data: [], error: null },
      });

    const noUserRes =
      await createCatalogService(noUserWrapper).getDashboardSnapshot();
    expect(noUserRes.ok).toBe(true);
    if (noUserRes.ok) {
      expect(noUserRes.data.recentAssessments).toEqual([]);
    }
    expect(noUserTables).not.toContain('assessment_attempts');
    expect(noUserTables).not.toContain('exercise_answer_keys');
    expect(noUserTables).not.toContain('assessment_answer_keys');

    const { wrapper: leakedWrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT], error: null },
      lessons: { data: [SAMPLE_LESSON], error: null },
      lesson_versions: { data: [SAMPLE_VERSION], error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: {
        data: [
          {
            id: 'att-bad',
            assessment_id: 'A1-U01-ASSESS',
            unit_id: 'A1-U01',
            attempt_number: 1,
            earned_points: 8,
            max_points: 10,
            score_percent: 80,
            pass_threshold_percent: 80,
            passed: true,
            submitted_at: '2026-12-28T10:00:00Z',
            answer_spec: { leaked: true },
          },
        ],
        error: null,
      },
    });

    const leakedRes =
      await createCatalogService(leakedWrapper).getDashboardSnapshot('u-1');
    expect(leakedRes).toEqual(createErrorResult('UNEXPECTED_ERROR', false));
  });

  it('calcula bloqueo por nivel, canTakePlacementExam, unlockAssessmentUnitId e invariante histórico en getDashboardSnapshot, getUnitDetail y getLessonSummary (T-27)', async () => {
    const levelA2 = {
      id: 'A2',
      program_id: 'pilot-a1',
      sort_order: 2,
      title_en: 'A2 — Elementary',
      title_es: 'A2 — Elemental',
      status: 'published',
    };
    const levelB1 = {
      id: 'B1',
      program_id: 'pilot-a1',
      sort_order: 3,
      title_en: 'B1 — Intermediate',
      title_es: 'B1 — Intermedio',
      status: 'published',
    };
    const unitA2 = {
      ...SAMPLE_UNIT,
      id: 'A2-U01',
      level_id: 'A2',
      sort_order: 1,
      title_es: 'Experiencias pasadas',
    };
    const unitB1 = {
      ...SAMPLE_UNIT,
      id: 'B1-U01',
      level_id: 'B1',
      sort_order: 1,
      title_es: 'Experiencias de vida',
    };
    const lessonA2 = {
      ...SAMPLE_LESSON,
      id: 'A2-U01-L01',
      unit_id: 'A2-U01',
      current_published_version_id: 'lv-a2',
    };
    const lessonB1 = {
      ...SAMPLE_LESSON,
      id: 'B1-U01-L01',
      unit_id: 'B1-U01',
      current_published_version_id: 'lv-b1',
    };
    const versionA2 = {
      ...SAMPLE_VERSION,
      id: 'lv-a2',
      lesson_id: 'A2-U01-L01',
      title_es: 'Lección A2',
    };
    const versionB1 = {
      ...SAMPLE_VERSION,
      id: 'lv-b1',
      lesson_id: 'B1-U01-L01',
      title_es: 'Lección B1',
    };
    const levelPrereqs = [
      {
        level_id: 'A2',
        prerequisite_level_id: 'A1',
        required_assessment_id: 'A1-U01-ASSESS',
      },
      {
        level_id: 'B1',
        prerequisite_level_id: 'A2',
        required_assessment_id: 'A2-U01-ASSESS',
      },
    ];
    const unitAssessmentsLookup = [
      { id: 'A1-U01-ASSESS', unit_id: 'A1-U01' },
      { id: 'A2-U01-ASSESS', unit_id: 'A2-U01' },
    ];

    // 1. Usuario nuevo en Dashboard: A1 abierto, A2 bloqueado con placement disponible, B1 bloqueado sin placement directo
    const { wrapper: dashLockedWrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL, levelA2, levelB1], error: null },
      units: { data: [SAMPLE_UNIT, unitA2, unitB1], error: null },
      lessons: { data: [SAMPLE_LESSON, lessonA2, lessonB1], error: null },
      lesson_versions: {
        data: [SAMPLE_VERSION, versionA2, versionB1],
        error: null,
      },
      level_prerequisites: { data: levelPrereqs, error: null },
      unit_assessments: { data: unitAssessmentsLookup, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: { data: [], error: null },
    });

    const dashLockedRes =
      await createCatalogService(dashLockedWrapper).getDashboardSnapshot(
        'learner-new',
      );
    expect(dashLockedRes.ok).toBe(true);
    if (dashLockedRes.ok) {
      const a1 = dashLockedRes.data.levels?.find((l) => l.level.id === 'A1');
      const a2 = dashLockedRes.data.levels?.find((l) => l.level.id === 'A2');
      const b1 = dashLockedRes.data.levels?.find((l) => l.level.id === 'B1');
      expect(a1?.isLocked).toBe(false);
      expect(a2?.isLocked).toBe(true);
      expect(a2?.unlockPrerequisiteLevelId).toBe('A1');
      expect(a2?.unlockAssessmentUnitId).toBe('A1-U01');
      expect(a2?.canTakePlacementExam).toBe(true);
      expect(a2?.recommendedLesson?.isLocked).toBe(true);

      expect(b1?.isLocked).toBe(true);
      expect(b1?.unlockPrerequisiteLevelId).toBe('A2');
      expect(b1?.unlockAssessmentUnitId).toBe('A2-U01');
      expect(b1?.canTakePlacementExam).toBe(false);
    }

    // 2. Usuario que aprobó A1-U01-ASSESS: A2 desbloqueado y B1 ahora con placement habilitado (A2-U01)
    const { wrapper: dashPassedA1Wrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL, levelA2, levelB1], error: null },
      units: { data: [SAMPLE_UNIT, unitA2, unitB1], error: null },
      lessons: { data: [SAMPLE_LESSON, lessonA2, lessonB1], error: null },
      lesson_versions: {
        data: [SAMPLE_VERSION, versionA2, versionB1],
        error: null,
      },
      level_prerequisites: { data: levelPrereqs, error: null },
      unit_assessments: { data: unitAssessmentsLookup, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: {
        data: [
          {
            id: 'att-a1-pass',
            assessment_id: 'A1-U01-ASSESS',
            unit_id: 'A1-U01',
            attempt_number: 1,
            earned_points: 9,
            max_points: 10,
            score_percent: 90,
            pass_threshold_percent: 80,
            passed: true,
            submitted_at: '2026-12-29T10:00:00Z',
          },
        ],
        error: null,
      },
    });

    const dashPassedA1Res =
      await createCatalogService(dashPassedA1Wrapper).getDashboardSnapshot(
        'learner-a2',
      );
    expect(dashPassedA1Res.ok).toBe(true);
    if (dashPassedA1Res.ok) {
      const a2 = dashPassedA1Res.data.levels?.find((l) => l.level.id === 'A2');
      const b1 = dashPassedA1Res.data.levels?.find((l) => l.level.id === 'B1');
      expect(a2?.isLocked).toBe(false);
      expect(a2?.recommendedLesson?.isLocked).toBe(false);
      expect(b1?.isLocked).toBe(true);
      expect(b1?.canTakePlacementExam).toBe(true);
      expect(b1?.unlockAssessmentUnitId).toBe('A2-U01');
    }

    // 3. getUnitDetail para A2-U01 bloqueado marca isLevelLocked=true y lección L01 isLocked=true
    const { wrapper: unitLockedWrapper } = createFakeClient({
      units: { data: unitA2, error: null },
      levels: { data: levelA2, error: null },
      lessons: { data: [lessonA2], error: null },
      lesson_versions: { data: [versionA2], error: null },
      lesson_prerequisites: { data: [], error: null },
      level_prerequisites: { data: levelPrereqs, error: null },
      unit_assessments: { data: unitAssessmentsLookup, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: { data: [], error: null },
    });
    const unitLockedRes = await createCatalogService(
      unitLockedWrapper,
    ).getUnitDetail('A2-U01', 'learner-new');
    expect(unitLockedRes.ok).toBe(true);
    if (unitLockedRes.ok) {
      expect(unitLockedRes.data.isLevelLocked).toBe(true);
      expect(unitLockedRes.data.canTakePlacementExam).toBe(true);
      expect(unitLockedRes.data.unlockAssessmentUnitId).toBe('A1-U01');
      expect(unitLockedRes.data.lessons[0]?.isLocked).toBe(true);
    }

    // 4. getLessonSummary bloquea A2-U01-L01 cuando el nivel A2 está bloqueado
    const { wrapper: summaryLockedWrapper } = createFakeClient({
      lessons: { data: lessonA2, error: null },
      lesson_versions: { data: versionA2, error: null },
      lesson_prerequisites: { data: [], error: null },
      level_prerequisites: { data: levelPrereqs, error: null },
      units: { data: { id: 'A2-U01', level_id: 'A2' }, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: { data: [], error: null },
    });
    const summaryLockedRes = await createCatalogService(
      summaryLockedWrapper,
    ).getLessonSummary('A2-U01-L01', 'learner-new');
    expect(summaryLockedRes.ok).toBe(true);
    if (summaryLockedRes.ok) {
      expect(summaryLockedRes.data.isLocked).toBe(true);
    }
  });

  it('bloquea unidades según unit_prerequisites, mantiene recommendedUnit en U01 y desbloquea al aprobar U01-ASSESS (T-36)', async () => {
    const unitA1U02 = {
      ...SAMPLE_UNIT,
      id: 'A1-U02',
      sort_order: 2,
      title_en: 'Personal Information & Numbers',
      title_es: 'Información personal y números',
    };
    const lessonA1U02L01 = {
      ...SAMPLE_LESSON,
      id: 'A1-U02-L01',
      unit_id: 'A1-U02',
      sort_order: 1,
      current_published_version_id: '10000000-0000-4000-8000-000000120101',
    };
    const versionA1U02L01 = {
      ...SAMPLE_VERSION,
      id: '10000000-0000-4000-8000-000000120101',
      lesson_id: 'A1-U02-L01',
      title_en: 'Countries & Nationalities',
      title_es: 'Países y nacionalidades',
    };
    const unitPrereqs = [
      {
        unit_id: 'A1-U02',
        prerequisite_unit_id: 'A1-U01',
        required_assessment_id: 'A1-U01-ASSESS',
      },
    ];

    // 1. Dashboard sin aprobar A1-U01-ASSESS: A1-U02 bloqueada, recomendada sigue en A1-U01
    const { wrapper: dashLockedWrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT, unitA1U02], error: null },
      lessons: { data: [SAMPLE_LESSON, lessonA1U02L01], error: null },
      lesson_versions: {
        data: [SAMPLE_VERSION, versionA1U02L01],
        error: null,
      },
      lesson_prerequisites: { data: [], error: null },
      level_prerequisites: { data: [], error: null },
      unit_prerequisites: { data: unitPrereqs, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: { data: [], error: null },
    });

    const dashLockedRes =
      await createCatalogService(dashLockedWrapper).getDashboardSnapshot(
        'learner-1',
      );
    expect(dashLockedRes.ok).toBe(true);
    if (dashLockedRes.ok) {
      const u01 = dashLockedRes.data.units.find((u) => u.id === 'A1-U01');
      const u02 = dashLockedRes.data.units.find((u) => u.id === 'A1-U02');
      expect(u01?.isLocked).toBe(false);
      expect(u02?.isLocked).toBe(true);
      expect(u02?.unlockPrerequisiteUnitId).toBe('A1-U01');
      expect(u02?.unlockRequiredAssessmentId).toBe('A1-U01-ASSESS');
      expect(dashLockedRes.data.currentUnit?.id).toBe('A1-U01');
      expect(dashLockedRes.data.recommendedLesson?.id).toBe('A1-U01-L01');
    }

    // 2. Dashboard tras completar A1-U01 y aprobar A1-U01-ASSESS: A1-U02 desbloqueada y recomendada
    const { wrapper: dashUnlockedWrapper } = createFakeClient({
      levels: { data: [SAMPLE_LEVEL], error: null },
      units: { data: [SAMPLE_UNIT, unitA1U02], error: null },
      lessons: { data: [SAMPLE_LESSON, lessonA1U02L01], error: null },
      lesson_versions: {
        data: [SAMPLE_VERSION, versionA1U02L01],
        error: null,
      },
      lesson_prerequisites: { data: [], error: null },
      level_prerequisites: { data: [], error: null },
      unit_prerequisites: { data: unitPrereqs, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: {
        data: [
          {
            lesson_id: 'A1-U01-L01',
            status: 'completed',
            submitted_exercises_count: 6,
          },
        ],
        error: null,
      },
      assessment_attempts: {
        data: [
          {
            id: 'att-a1-u01-pass',
            assessment_id: 'A1-U01-ASSESS',
            unit_id: 'A1-U01',
            attempt_number: 1,
            earned_points: 9,
            max_points: 10,
            score_percent: 90,
            pass_threshold_percent: 80,
            passed: true,
            submitted_at: '2026-12-30T10:00:00Z',
          },
        ],
        error: null,
      },
    });

    const dashUnlockedRes = await createCatalogService(
      dashUnlockedWrapper,
    ).getDashboardSnapshot('learner-1');
    expect(dashUnlockedRes.ok).toBe(true);
    if (dashUnlockedRes.ok) {
      const u02 = dashUnlockedRes.data.units.find((u) => u.id === 'A1-U02');
      expect(u02?.isLocked).toBe(false);
      expect(dashUnlockedRes.data.currentUnit?.id).toBe('A1-U02');
      expect(dashUnlockedRes.data.recommendedLesson?.id).toBe('A1-U02-L01');
      expect(dashUnlockedRes.data.recommendedLesson?.isLocked).toBe(false);
    }

    // 3. getUnitDetail para A1-U02 bloqueada (sin reglas en level_prerequisites para A1)
    const { wrapper: detailLockedWrapper } = createFakeClient({
      units: { data: unitA1U02, error: null },
      levels: { data: SAMPLE_LEVEL, error: null },
      lessons: { data: [lessonA1U02L01], error: null },
      lesson_versions: { data: [versionA1U02L01], error: null },
      lesson_prerequisites: { data: [], error: null },
      level_prerequisites: { data: [], error: null },
      unit_prerequisites: { data: unitPrereqs, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: { data: [], error: null },
    });
    const detailLockedRes = await createCatalogService(
      detailLockedWrapper,
    ).getUnitDetail('A1-U02', 'learner-1');
    expect(detailLockedRes.ok).toBe(true);
    if (detailLockedRes.ok) {
      expect(detailLockedRes.data.isLevelLocked).toBe(false);
      expect(detailLockedRes.data.isLocked).toBe(true);
      expect(detailLockedRes.data.unlockPrerequisiteUnitId).toBe('A1-U01');
      expect(detailLockedRes.data.unlockRequiredAssessmentId).toBe(
        'A1-U01-ASSESS',
      );
      expect(detailLockedRes.data.lessons[0]?.isLocked).toBe(true);
    }

    // 4. getLessonSummary bloquea A1-U02-L01 sin aprobar A1-U01-ASSESS y desbloquea al aprobarla
    const { wrapper: summaryUnitLockedWrapper } = createFakeClient({
      lessons: { data: lessonA1U02L01, error: null },
      lesson_versions: { data: versionA1U02L01, error: null },
      lesson_prerequisites: { data: [], error: null },
      level_prerequisites: { data: [], error: null },
      unit_prerequisites: { data: unitPrereqs, error: null },
      exercise_attempts: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      assessment_attempts: { data: [], error: null },
    });
    const summaryUnitLockedRes = await createCatalogService(
      summaryUnitLockedWrapper,
    ).getLessonSummary('A1-U02-L01', 'learner-1');
    expect(summaryUnitLockedRes.ok).toBe(true);
    if (summaryUnitLockedRes.ok) {
      expect(summaryUnitLockedRes.data.isLocked).toBe(true);
    }
  });
});
