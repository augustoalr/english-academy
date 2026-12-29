import { z } from 'zod';
import { trimExerciseWhitespace } from './answerNormalization';
import type { ServiceResult } from './appStatus';
import type { CefrLevelId } from './catalog';
import {
  ExerciseDifficultySchema,
  findForbiddenPublicCurriculumKeys,
  MatchingItemSchema,
  MultipleChoiceOptionSchema,
} from './curriculumSchema';
import {
  AttemptOutcomeSchema,
  FillInTheBlankResponsePayloadSchema,
  MatchingResponsePayloadSchema,
  MAX_FILL_IN_THE_BLANK_LENGTH,
  MultipleChoiceResponsePayloadSchema,
  WordOrderingResponsePayloadSchema,
} from './exerciseAttempt';

const NonEmptyStringSchema = z.string().trim().min(1);

function addForbiddenKeySuperRefine(
  value: unknown,
  ctx: z.RefinementCtx,
): void {
  const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
  for (const forbiddenPath of forbiddenPaths) {
    ctx.addIssue({
      code: 'custom',
      message: `Clave privada de respuesta prohibida en payload público de evaluación: ${forbiddenPath}`,
    });
  }
}

export const AssessmentExerciseTypeSchema = z.enum([
  'multiple_choice',
  'fill_in_the_blank',
  'word_ordering',
  'matching',
  'sentence_transformation',
  'short_answer',
  'reading_comprehension',
  'true_false',
]);

export const UnitAssessmentBlueprintSchema = z
  .object({
    outcomes_assessed: z.array(NonEmptyStringSchema).min(1),
    skills_assessed: z.array(NonEmptyStringSchema).min(1),
    objective_item_count: z.number().int().positive(),
    total_objective_points: z.number().int().positive(),
    pass_threshold_percent: z.number().int().min(1).max(100),
    pass_threshold_note: NonEmptyStringSchema,
    estimated_minutes: z.number().int().positive(),
    time_limit_enforced: z.boolean(),
    retry_policy: NonEmptyStringSchema,
    security_policy: NonEmptyStringSchema,
    limitations_disclosure_es: NonEmptyStringSchema,
    weighting: z.record(NonEmptyStringSchema, z.number().int().positive()),
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const UnitAssessmentReadingStimulusSchema = z
  .object({
    source_marker: NonEmptyStringSchema,
    title_en: NonEmptyStringSchema,
    passage_en: NonEmptyStringSchema,
    word_count: z.number().int().positive(),
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const UnitAssessmentGuidedProductiveTaskSchema = z
  .object({
    task_id: NonEmptyStringSchema,
    scored_automatically: z.literal(false),
    outcome_refs: z.array(NonEmptyStringSchema).min(1),
    instruction_es: NonEmptyStringSchema,
    model_answer_en: NonEmptyStringSchema,
    self_assessment_rubric_es: z.array(NonEmptyStringSchema).min(1),
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

const BasePublicAssessmentItemFields = {
  exercise_id: NonEmptyStringSchema,
  outcome_ref: NonEmptyStringSchema,
  instruction_es: NonEmptyStringSchema,
  prompt: NonEmptyStringSchema,
  skill_tags: z.array(NonEmptyStringSchema),
  grammar_tags: z.array(NonEmptyStringSchema),
  vocabulary_tags: z.array(NonEmptyStringSchema),
  difficulty: ExerciseDifficultySchema,
  points: z.number().int().positive(),
} as const;

export const PublicAssessmentMultipleChoiceItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('multiple_choice'),
    options: z.array(MultipleChoiceOptionSchema).min(2),
  })
  .strict();

export const PublicAssessmentFillInTheBlankItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('fill_in_the_blank'),
    stimulus: NonEmptyStringSchema,
    input_hint_es: NonEmptyStringSchema,
  })
  .strict();

export const PublicAssessmentWordOrderingItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('word_ordering'),
    tokens: z.array(NonEmptyStringSchema).min(2),
  })
  .strict();

export const PublicAssessmentMatchingItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('matching'),
    left_items: z.array(MatchingItemSchema).min(2),
    right_items: z.array(MatchingItemSchema).min(2),
  })
  .strict();

export const PublicAssessmentSentenceTransformationItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('sentence_transformation'),
    stimulus: NonEmptyStringSchema,
    input_hint_es: NonEmptyStringSchema,
  })
  .strict();

export const PublicAssessmentShortAnswerItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('short_answer'),
    stimulus: NonEmptyStringSchema,
    input_hint_es: NonEmptyStringSchema,
  })
  .strict();

export const PublicAssessmentReadingComprehensionItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('reading_comprehension'),
    options: z.array(MultipleChoiceOptionSchema).min(2),
  })
  .strict();

export const PublicAssessmentTrueFalseItemSchema = z
  .object({
    ...BasePublicAssessmentItemFields,
    type: z.literal('true_false'),
    options: z.array(MultipleChoiceOptionSchema).min(2),
  })
  .strict();

export const PublicAssessmentItemSchema = z
  .discriminatedUnion('type', [
    PublicAssessmentMultipleChoiceItemSchema,
    PublicAssessmentFillInTheBlankItemSchema,
    PublicAssessmentWordOrderingItemSchema,
    PublicAssessmentMatchingItemSchema,
    PublicAssessmentSentenceTransformationItemSchema,
    PublicAssessmentShortAnswerItemSchema,
    PublicAssessmentReadingComprehensionItemSchema,
    PublicAssessmentTrueFalseItemSchema,
  ])
  .superRefine(addForbiddenKeySuperRefine);

export const AssessmentItemEntrySchema = z
  .object({
    id: z.string().uuid(),
    itemId: NonEmptyStringSchema,
    sortOrder: z.number().int().positive(),
    exerciseType: AssessmentExerciseTypeSchema,
    outcomeRef: NonEmptyStringSchema,
    points: z.number().int().positive(),
    prompt: PublicAssessmentItemSchema,
  })
  .strict()
  .superRefine((entry, ctx) => {
    if (entry.prompt.exercise_id !== entry.itemId) {
      ctx.addIssue({
        code: 'custom',
        message: 'prompt.exercise_id debe coincidir con itemId.',
      });
    }
    if (entry.prompt.type !== entry.exerciseType) {
      ctx.addIssue({
        code: 'custom',
        message: 'prompt.type debe coincidir con exerciseType.',
      });
    }
    if (entry.prompt.outcome_ref !== entry.outcomeRef) {
      ctx.addIssue({
        code: 'custom',
        message: 'prompt.outcome_ref debe coincidir con outcomeRef.',
      });
    }
    if (entry.prompt.points !== entry.points) {
      ctx.addIssue({
        code: 'custom',
        message: 'prompt.points debe coincidir con points.',
      });
    }
  });

export const UnitAssessmentDetailSchema = z
  .object({
    assessmentId: NonEmptyStringSchema,
    unitId: NonEmptyStringSchema,
    versionId: z.string().uuid(),
    versionNumber: z.number().int().positive(),
    titleEn: NonEmptyStringSchema,
    titleEs: NonEmptyStringSchema,
    passThresholdPercent: z.number().int().min(1).max(100),
    estimatedMinutes: z.number().int().positive(),
    blueprint: UnitAssessmentBlueprintSchema,
    readingStimulus: UnitAssessmentReadingStimulusSchema.nullable(),
    guidedProductiveTask: UnitAssessmentGuidedProductiveTaskSchema.nullable(),
    items: z.array(AssessmentItemEntrySchema).min(1),
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const AssessmentItemResultSchema = z
  .object({
    item_id: NonEmptyStringSchema,
    exercise_type: AssessmentExerciseTypeSchema,
    outcome_ref: NonEmptyStringSchema,
    is_correct: z.boolean(),
    outcome: AttemptOutcomeSchema,
    points_earned: z.number().int().nonnegative(),
    max_points: z.number().int().positive(),
    normalized_response: z.string(),
    feedback_es: NonEmptyStringSchema,
    explanation_es: NonEmptyStringSchema,
    example_en: NonEmptyStringSchema,
    correct_answer_display: z.string().min(1).nullable(),
    evidence_span_display: z.string().min(1).nullable(),
  })
  .strict()
  .superRefine((value, ctx) => {
    addForbiddenKeySuperRefine(value, ctx);

    if (
      (value.is_correct && value.outcome !== 'correct') ||
      (!value.is_correct && value.outcome !== 'incorrect')
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Inconsistencia entre is_correct y outcome.',
      });
    }

    if (value.points_earned > value.max_points) {
      ctx.addIssue({
        code: 'custom',
        message: 'points_earned no puede superar max_points.',
      });
    }

    if (!value.is_correct && value.correct_answer_display !== null) {
      ctx.addIssue({
        code: 'custom',
        message:
          'correct_answer_display debe ser null cuando el ítem es incorrecto.',
      });
    }

    if (!value.is_correct && value.evidence_span_display !== null) {
      ctx.addIssue({
        code: 'custom',
        message:
          'evidence_span_display debe ser null cuando el ítem es incorrecto.',
      });
    }
  });

