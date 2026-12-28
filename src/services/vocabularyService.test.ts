import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import type { BackendClientWrapper } from './supabaseClient';
import { createVocabularyService } from './vocabularyService';

const SAMPLE_LEVELS = [
  {
    id: 'A2',
    program_id: 'english-academy-a1-b1',
    sort_order: 2,
    title_en: 'A2 — Elementary',
    title_es: 'A2 — Elemental',
    status: 'published',
  },
  {
    id: 'A1',
    program_id: 'english-academy-a1-b1',
    sort_order: 1,
    title_en: 'A1 — Beginner',
    title_es: 'A1 — Principiante',
    status: 'published',
  },
];

const SAMPLE_UNITS = [
  {
    id: 'A2-U01',
    level_id: 'A2',
    sort_order: 1,
    title_en: 'Past Experiences',
    title_es: 'Experiencias pasadas',
    summary_es: 'Habla sobre experiencias pasadas.',
    learning_outcomes: [
      {
        id: 'A2-U01-LO1',
        statement_en: 'Talk about past trips.',
        statement_es: 'Hablar de viajes pasados.',
      },
    ],
    vocabulary_bank: [
      {
        vocab_id: 'A2-U01-V01',
        lemma: 'yesterday',
        part_of_speech: 'adverb',
        meaning_es: 'ayer',
        example_en: 'We arrived yesterday.',
        example_translation_es: 'Llegamos ayer.',
        level: 'A2',
        unit_id: 'A2-U01',
        introduced_at: 'A2-U01-L01',
        topic_tags: ['past_time'],
        register: 'neutral',
        us_form: 'yesterday',
        uk_form: null,
        pronunciation_hint: 'YES-ter-dei',
        audio_asset_id: null,
        review_priority: 'medium',
      },
    ],
    status: 'published',
  },
  {
    id: 'A1-U01',
    level_id: 'A1',
    sort_order: 1,
    title_en: 'Introductions',
    title_es: 'Presentaciones y saludos',
    summary_es: 'Saludos básicos y presentaciones.',
    learning_outcomes: [
      {
        id: 'A1-U01-LO1',
        statement_en: 'Greet people politely.',
        statement_es: 'Saludar con cortesía.',
      },
    ],
    vocabulary_bank: [
      {
        vocab_id: 'A1-U01-V02',
        lemma: 'morning',
        part_of_speech: 'noun',
        meaning_es: 'mañana',
        example_en: 'Good morning!',
        example_translation_es: '¡Buenos días!',
        level: 'A1',
        unit_id: 'A1-U01',
        introduced_at: 'A1-U01-L01',
        topic_tags: ['greetings'],
        register: 'neutral',
        us_form: 'morning',
        uk_form: null,
        pronunciation_hint: 'MOR-ning',
        audio_asset_id: null,
        review_priority: 'low',
      },
      {
        vocab_id: 'A1-U01-V01',
        lemma: 'apartment',
        part_of_speech: 'noun',
        meaning_es: 'departamento',
        example_en: 'My apartment is near the station.',
        example_translation_es: 'Mi departamento está cerca de la estación.',
        level: 'A1',
        unit_id: 'A1-U01',
        introduced_at: 'A1-U01-L02',
        topic_tags: ['housing'],
        register: 'neutral',
        us_form: 'apartment',
        uk_form: 'flat',
        pronunciation_hint: 'uh-PART-muhnt',
        audio_asset_id: null,
        review_priority: 'high',
      },
    ],
    status: 'published',
  },
];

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
      order: vi.fn(() => Promise.resolve(response)),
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

