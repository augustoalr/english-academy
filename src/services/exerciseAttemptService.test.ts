import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import {
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
  type ServiceResult,
} from '../domain/appStatus';
import type { SubmitAttemptResponse } from '../domain/exerciseAttempt';
import { createExerciseAttemptService } from './exerciseAttemptService';
import type { BackendClientWrapper } from './supabaseClient';

const READY_SNAPSHOT: BackendReadinessSnapshot = {
  status: 'configured',
  isConfigured: true,
  missingVariables: [],
  hasInvalidUrl: false,
};

function createMockClientProvider(
  rpcImpl: ReturnType<typeof vi.fn>,
): BackendClientWrapper {
  const fakeClient = {
    rpc: rpcImpl,
  } as unknown as SupabaseClient;

  return {
    isConfigured: true,
    getReadiness: () => READY_SNAPSHOT,
    getClient: (): ServiceResult<SupabaseClient> =>
      createSuccessResult(fakeClient),
  };
}

function makeValidRpcPayload(
  overrides: Partial<SubmitAttemptResponse> = {},
): SubmitAttemptResponse {
  return {
    attempt_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    exercise_version_id: '20000000-0000-4000-8000-000000000101',
    exercise_id: 'A1-U01-L01-EX01',
    content_version: 1,
    is_correct: true,
    outcome: 'correct',
    score: 1,
    max_score: 1,
    normalized_response: 'b',
    feedback_es: '¡Exacto!',
    explanation_es: 'Good evening saluda al llegar por la noche.',
    example_en: 'Good evening, everyone!',
    review_tags: {
      skill_tags: ['vocabulary', 'pragmatics'],
      grammar_tags: [],
      vocabulary_tags: ['VOC-A1-01'],
    },
    correct_answer_display: 'Good evening, everyone!',
    ...overrides,
  };
}

