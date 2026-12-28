import { z } from 'zod';
import { trimExerciseWhitespace } from './answerNormalization';

/**
 * Claves estrictamente prohibidas en cualquier payload público de currículo
 * (espejo exacto de la restricción CHECK recursiva en PostgreSQL).
 */
export const FORBIDDEN_PUBLIC_CURRICULUM_KEYS = [
  'correct_option_id',
  'expected_answer',
  'accepted_answers',
  'expected_pairs',
  'expected_token_order',
  'server_only_answer_keys',
  'answer_spec',
  'feedback_by_distractor',
  'common_error_feedback',
  'feedback_correct_es',
  'evidence_span',
] as const;

const FORBIDDEN_PUBLIC_KEY_SET: ReadonlySet<string> = new Set(
  FORBIDDEN_PUBLIC_CURRICULUM_KEYS,
);

/**
 * Recorre recursivamente cualquier valor JSON y devuelve las rutas donde
 * aparezca alguna clave prohibida en payloads públicos.
 */
export function findForbiddenPublicCurriculumKeys(
  value: unknown,
  pathPrefix = '$',
): string[] {
  if (value === null || typeof value !== 'object') {
    return [];
  }

  if (Array.isArray(value)) {
    const found: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
      found.push(
        ...findForbiddenPublicCurriculumKeys(
          value[index],
          `${pathPrefix}[${index}]`,
        ),
      );
    }
    return found;
  }

  const found: string[] = [];
  for (const [key, nestedValue] of Object.entries(
    value as Record<string, unknown>,
  )) {
    const currentPath = `${pathPrefix}.${key}`;
    if (FORBIDDEN_PUBLIC_KEY_SET.has(key)) {
      found.push(currentPath);
    }
    found.push(...findForbiddenPublicCurriculumKeys(nestedValue, currentPath));
  }
  return found;
}

function addForbiddenKeySuperRefine(
  value: unknown,
  ctx: z.RefinementCtx,
): void {
  const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
  for (const forbiddenPath of forbiddenPaths) {
    ctx.addIssue({
      code: 'custom',
      message: `Clave privada de respuesta prohibida en payload público: ${forbiddenPath}`,
    });
  }
}

const NonEmptyStringSchema = z.string().trim().min(1);

export const CurriculumStatusSchema = z.enum(['draft', 'published', 'retired']);
export const CefrLevelIdSchema = z.enum(['A1', 'A2', 'B1']);
export const ExerciseDifficultySchema = z.enum(['easy', 'medium', 'hard']);
export const ReviewPrioritySchema = z.enum(['high', 'medium', 'low']);

export const UnitLearningOutcomeSchema = z
  .object({
    id: NonEmptyStringSchema,
    statement_en: NonEmptyStringSchema,
    statement_es: NonEmptyStringSchema,
  })
  .strict();

export const UnitVocabularyItemSchema = z
  .object({
    vocab_id: NonEmptyStringSchema,
    lemma: NonEmptyStringSchema,
    part_of_speech: NonEmptyStringSchema,
    meaning_es: NonEmptyStringSchema,
    example_en: NonEmptyStringSchema,
    example_translation_es: NonEmptyStringSchema,
    level: CefrLevelIdSchema,
    unit_id: NonEmptyStringSchema,
    introduced_at: NonEmptyStringSchema,
    topic_tags: z.array(NonEmptyStringSchema).min(1),
    register: NonEmptyStringSchema,
    us_form: NonEmptyStringSchema,
    uk_form: NonEmptyStringSchema.nullable(),
    pronunciation_hint: NonEmptyStringSchema,
    audio_asset_id: NonEmptyStringSchema.nullable(),
    review_priority: ReviewPrioritySchema,
  })
  .strict();