describe('vocabularyService (T-20)', () => {
  it('consulta levels y units publicados, aplana y ordena de forma determinista sin tocar tablas de claves', async () => {
    const { wrapper, queriedTables, eqCalls } = createFakeClient({
      levels: { data: SAMPLE_LEVELS, error: null },
      units: { data: SAMPLE_UNITS, error: null },
    });

    const service = createVocabularyService(wrapper);
    const result = await service.getPublishedVocabularyBank();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.levels.map((level) => level.id)).toEqual(['A1', 'A2']);
      expect(result.data.totalCount).toBe(3);
      expect(result.data.items.map((item) => item.vocab_id)).toEqual([
        'A1-U01-V01',
        'A1-U01-V02',
        'A2-U01-V01',
      ]);
      expect(result.data.items[0]?.unitTitleEs).toBe(
        'Presentaciones y saludos',
      );
      expect(result.data.items[0]?.levelTitleEs).toBe('A1 — Principiante');
      expect(result.data.items[0]?.uk_form).toBe('flat');
    }

    expect(queriedTables).toEqual(['levels', 'units']);
    expect(queriedTables).not.toContain('exercise_answer_keys');
    expect(queriedTables).not.toContain('assessment_answer_keys');
    expect(eqCalls).toContainEqual({
      table: 'levels',
      column: 'status',
      value: 'published',
    });
    expect(eqCalls).toContainEqual({
      table: 'units',
      column: 'status',
      value: 'published',
    });
  });

  it('devuelve un banco vacío válido cuando no hay unidades publicadas', async () => {
    const { wrapper } = createFakeClient({
      levels: { data: [], error: null },
      units: { data: [], error: null },
    });

    const service = createVocabularyService(wrapper);
    const result = await service.getPublishedVocabularyBank();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.levels).toEqual([]);
      expect(result.data.items).toEqual([]);
      expect(result.data.totalCount).toBe(0);
    }
  });

  it('rechaza payloads con claves privadas prohibidas y unidades que incumplen PublicUnitSchema', async () => {
    const { wrapper: forbiddenWrapper } = createFakeClient({
      levels: { data: SAMPLE_LEVELS, error: null },
      units: {
        data: [
          {
            ...SAMPLE_UNITS[1],
            answer_spec: { leaked: true },
          },
        ],
        error: null,
      },
    });

    const forbiddenResult =
      await createVocabularyService(forbiddenWrapper).getPublishedVocabularyBank();
    expect(forbiddenResult.ok).toBe(false);
    if (!forbiddenResult.ok) {
      expect(forbiddenResult.error.code).toBe('UNEXPECTED_ERROR');
      expect(forbiddenResult.error.retryable).toBe(false);
    }

    const { wrapper: malformedWrapper } = createFakeClient({
      levels: { data: SAMPLE_LEVELS, error: null },
      units: {
        data: [{ id: 'A1-U01', level_id: 'A1' }],
        error: null,
      },
    });

    const malformedResult =
      await createVocabularyService(malformedWrapper).getPublishedVocabularyBank();
    expect(malformedResult.ok).toBe(false);
    if (!malformedResult.ok) {
      expect(malformedResult.error.code).toBe('UNEXPECTED_ERROR');
      expect(malformedResult.error.retryable).toBe(false);
    }
  });

  it('mapea errores de configuración, autenticación y red de forma consistente', async () => {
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

    const unconfiguredResult = await createVocabularyService(
      unconfiguredWrapper,
    ).getPublishedVocabularyBank();
    expect(unconfiguredResult.ok).toBe(false);
    if (!unconfiguredResult.ok) {
      expect(unconfiguredResult.error.code).toBe('BACKEND_NOT_CONFIGURED');
    }

    const { wrapper: authErrorWrapper } = createFakeClient({
      levels: { data: null, error: { status: 401, message: 'JWT expired' } },
      units: { data: [], error: null },
    });
    const authResult =
      await createVocabularyService(authErrorWrapper).getPublishedVocabularyBank();
    expect(authResult.ok).toBe(false);
    if (!authResult.ok) {
      expect(authResult.error.code).toBe('UNAUTHENTICATED');
      expect(authResult.error.retryable).toBe(false);
    }

    const { wrapper: networkErrorWrapper } = createFakeClient({
      levels: { data: [], error: null },
      units: {
        data: null,
        error: { name: 'TypeError', message: 'Failed to fetch' },
      },
    });
    const networkResult = await createVocabularyService(
      networkErrorWrapper,
    ).getPublishedVocabularyBank();
    expect(networkResult.ok).toBe(false);
    if (!networkResult.ok) {
      expect(networkResult.error.code).toBe('NETWORK_ERROR');
      expect(networkResult.error.retryable).toBe(true);
    }
  });
});
