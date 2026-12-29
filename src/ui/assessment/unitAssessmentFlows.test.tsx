import {
  cleanup,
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
import type { AuthUser, UserProfile } from '../../domain/auth';
import type { CatalogUnitDetail, DashboardSnapshot } from '../../domain/catalog';
import type {
  SubmitUnitAssessmentResponse,
  UnitAssessmentWorkspace,
} from '../../domain/unitAssessment';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type { SpeechAudioService } from '../../services/speechAudioService';
import type { UnitAssessmentService } from '../../services/unitAssessmentService';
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

const TEST_USER: AuthUser = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'ana@example.com',
};

const ADULT_PROFILE: UserProfile = {
  id: TEST_USER.id,
  displayName: 'Ana',
  isAdultConfirmed: true,
  preferredLocale: 'es',
};

const VERSION_ID = '30000000-0000-4000-8000-000000000101';

const SAMPLE_WORKSPACE: UnitAssessmentWorkspace = {
  assessment: {
    assessmentId: 'A1-U01-ASSESS',
    unitId: 'A1-U01',
    versionId: VERSION_ID,
    versionNumber: 1,
    titleEn: 'Unit Assessment A1-U01 — Introductions',
    titleEs: 'Evaluación de Unidad A1-U01 — Presentaciones y saludos',
    passThresholdPercent: 80,
    estimatedMinutes: 10,
    blueprint: {
      outcomes_assessed: [
        'A1-U01-OUT-01',
        'A1-U01-OUT-02',
        'A1-U01-OUT-03',
        'A1-U01-OUT-04',
      ],
      skills_assessed: ['grammar_in_context', 'reading_comprehension'],
      objective_item_count: 5,
      total_objective_points: 5,
      pass_threshold_percent: 80,
      pass_threshold_note:
        'HIPÓTESIS CONFIGURABLE DEL PRODUCTO (80 %): no constituye un estándar oficial CEFR.',
      estimated_minutes: 10,
      time_limit_enforced: false,
      retry_policy: 'Ilimitado; se conserva el historial completo de intentos.',
      security_policy: 'Validación exclusivamente en servidor.',
      limitations_disclosure_es:
        'La tarea productiva se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.',
      weighting: {
        multiple_choice: 1,
        fill_in_the_blank: 1,
        word_ordering: 1,
        reading_comprehension_and_tf: 2,
      },
    },
    readingStimulus: {
      source_marker: 'original_content',
      title_en: 'Conference Name Badges & Bio',
      passage_en:
        "Good afternoon! My name is Clara. I'm from Quito, Ecuador. I'm a doctor, and I'm not a student. This is my colleague, Samir. He's from Jordan, and he's an engineer.",
      word_count: 36,
    },
    guidedProductiveTask: {
      task_id: 'A1-U01-ASSESS-PROD',
      scored_automatically: false,
      outcome_refs: ['A1-U01-OUT-01', 'A1-U01-OUT-02', 'A1-U01-OUT-04'],
      instruction_es:
        'Escribe una presentación breve para un taller internacional.',
      model_answer_en:
        "Good evening, everyone! I'm Carlos, and I'm from Mexico.",
      self_assessment_rubric_es: [
        'Saludo adecuado al momento del día.',
        'Nombre, país y profesión con a/an.',
        'Una oración negativa correcta con be.',
        'Presentación de una tercera persona con This is…',
      ],
    },
    items: [
      {
        id: '40000000-0000-4000-8000-000000000101',
        itemId: 'A1-U01-ASSESS-Q01',
        sortOrder: 1,
        exerciseType: 'multiple_choice',
        outcomeRef: 'A1-U01-OUT-01',
        points: 1,
        prompt: {
          exercise_id: 'A1-U01-ASSESS-Q01',
          type: 'multiple_choice',
          outcome_ref: 'A1-U01-OUT-01',
          instruction_es: 'Elige la despedida correcta.',
          prompt: '¿Qué dices al despedirte de noche?',
          options: [
            { id: 'a', text: 'Good evening!' },
            { id: 'b', text: 'Good night! See you later!' },
          ],
          skill_tags: ['vocabulary'],
          grammar_tags: [],
          vocabulary_tags: ['VOC-A1-01'],
          difficulty: 'easy',
          points: 1,
        },
      },
      {
        id: '40000000-0000-4000-8000-000000000104',
        itemId: 'A1-U01-ASSESS-Q04',
        sortOrder: 2,
        exerciseType: 'fill_in_the_blank',
        outcomeRef: 'A1-U01-OUT-02',
        points: 1,
        prompt: {
          exercise_id: 'A1-U01-ASSESS-Q04',
          type: 'fill_in_the_blank',
          outcome_ref: 'A1-U01-OUT-02',
          instruction_es: 'Completa con el pronombre sujeto + be.',
          prompt: 'Completa el espacio:',
          stimulus: 'Bogotá is in Colombia. ___ a big city.',
          input_hint_es: '1 o 2 palabras.',
          skill_tags: ['grammar'],
          grammar_tags: ['GRM-A1-01'],
          vocabulary_tags: ['VOC-A1-01'],
          difficulty: 'easy',
          points: 1,
        },
      },
      {
        id: '40000000-0000-4000-8000-000000000107',
        itemId: 'A1-U01-ASSESS-Q07',
        sortOrder: 3,
        exerciseType: 'word_ordering',
        outcomeRef: 'A1-U01-OUT-03',
        points: 1,
        prompt: {
          exercise_id: 'A1-U01-ASSESS-Q07',
          type: 'word_ordering',
          outcome_ref: 'A1-U01-OUT-03',
          instruction_es: 'Ordena las palabras.',
          prompt: 'Construye la pregunta:',
          tokens: ['name?', 'is', 'your', 'What'],
          skill_tags: ['grammar'],
          grammar_tags: ['GRM-A1-02'],
          vocabulary_tags: ['VOC-A1-01'],
          difficulty: 'easy',
          points: 1,
        },
      },
      {
        id: '40000000-0000-4000-8000-000000000109',
        itemId: 'A1-U01-ASSESS-Q09',
        sortOrder: 4,
        exerciseType: 'reading_comprehension',
        outcomeRef: 'A1-U01-OUT-04',
        points: 1,
        prompt: {
          exercise_id: 'A1-U01-ASSESS-Q09',
          type: 'reading_comprehension',
          outcome_ref: 'A1-U01-OUT-04',
          instruction_es: 'Responde según el texto.',
          prompt: '¿Cuál es la profesión de Samir?',
          options: [
            { id: 'a', text: 'He is a doctor.' },
            { id: 'b', text: 'He is an engineer.' },
          ],
          skill_tags: ['reading'],
          grammar_tags: ['GRM-A1-02'],
          vocabulary_tags: ['VOC-A1-01'],
          difficulty: 'easy',
          points: 1,
        },
      },
      {
        id: '40000000-0000-4000-8000-000000000110',
        itemId: 'A1-U01-ASSESS-Q10',
        sortOrder: 5,
        exerciseType: 'true_false',
        outcomeRef: 'A1-U01-OUT-04',
        points: 1,
        prompt: {
          exercise_id: 'A1-U01-ASSESS-Q10',
          type: 'true_false',
          outcome_ref: 'A1-U01-OUT-04',
          instruction_es: 'Responde Verdadero o Falso.',
          prompt: 'Clara is a student from Ecuador.',
          options: [
            { id: 'true', text: 'True (Verdadero)' },
            { id: 'false', text: 'False (Falso)' },
          ],
          skill_tags: ['reading'],
          grammar_tags: ['GRM-A1-02'],
          vocabulary_tags: ['VOC-A1-01'],
          difficulty: 'medium',
          points: 1,
        },
      },
    ],
  },
  publishedLessonsCount: 5,
  completedLessonsCount: 5,
  isUnlocked: true,
  bestAttempt: null,
  latestAttempt: null,
  attemptsHistory: [],
};

