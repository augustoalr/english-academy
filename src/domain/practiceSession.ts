import {
  hasMatchingTokenMultiset,
  trimExerciseWhitespace,
} from './answerNormalization';
import {
  MAX_FILL_IN_THE_BLANK_LENGTH,
  type ExerciseSubmissionInput,
} from './exerciseAttempt';
import {
  canSubmitWordOrdering,
  type PublishedLessonExercise,
} from './lessonPlayer';
import {
  computeRequiredCorrectExercisesCount,
  hasMetLessonAccuracyThreshold,
  LESSON_PASS_THRESHOLD_PERCENT,
} from './lessonProgress';

export type PracticeDraftResponse =
  | { readonly kind: 'choice'; readonly selectedOptionId: string }
  | { readonly kind: 'text'; readonly text: string }
  | {
      readonly kind: 'word_ordering';
      readonly selectedIndices: readonly number[];
    }
  | {
      readonly kind: 'matching';
      readonly pairs: Readonly<Record<string, string>>;
    };

export interface PracticeBatchSubmissionItem {
  readonly exerciseId: string;
  readonly input: ExerciseSubmissionInput;
}

export type PracticeBatchValidationResult =
  | {
      readonly valid: true;
      readonly submissions: readonly PracticeBatchSubmissionItem[];
    }
  | {
      readonly valid: false;
      readonly missingExerciseIds: readonly string[];
    };

export interface PracticeRoundSummary {
  readonly totalCount: number;
  readonly correctCount: number;
  readonly requiredCorrectCount: number;
  readonly passed: boolean;
  readonly consecutiveFailedRounds: number;
  readonly shouldRecommendRestart: boolean;
}

export interface EvaluatePracticeRoundInput {
  readonly totalExercisesCount: number;
  readonly correctExerciseIds: ReadonlySet<string>;
  readonly previousConsecutiveFailedRounds: number;
  readonly thresholdPercent?: number;
}

/**
 * Asigna una pareja 1-a-1 de forma inmutable en ejercicios `matching`,
 * evitando que un mismo elemento derecho quede asignado a dos elementos izquierdos.
 */
export function assignMatchingDraftPair(
  currentPairs: Readonly<Record<string, string>>,
  leftId: string,
  rightId: string,
): Readonly<Record<string, string>> {
  const next: Record<string, string> = {};
  for (const [existingLeftId, existingRightId] of Object.entries(
    currentPairs,
  )) {
    if (existingLeftId === leftId) {
      continue;
    }
    if (rightId !== '' && existingRightId === rightId) {
      continue;
    }
    next[existingLeftId] = existingRightId;
  }
  if (rightId !== '') {
    next[leftId] = rightId;
  }
  return next;
}

/**
 * Valida un borrador de respuesta y construye el payload tipado para el RPC
 * `submit_exercise_attempt`. Soporta los 8 tipos de ejercicio del currículo.
 */
