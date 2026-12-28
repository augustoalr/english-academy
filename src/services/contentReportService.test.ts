import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import type { ContentReportRecord } from '../domain/contentReport';
import { createContentReportService } from './contentReportService';
import type { BackendClientWrapper } from './supabaseClient';

const REPORT_ID = '90000000-0000-4000-8000-000000000001';
const USER_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';

const SAMPLE_REPORT: ContentReportRecord = {
  id: REPORT_ID,
  reporter_user_id: USER_ID,
  target_type: 'lesson',
  target_id: 'A1-U01-L01',
  unit_id: 'A1-U01',
  lesson_id: 'A1-U01-L01',
  assessment_id: null,
  category: 'typo',
  description_es: 'Hay una errata menor en el diálogo inicial de la lección.',
  status: 'open',
  resolution_note_es: null,
  resolved_by: null,
  resolved_at: null,
  created_at: '2026-12-28T10:00:00Z',
  updated_at: '2026-12-28T10:00:00Z',
};

function createFakeClient(options: {
  readonly selectData?: unknown;
  readonly selectError?: unknown;
  readonly rpcResponse?: unknown;
  readonly rpcError?: unknown;
}) {
  const rpcCalls: Array<{ fn: string; params: unknown }> = [];
  const limitCalls: number[] = [];
  const orderCalls: Array<{ column: string; ascending?: boolean }> = [];

  const buildChain = () => {
    const resolveQuery = () => {
      if (options.selectError instanceof TypeError) {
        return Promise.reject(options.selectError);
      }
      return Promise.resolve({
        data: options.selectData ?? [],
        error: options.selectError ?? null,
      });
    };

    const chain = {
      select: vi.fn(() => chain),
      order: vi.fn((column: string, opts?: { ascending?: boolean }) => {
        orderCalls.push({ column, ascending: opts?.ascending });
        return chain;
      }),
      limit: vi.fn((count: number) => {
        limitCalls.push(count);
        return chain;
      }),
      then: (
        resolve: (val: unknown) => unknown,
        reject?: (reason: unknown) => unknown,
      ) => resolveQuery().then(resolve, reject),
    };
    return chain;
  };

  const client = {
    from: vi.fn(() => buildChain()),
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

  return { wrapper, rpcCalls, limitCalls, orderCalls };
}

describe('contentReportService (T-21)', () => {
  it('submitContentReport valida entrada localmente, recorta NBSP y valida respuesta RPC', async () => {
    const { wrapper, rpcCalls } = createFakeClient({
      rpcResponse: SAMPLE_REPORT,
    });
    const service = createContentReportService(wrapper);

    // Entrada inválida no dispara RPC
    const invalid = await service.submitContentReport({
      targetType: 'lesson',
      targetId: 'A1-U01-L01',
      category: 'typo',
      descriptionEs: 'corto',
    });
    expect(invalid).toEqual(createErrorResult('INVALID_INPUT', false));
    expect(rpcCalls).toHaveLength(0);

    // Entrada válida recorta NBSP y devuelve registro validado
    const valid = await service.submitContentReport({
      targetType: 'lesson',
      targetId: '\u00A0A1-U01-L01\u00A0',
      category: 'typo',
      descriptionEs:
        '\u00A0Hay una errata menor en el diálogo inicial de la lección.\u00A0',
    });
    expect(valid).toEqual(createSuccessResult(SAMPLE_REPORT));
    expect(rpcCalls).toEqual([
      {
        fn: 'submit_content_report',
        params: {
          p_target_type: 'lesson',
          p_target_id: 'A1-U01-L01',
          p_category: 'typo',
          p_description_es:
            'Hay una errata menor en el diálogo inicial de la lección.',
        },
      },
    ]);
  });

  it('mapea precedencia exacta de errores PostgreSQL/PostgREST (42501 UNAUTHENTICATED vs FORBIDDEN, P0002, P0001, 22023, red y 5xx)', async () => {
    const errorCases: ReadonlyArray<{
      readonly rpcError: unknown;
      readonly expectedCode: Parameters<typeof createErrorResult>[0];
      readonly retryable: boolean;
    }> = [
      {
        rpcError: { code: '42501', hint: 'UNAUTHENTICATED' },
        expectedCode: 'UNAUTHENTICATED',
        retryable: false,
      },
      {
        rpcError: { code: 'PGRST301', status: 401 },
        expectedCode: 'UNAUTHENTICATED',
        retryable: false,
      },
      {
        rpcError: { code: '42501', hint: 'ADMIN_ROLE_REQUIRED' },
        expectedCode: 'FORBIDDEN',
        retryable: false,
      },
      {
        rpcError: { code: '42501' },
        expectedCode: 'FORBIDDEN',
        retryable: false,
      },
      {
        rpcError: { code: 'P0002', hint: 'TARGET_NOT_AVAILABLE' },
        expectedCode: 'TARGET_NOT_AVAILABLE',
        retryable: false,
      },
      {
        rpcError: { code: 'P0002', hint: 'REPORT_NOT_FOUND' },
        expectedCode: 'NOT_FOUND',
        retryable: false,
      },
      {
        rpcError: { code: 'P0001', hint: 'TOO_MANY_OPEN_REPORTS' },
        expectedCode: 'TOO_MANY_OPEN_REPORTS',
        retryable: false,
      },
      {
        rpcError: { code: '22023' },
        expectedCode: 'INVALID_INPUT',
        retryable: false,
      },
      {
        rpcError: new TypeError('Failed to fetch'),
        expectedCode: 'NETWORK_ERROR',
        retryable: true,
      },
      {
        rpcError: { status: 503, message: 'Service unavailable' },
        expectedCode: 'UNEXPECTED_ERROR',
        retryable: true,
      },
    ];

    for (const testCase of errorCases) {
      const { wrapper } = createFakeClient({ rpcError: testCase.rpcError });
      const res = await createContentReportService(wrapper).submitContentReport({
        targetType: 'lesson',
        targetId: 'A1-U01-L01',
        category: 'typo',
        descriptionEs: 'Descripción válida de más de diez caracteres.',
      });
      expect(res).toEqual(
        createErrorResult(testCase.expectedCode, testCase.retryable),
      );
    }
  });

  it('listReportsForAdmin consulta content_reports ordenados por created_at desc con límite 100 y bloquea claves prohibidas', async () => {
    const { wrapper, limitCalls, orderCalls } = createFakeClient({
      selectData: [SAMPLE_REPORT],
    });
    const res =
      await createContentReportService(wrapper).listReportsForAdmin();
    expect(res).toEqual(createSuccessResult([SAMPLE_REPORT]));
    expect(orderCalls).toEqual([{ column: 'created_at', ascending: false }]);
    expect(limitCalls).toEqual([100]);

    // Clave privada prohibida en payload -> UNEXPECTED_ERROR
    const { wrapper: leakyWrapper } = createFakeClient({
      selectData: [{ ...SAMPLE_REPORT, answer_spec: { expected_answer: 'x' } }],
    });
    const leakyRes =
      await createContentReportService(leakyWrapper).listReportsForAdmin();
    expect(leakyRes).toEqual(createErrorResult('UNEXPECTED_ERROR', false));
  });

  it('resolveContentReport normaliza nota solo NBSP a null y valida respuesta', async () => {
    const resolvedRecord: ContentReportRecord = {
      ...SAMPLE_REPORT,
      status: 'resolved',
      resolution_note_es: null,
      resolved_by: ADMIN_ID,
      resolved_at: '2026-12-28T11:00:00Z',
      updated_at: '2026-12-28T11:00:00Z',
    };
    const { wrapper, rpcCalls } = createFakeClient({
      rpcResponse: resolvedRecord,
    });

    const res = await createContentReportService(wrapper).resolveContentReport({
      reportId: REPORT_ID,
      status: 'resolved',
      resolutionNoteEs: '\u00A0  \t\u00A0',
    });

    expect(res).toEqual(createSuccessResult(resolvedRecord));
    expect(rpcCalls).toEqual([
      {
        fn: 'resolve_content_report',
        params: {
          p_report_id: REPORT_ID,
          p_status: 'resolved',
          p_resolution_note_es: null,
        },
      },
    ]);
  });

  it('propaga BACKEND_NOT_CONFIGURED cuando el cliente no está configurado', async () => {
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

    const res =
      await createContentReportService(
        unconfiguredWrapper,
      ).listReportsForAdmin();
    expect(res).toEqual(createErrorResult('BACKEND_NOT_CONFIGURED', false));
  });
});
