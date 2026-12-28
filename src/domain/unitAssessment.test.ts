import { describe, expect, it } from 'vitest';
import {
  AssessmentItemResultSchema,
  PublicAssessmentItemSchema,
  SubmitUnitAssessmentResponseSchema,
  UnitAssessmentDetailSchema,
  UnitAssessmentGuidedProductiveTaskSchema,
  validateAssessmentResponsesComplete,
  type AssessmentItemEntry,
} from './unitAssessment';

const SAMPLE_ITEMS: readonly AssessmentItemEntry[] = [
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
        { id: 'b', text: 'Good night!' },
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
      instruction_es: 'Completa con el pronombre + be.',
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
    id: '40000000-0000-4000-8000-000000000111',
    itemId: 'A1-U01-ASSESS-Q11',
    sortOrder: 4,
    exerciseType: 'matching',
    outcomeRef: 'A1-U01-OUT-04',
    points: 1,
    prompt: {
      exercise_id: 'A1-U01-ASSESS-Q11',
      type: 'matching',
      outcome_ref: 'A1-U01-OUT-04',
      instruction_es: 'Empareja cada saludo.',
      prompt: 'Relaciona cada expresión:',
      left_items: [
        { id: 'L1', text: 'Good morning' },
        { id: 'L2', text: 'Good night' },
      ],
      right_items: [
        { id: 'R1', text: 'Despedida nocturna' },
        { id: 'R2', text: 'Saludo matutino' },
      ],
      skill_tags: ['vocabulary'],
      grammar_tags: [],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'easy',
      points: 1,
    },
  },
];