const SAMPLE_UNIT_DETAIL_UNLOCKED: CatalogUnitDetail = {
  id: 'A1-U01',
  levelId: 'A1',
  sortOrder: 1,
  titleEn: 'Introductions',
  titleEs: 'Presentaciones y saludos',
  summaryEs: 'Saludos y presentaciones.',
  publishedLessonsCount: 5,
  completedLessonsCount: 5,
  level: {
    id: 'A1',
    sortOrder: 1,
    titleEn: 'A1 — Beginner',
    titleEs: 'A1 — Principiante',
  },
  learningOutcomes: [
    {
      id: 'A1-U01-OUT-01',
      statement_en: 'Greet politely.',
      statement_es: 'Saludar cordialmente.',
    },
  ],
  vocabularyBank: [],
  lessons: [
    {
      id: 'A1-U01-L01',
      unitId: 'A1-U01',
      sortOrder: 1,
      versionId: 'lv-1',
      versionNumber: 1,
      titleEn: 'Greetings',
      titleEs: 'Saludos y presentaciones',
      summaryEs: 'Saludos básicos.',
      estimatedMinutes: 15,
      status: 'completed',
      practicedExercisesCount: 6,
      prerequisiteLessonIds: [],
      isLocked: false,
    },
  ],
};

function createAuthService(authenticated: boolean): AuthService {
  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () =>
      createSuccessResult(
        authenticated
          ? {
              status: 'authenticated' as const,
              user: TEST_USER,
              profile: ADULT_PROFILE,
            }
          : {
              status: 'unauthenticated' as const,
              user: null,
              profile: null,
            },
      ),
    ),
    loadOwnProfile: vi.fn(async () => createSuccessResult(ADULT_PROFILE)),
    confirmAdultMajority: vi.fn(async () => createSuccessResult(ADULT_PROFILE)),
    subscribeAuthChanges: vi.fn(() => () => undefined),
    signUp: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(async () => createSuccessResult(undefined)),
    requestPasswordReset: vi.fn(),
    updatePassword: vi.fn(),
  };
}

