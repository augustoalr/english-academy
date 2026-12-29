import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import {
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
  type ServiceResult,
} from '../domain/appStatus';
import type { CompleteLessonResponse } from '../domain/lessonProgress';
import { createLessonProgressService } from './lessonProgressService';
import type { BackendClientWrapper } from './supabaseClient';

const LESSON_VERSION_UUID = '10000000-0000-4000-8000-000000000101';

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

function makeValidCompleteLessonPayload(
  overrides: Partial<CompleteLessonResponse> = {},
): CompleteLessonResponse {
  return {
    lesson_id: 'A1-U01-L01',
    lesson_version_id: LESSON_VERSION_UUID,
    content_version: 1,
    status: 'completed',
    required_exercises_count: 6,
    submitted_exercises_count: 6,
    correct_exercises_count: 5,
    started_at: '2026-12-22T06:00:00.000Z',
    completed_at: '2026-12-22T06:15:00.000Z',
    completed_lesson_version_id: LESSON_VERSION_UUID,
    completed_content_version: 1,
    already_completed: false,
    ...overrides,
  };
}

describe('createLessonProgressService (T-08)', () => {
  it('invoca complete_lesson y valida respuestas iniciales e idempotentes', async () => {
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: makeValidCompleteLessonPayload({ already_completed: false }),
        error: null,
      })
      .mockResolvedValueOnce({
        data: makeValidCompleteLessonPayload({ already_completed: true }),
        error: null,
      });

    const service = createLessonProgressService(
      createMockClientProvider(rpcMock),
    );

    const first = await service.completeLesson(LESSON_VERSION_UUID);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.data.status).toBe('completed');
      expect(first.data.already_completed).toBe(false);
    }
    expect(rpcMock).toHaveBeenNthCalledWith(1, 'complete_lesson', {
      p_lesson_version_id: LESSON_VERSION_UUID,
    });

    const second = await service.completeLesson(LESSON_VERSION_UUID);
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.data.already_completed).toBe(true);
    }
  });

  it('rechaza UUID inválido sin invocar RPC y propaga BACKEND_NOT_CONFIGURED / INVALID_CONFIG', async () => {
    const rpcMock = vi.fn();
    const service = createLessonProgressService(
      createMockClientProvider(rpcMock),
    );

    const invalidIdResult = await service.completeLesson('no-es-uuid');
    expect(invalidIdResult).toEqual(
      createErrorResult('LESSON_NOT_AVAILABLE', false),
    );
    expect(rpcMock).not.toHaveBeenCalled();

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

    const unconfiguredResult = await createLessonProgressService(
      unconfiguredProvider,
    ).completeLesson(LESSON_VERSION_UUID);
    expect(unconfiguredResult).toEqual(
      createErrorResult('BACKEND_NOT_CONFIGURED', false),
    );
  });

  it('mapea P0001, P0002, 42501/PGRST301 y red sin filtrar texto técnico crudo', async () => {
    const rawPgSecretMsg =
      'DETAIL: internal table public.lesson_progress constraint failed';
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: null,
        error: {
          code: 'P0001',
          hint: 'INCOMPLETE_REQUIRED_EXERCISES',
          message: rawPgSecretMsg,
        },
      })
      .mockResolvedValueOnce({
        data: null,
        error: { code: 'P0002', message: rawPgSecretMsg },
      })
      .mockResolvedValueOnce({
        data: null,
        error: { code: '42501', message: rawPgSecretMsg },
      })
      .mockResolvedValueOnce({
        data: null,
        error: { code: 'PGRST301', status: 401, message: rawPgSecretMsg },
      })
      .mockRejectedValueOnce(new TypeError('Failed to fetch: internal-host'));

    const service = createLessonProgressService(
      createMockClientProvider(rpcMock),
    );

    const incomplete = await service.completeLesson(LESSON_VERSION_UUID);
    expect(incomplete).toEqual(
      createErrorResult('INCOMPLETE_REQUIRED_EXERCISES', false),
    );
    expect(JSON.stringify(incomplete)).not.toContain(rawPgSecretMsg);

    const notAvailable = await service.completeLesson(LESSON_VERSION_UUID);
    expect(notAvailable).toEqual(
      createErrorResult('LESSON_NOT_AVAILABLE', false),
    );
    expect(JSON.stringify(notAvailable)).not.toContain(rawPgSecretMsg);

    const unauth42501 = await service.completeLesson(LESSON_VERSION_UUID);
    expect(unauth42501).toEqual(createErrorResult('UNAUTHENTICATED', false));

    const unauthJwt = await service.completeLesson(LESSON_VERSION_UUID);
    expect(unauthJwt).toEqual(createErrorResult('UNAUTHENTICATED', false));

    const network = await service.completeLesson(LESSON_VERSION_UUID);
    expect(network).toEqual(createErrorResult('NETWORK_ERROR', true));
    expect(JSON.stringify(network)).not.toContain('internal-host');
  });

  it('rechaza respuestas con claves privadas prohibidas o conteos incoherentes', async () => {
    const rpcMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: {
          ...makeValidCompleteLessonPayload(),
          answer_spec: { correct_option_id: 'b' },
        },
        error: null,
      })
      .mockResolvedValueOnce({
        data: makeValidCompleteLessonPayload({
          required_exercises_count: 6,
          submitted_exercises_count: 5,
        }),
        error: null,
      });

    const service = createLessonProgressService(
      createMockClientProvider(rpcMock),
    );

    expect(await service.completeLesson(LESSON_VERSION_UUID)).toEqual(
      createErrorResult('UNEXPECTED_ERROR', false),
    );
    expect(await service.completeLesson(LESSON_VERSION_UUID)).toEqual(
      createErrorResult('UNEXPECTED_ERROR', false),
    );
  });

  it('distingue P0001+LESSON_LOCKED, P0001+INCOMPLETE_REQUIRED_EXERCISES, P0001+INSUFFICIENT_CORRECT_EXERCISES y otros P0001 (T-15/T-24)', async () => {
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
          hint: 'INCOMPLETE_REQUIRED_EXERCISES',
          message: 'Required exercises not submitted',
        },
      })
      .mockResolvedValueOnce({
        data: null,
        error: {
          code: 'P0001',
          hint: 'INSUFFICIENT_CORRECT_EXERCISES',
          message: 'Minimum accuracy threshold not met',
        },
      })
      .mockResolvedValueOnce({
        data: null,
        error: {
          code: 'P0001',
          message: 'Some other business error',
        },
      });

    const service = createLessonProgressService(
      createMockClientProvider(rpcMock),
    );

    expect(await service.completeLesson(LESSON_VERSION_UUID)).toEqual(
      createErrorResult('LESSON_LOCKED', false),
    );
    expect(await service.completeLesson(LESSON_VERSION_UUID)).toEqual(
      createErrorResult('INCOMPLETE_REQUIRED_EXERCISES', false),
    );
    expect(await service.completeLesson(LESSON_VERSION_UUID)).toEqual(
      createErrorResult('INSUFFICIENT_CORRECT_EXERCISES', false),
    );
    expect(await service.completeLesson(LESSON_VERSION_UUID)).toEqual(
      createErrorResult('UNEXPECTED_ERROR', false),
    );
  });
});
