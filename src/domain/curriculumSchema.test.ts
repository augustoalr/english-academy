import { describe, expect, it } from 'vitest';
import {
  FORBIDDEN_PUBLIC_CURRICULUM_KEYS,
  PublicExercisePromptSchema,
  PublicLessonVersionSchema,
  PublicUnitSchema,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
} from './curriculumSchema';

function buildValidMultipleChoicePrompt() {
  return {
    exercise_id: 'A1-U01-L01-EX01',
    type: 'multiple_choice' as const,
    mvp_slice_compatible: true,
    instruction_es: 'Elige la opción más adecuada para la situación.',
    prompt: 'Llegas a una reunión a las 8:00 p. m. ¿Qué saludo dices?',
    options: [
      { id: 'a', text: 'Good night, everyone!' },
      { id: 'b', text: 'Good evening, everyone!' },
    ],
    skill_tags: ['vocabulary'],
    grammar_tags: [],
    vocabulary_tags: ['VOC-A1-01'],
    difficulty: 'easy' as const,
    points: 1,
    content_version: 1,
  };
}

function buildValidFillInTheBlankPrompt() {
  return {
    exercise_id: 'A1-U01-L01-EX03',
    type: 'fill_in_the_blank' as const,
    mvp_slice_compatible: true,
    instruction_es: 'Completa la oración con el sujeto y verbo correctos.',
    prompt: "Completa la presentación diciendo 'Soy Elena':",
    stimulus: 'Hello! ___ Elena.',
    input_hint_es: 'Escribe 1 o 2 palabras en inglés.',
    skill_tags: ['grammar'],
    grammar_tags: ['GRM-A1-01'],
    vocabulary_tags: ['VOC-A1-01'],
    difficulty: 'easy' as const,
    points: 1,
    content_version: 1,
  };
}

function buildValidWordOrderingPrompt() {
  return {
    exercise_id: 'A1-U01-L01-EX05',
    type: 'word_ordering' as const,
    mvp_slice_compatible: true,
    instruction_es: 'Ordena las palabras para formar una oración natural.',
    prompt: 'Construye una presentación completa:',
    tokens: ['name', 'Hello,', 'Daniel.', 'my', 'is'],
    skill_tags: ['grammar', 'writing'],
    grammar_tags: ['GRM-A1-02'],
    vocabulary_tags: ['VOC-A1-01'],
    difficulty: 'medium' as const,
    points: 1,
    content_version: 1,
  };
}

function buildValidPublicUnit() {
  return {
    id: 'A1-U01',
    level_id: 'A1' as const,
    sort_order: 1,
    title_en: 'Introductions',
    title_es: 'Presentaciones y saludos',
    summary_es: 'Aprende a saludar y presentarte en contextos cotidianos.',
    learning_outcomes: [
      {
        id: 'A1-U01-OUT-01',
        statement_en: 'Greet people and say goodbye appropriately.',
        statement_es: 'Saludar y despedirse adecuadamente.',
      },
    ],
    vocabulary_bank: [
      {
        vocab_id: 'VOC-A1-01-04',
        lemma: 'nice to meet you',
        part_of_speech: 'phrase',
        meaning_es: 'mucho gusto',
        example_en: 'Nice to meet you, Sofia.',
        example_translation_es: 'Mucho gusto, Sofía.',
        level: 'A1' as const,
        unit_id: 'A1-U01',
        introduced_at: 'A1-U01-L01',
        topic_tags: ['introductions'],
        register: 'neutral',
        us_form: 'Nice to meet you.',
        uk_form: 'Pleased to meet you.',
        pronunciation_hint: '/naɪs tə miːt juː/',
        audio_asset_id: null,
        review_priority: 'high' as const,
      },
    ],
    status: 'published' as const,
  };
}

