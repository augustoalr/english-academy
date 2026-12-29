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

    // 1. Multiple Choice
    fireEvent.click(screen.getByRole('radio', { name: 'Hello' }));
    const submitButtons = screen.getAllByRole('button', {
      name: es.catalog.lessonPlayer.practice.submitButton,
    });
    fireEvent.click(submitButtons[0]!);

    expect(await screen.findByText('¡Excelente!')).toBeInTheDocument();
    expect(screen.getByText('Correcto')).toBeInTheDocument();
    expect(screen.getByText('Hello es el saludo estándar.')).toBeInTheDocument();

    // 2. Fill in the blank (2 incorrect attempts -> almost then review_point)
    const input = screen.getByLabelText(
      es.catalog.lessonPlayer.practice.fillBlankLabel,
    );
    fireEvent.change(input, { target: { value: 'is' } });
    fireEvent.click(submitButtons[1]!);

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.feedbackTones.almost,
      ),
    ).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'are' } });
    fireEvent.click(submitButtons[1]!);

    expect(
      await screen.findByText(
        es.catalog.lessonPlayer.practice.feedbackTones.review_point,
      ),
    ).toBeInTheDocument();

    // 3. Word ordering (100% by buttons)
    expect(submitButtons[2]).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Nice' }));
    fireEvent.click(screen.getByRole('button', { name: 'to' }));
    fireEvent.click(screen.getByRole('button', { name: 'meet' }));
    fireEvent.click(screen.getByRole('button', { name: 'you' }));

    expect(submitButtons[2]).toBeEnabled();
    fireEvent.click(submitButtons[2]!);

    expect(await screen.findByText('¡Orden perfecto!')).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenLastCalledWith({
      exerciseVersionId: EX03_UUID,
      exerciseType: 'word_ordering',
      response: { ordered_tokens: ['Nice', 'to', 'meet', 'you'] },
    });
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

    // 3. Practice section: all 5 new exercise types
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.nextSection,
      }),
    );

    const submitButtons = screen.getAllByRole('button', {
      name: es.catalog.lessonPlayer.practice.submitButton,
    });
    expect(submitButtons).toHaveLength(5);

    // 3a. Matching
    fireEvent.change(screen.getByLabelText('Where are you from?'), {
      target: { value: 'R2' },
    });
    fireEvent.change(screen.getByLabelText('Nice to meet you.'), {
      target: { value: 'R1' },
    });
    fireEvent.click(submitButtons[0]!);
    expect(
      await screen.findByText('¡Emparejamiento correcto!'),
    ).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenNthCalledWith(1, {
      exerciseVersionId: EX_MATCH_UUID,
      exerciseType: 'matching',
      response: { pairs: { L1: 'R2', L2: 'R1' } },
    });

    // 3b. Sentence transformation
    fireEvent.change(
      screen.getByLabelText(
        es.catalog.lessonPlayer.practice.sentenceTransformationLabel,
      ),
      { target: { value: "She isn't a designer." } },
    );
    fireEvent.click(submitButtons[1]!);
    expect(
      await screen.findByText('¡Transformación correcta!'),
    ).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenNthCalledWith(2, {
      exerciseVersionId: EX_TRANS_UUID,
      exerciseType: 'sentence_transformation',
      response: { text: "She isn't a designer." },
    });

    // 3c. Short answer
    fireEvent.change(
      screen.getByLabelText(
        es.catalog.lessonPlayer.practice.shortAnswerLabel,
      ),
      { target: { value: "No, she isn't." } },
    );
    fireEvent.click(submitButtons[2]!);
    expect(
      await screen.findByText('¡Respuesta corta correcta!'),
    ).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenNthCalledWith(3, {
      exerciseVersionId: EX_SHORT_UUID,
      exerciseType: 'short_answer',
      response: { text: "No, she isn't." },
    });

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
    fireEvent.click(submitButtons[3]!);
    expect(
      await screen.findByText('¡Comprensión lectora correcta!'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).toBeInTheDocument();
    expect(screen.getByText("“I'm an architect.”")).toBeInTheDocument();
    expect(submitAttemptMock).toHaveBeenNthCalledWith(4, {
      exerciseVersionId: EX_READ_UUID,
      exerciseType: 'reading_comprehension',
      response: { selected_option_id: 'b' },
    });

    // 3e. True/False (incorrect -> does NOT add another evidence_span_display)
    expect(
      screen.getByText(
        es.catalog.lessonPlayer.practice.exerciseTypeBadges.true_false,
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'True (Verdadero)' }));
    fireEvent.click(submitButtons[4]!);
    expect(
      await screen.findByText('Revisa el Post 2 sobre Mei.'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).toHaveLength(1);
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

    // Corregir EX02 en práctica -> actualiza contador de aciertos y limpia el error previo
    const input = screen.getByLabelText(
      es.catalog.lessonPlayer.practice.fillBlankLabel,
    );
    fireEvent.change(input, { target: { value: 'am' } });
    const submitButtons = screen.getAllByRole('button', {
      name: es.catalog.lessonPlayer.practice.submitButton,
    });
    fireEvent.click(submitButtons[1]!);

    expect(await screen.findByText('¡Correcto con I am!')).toBeInTheDocument();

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
});