export const AssessmentResponsePayloadSchema = z.union([
  MultipleChoiceResponsePayloadSchema,
  FillInTheBlankResponsePayloadSchema,
  WordOrderingResponsePayloadSchema,
  MatchingResponsePayloadSchema,
]);

export const UnitAssessmentModeSchema = z.enum(['standard', 'placement']);

export const SubmitUnitAssessmentRequestSchema = z
  .object({
    assessmentVersionId: z.string().uuid(),
    responses: z
      .record(NonEmptyStringSchema, AssessmentResponsePayloadSchema)
      .superRefine((responses, ctx) => {
        if (Object.keys(responses).length < 1) {
          ctx.addIssue({
            code: 'custom',
            message: 'Debes incluir al menos una respuesta.',
          });
        }
      }),
    mode: UnitAssessmentModeSchema.optional(),
  })
  .strict();

export const SubmitUnitAssessmentResponseSchema = z
  .object({
    attempt_id: z.string().uuid(),
    assessment_id: NonEmptyStringSchema,
    assessment_version_id: z.string().uuid(),
    unit_id: NonEmptyStringSchema,
    content_version: z.number().int().positive(),
    attempt_number: z.number().int().positive(),
    earned_points: z.number().int().nonnegative(),
    max_points: z.number().int().positive(),
    score_percent: z.number().int().min(0).max(100),
    pass_threshold_percent: z.number().int().min(1).max(100),
    passed: z.boolean(),
    submitted_at: NonEmptyStringSchema,
    item_results: z.array(AssessmentItemResultSchema).min(1),
  })
  .strict()
  .superRefine((value, ctx) => {
    addForbiddenKeySuperRefine(value, ctx);

    if (value.earned_points > value.max_points) {
      ctx.addIssue({
        code: 'custom',
        message: 'earned_points no puede superar max_points.',
      });
    }

    if (value.passed !== (value.score_percent >= value.pass_threshold_percent)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Inconsistencia entre passed, score_percent y pass_threshold_percent.',
      });
    }
  });

export const AssessmentAttemptSummarySchema = z
  .object({
    attemptId: z.string().uuid(),
    assessmentId: NonEmptyStringSchema,
    assessmentVersionId: z.string().uuid(),
    unitId: NonEmptyStringSchema,
    contentVersion: z.number().int().positive(),
    attemptNumber: z.number().int().positive(),
    earnedPoints: z.number().int().nonnegative(),
    maxPoints: z.number().int().positive(),
    scorePercent: z.number().int().min(0).max(100),
    passThresholdPercent: z.number().int().min(1).max(100),
    passed: z.boolean(),
    submittedAt: NonEmptyStringSchema,
    itemResults: z.array(AssessmentItemResultSchema).min(1),
  })
  .strict()
  .superRefine((value, ctx) => {
    addForbiddenKeySuperRefine(value, ctx);

    if (value.earnedPoints > value.maxPoints) {
      ctx.addIssue({
        code: 'custom',
        message: 'earnedPoints no puede superar maxPoints.',
      });
    }

    if (value.passed !== (value.scorePercent >= value.passThresholdPercent)) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Inconsistencia entre passed, scorePercent y passThresholdPercent.',
      });
    }
  });

