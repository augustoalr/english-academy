import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import {
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
} from '../../domain/appStatus';
import type { DashboardSnapshot } from '../../domain/catalog';
import type {
  ReviewQueueItem,
  ReviewQueueSnapshot,
  SubmitReviewAttemptResponse,
} from '../../domain/smartReview';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type { SmartReviewService } from '../../services/smartReviewService';
import type { SpeechAudioService } from '../../services/speechAudioService';
import { createMemoryNavigationAdapter } from '../router/historyRouter';
import { ReviewCenterView } from './ReviewCenterView';

const CONFIGURED_READINESS: BackendReadinessSnapshot = {
  status: 'configured',
  isConfigured: true,
  missingVariables: [],
  hasInvalidUrl: false,
};

const USER_ID = '11111111-1111-4111-8111-111111111111';
const EX01_VERSION_ID = '20000000-0000-4000-8000-000000000101';
const EX03_VERSION_ID = '20000000-0000-4000-8000-000000000103';

const DUE_ITEM_1: ReviewQueueItem = {
  reviewItemId: 'REV-A1-U01-L01-01',
  unitId: 'A1-U01',
  lessonId: 'A1-U01-L01',
  targetType: 'functional_phrase',
  targetRef: 'VOC-A1-01-02',
  linkedExerciseId: 'A1-U01-L01-EX01',
  exerciseVersionId: EX01_VERSION_ID,
  titleEs: 'Saludo nocturno: Good evening vs. Good night',
  rationaleEs:
    'Distinción crítica Good evening vs Good night para hispanohablantes.',
  prompt: {
    exercise_id: 'A1-U01-L01-EX01',
    type: 'multiple_choice',
    mvp_slice_compatible: true,
    instruction_es: 'Elige el saludo adecuado al llegar.',
    prompt: 'Llegas a una reunión a las 8:00 p. m.',
    options: [
      { id: 'a', text: 'Good night.' },
      { id: 'b', text: 'Good evening.' },
    ],
    skill_tags: ['reading'],
    grammar_tags: [],
    vocabulary_tags: ['VOC-A1-01-02'],
    difficulty: 'easy',
    points: 1,
    content_version: 1,
  },
  lastResult: 'scheduled',
  consecutiveSuccesses: 0,
  hadRecentError: false,
  intervalDays: 0,
  dueAt: '2026-12-22T10:00:00Z',
  lastReviewedAt: null,
  reviewCount: 0,
  errorCount: 0,
};

const DUE_ITEM_2: ReviewQueueItem = {
  reviewItemId: 'REV-A1-U01-L01-02',
  unitId: 'A1-U01',
  lessonId: 'A1-U01-L01',
  targetType: 'grammar_concept',
  targetRef: 'GRM-A1-02',
  linkedExerciseId: 'A1-U01-L01-EX03',
  exerciseVersionId: EX03_VERSION_ID,
  titleEs: "Sujeto obligatorio con el verbo be (I'm / I am)",
  rationaleEs: "Uso obligatorio del pronombre sujeto 'I' con 'be'.",
  prompt: {
    exercise_id: 'A1-U01-L01-EX03',
    type: 'fill_in_the_blank',
    mvp_slice_compatible: true,
    instruction_es: 'Completa el espacio.',
    prompt: 'Preséntate con tu nombre.',
    stimulus: 'Hello, ___ Sofia.',
    input_hint_es: 'Usa I’m o I am.',
    skill_tags: ['grammar'],
    grammar_tags: ['GRM-A1-02'],
    vocabulary_tags: [],
    difficulty: 'easy',
    points: 1,
    content_version: 1,
  },
  lastResult: 'scheduled',
  consecutiveSuccesses: 0,
  hadRecentError: false,
  intervalDays: 0,
  dueAt: '2026-12-22T10:05:00Z',
  lastReviewedAt: null,
  reviewCount: 0,
  errorCount: 0,
};