function buildValidPublicLessonVersion() {
  return {
    id: '10000000-0000-4000-8000-000000000101',
    lesson_id: 'A1-U01-L01',
    version_number: 1,
    status: 'published' as const,
    title_en: 'Greetings & Basic Introductions',
    title_es: 'Saludos y presentaciones básicas',
    summary_es: 'Aprende a saludar y presentarte en inglés.',
    estimated_minutes: 15,
    content_json: {
      prerequisites: [],
      learning_objectives: ['Saludar y despedirse adecuadamente.'],
      success_criteria: ['Resuelve correctamente al menos 5 de 6 ejercicios.'],
      skill_tags: ['vocabulary', 'grammar'],
      grammar_tags: ['GRM-A1-01'],
      vocabulary_tags: ['VOC-A1-01'],
      function_tags: ['FUN-A1-01'],
      pronunciation_tags: ['PRO-A1-01'],
      sections: [
        {
          section_id: 'A1-U01-L01-S01',
          cycle_stage: 'understand' as const,
          type: 'objectives' as const,
          title_es: 'Lo que vas a lograr hoy',
          items_es: ['Saludar y presentarte.'],
        },
        {
          section_id: 'A1-U01-L01-S02',
          cycle_stage: 'understand' as const,
          type: 'context' as const,
          title_es: 'Situación real',
          body_es: 'Primer día en un curso internacional.',
        },
        {
          section_id: 'A1-U01-L01-S03',
          cycle_stage: 'understand' as const,
          type: 'vocabulary' as const,
          title_es: 'Vocabulario esencial',
          vocab_refs: ['VOC-A1-01-01'],
          pronunciation_tip_es: "La 'h' suena suave.",
        },
        {
          section_id: 'A1-U01-L01-S04',
          cycle_stage: 'understand' as const,
          type: 'explanation' as const,
          title_es: 'Cómo saludar y presentarte',
          blocks: [
            {
              subtitle_es: '1. Saludar según la hora',
              body_es: 'Usa Good evening al llegar por la noche.',
            },
          ],
        },
        {
          section_id: 'A1-U01-L01-S05',
          cycle_stage: 'observe' as const,
          type: 'examples' as const,
          title_es: 'Ejemplos naturales',
          items: [
            {
              en: "Hi, I'm Elena.",
              es: 'Hola, soy Elena.',
              note_es: 'Contracción natural.',
            },
          ],
        },
        {
          section_id: 'A1-U01-L01-S06',
          cycle_stage: 'observe' as const,
          type: 'dialogue' as const,
          title_es: 'Diálogo modelo',
          context_es: 'Elena y Kenji se conocen.',
          audio_status: 'deferred_in_vertical_slice' as const,
          turns: [
            {
              speaker: 'Elena',
              en: "Good evening! I'm Elena.",
              es: '¡Buenas noches! Soy Elena.',
            },
          ],
          guided_observation_es: 'Observa el uso de Good evening.',
        },
        {
          section_id: 'A1-U01-L01-S07',
          cycle_stage: 'practice' as const,
          type: 'practice' as const,
          title_es: 'Práctica interactiva',
          exercises: [
            buildValidMultipleChoicePrompt(),
            buildValidFillInTheBlankPrompt(),
            buildValidWordOrderingPrompt(),
          ],
        },
        {
          section_id: 'A1-U01-L01-S08',
          cycle_stage: 'apply' as const,
          type: 'production' as const,
          title_es: 'Aplicación guiada',
          grading_mode: 'self_assessed_no_automated_ai_scoring' as const,
          task_es: 'Escribe tu presentación personal.',
          required_elements_es: ['Un saludo apropiado.'],
          model_response_en: "Hello! I'm Carla.",
          model_response_es: '¡Hola! Soy Carla.',
          self_assessment_checklist_es: ["¿Incluí 'I' antes del verbo?"],
        },
        {
          section_id: 'A1-U01-L01-S09',
          cycle_stage: 'reflect' as const,
          type: 'lesson_review' as const,
          title_es: 'Resumen y repaso',
          summary_points_es: ['Good evening saluda; Good night despide.'],
          reflection_prompt_es: '¿Qué expresión quieres repasar mañana?',
          smart_review_seed_items: [
            {
              review_item_id: 'REV-A1-U01-L01-01',
              target_type: 'functional_phrase',
              target_ref: 'VOC-A1-01-02',
              linked_exercise_id: 'A1-U01-L01-EX01',
              rationale_es: 'Distinción Good evening vs Good night.',
            },
          ],
        },
      ],
    },
  };
}

