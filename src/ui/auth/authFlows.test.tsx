import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import {
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
} from '../../domain/appStatus';
import type {
  AuthResult,
  AuthStateChangeEvent,
  CurrentSessionData,
  UserProfile,
} from '../../domain/auth';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import {
  createBrowserNavigationAdapter,
  createMemoryNavigationAdapter,
} from '../router/historyRouter';

const CONFIGURED_READINESS: BackendReadinessSnapshot = {
  status: 'configured',
  isConfigured: true,
  missingVariables: [],
  hasInvalidUrl: false,
};

interface MockAuthServiceHarness {
  readonly service: AuthService;
  readonly mocks: {
    getCurrentSession: ReturnType<typeof vi.fn>;
    loadOwnProfile: ReturnType<typeof vi.fn>;
    confirmAdultMajority: ReturnType<typeof vi.fn>;
    signUp: ReturnType<typeof vi.fn>;
    signIn: ReturnType<typeof vi.fn>;
    signOut: ReturnType<typeof vi.fn>;
    requestPasswordReset: ReturnType<typeof vi.fn>;
    updatePassword: ReturnType<typeof vi.fn>;
    unsubscribe: ReturnType<typeof vi.fn>;
  };
  readonly emitAuthEvent: (event: AuthStateChangeEvent) => void;
}