export type AssessmentExerciseType = z.infer<typeof AssessmentExerciseTypeSchema>;
export type UnitAssessmentBlueprint = z.infer<
  typeof UnitAssessmentBlueprintSchema
>;
export type UnitAssessmentReadingStimulus = z.infer<
  typeof UnitAssessmentReadingStimulusSchema
>;
export type UnitAssessmentGuidedProductiveTask = z.infer<
  typeof UnitAssessmentGuidedProductiveTaskSchema
>;
export type PublicAssessmentItem = z.infer<typeof PublicAssessmentItemSchema>;
export type AssessmentItemEntry = z.infer<typeof AssessmentItemEntrySchema>;
export type UnitAssessmentDetail = z.infer<typeof UnitAssessmentDetailSchema>;
export type AssessmentItemResult = z.infer<typeof AssessmentItemResultSchema>;
export type AssessmentResponsePayload = z.infer<
  typeof AssessmentResponsePayloadSchema
>;
export type UnitAssessmentMode = z.infer<typeof UnitAssessmentModeSchema>;
export type SubmitUnitAssessmentInput = z.infer<
  typeof SubmitUnitAssessmentRequestSchema
>;
export type SubmitUnitAssessmentResponse = z.infer<
  typeof SubmitUnitAssessmentResponseSchema
>;
export type AssessmentAttemptSummary = z.infer<
  typeof AssessmentAttemptSummarySchema
>;

export interface UnitAssessmentWorkspace {
  readonly assessment: UnitAssessmentDetail;
  readonly publishedLessonsCount: number;
  readonly completedLessonsCount: number;
  readonly isUnlocked: boolean;
  readonly bestAttempt: AssessmentAttemptSummary | null;
  readonly latestAttempt: AssessmentAttemptSummary | null;
  readonly attemptsHistory: readonly AssessmentAttemptSummary[];
  readonly mode?: UnitAssessmentMode;
  readonly placementTargetLevelId?: CefrLevelId | null;
  readonly placementTargetUnitId?: string | null;
  readonly placementPrerequisiteLevelId?: CefrLevelId | null;
  readonly placementLockReason?: 'LEVEL_LOCKED' | 'PLACEMENT_NOT_AVAILABLE' | null;
}

export type UnitAssessmentErrorCode =
  | 'UNAUTHENTICATED'
  | 'NOT_FOUND'
  | 'ASSESSMENT_LOCKED'
  | 'LEVEL_LOCKED'
  | 'PLACEMENT_NOT_AVAILABLE'
  | 'INVALID_RESPONSES'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type UnitAssessmentResult<T> = ServiceResult<T, UnitAssessmentErrorCode>;

export type AssessmentDraftResponse =
  | { readonly kind: 'choice'; readonly selectedOptionId: string }
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'word_ordering'; readonly selectedIndices: readonly number[] }
  | { readonly kind: 'matching'; readonly pairs: Readonly<Record<string, string>> };

export type ValidateAssessmentResponsesResult =
  | {
      readonly valid: true;
      readonly payload: Readonly<Record<string, AssessmentResponsePayload>>;
    }
  | {
      readonly valid: false;
      readonly missingItemIds: readonly string[];
    };

function areTokenMultisetsEqual(
  expectedTokens: readonly string[],
  submittedTokens: readonly string[],
): boolean {
  if (expectedTokens.length !== submittedTokens.length) {
    return false;
  }
  const sortedExpected = [...expectedTokens].sort();
  const sortedSubmitted = [...submittedTokens].sort();
  return sortedExpected.every((token, index) => token === sortedSubmitted[index]);
}

/**
 * Valida en el cliente que todos los ítems de la evaluación tienen una respuesta
 * completa y bien formada antes de invocar el RPC `submit_unit_assessment`.
 */