export const PublicUnitSchema = z
  .object({
    id: NonEmptyStringSchema,
    level_id: CefrLevelIdSchema,
    sort_order: z.number().int().positive(),
    title_en: NonEmptyStringSchema,
    title_es: NonEmptyStringSchema,
    summary_es: NonEmptyStringSchema,
    learning_outcomes: z.array(UnitLearningOutcomeSchema).min(1),
    vocabulary_bank: z.array(UnitVocabularyItemSchema).min(1),
    status: CurriculumStatusSchema,
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

const BasePublicExercisePromptFields = {
  exercise_id: NonEmptyStringSchema,
  mvp_slice_compatible: z.boolean(),
  instruction_es: NonEmptyStringSchema,
  prompt: NonEmptyStringSchema,
  skill_tags: z.array(NonEmptyStringSchema),
  grammar_tags: z.array(NonEmptyStringSchema),
  vocabulary_tags: z.array(NonEmptyStringSchema),
  difficulty: ExerciseDifficultySchema,
  points: z.number().int().positive(),
  content_version: z.number().int().positive(),
} as const;

export const MultipleChoiceOptionSchema = z
  .object({
    id: NonEmptyStringSchema,
    text: NonEmptyStringSchema,
  })
  .strict();

export const PublicMultipleChoicePromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('multiple_choice'),
    options: z.array(MultipleChoiceOptionSchema).min(2),
  })
  .strict();

export const PublicFillInTheBlankPromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('fill_in_the_blank'),
    stimulus: NonEmptyStringSchema,
    input_hint_es: NonEmptyStringSchema,
  })
  .strict();

export const PublicWordOrderingPromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('word_ordering'),
    tokens: z.array(NonEmptyStringSchema).min(2),
  })
  .strict();

export const MatchingItemSchema = z
  .object({
    id: NonEmptyStringSchema,
    text: NonEmptyStringSchema,
  })
  .strict();

export const PublicMatchingPromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('matching'),
    left_items: z.array(MatchingItemSchema).min(2),
    right_items: z.array(MatchingItemSchema).min(2),
  })
  .strict();

export const PublicSentenceTransformationPromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('sentence_transformation'),
    stimulus: NonEmptyStringSchema,
    input_hint_es: NonEmptyStringSchema,
  })
  .strict();

export const PublicShortAnswerPromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('short_answer'),
    stimulus: NonEmptyStringSchema,
    input_hint_es: NonEmptyStringSchema,
  })
  .strict();

export const PublicReadingComprehensionPromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('reading_comprehension'),
    options: z.array(MultipleChoiceOptionSchema).min(2),
  })
  .strict();

export const PublicTrueFalsePromptSchema = z
  .object({
    ...BasePublicExercisePromptFields,
    type: z.literal('true_false'),
    options: z.array(MultipleChoiceOptionSchema).min(2),
  })
  .strict();

export const PublicExercisePromptSchema = z
  .discriminatedUnion('type', [
    PublicMultipleChoicePromptSchema,
    PublicFillInTheBlankPromptSchema,
    PublicWordOrderingPromptSchema,
    PublicMatchingPromptSchema,
    PublicSentenceTransformationPromptSchema,
    PublicShortAnswerPromptSchema,
    PublicReadingComprehensionPromptSchema,
    PublicTrueFalsePromptSchema,
  ])
  .superRefine(addForbiddenKeySuperRefine);

const ObjectivesSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('understand'),
    type: z.literal('objectives'),
    title_es: NonEmptyStringSchema,
    items_es: z.array(NonEmptyStringSchema).min(1),
  })
  .strict();

const ContextSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('understand'),
    type: z.literal('context'),
    title_es: NonEmptyStringSchema,
    body_es: NonEmptyStringSchema,
  })
  .strict();

const VocabularySectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('understand'),
    type: z.literal('vocabulary'),
    title_es: NonEmptyStringSchema,
    vocab_refs: z.array(NonEmptyStringSchema).min(1),
    pronunciation_tip_es: NonEmptyStringSchema,
  })
  .strict();

