import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import {
  createSuccessResult,
  type BackendReadinessSnapshot,
} from '../../domain/appStatus';
import type { CurrentSessionData } from '../../domain/auth';
import { es } from '../../i18n/es';
import type { AdminPublishingService } from '../../services/adminPublishingService';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import { createMemoryNavigationAdapter } from '../router/historyRouter';

const CONFIGURED_READINESS: BackendReadinessSnapshot = {
  status: 'configured',
  isConfigured: true,
  missingVariables: [],
  hasInvalidUrl: false,
};

const UNCONFIGURED_READINESS: BackendReadinessSnapshot = {
  status: 'unconfigured',
  isConfigured: false,
  missingVariables: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
  hasInvalidUrl: false,
};

function createStubAuthService(
  sessionData: CurrentSessionData,
  readiness: BackendReadinessSnapshot = CONFIGURED_READINESS,
): AuthService {
  return {
    getReadiness: () => readiness,
    getCurrentSession: vi.fn(async () => createSuccessResult(sessionData)),
    loadOwnProfile: vi.fn(async () => createSuccessResult(sessionData.profile)),
    confirmAdultMajority: vi.fn(async (userId: string) =>
      createSuccessResult({
        id: userId,
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es' as const,
      }),
    ),
    subscribeAuthChanges: () => () => {},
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
  };
}

function createStubCatalogService(): CatalogService {
  return {
    getDashboardSnapshot: vi.fn(async () =>
      createSuccessResult({
        currentLevel: {
          id: 'A1' as const,
          sortOrder: 1,
          titleEn: 'Beginner A1',
          titleEs: 'Principiante A1',
        },
        currentUnit: null,
        recommendedLesson: null,
        completedLessonsCount: 0,
        publishedLessonsCount: 0,
        dueReviewCount: 0,
        units: [],
      }),
    ),
    getUnitDetail: vi.fn(),
    getLessonSummary: vi.fn(),
  };
}

function createStubAdminPublishingService(): AdminPublishingService {
  return {
    checkIsAdmin: vi.fn(async () => createSuccessResult(false)),
    getAdminWorkspace: vi.fn(),
    createDraftFromPublished: vi.fn(),
    publishLessonVersion: vi.fn(),
  };
}

describe('Vistas legales públicas (/privacy y /terms) y enlaces visibles', () => {
  it('muestra enlaces a Política de privacidad y Términos de uso en el pie de página y en /register', async () => {
    const navigation = createMemoryNavigationAdapter('/register');
    const authService = createStubAuthService({
      status: 'unauthenticated',
      user: null,
      profile: null,
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={createStubCatalogService()}
        adminPublishingService={createStubAdminPublishingService()}
        navigation={navigation}
      />,
    );

    await screen.findByRole('heading', { name: es.auth.register.title });

    const footer = screen.getByRole('contentinfo');
    const footerPrivacy = within(footer).getByRole('link', {
      name: es.legal.privacyLinkLabel,
    });
    const footerTerms = within(footer).getByRole('link', {
      name: es.legal.termsLinkLabel,
    });
    expect(footerPrivacy).toHaveAttribute('href', '/privacy');
    expect(footerTerms).toHaveAttribute('href', '/terms');

    const main = screen.getByRole('main');
    const registerPrivacy = within(main).getByRole('link', {
      name: es.legal.privacyLinkLabel,
    });
    const registerTerms = within(main).getByRole('link', {
      name: es.legal.termsLinkLabel,
    });
    expect(registerPrivacy).toHaveAttribute('href', '/privacy');
    expect(registerTerms).toHaveAttribute('href', '/terms');

    fireEvent.click(registerPrivacy);

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/privacy');
    });
    expect(
      screen.getByRole('heading', { level: 1, name: es.legal.privacy.title }),
    ).toBeInTheDocument();
  });

  it('renderiza /privacy y /terms sin sesión sin redirigir a /login y muestra el aviso de borrador +18', async () => {
    const navigation = createMemoryNavigationAdapter('/privacy');
    const authService = createStubAuthService({
      status: 'unauthenticated',
      user: null,
      profile: null,
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={createStubCatalogService()}
        adminPublishingService={createStubAdminPublishingService()}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: es.legal.privacy.title }),
      ).toBeInTheDocument();
    });

    expect(navigation.getLocation().pathname).toBe('/privacy');
    expect(screen.getByText(es.legal.draftBadge)).toBeInTheDocument();
    expect(screen.getByText(es.legal.draftNotice)).toBeInTheDocument();
    expect(
      screen.getByText(/No pedimos ni almacenamos fecha de nacimiento/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: es.legal.backToLoginLabel }),
    ).toHaveAttribute('href', '/login');

    fireEvent.click(
      screen.getByRole('link', { name: es.legal.switchToTermsLabel }),
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/terms');
    });
    expect(
      screen.getByRole('heading', { level: 1, name: es.legal.terms.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No existen pagos, suscripciones activas/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no constituye una certificación oficial CEFR/i),
    ).toBeInTheDocument();
  });

  it('permite abrir /privacy y /terms con sesión iniciada sin redirigir a / y ofrece volver al panel', async () => {
    const navigation = createMemoryNavigationAdapter('/terms');
    const authService = createStubAuthService({
      status: 'authenticated',
      user: { id: 'user-1', email: 'ana@example.com' },
      profile: {
        id: 'user-1',
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es',
      },
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={createStubCatalogService()}
        adminPublishingService={createStubAdminPublishingService()}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: es.legal.terms.title }),
      ).toBeInTheDocument();
    });

    expect(navigation.getLocation().pathname).toBe('/terms');
    expect(
      screen.getByRole('link', { name: es.legal.backToDashboardLabel }),
    ).toHaveAttribute('href', '/');

    fireEvent.click(
      screen.getByRole('link', { name: es.legal.switchToPrivacyLabel }),
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/privacy');
    });
    expect(
      screen.getByRole('heading', { level: 1, name: es.legal.privacy.title }),
    ).toBeInTheDocument();
  });

  it('mantiene accesibles /privacy y /terms incluso si el backend no está configurado o falta confirmar +18', async () => {
    const unconfiguredNav = createMemoryNavigationAdapter('/privacy');
    const unconfiguredAuth = createStubAuthService(
      { status: 'unauthenticated', user: null, profile: null },
      UNCONFIGURED_READINESS,
    );

    const { unmount } = render(
      <App
        readiness={UNCONFIGURED_READINESS}
        authService={unconfiguredAuth}
        catalogService={createStubCatalogService()}
        adminPublishingService={createStubAdminPublishingService()}
        navigation={unconfiguredNav}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: es.legal.privacy.title }),
    ).toBeInTheDocument();
    expect(unconfiguredNav.getLocation().pathname).toBe('/privacy');
    unmount();

    const pendingAdultNav = createMemoryNavigationAdapter('/terms');
    const pendingAdultAuth = createStubAuthService({
      status: 'authenticated',
      user: { id: 'user-2', email: 'luis@example.com' },
      profile: {
        id: 'user-2',
        displayName: 'Luis',
        isAdultConfirmed: false,
        preferredLocale: 'es',
      },
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={pendingAdultAuth}
        catalogService={createStubCatalogService()}
        adminPublishingService={createStubAdminPublishingService()}
        navigation={pendingAdultNav}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: es.legal.terms.title }),
      ).toBeInTheDocument();
    });
    expect(pendingAdultNav.getLocation().pathname).toBe('/terms');
  });
});