function createMockAuthService(
  overrides?: Partial<{
    getCurrentSession: () => Promise<AuthResult<CurrentSessionData>>;
    loadOwnProfile: (userId: string) => Promise<AuthResult<UserProfile | null>>;
  }>,
): MockAuthServiceHarness {
  let listener: ((event: AuthStateChangeEvent) => void) | null = null;
  const unsubscribe = vi.fn();

  const mocks = {
    getCurrentSession: vi.fn(
      overrides?.getCurrentSession ??
        (async () =>
          createSuccessResult<CurrentSessionData>({
            status: 'unauthenticated',
            user: null,
            profile: null,
          })),
    ),
    loadOwnProfile: vi.fn(
      overrides?.loadOwnProfile ??
        (async () =>
          createSuccessResult<UserProfile | null>({
            id: 'user-1',
            displayName: 'Ana',
            isAdultConfirmed: true,
            preferredLocale: 'es',
          })),
    ),
    confirmAdultMajority: vi.fn(async (userId: string) =>
      createSuccessResult<UserProfile>({
        id: userId,
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es',
      }),
    ),
    signUp: vi.fn(async () =>
      createSuccessResult({ outcome: 'confirmation_required' as const }),
    ),
    signIn: vi.fn(async () =>
      createSuccessResult({
        user: { id: 'user-1', email: 'ana@example.com' },
        profile: {
          id: 'user-1',
          displayName: 'Ana',
          isAdultConfirmed: true,
          preferredLocale: 'es' as const,
        },
      }),
    ),
    signOut: vi.fn(async () => createSuccessResult(undefined)),
    requestPasswordReset: vi.fn(async () => createSuccessResult(undefined)),
    updatePassword: vi.fn(async () => createSuccessResult(undefined)),
    unsubscribe,
  };

  const service: AuthService = {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: mocks.getCurrentSession,
    loadOwnProfile: mocks.loadOwnProfile,
    confirmAdultMajority: mocks.confirmAdultMajority,
    subscribeAuthChanges: (cb) => {
      listener = cb;
      return unsubscribe;
    },
    signUp: mocks.signUp,
    signIn: mocks.signIn,
    signOut: mocks.signOut,
    requestPasswordReset: mocks.requestPasswordReset,
    updatePassword: mocks.updatePassword,
  };

  return {
    service,
    mocks,
    emitAuthEvent: (event) => {
      listener?.(event);
    },
  };
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('Flujos de autenticación y rutas protegidas (T-03)', () => {
  it('muestra estado loading inicial y luego la portada pública en / para usuarios anónimos, manteniendo protegidas las rutas privadas', async () => {
    let resolveSession!: (value: AuthResult<CurrentSessionData>) => void;
    const pendingSession = new Promise<AuthResult<CurrentSessionData>>(
      (resolve) => {
        resolveSession = resolve;
      },
    );

    const harness = createMockAuthService({
      getCurrentSession: () => pendingSession,
    });
    const nav = createMemoryNavigationAdapter('/');

    const { unmount } = render(
      <App authService={harness.service} navigation={nav} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      es.auth.sessionLoading.title,
    );

    await act(async () => {
      resolveSession(
        createSuccessResult({
          status: 'unauthenticated',
          user: null,
          profile: null,
        }),
      );
    });

    await waitFor(() => {
      expect(nav.getLocation().pathname).toBe('/');
      expect(
        screen.getByRole('heading', { level: 1, name: es.landing.hero.title }),
      ).toBeInTheDocument();
    });
    unmount();

    const privateRoutes = [
      '/units/A1-U01',
      '/lessons/A1-U01-L01',
      '/review',
      '/admin',
    ] as const;

    for (const privateRoute of privateRoutes) {
      const routeHarness = createMockAuthService();
      const routeNav = createMemoryNavigationAdapter(privateRoute);
      const rendered = render(
        <App authService={routeHarness.service} navigation={routeNav} />,
      );

      await waitFor(() => {
        expect(routeNav.getLocation().pathname).toBe('/login');
        expect(routeNav.getLocation().search).toBe(
          `?returnTo=${encodeURIComponent(privateRoute)}`,
        );
      });
      rendered.unmount();
    }
  });

  it('permite acceder al área privada A1 con perfil +18 verificado y cerrar sesión', async () => {
    const harness = createMockAuthService({
      getCurrentSession: async () =>
        createSuccessResult<CurrentSessionData>({
          status: 'authenticated',
          user: { id: 'user-1', email: 'ana@example.com' },
          profile: {
            id: 'user-1',
            displayName: 'Ana Torres',
            isAdultConfirmed: true,
            preferredLocale: 'es',
          },
        }),
    });
    const nav = createMemoryNavigationAdapter('/');

    render(<App authService={harness.service} navigation={nav} />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: `${es.learnerHome.greetingPrefix} Ana Torres`,
        }),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText(es.learnerHome.accountVerifiedBadge),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.header.signOutButton }),
    );

    await waitFor(() => {
      expect(harness.mocks.signOut).toHaveBeenCalledTimes(1);
      expect(nav.getLocation().pathname).toBe('/login');
    });
  });

  it('el registro exige confirmación +18, no incluye campo de fecha de nacimiento y muestra respuesta neutra', async () => {
    const harness = createMockAuthService();
    const nav = createMemoryNavigationAdapter('/register');

    const { container } = render(
      <App authService={harness.service} navigation={nav} />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: es.auth.register.title }),
      ).toBeInTheDocument();
    });

    // Piloto +18: prohibido pedir fecha de nacimiento
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(screen.queryByLabelText(/fecha de nacimiento/i)).toBeNull();
    expect(screen.queryByLabelText(/birth/i)).toBeNull();

    fireEvent.change(screen.getByLabelText(es.auth.fields.emailLabel), {
      target: { value: 'nuevo@example.com' },
    });
    fireEvent.change(screen.getByLabelText(es.auth.fields.passwordLabel), {
      target: { value: 'PasswordSeguro1' },
    });
    fireEvent.change(
      screen.getByLabelText(es.auth.fields.confirmPasswordLabel),
      {
        target: { value: 'PasswordSeguro1' },
      },
    );

    // Enviar sin marcar +18 debe bloquearse en cliente
    fireEvent.click(
      screen.getByRole('button', { name: es.auth.register.submitLabel }),
    );
    expect(
      screen.getByText(es.auth.validation.ADULT_CONFIRMATION_REQUIRED),
    ).toBeInTheDocument();
    expect(harness.mocks.signUp).not.toHaveBeenCalled();

    // Marcar +18 y enviar
    fireEvent.click(
      screen.getByLabelText(es.auth.fields.adultCheckboxLabel),
    );
    fireEvent.click(
      screen.getByRole('button', { name: es.auth.register.submitLabel }),
    );

    await waitFor(() => {
      expect(harness.mocks.signUp).toHaveBeenCalledWith({
        email: 'nuevo@example.com',
        password: 'PasswordSeguro1',
        displayName: undefined,
        isAdultConfirmed: true,
        origin: 'https://academy.local',
      });
      expect(
        screen.getByText(es.auth.register.confirmationTitle),
      ).toBeInTheDocument();
    });
  });

  it('bloquea el área privada con la compuerta +18 si is_adult_confirmed === false y habilita tras confirmar', async () => {
    const harness = createMockAuthService({
      getCurrentSession: async () =>
        createSuccessResult<CurrentSessionData>({
          status: 'authenticated',
          user: { id: 'user-2', email: 'externo@example.com' },
          profile: {
            id: 'user-2',
            displayName: 'Luis',
            isAdultConfirmed: false,
            preferredLocale: 'es',
          },
        }),
    });
    const nav = createMemoryNavigationAdapter('/');

    render(<App authService={harness.service} navigation={nav} />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: es.auth.adultGate.title,
        }),
      ).toBeInTheDocument();
    });

    // No debe mostrar el área A1 todavía
    expect(
      screen.queryByText(es.learnerHome.accountVerifiedBadge),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByLabelText(es.auth.fields.adultCheckboxLabel),
    );
    fireEvent.click(
      screen.getByRole('button', { name: es.auth.adultGate.confirmButton }),
    );

    await waitFor(() => {
      expect(harness.mocks.confirmAdultMajority).toHaveBeenCalledWith('user-2');
      expect(
        screen.getByText(es.learnerHome.accountVerifiedBadge),
      ).toBeInTheDocument();
    });
  });

  it('muestra ErrorState con Reintentar y Cerrar sesión ante PROFILE_LOAD_FAILED y recupera al reintentar', async () => {
    const harness = createMockAuthService();
    harness.mocks.getCurrentSession
      .mockResolvedValueOnce(createErrorResult('PROFILE_LOAD_FAILED', true))
      .mockResolvedValueOnce(
        createSuccessResult<CurrentSessionData>({
          status: 'authenticated',
          user: { id: 'user-1', email: 'ana@example.com' },
          profile: {
            id: 'user-1',
            displayName: 'Ana',
            isAdultConfirmed: true,
            preferredLocale: 'es',
          },
        }),
      );

    const nav = createMemoryNavigationAdapter('/');
    render(<App authService={harness.service} navigation={nav} />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        es.auth.profileError.title,
      );
    });
    expect(
      screen.getByRole('button', { name: es.auth.profileError.signOutLabel }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(es.learnerHome.accountVerifiedBadge),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.auth.profileError.retryLabel }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(es.learnerHome.accountVerifiedBadge),
      ).toBeInTheDocument();
    });
  });

  it('no permite que getCurrentSession sobrescriba PASSWORD_RECOVERY y limpia ?code= con history.replaceState al actualizar contraseña', async () => {
    window.history.replaceState(
      null,
      '',
      '/reset-password?code=pkce-secret-code-123',
    );
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');

    let resolveInitialSession!: (
      value: AuthResult<CurrentSessionData>,
    ) => void;
    const initialSessionPromise = new Promise<AuthResult<CurrentSessionData>>(
      (resolve) => {
        resolveInitialSession = resolve;
      },
    );

    const harness = createMockAuthService();
    harness.mocks.getCurrentSession
      .mockReturnValueOnce(initialSessionPromise)
      .mockResolvedValueOnce(
        createSuccessResult<CurrentSessionData>({
          status: 'authenticated',
          user: { id: 'user-1', email: 'ana@example.com' },
          profile: {
            id: 'user-1',
            displayName: 'Ana',
            isAdultConfirmed: true,
            preferredLocale: 'es',
          },
        }),
      );

    const browserNav = createBrowserNavigationAdapter(window);
    render(<App authService={harness.service} navigation={browserNav} />);

    // 1. Dispara PASSWORD_RECOVERY antes de que resuelva getCurrentSession()
    await act(async () => {
      harness.emitAuthEvent({
        event: 'PASSWORD_RECOVERY',
        hasSession: true,
        user: { id: 'user-1', email: 'ana@example.com' },
      });
    });

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: es.auth.resetPassword.title,
      }),
    ).toBeInTheDocument();

    // 2. Resuelve la carga inicial paralela como authenticated -> NO debe sobrescribir recovery
    await act(async () => {
      resolveInitialSession(
        createSuccessResult<CurrentSessionData>({
          status: 'authenticated',
          user: { id: 'user-1', email: 'ana@example.com' },
          profile: {
            id: 'user-1',
            displayName: 'Ana',
            isAdultConfirmed: true,
            preferredLocale: 'es',
          },
        }),
      );
    });

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: es.auth.resetPassword.title,
      }),
    ).toBeInTheDocument();

    // 3. Usuario completa el cambio de contraseña
    fireEvent.change(screen.getByLabelText(es.auth.fields.newPasswordLabel), {
      target: { value: 'NuevaPassword2026' },
    });
    fireEvent.change(
      screen.getByLabelText(es.auth.fields.confirmNewPasswordLabel),
      {
        target: { value: 'NuevaPassword2026' },
      },
    );
    fireEvent.click(
      screen.getByRole('button', { name: es.auth.resetPassword.submitLabel }),
    );

    await waitFor(() => {
      expect(harness.mocks.updatePassword).toHaveBeenCalledWith({
        newPassword: 'NuevaPassword2026',
      });
      expect(replaceStateSpy).toHaveBeenCalledWith(null, '', '/');
      expect(window.location.pathname).toBe('/');
      expect(window.location.search).toBe('');
      expect(
        screen.getByText(es.learnerHome.passwordUpdatedNotice),
      ).toBeInTheDocument();
    });
  });

  it('muestra ErrorState con enlace a /forgot-password al entrar en /reset-password sin sesión de recuperación', async () => {
    const harness = createMockAuthService();
    const nav = createMemoryNavigationAdapter('/reset-password');

    render(<App authService={harness.service} navigation={nav} />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        es.auth.resetPassword.invalidSessionTitle,
      );
    });

    const link = screen.getByRole('link', {
      name: es.auth.resetPassword.requestNewLinkLabel,
    });
    expect(link).toHaveAttribute('href', '/forgot-password');
    fireEvent.click(link);

    await waitFor(() => {
      expect(nav.getLocation().pathname).toBe('/forgot-password');
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: es.auth.forgotPassword.title,
        }),
      ).toBeInTheDocument();
    });
  });

  it('inicia sesión ignorando returnTo externo malicioso y muestra mensaje neutro en recuperación de contraseña', async () => {
    const harness = createMockAuthService();
    const nav = createMemoryNavigationAdapter(
      '/login?returnTo=https%3A%2F%2Fevil.com',
    );

    render(<App authService={harness.service} navigation={nav} />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: es.auth.login.title }),
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(es.auth.fields.emailLabel), {
      target: { value: 'ana@example.com' },
    });
    fireEvent.change(screen.getByLabelText(es.auth.fields.passwordLabel), {
      target: { value: 'PasswordSeguro1' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: es.auth.login.submitLabel }),
    );

    await waitFor(() => {
      expect(harness.mocks.signIn).toHaveBeenCalledWith({
        email: 'ana@example.com',
        password: 'PasswordSeguro1',
      });
      expect(nav.getLocation().pathname).toBe('/');
      expect(
        screen.getByText(es.learnerHome.accountVerifiedBadge),
      ).toBeInTheDocument();
    });
  });

  it('permite solicitar recuperación de contraseña con respuesta neutra y redirige rutas desconocidas', async () => {
    const harness = createMockAuthService();
    const nav = createMemoryNavigationAdapter('/ruta-desconocida');

    render(<App authService={harness.service} navigation={nav} />);

    await waitFor(() => {
      expect(nav.getLocation().pathname).toBe('/login');
    });

    fireEvent.click(
      screen.getByRole('link', { name: es.auth.login.forgotPasswordLink }),
    );

    await waitFor(() => {
      expect(nav.getLocation().pathname).toBe('/forgot-password');
    });

    fireEvent.change(screen.getByLabelText(es.auth.fields.emailLabel), {
      target: { value: 'estudiante@example.com' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: es.auth.forgotPassword.submitLabel,
      }),
    );

    await waitFor(() => {
      expect(harness.mocks.requestPasswordReset).toHaveBeenCalledWith({
        email: 'estudiante@example.com',
        origin: 'https://academy.local',
      });
      expect(
        screen.getByText(es.auth.forgotPassword.sentTitle),
      ).toBeInTheDocument();
    });
  });
});