const ExplanationBlockSchema = z
  .object({
    subtitle_es: NonEmptyStringSchema,
    body_es: NonEmptyStringSchema,
  })
  .strict();

const ExplanationSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('understand'),
    type: z.literal('explanation'),
    title_es: NonEmptyStringSchema,
    blocks: z.array(ExplanationBlockSchema).min(1),
  })
  .strict();

const ExampleItemSchema = z
  .object({
    en: NonEmptyStringSchema,
    es: NonEmptyStringSchema,
    note_es: NonEmptyStringSchema,
  })
  .strict();

const ExamplesSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('observe'),
    type: z.literal('examples'),
    title_es: NonEmptyStringSchema,
    items: z.array(ExampleItemSchema).min(1),
  })
  .strict();

const DialogueTurnSchema = z
  .object({
    speaker: NonEmptyStringSchema,
    en: NonEmptyStringSchema,
    es: NonEmptyStringSchema,
  })
  .strict();

const DialogueSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('observe'),
    type: z.literal('dialogue'),
    title_es: NonEmptyStringSchema,
    context_es: NonEmptyStringSchema,
    audio_status: z.enum(['deferred_in_vertical_slice', 'ready']),
    turns: z.array(DialogueTurnSchema).min(1),
    guided_observation_es: NonEmptyStringSchema,
  })
  .strict();

export const ReadingGlossaryItemSchema = z
  .object({
    en: NonEmptyStringSchema,
    es: NonEmptyStringSchema,
  })
  .strict();

export const ReadingMetadataSchema = z
  .object({
    source_marker: NonEmptyStringSchema,
    rights_status: NonEmptyStringSchema,
    target_level: CefrLevelIdSchema,
    level_rationale: NonEmptyStringSchema,
    word_count: z.number().int().positive(),
    new_vocabulary_count: z.number().int().nonnegative(),
    comprehension_objectives: z.array(NonEmptyStringSchema).min(1),
  })
  .strict();

export const ReadingSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('observe'),
    type: z.literal('reading'),
    title_es: NonEmptyStringSchema,
    reading_metadata: ReadingMetadataSchema,
    passage_title_en: NonEmptyStringSchema,
    passage_en: NonEmptyStringSchema,
    glossary_es: z.array(ReadingGlossaryItemSchema),
  })
  .strict();

export const ListeningAudioMetadataSchema = z
  .object({
    audio_asset_id: NonEmptyStringSchema.nullable(),
    planned_variety: NonEmptyStringSchema,
    planned_speech_rate_wpm: z.number().int().positive(),
    speakers: z.array(NonEmptyStringSchema).min(1),
  })
  .strict();

export const ListeningSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('observe'),
    type: z.literal('listening'),
    title_es: NonEmptyStringSchema,
    asset_status: z.enum(['deferred_in_vertical_slice', 'ready']),
    fallback_note_es: NonEmptyStringSchema,
    audio_metadata: ListeningAudioMetadataSchema,
    transcript_en: NonEmptyStringSchema,
    pronunciation_reading_cue_es: NonEmptyStringSchema,
  })
  .strict();

const PracticeSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('practice'),
    type: z.literal('practice'),
    title_es: NonEmptyStringSchema,
    exercises: z.array(PublicExercisePromptSchema).min(1),
  })
  .strict();

export const RubricSelfAssessmentItemSchema = z
  .object({
    criterion_es: NonEmptyStringSchema,
    check_es: NonEmptyStringSchema,
  })
  .strict();