export function buildPracticeSubmissionInput(
  exercise: PublishedLessonExercise,
  draft: PracticeDraftResponse | undefined,
): ExerciseSubmissionInput | null {
  if (!draft) {
    return null;
  }

  const { prompt, exerciseVersionId } = exercise;

  switch (prompt.type) {
    case 'multiple_choice':
    case 'reading_comprehension':
    case 'true_false': {
      if (draft.kind !== 'choice') {
        return null;
      }
      const hasOption = prompt.options.some(
        (option) => option.id === draft.selectedOptionId,
      );
      if (!hasOption) {
        return null;
      }
      return {
        exerciseVersionId,
        exerciseType: prompt.type,
        response: { selected_option_id: draft.selectedOptionId },
      };
    }

    case 'fill_in_the_blank':
    case 'sentence_transformation':
    case 'short_answer': {
      if (draft.kind !== 'text') {
        return null;
      }
      if (draft.text.length > MAX_FILL_IN_THE_BLANK_LENGTH) {
        return null;
      }
      const trimmed = trimExerciseWhitespace(draft.text);
      if (trimmed.length === 0) {
        return null;
      }
      return {
        exerciseVersionId,
        exerciseType: prompt.type,
        response: { text: trimmed },
      };
    }

    case 'word_ordering': {
      if (draft.kind !== 'word_ordering') {
        return null;
      }
      if (!canSubmitWordOrdering(prompt.tokens, draft.selectedIndices)) {
        return null;
      }
      const orderedTokens = draft.selectedIndices.map(
        (tokenIndex) => prompt.tokens[tokenIndex]!,
      );
      if (!hasMatchingTokenMultiset(prompt.tokens, orderedTokens)) {
        return null;
      }
      return {
        exerciseVersionId,
        exerciseType: 'word_ordering',
        response: { ordered_tokens: orderedTokens },
      };
    }

    case 'matching': {
      if (draft.kind !== 'matching') {
        return null;
      }
      if (prompt.left_items.length === 0) {
        return null;
      }
      const validRightIds = new Set(prompt.right_items.map((item) => item.id));
      const seenRightIds = new Set<string>();
      const pairs: Record<string, string> = {};

      for (const leftItem of prompt.left_items) {
        const assignedRightId = draft.pairs[leftItem.id];
        if (
          !assignedRightId ||
          !validRightIds.has(assignedRightId) ||
          seenRightIds.has(assignedRightId)
        ) {
          return null;
        }
        seenRightIds.add(assignedRightId);
        pairs[leftItem.id] = assignedRightId;
      }

      return {
        exerciseVersionId,
        exerciseType: 'matching',
        response: { pairs },
      };
    }
  }
}

/**
 * Valida en bloque los ejercicios pendientes de una sección de práctica,
 * omitiendo aquellos ya bloqueados por acierto (`lockedCorrectIds`).
 */
export function validatePracticeBatch(
  exercises: readonly PublishedLessonExercise[],
  drafts: Readonly<Record<string, PracticeDraftResponse>>,
  lockedCorrectIds: ReadonlySet<string>,
): PracticeBatchValidationResult {
  const submissions: PracticeBatchSubmissionItem[] = [];
  const missingExerciseIds: string[] = [];

  for (const exercise of exercises) {
    if (lockedCorrectIds.has(exercise.exerciseId)) {
      continue;
    }

    const input = buildPracticeSubmissionInput(
      exercise,
      drafts[exercise.exerciseId],
    );
    if (input === null) {
      missingExerciseIds.push(exercise.exerciseId);
      continue;
    }

    submissions.push({
      exerciseId: exercise.exerciseId,
      input,
    });
  }

  if (missingExerciseIds.length > 0) {
    return {
      valid: false,
      missingExerciseIds,
    };
  }

  return {
    valid: true,
    submissions,
  };
}

/**
 * Evalúa el resultado de una ronda completa de práctica contra el umbral del 80 %
 * y determina si corresponde mostrar el aviso empático tras 2 fallos seguidos (Opción A).
 */
export function evaluatePracticeRound({
  totalExercisesCount,
  correctExerciseIds,
  previousConsecutiveFailedRounds,
  thresholdPercent = LESSON_PASS_THRESHOLD_PERCENT,
}: EvaluatePracticeRoundInput): PracticeRoundSummary {
  const totalCount =
    Number.isFinite(totalExercisesCount) && totalExercisesCount > 0
      ? Math.trunc(totalExercisesCount)
      : 0;
  const correctCount = Math.min(totalCount, correctExerciseIds.size);
  const requiredCorrectCount = computeRequiredCorrectExercisesCount(
    totalCount,
    thresholdPercent,
  );
  const passed = hasMetLessonAccuracyThreshold(
    correctCount,
    totalCount,
    thresholdPercent,
  );
  const normalizedPreviousFailures =
    Number.isFinite(previousConsecutiveFailedRounds) &&
    previousConsecutiveFailedRounds > 0
      ? Math.trunc(previousConsecutiveFailedRounds)
      : 0;
  const consecutiveFailedRounds = passed ? 0 : normalizedPreviousFailures + 1;
  const shouldRecommendRestart = !passed && consecutiveFailedRounds >= 2;

  return {
    totalCount,
    correctCount,
    requiredCorrectCount,
    passed,
    consecutiveFailedRounds,
    shouldRecommendRestart,
  };
}
