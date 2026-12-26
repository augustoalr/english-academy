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
});