describe('unitAssessment domain schemas y validadores', () => {
  it('valida ítems públicos de evaluación sin exigir mvp_slice_compatible ni content_version y rechaza claves prohibidas', () => {
    for (const entry of SAMPLE_ITEMS) {
      expect(PublicAssessmentItemSchema.safeParse(entry.prompt).success).toBe(
        true,
      );
    }

    const poisonedItem = {
      ...SAMPLE_ITEMS[0]!.prompt,
      correct_option_id: 'b',
    };
    expect(PublicAssessmentItemSchema.safeParse(poisonedItem).success).toBe(
      false,
    );
  });

  it('exige scored_automatically = false en la tarea productiva guiada', () => {
    const validTask = {
      task_id: 'A1-U01-ASSESS-PROD',
      scored_automatically: false,
      outcome_refs: ['A1-U01-OUT-01'],
      instruction_es: 'Escribe una presentación.',
      model_answer_en: "Hello! I'm Carlos.",
      self_assessment_rubric_es: ['Saludo adecuado.'],
    };
    expect(
      UnitAssessmentGuidedProductiveTaskSchema.safeParse(validTask).success,
    ).toBe(true);
    expect(
      UnitAssessmentGuidedProductiveTaskSchema.safeParse({
        ...validTask,
        scored_automatically: true,
      }).success,
    ).toBe(false);
  });

  it('rechaza correct_answer_display o evidence_span_display no nulos en ítems incorrectos', () => {
    const baseResult = {
      item_id: 'A1-U01-ASSESS-Q09',
      exercise_type: 'reading_comprehension',
      outcome_ref: 'A1-U01-OUT-04',
      is_correct: false,
      outcome: 'incorrect',
      points_earned: 0,
      max_points: 1,
      normalized_response: 'a',
      feedback_es: 'Revisa el texto.',
      explanation_es: 'Samir es ingeniero.',
      example_en: 'Samir is an engineer.',
      correct_answer_display: null,
      evidence_span_display: null,
    };

    expect(AssessmentItemResultSchema.safeParse(baseResult).success).toBe(true);
    expect(
      AssessmentItemResultSchema.safeParse({
        ...baseResult,
        correct_answer_display: 'He is an engineer.',
      }).success,
    ).toBe(false);
    expect(
      AssessmentItemResultSchema.safeParse({
        ...baseResult,
        evidence_span_display: "He's an engineer.",
      }).success,
    ).toBe(false);
  });

  it('valida coherencia de SubmitUnitAssessmentResponseSchema y UnitAssessmentDetailSchema', () => {
    const validResponse = {
      attempt_id: '50000000-0000-4000-8000-000000000001',
      assessment_id: 'A1-U01-ASSESS',
      assessment_version_id: '30000000-0000-4000-8000-000000000101',
      unit_id: 'A1-U01',
      content_version: 1,
      attempt_number: 1,
      earned_points: 8,
      max_points: 10,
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
          feedback_es: '¡Correcto!',
          explanation_es: 'Good night se usa para despedirse.',
          example_en: 'Good night!',
          correct_answer_display: 'Good night!',
          evidence_span_display: null,
        },
      ],
    };

    expect(
      SubmitUnitAssessmentResponseSchema.safeParse(validResponse).success,
    ).toBe(true);
    expect(
      SubmitUnitAssessmentResponseSchema.safeParse({
        ...validResponse,
        passed: false,
      }).success,
    ).toBe(false);

    expect(
      UnitAssessmentDetailSchema.safeParse({
        assessmentId: 'A1-U01-ASSESS',
        unitId: 'A1-U01',
        versionId: '30000000-0000-4000-8000-000000000101',
        versionNumber: 1,
        titleEn: 'Unit Assessment A1-U01',
        titleEs: 'Evaluación A1-U01',
        passThresholdPercent: 80,
        estimatedMinutes: 10,
        blueprint: {
          outcomes_assessed: ['A1-U01-OUT-01'],
          skills_assessed: ['grammar_in_context'],
          objective_item_count: 10,
          total_objective_points: 10,
          pass_threshold_percent: 80,
          pass_threshold_note: 'Hipótesis configurable.',
          estimated_minutes: 10,
          time_limit_enforced: false,
          retry_policy: 'Ilimitado.',
          security_policy: 'Servidor.',
          limitations_disclosure_es: 'Sin certificación CEFR.',
          weighting: { multiple_choice: 3 },
        },
        readingStimulus: null,
        guidedProductiveTask: null,
        items: [SAMPLE_ITEMS[0]!],
      }).success,
    ).toBe(true);
  });

  it('valida respuestas completas en cliente (incluyendo NBSP, ordenamiento y matching 1-a-1)', () => {
    const incomplete = validateAssessmentResponsesComplete(SAMPLE_ITEMS, {
      'A1-U01-ASSESS-Q01': { kind: 'choice', selectedOptionId: 'b' },
      'A1-U01-ASSESS-Q04': { kind: 'text', text: '\u00A0  \u00A0' },
      'A1-U01-ASSESS-Q07': { kind: 'word_ordering', selectedIndices: [3, 1] },
      'A1-U01-ASSESS-Q11': {
        kind: 'matching',
        pairs: { L1: 'R2', L2: 'R2' },
      },
    });
    expect(incomplete).toEqual({
      valid: false,
      missingItemIds: [
        'A1-U01-ASSESS-Q04',
        'A1-U01-ASSESS-Q07',
        'A1-U01-ASSESS-Q11',
      ],
    });

    const complete = validateAssessmentResponsesComplete(SAMPLE_ITEMS, {
      'A1-U01-ASSESS-Q01': { kind: 'choice', selectedOptionId: 'b' },
      'A1-U01-ASSESS-Q04': { kind: 'text', text: "  It's  " },
      'A1-U01-ASSESS-Q07': {
        kind: 'word_ordering',
        selectedIndices: [3, 1, 2, 0],
      },
      'A1-U01-ASSESS-Q11': {
        kind: 'matching',
        pairs: { L1: 'R2', L2: 'R1' },
      },
    });
    expect(complete).toEqual({
      valid: true,
      payload: {
        'A1-U01-ASSESS-Q01': { selected_option_id: 'b' },
        'A1-U01-ASSESS-Q04': { text: "It's" },
        'A1-U01-ASSESS-Q07': {
          ordered_tokens: ['What', 'is', 'your', 'name?'],
        },
        'A1-U01-ASSESS-Q11': { pairs: { L1: 'R2', L2: 'R1' } },
      },
    });
  });
});
