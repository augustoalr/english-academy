import { useState, type FormEvent } from 'react';
import type { PublicExercisePrompt } from '../../../domain/curriculumSchema';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../../domain/exerciseAttempt';
import type { PriorExerciseAttemptSummary } from '../../../domain/lessonPlayer';
import { es } from '../../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../../services/speechAudioService';
import { SpeakButton } from '../../components/SpeakButton';
import { StatusBadge } from '../../components/StatusBadge';
import { ExerciseFeedbackPanel } from './ExerciseFeedbackPanel';

type MatchingPrompt = Extract<PublicExercisePrompt, { type: 'matching' }>;

export interface MatchingExerciseProps {
  readonly exerciseVersionId: string;
  readonly prompt: MatchingPrompt;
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

function assignMatchingPair(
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

function buildValidatedPairs(
  prompt: MatchingPrompt,
  selectedPairs: Readonly<Record<string, string>>,
): Record<string, string> | null {
  const validRightIds = new Set(prompt.right_items.map((item) => item.id));
  const seenRightIds = new Set<string>();
  const pairs: Record<string, string> = {};

  for (const leftItem of prompt.left_items) {
    const assignedRightId = selectedPairs[leftItem.id];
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

  return pairs;
}

export function MatchingExercise({
  exerciseVersionId,
  prompt,
  priorAttempt,
  speechAudioService = defaultSpeechAudioService,
  onSubmitAttempt,
}: MatchingExerciseProps) {
  const copy = es.catalog.lessonPlayer.practice;
  const [selectedPairs, setSelectedPairs] = useState<
    Readonly<Record<string, string>>
  >({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorCode, setSubmitErrorCode] =
    useState<AttemptErrorCode | null>(null);
  const [attemptResponse, setAttemptResponse] =
    useState<SubmitAttemptResponse | null>(null);
  const [incorrectCount, setIncorrectCount] = useState(0);

  const assignedCount = Object.keys(selectedPairs).length;

  const submitCurrent = async () => {
    if (isSubmitting) {
      return;
    }

    const validatedPairs = buildValidatedPairs(prompt, selectedPairs);
    if (validatedPairs === null) {
      setValidationError(copy.matchingIncompleteError);
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);
    setSubmitErrorCode(null);

    const result = await onSubmitAttempt({
      exerciseVersionId,
      exerciseType: 'matching',
      response: { pairs: validatedPairs },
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
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={copy.exerciseTypeBadges.matching}
            variant="neutral"
          />
        </div>
        <p className="font-semibold text-ink-secondary ea-caption break-words">
          {prompt.instruction_es}
        </p>
        <p className="text-ink-primary ea-body break-words">{prompt.prompt}</p>
      </div>

      <fieldset className="space-y-3">
        <legend className="sr-only">{copy.matchingPairsGroupLabel}</legend>
        {prompt.left_items.map((leftItem) => {
          const selectId = `match-${prompt.exercise_id}-${leftItem.id}`;
          const selectedRightId = selectedPairs[leftItem.id] ?? '';

          return (
            <div
              key={leftItem.id}
              className="grid gap-2.5 rounded-control border border-border-subtle bg-surface-subtle p-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={selectId}
                  className="min-w-0 flex-1 font-semibold text-ink-primary break-words"
                >
                  <span
                    lang="en"
                    className="ea-english-example block text-ink-primary break-words"
                  >
                    {leftItem.text}
                  </span>
                </label>
                <SpeakButton
                  text={leftItem.text}
                  accent="en-US"
                  label={es.audio.speakPromptLabel}
                  ariaLabel={`${es.audio.speakMatchingItemAriaPrefix} ${leftItem.text}`}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${leftItem.text}`}
                  speechAudioService={speechAudioService}
                />
              </div>

              <select
                id={selectId}
                value={selectedRightId}
                disabled={isSubmitting}
                aria-invalid={
                  validationError !== null && selectedRightId === ''
                }
                onChange={(event) => {
                  const nextRightId = event.target.value;
                  setSelectedPairs((prev) =>
                    assignMatchingPair(prev, leftItem.id, nextRightId),
                  );
                  if (validationError !== null) {
                    setValidationError(null);
                  }
                }}
                className="ea-touch-target w-full min-w-0 rounded-control border border-border-control bg-surface-card px-3 py-2 font-example text-ink-primary ea-body transition-colors focus:border-border-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">{copy.matchingPlaceholder}</option>
                {prompt.right_items.map((rightItem) => (
                  <option key={rightItem.id} value={rightItem.id} lang="en">
                    {rightItem.text}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </fieldset>

      {speechAudioService.isSupported() && prompt.right_items.length > 0 ? (
        <div className="space-y-2 rounded-control border border-border-subtle bg-surface-page p-3">
          <p className="font-semibold text-ink-secondary ea-caption">
            {es.audio.speakMatchingOptionsTitle}
          </p>
          <ul className="flex flex-wrap gap-2">
            {prompt.right_items.map((rightItem) => (
              <li
                key={rightItem.id}
                className="inline-flex max-w-full items-center gap-2 rounded-control border border-border-subtle bg-surface-card px-2.5 py-1.5"
              >
                <span
                  lang="en"
                  className="min-w-0 font-example text-ink-primary ea-caption break-words"
                >
                  {rightItem.text}
                </span>
                <SpeakButton
                  text={rightItem.text}
                  accent="en-US"
                  label={es.audio.speakPromptLabel}
                  ariaLabel={`${es.audio.speakOptionAriaPrefix} ${rightItem.text}`}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${rightItem.text}`}
                  speechAudioService={speechAudioService}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {validationError !== null ? (
        <p role="alert" className="font-semibold text-ink-error ea-caption">
          {validationError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? copy.submittingButton : copy.submitButton}
        </button>
        <button
          type="button"
          disabled={isSubmitting || assignedCount === 0}
          onClick={() => {
            setSelectedPairs({});
            setValidationError(null);
          }}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copy.matchingClearButton}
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
