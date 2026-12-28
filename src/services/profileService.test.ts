import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import { MAX_DISPLAY_NAME_LENGTH } from '../domain/profile';
import { createProfileService } from './profileService';
import type { BackendClientWrapper } from './supabaseClient';

const USER_ID = '11111111-1111-4111-8111-111111111111';

function createFakeClient(options: {
  readonly data?: unknown;
  readonly error?: unknown;
  readonly rejectWith?: unknown;
}) {
  const fromCalls: string[] = [];
  const updatePayloads: unknown[] = [];
  const eqCalls: Array<{ readonly column: string; readonly value: unknown }> =
    [];
  const selectCalls: string[] = [];

  const maybeSingle = vi.fn(() => {
    if (options.rejectWith !== undefined) {
      return Promise.reject(options.rejectWith);
    }
    return Promise.resolve({
      data: options.data === undefined ? null : options.data,
      error: options.error ?? null,
    });
  });

  const chain = {
    update: vi.fn((payload: unknown) => {
      updatePayloads.push(payload);
      return chain;
    }),
    eq: vi.fn((column: string, value: unknown) => {
      eqCalls.push({ column, value });
      return chain;
    }),
    select: vi.fn((columns: string) => {
      selectCalls.push(columns);
      return chain;
    }),
    maybeSingle,
  };

  const client = {
    from: vi.fn((table: string) => {
      fromCalls.push(table);
      return chain;
    }),
  } as unknown as SupabaseClient;

  const getClient = vi.fn(() => createSuccessResult(client));

  const wrapper: BackendClientWrapper = {
    isConfigured: true,
    getReadiness: () => ({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    }),
    getClient,
  };

  return {
    wrapper,
    getClient,
    fromCalls,
    updatePayloads,
    eqCalls,
    selectCalls,
  };
}