const CORRECT_REVIEW_RESPONSE: SubmitReviewAttemptResponse = {
  review_item_id: 'REV-A1-U01-L01-01',
  attempt: {
    attempt_id: '44444444-4444-4444-8444-444444444444',
    exercise_version_id: EX01_VERSION_ID,
    exercise_id: 'A1-U01-L01-EX01',
    content_version: 1,
    is_correct: true,
    outcome: 'correct',
    score: 1,
    max_score: 1,
    normalized_response: 'b',
    feedback_es: '¡Correcto! Good evening se usa al saludar por la noche.',
    explanation_es: 'Good night se reserva para despedirse.',
    example_en: 'Good evening, everyone.',
    review_tags: {
      skill_tags: ['reading'],
      grammar_tags: [],
      vocabulary_tags: ['VOC-A1-01-02'],
    },
    correct_answer_display: 'Good evening.',
  },
  schedule: {
    review_item_id: 'REV-A1-U01-L01-01',
    last_result: 'correct',
    consecutive_successes: 1,
    had_recent_error: false,
    interval_days: 1,
    due_at: '2026-12-23T10:00:00Z',
    last_reviewed_at: '2026-12-22T10:00:00Z',
    last_attempt_id: '44444444-4444-4444-8444-444444444444',
    review_count: 1,
    error_count: 0,
  },
};

const INCORRECT_REVIEW_RESPONSE: SubmitReviewAttemptResponse = {
  review_item_id: 'REV-A1-U01-L01-01',
  attempt: {
    attempt_id: '55555555-5555-4555-8555-555555555555',
    exercise_version_id: EX01_VERSION_ID,
    exercise_id: 'A1-U01-L01-EX01',
    content_version: 1,
    is_correct: false,
    outcome: 'incorrect',
    score: 0,
    max_score: 1,
    normalized_response: 'a',
    feedback_es: 'Good night se usa al despedirse, no al llegar.',
    explanation_es: 'Para saludar por la noche usa Good evening.',
    example_en: 'Good evening, Maria!',
    review_tags: {
      skill_tags: ['reading'],
      grammar_tags: [],
      vocabulary_tags: ['VOC-A1-01-02'],
    },
    correct_answer_display: null,
  },
  schedule: {
    review_item_id: 'REV-A1-U01-L01-01',
    last_result: 'incorrect',
    consecutive_successes: 0,
    had_recent_error: true,
    interval_days: 0,
    due_at: '2026-12-22T10:00:00Z',
    last_reviewed_at: '2026-12-22T10:00:00Z',
    last_attempt_id: '55555555-5555-4555-8555-555555555555',
    review_count: 1,
    error_count: 1,
  },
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
    completedLessonsCount: 1,
  },
  recommendedLesson: {
    id: 'A1-U01-L01',
    unitId: 'A1-U01',
    sortOrder: 1,
    versionId: '10000000-0000-4000-8000-000000000101',
    versionNumber: 1,
    titleEn: 'Greetings & Basic Introductions',
    titleEs: 'Saludos y presentaciones básicas',
    summaryEs: 'Aprende a saludar y presentarte.',
    estimatedMinutes: 15,
    status: 'completed',
    practicedExercisesCount: 6,
    prerequisiteLessonIds: [],
    isLocked: false,
  },
  completedLessonsCount: 1,
  publishedLessonsCount: 1,
  dueReviewCount: 2,
  units: [
    {
      id: 'A1-U01',
      levelId: 'A1',
      sortOrder: 1,
      titleEn: 'Introductions',
      titleEs: 'Presentaciones y saludos',
      summaryEs: 'Saludos básicos y presentaciones.',
      publishedLessonsCount: 1,
      completedLessonsCount: 1,
    },
  ],
};

function createAuthenticatedAuthService(): AuthService {
  const user = { id: USER_ID, email: 'learner@example.com' };
  const profile = {
    id: USER_ID,
    displayName: 'Sofía',
    isAdultConfirmed: true,
    preferredLocale: 'es' as const,
  };
  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () =>
      createSuccessResult({ status: 'authenticated' as const, user, profile }),
    ),
    loadOwnProfile: vi.fn(async () => createSuccessResult(profile)),
    confirmAdultMajority: vi.fn(async () => createSuccessResult(profile)),
    subscribeAuthChanges: vi.fn(() => () => {}),
    signIn: vi.fn(async () => createSuccessResult({ user, profile })),
    signUp: vi.fn(async () =>
      createSuccessResult({ outcome: 'confirmation_required' as const }),
    ),
    signOut: vi.fn(async () => createSuccessResult(undefined)),
    requestPasswordReset: vi.fn(async () => createSuccessResult(undefined)),
    updatePassword: vi.fn(async () => createSuccessResult(undefined)),
  };
}