export function validateAssessmentResponsesComplete(
  items: readonly AssessmentItemEntry[],
  responses: Readonly<Record<string, AssessmentDraftResponse | undefined>>,
): ValidateAssessmentResponsesResult {
  const missingItemIds: string[] = [];
  const payload: Record<string, AssessmentResponsePayload> = {};

  for (const item of items) {
    const draft = responses[item.itemId];
    const prompt = item.prompt;

    if (!draft) {
      missingItemIds.push(item.itemId);
      continue;
    }

    switch (prompt.type) {
      case 'multiple_choice':
      case 'reading_comprehension':
      case 'true_false': {
        if (draft.kind !== 'choice') {
          missingItemIds.push(item.itemId);
          break;
        }
        const isValidOption = prompt.options.some(
          (option) => option.id === draft.selectedOptionId,
        );
        if (!isValidOption) {
          missingItemIds.push(item.itemId);
          break;
        }
        payload[item.itemId] = { selected_option_id: draft.selectedOptionId };
        break;
      }

      case 'fill_in_the_blank':
      case 'sentence_transformation':
      case 'short_answer': {
        if (draft.kind !== 'text') {
          missingItemIds.push(item.itemId);
          break;
        }
        const trimmed = trimExerciseWhitespace(draft.text);
        if (
          trimmed.length === 0 ||
          draft.text.length > MAX_FILL_IN_THE_BLANK_LENGTH
        ) {
          missingItemIds.push(item.itemId);
          break;
        }
        payload[item.itemId] = { text: trimmed };
        break;
      }

      case 'word_ordering': {
        if (draft.kind !== 'word_ordering') {
          missingItemIds.push(item.itemId);
          break;
        }
        if (draft.selectedIndices.length !== prompt.tokens.length) {
          missingItemIds.push(item.itemId);
          break;
        }
        const seen = new Set<number>();
        const orderedTokens: string[] = [];
        let invalidIndex = false;
        for (const index of draft.selectedIndices) {
          if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= prompt.tokens.length ||
            seen.has(index)
          ) {
            invalidIndex = true;
            break;
          }
          seen.add(index);
          orderedTokens.push(prompt.tokens[index]!);
        }
        if (
          invalidIndex ||
          !areTokenMultisetsEqual(prompt.tokens, orderedTokens)
        ) {
          missingItemIds.push(item.itemId);
          break;
        }
        payload[item.itemId] = { ordered_tokens: orderedTokens };
        break;
      }

      case 'matching': {
        if (draft.kind !== 'matching') {
          missingItemIds.push(item.itemId);
          break;
        }
        const validRightIds = new Set(prompt.right_items.map((r) => r.id));
        const seenRightIds = new Set<string>();
        const pairs: Record<string, string> = {};
        let invalidPair = false;

        for (const leftItem of prompt.left_items) {
          const rightId = draft.pairs[leftItem.id];
          if (
            !rightId ||
            !validRightIds.has(rightId) ||
            seenRightIds.has(rightId)
          ) {
            invalidPair = true;
            break;
          }
          seenRightIds.add(rightId);
          pairs[leftItem.id] = rightId;
        }

        if (invalidPair) {
          missingItemIds.push(item.itemId);
          break;
        }
        payload[item.itemId] = { pairs };
        break;
      }
    }
  }

  if (missingItemIds.length > 0) {
    return { valid: false, missingItemIds };
  }

  return { valid: true, payload };
}

export function mapSubmitResponseToAttemptSummary(
  response: SubmitUnitAssessmentResponse,
): AssessmentAttemptSummary {
  return {
    attemptId: response.attempt_id,
    assessmentId: response.assessment_id,
    assessmentVersionId: response.assessment_version_id,
    unitId: response.unit_id,
    contentVersion: response.content_version,
    attemptNumber: response.attempt_number,
    earnedPoints: response.earned_points,
    maxPoints: response.max_points,
    scorePercent: response.score_percent,
    passThresholdPercent: response.pass_threshold_percent,
    passed: response.passed,
    submittedAt: response.submitted_at,
    itemResults: response.item_results,
  };
}
