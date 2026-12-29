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
import type { DashboardSnapshot, CatalogUnitDetail } from '../../domain/catalog';
import type { VocabularyBankSnapshot } from '../../domain/vocabularyBank';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type {
  SpeechAudioService,
  SpeechPlaybackCallbacks,
} from '../../services/speechAudioService';
import type { VocabularyService } from '../../services/vocabularyService';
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
      id: 'A1-U01-LO1',
      statement_en: 'Greet people politely.',
      statement_es: 'Saludar con cortesía.',
    },
  ],
  vocabularyBank: [],
  lessons: [],
};

const SAMPLE_VOCABULARY_SNAPSHOT: VocabularyBankSnapshot = {
  levels: [
    {
      id: 'A1',
      sortOrder: 1,
      titleEn: 'A1 — Beginner',
      titleEs: 'A1 — Principiante',
    },
    {
      id: 'A2',
      sortOrder: 2,
      titleEn: 'A2 — Elementary',
      titleEs: 'A2 — Elemental',
    },
    {
      id: 'B1',
      sortOrder: 3,
      titleEn: 'B1 — Intermediate',
      titleEs: 'B1 — Intermedio',
    },
  ],
  items: [
    {
      vocab_id: 'A1-U01-V01',
      lemma: 'apartment',
      part_of_speech: 'noun',
      meaning_es: 'departamento o piso',
      example_en: 'I live in a quiet apartment.',
      example_translation_es: 'Vivo en un departamento tranquilo.',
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
      unitTitleEs: 'Presentaciones y saludos',
      unitTitleEn: 'Introductions',
      levelTitleEs: 'A1 — Principiante',
      levelSortOrder: 1,
      unitSortOrder: 1,
    },
    {
      vocab_id: 'A2-U01-V01',
      lemma: 'yesterday',
      part_of_speech: 'adverb',
      meaning_es: 'ayer',
      example_en: 'We walked along the river yesterday.',
      example_translation_es: 'Caminamos junto al río ayer.',
      level: 'A2',
      unit_id: 'A2-U01',
      introduced_at: 'A2-U01-L01',
      topic_tags: ['past_time'],
      register: 'neutral',
      us_form: 'yesterday',
      uk_form: null,
      pronunciation_hint: 'YES-ter-dei',
      audio_asset_id: null,
      review_priority: 'medium',
      unitTitleEs: 'Experiencias pasadas',
      unitTitleEn: 'Past Experiences',
      levelTitleEs: 'A2 — Elemental',
      levelSortOrder: 2,
      unitSortOrder: 1,
    },
    {
      vocab_id: 'B1-U01-V01',
      lemma: 'accomplishment',
      part_of_speech: 'noun',
      meaning_es: 'logro o realización',
      example_en: 'Graduating was a meaningful accomplishment.',
      example_translation_es: 'Graduarse fue un logro significativo.',
      level: 'B1',
      unit_id: 'B1-U01',
      introduced_at: 'B1-U01-L03',
      topic_tags: ['life_events'],
      register: 'formal',
      us_form: 'accomplishment',
      uk_form: null,
      pronunciation_hint: 'uh-KOM-plish-muhnt',
      audio_asset_id: null,
      review_priority: 'low',
      unitTitleEs: 'Experiencias de vida',
      unitTitleEn: 'Life Experiences',
      levelTitleEs: 'B1 — Intermedio',
      levelSortOrder: 3,
      unitSortOrder: 1,
    },
  ],
  totalCount: 3,
};

function createAuthService(authenticated: boolean): AuthService {
  const sampleProfile = {
    id: 'u-1',
    displayName: 'Ana',
    isAdultConfirmed: true,
    preferredLocale: 'es' as const,
  };

  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () =>
      authenticated
        ? createSuccessResult({
            status: 'authenticated' as const,
            user: { id: 'u-1', email: 'ana@example.com' },
            profile: sampleProfile,
          })
        : createSuccessResult({
            status: 'unauthenticated' as const,
            user: null,
            profile: null,
          }),
    ),
    loadOwnProfile: vi.fn(async () => createSuccessResult(sampleProfile)),
    confirmAdultMajority: vi.fn(async () => createSuccessResult(sampleProfile)),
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
    getUnitDetail: vi.fn(async () => createSuccessResult(SAMPLE_UNIT_DETAIL)),
    getLessonSummary: vi.fn(async () => createErrorResult('NOT_FOUND', false)),
  };
}

