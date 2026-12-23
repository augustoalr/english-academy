import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import { createAdminPublishingService } from './adminPublishingService';
import type { BackendClientWrapper } from './supabaseClient';

const ADMIN_ID = '44444444-4444-4444-8444-444444444444';
const LEARNER_ID = '11111111-1111-4111-8111-111111111111';
const LESSON_V1_ID = '10000000-0000-4000-8000-000000000101';
const LESSON_V2_ID = '10000000-0000-4000-8000-000000000102';
const AUDIT_LOG_ID = '55555555-5555-4555-8555-555555555555';

function createFakeClient(options: {
  readonly tables?: Record<string, unknown>;
  readonly tableErrors?: Record<string, unknown>;
  readonly rpcResponse?: unknown;
  readonly rpcError?: unknown;
}) {
  const eqCalls: Array<{ table: string; column: string; value: unknown }> = [];
  const rpcCalls: Array<{ fn: string; params: unknown }> = [];

  const buildChain = (tableName: string) => {
    const tableError = options.tableErrors?.[tableName];
    const response =
      tableError instanceof TypeError
        ? null
        : (options.tables?.[tableName] ?? {
            data: [],
            error: tableError ?? null,
          });

    const resolveQuery = () => {
      if (tableError instanceof TypeError) {
        return Promise.reject(tableError);
      }
      return Promise.resolve(response);
    };

    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn((column: string, value: unknown) => {
        eqCalls.push({ table: tableName, column, value });
        return chain;
      }),
      order: vi.fn(() => chain),
      limit: vi.fn(() => chain),
      then: (
        resolve: (val: unknown) => unknown,
        reject?: (reason: unknown) => unknown,
      ) => resolveQuery().then(resolve, reject),
    };
    return chain;
  };

  const client = {
    from: vi.fn((tableName: string) => buildChain(tableName)),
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

  return { wrapper, eqCalls, rpcCalls };
}