describe('profileService (T-22)', () => {
  it('actualiza solo display_name en public.profiles y devuelve el perfil mapeado', async () => {
    const { wrapper, fromCalls, updatePayloads, eqCalls, selectCalls } =
      createFakeClient({
        data: {
          id: USER_ID,
          display_name: 'Ana Sofía',
          is_adult_confirmed: true,
          preferred_locale: 'es',
        },
      });

    const service = createProfileService(wrapper);
    const result = await service.updateDisplayName({
      userId: USER_ID,
      displayName: 'Ana Sofía',
    });

    expect(result).toEqual(
      createSuccessResult({
        id: USER_ID,
        displayName: 'Ana Sofía',
        isAdultConfirmed: true,
        preferredLocale: 'es',
      }),
    );
    expect(fromCalls).toEqual(['profiles']);
    expect(updatePayloads).toEqual([{ display_name: 'Ana Sofía' }]);
    expect(eqCalls).toEqual([{ column: 'id', value: USER_ID }]);
    expect(selectCalls).toEqual([
      'id, display_name, is_adult_confirmed, preferred_locale',
    ]);
  });

  it('limpia display_name a null cuando el valor es vacío o solo espacios/NBSP', async () => {
    const { wrapper, updatePayloads } = createFakeClient({
      data: {
        id: USER_ID,
        display_name: null,
        is_adult_confirmed: true,
        preferred_locale: 'es',
      },
    });

    const result = await createProfileService(wrapper).updateDisplayName({
      userId: USER_ID,
      displayName: '\u00A0   \t\u00A0',
    });

    expect(result).toEqual(
      createSuccessResult({
        id: USER_ID,
        displayName: null,
        isAdultConfirmed: true,
        preferredLocale: 'es',
      }),
    );
    expect(updatePayloads).toEqual([{ display_name: null }]);
  });

  it('recorta espacios estándar y NBSP antes de enviar a Supabase', async () => {
    const { wrapper, updatePayloads } = createFakeClient({
      data: {
        id: USER_ID,
        display_name: 'Carlos Ruiz',
        is_adult_confirmed: true,
        preferred_locale: 'es',
      },
    });

    const result = await createProfileService(wrapper).updateDisplayName({
      userId: USER_ID,
      displayName: '\u00A0 Carlos Ruiz \u00A0',
    });

    expect(result.ok).toBe(true);
    expect(updatePayloads).toEqual([{ display_name: 'Carlos Ruiz' }]);
  });

  it('valida localmente sin llamar a Supabase ante 101 caracteres, caracteres de control o userId vacío', async () => {
    const { wrapper, getClient, fromCalls } = createFakeClient({});
    const service = createProfileService(wrapper);

    const tooLong = await service.updateDisplayName({
      userId: USER_ID,
      displayName: 'a'.repeat(MAX_DISPLAY_NAME_LENGTH + 1),
    });
    expect(tooLong).toEqual(createErrorResult('INVALID_DISPLAY_NAME', false));

    const controlChar = await service.updateDisplayName({
      userId: USER_ID,
      displayName: 'Ana\u0007García',
    });
    expect(controlChar).toEqual(
      createErrorResult('INVALID_DISPLAY_NAME', false),
    );

    const emptyUser = await service.updateDisplayName({
      userId: '   ',
      displayName: 'Ana',
    });
    expect(emptyUser).toEqual(createErrorResult('INVALID_DISPLAY_NAME', false));

    expect(getClient).not.toHaveBeenCalled();
    expect(fromCalls).toHaveLength(0);
  });

  it('propaga BACKEND_NOT_CONFIGURED e INVALID_CONFIG cuando el cliente no está listo', async () => {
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

    expect(
      await createProfileService(unconfiguredWrapper).updateDisplayName({
        userId: USER_ID,
        displayName: 'Ana',
      }),
    ).toEqual(createErrorResult('BACKEND_NOT_CONFIGURED', false));

    const invalidConfigWrapper: BackendClientWrapper = {
      isConfigured: false,
      getReadiness: () => ({
        status: 'unconfigured',
        isConfigured: false,
        missingVariables: [],
        hasInvalidUrl: true,
      }),
      getClient: () => createErrorResult('INVALID_CONFIG', false),
    };

    expect(
      await createProfileService(invalidConfigWrapper).updateDisplayName({
        userId: USER_ID,
        displayName: 'Ana',
      }),
    ).toEqual(createErrorResult('INVALID_CONFIG', false));
  });

  it('mapea errores de autorización, validación en BD, red y HTTP 5xx', async () => {
    const errorCases: ReadonlyArray<{
      readonly error?: unknown;
      readonly rejectWith?: unknown;
      readonly expectedCode: Parameters<typeof createErrorResult>[0];
      readonly retryable: boolean;
    }> = [
      {
        error: { code: '42501', message: 'permission denied' },
        expectedCode: 'UNAUTHENTICATED',
        retryable: false,
      },
      {
        error: { status: 401, message: 'Unauthorized' },
        expectedCode: 'UNAUTHENTICATED',
        retryable: false,
      },
      {
        error: { code: 'PGRST301', message: 'JWT expired' },
        expectedCode: 'UNAUTHENTICATED',
        retryable: false,
      },
      {
        error: { status: 403, message: 'Forbidden' },
        expectedCode: 'UNAUTHENTICATED',
        retryable: false,
      },
      {
        error: { code: '23514', message: 'check violation' },
        expectedCode: 'INVALID_DISPLAY_NAME',
        retryable: false,
      },
      {
        error: { code: '22001', message: 'value too long' },
        expectedCode: 'INVALID_DISPLAY_NAME',
        retryable: false,
      },
      {
        rejectWith: new TypeError('Failed to fetch'),
        expectedCode: 'NETWORK_ERROR',
        retryable: true,
      },
      {
        error: { status: 0, message: 'Network request failed' },
        expectedCode: 'NETWORK_ERROR',
        retryable: true,
      },
      {
        error: { message: 'TypeError: fetch failed' },
        expectedCode: 'NETWORK_ERROR',
        retryable: true,
      },
      {
        error: { status: 500, message: 'Internal Server Error' },
        expectedCode: 'UNEXPECTED_ERROR',
        retryable: true,
      },
      {
        error: { status: 503, message: 'Service Unavailable' },
        expectedCode: 'UNEXPECTED_ERROR',
        retryable: true,
      },
    ];

    for (const testCase of errorCases) {
      const { wrapper } = createFakeClient({
        error: testCase.error,
        rejectWith: testCase.rejectWith,
      });

      const result = await createProfileService(wrapper).updateDisplayName({
        userId: USER_ID,
        displayName: 'Ana',
      });

      expect(result).toEqual(
        createErrorResult(testCase.expectedCode, testCase.retryable),
      );
    }
  });

  it('devuelve PROFILE_NOT_FOUND cuando data es null sin error', async () => {
    const { wrapper } = createFakeClient({ data: null, error: null });

    const result = await createProfileService(wrapper).updateDisplayName({
      userId: USER_ID,
      displayName: 'Ana',
    });

    expect(result).toEqual(createErrorResult('PROFILE_NOT_FOUND', false));
  });

  it('devuelve UNEXPECTED_ERROR cuando la respuesta de perfil está mal formada', async () => {
    const malformedPayloads = [
      { id: 123, display_name: 'Ana', is_adult_confirmed: true },
      { id: USER_ID, display_name: 'Ana', is_adult_confirmed: 'true' },
      { id: USER_ID, display_name: 42, is_adult_confirmed: true },
    ];

    for (const malformed of malformedPayloads) {
      const { wrapper } = createFakeClient({ data: malformed, error: null });

      const result = await createProfileService(wrapper).updateDisplayName({
        userId: USER_ID,
        displayName: 'Ana',
      });

      expect(result).toEqual(createErrorResult('UNEXPECTED_ERROR', false));
    }
  });
});
