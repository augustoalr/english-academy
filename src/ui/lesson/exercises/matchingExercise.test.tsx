import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PublicExercisePrompt } from '../../../domain/curriculumSchema';
import type { SubmitAttemptResponse } from '../../../domain/exerciseAttempt';
import { es } from '../../../i18n/es';
import { ExerciseFeedbackPanel } from './ExerciseFeedbackPanel';
import { MatchingExercise } from './MatchingExercise';

afterEach(() => {
  cleanup();
});

const MATCHING_VERSION_ID = '20000000-0000-4000-8000-000000000204';

const SAMPLE_MATCHING_PROMPT: Extract<
  PublicExercisePrompt,
  { type: 'matching' }
> = {
  exercise_id: 'A1-U01-L02-EX04',
  type: 'matching',
  mvp_slice_compatible: false,
  instruction_es:
    'Une cada sujeto de la izquierda con el complemento que concuerda correctamente.',
  prompt: 'Empareja sujeto + verbo be + ocupación:',
  left_items: [
    { id: 'L1', text: 'I' },
    { id: 'L2', text: 'She' },
    { id: 'L3', text: 'We' },
  ],
  right_items: [
    { id: 'R1', text: "'s an engineer." },
    { id: 'R2', text: "'m a student." },
    { id: 'R3', text: "'re teachers." },
  ],
  skill_tags: ['grammar'],
  grammar_tags: ['GRM-A1-02'],
  vocabulary_tags: ['VOC-A1-01'],
  difficulty: 'medium',
  points: 2,
  content_version: 1,
};