export const ProductionSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('apply'),
    type: z.literal('production'),
    title_es: NonEmptyStringSchema,
    grading_mode: z.literal('self_assessed_no_automated_ai_scoring'),
    task_es: NonEmptyStringSchema,
    required_elements_es: z.array(NonEmptyStringSchema).min(1),
    model_response_en: NonEmptyStringSchema,
    model_response_es: NonEmptyStringSchema,
    self_assessment_checklist_es: z.array(NonEmptyStringSchema).min(1).optional(),
    rubric_self_assessment: z
      .array(z.union([RubricSelfAssessmentItemSchema, NonEmptyStringSchema]))
      .min(1)
      .optional(),
  })
  .strict()
  .superRefine((section, ctx) => {
    if (
      section.self_assessment_checklist_es === undefined &&
      section.rubric_self_assessment === undefined
    ) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Production section must include self_assessment_checklist_es or rubric_self_assessment.',
      });
    }
  });

const SmartReviewSeedItemSchema = z
  .object({
    review_item_id: NonEmptyStringSchema,
    target_type: NonEmptyStringSchema,
    target_ref: NonEmptyStringSchema,
    linked_exercise_id: NonEmptyStringSchema,
    rationale_es: NonEmptyStringSchema,
  })
  .strict();

const LessonReviewSectionSchema = z
  .object({
    section_id: NonEmptyStringSchema,
    cycle_stage: z.literal('reflect'),
    type: z.literal('lesson_review'),
    title_es: NonEmptyStringSchema,
    summary_points_es: z.array(NonEmptyStringSchema).min(1),
    reflection_prompt_es: NonEmptyStringSchema,
    smart_review_seed_items: z.array(SmartReviewSeedItemSchema).min(1),
  })
  .strict();

export const LessonSectionSchema = z.discriminatedUnion('type', [
  ObjectivesSectionSchema,
  ContextSectionSchema,
  VocabularySectionSchema,
  ExplanationSectionSchema,
  ExamplesSectionSchema,
  DialogueSectionSchema,
  ReadingSectionSchema,
  ListeningSectionSchema,
  PracticeSectionSchema,
  ProductionSectionSchema,
  LessonReviewSectionSchema,
]);

export const PublicLessonContentSchema = z
  .object({
    prerequisites: z.array(NonEmptyStringSchema),
    learning_objectives: z.array(NonEmptyStringSchema).min(1),
    success_criteria: z.array(NonEmptyStringSchema).min(1),
    skill_tags: z.array(NonEmptyStringSchema).min(1),
    grammar_tags: z.array(NonEmptyStringSchema),
    vocabulary_tags: z.array(NonEmptyStringSchema),
    function_tags: z.array(NonEmptyStringSchema),
    pronunciation_tags: z.array(NonEmptyStringSchema),
    sections: z.array(LessonSectionSchema).min(1),
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const PublicLessonVersionSchema = z
  .object({
    id: z.string().uuid(),
    lesson_id: NonEmptyStringSchema,
    version_number: z.number().int().positive(),
    status: CurriculumStatusSchema,
    title_en: NonEmptyStringSchema,
    title_es: NonEmptyStringSchema,
    summary_es: NonEmptyStringSchema,
    estimated_minutes: z.number().int().positive(),
    content_json: PublicLessonContentSchema,
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

// --- Esquema exclusivo de servidor / semilla (nunca mezclado en los esquemas públicos) ---

export const NormalizationRulesSchema = z
  .object({
    unicode_nfc: z.boolean(),
    trim_whitespace: z.boolean(),
    collapse_internal_whitespace: z.boolean(),
    case_insensitive: z.boolean(),
    normalize_typographic_apostrophe: z.boolean(),
    strip_terminal_punctuation: z.boolean(),
  })
  .strict();

const BaseServerAnswerKeyFields = {
  expected_answer: NonEmptyStringSchema,
  accepted_answers: z.array(NonEmptyStringSchema).min(1),
  feedback_correct_es: NonEmptyStringSchema,
  feedback_incorrect_es: NonEmptyStringSchema,
  explanation_es: NonEmptyStringSchema,
  example_en: NonEmptyStringSchema,
  review_status: NonEmptyStringSchema,
  evidence_span: NonEmptyStringSchema.optional(),
} as const;

const MatchingPairIdSchema = z
  .string()
  .refine((value) => trimExerciseWhitespace(value).length > 0, {
    message: 'Los identificadores de expected_pairs no pueden estar vacíos.',
  });

const ExpectedPairsSchema = z
  .record(MatchingPairIdSchema, MatchingPairIdSchema)
  .superRefine((pairs, ctx) => {
    const entries = Object.entries(pairs);
    if (entries.length < 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'expected_pairs debe incluir al menos un par.',
      });
      return;
    }

    const seenRightIds = new Set<string>();
    for (const [leftId, rightId] of entries) {
      if (trimExerciseWhitespace(leftId).length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'Las claves de expected_pairs no pueden estar vacías.',
        });
      }
      if (trimExerciseWhitespace(rightId).length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'Los valores de expected_pairs no pueden estar vacíos.',
        });
      }
      if (seenRightIds.has(rightId)) {
        ctx.addIssue({
          code: 'custom',
          message: `Valor derecho duplicado en expected_pairs: ${rightId}`,
        });
      }
      seenRightIds.add(rightId);
    }
  });

const MultipleChoiceAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('multiple_choice'),
    correct_option_id: NonEmptyStringSchema,
    feedback_by_distractor: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

const FillInTheBlankAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('fill_in_the_blank'),
    normalization_rules: NormalizationRulesSchema,
    common_error_feedback: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

const WordOrderingAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('word_ordering'),
    expected_token_order: z.array(NonEmptyStringSchema).min(2),
    normalization_rules: NormalizationRulesSchema,
    common_error_feedback: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

const MatchingAnswerKeySchema = z
  .object({
    exercise_type: z.literal('matching'),
    expected_pairs: ExpectedPairsSchema,
    feedback_correct_es: NonEmptyStringSchema,
    feedback_incorrect_es: NonEmptyStringSchema,
    explanation_es: NonEmptyStringSchema,
    example_en: NonEmptyStringSchema,
    review_status: NonEmptyStringSchema,
    evidence_span: NonEmptyStringSchema.optional(),
  })
  .strict();

const SentenceTransformationAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('sentence_transformation'),
    normalization_rules: NormalizationRulesSchema,
    common_error_feedback: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

const ShortAnswerAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('short_answer'),
    normalization_rules: NormalizationRulesSchema,
    common_error_feedback: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

const ReadingComprehensionAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('reading_comprehension'),
    correct_option_id: NonEmptyStringSchema,
    feedback_by_distractor: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

const TrueFalseAnswerKeySchema = z
  .object({
    ...BaseServerAnswerKeyFields,
    exercise_type: z.literal('true_false'),
    correct_option_id: NonEmptyStringSchema,
    feedback_by_distractor: z
      .record(NonEmptyStringSchema, NonEmptyStringSchema)
      .optional(),
  })
  .strict();

export const ServerAnswerKeySchema = z.discriminatedUnion('exercise_type', [
  MultipleChoiceAnswerKeySchema,
  FillInTheBlankAnswerKeySchema,
  WordOrderingAnswerKeySchema,
  MatchingAnswerKeySchema,
  SentenceTransformationAnswerKeySchema,
  ShortAnswerAnswerKeySchema,
  ReadingComprehensionAnswerKeySchema,
  TrueFalseAnswerKeySchema,
]);

export type CurriculumStatus = z.infer<typeof CurriculumStatusSchema>;
export type NormalizationRules = z.infer<typeof NormalizationRulesSchema>;
export type PublicUnit = z.infer<typeof PublicUnitSchema>;
export type PublicExercisePrompt = z.infer<typeof PublicExercisePromptSchema>;
export type PublicLessonContent = z.infer<typeof PublicLessonContentSchema>;
export type PublicLessonVersion = z.infer<typeof PublicLessonVersionSchema>;
export type ServerAnswerKey = z.infer<typeof ServerAnswerKeySchema>;
