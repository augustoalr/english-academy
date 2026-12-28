import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import { createSmartReviewService } from './smartReviewService';
import type { BackendClientWrapper } from './supabaseClient';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const EX01_VERSION_ID = '20000000-0000-4000-8000-000000000101';
const EX03_VERSION_ID = '20000000-0000-4000-8000-000000000103';
const LESSON_V1_ID = '10000000-0000-4000-8000-000000000101';

const SAMPLE_MC_PROMPT = {
  exercise_id: 'A1-U01-L01-EX01',
  type: 'multiple_choice' as const,
  mvp_slice_compatible: true,
  instruction_es: 'Elige el saludo adecuado.',
  prompt: 'Llegas a una reunión a las 8:00 p. m.',
  options: [
    { id: 'a', text: 'Good night.' },
    { id: 'b', text: 'Good evening.' },
  ],
  skill_tags: ['reading'],
  grammar_tags: [],
  vocabulary_tags: ['VOC-A1-01-02'],
  difficulty: 'easy' as const,
  points: 1,
  content_version: 1,
};

const SAMPLE_FITB_PROMPT = {
  exercise_id: 'A1-U01-L01-EX03',
  type: 'fill_in_the_blank' as const,
  mvp_slice_compatible: true,
  instruction_es: 'Completa el espacio.',
  prompt: 'Preséntate con tu nombre.',
  stimulus: 'Hello, ___ Sofia.',
  input_hint_es: 'Usa I’m o I am.',
  skill_tags: ['grammar'],
  grammar_tags: ['GRM-A1-02'],
  vocabulary_tags: [],
  difficulty: 'easy' as const,
  points: 1,
  content_version: 1,
};

