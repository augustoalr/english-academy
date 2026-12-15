import { z } from 'zod';
import { trimExerciseWhitespace } from './answerNormalization';
import type { ServiceResult } from './appStatus';
import { findForbiddenPublicCurriculumKeys } from './curriculumSchema';

export const MAX_FILL_IN_THE_BLANK_LENGTH = 500;
export const MAX_WORD_ORDERING_TOKEN_LENGTH = 100;

export const MultipleChoiceResponsePayloadSchema = z
  .object({
    selected_option_id: z
      .string()
      .refine((value) => trimExerciseWhitespace(value).length > 0, {
        message: 'Debes seleccionar una opción válida.',
      }),
  })
  .strict();

export const FillInTheBlankResponsePayloadSchema = z
  .object({
    text: z
      .string()
      .max(MAX_FILL_IN_THE_BLANK_LENGTH)
      .refine((value) => trimExerciseWhitespace(value).length > 0, {
        message: 'La respuesta no puede estar vacía.',
      }),
  })
  .strict();

export const WordOrderingResponsePayloadSchema = z
  .object({
    ordered_tokens: z
      .array(z.string().min(1).max(MAX_WORD_ORDERING_TOKEN_LENGTH))
      .min(1),
  })
  .strict();

export const MultipleChoiceSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('multiple_choice'),
    response: MultipleChoiceResponsePayloadSchema,
  })
  .strict();

export const FillInTheBlankSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('fill_in_the_blank'),
    response: FillInTheBlankResponsePayloadSchema,
  })
  .strict();

export const WordOrderingSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('word_ordering'),
    response: WordOrderingResponsePayloadSchema,
  })
  .strict();

export const ExerciseSubmissionSchema = z.discriminatedUnion('exerciseType', [
  MultipleChoiceSubmissionSchema,
  FillInTheBlankSubmissionSchema,
  WordOrderingSubmissionSchema,
]);

export const AttemptOutcomeSchema = z.enum(['correct', 'incorrect']);

export const AttemptReviewTagsSchema = z
  .object({
    skill_tags: z.array(z.string().min(1)),
    grammar_tags: z.array(z.string().min(1)),
    vocabulary_tags: z.array(z.string().min(1)),
  })
  .strict();

export const SubmitAttemptResponseSchema = z
  .object({
    attempt_id: z.string().uuid(),
    exercise_version_id: z.string().uuid(),
    exercise_id: z.string().min(1),
    content_version: z.number().int().positive(),
    is_correct: z.boolean(),
    outcome: AttemptOutcomeSchema,
    score: z.number().int().nonnegative(),
    max_score: z.number().int().positive(),
    normalized_response: z.string(),
    feedback_es: z.string().min(1),
    explanation_es: z.string().min(1),
    example_en: z.string().min(1),
    review_tags: AttemptReviewTagsSchema,
    correct_answer_display: z.string().min(1).nullable(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
    for (const forbiddenPath of forbiddenPaths) {
      ctx.addIssue({
        code: 'custom',
        message: `Clave privada de respuesta prohibida en respuesta de intento: ${forbiddenPath}`,
      });
    }

    if (
      (value.is_correct && value.outcome !== 'correct') ||
      (!value.is_correct && value.outcome !== 'incorrect')
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Inconsistencia entre is_correct y outcome.',
      });
    }

    if (value.score > value.max_score) {
      ctx.addIssue({
        code: 'custom',
        message: 'score no puede ser mayor que max_score.',
      });
    }

    if (!value.is_correct && value.correct_answer_display !== null) {
      ctx.addIssue({
        code: 'custom',
        message:
          'correct_answer_display debe ser null cuando el intento es incorrecto.',
      });
    }
  });

export type ExerciseSubmissionInput = z.infer<typeof ExerciseSubmissionSchema>;
export type AttemptOutcome = z.infer<typeof AttemptOutcomeSchema>;
export type AttemptReviewTags = z.infer<typeof AttemptReviewTagsSchema>;
export type SubmitAttemptResponse = z.infer<typeof SubmitAttemptResponseSchema>;

export type AttemptErrorCode =
  | 'UNAUTHENTICATED'
  | 'EXERCISE_NOT_AVAILABLE'
  | 'INVALID_RESPONSE'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type AttemptResult<T> = ServiceResult<T, AttemptErrorCode>;
