import { z } from 'zod';
import { trimExerciseWhitespace } from './answerNormalization';
import type { ServiceResult } from './appStatus';
import { findForbiddenPublicCurriculumKeys } from './curriculumSchema';

export const MAX_FILL_IN_THE_BLANK_LENGTH = 500;
export const MAX_WORD_ORDERING_TOKEN_LENGTH = 100;
export const MAX_MATCHING_ID_LENGTH = 100;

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

const MatchingResponseIdSchema = z
  .string()
  .max(MAX_MATCHING_ID_LENGTH)
  .refine((value) => trimExerciseWhitespace(value).length > 0, {
    message: 'El identificador de emparejamiento no puede estar vacío.',
  });

export const MatchingResponsePayloadSchema = z
  .object({
    pairs: z
      .record(MatchingResponseIdSchema, MatchingResponseIdSchema)
      .superRefine((pairs, ctx) => {
        const entries = Object.entries(pairs);
        if (entries.length < 1) {
          ctx.addIssue({
            code: 'custom',
            message: 'Debes emparejar al menos un elemento.',
          });
          return;
        }

        const seenRightIds = new Set<string>();
        for (const [, rightId] of entries) {
          if (seenRightIds.has(rightId)) {
            ctx.addIssue({
              code: 'custom',
              message:
                'Cada elemento de la derecha solo puede asignarse una vez.',
            });
            return;
          }
          seenRightIds.add(rightId);
        }
      }),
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

export const MatchingSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('matching'),
    response: MatchingResponsePayloadSchema,
  })
  .strict();

export const SentenceTransformationSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('sentence_transformation'),
    response: FillInTheBlankResponsePayloadSchema,
  })
  .strict();

export const ShortAnswerSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('short_answer'),
    response: FillInTheBlankResponsePayloadSchema,
  })
  .strict();

export const ReadingComprehensionSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('reading_comprehension'),
    response: MultipleChoiceResponsePayloadSchema,
  })
  .strict();

export const TrueFalseSubmissionSchema = z
  .object({
    exerciseVersionId: z.string().uuid(),
    exerciseType: z.literal('true_false'),
    response: MultipleChoiceResponsePayloadSchema,
  })
  .strict();

export const ExerciseSubmissionSchema = z.discriminatedUnion('exerciseType', [
  MultipleChoiceSubmissionSchema,
  FillInTheBlankSubmissionSchema,
  WordOrderingSubmissionSchema,
  MatchingSubmissionSchema,
  SentenceTransformationSubmissionSchema,
  ShortAnswerSubmissionSchema,
  ReadingComprehensionSubmissionSchema,
  TrueFalseSubmissionSchema,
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
    evidence_span_display: z.string().min(1).nullable().optional(),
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

    if (!value.is_correct && value.evidence_span_display != null) {
      ctx.addIssue({
        code: 'custom',
        message:
          'evidence_span_display debe ser null cuando el intento es incorrecto.',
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
  | 'LESSON_LOCKED'
  | 'INVALID_RESPONSE'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type AttemptResult<T> = ServiceResult<T, AttemptErrorCode>;