describe('adminPublishingService (T-10)', () => {
  it('checkIsAdmin devuelve true para admin, false para learner y propaga errores reales de red/sesión', async () => {
    const { wrapper: adminWrapper, eqCalls } = createFakeClient({
      tables: {
        roles: { data: [{ id: 4, code: 'admin' }], error: null },
        user_roles: {
          data: [{ user_id: ADMIN_ID, role_id: 4 }],
          error: null,
        },
      },
    });
    const adminCheck =
      await createAdminPublishingService(adminWrapper).checkIsAdmin(ADMIN_ID);
    expect(adminCheck).toEqual(createSuccessResult(true));
    expect(eqCalls).toContainEqual({
      table: 'user_roles',
      column: 'user_id',
      value: ADMIN_ID,
    });

    const { wrapper: learnerWrapper } = createFakeClient({
      tables: {
        roles: { data: [{ id: 4, code: 'admin' }], error: null },
        user_roles: {
          data: [{ user_id: LEARNER_ID, role_id: 1 }],
          error: null,
        },
      },
    });
    const learnerCheck =
      await createAdminPublishingService(learnerWrapper).checkIsAdmin(
        LEARNER_ID,
      );
    expect(learnerCheck).toEqual(createSuccessResult(false));

    // Error de red NO se convierte en false; se propaga
    const { wrapper: netWrapper } = createFakeClient({
      tableErrors: {
        user_roles: new TypeError('Failed to fetch'),
      },
    });
    const netCheck =
      await createAdminPublishingService(netWrapper).checkIsAdmin(ADMIN_ID);
    expect(netCheck).toEqual(createErrorResult('NETWORK_ERROR', true));

    // Error de sesión expirada -> UNAUTHENTICATED
    const { wrapper: unauthWrapper } = createFakeClient({
      tableErrors: {
        roles: { code: 'PGRST301', status: 401 },
      },
    });
    const unauthCheck =
      await createAdminPublishingService(unauthWrapper).checkIsAdmin(ADMIN_ID);
    expect(unauthCheck).toEqual(createErrorResult('UNAUTHENTICATED', false));
  });

  it('getAdminWorkspace propaga errores de checkIsAdmin, devuelve FORBIDDEN a no-admin y carga workspace limpio para admin', async () => {
    const { wrapper: netWrapper } = createFakeClient({
      tableErrors: {
        roles: new TypeError('Failed to fetch'),
      },
    });
    expect(
      await createAdminPublishingService(netWrapper).getAdminWorkspace(
        ADMIN_ID,
      ),
    ).toEqual(createErrorResult('NETWORK_ERROR', true));

    const { wrapper: learnerWrapper } = createFakeClient({
      tables: {
        roles: { data: [{ id: 4, code: 'admin' }], error: null },
        user_roles: { data: [{ user_id: LEARNER_ID, role_id: 1 }], error: null },
      },
    });
    expect(
      await createAdminPublishingService(learnerWrapper).getAdminWorkspace(
        LEARNER_ID,
      ),
    ).toEqual(createErrorResult('FORBIDDEN', false));

    const { wrapper: adminWrapper } = createFakeClient({
      tables: {
        roles: { data: [{ id: 4, code: 'admin' }], error: null },
        user_roles: { data: [{ user_id: ADMIN_ID, role_id: 4 }], error: null },
        lessons: {
          data: [
            {
              id: 'A1-U01-L01',
              unit_id: 'A1-U01',
              sort_order: 1,
              current_published_version_id: LESSON_V1_ID,
              status: 'published',
            },
          ],
          error: null,
        },
        lesson_versions: {
          data: [
            {
              id: LESSON_V1_ID,
              lesson_id: 'A1-U01-L01',
              version_number: 1,
              status: 'published',
              title_en: 'Greetings & Basic Introductions',
              title_es: 'Saludos y presentaciones básicas',
              summary_es: 'Resumen de lección.',
              estimated_minutes: 15,
              published_at: '2026-12-15T10:00:00Z',
              published_by: null,
              retired_at: null,
              created_at: '2026-12-15T10:00:00Z',
            },
          ],
          error: null,
        },
        audit_logs: {
          data: [
            {
              id: AUDIT_LOG_ID,
              actor_user_id: ADMIN_ID,
              action: 'create_lesson_draft',
              entity_type: 'lesson_version',
              entity_id: LESSON_V2_ID,
              lesson_id: 'A1-U01-L01',
              metadata: { version_number: 2 },
              created_at: '2026-12-22T10:00:00Z',
            },
          ],
          error: null,
        },
      },
    });

    const workspaceRes =
      await createAdminPublishingService(adminWrapper).getAdminWorkspace(
        ADMIN_ID,
      );
    expect(workspaceRes.ok).toBe(true);
    if (workspaceRes.ok) {
      expect(workspaceRes.data.lessons).toHaveLength(1);
      expect(workspaceRes.data.lessons[0]?.versions).toHaveLength(1);
      expect(workspaceRes.data.auditLogs).toHaveLength(1);
    }
  });

  it('valida respuestas de RPC (incluyendo retired_version_* nullable), bloquea claves prohibidas y mapea códigos exactos', async () => {
    // Publicación inicial con retired_version_id = null y retired_version_number = null
    const { wrapper: firstPublishWrapper, rpcCalls } = createFakeClient({
      rpcResponse: {
        lesson_id: 'A1-U01-L02',
        published_version_id: LESSON_V2_ID,
        published_version_number: 1,
        retired_version_id: null,
        retired_version_number: null,
        published_exercises_count: 3,
        published_at: '2026-12-22T12:00:00+00:00',
        published_by: ADMIN_ID,
        audit_log_id: AUDIT_LOG_ID,
      },
    });
    const firstPubRes = await createAdminPublishingService(
      firstPublishWrapper,
    ).publishLessonVersion({
      lessonVersionId: LESSON_V2_ID,
      reasonEs: 'Primera publicación',
    });
    expect(firstPubRes.ok).toBe(true);
    expect(rpcCalls).toEqual([
      {
        fn: 'publish_lesson_version',
        params: {
          p_lesson_version_id: LESSON_V2_ID,
          p_reason_es: 'Primera publicación',
        },
      },
    ]);

    // Respuesta con clave prohibida -> UNEXPECTED_ERROR
    const { wrapper: leakedWrapper } = createFakeClient({
      rpcResponse: {
        lesson_id: 'A1-U01-L01',
        draft_version_id: LESSON_V2_ID,
        version_number: 2,
        source_version_id: LESSON_V1_ID,
        source_version_number: 1,
        title_es: 'Título',
        summary_es: 'Resumen',
        cloned_exercises_count: 6,
        audit_log_id: AUDIT_LOG_ID,
        created_at: '2026-12-22T12:00:00Z',
        answer_spec: { expected_answer: 'leaked' },
      },
    });
    const leakedRes = await createAdminPublishingService(
      leakedWrapper,
    ).createDraftFromPublished({ lessonId: 'A1-U01-L01' });
    expect(leakedRes).toEqual(createErrorResult('UNEXPECTED_ERROR', false));

    // Mapeo exacto: UNAUTHENTICATED vs FORBIDDEN vs P0001 por hint vs fallback
    const errorCases: ReadonlyArray<{
      readonly rpcError: unknown;
      readonly expectedCode: string;
      readonly expectedRetryable: boolean;
    }> = [
      {
        rpcError: { code: '42501', hint: 'UNAUTHENTICATED' },
        expectedCode: 'UNAUTHENTICATED',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'PGRST301' },
        expectedCode: 'UNAUTHENTICATED',
        expectedRetryable: false,
      },
      {
        rpcError: { status: 401 },
        expectedCode: 'UNAUTHENTICATED',
        expectedRetryable: false,
      },
      {
        rpcError: { code: '42501', hint: 'ADMIN_ROLE_REQUIRED' },
        expectedCode: 'FORBIDDEN',
        expectedRetryable: false,
      },
      {
        rpcError: { code: '42501' },
        expectedCode: 'FORBIDDEN',
        expectedRetryable: false,
      },
      {
        rpcError: { status: 403 },
        expectedCode: 'FORBIDDEN',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0002' },
        expectedCode: 'NOT_FOUND',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0001', hint: 'DRAFT_ALREADY_EXISTS' },
        expectedCode: 'DRAFT_ALREADY_EXISTS',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0001', hint: 'LESSON_VERSION_NOT_DRAFT' },
        expectedCode: 'LESSON_VERSION_NOT_DRAFT',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0001', hint: 'INCOMPLETE_DRAFT_EXERCISES' },
        expectedCode: 'INCOMPLETE_DRAFT_EXERCISES',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0001', hint: 'MISSING_REVIEW_LINKED_EXERCISES' },
        expectedCode: 'MISSING_REVIEW_LINKED_EXERCISES',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0001', hint: 'UNKNOWN_INTERNAL_HINT' },
        expectedCode: 'UNEXPECTED_ERROR',
        expectedRetryable: false,
      },
      {
        rpcError: { code: 'P0001' },
        expectedCode: 'UNEXPECTED_ERROR',
        expectedRetryable: false,
      },
      {
        rpcError: { code: '22023' },
        expectedCode: 'INVALID_INPUT',
        expectedRetryable: false,
      },
      {
        rpcError: new TypeError('Failed to fetch'),
        expectedCode: 'NETWORK_ERROR',
        expectedRetryable: true,
      },
    ];

    for (const testCase of errorCases) {
      const { wrapper } = createFakeClient({ rpcError: testCase.rpcError });
      const res = await createAdminPublishingService(
        wrapper,
      ).publishLessonVersion({
        lessonVersionId: LESSON_V2_ID,
      });
      expect(res).toEqual(
        createErrorResult(testCase.expectedCode, testCase.expectedRetryable),
      );
    }
  });
});
