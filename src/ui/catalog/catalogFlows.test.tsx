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
import type {
  CatalogLessonSummary,
  CatalogUnitDetail,
  CatalogUnitSummary,
  DashboardSnapshot,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type {
  SpeechAudioService,
  SpeechPlaybackCallbacks,
} from '../../services/speechAudioService';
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

const SAMPLE_LESSON: CatalogLessonSummary = {
  id: 'A1-U01-L01',
  unitId: 'A1-U01',
  sortOrder: 1,
  versionId: 'lv-1',
  versionNumber: 1,
  titleEn: 'Greetings & Basic Introductions',
  titleEs: 'Saludos y presentaciones básicas',
  summaryEs: 'Aprende a saludar y presentarte en situaciones cotidianas.',
  estimatedMinutes: 15,
  status: 'not_started',
  practicedExercisesCount: 0,
  prerequisiteLessonIds: [],
  isLocked: false,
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
  recommendedLesson: SAMPLE_LESSON,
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

const SAMPLE_UNIT_DETAIL: CatalogUnitDetail = {
  id: 'A1-U01',
  levelId: 'A1',
  sortOrder: 1,
  titleEn: 'Introductions',
  titleEs: 'Presentaciones y saludos',
  summaryEs: 'Saludos básicos y presentaciones.',
  publishedLessonsCount: 1,
  completedLessonsCount: 0,
  level: {
    id: 'A1',
    sortOrder: 1,
    titleEn: 'A1 — Beginner',
    titleEs: 'A1 — Principiante',
  },
  learningOutcomes: [
    {
      id: 'lo-1',
      statement_en: 'Greet people politely.',
      statement_es: 'Saludar de forma cordial.',
    },
    {
      id: 'lo-2',
      statement_en: 'Introduce yourself.',
      statement_es: 'Presentarte con tu nombre.',
    },
    {
      id: 'lo-3',
      statement_en: 'Ask basic questions.',
      statement_es: 'Hacer preguntas básicas de cortesía.',
    },
    {
      id: 'lo-4',
      statement_en: 'Say goodbye.',
      statement_es: 'Despedirte de forma natural.',
    },
  ],
  vocabularyBank: [
    {
      vocab_id: 'v-1',
      lemma: 'hello',
      part_of_speech: 'interjection',
      meaning_es: 'hola',
      example_en: 'Hello, nice to meet you.',
      example_translation_es: 'Hola, mucho gusto.',
      level: 'A1',
      unit_id: 'A1-U01',
      introduced_at: 'A1-U01-L01',
      topic_tags: ['greetings'],
      register: 'neutral',
      us_form: 'hello',
      uk_form: null,
      pronunciation_hint: 'he-LOU',
      audio_asset_id: null,
      review_priority: 'high',
    },
  ],
  lessons: [SAMPLE_LESSON],
};

function createAuthenticatedAuthService(): AuthService {
  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () =>
      createSuccessResult({
        status: 'authenticated' as const,
        user: { id: 'u-1', email: 'ana@example.com' },
        profile: {
          id: 'u-1',
          displayName: 'Ana',
          isAdultConfirmed: true,
          preferredLocale: 'es' as const,
        },
      }),
    ),
    loadOwnProfile: vi.fn(async () =>
      createSuccessResult({
        id: 'u-1',
        displayName: 'Ana',
        isAdultConfirmed: true,
        preferredLocale: 'es' as const,
      }),
    ),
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

function createUnauthenticatedAuthService(): AuthService {
  return {
    ...createAuthenticatedAuthService(),
    getCurrentSession: vi.fn(async () =>
      createSuccessResult({
        status: 'unauthenticated' as const,
        user: null,
        profile: null,
      }),
    ),
  };
}

function createMockCatalogService(
  overrides: Partial<CatalogService> = {},
): CatalogService {
  return {
    getDashboardSnapshot: vi.fn(async () =>
      createSuccessResult(SAMPLE_DASHBOARD),
    ),
    getUnitDetail: vi.fn(async () => createSuccessResult(SAMPLE_UNIT_DETAIL)),
    getLessonSummary: vi.fn(async () => createSuccessResult(SAMPLE_LESSON)),
    ...overrides,
  };
}

describe('Flujos de Dashboard y Catálogo A1-U01 (T-06)', () => {
  it('renderiza el Dashboard priorizando Continuar aprendiendo y navegando a Unidad y Lección', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const catalogService = createMockCatalogService();

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /continuar aprendiendo/i }),
      ).toBeTruthy();
    });

    expect(
      screen.getByText(/contenido publicado completado: 0 de 1 lección/i),
    ).toBeTruthy();
    expect(screen.queryByText(/dominio cefr/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /ver unidad a1-u01/i }));

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/units/A1-U01');
      expect(
        screen.getByRole('heading', { name: /objetivos comunicativos/i }),
      ).toBeTruthy();
    });

    expect(screen.getByText(/saludar de forma cordial/i)).toBeTruthy();
    expect(screen.getByText(/despedirte de forma natural/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /abrir lección/i }));

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/lessons/A1-U01-L01');
    });
    expect(catalogService.getUnitDetail).toHaveBeenCalledWith('A1-U01', 'u-1');
  });

  it('muestra estado de error con Reintentar funcional y estado NOT_FOUND en unidad inexistente', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const getDashboardSnapshot = vi
      .fn<CatalogService['getDashboardSnapshot']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(createSuccessResult(SAMPLE_DASHBOARD));

    const catalogService = createMockCatalogService({
      getDashboardSnapshot,
      getUnitDetail: vi.fn(async () => createErrorResult('NOT_FOUND', false)),
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /no pudimos cargar el contenido/i }),
      ).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /continuar aprendiendo/i }),
      ).toBeTruthy();
    });

    navigation.push('/units/NO-EXISTE');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /contenido no encontrado/i }),
      ).toBeTruthy();
    });
  });

  it('muestra A1-U01-L01 como Completada en Dashboard y Unidad manteniendo acceso con Repasar lección', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const completedLesson: CatalogLessonSummary = {
      ...SAMPLE_LESSON,
      status: 'completed',
      practicedExercisesCount: 6,
    };
    const completedDashboard: DashboardSnapshot = {
      ...SAMPLE_DASHBOARD,
      currentUnit: {
        ...SAMPLE_DASHBOARD.currentUnit!,
        completedLessonsCount: 1,
      },
      recommendedLesson: completedLesson,
      completedLessonsCount: 1,
      units: [
        {
          ...SAMPLE_DASHBOARD.units[0]!,
          completedLessonsCount: 1,
        },
      ],
    };
    const completedUnitDetail: CatalogUnitDetail = {
      ...SAMPLE_UNIT_DETAIL,
      completedLessonsCount: 1,
      lessons: [completedLesson],
    };

    const catalogService = createMockCatalogService({
      getDashboardSnapshot: vi.fn(async () =>
        createSuccessResult(completedDashboard),
      ),
      getUnitDetail: vi.fn(async () =>
        createSuccessResult(completedUnitDetail),
      ),
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/contenido publicado completado: 1 de 1 lección/i),
      ).toBeTruthy();
    });

    expect(screen.getByText('Completada')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /repasar lección/i }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /ver unidad a1-u01/i }));

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/units/A1-U01');
      expect(screen.getByText('Completada')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /repasar lección/i }));

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/lessons/A1-U01-L01');
    });
  });

  it('redirige a /login?returnTo=%2Funits%2FA1-U01 si un usuario no autenticado entra a /units/A1-U01', async () => {
    const navigation = createMemoryNavigationAdapter('/units/A1-U01');

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createUnauthenticatedAuthService()}
        catalogService={createMockCatalogService()}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/login');
      expect(navigation.getLocation().search).toBe(
        '?returnTo=%2Funits%2FA1-U01',
      );
    });
  });

  it('muestra tarjeta de lección bloqueada con prerrequisito explícito y botón deshabilitado en UnitDetailView', async () => {
    const navigation = createMemoryNavigationAdapter('/units/A1-U01');
    const lockedLesson: CatalogLessonSummary = {
      id: 'A1-U01-L02',
      unitId: 'A1-U01',
      sortOrder: 2,
      versionId: 'lv-2',
      versionNumber: 1,
      titleEn: 'I am / She is & Professions',
      titleEs: 'El verbo be y profesiones',
      summaryEs: 'Describe ocupaciones con a/an y forma negativa.',
      estimatedMinutes: 15,
      status: 'not_started',
      practicedExercisesCount: 0,
      prerequisiteLessonIds: ['A1-U01-L01'],
      isLocked: true,
    };

    const unitWithLockedLesson: CatalogUnitDetail = {
      ...SAMPLE_UNIT_DETAIL,
      publishedLessonsCount: 2,
      lessons: [SAMPLE_LESSON, lockedLesson],
    };

    const catalogService = createMockCatalogService({
      getUnitDetail: vi.fn(async () =>
        createSuccessResult(unitWithLockedLesson),
      ),
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('El verbo be y profesiones'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Completa primero A1-U01-L01 para desbloquear esta lección.',
      ),
    ).toBeInTheDocument();

    const lockedButton = screen.getByRole('button', { name: 'Bloqueada' });
    expect(lockedButton).toBeDisabled();
    fireEvent.click(lockedButton);
    expect(navigation.getLocation().pathname).toBe('/units/A1-U01');
  });

  it('permite cambiar entre niveles A1, A2 y B1 en el Dashboard actualizando Continuar aprendiendo, progreso y unidades (T-19)', async () => {
    const a2Lesson: CatalogLessonSummary = {
      ...SAMPLE_LESSON,
      id: 'A2-U01-L01',
      unitId: 'A2-U01',
      titleEn: 'Weekend Routines in the Past',
      titleEs: 'Rutinas de fin de semana en pasado',
      summaryEs: 'Habla de actividades pasadas con verbos regulares.',
      status: 'in_progress',
      practicedExercisesCount: 2,
    };
    const b1Lesson: CatalogLessonSummary = {
      ...SAMPLE_LESSON,
      id: 'B1-U01-L01',
      unitId: 'B1-U01',
      titleEn: 'Sharing Work Experience',
      titleEs: 'Compartir experiencia laboral',
      summaryEs: 'Contrasta presente perfecto y pasado simple.',
      status: 'not_started',
      practicedExercisesCount: 0,
    };

    const a1Unit = {
      id: 'A1-U01',
      levelId: 'A1' as const,
      sortOrder: 1,
      titleEn: 'Introductions',
      titleEs: 'Presentaciones y saludos',
      summaryEs: 'Saludos básicos y presentaciones.',
      publishedLessonsCount: 5,
      completedLessonsCount: 2,
    };
    const a2Unit = {
      id: 'A2-U01',
      levelId: 'A2' as const,
      sortOrder: 1,
      titleEn: 'Daily Routines & Past Events',
      titleEs: 'Rutinas y eventos pasados',
      summaryEs: 'Describe rutinas y experiencias recientes.',
      publishedLessonsCount: 5,
      completedLessonsCount: 1,
    };
    const b1Unit = {
      id: 'B1-U01',
      levelId: 'B1' as const,
      sortOrder: 1,
      titleEn: 'Workplace Decisions',
      titleEs: 'Decisiones en el trabajo',
      summaryEs: 'Argumenta propuestas y acuerdos laborales.',
      publishedLessonsCount: 5,
      completedLessonsCount: 0,
    };

    const multiLevelDashboard: DashboardSnapshot = {
      currentLevel: {
        id: 'A1',
        sortOrder: 1,
        titleEn: 'A1 — Beginner',
        titleEs: 'A1 — Principiante',
      },
      currentUnit: a1Unit,
      recommendedLesson: SAMPLE_LESSON,
      completedLessonsCount: 3,
      publishedLessonsCount: 15,
      dueReviewCount: 2,
      units: [a1Unit, a2Unit, b1Unit],
      levels: [
        {
          level: {
            id: 'A1',
            sortOrder: 1,
            titleEn: 'A1 — Beginner',
            titleEs: 'A1 — Principiante',
          },
          units: [a1Unit],
          publishedLessonsCount: 5,
          completedLessonsCount: 2,
          recommendedUnit: a1Unit,
          recommendedLesson: SAMPLE_LESSON,
        },
        {
          level: {
            id: 'A2',
            sortOrder: 2,
            titleEn: 'A2 — Elementary',
            titleEs: 'A2 — Elemental',
          },
          units: [a2Unit],
          publishedLessonsCount: 5,
          completedLessonsCount: 1,
          recommendedUnit: a2Unit,
          recommendedLesson: a2Lesson,
        },
        {
          level: {
            id: 'B1',
            sortOrder: 3,
            titleEn: 'B1 — Intermediate',
            titleEs: 'B1 — Intermedio',
          },
          units: [b1Unit],
          publishedLessonsCount: 5,
          completedLessonsCount: 0,
          recommendedUnit: b1Unit,
          recommendedLesson: b1Lesson,
        },
      ],
      recentAssessments: [],
    };

    const navigation = createMemoryNavigationAdapter('/');
    const catalogService = createMockCatalogService({
      getDashboardSnapshot: vi.fn(async () =>
        createSuccessResult(multiLevelDashboard),
      ),
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    const a1Btn = await screen.findByRole('button', {
      name: /A1 — Principiante/i,
    });
    const a2Btn = screen.getByRole('button', { name: /A2 — Elemental/i });
    const b1Btn = screen.getByRole('button', { name: /B1 — Intermedio/i });

    expect(a1Btn).toHaveAttribute('aria-pressed', 'true');
    expect(a2Btn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('A1-U01-L01')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /ver unidad a1-u01/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/contenido publicado completado: 2 de 5 lecciones/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/total global publicado: 3 de 15 lecciones/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/dominio cefr/i)).toBeNull();

    // Estado vacío de resultados recientes de evaluaciones
    expect(
      screen.getByRole('heading', {
        name: /resultados recientes de evaluaciones/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/aún no tienes evaluaciones de unidad enviadas/i),
    ).toBeInTheDocument();

    // Cambio a A2
    fireEvent.click(a2Btn);

    expect(a2Btn).toHaveAttribute('aria-pressed', 'true');
    expect(a1Btn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('A2-U01-L01')).toBeInTheDocument();
    expect(
      screen.getByText('Rutinas de fin de semana en pasado'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /ver unidad a2-u01/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/contenido publicado completado: 1 de 5 lecciones/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Rutinas y eventos pasados')).toBeInTheDocument();
    expect(screen.queryByText('Presentaciones y saludos')).toBeNull();

    // Cambio a B1
    fireEvent.click(b1Btn);

    expect(b1Btn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('B1-U01-L01')).toBeInTheDocument();
    expect(
      screen.getByText('Compartir experiencia laboral'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /ver unidad b1-u01/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/contenido publicado completado: 0 de 5 lecciones/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Decisiones en el trabajo')).toBeInTheDocument();
  });

  it('muestra resultados recientes de evaluaciones (superadas y en progreso) y navega a /units/A2-U01/assessment con AppShell dinámico (T-19)', async () => {
    const dashboardWithAssessments: DashboardSnapshot = {
      ...SAMPLE_DASHBOARD,
      recentAssessments: [
        {
          attemptId: 'att-a2-1',
          assessmentId: 'A2-U01-ASSESS',
          unitId: 'A2-U01',
          unitTitleEs: 'Rutinas y eventos pasados',
          levelId: 'A2',
          attemptNumber: 1,
          earnedPoints: 6,
          maxPoints: 10,
          scorePercent: 60,
          passThresholdPercent: 80,
          passed: false,
          submittedAt: '2026-12-28T11:30:00Z',
        },
        {
          attemptId: 'att-a1-2',
          assessmentId: 'A1-U01-ASSESS',
          unitId: 'A1-U01',
          unitTitleEs: 'Presentaciones y saludos',
          levelId: 'A1',
          attemptNumber: 2,
          earnedPoints: 9,
          maxPoints: 10,
          scorePercent: 90,
          passThresholdPercent: 80,
          passed: true,
          submittedAt: '2026-12-27T09:15:00Z',
        },
      ],
    };

    const navigation = createMemoryNavigationAdapter('/');
    const catalogService = createMockCatalogService({
      getDashboardSnapshot: vi.fn(async () =>
        createSuccessResult(dashboardWithAssessments),
      ),
      getUnitDetail: vi.fn(async (unitId: string) =>
        createSuccessResult<CatalogUnitDetail>({
          ...SAMPLE_UNIT_DETAIL,
          id: unitId,
          levelId: unitId.startsWith('B1')
            ? 'B1'
            : unitId.startsWith('A2')
              ? 'A2'
              : 'A1',
        }),
      ),
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByRole('heading', {
        name: /resultados recientes de evaluaciones/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('En progreso')).toBeInTheDocument();
    expect(screen.getByText('Superada')).toBeInTheDocument();
    expect(screen.getByText('6 / 10 (60 %)')).toBeInTheDocument();
    expect(screen.getByText('9 / 10 (90 %)')).toBeInTheDocument();
    expect(screen.getByText('Intento #1')).toBeInTheDocument();
    expect(screen.getByText('Intento #2')).toBeInTheDocument();

    // En `/` el botón de unidad en AppShell mantiene acceso rápido a Unidad A1-U01 sin estado activo
    const mainNav = screen.getByRole('navigation', {
      name: /navegación principal/i,
    });
    const defaultUnitNav = within(mainNav).getByRole('button', {
      name: /^unidad a1-u01$/i,
    });
    expect(defaultUnitNav).not.toHaveAttribute('aria-current', 'page');

    // Navegar a la evaluación de A2-U01 desde la tarjeta de resultados recientes
    fireEvent.click(
      screen.getByRole('button', { name: /ver evaluación a2-u01/i }),
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/units/A2-U01/assessment');
    });

    // AppShell actualiza dinámicamente la pestaña de unidad a Unidad A2-U01 en estado activo
    const a2UnitNav = within(mainNav).getByRole('button', {
      name: /^unidad a2-u01$/i,
    });
    expect(a2UnitNav).toHaveAttribute('aria-current', 'page');

    // Al navegar a /units/B1-U01 refleja Unidad B1-U01 en estado activo
    navigation.push('/units/B1-U01');

    await waitFor(() => {
      const b1UnitNav = within(mainNav).getByRole('button', {
        name: /^unidad b1-u01$/i,
      });
      expect(b1UnitNav).toHaveAttribute('aria-current', 'page');
    });
  });

  it('muestra candado accesible en LevelSelectorBar, tarjeta Nivel bloqueado con examen de salto en Dashboard y banner de nivel bloqueado en UnitDetailView (T-27)', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const a1Unit = {
      id: 'A1-U01',
      levelId: 'A1' as const,
      sortOrder: 1,
      titleEn: 'Introductions',
      titleEs: 'Presentaciones y saludos',
      summaryEs: 'Saludos básicos.',
      publishedLessonsCount: 5,
      completedLessonsCount: 0,
    };
    const a2Unit = {
      id: 'A2-U01',
      levelId: 'A2' as const,
      sortOrder: 1,
      titleEn: 'Past Experiences',
      titleEs: 'Experiencias pasadas',
      summaryEs: 'Relata experiencias en pasado.',
      publishedLessonsCount: 5,
      completedLessonsCount: 0,
    };
    const b1Unit = {
      id: 'B1-U01',
      levelId: 'B1' as const,
      sortOrder: 1,
      titleEn: 'Life Experiences',
      titleEs: 'Experiencias de vida',
      summaryEs: 'Presente perfecto y logros.',
      publishedLessonsCount: 5,
      completedLessonsCount: 0,
    };
    const lockedA2Lesson: CatalogLessonSummary = {
      ...SAMPLE_LESSON,
      id: 'A2-U01-L01',
      unitId: 'A2-U01',
      titleEs: 'Primer viaje en pasado',
      prerequisiteLessonIds: [],
      isLocked: true,
    };
    const a2LockedDetail: CatalogUnitDetail = {
      ...SAMPLE_UNIT_DETAIL,
      id: 'A2-U01',
      levelId: 'A2',
      titleEs: 'Experiencias pasadas',
      level: {
        id: 'A2',
        sortOrder: 2,
        titleEn: 'A2 — Elementary',
        titleEs: 'A2 — Elemental',
      },
      publishedLessonsCount: 1,
      completedLessonsCount: 0,
      lessons: [lockedA2Lesson],
      isLevelLocked: true,
      unlockPrerequisiteLevelId: 'A1',
      unlockAssessmentUnitId: 'A1-U01',
      canTakePlacementExam: true,
    };

    const lockedDashboard: DashboardSnapshot = {
      currentLevel: SAMPLE_UNIT_DETAIL.level,
      currentUnit: a1Unit,
      recommendedLesson: SAMPLE_LESSON,
      completedLessonsCount: 0,
      publishedLessonsCount: 15,
      dueReviewCount: 0,
      units: [a1Unit, a2Unit, b1Unit],
      levels: [
        {
          level: SAMPLE_UNIT_DETAIL.level,
          units: [a1Unit],
          publishedLessonsCount: 5,
          completedLessonsCount: 0,
          recommendedUnit: a1Unit,
          recommendedLesson: SAMPLE_LESSON,
          isLocked: false,
          unlockPrerequisiteLevelId: null,
          unlockAssessmentUnitId: null,
          canTakePlacementExam: false,
        },
        {
          level: a2LockedDetail.level,
          units: [a2Unit],
          publishedLessonsCount: 5,
          completedLessonsCount: 0,
          recommendedUnit: a2Unit,
          recommendedLesson: lockedA2Lesson,
          isLocked: true,
          unlockPrerequisiteLevelId: 'A1',
          unlockAssessmentUnitId: 'A1-U01',
          canTakePlacementExam: true,
        },
        {
          level: {
            id: 'B1',
            sortOrder: 3,
            titleEn: 'B1 — Intermediate',
            titleEs: 'B1 — Intermedio',
          },
          units: [b1Unit],
          publishedLessonsCount: 5,
          completedLessonsCount: 0,
          recommendedUnit: b1Unit,
          recommendedLesson: null,
          isLocked: true,
          unlockPrerequisiteLevelId: 'A2',
          unlockAssessmentUnitId: 'A2-U01',
          canTakePlacementExam: false,
        },
      ],
    };

    const catalogService = createMockCatalogService({
      getDashboardSnapshot: vi.fn(async () =>
        createSuccessResult(lockedDashboard),
      ),
      getUnitDetail: vi.fn(async () => createSuccessResult(a2LockedDetail)),
    });

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={catalogService}
        navigation={navigation}
      />,
    );

    const a2Tab = await screen.findByRole('button', {
      name: /A2 — Elemental.*nivel bloqueado/i,
    });
    const b1Tab = screen.getByRole('button', {
      name: /B1 — Intermedio.*nivel bloqueado/i,
    });

    // Seleccionar B1 (con A2 bloqueado): sin botón de examen directo, ofrece volver a A2
    fireEvent.click(b1Tab);
    expect(
      screen.getByRole('heading', { name: 'Nivel bloqueado' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Hacer examen para desbloquear B1/i }),
    ).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Ir al nivel A2/i }));

    // En A2 (con A1 desbloqueado): muestra CTA de examen de salto hacia /units/A1-U01/assessment?mode=placement
    const placementBtn = screen.getByRole('button', {
      name: /Hacer examen para desbloquear A2/i,
    });
    fireEvent.click(placementBtn);

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/units/A1-U01/assessment');
      expect(navigation.getLocation().search).toBe('?mode=placement');
    });

    // Al abrir /units/A2-U01 muestra banner de nivel bloqueado, aviso específico en L01 y evaluación bloqueada
    navigation.push('/units/A2-U01');
    expect(
      await screen.findByRole('heading', { name: /El nivel A2 está bloqueado/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Desbloquea primero el nivel A2 aprobando la evaluación/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bloqueada' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Evaluación bloqueada' }),
    ).toBeDisabled();
    expect(a2Tab).toBeDefined();
  });

  it('reproduce pronunciación US, UK (cuando existe) y ejemplo en vocabulario clave de UnitDetailView (T-29)', async () => {
    const navigation = createMemoryNavigationAdapter('/units/A1-U01');

    const unitWithUkVocab: CatalogUnitDetail = {
      ...SAMPLE_UNIT_DETAIL,
      vocabularyBank: [
        ...SAMPLE_UNIT_DETAIL.vocabularyBank,
        {
          vocab_id: 'v-2',
          lemma: 'apartment',
          part_of_speech: 'noun',
          meaning_es: 'departamento o piso',
          example_en: 'My apartment is near the park.',
          example_translation_es: 'Mi departamento está cerca del parque.',
          level: 'A1',
          unit_id: 'A1-U01',
          introduced_at: 'A1-U01-L02',
          topic_tags: ['housing'],
          register: 'neutral',
          us_form: 'apartment',
          uk_form: 'flat',
          pronunciation_hint: 'uh-PART-muhnt',
          audio_asset_id: null,
          review_priority: 'high',
        },
      ],
    };

    let activeCallbacks: SpeechPlaybackCallbacks | undefined;
    const speakSegments = vi.fn<SpeechAudioService['speakSegments']>(
      (_segments, _options, callbacks) => {
        const prevCancel = activeCallbacks?.onCancel;
        activeCallbacks = callbacks;
        prevCancel?.();
        return true;
      },
    );
    const speechService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={createMockCatalogService({
          getUnitDetail: vi.fn(async () =>
            createSuccessResult(unitWithUkVocab),
          ),
        })}
        speechAudioService={speechService}
        navigation={navigation}
      />,
    );

    const toggleVocabBtn = await screen.findByRole('button', {
      name: es.catalog.unitDetail.vocabularyToggleShow,
    });
    fireEvent.click(toggleVocabBtn);

    const usBtn = screen.getByRole('button', {
      name: `${es.audio.speakUsAriaPrefix} apartment`,
    });
    const ukBtn = screen.getByRole('button', {
      name: `${es.audio.speakUkAriaPrefix} flat`,
    });
    const exampleBtn = screen.getByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} My apartment is near the park.`,
    });

    // 'hello' tiene uk_form: null -> sin botón UK para hello
    expect(
      screen.queryByRole('button', {
        name: new RegExp(`${es.audio.speakUkAriaPrefix} hello`),
      }),
    ).toBeNull();

    fireEvent.click(usBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      1,
      [{ id: 'speak-en-US-apartment', text: 'apartment', accent: 'en-US' }],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(usBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(ukBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      2,
      [{ id: 'speak-en-GB-flat', text: 'flat', accent: 'en-GB' }],
      { accent: 'en-GB', rate: 1 },
      expect.any(Object),
    );
    expect(usBtn).toHaveAttribute('aria-pressed', 'false');
    expect(ukBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(exampleBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      3,
      [
        {
          id: 'speak-en-US-My apartment is near the park.',
          text: 'My apartment is near the park.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(ukBtn).toHaveAttribute('aria-pressed', 'false');
    expect(exampleBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('reproduce el título en inglés de la unidad, los objetivos comunicativos y títulos de lección en UnitDetailView (T-33)', async () => {
    const navigation = createMemoryNavigationAdapter('/units/A1-U01');
    const speakSegments = vi.fn<SpeechAudioService['speakSegments']>(() => true);
    const speechService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={createMockCatalogService()}
        speechAudioService={speechService}
        navigation={navigation}
      />,
    );

    const unitTitleBtn = await screen.findByRole('button', {
      name: `${es.audio.speakTitleAriaPrefix} Introductions`,
    });
    fireEvent.click(unitTitleBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      1,
      [{ id: 'speak-en-US-Introductions', text: 'Introductions', accent: 'en-US' }],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    const outcomeBtn = screen.getByRole('button', {
      name: `${es.audio.speakOutcomeAriaPrefix} Greet people politely.`,
    });
    fireEvent.click(outcomeBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      2,
      [
        {
          id: 'speak-en-US-Greet people politely.',
          text: 'Greet people politely.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    const lessonTitleBtn = screen.getByRole('button', {
      name: `${es.audio.speakTitleAriaPrefix} Greetings & Basic Introductions`,
    });
    fireEvent.click(lessonTitleBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      3,
      [
        {
          id: 'speak-en-US-Greetings & Basic Introductions',
          text: 'Greetings & Basic Introductions',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
  });

  it('muestra insignia de unidad bloqueada en el Dashboard y banner + navegación en UnitDetailView para A1-U02 (T-36)', async () => {
    const navigation = createMemoryNavigationAdapter('/');

    const lockedUnitSummary: CatalogUnitSummary = {
      id: 'A1-U02',
      levelId: 'A1',
      sortOrder: 2,
      titleEn: 'Personal Information & Numbers',
      titleEs: 'Información personal y números',
      summaryEs: 'Países, nacionalidades, edad y formularios.',
      publishedLessonsCount: 5,
      completedLessonsCount: 0,
      isLocked: true,
      unlockPrerequisiteUnitId: 'A1-U01',
      unlockRequiredAssessmentId: 'A1-U01-ASSESS',
    };

    const baseLevel = SAMPLE_DASHBOARD.currentLevel!;
    const baseUnit = SAMPLE_DASHBOARD.currentUnit!;

    const lockedUnitDetail: CatalogUnitDetail = {
      ...lockedUnitSummary,
      level: baseLevel,
      isLevelLocked: false,
      learningOutcomes: SAMPLE_UNIT_DETAIL.learningOutcomes,
      vocabularyBank: SAMPLE_UNIT_DETAIL.vocabularyBank,
      lessons: [
        {
          ...SAMPLE_LESSON,
          id: 'A1-U02-L01',
          unitId: 'A1-U02',
          titleEn: 'Countries & Nationalities',
          titleEs: 'Países y nacionalidades',
          prerequisiteLessonIds: [],
          isLocked: true,
        },
      ],
    };

    const dashboardWithLockedUnit: DashboardSnapshot = {
      ...SAMPLE_DASHBOARD,
      units: [baseUnit, lockedUnitSummary],
      levels: [
        {
          level: baseLevel,
          units: [baseUnit, lockedUnitSummary],
          publishedLessonsCount: 6,
          completedLessonsCount: 0,
          recommendedUnit: baseUnit,
          recommendedLesson: SAMPLE_LESSON,
          isLocked: false,
        },
      ],
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService()}
        catalogService={createMockCatalogService({
          getDashboardSnapshot: vi.fn(async () =>
            createSuccessResult(dashboardWithLockedUnit),
          ),
          getUnitDetail: vi.fn(async () =>
            createSuccessResult(lockedUnitDetail),
          ),
        })}
        navigation={navigation}
      />,
    );

    // En Dashboard: A1-U02 muestra insignia Unidad bloqueada y aviso de aprobar evaluación de A1-U01
    expect(await screen.findByText('Unidad bloqueada')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Aprueba la evaluación de la unidad A1-U01 \(mínimo 80 %\)/i,
      ),
    ).toBeInTheDocument();

    // Al abrir /units/A1-U02 muestra banner de unidad bloqueada, aviso específico en L01 y evaluación bloqueada
    navigation.push('/units/A1-U02');
    expect(
      await screen.findByRole('heading', {
        name: /La unidad A1-U02 está bloqueada/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Aprueba primero la evaluación de A1-U01 para desbloquear las lecciones de esta unidad\./i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bloqueada' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Evaluación bloqueada' }),
    ).toBeDisabled();
    expect(
      screen.getByText(
        /Desbloquea primero esta unidad aprobando la evaluación de A1-U01/i,
      ),
    ).toBeInTheDocument();

    // Botón directo hacia la evaluación de A1-U01
    fireEvent.click(
      screen.getByRole('button', { name: /Ir a la evaluación de A1-U01/i }),
    );
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/units/A1-U01/assessment');
    });
  });
});
