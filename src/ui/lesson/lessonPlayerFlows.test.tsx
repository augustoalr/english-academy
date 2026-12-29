import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { createErrorResult, createSuccessResult } from '../../domain/appStatus';
import type { LoadedLessonData } from '../../domain/lessonPlayer';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type { ExerciseAttemptService } from '../../services/exerciseAttemptService';
import type { LessonPlayerService } from '../../services/lessonPlayerService';
import type { LessonProgressService } from '../../services/lessonProgressService';
import type {
  SpeechAudioService,
  SpeechPlaybackCallbacks,
} from '../../services/speechAudioService';
import { createMemoryNavigationAdapter } from '../router/historyRouter';

afterEach(() => {
  cleanup();
});

const VERSION_UUID = '10000000-0000-4000-8000-000000000101';
const EX01_UUID = '20000000-0000-4000-8000-000000000001';
const EX02_UUID = '20000000-0000-4000-8000-000000000002';
const EX03_UUID = '20000000-0000-4000-8000-000000000003';

function createMemoryNavigation(initialPath = '/lessons/A1-U01-L01') {
  return { adapter: createMemoryNavigationAdapter(initialPath) };
}

function createAuthenticatedAuthService(
  overrides: Partial<AuthService> = {},
): AuthService {
  return {
    getReadiness: () => ({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    }),
    getCurrentSession: vi.fn(async () =>
      createSuccessResult({
        status: 'authenticated' as const,
        user: { id: 'user-1', email: 'ana@example.com' },
        profile: {
          id: 'user-1',
          displayName: 'Ana',
          preferredLocale: 'es' as const,
          isAdultConfirmed: true,
        },
      }),
    ),
    loadOwnProfile: vi.fn(async () =>
      createSuccessResult({
        id: 'user-1',
        displayName: 'Ana',
        preferredLocale: 'es' as const,
        isAdultConfirmed: true,
      }),
    ),
    confirmAdultMajority: vi.fn(async () =>
      createSuccessResult({
        id: 'user-1',
        displayName: 'Ana',
        preferredLocale: 'es' as const,
        isAdultConfirmed: true,
      }),
    ),
    subscribeAuthChanges: vi.fn(() => () => {}),
    signUp: vi.fn(),
    signIn: vi.fn(),
    signOut: async () => createSuccessResult(undefined),
    requestPasswordReset: vi.fn(),
    updatePassword: vi.fn(),
    ...overrides,
  };
}

function createCatalogServiceStub(): CatalogService {
  return {
    getDashboardSnapshot: async () =>
      createErrorResult('UNEXPECTED_ERROR', false),
    getUnitDetail: async () => createErrorResult('UNEXPECTED_ERROR', false),
    getLessonSummary: async () => createErrorResult('UNEXPECTED_ERROR', false),
  };
}

function createSampleLoadedLesson(): LoadedLessonData {
  const ex01Prompt = {
    exercise_id: 'EX01',
    mvp_slice_compatible: true,
    type: 'multiple_choice' as const,
    instruction_es: 'Elige el saludo correcto.',
    prompt: '_____, I am Ana.',
    options: [
      { id: 'a', text: 'Hello' },
      { id: 'b', text: 'Goodbye' },
    ],
    skill_tags: ['reading'],
    grammar_tags: ['greetings'],
    vocabulary_tags: ['hello'],
    difficulty: 'easy' as const,
    points: 10,
    content_version: 1,
  };

  const ex02Prompt = {
    exercise_id: 'EX02',
    mvp_slice_compatible: true,
    type: 'fill_in_the_blank' as const,
    instruction_es: 'Completa el espacio.',
    prompt: 'Completa con el verbo correcto.',
    stimulus: 'I ___ a student.',
    input_hint_es: 'Usa la forma corta o completa de be.',
    skill_tags: ['writing'],
    grammar_tags: ['to_be'],
    vocabulary_tags: ['student'],
    difficulty: 'easy' as const,
    points: 10,
    content_version: 1,
  };

  const ex03Prompt = {
    exercise_id: 'EX03',
    mvp_slice_compatible: true,
    type: 'word_ordering' as const,
    instruction_es: 'Ordena las palabras.',
    prompt: 'Forma un saludo.',
    tokens: ['you', 'Nice', 'meet', 'to'],
    skill_tags: ['writing'],
    grammar_tags: ['greetings'],
    vocabulary_tags: ['nice'],
    difficulty: 'easy' as const,
    points: 10,
    content_version: 1,
  };

  return {
    lessonId: 'A1-U01-L01',
    unitId: 'A1-U01',
    unitTitleEs: 'Primeros contactos',
    version: {
      id: VERSION_UUID,
      lesson_id: 'A1-U01-L01',
      version_number: 1,
      status: 'published',
      title_en: 'Hello! Greetings',
      title_es: '¡Hola! Saludos',
      summary_es: 'Aprende a saludar.',
      estimated_minutes: 10,
      content_json: {
        prerequisites: [],
        learning_objectives: ['Saludar en inglés'],
        success_criteria: ['Usa Hello'],
        skill_tags: ['speaking'],
        grammar_tags: ['to_be'],
        vocabulary_tags: ['hello'],
        function_tags: ['greeting'],
        pronunciation_tags: ['stress'],
        sections: [
          {
            section_id: 'sec-obj',
            cycle_stage: 'understand',
            type: 'objectives',
            title_es: 'Objetivos de la lección',
            items_es: ['Saludar con naturalidad'],
          },
          {
            section_id: 'sec-prac',
            cycle_stage: 'practice',
            type: 'practice',
            title_es: 'Práctica guiada',
            exercises: [ex01Prompt, ex02Prompt, ex03Prompt],
          },
          {
            section_id: 'sec-rev',
            cycle_stage: 'reflect',
            type: 'lesson_review',
            title_es: 'Cierre y reflexión',
            summary_points_es: ['Aprendiste a saludar'],
            reflection_prompt_es: '¿Qué expresión te resultó más útil?',
            smart_review_seed_items: [
              {
                review_item_id: 'REV-1',
                target_type: 'vocabulary',
                target_ref: 'VOC-A1-01-01',
                linked_exercise_id: 'EX01',
                rationale_es: 'Repasar saludo inicial.',
              },
            ],
          },
        ],
      },
    },
    exercisesById: {
      EX01: {
        exerciseId: 'EX01',
        exerciseVersionId: EX01_UUID,
        sortOrder: 1,
        versionNumber: 1,
        points: 10,
        prompt: ex01Prompt,
      },
      EX02: {
        exerciseId: 'EX02',
        exerciseVersionId: EX02_UUID,
        sortOrder: 2,
        versionNumber: 1,
        points: 10,
        prompt: ex02Prompt,
      },
      EX03: {
        exerciseId: 'EX03',
        exerciseVersionId: EX03_UUID,
        sortOrder: 3,
        versionNumber: 1,
        points: 10,
        prompt: ex03Prompt,
      },
    },
    vocabularyById: {},
    priorAttemptsByExerciseId: {},
    lessonProgress: null,
  };
}