function createCatalogService(unitDetail: CatalogUnitDetail): CatalogService {
  const emptyDashboard: DashboardSnapshot = {
    currentLevel: unitDetail.level,
    currentUnit: null,
    recommendedLesson: null,
    completedLessonsCount: 0,
    publishedLessonsCount: 0,
    dueReviewCount: 0,
    units: [],
  };
  return {
    getDashboardSnapshot: vi.fn(async () =>
      createSuccessResult(emptyDashboard),
    ),
    getUnitDetail: vi.fn(async () => createSuccessResult(unitDetail)),
    getLessonSummary: vi.fn(async () => createErrorResult('NOT_FOUND', false)),
  };
}

describe('Flujos UI de evaluación de unidad (T-17)', () => {
  it('redirige a /login?returnTo=%2Funits%2FA1-U01%2Fassessment cuando no hay sesión', async () => {
    const navigation = createMemoryNavigationAdapter('/units/A1-U01/assessment');
    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(false)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        navigation={navigation}
      />,
    );

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/login');
      expect(navigation.getLocation().search).toBe(
        '?returnTo=%2Funits%2FA1-U01%2Fassessment',
      );
    });
  });

  it('muestra tarjeta bloqueada/desbloqueada en UnitDetailView y navega a /units/A1-U01/assessment manteniendo la pestaña Unidad A1-U01 activa', async () => {
    const navigation = createMemoryNavigationAdapter('/units/A1-U01');
    const unitAssessmentService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(SAMPLE_WORKSPACE),
      ),
      submitUnitAssessment: vi.fn(),
    };

    const { unmount } = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService({
          ...SAMPLE_UNIT_DETAIL_UNLOCKED,
          completedLessonsCount: 3,
          publishedLessonsCount: 5,
        })}
        unitAssessmentService={unitAssessmentService}
        navigation={navigation}
      />,
    );

    const lockedAssessmentButton = await screen.findByRole('button', {
      name: 'Evaluación bloqueada',
    });
    expect(lockedAssessmentButton).toBeDisabled();
    unmount();

    const navUnlocked = createMemoryNavigationAdapter('/units/A1-U01');
    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={unitAssessmentService}
        navigation={navUnlocked}
      />,
    );

    const openAssessmentButton = await screen.findByRole('button', {
      name: 'Abrir evaluación de unidad',
    });
    expect(openAssessmentButton).toBeEnabled();
    fireEvent.click(openAssessmentButton);

    await waitFor(() => {
      expect(navUnlocked.getLocation().pathname).toBe(
        '/units/A1-U01/assessment',
      );
      expect(
        screen.getByRole('heading', {
          name: /evaluación de unidad a1-u01/i,
        }),
      ).toBeInTheDocument();
    });

    const unitNavTab = screen.getByRole('button', { name: /unidad a1-u01/i });
    expect(unitNavTab).toHaveAttribute('aria-current', 'page');
  });

  it('muestra estados locked, error con reintentar y not_found en UnitAssessmentView', async () => {
    // 1. Locked
    const lockedService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult({
          ...SAMPLE_WORKSPACE,
          completedLessonsCount: 4,
          publishedLessonsCount: 5,
          isUnlocked: false,
        }),
      ),
      submitUnitAssessment: vi.fn(),
    };

    const navLocked = createMemoryNavigationAdapter('/units/A1-U01/assessment');
    const firstRender = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={lockedService}
        navigation={navLocked}
      />,
    );

    expect(
      await screen.findByRole('heading', {
        name: /completa primero todas las lecciones/i,
      }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /volver a las lecciones/i }),
    );
    expect(navLocked.getLocation().pathname).toBe('/units/A1-U01');
    firstRender.unmount();

    // 2. Error con Reintentar -> recupera a taking
    const retryService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi
        .fn()
        .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
        .mockResolvedValueOnce(createSuccessResult(SAMPLE_WORKSPACE)),
      submitUnitAssessment: vi.fn(),
    };
    const navRetry = createMemoryNavigationAdapter('/units/A1-U01/assessment');
    const secondRender = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={retryService}
        navigation={navRetry}
      />,
    );

    expect(
      await screen.findByRole('heading', {
        name: /no pudimos cargar la evaluación/i,
      }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(
      await screen.findByRole('heading', {
        name: /evaluación de unidad a1-u01/i,
      }),
    ).toBeInTheDocument();
    secondRender.unmount();

    // 3. Not found
    const notFoundService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createErrorResult('NOT_FOUND', false),
      ),
      submitUnitAssessment: vi.fn(),
    };
    const navNotFound = createMemoryNavigationAdapter(
      '/units/A1-U99/assessment',
    );
    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={notFoundService}
        navigation={navNotFound}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: /evaluación no encontrada/i }),
    ).toBeInTheDocument();
  });

  it('valida preguntas incompletas, envía respuestas completas, muestra resultados con evidencia solo en aciertos, permite repetir y opera la tarea productiva guiada', async () => {
    const submitResponse: SubmitUnitAssessmentResponse = {
      attempt_id: '50000000-0000-4000-8000-000000000001',
      assessment_id: 'A1-U01-ASSESS',
      assessment_version_id: VERSION_ID,
      unit_id: 'A1-U01',
      content_version: 1,
      attempt_number: 1,
      earned_points: 4,
      max_points: 5,
      score_percent: 80,
      pass_threshold_percent: 80,
      passed: true,
      submitted_at: '2026-12-26T12:00:00.000Z',
      item_results: [
        {
          item_id: 'A1-U01-ASSESS-Q01',
          exercise_type: 'multiple_choice',
          outcome_ref: 'A1-U01-OUT-01',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'b',
          feedback_es: '¡Correcto! Good night se usa para despedirse.',
          explanation_es: 'Good night = despedida nocturna.',
          example_en: 'Good night! See you later!',
          correct_answer_display: 'Good night! See you later!',
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q04',
          exercise_type: 'fill_in_the_blank',
          outcome_ref: 'A1-U01-OUT-02',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: "it's",
          feedback_es: '¡Muy bien!',
          explanation_es: 'Usa It para ciudades.',
          example_en: "Bogotá is in Colombia. It's a big city.",
          correct_answer_display: "It's",
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q07',
          exercise_type: 'word_ordering',
          outcome_ref: 'A1-U01-OUT-03',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'What is your name?',
          feedback_es: '¡Perfecto!',
          explanation_es: 'What + is + your name?',
          example_en: 'What is your name?',
          correct_answer_display: 'What is your name?',
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q09',
          exercise_type: 'reading_comprehension',
          outcome_ref: 'A1-U01-OUT-04',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'b',
          feedback_es: '¡Correcto! Samir es ingeniero.',
          explanation_es: 'Relaciona he con Samir.',
          example_en: 'Samir is an engineer.',
          correct_answer_display: 'He is an engineer.',
          evidence_span_display:
            "Conference Name Badges & Bio: \"He's from Jordan, and he's an engineer.\"",
        },
        {
          item_id: 'A1-U01-ASSESS-Q10',
          exercise_type: 'true_false',
          outcome_ref: 'A1-U01-OUT-04',
          is_correct: false,
          outcome: 'incorrect',
          points_earned: 0,
          max_points: 1,
          normalized_response: 'true',
          feedback_es: 'Cuidado: Clara dice que no es estudiante.',
          explanation_es: 'Todas las partes deben coincidir.',
          example_en: "Clara is a doctor, not a student.",
          correct_answer_display: null,
          evidence_span_display: null,
        },
      ],
    };

    const submitUnitAssessment = vi.fn(async () =>
      createSuccessResult(submitResponse),
    );
    const unitAssessmentService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(SAMPLE_WORKSPACE),
      ),
      submitUnitAssessment,
    };

    const navigation = createMemoryNavigationAdapter('/units/A1-U01/assessment');
    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={unitAssessmentService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('Conference Name Badges & Bio'),
    ).toBeInTheDocument();

    // Envío incompleto muestra alerta cliente sin llamar RPC
    fireEvent.click(screen.getByRole('button', { name: 'Enviar evaluación' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/A1-U01-ASSESS-Q01/);
    expect(submitUnitAssessment).not.toHaveBeenCalled();

    // Completar las 5 preguntas (incluyendo word_ordering por botones)
    fireEvent.click(screen.getByLabelText('Good night! See you later!'));
    fireEvent.change(screen.getByLabelText('Tu respuesta en inglés'), {
      target: { value: "It's" },
    });
    fireEvent.click(screen.getByRole('button', { name: 'What' }));
    fireEvent.click(screen.getByRole('button', { name: 'is' }));
    fireEvent.click(screen.getByRole('button', { name: 'your' }));
    fireEvent.click(screen.getByRole('button', { name: 'name?' }));
    fireEvent.click(screen.getByLabelText('He is an engineer.'));
    fireEvent.click(screen.getByLabelText('True (Verdadero)'));

    fireEvent.click(screen.getByRole('button', { name: 'Enviar evaluación' }));

    await waitFor(() => {
      expect(submitUnitAssessment).toHaveBeenCalledTimes(1);
      expect(
        screen.getByRole('heading', { name: 'Resultado de la evaluación' }),
      ).toBeInTheDocument();
    });

    expect(screen.getAllByText('Superada').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('4 / 5')).toBeInTheDocument();
    expect(screen.getByText('80 %')).toBeInTheDocument();
    // Evidencia en el texto aparece solo para Q09 acertada
    expect(screen.getByText(/Evidencia en el texto:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/He's from Jordan, and he's an engineer/i),
    ).toBeInTheDocument();

    // Tarea productiva guiada: aviso de limitaciones, 4 criterios de rúbrica y toggle de respuesta modelo
    expect(
      screen.getByText(/no otorga calificación automática ni certifica dominio CEFR oficial/i),
    ).toBeInTheDocument();
    const firstRubricCheckbox = screen.getByLabelText(
      'Saludo adecuado al momento del día.',
    );
    fireEvent.click(firstRubricCheckbox);
    expect(firstRubricCheckbox).toBeChecked();

    expect(
      screen.queryByText(/Good evening, everyone! I'm Carlos/i),
    ).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'Mostrar respuesta modelo' }),
    );
    expect(
      screen.getByText(/Good evening, everyone! I'm Carlos/i),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Ocultar respuesta modelo' }),
    );
    expect(
      screen.queryByText(/Good evening, everyone! I'm Carlos/i),
    ).toBeNull();

    // Volver a intentar evaluación regresa a modo taking
    fireEvent.click(
      screen.getByRole('button', { name: 'Volver a intentar evaluación' }),
    );
    expect(
      screen.getByRole('button', { name: 'Enviar evaluación' }),
    ).toBeInTheDocument();
  });

  it('soporta /units/:unitId/assessment?mode=placement en estados locked (LEVEL_LOCKED y PLACEMENT_NOT_AVAILABLE), taking y results con botón Ir al nivel A2 (T-27)', async () => {
    // 1. Estado locked por LEVEL_LOCKED (sin barra de progreso de lecciones)
    const lockedLevelNav = createMemoryNavigationAdapter(
      '/units/A2-U01/assessment?mode=placement',
    );
    const lockedLevelWorkspace: UnitAssessmentWorkspace = {
      ...SAMPLE_WORKSPACE,
      isUnlocked: false,
      mode: 'placement',
      placementTargetLevelId: 'B1',
      placementTargetUnitId: 'B1-U01',
      placementPrerequisiteLevelId: 'A2',
      placementLockReason: 'LEVEL_LOCKED',
    };
    const lockedLevelService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(lockedLevelWorkspace),
      ),
      submitUnitAssessment: vi.fn(),
    };

    const { unmount } = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={lockedLevelService}
        navigation={lockedLevelNav}
      />,
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Primero desbloquea el nivel anterior',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(lockedLevelService.getUnitAssessmentForUnit).toHaveBeenCalledWith(
      'A2-U01',
      TEST_USER.id,
      'placement',
    );
    unmount();

    // 2. Estado locked por PLACEMENT_NOT_AVAILABLE
    const unavailableNav = createMemoryNavigationAdapter(
      '/units/B1-U01/assessment?mode=placement',
    );
    const unavailableWorkspace: UnitAssessmentWorkspace = {
      ...SAMPLE_WORKSPACE,
      isUnlocked: false,
      mode: 'placement',
      placementTargetLevelId: null,
      placementTargetUnitId: null,
      placementPrerequisiteLevelId: null,
      placementLockReason: 'PLACEMENT_NOT_AVAILABLE',
    };
    const unavailableService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(unavailableWorkspace),
      ),
      submitUnitAssessment: vi.fn(),
    };

    const { unmount: unmountUnavailable } = render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={unavailableService}
        navigation={unavailableNav}
      />,
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Esta evaluación no está disponible como examen de salto',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
    unmountUnavailable();

    // 3. Flujo completo en placement: taking -> submit con mode='placement' -> results aprobado -> CTA Ir al nivel A2 -> /units/A2-U01
    const placementNav = createMemoryNavigationAdapter(
      '/units/A1-U01/assessment?mode=placement',
    );
    const placementWorkspace: UnitAssessmentWorkspace = {
      ...SAMPLE_WORKSPACE,
      completedLessonsCount: 0,
      isUnlocked: true,
      mode: 'placement',
      placementTargetLevelId: 'A2',
      placementTargetUnitId: 'A2-U01',
      placementPrerequisiteLevelId: 'A1',
      placementLockReason: null,
    };
    const passedResponse: SubmitUnitAssessmentResponse = {
      attempt_id: '50000000-0000-4000-8000-000000000999',
      assessment_id: 'A1-U01-ASSESS',
      assessment_version_id: VERSION_ID,
      unit_id: 'A1-U01',
      content_version: 1,
      attempt_number: 1,
      earned_points: 5,
      max_points: 5,
      score_percent: 100,
      pass_threshold_percent: 80,
      passed: true,
      submitted_at: '2026-12-29T12:00:00.000Z',
      item_results: SAMPLE_WORKSPACE.assessment.items.map((item) => ({
        item_id: item.itemId,
        exercise_type: item.exerciseType,
        outcome_ref: item.outcomeRef,
        is_correct: true,
        outcome: 'correct',
        points_earned: 1,
        max_points: 1,
        normalized_response: 'ok',
        feedback_es: 'Correcto.',
        explanation_es: 'Explicación en español.',
        example_en: 'Good night!',
        correct_answer_display: 'Good night!',
        evidence_span_display: null,
      })),
    };
    const submitPlacement = vi.fn(async () =>
      createSuccessResult(passedResponse),
    );
    const placementService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(placementWorkspace),
      ),
      submitUnitAssessment: submitPlacement,
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={placementService}
        navigation={placementNav}
      />,
    );

    expect(
      await screen.findByText('Examen para desbloquear el nivel A2'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Good night! See you later!'));
    fireEvent.change(screen.getByLabelText('Tu respuesta en inglés'), {
      target: { value: "It's" },
    });
    fireEvent.click(screen.getByRole('button', { name: 'What' }));
    fireEvent.click(screen.getByRole('button', { name: 'is' }));
    fireEvent.click(screen.getByRole('button', { name: 'your' }));
    fireEvent.click(screen.getByRole('button', { name: 'name?' }));
    fireEvent.click(screen.getByLabelText('He is an engineer.'));
    fireEvent.click(screen.getByLabelText('False (Falso)'));

    fireEvent.click(screen.getByRole('button', { name: 'Enviar evaluación' }));

    await waitFor(() => {
      expect(submitPlacement).toHaveBeenCalledWith(
        expect.objectContaining({
          assessmentVersionId: VERSION_ID,
          mode: 'placement',
        }),
      );
      expect(
        screen.getByRole('button', { name: /Ir al nivel A2/i }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Ir al nivel A2/i }));
    await waitFor(() => {
      expect(placementNav.getLocation().pathname).toBe('/units/A2-U01');
    });
  });

  it('integra LessonAudioPlayer en lectura de evaluación, SpeakButton en ítems (sin activar radios), tarea productiva y resultados sin filtrar respuestas falladas (T-33)', async () => {
    const workspaceWithMultiParagraphAndMatching: UnitAssessmentWorkspace = {
      ...SAMPLE_WORKSPACE,
      assessment: {
        ...SAMPLE_WORKSPACE.assessment,
        readingStimulus: {
          ...SAMPLE_WORKSPACE.assessment.readingStimulus!,
          passage_en:
            "Good afternoon! My name is Clara.\n\nThis is my colleague, Samir. He's an engineer.",
        },
        items: [
          ...SAMPLE_WORKSPACE.assessment.items,
          {
            id: '40000000-0000-4000-8000-000000000111',
            itemId: 'A1-U01-ASSESS-Q11',
            sortOrder: 6,
            exerciseType: 'matching',
            outcomeRef: 'A1-U01-OUT-01',
            points: 1,
            prompt: {
              exercise_id: 'A1-U01-ASSESS-Q11',
              type: 'matching',
              outcome_ref: 'A1-U01-OUT-01',
              instruction_es: 'Empareja cada saludo.',
              prompt: 'Relaciona saludo y respuesta:',
              left_items: [{ id: 'L1', text: 'How are you?' }],
              right_items: [{ id: 'R1', text: 'I am fine, thanks.' }],
              skill_tags: ['vocabulary'],
              grammar_tags: [],
              vocabulary_tags: ['VOC-A1-01'],
              difficulty: 'easy',
              points: 1,
            },
          },
        ],
      },
    };

    const submitResponse: SubmitUnitAssessmentResponse = {
      attempt_id: '50000000-0000-4000-8000-000000000888',
      assessment_id: 'A1-U01-ASSESS',
      assessment_version_id: VERSION_ID,
      unit_id: 'A1-U01',
      content_version: 1,
      attempt_number: 1,
      earned_points: 5,
      max_points: 6,
      score_percent: 83,
      pass_threshold_percent: 80,
      passed: true,
      submitted_at: '2026-12-29T12:00:00.000Z',
      item_results: [
        {
          item_id: 'A1-U01-ASSESS-Q01',
          exercise_type: 'multiple_choice',
          outcome_ref: 'A1-U01-OUT-01',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'b',
          feedback_es: '¡Correcto!',
          explanation_es: 'Good night = despedida nocturna.',
          example_en: 'Good night! See you later!',
          correct_answer_display: 'Good night! See you later!',
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q04',
          exercise_type: 'fill_in_the_blank',
          outcome_ref: 'A1-U01-OUT-02',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: "it's",
          feedback_es: '¡Muy bien!',
          explanation_es: 'Usa It para ciudades.',
          example_en: "Bogotá is in Colombia. It's a big city.",
          correct_answer_display: "It's",
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q07',
          exercise_type: 'word_ordering',
          outcome_ref: 'A1-U01-OUT-03',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'What is your name?',
          feedback_es: '¡Perfecto!',
          explanation_es: 'Orden correcto.',
          example_en: 'What is your name?',
          correct_answer_display: 'What is your name?',
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q09',
          exercise_type: 'reading_comprehension',
          outcome_ref: 'A1-U01-OUT-04',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'b',
          feedback_es: '¡Correcto!',
          explanation_es: 'Samir es ingeniero.',
          example_en: 'Samir is an engineer.',
          correct_answer_display: 'He is an engineer.',
          evidence_span_display: "He's an engineer.",
        },
        {
          item_id: 'A1-U01-ASSESS-Q10',
          exercise_type: 'true_false',
          outcome_ref: 'A1-U01-OUT-04',
          is_correct: false,
          outcome: 'incorrect',
          points_earned: 0,
          max_points: 1,
          normalized_response: 'true',
          feedback_es: 'Revisa el texto.',
          explanation_es: 'Clara no es estudiante.',
          example_en: 'Clara is a doctor, not a student.',
          correct_answer_display: null,
          evidence_span_display: null,
        },
        {
          item_id: 'A1-U01-ASSESS-Q11',
          exercise_type: 'matching',
          outcome_ref: 'A1-U01-OUT-01',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'L1=R1',
          feedback_es: '¡Correcto!',
          explanation_es: 'Saludo natural.',
          example_en: 'How are you? I am fine, thanks.',
          correct_answer_display: null,
          evidence_span_display: null,
        },
      ],
    };

    const speakSegments = vi.fn<SpeechAudioService['speakSegments']>(
      (segments, _options, callbacks) => {
        const first = segments[0];
        if (first) {
          callbacks?.onSegmentStart?.(0, first.id);
        }
        return true;
      },
    );
    const speechAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    const unitAssessmentService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(workspaceWithMultiParagraphAndMatching),
      ),
      submitUnitAssessment: vi.fn(async () =>
        createSuccessResult(submitResponse),
      ),
    };

    const navigation = createMemoryNavigationAdapter('/units/A1-U01/assessment');
    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthService(true)}
        catalogService={createCatalogService(SAMPLE_UNIT_DETAIL_UNLOCKED)}
        unitAssessmentService={unitAssessmentService}
        speechAudioService={speechAudioService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('Conference Name Badges & Bio'),
    ).toBeInTheDocument();

    // 1. LessonAudioPlayer divide la lectura en párrafos y resalta el párrafo activo
    fireEvent.click(screen.getByRole('button', { name: es.audio.playButton }));
    expect(speakSegments).toHaveBeenCalledWith(
      [
        {
          id: 'A1-U01-ASSESS-reading-paragraph-0',
          text: 'Good afternoon! My name is Clara.',
        },
        {
          id: 'A1-U01-ASSESS-reading-paragraph-1',
          text: "This is my colleague, Samir. He's an engineer.",
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(
      screen
        .getByText('Good afternoon! My name is Clara.')
        .closest('[data-active-audio="true"]'),
    ).not.toBeNull();

    // 2. SpeakButton en opción múltiple NO selecciona el radio button
    const optionRadio = screen.getByRole('radio', {
      name: 'Good night! See you later!',
    });
    expect(optionRadio).not.toBeChecked();
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} Good night! See you later!`,
      }),
    );
    expect(optionRadio).not.toBeChecked();

    // 3. SpeakButton en stimulus, true_false prompt (sin botones en True/False) y matching
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakStimulusAriaPrefix} Bogotá is in Colombia. ___ a big city.`,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakStatementAriaPrefix} Clara is a student from Ecuador.`,
      }),
    );
    expect(
      screen.queryByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} True (Verdadero)`,
      }),
    ).toBeNull();
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakMatchingItemAriaPrefix} How are you?`,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} I am fine, thanks.`,
      }),
    );

    // 4. GuidedProductiveTaskCard: SpeakButton en model_answer_en al desplegar el modelo
    fireEvent.click(
      screen.getByRole('button', { name: 'Mostrar respuesta modelo' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: es.audio.speakModelResponseAria }),
    );
    expect(speakSegments).toHaveBeenLastCalledWith(
      [
        {
          id: "speak-en-US-Good evening, everyone! I'm Carlos, and I'm from Mexico.",
          text: "Good evening, everyone! I'm Carlos, and I'm from Mexico.",
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    // 5. Completar, enviar y verificar audio en AssessmentResultsPanel (example_en)
    fireEvent.click(optionRadio);
    fireEvent.change(screen.getByLabelText('Tu respuesta en inglés'), {
      target: { value: "It's" },
    });
    fireEvent.click(screen.getByRole('button', { name: 'What' }));
    fireEvent.click(screen.getByRole('button', { name: 'is' }));
    fireEvent.click(screen.getByRole('button', { name: 'your' }));
    fireEvent.click(screen.getByRole('button', { name: 'name?' }));
    fireEvent.click(screen.getByLabelText('He is an engineer.'));
    fireEvent.click(screen.getByLabelText('True (Verdadero)'));
    fireEvent.change(screen.getByLabelText('How are you?'), {
      target: { value: 'R1' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Enviar evaluación' }));

    const resultExampleBtn = await screen.findByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} Clara is a doctor, not a student.`,
    });
    fireEvent.click(resultExampleBtn);
    expect(speakSegments).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Clara is a doctor, not a student.',
          text: 'Clara is a doctor, not a student.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    // El ítem acertado Q01 sí ofrece botón en respuesta esperada, Q10 fallado NO
    expect(
      screen.getByRole('button', {
        name: `${es.audio.speakAnswerAriaPrefix} Good night! See you later!`,
      }),
    ).toBeInTheDocument();
  });
});
