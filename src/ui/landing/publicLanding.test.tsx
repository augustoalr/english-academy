import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import {
  createSuccessResult,
  type BackendReadinessSnapshot,
} from '../../domain/appStatus';
import type { CurrentSessionData } from '../../domain/auth';
import type { DashboardSnapshot } from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import { ProgressBar } from '../components/ProgressBar';
import { createMemoryNavigationAdapter } from '../router/historyRouter';

afterEach(() => {
  cleanup();
});

const CONFIGURED_READINESS: BackendReadinessSnapshot = {
  status: 'configured',
  isConfigured: true,
  missingVariables: [],
  hasInvalidUrl: false,
};

const SAMPLE_DASHBOARD: DashboardSnapshot = {
  currentLevel: {
    id: 'A1',
    sortOrder: 1,
    titleEn: 'A1 — Beginner',
    titleEs: 'A1 — Principiante',
  },
  currentUnit: {
    id: 'A1-U01',
    levelId: 'A1',
    sortOrder: 1,
    titleEn: 'Introductions',
    titleEs: 'Presentaciones y saludos',
    summaryEs: 'Saludos básicos y presentaciones.',
    publishedLessonsCount: 1,
    completedLessonsCount: 0,
  },
  recommendedLesson: {
    id: 'A1-U01-L01',
    unitId: 'A1-U01',
    sortOrder: 1,
    versionId: 'lv-1',
    versionNumber: 1,
    titleEn: 'Greetings & Basic Introductions',
    titleEs: 'Saludos y presentaciones básicas',
    summaryEs: 'Aprende a saludar y presentarte.',
    estimatedMinutes: 15,
    status: 'not_started',
    practicedExercisesCount: 0,
    prerequisiteLessonIds: [],
    isLocked: false,
  },
  completedLessonsCount: 0,
  publishedLessonsCount: 1,
  dueReviewCount: 0,
  units: [
    {
      id: 'A1-U01',
      levelId: 'A1',
      sortOrder: 1,
      titleEn: 'Introductions',
      titleEs: 'Presentaciones y saludos',
      summaryEs: 'Saludos básicos y presentaciones.',
      publishedLessonsCount: 1,
      completedLessonsCount: 0,
    },
  ],
};

function createStubAuthService(session: CurrentSessionData): AuthService {
  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () => createSuccessResult(session)),
    loadOwnProfile: vi.fn(async () => createSuccessResult(session.profile)),
    confirmAdultMajority: vi.fn(async () =>
      createSuccessResult({
        id: 'u-1',
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es' as const,
      }),
    ),
    subscribeAuthChanges: vi.fn(() => () => {}),
    signUp: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(async () => createSuccessResult(undefined)),
    requestPasswordReset: vi.fn(),
    updatePassword: vi.fn(),
  };
}

function createSpyCatalogService(): CatalogService {
  return {
    getDashboardSnapshot: vi.fn(async () =>
      createSuccessResult(SAMPLE_DASHBOARD),
    ),
    getUnitDetail: vi.fn(),
    getLessonSummary: vi.fn(),
  };
}

describe('Portada pública (PublicLandingView) y ProgressBar accesible (T-13)', () => {
  it('renderiza la portada académica en / sin sesión, sin llamar a catalogService y con navegación a /register, /login, /privacy y /terms', async () => {
    const nav = createMemoryNavigationAdapter('/');
    const catalogService = createSpyCatalogService();
    const authService = createStubAuthService({
      status: 'unauthenticated',
      user: null,
      profile: null,
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={catalogService}
        navigation={nav}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: es.landing.hero.title }),
      ).toBeInTheDocument();
    });

    expect(nav.getLocation().pathname).toBe('/');
    expect(catalogService.getDashboardSnapshot).not.toHaveBeenCalled();

    // Tres pilares académicos y ciclo de 5 pasos
    for (const pillar of es.landing.pillars.items) {
      expect(
        screen.getByRole('heading', { level: 3, name: pillar.title }),
      ).toBeInTheDocument();
    }
    for (const step of es.landing.cycle.steps) {
      expect(screen.getByText(step.stage)).toBeInTheDocument();
    }

    // Transparencia del piloto + ejemplo en inglés con lang="en"
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: es.landing.transparency.title,
      }),
    ).toBeInTheDocument();
    const exampleEl = screen.getByText(es.landing.hero.previewExampleEn);
    expect(exampleEl).toHaveAttribute('lang', 'en');
    expect(exampleEl).toHaveClass('ea-english-example');

    // Enlaces del encabezado público y aria-current al navegar a /login y /register
    const header = screen.getByRole('banner');
    const headerLoginLink = within(header).getByRole('link', {
      name: es.header.loginLink,
    });
    const headerRegisterLink = within(header).getByRole('link', {
      name: es.header.registerLink,
    });
    expect(headerLoginLink).toHaveAttribute('href', '/login');
    expect(headerRegisterLink).toHaveAttribute('href', '/register');

    const main = screen.getByRole('main');
    expect(
      within(main).getByRole('link', { name: es.legal.privacyLinkLabel }),
    ).toHaveAttribute('href', '/privacy');
    expect(
      within(main).getByRole('link', { name: es.legal.termsLinkLabel }),
    ).toHaveAttribute('href', '/terms');

    fireEvent.click(
      within(main).getByRole('link', { name: es.landing.hero.primaryCta }),
    );
    await waitFor(() => {
      expect(nav.getLocation().pathname).toBe('/register');
      expect(
        within(header).getByRole('link', { name: es.header.registerLink }),
      ).toHaveAttribute('aria-current', 'page');
    });
  });

  it('mantiene el Dashboard (con barra <progress> nativa) en / cuando el usuario adulto está autenticado', async () => {
    const nav = createMemoryNavigationAdapter('/');
    const catalogService = createSpyCatalogService();
    const authService = createStubAuthService({
      status: 'authenticated',
      user: { id: 'u-1', email: 'ana@example.com' },
      profile: {
        id: 'u-1',
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es',
      },
    });

    const { container } = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={catalogService}
        navigation={nav}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: `${es.learnerHome.greetingPrefix} Ana`,
        }),
      ).toBeInTheDocument();
      expect(container.querySelector('progress')).not.toBeNull();
    });

    expect(
      screen.queryByRole('heading', { level: 1, name: es.landing.hero.title }),
    ).not.toBeInTheDocument();
    expect(catalogService.getDashboardSnapshot).toHaveBeenCalledWith('u-1');

    const progressEl = container.querySelector('progress');
    expect(progressEl).not.toBeNull();
    expect(progressEl).not.toHaveAttribute('style');
  });

  it('ProgressBar usa <progress> nativo sin atributo style y muestra etiqueta y texto honesto', () => {
    const { container } = render(
      <ProgressBar
        id="test-progress"
        label="Avance de la lección"
        valueText="Sección 3 de 9"
        value={3}
        max={9}
        variant="success"
      />,
    );

    const progressEl = container.querySelector('progress');
    expect(progressEl).not.toBeNull();
    expect(progressEl).toHaveAttribute('value', '3');
    expect(progressEl).toHaveAttribute('max', '9');
    expect(progressEl).toHaveAttribute('aria-valuetext', 'Sección 3 de 9');
    expect(progressEl).toHaveClass('ea-progress', 'ea-progress-success');
    expect(progressEl).not.toHaveAttribute('style');
    expect(screen.getByText('Avance de la lección')).toBeInTheDocument();
    expect(screen.getByText('Sección 3 de 9')).toBeInTheDocument();
  });
});