describe('LessonPlayerView flows', () => {
  it('navigates sections and submits all 3 exercise types with immediate feedback', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');

    const lessonPlayerService: LessonPlayerService = {
      getPublishedLesson: async () =>
        createSuccessResult(createSampleLoadedLesson()),
    };

    const submitAttemptMock = vi
      .fn<ExerciseAttemptService['submitAttempt']>()
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000001',
          exercise_version_id: EX01_UUID,
          exercise_id: 'EX01',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 10,
          max_score: 10,
          normalized_response: 'a',
          feedback_es: '¡Excelente!',
          explanation_es: 'Hello es el saludo estándar.',
          example_en: 'Hello, I am Ana.',
          review_tags: {
            skill_tags: ['reading'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['hello'],
          },
          correct_answer_display: 'Hello',
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000002',
          exercise_version_id: EX02_UUID,
          exercise_id: 'EX02',
          content_version: 1,
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          max_score: 10,
          normalized_response: 'is',
          feedback_es: 'Revisa el sujeto I.',
          explanation_es: 'Con I usamos am.',
          example_en: 'I am a student.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['student'],
          },
          correct_answer_display: null,
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000004',
          exercise_version_id: EX03_UUID,
          exercise_id: 'EX03',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 10,
          max_score: 10,
          normalized_response: 'Nice to meet you',
          feedback_es: '¡Orden perfecto!',
          explanation_es: 'Nice to meet you es la frase completa.',
          example_en: 'Nice to meet you, Ana.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['nice'],
          },
          correct_answer_display: 'Nice to meet you',
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000003',
          exercise_version_id: EX02_UUID,
          exercise_id: 'EX02',
          content_version: 1,
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          max_score: 10,
          normalized_response: 'are',
          feedback_es: 'Sigue intentando.',
          explanation_es: 'Con I usamos am.',
          example_en: 'I am a student.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['student'],
          },
          correct_answer_display: null,
        }),
      );

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={lessonPlayerService}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Saludar con naturalidad')).toBeInTheDocument();

    // Navigate to Practice section via Siguiente
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );
    expect(
      screen.getByRole('heading', { name: 'Práctica guiada' }),
    ).toBeInTheDocument();

    // Verify PR #21 minor notes: MC prompt has no lang="en", FITB displays prompt above stimulus
    const mcPromptEl = screen.getByText('_____, I am Ana.');
    expect(mcPromptEl).not.toHaveAttribute('lang', 'en');
    expect(
      screen.getByText('Completa con el verbo correcto.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: es.catalog.lessonPlayer.practice.submitButton,
      }),
    ).toBeNull();

    // 1. Multiple Choice
    fireEvent.click(screen.getByRole('radio', { name: 'Hello' }));

    // 2. Fill in the blank (1st incorrect attempt -> almost)
    const input = screen.getByLabelText(
      es.catalog.lessonPlayer.practice.fillBlankLabel,
    );
    fireEvent.change(input, { target: { value: 'is' } });

    // 3. Word ordering (100% by buttons)
    fireEvent.click(screen.getByRole('button', { name: 'Nice' }));
    fireEvent.click(screen.getByRole('button', { name: 'to' }));
    fireEvent.click(screen.getByRole('button', { name: 'meet' }));
    fireEvent.click(screen.getByRole('button', { name: 'you' }));

    // Submit entire practice batch
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );

    expect(await screen.findByText('¡Excelente!')).toBeInTheDocument();
    expect(screen.getByText('Hello es el saludo estándar.')).toBeInTheDocument();
    expect(
      screen.getByText(es.catalog.lessonPlayer.practice.feedbackTones.almost),
    ).toBeInTheDocument();
    expect(screen.getByText('¡Orden perfecto!')).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenNthCalledWith(3, {
      exerciseVersionId: EX03_UUID,
      exerciseType: 'word_ordering',
      response: { ordered_tokens: ['Nice', 'to', 'meet', 'you'] },
    });

    // 2nd incorrect attempt on EX02 -> review_point (without re-submitting EX01/EX03)
    fireEvent.change(input, { target: { value: 'are' } });
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitCorrectionsButton,
      }),
    );

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.feedbackTones.review_point,
      ),
    ).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenCalledTimes(4);
  });

  it('shows error state with Retry button on network failure and recovers', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');

    const getPublishedLesson = vi
      .fn<LessonPlayerService['getPublishedLesson']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(createSuccessResult(createSampleLoadedLesson()));

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{ getPublishedLesson }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByText(es.catalog.errors.NETWORK_ERROR),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.errorRetryLabel }),
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();
  });

  it('displays visible alert in AppShell when signOut fails', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');

    render(
      <App
        authService={createAuthenticatedAuthService({
          signOut: async () => createErrorResult('NETWORK_ERROR', true),
        })}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(createSampleLoadedLesson()),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: es.navigation.signOutButton }),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: es.navigation.signOutButton }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      es.signOutError,
    );
  });

  it('handles INCOMPLETE_REQUIRED_EXERCISES with go-to-practice, network retry, and successful completion', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');

    const completeLessonMock = vi
      .fn<LessonProgressService['completeLesson']>()
      .mockResolvedValueOnce(
        createErrorResult('INCOMPLETE_REQUIRED_EXERCISES', false),
      )
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(
        createSuccessResult({
          lesson_id: 'A1-U01-L01',
          lesson_version_id: VERSION_UUID,
          content_version: 1,
          status: 'completed',
          required_exercises_count: 3,
          submitted_exercises_count: 3,
          correct_exercises_count: 2,
          started_at: '2026-12-22T06:00:00.000Z',
          completed_at: '2026-12-22T06:10:00.000Z',
          completed_lesson_version_id: VERSION_UUID,
          completed_content_version: 1,
          already_completed: false,
        }),
      );

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(createSampleLoadedLesson()),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{ completeLesson: completeLessonMock }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();

    // Go to lesson_review section via index button
    fireEvent.click(
      screen.getByRole('button', { name: /3\. Cierre y reflexión/i }),
    );
    expect(
      screen.getByText(
        `${es.catalog.lessonPlayer.review.progressCountPrefix} 0 ${es.catalog.lessonPlayer.review.progressCountOf} 3`,
      ),
    ).toBeInTheDocument();

    // 1) Incomplete required exercises error -> offers button to go to practice
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.completeButton,
      }),
    );

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.review.completeErrors
          .INCOMPLETE_REQUIRED_EXERCISES,
      ),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.goToPracticeButton,
      }),
    );
    expect(
      screen.getByRole('heading', { name: 'Práctica guiada' }),
    ).toBeInTheDocument();

    // Return to lesson_review -> 2) Network error with Retry -> 3) Success
    fireEvent.click(
      screen.getByRole('button', { name: /3\. Cierre y reflexión/i }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.completeButton,
      }),
    );

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.review.completeErrors.NETWORK_ERROR,
      ),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.retryCompleteButton,
      }),
    );

    expect(
      await screen.findByText(es.catalog.lessonPlayer.review.completedBadge),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        es.catalog.lessonPlayer.review.completedSummaryDescription,
      ),
    ).toBeInTheDocument();
    expect(completeLessonMock).toHaveBeenCalledTimes(3);
    expect(completeLessonMock).toHaveBeenCalledWith(VERSION_UUID);

    // Free access to review sections remains open after completion
    fireEvent.click(
      screen.getByRole('button', { name: /1\. Objetivos de la lección/i }),
    );
    expect(screen.getByText('Saludar con naturalidad')).toBeInTheDocument();
  });

  it('shows non-retryable LESSON_LOCKED state with back-to-dashboard action and propagates userId', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L02');
    const getPublishedLesson = vi
      .fn<LessonPlayerService['getPublishedLesson']>()
      .mockResolvedValueOnce(createErrorResult('LESSON_LOCKED', false));

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{ getPublishedLesson }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', {
        name: es.catalog.lessonLockedTitle,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.catalog.errors.LESSON_LOCKED),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: es.catalog.errorRetryLabel }),
    ).toBeNull();
    expect(getPublishedLesson).toHaveBeenCalledWith('A1-U01-L02', 'user-1');

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.errorBackToDashboardLabel,
      }),
    );
    expect(adapter.getLocation().pathname).toBe('/');
  });

  it('renders reading, listening (with 0 audio elements), production rubric, and submits all 5 Phase 2 exercise types with post-correct evidence only', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L04');

    const EX_MATCH_UUID = '20000000-0000-4000-8000-000000000401';
    const EX_TRANS_UUID = '20000000-0000-4000-8000-000000000402';
    const EX_SHORT_UUID = '20000000-0000-4000-8000-000000000403';
    const EX_READ_UUID = '20000000-0000-4000-8000-000000000404';
    const EX_TF_UUID = '20000000-0000-4000-8000-000000000405';

    const exMatchPrompt = {
      exercise_id: 'A1-U01-L04-EX01',
      type: 'matching' as const,
      mvp_slice_compatible: false,
      instruction_es: 'Empareja cada saludo con su respuesta.',
      prompt: 'Une las frases:',
      left_items: [
        { id: 'L1', text: 'Where are you from?' },
        { id: 'L2', text: 'Nice to meet you.' },
      ],
      right_items: [
        { id: 'R1', text: 'Nice to meet you, too.' },
        { id: 'R2', text: "I'm from Colombia." },
      ],
      skill_tags: ['vocabulary'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium' as const,
      points: 2,
      content_version: 1,
    };

    const exTransPrompt = {
      exercise_id: 'A1-U01-L04-EX02',
      type: 'sentence_transformation' as const,
      mvp_slice_compatible: false,
      instruction_es: 'Reescribe en negativa.',
      prompt: 'Transforma a negativa:',
      stimulus: 'She is a designer.',
      input_hint_es: 'Usa forma completa o contracción.',
      skill_tags: ['grammar'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium' as const,
      points: 1,
      content_version: 1,
    };

    const exShortPrompt = {
      exercise_id: 'A1-U01-L04-EX03',
      type: 'short_answer' as const,
      mvp_slice_compatible: false,
      instruction_es: 'Escribe la respuesta corta negativa.',
      prompt: 'Responde que NO:',
      stimulus: 'Is Maria a doctor? — ___ (No)',
      input_hint_es: 'Usa she en la respuesta corta.',
      skill_tags: ['grammar'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium' as const,
      points: 1,
      content_version: 1,
    };

    const exReadPrompt = {
      exercise_id: 'A1-U01-L04-EX04',
      type: 'reading_comprehension' as const,
      mvp_slice_compatible: true,
      instruction_es: 'Responde según la lectura del foro.',
      prompt: '¿Cuál es la profesión de Mateo?',
      options: [
        { id: 'a', text: 'He is an engineer.' },
        { id: 'b', text: 'He is an architect.' },
      ],
      skill_tags: ['reading'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'easy' as const,
      points: 1,
      content_version: 1,
    };

    const exTfPrompt = {
      exercise_id: 'A1-U01-L04-EX05',
      type: 'true_false' as const,
      mvp_slice_compatible: false,
      instruction_es: 'Indica si la afirmación es verdadera o falsa.',
      prompt: 'Mei is a teacher.',
      options: [
        { id: 'true', text: 'True (Verdadero)' },
        { id: 'false', text: 'False (Falso)' },
      ],
      skill_tags: ['reading'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'easy' as const,
      points: 1,
      content_version: 1,
    };

    const phase2Lesson: LoadedLessonData = {
      lessonId: 'A1-U01-L04',
      unitId: 'A1-U01',
      unitTitleEs: 'Presentaciones y saludos',
      version: {
        id: '10000000-0000-4000-8000-000000000104',
        lesson_id: 'A1-U01-L04',
        version_number: 1,
        status: 'published',
        title_en: 'Reading & Welcome Forum',
        title_es: 'Lectura y foro de bienvenida',
        summary_es: 'Comprende presentaciones cortas.',
        estimated_minutes: 15,
        content_json: {
          prerequisites: ['A1-U01-L03'],
          learning_objectives: ['Extraer datos de perfiles cortos'],
          success_criteria: ['Identificar profesión y país'],
          skill_tags: ['reading'],
          grammar_tags: ['GRM-A1-02'],
          vocabulary_tags: ['VOC-A1-01'],
          function_tags: ['FUN-A1-01'],
          pronunciation_tags: ['PRO-A1-01'],
          sections: [
            {
              section_id: 'sec-read',
              cycle_stage: 'observe',
              type: 'reading',
              title_es: 'Lectura: Foro de bienvenida',
              reading_metadata: {
                source_marker: 'original_content',
                rights_status: 'original_academy_material',
                target_level: 'A1',
                level_rationale: 'Oraciones cortas con be.',
                word_count: 84,
                new_vocabulary_count: 3,
                comprehension_objectives: [
                  'Identificar el país y la profesión de los participantes.',
                ],
              },
              passage_title_en: 'Welcome to Our International Study Group!',
              passage_en:
                "Post 1 — Mateo:\nHello, everyone! I'm an architect.\n\nPost 2 — Mei:\nGood evening! I'm not a teacher; I'm a nurse.",
              glossary_es: [
                { en: 'everyone', es: 'todos / ustedes' },
                { en: 'beautiful', es: 'hermosa / bonita' },
              ],
            },
            {
              section_id: 'sec-listen',
              cycle_stage: 'observe',
              type: 'listening',
              title_es: 'Guion de bienvenida',
              asset_status: 'deferred_in_vertical_slice',
              fallback_note_es:
                'Lee este guion en voz alta siguiendo las marcas de acento.',
              audio_metadata: {
                audio_asset_id: null,
                planned_variety: 'US_international_clear',
                planned_speech_rate_wpm: 100,
                speakers: ['Host (female, US)', 'Guest (male, international)'],
              },
              transcript_en:
                "Host: Good morning! I'm Rachel.\nGuest: Hello, Rachel! My name is Bruno.",
              pronunciation_reading_cue_es:
                "Destaca las contracciones: I'm RAchel.",
            },
            {
              section_id: 'sec-prac-phase2',
              cycle_stage: 'practice',
              type: 'practice',
              title_es: 'Práctica integrada',
              exercises: [
                exMatchPrompt,
                exTransPrompt,
                exShortPrompt,
                exReadPrompt,
                exTfPrompt,
              ],
            },
            {
              section_id: 'sec-prod-rubric',
              cycle_stage: 'apply',
              type: 'production',
              title_es: 'Proyecto guiado con rúbrica',
              grading_mode: 'self_assessed_no_automated_ai_scoring',
              task_es: 'Preséntate y presenta a un compañero.',
              required_elements_es: ['Saludo inicial', 'Nombre y país'],
              model_response_en: "Hello! I'm Elena from Colombia.",
              model_response_es: '¡Hola! Soy Elena de Colombia.',
              rubric_self_assessment: [
                {
                  criterion_es: 'Sujetos obligatorios',
                  check_es: 'Todas mis oraciones incluyen sujeto explícito.',
                },
                {
                  criterion_es: 'Concordancia de be',
                  check_es: 'Usé correctamente am, is y are.',
                },
              ],
            },
          ],
        },
      },
      exercisesById: {
        'A1-U01-L04-EX01': {
          exerciseId: 'A1-U01-L04-EX01',
          exerciseVersionId: EX_MATCH_UUID,
          sortOrder: 1,
          versionNumber: 1,
          points: 2,
          prompt: exMatchPrompt,
        },
        'A1-U01-L04-EX02': {
          exerciseId: 'A1-U01-L04-EX02',
          exerciseVersionId: EX_TRANS_UUID,
          sortOrder: 2,
          versionNumber: 1,
          points: 1,
          prompt: exTransPrompt,
        },
        'A1-U01-L04-EX03': {
          exerciseId: 'A1-U01-L04-EX03',
          exerciseVersionId: EX_SHORT_UUID,
          sortOrder: 3,
          versionNumber: 1,
          points: 1,
          prompt: exShortPrompt,
        },
        'A1-U01-L04-EX04': {
          exerciseId: 'A1-U01-L04-EX04',
          exerciseVersionId: EX_READ_UUID,
          sortOrder: 4,
          versionNumber: 1,
          points: 1,
          prompt: exReadPrompt,
        },
        'A1-U01-L04-EX05': {
          exerciseId: 'A1-U01-L04-EX05',
          exerciseVersionId: EX_TF_UUID,
          sortOrder: 5,
          versionNumber: 1,
          points: 1,
          prompt: exTfPrompt,
        },
      },
      vocabularyById: {},
      priorAttemptsByExerciseId: {},
      lessonProgress: null,
    };

    const submitAttemptMock = vi
      .fn<ExerciseAttemptService['submitAttempt']>()
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000401',
          exercise_version_id: EX_MATCH_UUID,
          exercise_id: 'A1-U01-L04-EX01',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 2,
          max_score: 2,
          normalized_response: 'L1=R2;L2=R1',
          feedback_es: '¡Emparejamiento correcto!',
          explanation_es: 'Cada frase coincide con su respuesta natural.',
          example_en: "Where are you from? I'm from Colombia.",
          review_tags: {
            skill_tags: ['vocabulary'],
            grammar_tags: ['GRM-A1-02'],
            vocabulary_tags: ['VOC-A1-01'],
          },
          correct_answer_display: null,
          evidence_span_display: null,
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000402',
          exercise_version_id: EX_TRANS_UUID,
          exercise_id: 'A1-U01-L04-EX02',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 1,
          max_score: 1,
          normalized_response: "she isn't a designer",
          feedback_es: '¡Transformación correcta!',
          explanation_es: 'La forma negativa de is es is not / isn’t.',
          example_en: "She isn't a designer.",
          review_tags: {
            skill_tags: ['grammar'],
            grammar_tags: ['GRM-A1-02'],
            vocabulary_tags: ['VOC-A1-01'],
          },
          correct_answer_display: "She isn't a designer.",
          evidence_span_display: null,
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000403',
          exercise_version_id: EX_SHORT_UUID,
          exercise_id: 'A1-U01-L04-EX03',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 1,
          max_score: 1,
          normalized_response: "no, she isn't",
          feedback_es: '¡Respuesta corta correcta!',
          explanation_es: 'Usamos she para referirnos a Maria.',
          example_en: "No, she isn't.",
          review_tags: {
            skill_tags: ['grammar'],
            grammar_tags: ['GRM-A1-02'],
            vocabulary_tags: ['VOC-A1-01'],
          },
          correct_answer_display: "No, she isn't.",
          evidence_span_display: null,
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000404',
          exercise_version_id: EX_READ_UUID,
          exercise_id: 'A1-U01-L04-EX04',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 1,
          max_score: 1,
          normalized_response: 'b',
          feedback_es: '¡Comprensión lectora correcta!',
          explanation_es: 'Mateo menciona que es arquitecto en el Post 1.',
          example_en: "I'm an architect.",
          review_tags: {
            skill_tags: ['reading'],
            grammar_tags: ['GRM-A1-02'],
            vocabulary_tags: ['VOC-A1-01'],
          },
          correct_answer_display: 'He is an architect.',
          evidence_span_display: "I'm an architect.",
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000405',
          exercise_version_id: EX_TF_UUID,
          exercise_id: 'A1-U01-L04-EX05',
          content_version: 1,
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          max_score: 1,
          normalized_response: 'true',
          feedback_es: 'Revisa el Post 2 sobre Mei.',
          explanation_es: 'Mei aclara que no es profesora.',
          example_en: "I'm not a teacher; I'm a nurse.",
          review_tags: {
            skill_tags: ['reading'],
            grammar_tags: ['GRM-A1-02'],
            vocabulary_tags: ['VOC-A1-01'],
          },
          correct_answer_display: null,
          evidence_span_display: null,
        }),
      );

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(phase2Lesson),
        }}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        navigation={adapter}
      />,
    );

    // 1. Reading section: metadata (target_level, word_count), separated paragraphs, glossary
    expect(
      await screen.findByRole('heading', {
        name: 'Lectura y foro de bienvenida',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Nivel A1')).toBeInTheDocument();
    expect(screen.getByText('84 palabras')).toBeInTheDocument();
    expect(
      screen.getByText('Welcome to Our International Study Group!'),
    ).toBeInTheDocument();
    expect(screen.getByText(/Post 1 — Mateo:/i)).toBeInTheDocument();
    expect(screen.getByText(/Post 2 — Mei:/i)).toBeInTheDocument();
    expect(screen.getByText('everyone')).toBeInTheDocument();
    expect(screen.getByText('todos / ustedes')).toBeInTheDocument();

    // 2. Listening section: deferred badge, metadata, speaker lines, pronunciation cue, 0 <audio>
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );
    expect(
      screen.getByText(es.catalog.lessonPlayer.listening.audioDeferredBadge),
    ).toBeInTheDocument();
    expect(screen.getByText(/100 palabras\/min/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Host \(female, US\)/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Host')).toBeInTheDocument();
    expect(screen.getByText('Guest')).toBeInTheDocument();
    expect(
      screen.getByText("Good morning! I'm Rachel."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        es.catalog.lessonPlayer.listening.pronunciationCueLabel,
      ),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('audio')).toHaveLength(0);

    // 3. Practice section: all 5 new exercise types in batch mode
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );

    expect(
      screen.queryByRole('button', {
        name: es.catalog.lessonPlayer.practice.submitButton,
      }),
    ).toBeNull();

    // 3a. Matching
    fireEvent.change(screen.getByLabelText('Where are you from?'), {
      target: { value: 'R2' },
    });
    fireEvent.change(screen.getByLabelText('Nice to meet you.'), {
      target: { value: 'R1' },
    });

    // 3b. Sentence transformation
    fireEvent.change(
      screen.getByLabelText(
        es.catalog.lessonPlayer.practice.sentenceTransformationLabel,
      ),
      { target: { value: "She isn't a designer." } },
    );

    // 3c. Short answer
    fireEvent.change(
      screen.getByLabelText(
        es.catalog.lessonPlayer.practice.shortAnswerLabel,
      ),
      { target: { value: "No, she isn't." } },
    );

    // 3d. Reading comprehension (correct -> shows evidence_span_display)
    expect(
      screen.getByText(
        es.catalog.lessonPlayer.practice.exerciseTypeBadges
          .reading_comprehension,
      ),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('radio', { name: 'He is an architect.' }),
    );

    // 3e. True/False (incorrect -> does NOT add another evidence_span_display)
    expect(
      screen.getByText(
        es.catalog.lessonPlayer.practice.exerciseTypeBadges.true_false,
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'True (Verdadero)' }));

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );

    expect(
      await screen.findByText('¡Emparejamiento correcto!'),
    ).toBeInTheDocument();
    expect(screen.getByText('¡Transformación correcta!')).toBeInTheDocument();
    expect(screen.getByText('¡Respuesta corta correcta!')).toBeInTheDocument();
    expect(
      screen.getByText('¡Comprensión lectora correcta!'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).toBeInTheDocument();
    expect(screen.getByText("“I'm an architect.”")).toBeInTheDocument();
    expect(screen.getByText('Revisa el Post 2 sobre Mei.')).toBeInTheDocument();
    expect(
      screen.getAllByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).toHaveLength(1);

    expect(submitAttemptMock).toHaveBeenNthCalledWith(1, {
      exerciseVersionId: EX_MATCH_UUID,
      exerciseType: 'matching',
      response: { pairs: { L1: 'R2', L2: 'R1' } },
    });
    expect(submitAttemptMock).toHaveBeenNthCalledWith(2, {
      exerciseVersionId: EX_TRANS_UUID,
      exerciseType: 'sentence_transformation',
      response: { text: "She isn't a designer." },
    });
    expect(submitAttemptMock).toHaveBeenNthCalledWith(3, {
      exerciseVersionId: EX_SHORT_UUID,
      exerciseType: 'short_answer',
      response: { text: "No, she isn't." },
    });
    expect(submitAttemptMock).toHaveBeenNthCalledWith(4, {
      exerciseVersionId: EX_READ_UUID,
      exerciseType: 'reading_comprehension',
      response: { selected_option_id: 'b' },
    });
    expect(submitAttemptMock).toHaveBeenNthCalledWith(5, {
      exerciseVersionId: EX_TF_UUID,
      exerciseType: 'true_false',
      response: { selected_option_id: 'true' },
    });

    // 4. Production section with rubric_self_assessment
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );
    expect(
      screen.getByText(es.catalog.lessonPlayer.production.rubricTitle),
    ).toBeInTheDocument();
    expect(screen.getByText('Sujetos obligatorios')).toBeInTheDocument();
    const rubricCheckboxes = screen.getAllByRole('checkbox');
    expect(rubricCheckboxes).toHaveLength(2);
    fireEvent.click(rubricCheckboxes[0]!);
    expect(rubricCheckboxes[0]).toBeChecked();
  });

  it('renders interactive string[] rubric_self_assessment items used in A2-U01-L05 and B1-U01-L05', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A2-U01-L05');
    const baseLesson = createSampleLoadedLesson();
    const lessonWithStringRubric: LoadedLessonData = {
      ...baseLesson,
      lessonId: 'A2-U01-L05',
      unitId: 'A2-U01',
      unitTitleEs: 'Experiencias pasadas',
      version: {
        ...baseLesson.version,
        lesson_id: 'A2-U01-L05',
        title_en: 'Telling a Short Past Story & Unit Consolidation',
        title_es: 'Contar una anécdota breve y consolidación de la unidad',
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'A2-U01-L05-S06',
              cycle_stage: 'apply',
              type: 'production',
              title_es: 'Proyecto de unidad: Mi experiencia pasada memorable',
              grading_mode: 'self_assessed_no_automated_ai_scoring',
              task_es: 'Redacta un relato breve de 65 a 80 palabras en pasado.',
              required_elements_es: ['Dónde estuviste y cómo fue el lugar.'],
              model_response_en: 'Last month I visited a mountain town.',
              model_response_es: 'El mes pasado visité un pueblo de montaña.',
              rubric_self_assessment: [
                "¿Usé correctamente was/were y there was/were sin añadir 'did'?",
                '¿Devolví el verbo a forma base en mis negativas con didn’t?',
              ],
            },
          ],
        },
      },
      exercisesById: {},
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(lessonWithStringRubric),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByText(es.catalog.lessonPlayer.production.rubricTitle),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "¿Usé correctamente was/were y there was/were sin añadir 'did'?",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        '¿Devolví el verbo a forma base en mis negativas con didn’t?',
      ),
    ).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).not.toBeChecked();
    fireEvent.click(checkboxes[0]!);
    expect(checkboxes[0]).toBeChecked();
    fireEvent.click(checkboxes[1]!);
    expect(checkboxes[1]).toBeChecked();
  });

  it('shows minimum 80 % accuracy requirement, handles INSUFFICIENT_CORRECT_EXERCISES with go-to-practice, and completes after answering correctly (T-24)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const baseLesson = createSampleLoadedLesson();
    const loadedLesson: LoadedLessonData = {
      ...baseLesson,
      priorAttemptsByExerciseId: {
        EX01: {
          exerciseId: 'EX01',
          exerciseVersionId: EX01_UUID,
          isCorrect: false,
          hasEverBeenCorrect: true,
          outcome: 'incorrect',
          score: 0,
          maxScore: 10,
          feedbackEs: 'Segundo intento incorrecto.',
          submittedAt: '2026-12-29T01:05:00.000Z',
          attemptsCount: 2,
        },
        EX02: {
          exerciseId: 'EX02',
          exerciseVersionId: EX02_UUID,
          isCorrect: false,
          hasEverBeenCorrect: false,
          outcome: 'incorrect',
          score: 0,
          maxScore: 10,
          feedbackEs: 'Revisa el verbo.',
          submittedAt: '2026-12-29T01:06:00.000Z',
          attemptsCount: 1,
        },
        EX03: {
          exerciseId: 'EX03',
          exerciseVersionId: EX03_UUID,
          isCorrect: true,
          hasEverBeenCorrect: true,
          outcome: 'correct',
          score: 10,
          maxScore: 10,
          feedbackEs: '¡Orden perfecto!',
          submittedAt: '2026-12-29T01:07:00.000Z',
          attemptsCount: 1,
        },
      },
      lessonProgress: {
        lessonId: 'A1-U01-L01',
        lessonVersionId: VERSION_UUID,
        contentVersion: 1,
        status: 'in_progress',
        requiredExercisesCount: 3,
        submittedExercisesCount: 3,
        correctExercisesCount: 2,
        startedAt: '2026-12-29T01:00:00.000Z',
        lastActivityAt: '2026-12-29T01:07:00.000Z',
        completedAt: null,
        completedLessonVersionId: null,
        completedContentVersion: null,
      },
    };

    const submitAttemptMock = vi
      .fn<ExerciseAttemptService['submitAttempt']>()
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000099',
          exercise_version_id: EX02_UUID,
          exercise_id: 'EX02',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 10,
          max_score: 10,
          normalized_response: 'am',
          feedback_es: '¡Correcto con I am!',
          explanation_es: 'Con I usamos am.',
          example_en: 'I am a student.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['student'],
          },
          correct_answer_display: 'am',
        }),
      );

    const completeLessonMock = vi
      .fn<LessonProgressService['completeLesson']>()
      .mockResolvedValueOnce(
        createErrorResult('INSUFFICIENT_CORRECT_EXERCISES', false),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          lesson_id: 'A1-U01-L01',
          lesson_version_id: VERSION_UUID,
          content_version: 1,
          status: 'completed',
          required_exercises_count: 3,
          submitted_exercises_count: 3,
          correct_exercises_count: 3,
          started_at: '2026-12-29T01:00:00.000Z',
          completed_at: '2026-12-29T01:10:00.000Z',
          completed_lesson_version_id: VERSION_UUID,
          completed_content_version: 1,
          already_completed: false,
        }),
      );

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(loadedLesson),
        }}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        lessonProgressService={{ completeLesson: completeLessonMock }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();

    // Ir al cierre y comprobar contador de enviados + línea de aciertos mínimos (80 %)
    fireEvent.click(
      screen.getByRole('button', { name: /3\. Cierre y reflexión/i }),
    );
    expect(
      screen.getByText(
        `${es.catalog.lessonPlayer.review.progressCountPrefix} 3 ${es.catalog.lessonPlayer.review.progressCountOf} 3`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `${es.catalog.lessonPlayer.review.correctProgressCountPrefix} 2 ${es.catalog.lessonPlayer.review.progressCountOf} 3 (${es.catalog.lessonPlayer.review.minAccuracyRequirementPrefix} 3 · 80 % ${es.catalog.lessonPlayer.review.minAccuracyRequirementSuffix})`,
      ),
    ).toBeInTheDocument();

    // Intentar finalizar con 2/3 (< 80 %) -> alerta + botón Ir a la sección de práctica
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.completeButton,
      }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      es.catalog.lessonPlayer.review.completeErrors
        .INSUFFICIENT_CORRECT_EXERCISES,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.goToPracticeButton,
      }),
    );
    expect(
      screen.getByRole('heading', { name: 'Práctica guiada' }),
    ).toBeInTheDocument();

    // Corregir EX02 en práctica (EX01 y EX03 ya están bloqueadas como Acertada) -> actualiza contador y limpia error
    const input = screen.getByLabelText(
      es.catalog.lessonPlayer.practice.fillBlankLabel,
    );
    fireEvent.change(input, { target: { value: 'am' } });
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitCorrectionsButton,
      }),
    );

    expect(await screen.findByText('¡Correcto con I am!')).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenCalledTimes(1);

    // Volver al cierre: contador ahora marca 3 de 3, error limpiado y finalización exitosa
    fireEvent.click(
      screen.getByRole('button', { name: /3\. Cierre y reflexión/i }),
    );
    expect(
      screen.queryByText(
        es.catalog.lessonPlayer.review.completeErrors
          .INSUFFICIENT_CORRECT_EXERCISES,
      ),
    ).toBeNull();
    expect(
      screen.getByText(
        `${es.catalog.lessonPlayer.review.correctProgressCountPrefix} 3 ${es.catalog.lessonPlayer.review.progressCountOf} 3 (${es.catalog.lessonPlayer.review.minAccuracyRequirementPrefix} 3 · 80 % ${es.catalog.lessonPlayer.review.minAccuracyRequirementSuffix})`,
      ),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.review.completeButton,
      }),
    );

    expect(
      await screen.findByText(es.catalog.lessonPlayer.review.completedBadge),
    ).toBeInTheDocument();
    expect(completeLessonMock).toHaveBeenCalledTimes(2);
  });

  it('does not inherit v1 correctExercisesCount when lessonProgress belongs to a retired version (T-24)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const baseLesson = createSampleLoadedLesson();
    const v2Lesson: LoadedLessonData = {
      ...baseLesson,
      version: {
        ...baseLesson.version,
        id: '10000000-0000-4000-8000-000000000199',
        version_number: 2,
      },
      priorAttemptsByExerciseId: {},
      lessonProgress: {
        lessonId: 'A1-U01-L01',
        lessonVersionId: VERSION_UUID,
        contentVersion: 1,
        status: 'in_progress',
        requiredExercisesCount: 3,
        submittedExercisesCount: 3,
        correctExercisesCount: 3,
        startedAt: '2026-12-20T01:00:00.000Z',
        lastActivityAt: '2026-12-20T01:07:00.000Z',
        completedAt: null,
        completedLessonVersionId: null,
        completedContentVersion: null,
      },
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(v2Lesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /3\. Cierre y reflexión/i }),
    );
    expect(
      screen.getByText(
        `${es.catalog.lessonPlayer.review.correctProgressCountPrefix} 0 ${es.catalog.lessonPlayer.review.progressCountOf} 3 (${es.catalog.lessonPlayer.review.minAccuracyRequirementPrefix} 3 · 80 % ${es.catalog.lessonPlayer.review.minAccuracyRequirementSuffix})`,
      ),
    ).toBeInTheDocument();
  });

  it('validates missing exercises locally before calling submitAttempt (T-25)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const submitAttemptMock = vi.fn<ExerciseAttemptService['submitAttempt']>();

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(createSampleLoadedLesson()),
        }}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );

    // Responder solo el 1.er ejercicio y pulsar "Revisar respuestas"
    fireEvent.click(screen.getByRole('radio', { name: 'Hello' }));
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      `${es.catalog.lessonPlayer.practice.batch.missingValidationPrefix} 2 ${es.catalog.lessonPlayer.practice.batch.missingValidationPlural}`,
    );
    expect(submitAttemptMock).not.toHaveBeenCalled();
  });

  it('locks correct exercises and submits only failed exercises on correction round until passing >= 80 % (T-25)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const submitAttemptMock = vi
      .fn<ExerciseAttemptService['submitAttempt']>()
      // Ronda 1: EX01 correcto, EX02 incorrecto, EX03 incorrecto (1/3 < 80 %)
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000501',
          exercise_version_id: EX01_UUID,
          exercise_id: 'EX01',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 10,
          max_score: 10,
          normalized_response: 'a',
          feedback_es: '¡Saludo correcto!',
          explanation_es: 'Hello es el saludo estándar.',
          example_en: 'Hello, I am Ana.',
          review_tags: {
            skill_tags: ['reading'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['hello'],
          },
          correct_answer_display: 'Hello',
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000502',
          exercise_version_id: EX02_UUID,
          exercise_id: 'EX02',
          content_version: 1,
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          max_score: 10,
          normalized_response: 'is',
          feedback_es: 'Revisa el verbo para I.',
          explanation_es: 'Con I usamos am.',
          example_en: 'I am a student.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['student'],
          },
          correct_answer_display: null,
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000503',
          exercise_version_id: EX03_UUID,
          exercise_id: 'EX03',
          content_version: 1,
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          max_score: 10,
          normalized_response: 'you meet to Nice',
          feedback_es: 'Revisa el orden de la frase.',
          explanation_es: 'El orden natural es Nice to meet you.',
          example_en: 'Nice to meet you, Ana.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['nice'],
          },
          correct_answer_display: null,
        }),
      )
      // Ronda 2 (solo EX02 y EX03): ambos correctos (3/3 >= 80 %)
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000504',
          exercise_version_id: EX02_UUID,
          exercise_id: 'EX02',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 10,
          max_score: 10,
          normalized_response: 'am',
          feedback_es: '¡Correcto con I am!',
          explanation_es: 'Con I usamos am.',
          example_en: 'I am a student.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['student'],
          },
          correct_answer_display: 'am',
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000505',
          exercise_version_id: EX03_UUID,
          exercise_id: 'EX03',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 10,
          max_score: 10,
          normalized_response: 'Nice to meet you',
          feedback_es: '¡Orden perfecto!',
          explanation_es: 'El orden natural es Nice to meet you.',
          example_en: 'Nice to meet you, Ana.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['nice'],
          },
          correct_answer_display: 'Nice to meet you',
        }),
      );

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(createSampleLoadedLesson()),
        }}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );

    // Ronda 1: responder los 3
    fireEvent.click(screen.getByRole('radio', { name: 'Hello' }));
    const fitbInput = screen.getByLabelText(
      es.catalog.lessonPlayer.practice.fillBlankLabel,
    );
    fireEvent.change(fitbInput, { target: { value: 'is' } });
    fireEvent.click(screen.getByRole('button', { name: 'you' }));
    fireEvent.click(screen.getByRole('button', { name: 'meet' }));
    fireEvent.click(screen.getByRole('button', { name: 'to' }));
    fireEvent.click(screen.getByRole('button', { name: 'Nice' }));

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.batch.firstFailBadge,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(
        es.catalog.lessonPlayer.practice.batch.lockedCorrectBadge,
      ),
    ).toHaveLength(1);
    expect(screen.getByRole('radio', { name: 'Hello' })).toBeDisabled();
    expect(submitAttemptMock).toHaveBeenCalledTimes(3);

    // Ronda 2: corregir solo EX02 y EX03
    fireEvent.change(fitbInput, { target: { value: 'am' } });
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.wordOrderingClear,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Nice' }));
    fireEvent.click(screen.getByRole('button', { name: 'to' }));
    fireEvent.click(screen.getByRole('button', { name: 'meet' }));
    fireEvent.click(screen.getByRole('button', { name: 'you' }));

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitCorrectionsButton,
      }),
    );

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.batch.passedBadge,
      ),
    ).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenCalledTimes(5);
    expect(submitAttemptMock).toHaveBeenNthCalledWith(4, {
      exerciseVersionId: EX02_UUID,
      exerciseType: 'fill_in_the_blank',
      response: { text: 'am' },
    });
    expect(submitAttemptMock).toHaveBeenNthCalledWith(5, {
      exerciseVersionId: EX03_UUID,
      exerciseType: 'word_ordering',
      response: { ordered_tokens: ['Nice', 'to', 'meet', 'you'] },
    });
  });

  it('shows empathetic recommendation after 2 consecutive failed rounds (< 80 %) with restart and go-to-explanation actions (T-25 Option A)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');

    const incorrectResult = (
      attemptId: string,
      exerciseVersionId: string,
      exerciseId: string,
    ) =>
      createSuccessResult({
        attempt_id: attemptId,
        exercise_version_id: exerciseVersionId,
        exercise_id: exerciseId,
        content_version: 1,
        is_correct: false,
        outcome: 'incorrect' as const,
        score: 0,
        max_score: 10,
        normalized_response: 'wrong',
        feedback_es: 'Intenta de nuevo.',
        explanation_es: 'Revisa la explicación de la lección.',
        example_en: 'Hello, I am Ana.',
        review_tags: {
          skill_tags: ['reading'],
          grammar_tags: ['greetings'],
          vocabulary_tags: ['hello'],
        },
        correct_answer_display: null,
      });

    const submitAttemptMock = vi
      .fn<ExerciseAttemptService['submitAttempt']>()
      // Ronda 1: 3 fallos
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000601',
          EX01_UUID,
          'EX01',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000602',
          EX02_UUID,
          'EX02',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000603',
          EX03_UUID,
          'EX03',
        ),
      )
      // Ronda 2: 3 fallos -> 2 fallos seguidos (< 80 %)
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000604',
          EX01_UUID,
          'EX01',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000605',
          EX02_UUID,
          'EX02',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000606',
          EX03_UUID,
          'EX03',
        ),
      );

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(createSampleLoadedLesson()),
        }}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: '¡Hola! Saludos' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );

    // Completar los 3 ejercicios con respuestas incorrectas
    fireEvent.click(screen.getByRole('radio', { name: 'Goodbye' }));
    const fitbInput = screen.getByLabelText(
      es.catalog.lessonPlayer.practice.fillBlankLabel,
    );
    fireEvent.change(fitbInput, { target: { value: 'is' } });
    fireEvent.click(screen.getByRole('button', { name: 'you' }));
    fireEvent.click(screen.getByRole('button', { name: 'meet' }));
    fireEvent.click(screen.getByRole('button', { name: 'to' }));
    fireEvent.click(screen.getByRole('button', { name: 'Nice' }));

    // Ronda 1 fallida -> todavía NO muestra recomendación de reinicio
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );
    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.batch.firstFailBadge,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        es.catalog.lessonPlayer.practice.batch.secondFailTitle,
      ),
    ).toBeNull();

    // Ronda 2 fallida -> aparece aviso empático Opción A (sin bloquear)
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );
    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.batch.secondFailTitle,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    ).toBeEnabled();

    // Probar "Repasar explicación" -> vuelve a sección 1 (Objetivos)
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.goToExplanationButton,
      }),
    );
    expect(
      screen.getByRole('heading', { name: 'Objetivos de la lección' }),
    ).toBeInTheDocument();

    // Volver a práctica, repetir 2 fallos para probar "Reiniciar práctica desde cero"
    submitAttemptMock
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000607',
          EX01_UUID,
          'EX01',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000608',
          EX02_UUID,
          'EX02',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000609',
          EX03_UUID,
          'EX03',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000610',
          EX01_UUID,
          'EX01',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000611',
          EX02_UUID,
          'EX02',
        ),
      )
      .mockResolvedValueOnce(
        incorrectResult(
          '30000000-0000-4000-8000-000000000612',
          EX03_UUID,
          'EX03',
        ),
      );

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Goodbye' }));
    fireEvent.change(
      screen.getByLabelText(es.catalog.lessonPlayer.practice.fillBlankLabel),
      { target: { value: 'is' } },
    );
    fireEvent.click(screen.getByRole('button', { name: 'you' }));
    fireEvent.click(screen.getByRole('button', { name: 'meet' }));
    fireEvent.click(screen.getByRole('button', { name: 'to' }));
    fireEvent.click(screen.getByRole('button', { name: 'Nice' }));

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );
    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.batch.firstFailBadge,
      ),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );
    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.batch.secondFailTitle,
      ),
    ).toBeInTheDocument();

    // Pulsar "Reiniciar práctica desde cero" limpia el estado y borradores
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.restartPracticeButton,
      }),
    );
    expect(
      screen.queryByText(
        es.catalog.lessonPlayer.practice.batch.secondFailTitle,
      ),
    ).toBeNull();
    expect(
      screen.getByLabelText(es.catalog.lessonPlayer.practice.fillBlankLabel),
    ).toHaveValue('');
    expect(screen.getByRole('radio', { name: 'Goodbye' })).not.toBeChecked();
  });

  it('requires minimum production draft and all checklist items to advance in incomplete lessons, preserving draft/checks when navigating back (T-26)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const baseLesson = createSampleLoadedLesson();
    const lessonWithProduction: LoadedLessonData = {
      ...baseLesson,
      lessonProgress: null,
      version: {
        ...baseLesson.version,
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'understand',
              type: 'objectives',
              title_es: 'Objetivos de la lección',
              items_es: ['Presentarte con claridad.'],
            },
            {
              section_id: 'S02',
              cycle_stage: 'apply',
              type: 'production',
              title_es: 'Aplicación guiada',
              grading_mode: 'self_assessed_no_automated_ai_scoring',
              task_es: 'Escribe una breve presentación personal en inglés.',
              required_elements_es: ['Saludo', 'Nombre y país'],
              model_response_en: 'Hello, my name is Ana and I am from Peru.',
              model_response_es: 'Hola, me llamo Ana y soy de Perú.',
              self_assessment_checklist_es: [
                'Incluí un saludo apropiado en inglés.',
                'Presenté mi nombre y país correctamente.',
              ],
            },
            {
              section_id: 'S03',
              cycle_stage: 'reflect',
              type: 'lesson_review',
              title_es: 'Cierre y reflexión',
              summary_points_es: ['Ya sabes presentarte en inglés.'],
              reflection_prompt_es: '¿Qué frase te resultó más útil?',
              smart_review_seed_items: [],
            },
          ],
        },
      },
      exercisesById: {},
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(lessonWithProduction),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Objetivos de la lección' }),
    ).toBeInTheDocument();

    // En la barra lateral, Cierre y reflexión está bloqueada porque sigue a producción incompleta
    const reviewNavButton = screen.getByRole('button', {
      name: '3. Cierre y reflexión',
    });
    expect(reviewNavButton).toBeDisabled();

    // Avanzamos a Aplicación guiada (permitido porque está en índice <= firstIncompleteProductionIndex)
    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Aplicación guiada' }),
    ).toBeInTheDocument();

    const nextButton = screen.getByRole('button', {
      name: es.catalog.lessonPlayer.nextSection,
    });
    expect(nextButton).toBeDisabled();
    expect(reviewNavButton).toBeDisabled();
    expect(
      screen.getByText(es.catalog.lessonPlayer.production.gatePendingBadge),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.catalog.lessonPlayer.production.lockedNextHint),
    ).toBeInTheDocument();

    const draftTextarea = screen.getByLabelText(
      es.catalog.lessonPlayer.production.draftLabel,
    );

    // Borrador solo espacios y NBSP mantiene el bloqueo
    fireEvent.change(draftTextarea, {
      target: { value: '     \u00A0\u00A0\u00A0\u00A0     \u00A0\u00A0\u00A0\u00A0     ' },
    });
    expect(nextButton).toBeDisabled();

    // Borrador demasiado corto mantiene el bloqueo
    fireEvent.change(draftTextarea, { target: { value: 'Hi I am Ana' } });
    expect(nextButton).toBeDisabled();

    // Borrador válido (>= 20 chars y >= 4 palabras), pero sin todas las casillas marcadas
    const validDraft = 'Hello, my name is Carlos and I am from Mexico.';
    fireEvent.change(draftTextarea, { target: { value: validDraft } });
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(2);
    fireEvent.click(checkboxes[0]!);
    expect(checkboxes[0]).toBeChecked();
    expect(nextButton).toBeDisabled();
    expect(reviewNavButton).toBeDisabled();

    // Volver a la sección anterior y regresar conserva el borrador y la casilla marcada
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.previousSection,
      }),
    );
    expect(
      screen.getByRole('heading', { name: 'Objetivos de la lección' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Aplicación guiada' }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(es.catalog.lessonPlayer.production.draftLabel),
    ).toHaveValue(validDraft);
    const restoredCheckboxes = screen.getAllByRole('checkbox');
    expect(restoredCheckboxes[0]).toBeChecked();
    expect(restoredCheckboxes[1]).not.toBeChecked();

    // Al marcar la última casilla se habilitan Siguiente y Cierre y reflexión
    fireEvent.click(restoredCheckboxes[1]!);
    expect(
      screen.getByText(es.catalog.lessonPlayer.production.gateReadyBadge),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    ).toBeEnabled();
    expect(
      screen.getByRole('button', { name: '3. Cierre y reflexión' }),
    ).toBeEnabled();

    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Cierre y reflexión' }),
    ).toBeInTheDocument();
  });

  it('keeps free navigation across production sections when the lesson is already completed (T-26)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const baseLesson = createSampleLoadedLesson();
    const completedLessonWithProduction: LoadedLessonData = {
      ...baseLesson,
      lessonProgress: {
        lessonId: 'A1-U01-L01',
        lessonVersionId: baseLesson.version.id,
        contentVersion: baseLesson.version.version_number,
        status: 'completed',
        requiredExercisesCount: 3,
        submittedExercisesCount: 3,
        correctExercisesCount: 3,
        startedAt: '2026-12-28T09:50:00.000Z',
        completedAt: '2026-12-28T10:00:00.000Z',
        completedLessonVersionId: baseLesson.version.id,
        completedContentVersion: baseLesson.version.version_number,
        lastActivityAt: '2026-12-28T10:00:00.000Z',
      },
      version: {
        ...baseLesson.version,
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'apply',
              type: 'production',
              title_es: 'Aplicación guiada',
              grading_mode: 'self_assessed_no_automated_ai_scoring',
              task_es: 'Escribe una breve presentación personal en inglés.',
              required_elements_es: ['Saludo', 'Nombre y país'],
              model_response_en: 'Hello, my name is Ana and I am from Peru.',
              model_response_es: 'Hola, me llamo Ana y soy de Perú.',
              self_assessment_checklist_es: [
                'Incluí un saludo apropiado en inglés.',
              ],
            },
            {
              section_id: 'S02',
              cycle_stage: 'reflect',
              type: 'lesson_review',
              title_es: 'Cierre y reflexión',
              summary_points_es: ['Ya sabes presentarte en inglés.'],
              reflection_prompt_es: '¿Qué frase te resultó más útil?',
              smart_review_seed_items: [],
            },
          ],
        },
      },
      exercisesById: {},
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(completedLessonWithProduction),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Aplicación guiada' }),
    ).toBeInTheDocument();

    // Repaso libre: sin requisito de bloqueo ni borrador obligatorio
    expect(
      screen.queryByText(es.catalog.lessonPlayer.production.gateTitle),
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    ).toBeEnabled();
    expect(
      screen.getByRole('button', { name: '2. Cierre y reflexión' }),
    ).toBeEnabled();

    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Cierre y reflexión' }),
    ).toBeInTheDocument();
  });

  it('plays listening transcript with suggested WPM rate, highlights active line, toggles transcript, and stops on section change (T-28)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L04');
    const baseLesson = createSampleLoadedLesson();
    const listeningLesson: LoadedLessonData = {
      ...baseLesson,
      lessonId: 'A1-U01-L04',
      version: {
        ...baseLesson.version,
        lesson_id: 'A1-U01-L04',
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'observe',
              type: 'listening',
              title_es: 'Escucha guiada en clase',
              asset_status: 'deferred_in_vertical_slice',
              fallback_note_es:
                'Escucha cada línea y repite cuidando la entonación.',
              audio_metadata: {
                audio_asset_id: null,
                planned_variety: 'en-US',
                planned_speech_rate_wpm: 100,
                speakers: ['Host (female, US)', 'Guest (male, US)'],
              },
              transcript_en:
                "Host: Good morning! I'm Rachel.\nGuest: Hi Rachel! Nice to meet you.",
              pronunciation_reading_cue_es:
                'Pronuncia la contracción I’m con naturalidad.',
            },
            {
              section_id: 'S02',
              cycle_stage: 'understand',
              type: 'objectives',
              title_es: 'Objetivos finales',
              items_es: ['Consolidar saludos'],
            },
          ],
        },
      },
      exercisesById: {},
    };

    let lastCallbacks: SpeechPlaybackCallbacks | undefined;
    const speakSegmentsMock = vi.fn<SpeechAudioService['speakSegments']>(
      (segments, _options, callbacks) => {
        lastCallbacks = callbacks;
        const first = segments[0];
        if (first) {
          callbacks?.onSegmentStart?.(0, first.id);
        }
        return true;
      },
    );
    const pauseMock = vi.fn();
    const resumeMock = vi.fn();
    const stopMock = vi.fn();
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments: speakSegmentsMock,
      pause: pauseMock,
      resume: resumeMock,
      stop: stopMock,
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(listeningLesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={supportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Escucha guiada en clase' }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('audio')).toHaveLength(0);

    // Default suggested speed for 100 wpm is 0.75x
    expect(screen.getByRole('button', { name: '0.75x' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Click Escuchar -> speaks with rate 0.75 and highlights line 0
    fireEvent.click(
      screen.getByRole('button', { name: es.audio.playButton }),
    );
    expect(speakSegmentsMock).toHaveBeenCalledTimes(1);
    expect(speakSegmentsMock).toHaveBeenCalledWith(
      [
        {
          id: 'S01-line-0',
          text: "Good morning! I'm Rachel.",
          speaker: 'Host',
          voiceVariant: 'default',
        },
        {
          id: 'S01-line-1',
          text: 'Hi Rachel! Nice to meet you.',
          speaker: 'Guest',
          voiceVariant: 'alt',
        },
      ],
      { accent: 'en-US', rate: 0.75 },
      expect.any(Object),
    );

    const activeLineEl = screen
      .getByText("Good morning! I'm Rachel.")
      .closest('[data-active-audio="true"]');
    expect(activeLineEl).not.toBeNull();
    expect(activeLineEl).toHaveClass('border-border-accent', 'bg-surface-card');
    expect(lastCallbacks).toBeDefined();

    // Pause and resume
    fireEvent.click(
      screen.getByRole('button', { name: es.audio.pauseButton }),
    );
    expect(pauseMock).toHaveBeenCalledTimes(1);
    fireEvent.click(
      screen.getByRole('button', { name: es.audio.resumeButton }),
    );
    expect(resumeMock).toHaveBeenCalledTimes(1);

    // Toggle transcript visibility off and back on
    const toggleTranscriptBtn = screen.getByRole('button', {
      name: es.catalog.lessonPlayer.listening.hideTranscriptButton,
    });
    expect(toggleTranscriptBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggleTranscriptBtn);
    expect(
      screen.queryByText("Good morning! I'm Rachel."),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        es.catalog.lessonPlayer.listening.transcriptHiddenHint,
      ),
    ).toBeInTheDocument();

    const showTranscriptBtn = screen.getByRole('button', {
      name: es.catalog.lessonPlayer.listening.showTranscriptButton,
    });
    expect(showTranscriptBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(showTranscriptBtn);
    expect(
      screen.getByText("Good morning! I'm Rachel."),
    ).toBeInTheDocument();

    // Switching section stops audio automatically
    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Objetivos finales' }),
    ).toBeInTheDocument();
    expect(stopMock).toHaveBeenCalled();
  });

  it('plays full dialogue and individual dialogue turns, stopping cleanly on section change (T-28)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const baseLesson = createSampleLoadedLesson();
    const dialogueLesson: LoadedLessonData = {
      ...baseLesson,
      version: {
        ...baseLesson.version,
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'observe',
              type: 'dialogue',
              title_es: 'Diálogo de bienvenida',
              context_es: 'Dos estudiantes se presentan el primer día.',
              audio_status: 'deferred_in_vertical_slice',
              turns: [
                {
                  speaker: 'Ana',
                  en: 'Hello! Are you in the A1 class?',
                  es: '¡Hola! ¿Estás en la clase A1?',
                },
                {
                  speaker: 'Leo',
                  en: 'Yes, I am. Nice to meet you!',
                  es: 'Sí, lo estoy. ¡Mucho gusto!',
                },
              ],
              guided_observation_es: 'Observa la respuesta corta "Yes, I am."',
            },
            {
              section_id: 'S02',
              cycle_stage: 'understand',
              type: 'objectives',
              title_es: 'Resumen rápido',
              items_es: ['Practicar turnos del diálogo'],
            },
          ],
        },
      },
      exercisesById: {},
    };

    const speakSegmentsMock = vi.fn<SpeechAudioService['speakSegments']>(
      (segments, _options, callbacks) => {
        const first = segments[0];
        if (first) {
          callbacks?.onSegmentStart?.(0, first.id);
        }
        return true;
      },
    );
    const stopMock = vi.fn();
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments: speakSegmentsMock,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: stopMock,
    };

    const { unmount } = render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(dialogueLesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={supportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Diálogo de bienvenida' }),
    ).toBeInTheDocument();

    // Play full dialogue
    fireEvent.click(
      screen.getByRole('button', { name: es.audio.playButton }),
    );
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      1,
      [
        {
          id: 'S01-turn-0',
          text: 'Hello! Are you in the A1 class?',
          speaker: 'Ana',
          voiceVariant: 'default',
        },
        {
          id: 'S01-turn-1',
          text: 'Yes, I am. Nice to meet you!',
          speaker: 'Leo',
          voiceVariant: 'alt',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(
      screen
        .getByText('Hello! Are you in the A1 class?')
        .closest('[data-active-audio="true"]'),
    ).not.toBeNull();

    // Play individual second turn
    const turnButtons = screen.getAllByRole('button', {
      name: new RegExp(es.catalog.lessonPlayer.dialogue.playTurnAriaPrefix),
    });
    expect(turnButtons).toHaveLength(2);
    fireEvent.click(turnButtons[1]!);
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      2,
      [
        {
          id: 'S01-turn-1',
          text: 'Yes, I am. Nice to meet you!',
          speaker: 'Leo',
          voiceVariant: 'alt',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(
      screen
        .getByText('Yes, I am. Nice to meet you!')
        .closest('[data-active-audio="true"]'),
    ).not.toBeNull();

    // Unmount stops playback cleanly
    unmount();
    expect(stopMock).toHaveBeenCalled();
  });

  it('plays reading paragraphs sequentially with highlight via LessonAudioPlayer (T-28)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L04');
    const baseLesson = createSampleLoadedLesson();
    const readingLesson: LoadedLessonData = {
      ...baseLesson,
      lessonId: 'A1-U01-L04',
      version: {
        ...baseLesson.version,
        lesson_id: 'A1-U01-L04',
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'observe',
              type: 'reading',
              title_es: 'Lectura de estudio',
              reading_metadata: {
                source_marker: 'original_english_academy',
                rights_status: 'original',
                target_level: 'A1',
                level_rationale: 'A1 basic sentences',
                word_count: 24,
                new_vocabulary_count: 2,
                comprehension_objectives: ['Identificar nombres y profesiones.'],
              },
              passage_title_en: 'Welcome Notes',
              passage_en:
                'Hello everyone! My name is Mateo.\n\nI am an architect from Chile.',
              glossary_es: [],
            },
          ],
        },
      },
      exercisesById: {},
    };

    const speakSegmentsMock = vi.fn<SpeechAudioService['speakSegments']>(
      (segments, _options, callbacks) => {
        const first = segments[0];
        if (first) {
          callbacks?.onSegmentStart?.(0, first.id);
        }
        return true;
      },
    );
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments: speakSegmentsMock,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(readingLesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={supportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Lectura de estudio' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.audio.playButton }),
    );
    expect(speakSegmentsMock).toHaveBeenCalledWith(
      [
        {
          id: 'S01-paragraph-0',
          text: 'Hello everyone! My name is Mateo.',
        },
        {
          id: 'S01-paragraph-1',
          text: 'I am an architect from Chile.',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(
      screen
        .getByText('Hello everyone! My name is Mateo.')
        .closest('[data-active-audio="true"]'),
    ).not.toBeNull();
  });

  it('shows honest unsupported notice and renders zero <audio> elements when speechSynthesis is unavailable (T-28)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L04');
    const baseLesson = createSampleLoadedLesson();
    const listeningLesson: LoadedLessonData = {
      ...baseLesson,
      lessonId: 'A1-U01-L04',
      version: {
        ...baseLesson.version,
        lesson_id: 'A1-U01-L04',
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'observe',
              type: 'listening',
              title_es: 'Escucha sin soporte de voz',
              asset_status: 'deferred_in_vertical_slice',
              fallback_note_es: 'Lee el texto siguiendo las marcas de ritmo.',
              audio_metadata: {
                audio_asset_id: null,
                planned_variety: 'en-US',
                planned_speech_rate_wpm: 100,
                speakers: ['Host (female, US)'],
              },
              transcript_en: 'Host: Good evening!',
              pronunciation_reading_cue_es: 'Marca el acento en EV-ening.',
            },
          ],
        },
      },
      exercisesById: {},
    };

    const unsupportedAudioService: SpeechAudioService = {
      isSupported: () => false,
      speakSegments: vi.fn(() => false),
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(listeningLesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={unsupportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Escucha sin soporte de voz' }),
    ).toBeInTheDocument();
    expect(screen.getByText(es.audio.unsupportedNotice)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: es.audio.playButton }),
    ).toBeNull();
    expect(document.querySelectorAll('audio')).toHaveLength(0);
  });

  it('plays US/UK vocabulary and example pronunciation and resets active button via onCancel (T-29)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L02');
    const baseLesson = createSampleLoadedLesson();
    const vocabAndExamplesLesson: LoadedLessonData = {
      ...baseLesson,
      lessonId: 'A1-U01-L02',
      version: {
        ...baseLesson.version,
        lesson_id: 'A1-U01-L02',
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'understand',
              type: 'vocabulary',
              title_es: 'Vocabulario clave',
              vocab_refs: ['VOC-1', 'VOC-2'],
              pronunciation_tip_es: 'Escucha la diferencia entre US y UK.',
            },
            {
              section_id: 'S02',
              cycle_stage: 'observe',
              type: 'examples',
              title_es: 'Ejemplos en contexto',
              items: [
                {
                  en: 'Where is your apartment?',
                  es: '¿Dónde está tu departamento?',
                  note_es: 'Pregunta cotidiana.',
                },
              ],
            },
          ],
        },
      },
      vocabularyById: {
        'VOC-1': {
          vocab_id: 'VOC-1',
          lemma: 'apartment',
          part_of_speech: 'noun',
          meaning_es: 'departamento',
          example_en: 'I live in a small apartment.',
          example_translation_es: 'Vivo en un departamento pequeño.',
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
        'VOC-2': {
          vocab_id: 'VOC-2',
          lemma: 'hello',
          part_of_speech: 'interjection',
          meaning_es: 'hola',
          example_en: 'Hello, welcome to class.',
          example_translation_es: 'Hola, bienvenido a clase.',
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
      },
      exercisesById: {},
    };

    let activeCallbacks: SpeechPlaybackCallbacks | undefined;
    const speakSegmentsMock = vi.fn<SpeechAudioService['speakSegments']>(
      (_segments, _options, callbacks) => {
        const prevCancel = activeCallbacks?.onCancel;
        activeCallbacks = callbacks;
        prevCancel?.();
        return true;
      },
    );
    const stopMock = vi.fn(() => {
      const prevCancel = activeCallbacks?.onCancel;
      activeCallbacks = undefined;
      prevCancel?.();
    });
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments: speakSegmentsMock,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: stopMock,
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(vocabAndExamplesLesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={supportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Vocabulario clave' }),
    ).toBeInTheDocument();

    const usApartmentBtn = screen.getByRole('button', {
      name: `${es.audio.speakUsAriaPrefix} apartment`,
    });
    const ukFlatBtn = screen.getByRole('button', {
      name: `${es.audio.speakUkAriaPrefix} flat`,
    });
    const exampleApartmentBtn = screen.getByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} I live in a small apartment.`,
    });

    // VOC-2 has no uk_form -> no UK button for hello
    expect(
      screen.queryByRole('button', {
        name: new RegExp(`${es.audio.speakUkAriaPrefix} hello`),
      }),
    ).toBeNull();

    // Play US -> active
    fireEvent.click(usApartmentBtn);
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      1,
      [{ id: 'speak-en-US-apartment', text: 'apartment', accent: 'en-US' }],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(usApartmentBtn).toHaveAttribute('aria-pressed', 'true');

    // Play UK -> resets US button via onCancel and activates UK button
    fireEvent.click(ukFlatBtn);
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      2,
      [{ id: 'speak-en-GB-flat', text: 'flat', accent: 'en-GB' }],
      { accent: 'en-GB', rate: 1 },
      expect.any(Object),
    );
    expect(usApartmentBtn).toHaveAttribute('aria-pressed', 'false');
    expect(ukFlatBtn).toHaveAttribute('aria-pressed', 'true');

    // Play vocabulary example -> en-US
    fireEvent.click(exampleApartmentBtn);
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      3,
      [
        {
          id: 'speak-en-US-I live in a small apartment.',
          text: 'I live in a small apartment.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(ukFlatBtn).toHaveAttribute('aria-pressed', 'false');
    expect(exampleApartmentBtn).toHaveAttribute('aria-pressed', 'true');

    // Navigate to examples section -> stops previous active button cleanly and plays example sentence
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );

    expect(
      await screen.findByRole('heading', { name: 'Ejemplos en contexto' }),
    ).toBeInTheDocument();
    expect(stopMock).toHaveBeenCalled();

    const sectionExampleBtn = screen.getByRole('button', {
      name: `${es.audio.speakExampleAriaPrefix} Where is your apartment?`,
    });
    fireEvent.click(sectionExampleBtn);
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Where is your apartment?',
          text: 'Where is your apartment?',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(sectionExampleBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('assigns alternating speaker voiceVariant (default/alt) for Elena and Kenji in full dialogue, single turns and listening (T-32)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L01');
    const baseLesson = createSampleLoadedLesson();
    const multiSpeakerLesson: LoadedLessonData = {
      ...baseLesson,
      version: {
        ...baseLesson.version,
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'observe',
              type: 'dialogue',
              title_es: 'Diálogo con Elena y Kenji',
              context_es: 'Elena y Kenji conversan en el primer día de clases.',
              audio_status: 'deferred_in_vertical_slice',
              turns: [
                {
                  speaker: 'Elena',
                  en: 'Good morning! My name is Elena.',
                  es: '¡Buenos días! Mi nombre es Elena.',
                },
                {
                  speaker: 'Kenji',
                  en: 'Hi Elena! Nice to meet you. I am Kenji.',
                  es: '¡Hola Elena! Mucho gusto. Soy Kenji.',
                },
                {
                  speaker: 'Elena',
                  en: 'Nice to meet you too, Kenji!',
                  es: '¡Mucho gusto también, Kenji!',
                },
              ],
              guided_observation_es: 'Observa el saludo y la presentación.',
            },
            {
              section_id: 'S02',
              cycle_stage: 'observe',
              type: 'listening',
              title_es: 'Escucha con narrador y dos hablantes',
              asset_status: 'deferred_in_vertical_slice',
              fallback_note_es: 'Escucha la alternancia de voces.',
              audio_metadata: {
                audio_asset_id: null,
                planned_variety: 'en-US',
                planned_speech_rate_wpm: 120,
                speakers: ['Elena', 'Kenji'],
              },
              transcript_en:
                'Welcome to Lesson 1.\nElena: Are you ready?\nKenji: Yes, I am.\nElena: Great!',
              pronunciation_reading_cue_es: 'Atiende a la entonación final.',
            },
          ],
        },
      },
      exercisesById: {},
    };

    const speakSegmentsMock = vi.fn<SpeechAudioService['speakSegments']>(
      (segments, _options, callbacks) => {
        const first = segments[0];
        if (first) {
          callbacks?.onSegmentStart?.(0, first.id);
        }
        return true;
      },
    );
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments: speakSegmentsMock,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () =>
            createSuccessResult(multiSpeakerLesson),
        }}
        exerciseAttemptService={{
          submitAttempt: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={supportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Diálogo con Elena y Kenji' }),
    ).toBeInTheDocument();

    // Full dialogue assigns default -> Elena, alt -> Kenji, default -> Elena
    fireEvent.click(
      screen.getByRole('button', { name: es.audio.playButton }),
    );
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      1,
      [
        {
          id: 'S01-turn-0',
          text: 'Good morning! My name is Elena.',
          speaker: 'Elena',
          voiceVariant: 'default',
        },
        {
          id: 'S01-turn-1',
          text: 'Hi Elena! Nice to meet you. I am Kenji.',
          speaker: 'Kenji',
          voiceVariant: 'alt',
        },
        {
          id: 'S01-turn-2',
          text: 'Nice to meet you too, Kenji!',
          speaker: 'Elena',
          voiceVariant: 'default',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    // Individual turn buttons preserve speaker voiceVariant (Elena = default, Kenji = alt)
    const turnButtons = screen.getAllByRole('button', {
      name: new RegExp(es.catalog.lessonPlayer.dialogue.playTurnAriaPrefix),
    });
    expect(turnButtons).toHaveLength(3);

    fireEvent.click(turnButtons[0]!);
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      2,
      [
        {
          id: 'S01-turn-0',
          text: 'Good morning! My name is Elena.',
          speaker: 'Elena',
          voiceVariant: 'default',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    fireEvent.click(turnButtons[1]!);
    expect(speakSegmentsMock).toHaveBeenNthCalledWith(
      3,
      [
        {
          id: 'S01-turn-1',
          text: 'Hi Elena! Nice to meet you. I am Kenji.',
          speaker: 'Kenji',
          voiceVariant: 'alt',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    // Navigate to listening section and verify narrator (null -> default) + alternating speakers
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );
    expect(
      await screen.findByRole('heading', {
        name: 'Escucha con narrador y dos hablantes',
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: es.audio.playButton }),
    );
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'S02-line-0',
          text: 'Welcome to Lesson 1.',
          speaker: null,
          voiceVariant: 'default',
        },
        {
          id: 'S02-line-1',
          text: 'Are you ready?',
          speaker: 'Elena',
          voiceVariant: 'default',
        },
        {
          id: 'S02-line-2',
          text: 'Yes, I am.',
          speaker: 'Kenji',
          voiceVariant: 'alt',
        },
        {
          id: 'S02-line-3',
          text: 'Great!',
          speaker: 'Elena',
          voiceVariant: 'default',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
  });

  it('provides audio on lesson title, reading title/glossary, production model, practice exercises (without selecting radios) and feedback without leaking failed answers (T-33)', async () => {
    const { adapter } = createMemoryNavigation('/lessons/A1-U01-L05');
    const baseLesson = createSampleLoadedLesson();
    const EX_MC_UUID = '20000000-0000-4000-8000-000000000901';
    const EX_TF_UUID = '20000000-0000-4000-8000-000000000902';
    const EX_FITB_UUID = '20000000-0000-4000-8000-000000000903';
    const EX_MATCH_UUID = '20000000-0000-4000-8000-000000000904';

    const mcPrompt = {
      exercise_id: 'EX-MC',
      type: 'multiple_choice' as const,
      mvp_slice_compatible: true,
      instruction_es: 'Elige el saludo adecuado.',
      prompt: '¿Qué dices al llegar por la noche?',
      options: [
        { id: 'a', text: 'Good evening!' },
        { id: 'b', text: 'Good night!' },
      ],
      skill_tags: ['reading'],
      grammar_tags: ['greetings'],
      vocabulary_tags: ['good_evening'],
      difficulty: 'easy' as const,
      points: 1,
      content_version: 1,
    };

    const tfPrompt = {
      exercise_id: 'EX-TF',
      type: 'true_false' as const,
      mvp_slice_compatible: true,
      instruction_es: 'Indica si la afirmación es verdadera o falsa.',
      prompt: 'Clara is a doctor from Ecuador.',
      options: [
        { id: 'true', text: 'True (Verdadero)' },
        { id: 'false', text: 'False (Falso)' },
      ],
      skill_tags: ['reading'],
      grammar_tags: ['to_be'],
      vocabulary_tags: ['doctor'],
      difficulty: 'easy' as const,
      points: 1,
      content_version: 1,
    };

    const fitbPrompt = {
      exercise_id: 'EX-FITB',
      type: 'fill_in_the_blank' as const,
      mvp_slice_compatible: true,
      instruction_es: 'Completa el verbo correcto.',
      prompt: 'Completa el espacio:',
      stimulus: 'She ___ an architect.',
      input_hint_es: 'Escribe una sola palabra.',
      skill_tags: ['writing'],
      grammar_tags: ['to_be'],
      vocabulary_tags: ['architect'],
      difficulty: 'easy' as const,
      points: 1,
      content_version: 1,
    };

    const matchPrompt = {
      exercise_id: 'EX-MATCH',
      type: 'matching' as const,
      mvp_slice_compatible: false,
      instruction_es: 'Empareja pregunta con respuesta.',
      prompt: 'Relaciona cada elemento:',
      left_items: [
        { id: 'L1', text: "What's your name?" },
        { id: 'L2', text: 'Where are you from?' },
      ],
      right_items: [
        { id: 'R1', text: "I'm from Peru." },
        { id: 'R2', text: 'My name is Ana.' },
      ],
      skill_tags: ['vocabulary'],
      grammar_tags: ['greetings'],
      vocabulary_tags: ['name'],
      difficulty: 'medium' as const,
      points: 2,
      content_version: 1,
    };

    const fullAudioLesson: LoadedLessonData = {
      ...baseLesson,
      lessonId: 'A1-U01-L05',
      version: {
        ...baseLesson.version,
        lesson_id: 'A1-U01-L05',
        title_en: 'Complete Audio Lesson Title',
        title_es: 'Lección completa con audio',
        content_json: {
          ...baseLesson.version.content_json,
          sections: [
            {
              section_id: 'S01',
              cycle_stage: 'observe',
              type: 'reading',
              title_es: 'Lectura guiada',
              reading_metadata: {
                source_marker: 'original_english_academy',
                rights_status: 'original',
                target_level: 'A1',
                level_rationale: 'A1 sentences',
                word_count: 16,
                new_vocabulary_count: 2,
                comprehension_objectives: ['Identificar datos básicos.'],
              },
              passage_title_en: 'Welcome Community Post',
              passage_en: 'Hello! I am Clara from Ecuador.',
              glossary_es: [
                { en: 'community', es: 'comunidad' },
                { en: 'colleague', es: 'colega' },
              ],
            },
            {
              section_id: 'S02',
              cycle_stage: 'practice',
              type: 'practice',
              title_es: 'Práctica en bloque',
              exercises: [mcPrompt, tfPrompt, fitbPrompt, matchPrompt],
            },
            {
              section_id: 'S03',
              cycle_stage: 'apply',
              type: 'production',
              title_es: 'Aplicación guiada',
              grading_mode: 'self_assessed_no_automated_ai_scoring',
              task_es: 'Redacta tu presentación personal.',
              required_elements_es: ['Saludo', 'Nombre'],
              model_response_en: 'Hello! My name is Luis and I am from Chile.',
              model_response_es: '¡Hola! Mi nombre es Luis y soy de Chile.',
              self_assessment_checklist_es: ['Incluí mi nombre.'],
            },
          ],
        },
      },
      exercisesById: {
        'EX-MC': {
          exerciseId: 'EX-MC',
          exerciseVersionId: EX_MC_UUID,
          sortOrder: 1,
          versionNumber: 1,
          points: 1,
          prompt: mcPrompt,
        },
        'EX-TF': {
          exerciseId: 'EX-TF',
          exerciseVersionId: EX_TF_UUID,
          sortOrder: 2,
          versionNumber: 1,
          points: 1,
          prompt: tfPrompt,
        },
        'EX-FITB': {
          exerciseId: 'EX-FITB',
          exerciseVersionId: EX_FITB_UUID,
          sortOrder: 3,
          versionNumber: 1,
          points: 1,
          prompt: fitbPrompt,
        },
        'EX-MATCH': {
          exerciseId: 'EX-MATCH',
          exerciseVersionId: EX_MATCH_UUID,
          sortOrder: 4,
          versionNumber: 1,
          points: 2,
          prompt: matchPrompt,
        },
      },
    };

    const submitAttemptMock = vi
      .fn<ExerciseAttemptService['submitAttempt']>()
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000901',
          exercise_version_id: EX_MC_UUID,
          exercise_id: 'EX-MC',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 1,
          max_score: 1,
          normalized_response: 'a',
          feedback_es: '¡Correcto!',
          explanation_es: 'Good evening se usa al llegar.',
          example_en: 'Good evening, everyone!',
          review_tags: {
            skill_tags: ['reading'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['good_evening'],
          },
          correct_answer_display: 'Good evening!',
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000902',
          exercise_version_id: EX_TF_UUID,
          exercise_id: 'EX-TF',
          content_version: 1,
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          max_score: 1,
          normalized_response: 'false',
          feedback_es: 'Revisa el texto.',
          explanation_es: 'Clara sí es doctora.',
          example_en: 'Clara is a doctor.',
          review_tags: {
            skill_tags: ['reading'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['doctor'],
          },
          correct_answer_display: null,
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000903',
          exercise_version_id: EX_FITB_UUID,
          exercise_id: 'EX-FITB',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 1,
          max_score: 1,
          normalized_response: 'is',
          feedback_es: '¡Muy bien!',
          explanation_es: 'Con she usamos is.',
          example_en: 'She is an architect.',
          review_tags: {
            skill_tags: ['writing'],
            grammar_tags: ['to_be'],
            vocabulary_tags: ['architect'],
          },
          correct_answer_display: 'is',
        }),
      )
      .mockResolvedValueOnce(
        createSuccessResult({
          attempt_id: '30000000-0000-4000-8000-000000000904',
          exercise_version_id: EX_MATCH_UUID,
          exercise_id: 'EX-MATCH',
          content_version: 1,
          is_correct: true,
          outcome: 'correct',
          score: 2,
          max_score: 2,
          normalized_response: 'L1=R2;L2=R1',
          feedback_es: '¡Parejas correctas!',
          explanation_es: 'Todas coinciden.',
          example_en: "What's your name? My name is Ana.",
          review_tags: {
            skill_tags: ['vocabulary'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['name'],
          },
          correct_answer_display: null,
        }),
      );

    const speakSegmentsMock = vi.fn<SpeechAudioService['speakSegments']>(
      () => true,
    );
    const supportedAudioService: SpeechAudioService = {
      isSupported: () => true,
      speakSegments: speakSegmentsMock,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
    };

    render(
      <App
        authService={createAuthenticatedAuthService()}
        catalogService={createCatalogServiceStub()}
        lessonPlayerService={{
          getPublishedLesson: async () => createSuccessResult(fullAudioLesson),
        }}
        exerciseAttemptService={{ submitAttempt: submitAttemptMock }}
        lessonProgressService={{
          completeLesson: async () =>
            createErrorResult('UNEXPECTED_ERROR', false),
        }}
        speechAudioService={supportedAudioService}
        navigation={adapter}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Lectura guiada' }),
    ).toBeInTheDocument();

    // 1. Lesson header titleEn, reading passage_title_en and glossary terms
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakTitleAriaPrefix} Complete Audio Lesson Title`,
      }),
    );
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Complete Audio Lesson Title',
          text: 'Complete Audio Lesson Title',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakReadingTitleAria} Welcome Community Post`,
      }),
    );
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Welcome Community Post',
          text: 'Welcome Community Post',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakGlossaryAriaPrefix} community`,
      }),
    );
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-community',
          text: 'community',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );

    // 2. Practice section: clicking SpeakButton on option does NOT select the radio
    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Práctica en bloque' }),
    ).toBeInTheDocument();

    const mcOptionRadio = screen.getByRole('radio', { name: 'Good evening!' });
    expect(mcOptionRadio).not.toBeChecked();
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} Good evening!`,
      }),
    );
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Good evening!',
          text: 'Good evening!',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
    expect(mcOptionRadio).not.toBeChecked();

    // True/False statement has SpeakButton, bilingual options do NOT
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakStatementAriaPrefix} Clara is a doctor from Ecuador.`,
      }),
    );
    expect(
      screen.queryByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} True (Verdadero)`,
      }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} False (Falso)`,
      }),
    ).toBeNull();

    // Fill-in-the-blank stimulus & Matching left/right items have SpeakButton
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakStimulusAriaPrefix} She ___ an architect.`,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakMatchingItemAriaPrefix} What's your name?`,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: `${es.audio.speakOptionAriaPrefix} My name is Ana.`,
      }),
    );

    // Submit batch and verify ExerciseFeedbackPanel audio (example_en + correct_answer_display ONLY when is_correct)
    fireEvent.click(mcOptionRadio);
    fireEvent.click(screen.getByRole('radio', { name: 'False (Falso)' }));
    fireEvent.change(
      screen.getByLabelText(es.catalog.lessonPlayer.practice.fillBlankLabel),
      { target: { value: 'is' } },
    );
    fireEvent.change(screen.getByLabelText("What's your name?"), {
      target: { value: 'R2' },
    });
    fireEvent.change(screen.getByLabelText('Where are you from?'), {
      target: { value: 'R1' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.batch.submitAllButton,
      }),
    );

    expect(
      await screen.findByRole('button', {
        name: `${es.audio.speakExampleAriaPrefix} Good evening, everyone!`,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: `${es.audio.speakAnswerAriaPrefix} Good evening!`,
      }),
    ).toBeInTheDocument();
    // Failed true/false has example_en audio, but NO correct_answer_display audio
    expect(
      screen.getByRole('button', {
        name: `${es.audio.speakExampleAriaPrefix} Clara is a doctor.`,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: `${es.audio.speakAnswerAriaPrefix} True (Verdadero)`,
      }),
    ).toBeNull();

    // 3. Production section: model_response_en audio appears when model is shown
    fireEvent.click(
      screen.getByRole('button', { name: es.catalog.lessonPlayer.nextSection }),
    );
    expect(
      screen.getByRole('heading', { name: 'Aplicación guiada' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: es.audio.speakModelResponseAria }),
    ).toBeNull();

    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.production.showModelButton,
      }),
    );
    const modelSpeakBtn = screen.getByRole('button', {
      name: es.audio.speakModelResponseAria,
    });
    fireEvent.click(modelSpeakBtn);
    expect(speakSegmentsMock).toHaveBeenLastCalledWith(
      [
        {
          id: 'speak-en-US-Hello! My name is Luis and I am from Chile.',
          text: 'Hello! My name is Luis and I am from Chile.',
          accent: 'en-US',
        },
      ],
      { accent: 'en-US', rate: 1 },
      expect.any(Object),
    );
  });
});
