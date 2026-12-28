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
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
} from '../../domain/appStatus';
import type { UserProfile } from '../../domain/auth';
import type { DashboardSnapshot } from '../../domain/catalog';
import {
  MAX_DISPLAY_NAME_LENGTH,
  normalizeDisplayNameInput,
} from '../../domain/profile';
import type { AdminPublishingService } from '../../services/adminPublishingService';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type { ProfileService } from '../../services/profileService';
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

const USER_ID = '11111111-1111-4111-8111-111111111111';
const USER_EMAIL = 'ana@example.com';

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
    publishedLessonsCount: 5,
    completedLessonsCount: 1,
  },
  recommendedLesson: {
    id: 'A1-U01-L02',
    unitId: 'A1-U01',
    sortOrder: 2,
    versionId: 'lv-2',
    versionNumber: 1,
    titleEn: 'Countries & Jobs',
    titleEs: 'Países y profesiones',
    summaryEs: 'Habla sobre tu país y ocupación.',
    estimatedMinutes: 15,
    status: 'not_started',
    practicedExercisesCount: 0,
    prerequisiteLessonIds: ['A1-U01-L01'],
    isLocked: false,
  },
  completedLessonsCount: 1,
  publishedLessonsCount: 5,
  dueReviewCount: 0,
  units: [
    {
      id: 'A1-U01',
      levelId: 'A1',
      sortOrder: 1,
      titleEn: 'Introductions',
      titleEs: 'Presentaciones y saludos',
      summaryEs: 'Saludos básicos y presentaciones.',
      publishedLessonsCount: 5,
      completedLessonsCount: 1,
    },
  ],
};

function createAuthService(options: {
  readonly authenticated: boolean;
  readonly initialDisplayName?: string | null;
}): AuthService {
  const profile: UserProfile = {
    id: USER_ID,
    displayName: options.initialDisplayName ?? 'Ana',
    isAdultConfirmed: true,
    preferredLocale: 'es',
  };

  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () =>
      options.authenticated
        ? createSuccessResult({
            status: 'authenticated' as const,
            user: { id: USER_ID, email: USER_EMAIL },
            profile,
          })
        : createSuccessResult({
            status: 'unauthenticated' as const,
            user: null,
            profile: null,
          }),
    ),
    loadOwnProfile: vi.fn(async () => createSuccessResult(profile)),
    confirmAdultMajority: vi.fn(async () => createSuccessResult(profile)),
    subscribeAuthChanges: vi.fn(() => () => {}),
    signUp: vi.fn(async () => createErrorResult('UNEXPECTED_ERROR', false)),
    signIn: vi.fn(async () => createErrorResult('INVALID_CREDENTIALS', false)),
    signOut: vi.fn(async () => createSuccessResult(undefined)),
    requestPasswordReset: vi.fn(async () => createSuccessResult(undefined)),
    updatePassword: vi.fn(async () => createSuccessResult(undefined)),
  };
}

function createCatalogService(): CatalogService {
  return {
    getDashboardSnapshot: vi.fn(async () =>
      createSuccessResult(SAMPLE_DASHBOARD),
    ),
    getUnitDetail: vi.fn(async () => createErrorResult('NOT_FOUND', false)),
    getLessonSummary: vi.fn(async () => createErrorResult('NOT_FOUND', false)),
  };
}

function createAdminPublishingService(): AdminPublishingService {
  return {
    checkIsAdmin: vi.fn(async () => createSuccessResult(false)),
    getAdminWorkspace: vi.fn(async () => createErrorResult('FORBIDDEN', false)),
    createDraftFromPublished: vi.fn(async () =>
      createErrorResult('FORBIDDEN', false),
    ),
    publishLessonVersion: vi.fn(async () =>
      createErrorResult('FORBIDDEN', false),
    ),
  };
}

function createProfileService(
  overrides?: Partial<ProfileService>,
): ProfileService {
  return {
    updateDisplayName: vi.fn(async ({ userId, displayName }) => {
      const normalized = normalizeDisplayNameInput(displayName);
      if (!normalized.ok) {
        return createErrorResult('INVALID_DISPLAY_NAME', false);
      }
      return createSuccessResult<UserProfile>({
        id: userId,
        displayName: normalized.value,
        isAdultConfirmed: true,
        preferredLocale: 'es',
      });
    }),
    ...overrides,
  };
}