describe('MatchingExercise (T-16)', () => {
  it('valida parejas incompletas con alerta accesible sin enviar al servidor', async () => {
    const onSubmitAttempt = vi.fn();

    render(
      <MatchingExercise
        exerciseVersionId={MATCHING_VERSION_ID}
        prompt={SAMPLE_MATCHING_PROMPT}
        onSubmitAttempt={onSubmitAttempt}
      />,
    );

    const selectI = screen.getByLabelText('I') as HTMLSelectElement;
    expect(selectI.value).toBe('');
    expect(
      screen.getAllByRole('option', {
        name: es.catalog.lessonPlayer.practice.matchingPlaceholder,
      }),
    ).toHaveLength(3);

    fireEvent.change(selectI, { target: { value: 'R2' } });
    fireEvent.click(
      screen.getByRole('button', {
        name: es.catalog.lessonPlayer.practice.submitButton,
      }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      es.catalog.lessonPlayer.practice.matchingIncompleteError,
    );
    expect(onSubmitAttempt).not.toHaveBeenCalled();
  });

  it('limpia automáticamente una asignación duplicada y permite limpiar todas las selecciones', () => {
    render(
      <MatchingExercise
        exerciseVersionId={MATCHING_VERSION_ID}
        prompt={SAMPLE_MATCHING_PROMPT}
        onSubmitAttempt={vi.fn()}
      />,
    );

    const selectI = screen.getByLabelText('I') as HTMLSelectElement;
    const selectShe = screen.getByLabelText('She') as HTMLSelectElement;
    const clearButton = screen.getByRole('button', {
      name: es.catalog.lessonPlayer.practice.matchingClearButton,
    });

    expect(clearButton).toBeDisabled();

    fireEvent.change(selectI, { target: { value: 'R2' } });
    expect(selectI.value).toBe('R2');
    expect(clearButton).toBeEnabled();

    // Elegir la misma pareja R2 en otra fila limpia la asignación anterior sin bloquear teclado
    fireEvent.change(selectShe, { target: { value: 'R2' } });
    expect(selectShe.value).toBe('R2');
    expect(selectI.value).toBe('');

    // Limpiar selecciones reinicia todo
    fireEvent.click(clearButton);
    expect(selectShe.value).toBe('');
    expect(selectI.value).toBe('');
    expect(clearButton).toBeDisabled();
  });

  it('envía { pairs } completo y muestra evidence_span_display solo tras acertar', async () => {
    const incorrectResponse: SubmitAttemptResponse = {
      attempt_id: '30000000-0000-4000-8000-000000000210',
      exercise_version_id: MATCHING_VERSION_ID,
      exercise_id: 'A1-U01-L02-EX04',
      content_version: 1,
      is_correct: false,
      outcome: 'incorrect',
      score: 0,
      max_score: 2,
      normalized_response: 'L1=R1;L2=R2;L3=R3',
      feedback_es: 'Revisa la concordancia de I y She.',
      explanation_es: "Con I usamos 'm y con She usamos 's.",
      example_en: "I'm a student. She's an engineer.",
      review_tags: {
        skill_tags: ['grammar'],
        grammar_tags: ['GRM-A1-02'],
        vocabulary_tags: ['VOC-A1-01'],
      },
      correct_answer_display: null,
      evidence_span_display: null,
    };

    const correctResponse: SubmitAttemptResponse = {
      attempt_id: '30000000-0000-4000-8000-000000000211',
      exercise_version_id: MATCHING_VERSION_ID,
      exercise_id: 'A1-U01-L02-EX04',
      content_version: 1,
      is_correct: true,
      outcome: 'correct',
      score: 2,
      max_score: 2,
      normalized_response: 'L1=R2;L2=R1;L3=R3',
      feedback_es: '¡Excelente emparejamiento!',
      explanation_es: 'Todas las concordancias sujeto + be son correctas.',
      example_en: "I'm a student. She's an engineer. We're teachers.",
      review_tags: {
        skill_tags: ['grammar'],
        grammar_tags: ['GRM-A1-02'],
        vocabulary_tags: ['VOC-A1-01'],
      },
      correct_answer_display: null,
      evidence_span_display: "I'm a student and she's an engineer.",
    };

    const onSubmitAttempt = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, data: incorrectResponse })
      .mockResolvedValueOnce({ ok: true, data: correctResponse });

    render(
      <MatchingExercise
        exerciseVersionId={MATCHING_VERSION_ID}
        prompt={SAMPLE_MATCHING_PROMPT}
        onSubmitAttempt={onSubmitAttempt}
      />,
    );

    const selectI = screen.getByLabelText('I');
    const selectShe = screen.getByLabelText('She');
    const selectWe = screen.getByLabelText('We');
    const submitButton = screen.getByRole('button', {
      name: es.catalog.lessonPlayer.practice.submitButton,
    });

    // Intento incorrecto: no muestra evidencia
    fireEvent.change(selectI, { target: { value: 'R1' } });
    fireEvent.change(selectShe, { target: { value: 'R2' } });
    fireEvent.change(selectWe, { target: { value: 'R3' } });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText('Revisa la concordancia de I y She.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).not.toBeInTheDocument();

    // Intento correcto: envía mapa exacto { pairs } y muestra evidencia
    fireEvent.change(selectI, { target: { value: 'R2' } });
    fireEvent.change(selectShe, { target: { value: 'R1' } });
    fireEvent.change(selectWe, { target: { value: 'R3' } });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText('¡Excelente emparejamiento!'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).toBeInTheDocument();
    expect(
      screen.getByText("“I'm a student and she's an engineer.”"),
    ).toBeInTheDocument();

    expect(onSubmitAttempt).toHaveBeenLastCalledWith({
      exerciseVersionId: MATCHING_VERSION_ID,
      exerciseType: 'matching',
      response: {
        pairs: {
          L1: 'R2',
          L2: 'R1',
          L3: 'R3',
        },
      },
    });
  });

  it('jamás renderiza evidence_span_display en ExerciseFeedbackPanel cuando is_correct es false', () => {
    const defensiveIncorrectAttempt = {
      attempt_id: '30000000-0000-4000-8000-000000000212',
      exercise_version_id: MATCHING_VERSION_ID,
      exercise_id: 'A1-U01-L04-EX01',
      content_version: 1,
      is_correct: false,
      outcome: 'incorrect' as const,
      score: 0,
      max_score: 1,
      normalized_response: 'a',
      feedback_es: 'Revisa el primer párrafo.',
      explanation_es: 'Vuelve a leer la profesión de Mateo.',
      example_en: "I'm an architect.",
      review_tags: {
        skill_tags: ['reading'],
        grammar_tags: [],
        vocabulary_tags: [],
      },
      correct_answer_display: null,
      evidence_span_display: "I'm an architect, and I'm a new student here.",
    };

    render(
      <ExerciseFeedbackPanel
        isSubmitting={false}
        submitErrorCode={null}
        attemptResponse={defensiveIncorrectAttempt}
        incorrectAttemptsCount={1}
        onRetrySubmit={vi.fn()}
        onRetryExercise={vi.fn()}
      />,
    );

    expect(
      screen.queryByText(es.catalog.lessonPlayer.practice.evidenceSpanLabel),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/I'm an architect, and I'm a new student here/i),
    ).not.toBeInTheDocument();
  });
});