function createFakeClient(options: {
  readonly tables?: Record<string, unknown>;
  readonly rpcResponse?: unknown;
  readonly rpcError?: unknown;
}) {
  const eqCalls: Array<{ table: string; column: string; value: unknown }> = [];
  const queriedTables: string[] = [];
  const rpcCalls: Array<{ fn: string; params: unknown }> = [];

  const buildChain = (tableName: string) => {
    const response = options.tables?.[tableName] ?? { data: [], error: null };
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn((column: string, value: unknown) => {
        eqCalls.push({ table: tableName, column, value });
        return chain;
      }),
      in: vi.fn(() => chain),
      order: vi.fn(() => Promise.resolve(response)),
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
    rpc: vi.fn((fn: string, params: unknown) => {
      rpcCalls.push({ fn, params });
      if (options.rpcError instanceof TypeError) {
        return Promise.reject(options.rpcError);
      }
      return Promise.resolve({
        data: options.rpcResponse ?? null,
        error: options.rpcError ?? null,
      });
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

  return { wrapper, eqCalls, queriedTables, rpcCalls };
}

describe('smartReviewService (T-09)', () => {
  it('filtra explícitamente por user_id, separa dueItems vs upcomingItems y descarta borradores', async () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    const futureIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { wrapper, eqCalls } = createFakeClient({
      tables: {
        user_review_schedule: {
          data: [
            {
              review_item_id: 'REV-A1-U01-L01-01',
              last_result: 'scheduled',
              consecutive_successes: 0,
              had_recent_error: false,
              interval_days: 0,
              due_at: pastIso,
              last_reviewed_at: null,
              last_attempt_id: null,
              review_count: 0,
              error_count: 0,
            },
            {
              review_item_id: 'REV-A1-U01-L01-DRAFT',
              last_result: 'scheduled',
              consecutive_successes: 0,
              had_recent_error: false,
              interval_days: 0,
              due_at: pastIso,
              last_reviewed_at: null,
              last_attempt_id: null,
              review_count: 0,
              error_count: 0,
            },
            {
              review_item_id: 'REV-A1-U01-L01-02',
              last_result: 'correct',
              consecutive_successes: 1,
              had_recent_error: false,
              interval_days: 1,
              due_at: futureIso,
              last_reviewed_at: pastIso,
              last_attempt_id: '33333333-3333-4333-8333-333333333333',
              review_count: 1,
              error_count: 0,
            },
          ],
          error: null,
        },
        review_items: {
          data: [
            {
              id: 'REV-A1-U01-L01-01',
              unit_id: 'A1-U01',
              lesson_id: 'A1-U01-L01',
              target_type: 'functional_phrase',
              target_ref: 'VOC-A1-01-02',
              linked_exercise_id: 'A1-U01-L01-EX01',
              title_es: 'Saludo nocturno',
              rationale_es: 'Distinción Good evening vs Good night.',
              status: 'published',
            },
            {
              id: 'REV-A1-U01-L01-02',
              unit_id: 'A1-U01',
              lesson_id: 'A1-U01-L01',
              target_type: 'grammar_concept',
              target_ref: 'GRM-A1-02',
              linked_exercise_id: 'A1-U01-L01-EX03',
              title_es: 'Sujeto obligatorio',
              rationale_es: 'Uso obligatorio de I con be.',
              status: 'published',
            },
          ],
          error: null,
        },
        lessons: {
          data: [
            {
              id: 'A1-U01-L01',
              current_published_version_id: LESSON_V1_ID,
              status: 'published',
            },
          ],
          error: null,
        },
        exercise_versions: {
          data: [
            {
              id: EX01_VERSION_ID,
              exercise_id: 'A1-U01-L01-EX01',
              lesson_version_id: LESSON_V1_ID,
              status: 'published',
              exercise_type: 'multiple_choice',
              prompt_payload: SAMPLE_MC_PROMPT,
            },
            {
              id: EX03_VERSION_ID,
              exercise_id: 'A1-U01-L01-EX03',
              lesson_version_id: LESSON_V1_ID,
              status: 'published',
              exercise_type: 'fill_in_the_blank',
              prompt_payload: SAMPLE_FITB_PROMPT,
            },
          ],
          error: null,
        },
      },
    });

    const service = createSmartReviewService(wrapper);
    const result = await service.getReviewQueue(USER_ID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.dueItems).toHaveLength(1);
      expect(result.data.dueItems[0]?.reviewItemId).toBe('REV-A1-U01-L01-01');
      expect(result.data.dueItems[0]?.levelId).toBe('A1');
      expect(result.data.upcomingItems).toHaveLength(1);
      expect(result.data.upcomingItems[0]?.reviewItemId).toBe(
        'REV-A1-U01-L01-02',
      );
      expect(result.data.upcomingItems[0]?.levelId).toBe('A1');
    }

    expect(eqCalls).toContainEqual({
      table: 'user_review_schedule',
      column: 'user_id',
      value: USER_ID,
    });
  });

  it('envía submit_review_attempt y mapea REVIEW_ITEM_NOT_DUE, P0002, 42501 y red', async () => {
    const validResponse = {
      review_item_id: 'REV-A1-U01-L01-01',
      attempt: {
        attempt_id: '44444444-4444-4444-8444-444444444444',
        exercise_version_id: EX01_VERSION_ID,
        exercise_id: 'A1-U01-L01-EX01',
        content_version: 1,
        is_correct: true,
        outcome: 'correct',
        score: 1,
        max_score: 1,
        normalized_response: 'b',
        feedback_es: 'Correcto.',
        explanation_es: 'Good evening se usa al saludar.',
        example_en: 'Good evening, everyone.',
        review_tags: {
          skill_tags: ['reading'],
          grammar_tags: [],
          vocabulary_tags: ['VOC-A1-01-02'],
        },
        correct_answer_display: 'Good evening.',
      },
      schedule: {
        review_item_id: 'REV-A1-U01-L01-01',
        last_result: 'correct',
        consecutive_successes: 1,
        had_recent_error: false,
        interval_days: 1,
        due_at: '2026-12-23T12:00:00Z',
        last_reviewed_at: '2026-12-22T12:00:00Z',
        last_attempt_id: '44444444-4444-4444-8444-444444444444',
        review_count: 1,
        error_count: 0,
      },
    };

    const { wrapper: okWrapper, rpcCalls } = createFakeClient({
      rpcResponse: validResponse,
    });
    const okRes = await createSmartReviewService(okWrapper).submitReviewAttempt(
      'REV-A1-U01-L01-01',
      {
        exerciseVersionId: EX01_VERSION_ID,
        exerciseType: 'multiple_choice',
        response: { selected_option_id: 'b' },
      },
    );
    expect(okRes.ok).toBe(true);
    expect(rpcCalls).toEqual([
      {
        fn: 'submit_review_attempt',
        params: {
          p_review_item_id: 'REV-A1-U01-L01-01',
          p_response: { selected_option_id: 'b' },
        },
      },
    ]);

    const { wrapper: notDueWrapper } = createFakeClient({
      rpcError: { code: 'P0001', hint: 'REVIEW_ITEM_NOT_DUE' },
    });
    const notDueRes = await createSmartReviewService(
      notDueWrapper,
    ).submitReviewAttempt('REV-A1-U01-L01-01', {
      exerciseVersionId: EX01_VERSION_ID,
      exerciseType: 'multiple_choice',
      response: { selected_option_id: 'b' },
    });
    expect(notDueRes).toEqual(createErrorResult('REVIEW_ITEM_NOT_DUE', false));

    const { wrapper: notFoundWrapper } = createFakeClient({
      rpcError: { code: 'P0002' },
    });
    const notFoundRes = await createSmartReviewService(
      notFoundWrapper,
    ).submitReviewAttempt('REV-A1-U01-L01-01', {
      exerciseVersionId: EX01_VERSION_ID,
      exerciseType: 'multiple_choice',
      response: { selected_option_id: 'b' },
    });
    expect(notFoundRes).toEqual(
      createErrorResult('REVIEW_ITEM_NOT_AVAILABLE', false),
    );

    const { wrapper: unauthWrapper } = createFakeClient({
      rpcError: { code: '42501' },
    });
    const unauthRes = await createSmartReviewService(
      unauthWrapper,
    ).submitReviewAttempt('REV-A1-U01-L01-01', {
      exerciseVersionId: EX01_VERSION_ID,
      exerciseType: 'multiple_choice',
      response: { selected_option_id: 'b' },
    });
    expect(unauthRes).toEqual(createErrorResult('UNAUTHENTICATED', false));

    const { wrapper: netWrapper } = createFakeClient({
      rpcError: new TypeError('Failed to fetch'),
    });
    const netRes = await createSmartReviewService(
      netWrapper,
    ).submitReviewAttempt('REV-A1-U01-L01-01', {
      exerciseVersionId: EX01_VERSION_ID,
      exerciseType: 'multiple_choice',
      response: { selected_option_id: 'b' },
    });
    expect(netRes).toEqual(createErrorResult('NETWORK_ERROR', true));
  });

  it('acepta matching con evidence_span_display y rechaza fugas de evidence_span en submitReviewAttempt', async () => {
    const baseResponse = {
      review_item_id: 'REV-A1-U01-L04-01',
      attempt: {
        attempt_id: '44444444-4444-4444-8444-444444444444',
        exercise_version_id: EX01_VERSION_ID,
        exercise_id: 'A1-U01-L04-EX05',
        content_version: 1,
        is_correct: true,
        outcome: 'correct',
        score: 2,
        max_score: 2,
        normalized_response: 'L1=R3;L2=R4;L3=R1;L4=R2',
        feedback_es: '¡Perfecto!',
        explanation_es: 'Emparejamiento correcto.',
        example_en: 'Mateo is an architect.',
        review_tags: {
          skill_tags: ['reading'],
          grammar_tags: [],
          vocabulary_tags: ['VOC-A1-01'],
        },
        correct_answer_display: null,
        evidence_span_display: 'Post 1: Mateo = architect.',
      },
      schedule: {
        review_item_id: 'REV-A1-U01-L04-01',
        last_result: 'correct',
        consecutive_successes: 1,
        had_recent_error: false,
        interval_days: 1,
        due_at: '2026-12-23T12:00:00Z',
        last_reviewed_at: '2026-12-22T12:00:00Z',
        last_attempt_id: '44444444-4444-4444-8444-444444444444',
        review_count: 1,
        error_count: 0,
      },
    };

    const { wrapper: okWrapper, rpcCalls } = createFakeClient({
      rpcResponse: baseResponse,
    });
    const okRes = await createSmartReviewService(okWrapper).submitReviewAttempt(
      'REV-A1-U01-L04-01',
      {
        exerciseVersionId: EX01_VERSION_ID,
        exerciseType: 'matching',
        response: { pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' } },
      },
    );
    expect(okRes.ok).toBe(true);
    expect(rpcCalls).toEqual([
      {
        fn: 'submit_review_attempt',
        params: {
          p_review_item_id: 'REV-A1-U01-L04-01',
          p_response: { pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' } },
        },
      },
    ]);

    const { wrapper: leakedWrapper } = createFakeClient({
      rpcResponse: {
        ...baseResponse,
        attempt: {
          ...baseResponse.attempt,
          evidence_span: 'Fuga privada',
        },
      },
    });
    const leakedRes = await createSmartReviewService(
      leakedWrapper,
    ).submitReviewAttempt('REV-A1-U01-L04-01', {
      exerciseVersionId: EX01_VERSION_ID,
      exerciseType: 'matching',
      response: { pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' } },
    });
    expect(leakedRes).toEqual(createErrorResult('UNEXPECTED_ERROR', false));
  });

  it('popula levelId (A1, A2, B1) desde unit_id en getReviewQueue sin añadir consultas nuevas a Supabase (T-23)', async () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    const futureIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const A2_LESSON_V1_ID = '10000000-0000-4000-8000-000000000201';
    const B1_LESSON_V1_ID = '10000000-0000-4000-8000-000000000301';
    const A2_EX_VERSION_ID = '20000000-0000-4000-8000-000000000201';
    const B1_EX_VERSION_ID = '20000000-0000-4000-8000-000000000301';

    const { wrapper, queriedTables } = createFakeClient({
      tables: {
        user_review_schedule: {
          data: [
            {
              review_item_id: 'REV-A1-U01-L01-01',
              last_result: 'scheduled',
              consecutive_successes: 0,
              had_recent_error: false,
              interval_days: 0,
              due_at: pastIso,
              last_reviewed_at: null,
              last_attempt_id: null,
              review_count: 0,
              error_count: 0,
            },
            {
              review_item_id: 'REV-A2-U01-L01-01',
              last_result: 'scheduled',
              consecutive_successes: 0,
              had_recent_error: false,
              interval_days: 0,
              due_at: pastIso,
              last_reviewed_at: null,
              last_attempt_id: null,
              review_count: 0,
              error_count: 0,
            },
            {
              review_item_id: 'REV-B1-U01-L01-01',
              last_result: 'correct',
              consecutive_successes: 1,
              had_recent_error: false,
              interval_days: 1,
              due_at: futureIso,
              last_reviewed_at: pastIso,
              last_attempt_id: '33333333-3333-4333-8333-333333333333',
              review_count: 1,
              error_count: 0,
            },
          ],
          error: null,
        },
        review_items: {
          data: [
            {
              id: 'REV-A1-U01-L01-01',
              unit_id: 'A1-U01',
              lesson_id: 'A1-U01-L01',
              target_type: 'functional_phrase',
              target_ref: 'VOC-A1-01-02',
              linked_exercise_id: 'A1-U01-L01-EX01',
              title_es: 'Saludo nocturno',
              rationale_es: 'Distinción Good evening vs Good night.',
              status: 'published',
            },
            {
              id: 'REV-A2-U01-L01-01',
              unit_id: 'A2-U01',
              lesson_id: 'A2-U01-L01',
              target_type: 'grammar_concept',
              target_ref: 'GRM-A2-01',
              linked_exercise_id: 'A2-U01-L01-EX01',
              title_es: 'Pasado simple regular',
              rationale_es: 'Terminaciones -ed en pasado simple.',
              status: 'published',
            },
            {
              id: 'REV-B1-U01-L01-01',
              unit_id: 'B1-U01',
              lesson_id: 'B1-U01-L01',
              target_type: 'grammar_concept',
              target_ref: 'GRM-B1-01',
              linked_exercise_id: 'B1-U01-L01-EX01',
              title_es: 'Present perfect vs past simple',
              rationale_es: 'Contraste de experiencias sin fecha exacta.',
              status: 'published',
            },
          ],
          error: null,
        },
        lessons: {
          data: [
            {
              id: 'A1-U01-L01',
              current_published_version_id: LESSON_V1_ID,
              status: 'published',
            },
            {
              id: 'A2-U01-L01',
              current_published_version_id: A2_LESSON_V1_ID,
              status: 'published',
            },
            {
              id: 'B1-U01-L01',
              current_published_version_id: B1_LESSON_V1_ID,
              status: 'published',
            },
          ],
          error: null,
        },
        exercise_versions: {
          data: [
            {
              id: EX01_VERSION_ID,
              exercise_id: 'A1-U01-L01-EX01',
              lesson_version_id: LESSON_V1_ID,
              status: 'published',
              exercise_type: 'multiple_choice',
              prompt_payload: SAMPLE_MC_PROMPT,
            },
            {
              id: A2_EX_VERSION_ID,
              exercise_id: 'A2-U01-L01-EX01',
              lesson_version_id: A2_LESSON_V1_ID,
              status: 'published',
              exercise_type: 'multiple_choice',
              prompt_payload: {
                ...SAMPLE_MC_PROMPT,
                exercise_id: 'A2-U01-L01-EX01',
              },
            },
            {
              id: B1_EX_VERSION_ID,
              exercise_id: 'B1-U01-L01-EX01',
              lesson_version_id: B1_LESSON_V1_ID,
              status: 'published',
              exercise_type: 'multiple_choice',
              prompt_payload: {
                ...SAMPLE_MC_PROMPT,
                exercise_id: 'B1-U01-L01-EX01',
              },
            },
          ],
          error: null,
        },
      },
    });

    const service = createSmartReviewService(wrapper);
    const result = await service.getReviewQueue(USER_ID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(
        result.data.dueItems.map((item) => ({
          id: item.reviewItemId,
          levelId: item.levelId,
        })),
      ).toEqual([
        { id: 'REV-A1-U01-L01-01', levelId: 'A1' },
        { id: 'REV-A2-U01-L01-01', levelId: 'A2' },
      ]);
      expect(
        result.data.upcomingItems.map((item) => ({
          id: item.reviewItemId,
          levelId: item.levelId,
        })),
      ).toEqual([{ id: 'REV-B1-U01-L01-01', levelId: 'B1' }]);
    }

    expect(queriedTables).toEqual([
      'user_review_schedule',
      'review_items',
      'lessons',
      'exercise_versions',
    ]);
  });
});
