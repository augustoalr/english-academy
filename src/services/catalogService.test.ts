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

  const buildChain = (tableName: string) => {
    const response = tableResponses[tableName] ?? { data: [], error: null };
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn((column: string, value: unknown) => {
        eqCalls.push({ table: tableName, column, value });
        return chain;
      }),
      lte: vi.fn(() => chain),
      in: vi.fn(() => chain),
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

  return { wrapper, queriedTables, eqCalls };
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
});