describe('curriculumSchema (dominio puro)', () => {
  it('acepta payloads públicos limpios para unidad, lección completa (9 secciones) y los 3 tipos de ejercicio', () => {
    expect(PublicUnitSchema.safeParse(buildValidPublicUnit()).success).toBe(
      true,
    );
    expect(
      PublicLessonVersionSchema.safeParse(buildValidPublicLessonVersion())
        .success,
    ).toBe(true);
    expect(
      PublicExercisePromptSchema.safeParse(buildValidMultipleChoicePrompt())
        .success,
    ).toBe(true);
    expect(
      PublicExercisePromptSchema.safeParse(buildValidFillInTheBlankPrompt())
        .success,
    ).toBe(true);
    expect(
      PublicExercisePromptSchema.safeParse(buildValidWordOrderingPrompt())
        .success,
    ).toBe(true);
  });

  it('detecta recursivamente cualquiera de las 10 claves prohibidas en raíz o anidadas', () => {
    expect(FORBIDDEN_PUBLIC_CURRICULUM_KEYS).toHaveLength(10);

    for (const forbiddenKey of FORBIDDEN_PUBLIC_CURRICULUM_KEYS) {
      expect(
        findForbiddenPublicCurriculumKeys({ [forbiddenKey]: 'secret' }),
      ).toEqual([`$.${forbiddenKey}`]);

      expect(
        findForbiddenPublicCurriculumKeys({
          sections: [{ exercises: [{ nested: { [forbiddenKey]: 'secret' } }] }],
        }),
      ).toEqual([`$.sections[0].exercises[0].nested.${forbiddenKey}`]);
    }
  });

  it('rechaza cada una de las 10 claves prohibidas en raíz y anidadas en PublicUnitSchema, PublicExercisePromptSchema y PublicLessonVersionSchema', () => {
    for (const forbiddenKey of FORBIDDEN_PUBLIC_CURRICULUM_KEYS) {
      // 1. Raíz de unidad y anidado en vocabulary_bank
      const unitRootLeak = {
        ...buildValidPublicUnit(),
        [forbiddenKey]: 'leak',
      };
      expect(PublicUnitSchema.safeParse(unitRootLeak).success).toBe(false);

      const unitNested = buildValidPublicUnit();
      const unitNestedLeak = {
        ...unitNested,
        vocabulary_bank: [
          {
            ...unitNested.vocabulary_bank[0],
            [forbiddenKey]: 'leak',
          },
        ],
      };
      expect(PublicUnitSchema.safeParse(unitNestedLeak).success).toBe(false);

      // 2. Raíz de ejercicio y anidado dentro de options
      const promptRootLeak = {
        ...buildValidMultipleChoicePrompt(),
        [forbiddenKey]: 'leak',
      };
      expect(
        PublicExercisePromptSchema.safeParse(promptRootLeak).success,
      ).toBe(false);

      const promptBase = buildValidMultipleChoicePrompt();
      const promptNestedLeak = {
        ...promptBase,
        options: [
          { ...promptBase.options[0], [forbiddenKey]: 'leak' },
          promptBase.options[1],
        ],
      };
      expect(
        PublicExercisePromptSchema.safeParse(promptNestedLeak).success,
      ).toBe(false);

      // 3. Raíz de lección y anidado en sections[].exercises[]
      const lessonRootLeak = {
        ...buildValidPublicLessonVersion(),
        [forbiddenKey]: 'leak',
      };
      expect(
        PublicLessonVersionSchema.safeParse(lessonRootLeak).success,
      ).toBe(false);

      const lessonBase = buildValidPublicLessonVersion();
      const practiceIndex = lessonBase.content_json.sections.findIndex(
        (section) => section.type === 'practice',
      );
      const practiceSection = lessonBase.content_json.sections[practiceIndex];
      if (!practiceSection || practiceSection.type !== 'practice') {
        throw new Error('Practice section missing in test fixture');
      }
      const pollutedSections = lessonBase.content_json.sections.map(
        (section, idx) =>
          idx === practiceIndex
            ? {
                ...practiceSection,
                exercises: [
                  {
                    ...practiceSection.exercises[0],
                    [forbiddenKey]: 'leak',
                  },
                ],
              }
            : section,
      );
      const lessonNestedLeak = {
        ...lessonBase,
        content_json: {
          ...lessonBase.content_json,
          sections: pollutedSections,
        },
      };
      expect(
        PublicLessonVersionSchema.safeParse(lessonNestedLeak).success,
      ).toBe(false);
    }
  });

  it('valida ServerAnswerKeySchema para los 3 tipos del Vertical Slice y rechaza payloads inválidos', () => {
    const multipleChoiceKey = {
      exercise_type: 'multiple_choice' as const,
      correct_option_id: 'b',
      expected_answer: 'Good evening, everyone!',
      accepted_answers: ['b'],
      feedback_correct_es: '¡Exacto!',
      feedback_incorrect_es: 'Recuerda usar Good evening al llegar.',
      feedback_by_distractor: {
        a: 'Good night es despedida.',
      },
      explanation_es: 'Diferencia entre Good evening y Good night.',
      example_en: 'Good evening, everyone!',
      review_status: 'verified_independently_draft',
    };

    const fillInTheBlankKey = {
      exercise_type: 'fill_in_the_blank' as const,
      expected_answer: "I'm",
      accepted_answers: ["I'm", 'I am'],
      normalization_rules: {
        unicode_nfc: true,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
        case_insensitive: true,
        normalize_typographic_apostrophe: true,
        strip_terminal_punctuation: false,
      },
      feedback_correct_es: '¡Correcto!',
      feedback_incorrect_es: 'Incluye siempre el sujeto I.',
      common_error_feedback: {
        am: 'Falta el pronombre sujeto I.',
      },
      explanation_es: 'En inglés el sujeto es obligatorio.',
      example_en: "Hello! I'm Elena.",
      review_status: 'verified_independently_draft',
    };

    const wordOrderingKey = {
      exercise_type: 'word_ordering' as const,
      expected_answer: 'Hello, my name is Daniel.',
      expected_token_order: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
      accepted_answers: ['Hello, my name is Daniel.'],
      normalization_rules: {
        unicode_nfc: true,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
        case_insensitive: false,
        normalize_typographic_apostrophe: true,
        strip_terminal_punctuation: false,
      },
      feedback_correct_es: '¡Perfecto!',
      feedback_incorrect_es: 'Revisa el orden de las palabras.',
      explanation_es: 'Orden Sujeto + be + complemento.',
      example_en: 'Hello, my name is Elena.',
      review_status: 'verified_independently_draft',
    };

    expect(ServerAnswerKeySchema.safeParse(multipleChoiceKey).success).toBe(
      true,
    );
    expect(ServerAnswerKeySchema.safeParse(fillInTheBlankKey).success).toBe(
      true,
    );
    expect(ServerAnswerKeySchema.safeParse(wordOrderingKey).success).toBe(true);

    // Rechaza un multiple_choice sin correct_option_id
    const { correct_option_id: _omitted, ...missingOptionId } =
      multipleChoiceKey;
    void _omitted;
    expect(ServerAnswerKeySchema.safeParse(missingOptionId).success).toBe(
      false,
    );

    // Rechaza un word_ordering sin expected_token_order
    const { expected_token_order: _omittedOrder, ...missingTokenOrder } =
      wordOrderingKey;
    void _omittedOrder;
    expect(ServerAnswerKeySchema.safeParse(missingTokenOrder).success).toBe(
      false,
    );

    // Rechaza campos extra no declarados
    expect(
      ServerAnswerKeySchema.safeParse({
        ...fillInTheBlankKey,
        unexpected_field: true,
      }).success,
    ).toBe(false);
  });
});
