import { describe, expect, it } from 'vitest';
import {
  ExerciseSubmissionSchema,
  MAX_MATCHING_ID_LENGTH,
  MatchingResponsePayloadSchema,
  SubmitAttemptResponseSchema,
} from './exerciseAttempt';

const SAMPLE_VERSION_ID = '20000000-0000-4000-8000-000000000201';
const SAMPLE_ATTEMPT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function makeValidAttemptResponse(overrides: Record<string, unknown> = {}) {
  return {
    attempt_id: SAMPLE_ATTEMPT_ID,
    exercise_version_id: SAMPLE_VERSION_ID,
    exercise_id: 'A1-U01-L04-EX01',
    content_version: 1,
    is_correct: true,
    outcome: 'correct',
    score: 1,
    max_score: 1,
    normalized_response: 'b',
    feedback_es: '¡Exacto!',
    explanation_es: 'Explicación académica.',
    example_en: 'Mateo is an architect.',
    review_tags: {
      skill_tags: ['reading'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
    },
    correct_answer_display: 'He is an architect.',
    ...overrides,
  };
}

describe('exerciseAttempt (dominio puro — 8 tipos y evidence_span_display)', () => {
  it('acepta envíos válidos para los 5 nuevos tipos de Fase 2', () => {
    const validSubmissions = [
      {
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'matching' as const,
        response: {
          pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' },
        },
      },
      {
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'sentence_transformation' as const,
        response: { text: "She isn't a designer." },
      },
      {
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'short_answer' as const,
        response: { text: "No, she isn't." },
      },
      {
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'reading_comprehension' as const,
        response: { selected_option_id: 'b' },
      },
      {
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'true_false' as const,
        response: { selected_option_id: 'false' },
      },
    ];

    for (const submission of validSubmissions) {
      expect(ExerciseSubmissionSchema.safeParse(submission).success).toBe(true);
    }
  });

  it('rechaza payloads inválidos de matching (vacío, duplicados en derecha, solo espacios/NBSP, >100 chars o claves extra)', () => {
    const invalidPayloads = [
      { pairs: {} },
      { pairs: { L1: 'R1', L2: 'R1' } },
      { pairs: { '\u00A0  ': 'R1' } },
      { pairs: { L1: '\u00A0\t' } },
      { pairs: { ['L'.repeat(MAX_MATCHING_ID_LENGTH + 1)]: 'R1' } },
      { pairs: { L1: 'R'.repeat(MAX_MATCHING_ID_LENGTH + 1) } },
      { pairs: { L1: 123 } },
      { pairs: { L1: 'R1' }, extra: true },
    ];

    for (const payload of invalidPayloads) {
      expect(MatchingResponsePayloadSchema.safeParse(payload).success).toBe(
        false,
      );
    }
  });

  it('rechaza booleanos en true_false y texto solo NBSP en sentence_transformation / short_answer', () => {
    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'true_false',
        response: { selected_option_id: true },
      }).success,
    ).toBe(false);

    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'sentence_transformation',
        response: { text: '\u00A0  \u00A0' },
      }).success,
    ).toBe(false);

    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: SAMPLE_VERSION_ID,
        exerciseType: 'short_answer',
        response: { text: 'a'.repeat(501) },
      }).success,
    ).toBe(false);
  });

  it('valida evidence_span_display en SubmitAttemptResponseSchema y bloquea fugas cuando el intento falla', () => {
    // 14 campos (retrocompatible sin evidence_span_display)
    expect(
      SubmitAttemptResponseSchema.safeParse(makeValidAttemptResponse()).success,
    ).toBe(true);

    // 15 campos con evidence_span_display al acertar
    expect(
      SubmitAttemptResponseSchema.safeParse(
        makeValidAttemptResponse({
          evidence_span_display: 'Post 1 — Mateo: "I\'m an architect."',
        }),
      ).success,
    ).toBe(true);

    // 15 campos con evidence_span_display: null al fallar
    expect(
      SubmitAttemptResponseSchema.safeParse(
        makeValidAttemptResponse({
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          correct_answer_display: null,
          evidence_span_display: null,
        }),
      ).success,
    ).toBe(true);

    // Rechaza evidence_span_display no nulo cuando is_correct = false
    expect(
      SubmitAttemptResponseSchema.safeParse(
        makeValidAttemptResponse({
          is_correct: false,
          outcome: 'incorrect',
          score: 0,
          correct_answer_display: null,
          evidence_span_display: 'Post 1 — Mateo: "I\'m an architect."',
        }),
      ).success,
    ).toBe(false);

    // Rechaza clave prohibida 'evidence_span' (aunque 'evidence_span_display' sea válido)
    expect(
      SubmitAttemptResponseSchema.safeParse(
        makeValidAttemptResponse({
          evidence_span: 'Fuga de clave privada',
        }),
      ).success,
    ).toBe(false);
  });
});
