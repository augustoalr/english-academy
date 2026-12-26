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
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type { SmartReviewService } from '../../services/smartReviewService';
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
});