function createVocabularyService(
  overrides?: Partial<VocabularyService>,
): VocabularyService {
  return {
    getPublishedVocabularyBank: vi.fn(async () =>
      createSuccessResult(SAMPLE_VOCABULARY_SNAPSHOT),
    ),
    ...overrides,
  };
}

describe('Flujos de Banco de vocabulario (/vocabulary, T-20)', () => {
  it('redirige a /login?returnTo=%2Fvocabulary cuando no hay sesión activa', async () => {
    const navigation = createMemoryNavigationAdapter('/vocabulary');
    const vocabService = createVocabularyService();

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(false)}
        catalogService={createCatalogService()}
        vocabularyService={vocabService}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/login');
      expect(navigation.getLocation().search).toBe('?returnTo=%2Fvocabulary');
    });

    expect(vocabService.getPublishedVocabularyBank).not.toHaveBeenCalled();
  });

  it('navega desde la barra autenticada a /vocabulary, muestra tarjetas US/UK y permite filtrar y abrir unidad', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const vocabService = createVocabularyService();

    const { container } = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService()}
        vocabularyService={vocabService}
        navigation={navigation}
      />,
    );

    const nav = await screen.findByRole('navigation', {
      name: /navegación principal/i,
    });
    const vocabularyNavButton = within(nav).getByRole('button', {
      name: /^vocabulario$/i,
    });
    fireEvent.click(vocabularyNavButton);

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/vocabulary');
    });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /banco de vocabulario/i,
      }),
    ).toBeInTheDocument();
    expect(vocabularyNavButton).toHaveAttribute('aria-current', 'page');

    // Cero <audio> en el DOM
    expect(container.querySelector('audio')).toBeNull();

    // Contador inicial y contenido de tarjetas US/UK
    expect(screen.getByText('Mostrando 3 de 3 términos')).toBeInTheDocument();
    expect(screen.getByText('apartment')).toHaveAttribute('lang', 'en');
    expect(screen.getByText('flat')).toHaveAttribute('lang', 'en');
    expect(screen.getByText('uh-PART-muhnt')).toBeInTheDocument();
    expect(screen.getByText('departamento o piso')).toBeInTheDocument();
    expect(screen.getByText('Lección A1-U01-L02')).toBeInTheDocument();

    // Búsqueda sin tildes sobre significado en español
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'realizacion' } });
    expect(screen.getByText('Mostrando 1 de 3 términos')).toBeInTheDocument();
    expect(screen.getByText('accomplishment')).toBeInTheDocument();
    expect(screen.queryByText('apartment')).not.toBeInTheDocument();

    // Combinar con filtro de nivel sin coincidencias y limpiar filtros
    const levelGroup = screen.getByRole('group', {
      name: /filtrar por nivel/i,
    });
    const a1Button = within(levelGroup).getByRole('button', { name: 'A1' });
    fireEvent.click(a1Button);
    expect(a1Button).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Mostrando 0 de 3 términos')).toBeInTheDocument();
    expect(
      screen.getByText(/no encontramos términos con esos filtros/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /limpiar filtros/i }));
    expect(screen.getByText('Mostrando 3 de 3 términos')).toBeInTheDocument();
    expect(a1Button).toHaveAttribute('aria-pressed', 'false');

    // Filtrar por prioridad Media
    const priorityGroup = screen.getByRole('group', {
      name: /filtrar por prioridad de repaso/i,
    });
    const mediumButton = within(priorityGroup).getByRole('button', {
      name: 'Media',
    });
    fireEvent.click(mediumButton);
    expect(mediumButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Mostrando 1 de 3 términos')).toBeInTheDocument();
    expect(screen.getByText('yesterday')).toBeInTheDocument();

    // Limpiar a Todas y abrir unidad desde tarjeta A1-U01
    fireEvent.click(
      within(priorityGroup).getByRole('button', { name: 'Todas' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /abrir unidad a1-u01/i }),
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/units/A1-U01');
    });
  });

  it('maneja estados de error con Reintentar y banco vacío publicado', async () => {
    const navigation = createMemoryNavigationAdapter('/vocabulary');
    const getPublishedVocabularyBank = vi
      .fn<VocabularyService['getPublishedVocabularyBank']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(
        createSuccessResult({
          levels: [],
          items: [],
          totalCount: 0,
        }),
      );

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService()}
        vocabularyService={{ getPublishedVocabularyBank }}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText(/no pudimos cargar el banco de vocabulario/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }));

    expect(
      await screen.findByText(/aún no hay vocabulario publicado/i),
    ).toBeInTheDocument();
    expect(getPublishedVocabularyBank).toHaveBeenCalledTimes(2);
  });

  it('reproduce pronunciación US, UK (solo cuando uk_form existe) y ejemplo en /vocabulary (T-29)', async () => {
    const navigation = createMemoryNavigationAdapter('/vocabulary');

    let activeCallbacks: SpeechPlaybackCallbacks | undefined;
    const speakSegments = vi.fn<SpeechAudioService['speakSegments']>(
      (_segments, _options, callbacks) => {
        const prevCancel = activeCallbacks?.onCancel;
        activeCallbacks = callbacks;
        prevCancel?.();
        return true;
      },
    );
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService()}
        vocabularyService={createVocabularyService()}
        speechAudioService={supportedAudioService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('Mostrando 3 de 3 términos'),
    ).toBeInTheDocument();

    const usApartmentBtn = screen.getByRole('button', {
      name: `${es.audio.speakUsAriaPrefix} apartment`,
    });
    const ukFlatBtn = screen.getByRole('button', {
      name: `${es.audio.speakUkAriaPrefix} flat`,
    });
    const exampleApartmentBtn = screen.getByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} I live in a quiet apartment.`,
    });

    // Solo apartment tiene uk_form -> exactamente 1 botón con prefijo UK en toda la vista
    expect(
      screen.getAllByRole('button', {
        name: new RegExp(`^${es.audio.speakUkAriaPrefix}`),
      }),
    ).toHaveLength(1);

    fireEvent.click(usApartmentBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      1,
      [{ id: 'speak-en-US-apartment', text: 'apartment', accent: 'en-US' }],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(usApartmentBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(ukFlatBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      2,
      [{ id: 'speak-en-GB-flat', text: 'flat', accent: 'en-GB' }],
      { accent: 'en-GB', rate: 1 },
      expect.any(Object),
    );
    expect(usApartmentBtn).toHaveAttribute('aria-pressed', 'false');
    expect(ukFlatBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(exampleApartmentBtn);
    expect(speakSegments).toHaveBeenNthCalledWith(
      3,
      [
        {
          id: 'speak-en-US-I live in a quiet apartment.',
          text: 'I live in a quiet apartment.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(ukFlatBtn).toHaveAttribute('aria-pressed', 'false');
    expect(exampleApartmentBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('oculta los botones de pronunciación en /vocabulary cuando speechSynthesis no está soportado (T-29)', async () => {
    const navigation = createMemoryNavigationAdapter('/vocabulary');
    const unsupportedAudioService: SpeechAudioService = {
      isSupported: () => false,
      speakSegments: vi.fn(() => false),
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService()}
        vocabularyService={createVocabularyService()}
        speechAudioService={unsupportedAudioService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('Mostrando 3 de 3 términos'),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: new RegExp(es.audio.speakUsAriaPrefix),
      }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: new RegExp(es.audio.speakUkAriaPrefix),
      }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: new RegExp(es.audio.speakExampleAriaPrefix),
      }),
    ).toBeNull();
  });
});
