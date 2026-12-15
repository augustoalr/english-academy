import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import { createAuthService } from './authService';
import type { BackendClientWrapper } from './supabaseClient';

interface MockSupabaseHarness {
  readonly wrapper: BackendClientWrapper;
  readonly auth: {
    getSession: ReturnType<typeof vi.fn>;
    getUser: ReturnType<typeof vi.fn>;
    signUp: ReturnType<typeof vi.fn>;
    signInWithPassword: ReturnType<typeof vi.fn>;
    signOut: ReturnType<typeof vi.fn>;
    resetPasswordForEmail: ReturnType<typeof vi.fn>;
    updateUser: ReturnType<typeof vi.fn>;
    onAuthStateChange: ReturnType<typeof vi.fn>;
  };
  readonly from: ReturnType<typeof vi.fn>;
  readonly profileMaybeSingle: ReturnType<typeof vi.fn>;
  readonly profileUpdateMaybeSingle: ReturnType<typeof vi.fn>;
  readonly unsubscribe: ReturnType<typeof vi.fn>;
  readonly emitAuthChange: (
    event: AuthChangeEvent,
    session: Session | null,
  ) => void;
}

function createMockSupabaseHarness(): MockSupabaseHarness {
  let capturedCallback:
    | ((event: AuthChangeEvent, session: Session | null) => void)
    | null = null;
  const unsubscribe = vi.fn();

  const profileMaybeSingle = vi.fn().mockResolvedValue({
    data: {
      id: 'user-1',
      display_name: 'Ana',
      is_adult_confirmed: true,
      preferred_locale: 'es',
    },
    error: null,
  });

  const profileUpdateMaybeSingle = vi.fn().mockResolvedValue({
    data: {
      id: 'user-1',
      display_name: 'Ana',
      is_adult_confirmed: true,
      preferred_locale: 'es',
    },
    error: null,
  });

  const from = vi.fn().mockImplementation(() => ({
    select: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: profileMaybeSingle,
      }),
    }),
    update: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          maybeSingle: profileUpdateMaybeSingle,
        }),
      }),
    }),
  }));

  const auth = {
    getSession: vi.fn().mockResolvedValue({
      data: { session: null },
      error: null,
    }),
    getUser: vi.fn().mockResolvedValue({
      data: { user: null },
      error: null,
    }),
    signUp: vi.fn().mockResolvedValue({
      data: { user: { id: 'user-1', email: 'ana@example.com', identities: [{}] }, session: null },
      error: null,
    }),
    signInWithPassword: vi.fn().mockResolvedValue({
      data: { user: { id: 'user-1', email: 'ana@example.com' }, session: {} },
      error: null,
    }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
    updateUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    onAuthStateChange: vi
      .fn()
      .mockImplementation(
        (cb: (event: AuthChangeEvent, session: Session | null) => void) => {
          capturedCallback = cb;
          return { data: { subscription: { unsubscribe } } };
        },
      ),
  };

  const fakeClient = { auth, from } as unknown as SupabaseClient;

  const wrapper: BackendClientWrapper = {
    isConfigured: true,
    getReadiness: () => ({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    }),
    getClient: () => createSuccessResult(fakeClient),
  };

  return {
    wrapper,
    auth,
    from,
    profileMaybeSingle,
    profileUpdateMaybeSingle,
    unsubscribe,
    emitAuthChange: (event, session) => {
      capturedCallback?.(event, session);
    },
  };
}