describe('createExerciseAttemptService', () => {
  it('envía los 3 tipos de ejercicio a submit_exercise_attempt y valida la respuesta', async () => {
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: makeValidRpcPayload(),
        error: null,
      })
      .mockResolvedValueOnce({
        data: makeValidRpcPayload({
          exercise_version_id: '20000000-0000-4000-8000-000000000103',
          exercise_id: 'A1-U01-L01-EX03',
          normalized_response: "i'm",
          correct_answer_display: "I'm",
        }),
        error: null,
      })
      .mockResolvedValueOnce({
        data: makeValidRpcPayload({
          exercise_version_id: '20000000-0000-4000-8000-000000000105',
          exercise_id: 'A1-U01-L01-EX05',
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          normalized_response: 'my name Hello, is Daniel.',
          correct_answer_display: null,
        }),
        error: null,
      });

    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );

    const mcResult = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000101',
      exerciseType: 'multiple_choice',
      response: { selected_option_id: 'b' },
    });
    expect(mcResult.ok).toBe(true);
    expect(rpcMock).toHaveBeenNthCalledWith(1, 'submit_exercise_attempt', {
      p_exercise_version_id: '20000000-0000-4000-8000-000000000101',
      p_response: { selected_option_id: 'b' },
    });

    const fillResult = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000103',
      exerciseType: 'fill_in_the_blank',
      response: { text: '\u00A0I’m\u00A0' },
    });
    expect(fillResult.ok).toBe(true);
    expect(rpcMock).toHaveBeenNthCalledWith(2, 'submit_exercise_attempt', {
      p_exercise_version_id: '20000000-0000-4000-8000-000000000103',
      p_response: { text: '\u00A0I’m\u00A0' },
    });

    const orderResult = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000105',
      exerciseType: 'word_ordering',
      response: {
        ordered_tokens: ['my', 'name', 'Hello,', 'is', 'Daniel.'],
      },
    });
    expect(orderResult.ok).toBe(true);
    if (orderResult.ok) {
      expect(orderResult.data.correct_answer_display).toBeNull();
    }
    expect(rpcMock).toHaveBeenNthCalledWith(3, 'submit_exercise_attempt', {
      p_exercise_version_id: '20000000-0000-4000-8000-000000000105',
      p_response: {
        ordered_tokens: ['my', 'name', 'Hello,', 'is', 'Daniel.'],
      },
    });
  });

  it('devuelve BACKEND_NOT_CONFIGURED e INVALID_CONFIG cuando el wrapper de cliente no está listo', async () => {
    const unconfiguredProvider: BackendClientWrapper = {
      isConfigured: false,
      getReadiness: () => ({
        status: 'unconfigured',
        isConfigured: false,
        missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
        hasInvalidUrl: false,
      }),
      getClient: () => createErrorResult('BACKEND_NOT_CONFIGURED', false),
    };

    const invalidConfigProvider: BackendClientWrapper = {
      isConfigured: false,
      getReadiness: () => ({
        status: 'unconfigured',
        isConfigured: false,
        missingVariables: [],
        hasInvalidUrl: true,
      }),
      getClient: () => createErrorResult('INVALID_CONFIG', false),
    };

    const input = {
      exerciseVersionId: '20000000-0000-4000-8000-000000000101',
      exerciseType: 'multiple_choice' as const,
      response: { selected_option_id: 'b' },
    };

    const unconfiguredResult = await createExerciseAttemptService(
      unconfiguredProvider,
    ).submitAttempt(input);
    expect(unconfiguredResult).toEqual({
      ok: false,
      error: { code: 'BACKEND_NOT_CONFIGURED', retryable: false },
    });

    const invalidResult = await createExerciseAttemptService(
      invalidConfigProvider,
    ).submitAttempt(input);
    expect(invalidResult).toEqual({
      ok: false,
      error: { code: 'INVALID_CONFIG', retryable: false },
    });
  });

  it('rechaza localmente payloads inválidos sin invocar RPC', async () => {
    const rpcMock = vi.fn();
    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );

    const result = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000103',
      exerciseType: 'fill_in_the_blank',
      response: { text: '\u00A0   \t' },
    });

    expect(result).toEqual({
      ok: false,
      error: { code: 'INVALID_RESPONSE', retryable: false },
    });
    expect(rpcMock).not.toHaveBeenCalled();
  });

  it('mapea errores 42501, P0002, 22023 y red sin exponer mensajes crudos de Postgres/Supabase', async () => {
    const rawPgSecretMsg =
      'DETAIL: internal schema public.exercise_answer_keys failed at line 42';
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: null,
        error: { code: '42501', message: rawPgSecretMsg },
      })
      .mockResolvedValueOnce({
        data: null,
        error: { code: 'P0002', message: rawPgSecretMsg },
      })
      .mockResolvedValueOnce({
        data: null,
        error: { code: '22023', message: rawPgSecretMsg },
      })
      .mockRejectedValueOnce(new TypeError('Failed to fetch: internal-host'))
      .mockResolvedValueOnce({
        data: null,
        error: { code: '', message: 'TypeError: Failed to fetch' },
      });

    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );
    const validInput = {
      exerciseVersionId: '20000000-0000-4000-8000-000000000101',
      exerciseType: 'multiple_choice' as const,
      response: { selected_option_id: 'b' },
    };

    const unauth = await service.submitAttempt(validInput);
    expect(unauth).toEqual({
      ok: false,
      error: { code: 'UNAUTHENTICATED', retryable: false },
    });
    expect(JSON.stringify(unauth)).not.toContain(rawPgSecretMsg);

    const notFound = await service.submitAttempt(validInput);
    expect(notFound).toEqual({
      ok: false,
      error: { code: 'EXERCISE_NOT_AVAILABLE', retryable: false },
    });
    expect(JSON.stringify(notFound)).not.toContain(rawPgSecretMsg);

    const invalid = await service.submitAttempt(validInput);
    expect(invalid).toEqual({
      ok: false,
      error: { code: 'INVALID_RESPONSE', retryable: false },
    });
    expect(JSON.stringify(invalid)).not.toContain(rawPgSecretMsg);

    const networkThrown = await service.submitAttempt(validInput);
    expect(networkThrown).toEqual({
      ok: false,
      error: { code: 'NETWORK_ERROR', retryable: true },
    });
    expect(JSON.stringify(networkThrown)).not.toContain('internal-host');

    const networkPostgrest = await service.submitAttempt(validInput);
    expect(networkPostgrest).toEqual({
      ok: false,
      error: { code: 'NETWORK_ERROR', retryable: true },
    });
  });

  it('rechaza con UNEXPECTED_ERROR si el mock devuelve claves privadas prohibidas', async () => {
    const rpcMock = vi.fn().mockResolvedValue({
      data: {
        ...makeValidRpcPayload(),
        answer_spec: { correct_option_id: 'b' },
      },
      error: null,
    });

    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );

    const result = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000101',
      exerciseType: 'multiple_choice',
      response: { selected_option_id: 'b' },
    });

    expect(result).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_ERROR', retryable: false },
    });
  });

  it('envía matching válido aceptando evidence_span_display y rechaza con UNEXPECTED_ERROR si se filtra evidence_span', async () => {
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: makeValidRpcPayload({
          exercise_version_id: '20000000-0000-4000-8000-000000000405',
          exercise_id: 'A1-U01-L04-EX05',
          score: 2,
          max_score: 2,
          normalized_response: 'L1=R3;L2=R4;L3=R1;L4=R2',
          correct_answer_display: null,
          evidence_span_display:
            'Post 1: Mateo = architect; Post 2: Mei = nurse, Leo = designer; Post 3: Lucas = engineer.',
        }),
        error: null,
      })
      .mockResolvedValueOnce({
        data: {
          ...makeValidRpcPayload({
            exercise_version_id: '20000000-0000-4000-8000-000000000405',
            exercise_id: 'A1-U01-L04-EX05',
            correct_answer_display: null,
          }),
          evidence_span: 'Fuga directa de evidence_span',
        },
        error: null,
      });

    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );

    const matchingInput = {
      exerciseVersionId: '20000000-0000-4000-8000-000000000405',
      exerciseType: 'matching' as const,
      response: {
        pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' },
      },
    };

    const okResult = await service.submitAttempt(matchingInput);
    expect(okResult.ok).toBe(true);
    if (okResult.ok) {
      expect(okResult.data.normalized_response).toBe('L1=R3;L2=R4;L3=R1;L4=R2');
      expect(okResult.data.correct_answer_display).toBeNull();
      expect(okResult.data.evidence_span_display).toContain('Mateo = architect');
    }
    expect(rpcMock).toHaveBeenNthCalledWith(1, 'submit_exercise_attempt', {
      p_exercise_version_id: '20000000-0000-4000-8000-000000000405',
      p_response: { pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' } },
    });

    const leakedResult = await service.submitAttempt(matchingInput);
    expect(leakedResult).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_ERROR', retryable: false },
    });
  });

  it('rechaza localmente matching con valores derechos duplicados y mapea P0001 del servidor a UNEXPECTED_ERROR', async () => {
    const rpcMock = vi.fn().mockResolvedValueOnce({
      data: null,
      error: { code: 'P0001', message: 'Invalid matching answer_spec' },
    });

    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );

    const duplicateResult = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000405',
      exerciseType: 'matching',
      response: {
        pairs: { L1: 'R1', L2: 'R1', L3: 'R2', L4: 'R3' },
      },
    });
    expect(duplicateResult).toEqual({
      ok: false,
      error: { code: 'INVALID_RESPONSE', retryable: false },
    });
    expect(rpcMock).not.toHaveBeenCalled();

    const serverConfigErr = await service.submitAttempt({
      exerciseVersionId: '20000000-0000-4000-8000-000000000405',
      exerciseType: 'matching',
      response: {
        pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' },
      },
    });
    expect(serverConfigErr).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_ERROR', retryable: false },
    });
  });

  it('mapea P0001 + hint LESSON_LOCKED a LESSON_LOCKED (no reintentable) sin alterar otros P0001 (T-15)', async () => {
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: null,
        error: {
          code: 'P0001',
          hint: 'LESSON_LOCKED',
          message: 'Lesson prerequisites not completed',
        },
      })
      .mockResolvedValueOnce({
        data: null,
        error: {
          code: 'P0001',
          hint: 'OTHER_INTERNAL_ERROR',
          message: 'Internal config error',
        },
      });

    const service = createExerciseAttemptService(
      createMockClientProvider(rpcMock),
    );
    const input = {
      exerciseVersionId: '20000000-0000-4000-8000-000000000201',
      exerciseType: 'multiple_choice' as const,
      response: { selected_option_id: 'a' },
    };

    expect(await service.submitAttempt(input)).toEqual({
      ok: false,
      error: { code: 'LESSON_LOCKED', retryable: false },
    });
    expect(await service.submitAttempt(input)).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_ERROR', retryable: false },
    });
  });
});
