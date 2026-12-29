import { trimExerciseWhitespace } from './answerNormalization';
import type { ServiceResult } from './appStatus';
import type { UnitVocabularyItem } from './catalog';
import type {
  PublicExercisePrompt,
  PublicLessonVersion,
} from './curriculumSchema';
import type { AttemptOutcome } from './exerciseAttempt';
import type { LessonProgressSummary } from './lessonProgress';

export type LessonCycleStage =
  | 'understand'
  | 'observe'
  | 'practice'
  | 'apply'
  | 'reflect';

export interface PublishedLessonExercise {
  readonly exerciseId: string;
  readonly exerciseVersionId: string;
  readonly sortOrder: number;
  readonly versionNumber: number;
  readonly points: number;
  readonly prompt: PublicExercisePrompt;
}

export interface PriorExerciseAttemptSummary {
  readonly exerciseId: string;
  readonly exerciseVersionId: string;
  readonly isCorrect: boolean;
  readonly hasEverBeenCorrect?: boolean;
  readonly outcome: AttemptOutcome;
  readonly score: number;
  readonly maxScore: number;
  readonly feedbackEs: string;
  readonly submittedAt: string;
  readonly attemptsCount: number;
}

export interface LoadedLessonData {
  readonly lessonId: string;
  readonly unitId: string;
  readonly unitTitleEs: string;
  readonly version: PublicLessonVersion;
  readonly exercisesById: Readonly<Record<string, PublishedLessonExercise>>;
  readonly vocabularyById: Readonly<Record<string, UnitVocabularyItem>>;
  readonly priorAttemptsByExerciseId: Readonly<
    Record<string, PriorExerciseAttemptSummary>
  >;
  readonly lessonProgress: LessonProgressSummary | null;
}

export type FeedbackTone = 'correct' | 'almost' | 'review_point';

export type LessonPlayerErrorCode =
  | 'UNAUTHENTICATED'
  | 'NOT_FOUND'
  | 'LESSON_LOCKED'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type LessonPlayerResult<T> = ServiceResult<T, LessonPlayerErrorCode>;

export interface PriorAttemptRowInput {
  readonly exercise_id: string;
  readonly exercise_version_id: string;
  readonly is_correct: boolean;
  readonly outcome: AttemptOutcome;
  readonly score: number;
  readonly max_score: number;
  readonly feedback_es: string;
  readonly submitted_at: string;
}

/**
 * Determina el tono pedagógico del feedback inmediato:
 * - Acierto: 'correct'
 * - Primer fallo: 'almost' ("Casi — intenta de nuevo")
 * - Segundo fallo o más: 'review_point' ("Repasa este punto")
 */
export function deriveFeedbackTone(
  isCorrect: boolean,
  incorrectAttemptsCount: number,
): FeedbackTone {
  if (isCorrect) {
    return 'correct';
  }
  if (incorrectAttemptsCount <= 1) {
    return 'almost';
  }
  return 'review_point';
}

/**
 * Agrupa los intentos previos por `exercise_id`, conservando el último
 * resultado cronológico y el conteo total de intentos.
 */
export function summarizePriorAttempts(
  rows: readonly PriorAttemptRowInput[],
): Readonly<Record<string, PriorExerciseAttemptSummary>> {
  const grouped = new Map<
    string,
    { latest: PriorAttemptRowInput; count: number; hasEverBeenCorrect: boolean }
  >();

  for (const row of rows) {
    const existing = grouped.get(row.exercise_id);
    if (!existing) {
      grouped.set(row.exercise_id, {
        latest: row,
        count: 1,
        hasEverBeenCorrect: row.is_correct,
      });
      continue;
    }

    const isNewer =
      Date.parse(row.submitted_at) >= Date.parse(existing.latest.submitted_at);
    grouped.set(row.exercise_id, {
      latest: isNewer ? row : existing.latest,
      count: existing.count + 1,
      hasEverBeenCorrect: existing.hasEverBeenCorrect || row.is_correct,
    });
  }

  const summaries: Record<string, PriorExerciseAttemptSummary> = {};
  for (const [exerciseId, entry] of grouped.entries()) {
    summaries[exerciseId] = {
      exerciseId,
      exerciseVersionId: entry.latest.exercise_version_id,
      isCorrect: entry.latest.is_correct,
      hasEverBeenCorrect: entry.hasEverBeenCorrect,
      outcome: entry.latest.outcome,
      score: entry.latest.score,
      maxScore: entry.latest.max_score,
      feedbackEs: entry.latest.feedback_es,
      submittedAt: entry.latest.submitted_at,
      attemptsCount: entry.count,
    };
  }

  return summaries;
}

/**
 * Solo permite enviar `word_ordering` cuando todos los tokens disponibles
 * han sido colocados exactamente una vez (evita errores 22023 en el RPC).
 */
