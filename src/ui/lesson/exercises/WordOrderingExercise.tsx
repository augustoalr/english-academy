import { useState, type FormEvent } from 'react';
import type { PublicExercisePrompt } from '../../../domain/curriculumSchema';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../../domain/exerciseAttempt';
import {
  appendTokenIndex,
  canSubmitWordOrdering,
  moveSelectedToken,
  removeTokenPosition,
  type PriorExerciseAttemptSummary,
} from '../../../domain/lessonPlayer';
import { es } from '../../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../../services/speechAudioService';
import { ExerciseFeedbackPanel } from './ExerciseFeedbackPanel';

type WordOrderingPrompt = Extract<
  PublicExercisePrompt,
  { type: 'word_ordering' }
>;

export interface WordOrderingExerciseProps {
  readonly exerciseVersionId: string;
  readonly prompt: WordOrderingPrompt;
  readonly priorAttempt?: PriorExerciseAttemptSummary;
  readonly speechAudioService?: SpeechAudioService;
  readonly onSubmitAttempt: (
    input: ExerciseSubmissionInput,
  ) => Promise<{
    readonly ok: boolean;
    readonly data?: SubmitAttemptResponse;
    readonly errorCode?: AttemptErrorCode;
  }>;
}

export function WordOrderingExercise({
  exerciseVersionId,
  prompt,
  priorAttempt,
  speechAudioService = defaultSpeechAudioService,
  onSubmitAttempt,
}: WordOrderingExerciseProps) {
  const copy = es.catalog.lessonPlayer.practice;
  const [selectedIndices, setSelectedIndices] = useState<readonly number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorCode, setSubmitErrorCode] =
    useState<AttemptErrorCode | null>(null);
  const [attemptResponse, setAttemptResponse] =
    useState<SubmitAttemptResponse | null>(null);
  const [incorrectCount, setIncorrectCount] = useState(0);

  const isReadyToSubmit = canSubmitWordOrdering(prompt.tokens, selectedIndices);

  const submitCurrent = async () => {
    if (!isReadyToSubmit || isSubmitting) {
      return;
    }

    const orderedTokens = selectedIndices.map(
      (tokenIndex) => prompt.tokens[tokenIndex]!,
    );

    setIsSubmitting(true);
    setSubmitErrorCode(null);

    const result = await onSubmitAttempt({
      exerciseVersionId,
      exerciseType: 'word_ordering',
      response: { ordered_tokens: orderedTokens },
    });

    setIsSubmitting(false);

    if (!result.ok || !result.data) {
      setSubmitErrorCode(result.errorCode ?? 'UNEXPECTED_ERROR');
      return;
    }

    setAttemptResponse(result.data);
    if (!result.data.is_correct) {
      setIncorrectCount((prev) => prev + 1);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitCurrent();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <p className="font-semibold text-ink-secondary ea-caption break-words">
          {prompt.instruction_es}
        </p>
        <p className="text-ink-primary ea-body break-words">{prompt.prompt}</p>
      </div>

      <div className="space-y-2">
        <p className="font-semibold text-ink-primary ea-caption">
          {copy.wordOrderingAvailableLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {prompt.tokens.map((token, tokenIndex) => {
            const isSelected = selectedIndices.includes(tokenIndex);
            return (
              <button
                key={`${tokenIndex}-${token}`}
                type="button"
                lang="en"
                disabled={isSelected || isSubmitting}
                onClick={() =>
                  setSelectedIndices((prev) =>
                    appendTokenIndex(prev, tokenIndex, prompt.tokens.length),
                  )
                }
                className="min-h-11 rounded-control border border-border-control bg-action-secondary px-3 py-2 font-example text-ink-primary ea-body transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                {token}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 rounded-control border border-border-subtle bg-surface-english p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-ink-primary ea-caption">
            {copy.wordOrderingAnswerLabel}
          </p>
          {selectedIndices.length > 0 ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setSelectedIndices([])}
              className="text-ink-action ea-caption font-semibold hover:underline"
            >
              {copy.wordOrderingClear}
            </button>
          ) : null}
        </div>

        {selectedIndices.length === 0 ? (
          <p className="text-ink-muted ea-caption">
            {copy.wordOrderingEmptyAnswer}
          </p>
        ) : (
          <ol className="flex flex-wrap gap-2">
            {selectedIndices.map((tokenIndex, position) => {
              const token = prompt.tokens[tokenIndex]!;
              return (
                <li
                  key={`${position}-${tokenIndex}`}
                  className="inline-flex items-center gap-1 rounded-control border border-border-accent bg-surface-card p-1.5"
                >
                  <span
                    lang="en"
                    className="px-2 font-example font-semibold text-ink-primary ea-body"
                  >
                    {token}
                  </span>
                  <button
                    type="button"
                    aria-label={`${copy.wordOrderingMoveLeft}: ${token}`}
                    disabled={position === 0 || isSubmitting}
                    onClick={() =>
                      setSelectedIndices((prev) =>
                        moveSelectedToken(prev, position, 'left'),
                      )
                    }
                    className="min-h-8 min-w-8 rounded-control border border-border-subtle px-2 text-ink-secondary hover:bg-surface-subtle disabled:opacity-40"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label={`${copy.wordOrderingMoveRight}: ${token}`}
                    disabled={
                      position === selectedIndices.length - 1 || isSubmitting
                    }
                    onClick={() =>
                      setSelectedIndices((prev) =>
                        moveSelectedToken(prev, position, 'right'),
                      )
                    }
                    className="min-h-8 min-w-8 rounded-control border border-border-subtle px-2 text-ink-secondary hover:bg-surface-subtle disabled:opacity-40"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    aria-label={`${copy.wordOrderingRemove}: ${token}`}
                    disabled={isSubmitting}
                    onClick={() =>
                      setSelectedIndices((prev) =>
                        removeTokenPosition(prev, position),
                      )
                    }
                    className="min-h-8 min-w-8 rounded-control border border-border-subtle px-2 text-ink-error hover:bg-surface-error disabled:opacity-40"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {!isReadyToSubmit ? (
        <p className="text-ink-muted ea-caption">
          {copy.wordOrderingCompleteHint}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!isReadyToSubmit || isSubmitting}
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? copy.submittingButton : copy.submitButton}
        </button>
      </div>

      <ExerciseFeedbackPanel
        isSubmitting={isSubmitting}
        submitErrorCode={submitErrorCode}
        attemptResponse={attemptResponse}
        incorrectAttemptsCount={incorrectCount}
        priorAttempt={priorAttempt}
        speechAudioService={speechAudioService}
        onRetrySubmit={() => void submitCurrent()}
        onRetryExercise={() => {
          setAttemptResponse(null);
          setSubmitErrorCode(null);
        }}
      />
    </form>
  );
}