describe('ReviewCenterView y flujo de Smart Review (T-09)', () => {
  it('renderiza solo 1 ítem activo a la vez, bloquea re-envío tras acierto y avanza al siguiente repaso', async () => {
    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValueOnce(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1, DUE_ITEM_2],
          upcomingItems: [],
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_2],
          upcomingItems: [
            {
              ...DUE_ITEM_1,
              lastResult: 'correct',
              consecutiveSuccesses: 1,
              intervalDays: 1,
              dueAt: '2026-12-23T10:00:00Z',
            },
          ],
        }),
      );

    const submitReviewAttempt = vi
      .fn<SmartReviewService['submitReviewAttempt']>()
      .mockResolvedValue(createSuccessResult(CORRECT_REVIEW_RESPONSE));

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{ getReviewQueue, submitReviewAttempt }}
        onNavigate={vi.fn()}
      />,
    );

    expect(
      await screen.findByText('Saludo nocturno: Good evening vs. Good night'),
    ).toBeInTheDocument();
    // El segundo ítem vencido NO se renderiza simultáneamente
    expect(
      screen.queryByText("Sujeto obligatorio con el verbo be (I'm / I am)"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Good evening.'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );

    // Tras acierto, se bloquea el formulario y se muestra feedback + nuevo intervalo
    expect(
      await screen.findByText('Próximo repaso programado en 1 día'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Comprobar respuesta' }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente repaso' }));
    expect(
      await screen.findByText(
        "Sujeto obligatorio con el verbo be (I'm / I am)",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Saludo nocturno: Good evening vs. Good night'),
    ).toBeInTheDocument();
  });

  it('muestra aviso al fallar y permite reintentar; gestiona REVIEW_ITEM_NOT_DUE con Actualizar cola', async () => {
    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValue(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1],
          upcomingItems: [],
        }),
      );
    const submitReviewAttempt = vi
      .fn<SmartReviewService['submitReviewAttempt']>()
      .mockResolvedValueOnce(createSuccessResult(INCORRECT_REVIEW_RESPONSE))
      .mockResolvedValueOnce(createErrorResult('REVIEW_ITEM_NOT_DUE', false));

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{ getReviewQueue, submitReviewAttempt }}
        onNavigate={vi.fn()}
      />,
    );

    await screen.findByText('Saludo nocturno: Good evening vs. Good night');
    fireEvent.click(screen.getByLabelText('Good night.'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );

    expect(
      await screen.findByText(
        'Este punto seguirá disponible en tu siguiente sesión de repaso. Puedes volver a intentarlo ahora mismo.',
      ),
    ).toBeInTheDocument();

    // Segundo envío devuelve REVIEW_ITEM_NOT_DUE -> alerta accesible + botón Actualizar cola
    fireEvent.click(screen.getByLabelText('Good evening.'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );

    expect(
      await screen.findByText(
        /todavía no vence su próximo intervalo/i,
      ),
    ).toBeInTheDocument();
    const refreshButtons = screen.getAllByRole('button', {
      name: 'Actualizar cola',
    });
    expect(refreshButtons.length).toBeGreaterThanOrEqual(2);
  });

  it('cubre estados loading, error con Reintentar y empty con botón al Panel', async () => {
    const onNavigate = vi.fn();
    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [],
          upcomingItems: [],
        }),
      );

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{
          getReviewQueue,
          submitReviewAttempt: vi.fn(),
        }}
        onNavigate={onNavigate}
      />,
    );

    expect(
      await screen.findByText('No pudimos cargar tu Centro de Repaso'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByText('Aún no tienes ítems programados para repaso'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Volver al panel' }));
    expect(onNavigate).toHaveBeenCalledWith('/');
  });

  it('navega desde el Dashboard (dueReviewCount real) y desde la cabecera al Centro de Repaso (/review)', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const authService = createAuthenticatedAuthService();
    const catalogService: CatalogService = {
      getDashboardSnapshot: vi.fn(async () =>
        createSuccessResult(SAMPLE_DASHBOARD),
      ),
      getUnitDetail: vi.fn(),
      getLessonSummary: vi.fn(),
    };
    const smartReviewService: SmartReviewService = {
      getReviewQueue: vi.fn(async () =>
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1],
          upcomingItems: [],
        }),
      ),
      submitReviewAttempt: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={catalogService}
        smartReviewService={smartReviewService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('Tienes 2 puntos listos para repasar ahora.'),
    ).toBeInTheDocument();
    expect(catalogService.getDashboardSnapshot).toHaveBeenCalledWith(USER_ID);

    // Abrir desde el botón del Dashboard
    fireEvent.click(
      screen.getByRole('button', { name: 'Abrir Centro de Repaso' }),
    );
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/review');
    });
    expect(
      await screen.findByRole('heading', { name: 'Centro de Repaso' }),
    ).toBeInTheDocument();

    // Volver al panel y abrir desde la navegación de cabecera ("Repaso")
    fireEvent.click(screen.getByRole('button', { name: 'Panel' }));
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Repaso' }));
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/review');
    });
  });

  it('renderiza ítems de Smart Review tipo reading_comprehension (con evidencia post-acierto) y matching', async () => {
    const READING_VERSION_ID = '20000000-0000-4000-8000-000000000401';
    const MATCHING_VERSION_ID = '20000000-0000-4000-8000-000000000505';

    const readingReviewItem: ReviewQueueItem = {
      reviewItemId: 'REV-A1-U01-L04-01',
      unitId: 'A1-U01',
      lessonId: 'A1-U01-L04',
      targetType: 'lesson_objective',
      targetRef: 'A1-U01-OUT-04',
      linkedExerciseId: 'A1-U01-L04-EX01',
      exerciseVersionId: READING_VERSION_ID,
      titleEs: 'Comprensión lectora: datos clave de perfil',
      rationaleEs: 'Identificar profesión explícita en un texto breve.',
      prompt: {
        exercise_id: 'A1-U01-L04-EX01',
        type: 'reading_comprehension',
        mvp_slice_compatible: true,
        instruction_es: 'Responde según la lectura del foro de bienvenida.',
        prompt: '¿Cuál es la profesión de Mateo según el Post 1?',
        options: [
          { id: 'a', text: 'He is an engineer.' },
          { id: 'b', text: 'He is an architect.' },
        ],
        skill_tags: ['reading'],
        grammar_tags: ['GRM-A1-02'],
        vocabulary_tags: ['VOC-A1-01'],
        difficulty: 'easy',
        points: 1,
        content_version: 1,
      },
      lastResult: 'scheduled',
      consecutiveSuccesses: 0,
      hadRecentError: false,
      intervalDays: 0,
      dueAt: '2026-12-26T10:00:00Z',
      lastReviewedAt: null,
      reviewCount: 0,
      errorCount: 0,
    };

    const matchingReviewItem: ReviewQueueItem = {
      reviewItemId: 'REV-A1-U01-L05-01',
      unitId: 'A1-U01',
      lessonId: 'A1-U01-L05',
      targetType: 'functional_phrase',
      targetRef: 'FUN-A1-01',
      linkedExerciseId: 'A1-U01-L05-EX05',
      exerciseVersionId: MATCHING_VERSION_ID,
      titleEs: 'Intercambios básicos de presentación',
      rationaleEs: 'Emparejar preguntas cotidianas con respuestas naturales.',
      prompt: {
        exercise_id: 'A1-U01-L05-EX05',
        type: 'matching',
        mvp_slice_compatible: false,
        instruction_es: 'Empareja cada frase con la respuesta más natural.',
        prompt: 'Conecta pregunta con respuesta:',
        left_items: [
          { id: 'L1', text: "What's your name?" },
          { id: 'L2', text: 'Where are you from?' },
        ],
        right_items: [
          { id: 'R1', text: "I'm from Mexico." },
          { id: 'R2', text: 'My name is Sara.' },
        ],
        skill_tags: ['vocabulary'],
        grammar_tags: ['GRM-A1-02'],
        vocabulary_tags: ['VOC-A1-01'],
        difficulty: 'medium',
        points: 2,
        content_version: 1,
      },
      lastResult: 'scheduled',
      consecutiveSuccesses: 0,
      hadRecentError: false,
      intervalDays: 0,
      dueAt: '2026-12-26T10:05:00Z',
      lastReviewedAt: null,
      reviewCount: 0,
      errorCount: 0,
    };

    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValueOnce(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [readingReviewItem, matchingReviewItem],
          upcomingItems: [],
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [matchingReviewItem],
          upcomingItems: [],
        }),
      );

    const submitReviewAttempt = vi
      .fn<SmartReviewService['submitReviewAttempt']>()
      .mockResolvedValueOnce(
        createSuccessResult<SubmitReviewAttemptResponse>({
          review_item_id: 'REV-A1-U01-L04-01',
          attempt: {
            attempt_id: '66666666-6666-4666-8666-666666666661',
            exercise_version_id: READING_VERSION_ID,
            exercise_id: 'A1-U01-L04-EX01',
            content_version: 1,
            is_correct: true,
            outcome: 'correct',
            score: 1,
            max_score: 1,
            normalized_response: 'b',
            feedback_es: '¡Correcto! Mateo es arquitecto.',
            explanation_es: 'El Post 1 indica explícitamente su profesión.',
            example_en: "I'm an architect.",
            review_tags: {
              skill_tags: ['reading'],
              grammar_tags: ['GRM-A1-02'],
              vocabulary_tags: ['VOC-A1-01'],
            },
            correct_answer_display: 'He is an architect.',
            evidence_span_display: "I'm an architect, and I'm a new student here.",
          },
          schedule: {
            review_item_id: 'REV-A1-U01-L04-01',
            last_result: 'correct',
            consecutive_successes: 1,
            had_recent_error: false,
            interval_days: 1,
            due_at: '2026-12-27T10:00:00Z',
            last_reviewed_at: '2026-12-26T10:00:00Z',
            last_attempt_id: '66666666-6666-4666-8666-666666666661',
            review_count: 1,
            error_count: 0,
          },
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult<SubmitReviewAttemptResponse>({
          review_item_id: 'REV-A1-U01-L05-01',
          attempt: {
            attempt_id: '66666666-6666-4666-8666-666666666662',
            exercise_version_id: MATCHING_VERSION_ID,
            exercise_id: 'A1-U01-L05-EX05',
            content_version: 1,
            is_correct: true,
            outcome: 'correct',
            score: 2,
            max_score: 2,
            normalized_response: 'L1=R2;L2=R1',
            feedback_es: '¡Todas las parejas son correctas!',
            explanation_es: 'Respondiste con naturalidad a cada pregunta.',
            example_en: "What's your name? My name is Sara.",
            review_tags: {
              skill_tags: ['vocabulary'],
              grammar_tags: ['GRM-A1-02'],
              vocabulary_tags: ['VOC-A1-01'],
            },
            correct_answer_display: null,
            evidence_span_display: null,
          },
          schedule: {
            review_item_id: 'REV-A1-U01-L05-01',
            last_result: 'correct',
            consecutive_successes: 1,
            had_recent_error: false,
            interval_days: 1,
            due_at: '2026-12-27T10:05:00Z',
            last_reviewed_at: '2026-12-26T10:05:00Z',
            last_attempt_id: '66666666-6666-4666-8666-666666666662',
            review_count: 1,
            error_count: 0,
          },
        }),
      );

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{ getReviewQueue, submitReviewAttempt }}
        onNavigate={vi.fn()}
      />,
    );

    expect(
      await screen.findByText('Comprensión lectora: datos clave de perfil'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('He is an architect.'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );

    expect(
      await screen.findByText('Evidencia en el texto:'),
    ).toBeInTheDocument();
    expect(
      screen.getByText("“I'm an architect, and I'm a new student here.”"),
    ).toBeInTheDocument();
    expect(submitReviewAttempt).toHaveBeenNthCalledWith(
      1,
      'REV-A1-U01-L04-01',
      {
        exerciseVersionId: READING_VERSION_ID,
        exerciseType: 'reading_comprehension',
        response: { selected_option_id: 'b' },
      },
    );

    // Avanzar al ítem de tipo matching
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente repaso' }));
    expect(
      await screen.findByText('Intercambios básicos de presentación'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("What's your name?"), {
      target: { value: 'R2' },
    });
    fireEvent.change(screen.getByLabelText('Where are you from?'), {
      target: { value: 'R1' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );

    expect(
      await screen.findByText('¡Todas las parejas son correctas!'),
    ).toBeInTheDocument();
    expect(submitReviewAttempt).toHaveBeenNthCalledWith(
      2,
      'REV-A1-U01-L05-01',
      {
        exerciseVersionId: MATCHING_VERSION_ID,
        exerciseType: 'matching',
        response: { pairs: { L1: 'R2', L2: 'R1' } },
      },
    );
  });

  it('muestra insignias de nivel/unidad, conteos por nivel y filtra cola multi-nivel preservando orden determinista (T-23)', async () => {
    const a2DueFirst: ReviewQueueItem = {
      ...DUE_ITEM_1,
      reviewItemId: 'REV-A2-U01-L01-01',
      unitId: 'A2-U01',
      levelId: 'A2',
      lessonId: 'A2-U01-L01',
      linkedExerciseId: 'A2-U01-L01-EX01',
      exerciseVersionId: '20000000-0000-4000-8000-000000000201',
      titleEs: 'Pasado simple: verbos regulares',
      rationaleEs: 'Terminaciones -ed en pasado simple.',
      dueAt: '2026-12-28T09:00:00Z',
    };

    const a2DueSecond: ReviewQueueItem = {
      ...DUE_ITEM_2,
      reviewItemId: 'REV-A2-U01-L02-01',
      unitId: 'A2-U01',
      levelId: 'A2',
      lessonId: 'A2-U01-L02',
      linkedExerciseId: 'A2-U01-L02-EX01',
      exerciseVersionId: '20000000-0000-4000-8000-000000000202',
      titleEs: 'Pasado simple: preguntas con did',
      rationaleEs: 'Uso de did + verbo en forma base.',
      dueAt: '2026-12-28T09:30:00Z',
    };

    const a1Upcoming: ReviewQueueItem = {
      ...DUE_ITEM_2,
      reviewItemId: 'REV-A1-U01-L02-01',
      unitId: 'A1-U01',
      levelId: 'A1',
      lessonId: 'A1-U01-L02',
      titleEs: 'Nacionalidades en A1',
      lastResult: 'correct',
      consecutiveSuccesses: 1,
      intervalDays: 3,
      dueAt: '2026-12-31T10:00:00Z',
    };

    const a2Upcoming: ReviewQueueItem = {
      ...DUE_ITEM_2,
      reviewItemId: 'REV-A2-U01-L03-01',
      unitId: 'A2-U01',
      levelId: 'A2',
      lessonId: 'A2-U01-L03',
      titleEs: 'Expresiones de tiempo pasado',
      lastResult: 'correct',
      consecutiveSuccesses: 2,
      intervalDays: 7,
      dueAt: '2027-01-03T10:00:00Z',
    };

    const b1Upcoming: ReviewQueueItem = {
      ...DUE_ITEM_2,
      reviewItemId: 'REV-B1-U01-L01-01',
      unitId: 'B1-U01',
      levelId: 'B1',
      lessonId: 'B1-U01-L01',
      titleEs: 'Present perfect para experiencias',
      lastResult: 'correct',
      consecutiveSuccesses: 1,
      intervalDays: 1,
      dueAt: '2026-12-29T10:00:00Z',
    };

    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValue(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1, a2DueFirst, a2DueSecond],
          upcomingItems: [a1Upcoming, a2Upcoming, b1Upcoming],
        }),
      );

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{
          getReviewQueue,
          submitReviewAttempt: vi.fn(),
        }}
        onNavigate={vi.fn()}
      />,
    );

    expect(
      await screen.findByText('Saludo nocturno: Good evening vs. Good night'),
    ).toBeInTheDocument();

    // Verifica barra accesible y conteos de pendientes por nivel
    const allButton = screen.getByRole('button', { name: /Todos\s+3/i });
    const a1Button = screen.getByRole('button', { name: /A1\s+1/i });
    const a2Button = screen.getByRole('button', { name: /A2\s+2/i });
    const b1Button = screen.getByRole('button', { name: /B1\s+0/i });

    expect(allButton).toHaveAttribute('aria-pressed', 'true');
    expect(a1Button).toHaveAttribute('aria-pressed', 'false');
    expect(a2Button).toHaveAttribute('aria-pressed', 'false');
    expect(b1Button).toHaveAttribute('aria-pressed', 'false');

    // Insignia de nivel y unidad visibles en ítem activo y próximos
    expect(
      screen.getByText('A1-U01 · A1-U01-L01 · REV-A1-U01-L01-01'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('A2-U01 · A2-U01-L03 · REV-A2-U01-L03-01'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('B1-U01 · B1-U01-L01 · REV-B1-U01-L01-01'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Nivel A1').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Nivel A2')).toBeInTheDocument();
    expect(screen.getByText('Nivel B1')).toBeInTheDocument();

    // Filtrar por A2: muestra primer vencido de A2 y próximos de A2, oculta A1/B1
    fireEvent.click(a2Button);
    expect(a2Button).toHaveAttribute('aria-pressed', 'true');
    expect(allButton).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Pendientes ahora: 2')).toBeInTheDocument();
    expect(screen.getByText('Total global pendientes: 3')).toBeInTheDocument();
    expect(
      screen.getByText('Pasado simple: verbos regulares'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Pasado simple: preguntas con did'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Saludo nocturno: Good evening vs. Good night'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('Expresiones de tiempo pasado'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Nacionalidades en A1')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Present perfect para experiencias'),
    ).not.toBeInTheDocument();

    // Filtrar por B1 (0 vencidos, 1 próximo): aviso con botón Ver todos los niveles + próximo B1 visible
    fireEvent.click(b1Button);
    expect(b1Button).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Pendientes ahora: 0')).toBeInTheDocument();
    expect(
      screen.getByText(/No tienes repasos vencidos ahora en el nivel B1/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Present perfect para experiencias'),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Ver todos los niveles' }),
    );
    expect(allButton).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText('Saludo nocturno: Good evening vs. Good night'),
    ).toBeInTheDocument();
  });

  it('muestra estado vacío cuando un nivel no tiene ítems y Ver todos los niveles restaura la cola (T-23)', async () => {
    const a2Due: ReviewQueueItem = {
      ...DUE_ITEM_2,
      reviewItemId: 'REV-A2-U01-L01-01',
      unitId: 'A2-U01',
      levelId: 'A2',
      lessonId: 'A2-U01-L01',
      titleEs: 'Pasado simple en A2',
      dueAt: '2026-12-28T09:00:00Z',
    };

    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValue(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1, a2Due],
          upcomingItems: [],
        }),
      );

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{
          getReviewQueue,
          submitReviewAttempt: vi.fn(),
        }}
        onNavigate={vi.fn()}
      />,
    );

    await screen.findByText('Saludo nocturno: Good evening vs. Good night');

    const b1Button = screen.getByRole('button', { name: /B1\s+0/i });
    fireEvent.click(b1Button);

    expect(
      screen.getByText('Sin repasos programados en el nivel B1'),
    ).toBeInTheDocument();
    expect(screen.getByText('Pendientes ahora: 0')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Ver todos los niveles' }),
    );

    expect(
      screen.getByText('Saludo nocturno: Good evening vs. Good night'),
    ).toBeInTheDocument();
    expect(screen.getByText('Pendientes ahora: 2')).toBeInTheDocument();
  });

  it('limpia el resultado completado de A1 al cambiar de filtro a A2 y muestra el ejercicio activo de A2 (T-23)', async () => {
    const a2Due: ReviewQueueItem = {
      ...DUE_ITEM_2,
      reviewItemId: 'REV-A2-U01-L01-01',
      unitId: 'A2-U01',
      levelId: 'A2',
      lessonId: 'A2-U01-L01',
      linkedExerciseId: 'A2-U01-L01-EX03',
      exerciseVersionId: '20000000-0000-4000-8000-000000000203',
      titleEs: 'Completar verbos en pasado simple A2',
      dueAt: '2026-12-28T09:00:00Z',
    };

    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValue(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1, a2Due],
          upcomingItems: [],
        }),
      );
    const submitReviewAttempt = vi
      .fn<SmartReviewService['submitReviewAttempt']>()
      .mockResolvedValue(createSuccessResult(CORRECT_REVIEW_RESPONSE));

    render(
      <ReviewCenterView
        userId={USER_ID}
        smartReviewService={{ getReviewQueue, submitReviewAttempt }}
        onNavigate={vi.fn()}
      />,
    );

    await screen.findByText('Saludo nocturno: Good evening vs. Good night');

    // Filtrar a A1 y completar el ítem de A1
    fireEvent.click(screen.getByRole('button', { name: /A1\s+1/i }));
    fireEvent.click(screen.getByLabelText('Good evening.'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );

    expect(
      await screen.findByText('Próximo repaso programado en 1 día'),
    ).toBeInTheDocument();

    // Cambiar de filtro a A2: limpia el panel completado de A1 y muestra el ejercicio de A2
    fireEvent.click(screen.getByRole('button', { name: /A2\s+1/i }));

    expect(
      screen.queryByText('Próximo repaso programado en 1 día'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('Completar verbos en pasado simple A2'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    ).toBeInTheDocument();
  });

  it('propaga speechAudioService desde AppShell a /review: reproduce opciones sin activar el radio y reproduce example_en tras responder (T-33)', async () => {
    const navigation = createMemoryNavigationAdapter('/review');
    const authService = createAuthenticatedAuthService();
    const catalogService: CatalogService = {
      getDashboardSnapshot: vi.fn(async () =>
        createSuccessResult(SAMPLE_DASHBOARD),
      ),
      getUnitDetail: vi.fn(),
      getLessonSummary: vi.fn(),
    };
    const getReviewQueue = vi
      .fn<SmartReviewService['getReviewQueue']>()
      .mockResolvedValue(
        createSuccessResult<ReviewQueueSnapshot>({
          dueItems: [DUE_ITEM_1, DUE_ITEM_2],
          upcomingItems: [],
        }),
      );
    const submitReviewAttempt = vi
      .fn<SmartReviewService['submitReviewAttempt']>()
      .mockResolvedValueOnce(createSuccessResult(INCORRECT_REVIEW_RESPONSE))
      .mockResolvedValueOnce(createSuccessResult(CORRECT_REVIEW_RESPONSE));

    const speakSegments = vi.fn<SpeechAudioService['speakSegments']>(() => true);
    const speechAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={authService}
        catalogService={catalogService}
        smartReviewService={{ getReviewQueue, submitReviewAttempt }}
        speechAudioService={speechAudioService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('Saludo nocturno: Good evening vs. Good night'),
    ).toBeInTheDocument();

    // Pulsar Escuchar en la opción NO selecciona el radio button
    const goodEveningRadio = screen.getByRole('radio', {
      name: 'Good evening.',
    });
    expect(goodEveningRadio).not.toBeChecked();
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} Good evening.`,
      }),
    );
    expect(speakSegments).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Good evening.',
          text: 'Good evening.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(goodEveningRadio).not.toBeChecked();

    // Fallar primero: muestra audio de example_en pero NO correct_answer_display
    fireEvent.click(screen.getByLabelText('Good night.'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );
    const failedExampleBtn = await screen.findByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} Good evening, Maria!`,
    });
    fireEvent.click(failedExampleBtn);
    expect(speakSegments).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Good evening, Maria!',
          text: 'Good evening, Maria!',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(
      screen.queryByRole('button', {
        name: new RegExp(es.audio.speakAnswerAriaPrefix),
      }),
    ).toBeNull();

    // Acertar después: el panel completado ofrece audio de example_en y correct_answer_display
    fireEvent.click(goodEveningRadio);
    fireEvent.click(
      screen.getByRole('button', { name: 'Comprobar respuesta' }),
    );
    const completedExampleBtn = await screen.findByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} Good evening, everyone.`,
    });
    fireEvent.click(completedExampleBtn);
    expect(speakSegments).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Good evening, everyone.',
          text: 'Good evening, everyone.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(
      screen.getByRole('button', {
        name: `${es.audio.speakAnswerAriaPrefix} Good evening.`,
      }),
    ).toBeInTheDocument();
  });
});