export function canSubmitWordOrdering(
  availableTokens: readonly string[],
  selectedIndices: readonly number[],
): boolean {
  if (availableTokens.length === 0) {
    return false;
  }
  if (selectedIndices.length !== availableTokens.length) {
    return false;
  }

  const seen = new Set<number>();
  for (const index of selectedIndices) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= availableTokens.length ||
      seen.has(index)
    ) {
      return false;
    }
    seen.add(index);
  }
  return seen.size === availableTokens.length;
}

/**
 * Añade un índice de token a la respuesta si es válido y no estaba seleccionado.
 */
export function appendTokenIndex(
  selectedIndices: readonly number[],
  tokenIndex: number,
  availableCount: number,
): readonly number[] {
  if (
    !Number.isInteger(tokenIndex) ||
    tokenIndex < 0 ||
    tokenIndex >= availableCount ||
    selectedIndices.includes(tokenIndex)
  ) {
    return selectedIndices;
  }
  return [...selectedIndices, tokenIndex];
}

/**
 * Quita el token ubicado en `position` dentro de la respuesta construida.
 */
export function removeTokenPosition(
  selectedIndices: readonly number[],
  position: number,
): readonly number[] {
  if (
    !Number.isInteger(position) ||
    position < 0 ||
    position >= selectedIndices.length
  ) {
    return selectedIndices;
  }
  return selectedIndices.filter((_, index) => index !== position);
}

/**
 * Mueve un token seleccionado una posición a la izquierda o derecha.
 */
export function moveSelectedToken(
  selectedIndices: readonly number[],
  fromPosition: number,
  direction: 'left' | 'right',
): readonly number[] {
  if (
    !Number.isInteger(fromPosition) ||
    fromPosition < 0 ||
    fromPosition >= selectedIndices.length
  ) {
    return selectedIndices;
  }

  const targetPosition =
    direction === 'left' ? fromPosition - 1 : fromPosition + 1;
  if (targetPosition < 0 || targetPosition >= selectedIndices.length) {
    return selectedIndices;
  }

  const next = [...selectedIndices];
  const current = next[fromPosition]!;
  next[fromPosition] = next[targetPosition]!;
  next[targetPosition] = current;
  return next;
}

export const MIN_PRODUCTION_DRAFT_CHARS = 20;
export const MIN_PRODUCTION_DRAFT_WORDS = 4;

const PRODUCTION_WHITESPACE_COLLAPSE_PATTERN = /[ \t\n\r\f\v\u00A0]+/g;

export interface ProductionGateStatus {
  readonly charCount: number;
  readonly wordCount: number;
  readonly minChars: number;
  readonly minWords: number;
  readonly hasEnoughText: boolean;
  readonly checkedCount: number;
  readonly totalChecklistCount: number;
  readonly hasAllChecklistChecked: boolean;
  readonly isComplete: boolean;
}

export function countProductionChecklistItems(section: {
  readonly self_assessment_checklist_es?: readonly unknown[];
  readonly rubric_self_assessment?: readonly unknown[];
}): number {
  return (
    (section.self_assessment_checklist_es?.length ?? 0) +
    (section.rubric_self_assessment?.length ?? 0)
  );
}

/**
 * Evalúa si el estudiante cumple el requisito mínimo en pantalla para avanzar
 * más allá de una sección `production` (Aplicación guiada):
 * - Borrador limpio con al menos `minChars` caracteres y `minWords` palabras.
 * - Todas las casillas de autoevaluación/rúbrica marcadas (si existen).
 */
export function evaluateProductionSectionGate(params: {
  readonly draft: string;
  readonly checkedIndices: ReadonlySet<number>;
  readonly totalChecklistCount: number;
  readonly minChars?: number;
  readonly minWords?: number;
}): ProductionGateStatus {
  const minChars = params.minChars ?? MIN_PRODUCTION_DRAFT_CHARS;
  const minWords = params.minWords ?? MIN_PRODUCTION_DRAFT_WORDS;
  const totalChecklistCount = Math.max(0, params.totalChecklistCount);

  const normalizedDraft = trimExerciseWhitespace(params.draft).replace(
    PRODUCTION_WHITESPACE_COLLAPSE_PATTERN,
    ' ',
  );
  const charCount = normalizedDraft.length;
  const wordCount =
    normalizedDraft.length === 0 ? 0 : normalizedDraft.split(' ').length;
  const hasEnoughText = charCount >= minChars && wordCount >= minWords;

  let checkedCount = 0;
  for (const index of params.checkedIndices) {
    if (
      Number.isInteger(index) &&
      index >= 0 &&
      index < totalChecklistCount
    ) {
      checkedCount += 1;
    }
  }

  const hasAllChecklistChecked =
    totalChecklistCount <= 0 || checkedCount >= totalChecklistCount;

  return {
    charCount,
    wordCount,
    minChars,
    minWords,
    hasEnoughText,
    checkedCount,
    totalChecklistCount,
    hasAllChecklistChecked,
    isComplete: hasEnoughText && hasAllChecklistChecked,
  };
}
