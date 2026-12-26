import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createSuccessResult } from './domain/appStatus';
import type { CurrentSessionData } from './domain/auth';
import { es } from './i18n/es';
import type { AuthService } from './services/authService';
import { createMemoryNavigationAdapter } from './ui/router/historyRouter';

describe('Pantalla base de English Academy', () => {
  it('renderiza landmarks semánticos, textos en español y estado honesto sin configurar (sin formularios mock)', () => {
    render(
      <App
        readiness={{
          status: 'unconfigured',
          isConfigured: false,
          missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
          hasInvalidUrl: false,
        }}
        navigation={createMemoryNavigationAdapter('/')}
      />,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: es.brand.skipToContent }),
    ).toHaveAttribute('href', '#main-content');

    expect(
      screen.getByRole('heading', { level: 1, name: es.hero.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.connection.unconfiguredBadge),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.connection.unconfiguredTitle),
    ).toBeInTheDocument();
    expect(screen.getByText('VITE_SUPABASE_URL')).toBeInTheDocument();
    expect(screen.getByText('VITE_SUPABASE_ANON_KEY')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: es.auth.login.submitLabel }),
    ).not.toBeInTheDocument();
  });

  it('muestra el aviso de URL inválida cuando VITE_SUPABASE_URL tiene formato incorrecto', () => {
    render(
      <App
        readiness={{
          status: 'unconfigured',
          isConfigured: false,
          missingVariables: [],
          hasInvalidUrl: true,
        }}
        navigation={createMemoryNavigationAdapter('/login')}
      />,
    );

    expect(screen.getByText(es.connection.invalidUrlTitle)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: es.auth.login.submitLabel }),
    ).not.toBeInTheDocument();
  });

  it('cuando el entorno está configurado, muestra la portada pública en / sin sesión y protege rutas privadas redirigiendo a /login?returnTo=...', async () => {
    const fakeAuthService: AuthService = {
      getReadiness: () => ({
        status: 'configured',
        isConfigured: true,
        missingVariables: [],
        hasInvalidUrl: false,
      }),
      getCurrentSession: vi.fn(async () =>
        createSuccessResult<CurrentSessionData>({
          status: 'unauthenticated',
          user: null,
          profile: null,
        }),
      ),
      loadOwnProfile: vi.fn(),
      confirmAdultMajority: vi.fn(),
      subscribeAuthChanges: vi.fn(() => () => {}),
      signUp: vi.fn(),
      signIn: vi.fn(),
      signOut: vi.fn(),
      requestPasswordReset: vi.fn(),
      updatePassword: vi.fn(),
    };

    const publicNav = createMemoryNavigationAdapter('/');
    const { unmount } = render(
      <App authService={fakeAuthService} navigation={publicNav} />,
    );

    await waitFor(() => {
      expect(publicNav.getLocation().pathname).toBe('/');
      expect(
        screen.getByRole('heading', { level: 1, name: es.landing.hero.title }),
      ).toBeInTheDocument();
    });
    unmount();

    const privateNav = createMemoryNavigationAdapter('/units/A1-U01');
    render(<App authService={fakeAuthService} navigation={privateNav} />);

    await waitFor(() => {
      expect(privateNav.getLocation().pathname).toBe('/login');
      expect(privateNav.getLocation().search).toBe(
        '?returnTo=%2Funits%2FA1-U01',
      );
      expect(
        screen.getByRole('heading', { level: 1, name: es.auth.login.title }),
      ).toBeInTheDocument();
    });
  });
});