describe('authService wrapper', () => {
  it('propaga BACKEND_NOT_CONFIGURED e INVALID_CONFIG sin crashear', async () => {
    const unconfiguredWrapper: BackendClientWrapper = {
      isConfigured: false,
      getReadiness: () => ({
        status: 'unconfigured',
        isConfigured: false,
        missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
        hasInvalidUrl: false,
      }),
      getClient: () => createErrorResult('BACKEND_NOT_CONFIGURED', false),
    };

    const invalidWrapper: BackendClientWrapper = {
      isConfigured: false,
      getReadiness: () => ({
        status: 'unconfigured',
        isConfigured: false,
        missingVariables: [],
        hasInvalidUrl: true,
      }),
      getClient: () => createErrorResult('INVALID_CONFIG', false),
    };

    const unconfiguredService = createAuthService(unconfiguredWrapper);
    const invalidService = createAuthService(invalidWrapper);

    expect(await unconfiguredService.getCurrentSession()).toEqual({
      ok: false,
      error: { code: 'BACKEND_NOT_CONFIGURED', retryable: false },
    });
    expect(
      await unconfiguredService.signIn({
        email: 'a@b.com',
        password: 'Password123',
      }),
    ).toEqual({
      ok: false,
      error: { code: 'BACKEND_NOT_CONFIGURED', retryable: false },
    });
    expect(await invalidService.getCurrentSession()).toEqual({
      ok: false,
      error: { code: 'INVALID_CONFIG', retryable: false },
    });
    expect(await invalidService.signOut()).toEqual({
      ok: false,
      error: { code: 'INVALID_CONFIG', retryable: false },
    });
    expect(await invalidService.loadOwnProfile('user-1')).toEqual({
      ok: false,
      error: { code: 'INVALID_CONFIG', retryable: false },
    });
  });

  it('signUp exige isAdultConfirmed === true, envía metadata y fija emailRedirectTo en origin/login', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    const rejected = await service.signUp({
      email: 'ana@example.com',
      password: 'Password123',
      displayName: 'Ana',
      isAdultConfirmed: false,
      origin: 'https://academy.example.com',
    });
    expect(rejected).toEqual({
      ok: false,
      error: { code: 'ADULT_CONFIRMATION_REQUIRED', retryable: false },
    });
    expect(harness.auth.signUp).not.toHaveBeenCalled();

    const accepted = await service.signUp({
      email: '  ana@example.com  ',
      password: 'Password123',
      displayName: '  Ana María  ',
      isAdultConfirmed: true,
      origin: 'https://academy.example.com/ruta-ignorada?x=1',
    });

    expect(accepted).toEqual({
      ok: true,
      data: { outcome: 'confirmation_required' },
    });
    expect(harness.auth.signUp).toHaveBeenCalledWith({
      email: 'ana@example.com',
      password: 'Password123',
      options: {
        emailRedirectTo: 'https://academy.example.com/login',
        data: {
          is_adult_confirmed: true,
          display_name: 'Ana María',
        },
      },
    });
  });

  it('signUp aplica antienumeración ante session === null, identities: [] y user_already_exists', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    // 1. session === null
    harness.auth.signUp.mockResolvedValueOnce({
      data: { user: { id: 'u1', email: 'a@b.com', identities: [{ id: '1' }] }, session: null },
      error: null,
    });
    expect(
      await service.signUp({
        email: 'a@b.com',
        password: 'Password123',
        isAdultConfirmed: true,
        origin: 'https://academy.example.com',
      }),
    ).toEqual({ ok: true, data: { outcome: 'confirmation_required' } });

    // 2. identities: []
    harness.auth.signUp.mockResolvedValueOnce({
      data: { user: { id: 'u1', email: 'a@b.com', identities: [] }, session: { access_token: 'tok' } },
      error: null,
    });
    expect(
      await service.signUp({
        email: 'a@b.com',
        password: 'Password123',
        isAdultConfirmed: true,
        origin: 'https://academy.example.com',
      }),
    ).toEqual({ ok: true, data: { outcome: 'confirmation_required' } });

    // 3. user_already_exists
    harness.auth.signUp.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: {
        code: 'user_already_exists',
        status: 422,
        message: 'User already registered',
      },
    });
    expect(
      await service.signUp({
        email: 'a@b.com',
        password: 'Password123',
        isAdultConfirmed: true,
        origin: 'https://academy.example.com',
      }),
    ).toEqual({ ok: true, data: { outcome: 'confirmation_required' } });
  });

  it('signIn carga el perfil, maneja PROFILE_LOAD_FAILED y nunca filtra error.message crudo', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    const okResult = await service.signIn({
      email: ' ana@example.com ',
      password: 'Password123',
    });
    expect(okResult).toEqual({
      ok: true,
      data: {
        user: { id: 'user-1', email: 'ana@example.com' },
        profile: {
          id: 'user-1',
          displayName: 'Ana',
          isAdultConfirmed: true,
          preferredLocale: 'es',
        },
      },
    });

    // Error crudo de Supabase no debe aparecer jamás en el resultado
    const rawSecretDetail = 'INTERNAL_GOTRUE_SQL_DETAIL_NEVER_LEAK';
    harness.auth.signInWithPassword.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: {
        code: 'invalid_credentials',
        status: 400,
        message: rawSecretDetail,
      },
    });
    const badCreds = await service.signIn({
      email: 'ana@example.com',
      password: 'wrong',
    });
    expect(badCreds).toEqual({
      ok: false,
      error: { code: 'INVALID_CREDENTIALS', retryable: false },
    });
    expect(JSON.stringify(badCreds)).not.toContain(rawSecretDetail);

    // Fallo de lectura de public.profiles tras login exitoso
    harness.profileMaybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'permission denied for table profiles', code: '42501' },
    });
    const profileFail = await service.signIn({
      email: 'ana@example.com',
      password: 'Password123',
    });
    expect(profileFail).toEqual({
      ok: false,
      error: { code: 'PROFILE_LOAD_FAILED', retryable: true },
    });
    expect(JSON.stringify(profileFail)).not.toContain('permission denied');
  });

  it('getCurrentSession valida el token con auth.getUser() y maneja fallo de profiles', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    // Token local revocado / inválido -> auth.getUser falla -> unauthenticated
    harness.auth.getSession.mockResolvedValueOnce({
      data: { session: { access_token: 'stale-local-token' } },
      error: null,
    });
    harness.auth.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { code: 'bad_jwt', status: 401, message: 'JWT revoked' },
    });

    const revokedResult = await service.getCurrentSession();
    expect(harness.auth.getUser).toHaveBeenCalledTimes(1);
    expect(revokedResult).toEqual({
      ok: true,
      data: { status: 'unauthenticated', user: null, profile: null },
    });

    // Usuario válido pero falla public.profiles -> PROFILE_LOAD_FAILED (retryable)
    harness.auth.getSession.mockResolvedValueOnce({
      data: { session: { access_token: 'valid-token' } },
      error: null,
    });
    harness.auth.getUser.mockResolvedValueOnce({
      data: { user: { id: 'user-1', email: 'ana@example.com' } },
      error: null,
    });
    harness.profileMaybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'db timeout' },
    });

    const profileError = await service.getCurrentSession();
    expect(profileError).toEqual({
      ok: false,
      error: { code: 'PROFILE_LOAD_FAILED', retryable: true },
    });
  });

  it('requestPasswordReset usa redirectTo fijo /reset-password y es neutro ante correo inexistente', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    harness.auth.resetPasswordForEmail.mockResolvedValueOnce({
      error: { code: 'user_not_found', status: 404, message: 'User not found' },
    });

    const neutral = await service.requestPasswordReset({
      email: '  noexiste@example.com ',
      origin: 'https://academy.example.com/otra-ruta',
    });

    expect(neutral).toEqual({ ok: true, data: undefined });
    expect(harness.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'noexiste@example.com',
      { redirectTo: 'https://academy.example.com/reset-password' },
    );
  });

  it('updatePassword exige sesión activa y mapea contraseña débil o éxito', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    // Sin sesión activa -> RECOVERY_SESSION_REQUIRED sin llamar a updateUser
    harness.auth.getSession.mockResolvedValueOnce({
      data: { session: null },
      error: null,
    });
    const noSession = await service.updatePassword({
      newPassword: 'Password123',
    });
    expect(noSession).toEqual({
      ok: false,
      error: { code: 'RECOVERY_SESSION_REQUIRED', retryable: false },
    });
    expect(harness.auth.updateUser).not.toHaveBeenCalled();

    // Con sesión activa -> éxito
    harness.auth.getSession.mockResolvedValueOnce({
      data: { session: { access_token: 'recovery-tok' } },
      error: null,
    });
    const updated = await service.updatePassword({
      newPassword: 'NuevaPassword123',
    });
    expect(updated).toEqual({ ok: true, data: undefined });
    expect(harness.auth.updateUser).toHaveBeenCalledWith({
      password: 'NuevaPassword123',
    });
  });

  it('confirmAdultMajority actualiza is_adult_confirmed en public.profiles y signOut cierra sesión', async () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);

    const confirmed = await service.confirmAdultMajority('user-1');
    expect(confirmed).toEqual({
      ok: true,
      data: {
        id: 'user-1',
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es',
      },
    });
    expect(harness.from).toHaveBeenCalledWith('profiles');

    const signedOut = await service.signOut();
    expect(signedOut).toEqual({ ok: true, data: undefined });
    expect(harness.auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('subscribeAuthChanges emite evento ligero síncrono sin invocar Supabase dentro del callback y desuscribe', () => {
    const harness = createMockSupabaseHarness();
    const service = createAuthService(harness.wrapper);
    const received: unknown[] = [];

    const unsubscribe = service.subscribeAuthChanges((evt) => {
      received.push(evt);
    });

    harness.emitAuthChange('PASSWORD_RECOVERY', {
      user: { id: 'user-1', email: 'ana@example.com' },
    } as Session);

    expect(received).toEqual([
      {
        event: 'PASSWORD_RECOVERY',
        hasSession: true,
        user: { id: 'user-1', email: 'ana@example.com' },
      },
    ]);
    // Garantiza que NO se llamó a from('profiles') ni auth.getUser() dentro del callback
    expect(harness.from).not.toHaveBeenCalled();
    expect(harness.auth.getUser).not.toHaveBeenCalled();

    unsubscribe();
    expect(harness.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