describe('Flujos de perfil editable del estudiante (/profile, T-22)', () => {
  it('redirige a /login?returnTo=%2Fprofile cuando no hay sesión activa', async () => {
    const navigation = createMemoryNavigationAdapter('/profile');
    const profileService = createProfileService();

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService({ authenticated: false })}
        catalogService={createCatalogService()}
        adminPublishingService={createAdminPublishingService()}
        profileService={profileService}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/login');
      expect(navigation.getLocation().search).toBe('?returnTo=%2Fprofile');
    });

    expect(profileService.updateDisplayName).not.toHaveBeenCalled();
  });

  it('accede desde la barra autenticada, muestra correo y estado +18 sin fecha de nacimiento y refleja el nuevo nombre en el panel', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const profileService = createProfileService();

    const { container } = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService({
          authenticated: true,
          initialDisplayName: 'Ana',
        })}
        catalogService={createCatalogService()}
        adminPublishingService={createAdminPublishingService()}
        profileService={profileService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /hola, ana/i }),
    ).toBeInTheDocument();

    const nav = screen.getByRole('navigation', {
      name: /navegación principal/i,
    });
    const profileNavButton = within(nav).getByRole('button', {
      name: /^perfil$/i,
    });
    fireEvent.click(profileNavButton);

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/profile');
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: /^mi perfil$/i }),
    ).toBeInTheDocument();
    expect(profileNavButton).toHaveAttribute('aria-current', 'page');

    // Cero llamadas HTTP al montar /profile
    expect(profileService.updateDisplayName).not.toHaveBeenCalled();

    // Datos solo lectura visibles (+18, correo, idioma, enlaces legales) y 0 campos de fecha de nacimiento
    const summaryHeading = screen.getByRole('heading', {
      level: 2,
      name: /resumen de cuenta/i,
    });
    const summarySection = summaryHeading.closest('section');
    expect(summarySection).not.toBeNull();
    const summary = within(summarySection as HTMLElement);
    expect(summary.getByText(USER_EMAIL)).toBeInTheDocument();
    expect(summary.getByText(/confirmado \(\+18\)/i)).toBeInTheDocument();
    expect(summary.getByText(/^español neutro$/i)).toBeInTheDocument();
    expect(
      summary.getByRole('link', { name: /política de privacidad/i }),
    ).toBeInTheDocument();
    expect(
      summary.getByRole('link', { name: /términos de uso/i }),
    ).toBeInTheDocument();
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(
      screen.queryByLabelText(/fecha de nacimiento|birth/i),
    ).not.toBeInTheDocument();

    // Botón Guardar deshabilitado mientras no haya cambios reales
    const saveButton = screen.getByRole('button', {
      name: /guardar cambios/i,
    });
    expect(saveButton).toBeDisabled();

    // Actualizar nombre visible
    const displayNameInput = screen.getByLabelText(/^nombre visible$/i);
    fireEvent.change(displayNameInput, {
      target: { value: '  Ana Sofía Gómez  ' },
    });
    expect(saveButton).toBeEnabled();
    fireEvent.click(saveButton);

    const statusAlert = await screen.findByRole('status');
    expect(statusAlert).toHaveTextContent(/guardamos tu nombre visible/i);
    expect(profileService.updateDisplayName).toHaveBeenCalledWith({
      userId: USER_ID,
      displayName: '  Ana Sofía Gómez  ',
    });
    expect(displayNameInput).toHaveValue('Ana Sofía Gómez');

    // Volver al panel y verificar que el saludo se actualiza al instante
    fireEvent.click(screen.getByRole('button', { name: /volver al panel/i }));
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/');
    });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /hola, ana sofía gómez/i,
      }),
    ).toBeInTheDocument();
  });

  it('permite quitar el nombre visible y restablece el saludo al correo electrónico en el panel', async () => {
    const navigation = createMemoryNavigationAdapter('/profile');
    const profileService = createProfileService();

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService({
          authenticated: true,
          initialDisplayName: 'Carlos',
        })}
        catalogService={createCatalogService()}
        adminPublishingService={createAdminPublishingService()}
        profileService={profileService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /^mi perfil$/i }),
    ).toBeInTheDocument();

    const clearButton = screen.getByRole('button', {
      name: /quitar nombre visible/i,
    });
    expect(clearButton).toBeEnabled();
    fireEvent.click(clearButton);

    const statusBox = await screen.findByRole('status');
    expect(statusBox).toHaveTextContent(/quitamos tu nombre visible/i);
    expect(profileService.updateDisplayName).toHaveBeenCalledWith({
      userId: USER_ID,
      displayName: '',
    });
    expect(screen.getByLabelText(/^nombre visible$/i)).toHaveValue('');
    expect(
      screen.getByText(/sin nombre personalizado/i),
    ).toBeInTheDocument();

    // Volver al panel y confirmar que el saludo vuelve a usar el correo
    fireEvent.click(screen.getByRole('button', { name: /volver al panel/i }));
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/');
    });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: new RegExp(`hola, ${USER_EMAIL}`, 'i'),
      }),
    ).toBeInTheDocument();
  });

  it('también limpia display_name a null al vaciar el campo manualmente y pulsar Guardar cambios', async () => {
    const navigation = createMemoryNavigationAdapter('/profile');
    const profileService = createProfileService();

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService({
          authenticated: true,
          initialDisplayName: 'Lucía',
        })}
        catalogService={createCatalogService()}
        adminPublishingService={createAdminPublishingService()}
        profileService={profileService}
        navigation={navigation}
      />,
    );

    const input = await screen.findByLabelText(/^nombre visible$/i);
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /quitamos tu nombre visible/i,
    );
    expect(profileService.updateDisplayName).toHaveBeenCalledWith({
      userId: USER_ID,
      displayName: '   ',
    });
  });

  it('valida en cliente más de 100 caracteres y caracteres de control sin llamar a profileService', async () => {
    const navigation = createMemoryNavigationAdapter('/profile');
    const profileService = createProfileService();

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService({
          authenticated: true,
          initialDisplayName: 'Ana',
        })}
        catalogService={createCatalogService()}
        adminPublishingService={createAdminPublishingService()}
        profileService={profileService}
        navigation={navigation}
      />,
    );

    const input = await screen.findByLabelText(/^nombre visible$/i);
    const saveButton = screen.getByRole('button', {
      name: /guardar cambios/i,
    });

    // 101 caracteres
    fireEvent.change(input, {
      target: { value: 'a'.repeat(MAX_DISPLAY_NAME_LENGTH + 1) },
    });
    expect(screen.getByText(/101 \/ 100 caracteres/i)).toBeInTheDocument();
    fireEvent.click(saveButton);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /no puede superar los 100 caracteres/i,
    );
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(profileService.updateDisplayName).not.toHaveBeenCalled();

    // Caracteres de control
    fireEvent.change(input, { target: { value: 'Ana\u0007García' } });
    fireEvent.click(saveButton);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /caracteres de control/i,
    );
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(profileService.updateDisplayName).not.toHaveBeenCalled();
  });

  it('muestra error de red en role="alert" con Reintentar, se recupera tras reintentar y maneja UNAUTHENTICATED sin botón de reintento', async () => {
    const navigation = createMemoryNavigationAdapter('/profile');
    const updateDisplayName = vi
      .fn<ProfileService['updateDisplayName']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(
        createSuccessResult<UserProfile>({
          id: USER_ID,
          displayName: 'Elena Morales',
          isAdultConfirmed: true,
          preferredLocale: 'es',
        }),
      )
      .mockResolvedValueOnce(createErrorResult('UNAUTHENTICATED', false));

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService({
          authenticated: true,
          initialDisplayName: 'Ana',
        })}
        catalogService={createCatalogService()}
        adminPublishingService={createAdminPublishingService()}
        profileService={{ updateDisplayName }}
        navigation={navigation}
      />,
    );

    const input = await screen.findByLabelText(/^nombre visible$/i);
    fireEvent.change(input, { target: { value: 'Elena Morales' } });
    fireEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

    const networkAlert = await screen.findByRole('alert');
    expect(networkAlert).toHaveTextContent(
      /no pudimos conectar con el servidor/i,
    );

    // Reintentar y recuperar con éxito
    const retryButton = within(networkAlert).getByRole('button', {
      name: /reintentar/i,
    });
    fireEvent.click(retryButton);

    expect(await screen.findByRole('status')).toHaveTextContent(
      /guardamos tu nombre visible/i,
    );
    expect(updateDisplayName).toHaveBeenCalledTimes(2);

    // Error UNAUTHENTICATED no reintentable
    fireEvent.change(input, { target: { value: 'Elena M.' } });
    fireEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

    const authAlert = await screen.findByRole('alert');
    expect(authAlert).toHaveTextContent(/tu sesión expiró/i);
    expect(
      within(authAlert).queryByRole('button', { name: /reintentar/i }),
    ).not.toBeInTheDocument();
  });
});
