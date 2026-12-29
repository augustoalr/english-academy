import { useState, type FormEvent } from 'react';
import type { PublicExercisePrompt } from '../../domain/curriculumSchema';
import {
  MAX_FILL_IN_THE_BLANK_LENGTH,
  type AttemptErrorCode,
  type ExerciseSubmissionInput,
  type SubmitAttemptResponse,
} from '../../domain/exerciseAttempt';
import {
  appendTokenIndex,
  moveSelectedToken,
  removeTokenPosition,
  type PriorExerciseAttemptSummary,
  type PublishedLessonExercise,
} from '../../domain/lessonPlayer';
import { LESSON_PASS_THRESHOLD_PERCENT } from '../../domain/lessonProgress';
import {
  assignMatchingDraftPair,
  evaluatePracticeRound,
  validatePracticeBatch,
  type PracticeDraftResponse,
  type PracticeRoundSummary,
} from '../../domain/practiceSession';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';
import { ExerciseFeedbackPanel } from './exercises/ExerciseFeedbackPanel';

export interface PracticeBatchSectionProps {
  readonly sectionExercises: readonly PublicExercisePrompt[];
  readonly exercisesById: Readonly<Record<string, PublishedLessonExercise>>;
  readonly priorAttemptsByExerciseId: Readonly<
    Record<string, PriorExerciseAttemptSummary>
  >;
  readonly answeredExerciseIds: ReadonlySet<string>;
  readonly onSubmitAttempt: (
    exerciseId: string,
    input: ExerciseSubmissionInput,
  ) => Promise<{
    readonly ok: boolean;
    readonly data?: SubmitAttemptResponse;
    readonly errorCode?: AttemptErrorCode;
  }>;
  readonly onGoToExplanation?: () => void;
  readonly speechAudioService?: SpeechAudioService;
}

interface PracticeExerciseFieldsProps {
  readonly prompt: PublicExercisePrompt;
  readonly draft: PracticeDraftResponse | undefined;
  readonly isDisabled: boolean;
  readonly isMissing: boolean;
  readonly speechAudioService: SpeechAudioService;
  readonly onChangeDraft: (nextDraft: PracticeDraftResponse) => void;
}

function getInitialLockedCorrectIds(
  sectionExercises: readonly PublicExercisePrompt[],
  priorAttemptsByExerciseId: Readonly<
    Record<string, PriorExerciseAttemptSummary>
  >,
): ReadonlySet<string> {
  const locked = new Set<string>();
  for (const exercise of sectionExercises) {
    const prior = priorAttemptsByExerciseId[exercise.exercise_id];
    if (prior && (prior.hasEverBeenCorrect ?? prior.isCorrect)) {
      locked.add(exercise.exercise_id);
    }
  }
  return locked;
}

function PracticeExerciseFields({
  prompt,
  draft,
  isDisabled,
  isMissing,
  speechAudioService,
  onChangeDraft,
}: PracticeExerciseFieldsProps) {
  const copy = es.catalog.lessonPlayer.practice;

  switch (prompt.type) {
    case 'multiple_choice':
    case 'reading_comprehension':
    case 'true_false': {
      const selectedOptionId =
        draft?.kind === 'choice' ? draft.selectedOptionId : '';
      const subtypeBadgeLabel =
        prompt.type === 'reading_comprehension'
          ? copy.exerciseTypeBadges.reading_comprehension
          : prompt.type === 'true_false'
            ? copy.exerciseTypeBadges.true_false
            : null;

      return (
        <div className="space-y-3">
          <div className="space-y-1.5">
            {subtypeBadgeLabel !== null ? (
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={subtypeBadgeLabel} variant="neutral" />
              </div>
            ) : null}
            <p className="font-semibold text-ink-secondary ea-caption break-words">
              {prompt.instruction_es}
            </p>
            <div className="flex flex-wrap items-start justify-between gap-2 rounded-control border border-border-subtle bg-surface-english p-3">
              <p
                lang={prompt.type === 'true_false' ? 'en' : undefined}
                className="min-w-0 flex-1 font-example text-ink-primary ea-example break-words"
              >
                {prompt.prompt}
              </p>
              {prompt.type === 'true_false' ? (
                <SpeakButton
                  text={prompt.prompt}
                  accent="en-US"
                  label={es.audio.speakPromptLabel}
                  ariaLabel={`${es.audio.speakStatementAriaPrefix} ${prompt.prompt}`}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${prompt.prompt}`}
                  speechAudioService={speechAudioService}
                />
              ) : null}
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="sr-only">{copy.multipleChoiceGroupHint}</legend>
            {prompt.options.map((option) => {
              const inputId = `batch-${prompt.exercise_id}-${option.id}`;
              const isChecked = selectedOptionId === option.id;

              return (
                <div
                  key={option.id}
                  className={`flex min-h-11 items-center justify-between gap-2 rounded-control border p-3 transition-colors ${
                    isDisabled ? 'opacity-70' : ''
                  } ${
                    isChecked
                      ? 'border-border-accent bg-surface-english'
                      : 'border-border-subtle bg-surface-card hover:bg-surface-subtle'
                  }`}
                >
                  <label
                    htmlFor={inputId}
                    className={`flex min-w-0 flex-1 items-center gap-3 ${
                      isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name={`batch-mc-${prompt.exercise_id}`}
                      value={option.id}
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={() =>
                        onChangeDraft({
                          kind: 'choice',
                          selectedOptionId: option.id,
                        })
                      }
                      className="h-4 w-4 shrink-0"
                    />
                    <span
                      lang={prompt.type === 'true_false' ? undefined : 'en'}
                      className="min-w-0 font-example text-ink-primary ea-body break-words"
                    >
                      {option.text}
                    </span>
                  </label>
                  {prompt.type !== 'true_false' ? (
                    <SpeakButton
                      text={option.text}
                      accent="en-US"
                      label={es.audio.speakPromptLabel}
                      ariaLabel={`${es.audio.speakOptionAriaPrefix} ${option.text}`}
                      stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${option.text}`}
                      speechAudioService={speechAudioService}
                    />
                  ) : null}
                </div>
              );
            })}
          </fieldset>
        </div>
      );
    }

    case 'fill_in_the_blank':
    case 'sentence_transformation':
    case 'short_answer': {
      const textValue = draft?.kind === 'text' ? draft.text : '';
      const inputId = `batch-fitb-input-${prompt.exercise_id}`;
      const hintId = `batch-fitb-hint-${prompt.exercise_id}`;
      const fieldLabel =
        prompt.type === 'sentence_transformation'
          ? copy.sentenceTransformationLabel
          : prompt.type === 'short_answer'
            ? copy.shortAnswerLabel
            : copy.fillBlankLabel;
      const subtypeBadgeLabel =
        prompt.type === 'sentence_transformation'
          ? copy.exerciseTypeBadges.sentence_transformation
          : prompt.type === 'short_answer'
            ? copy.exerciseTypeBadges.short_answer
            : null;

      return (
        <div className="space-y-3">
          <div className="space-y-1.5">
            {subtypeBadgeLabel !== null ? (
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={subtypeBadgeLabel} variant="neutral" />
              </div>
            ) : null}
            <p className="font-semibold text-ink-secondary ea-caption break-words">
              {prompt.instruction_es}
            </p>
            <p className="text-ink-primary ea-body break-words">
              {prompt.prompt}
            </p>
            <div className="flex flex-wrap items-start justify-between gap-2 rounded-control border border-border-subtle bg-surface-english p-3">
              <p
                lang="en"
                className="min-w-0 flex-1 font-example text-ink-primary ea-example break-words"
              >
                {prompt.stimulus}
              </p>
              <SpeakButton
                text={prompt.stimulus}
                accent="en-US"
                label={es.audio.speakPromptLabel}
                ariaLabel={`${es.audio.speakStimulusAriaPrefix} ${prompt.stimulus}`}
                stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${prompt.stimulus}`}
                speechAudioService={speechAudioService}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={inputId}
              className="block font-semibold text-ink-primary ea-caption"
            >
              {fieldLabel}
            </label>
            <input
              id={inputId}
              type="text"
              lang="en"
              autoComplete="off"
              maxLength={MAX_FILL_IN_THE_BLANK_LENGTH}
              value={textValue}
              disabled={isDisabled}
              aria-describedby={hintId}
              aria-invalid={isMissing}
              onChange={(event) =>
                onChangeDraft({ kind: 'text', text: event.target.value })
              }
              className="min-h-11 w-full rounded-control border border-border-control bg-surface-card px-3 py-2 font-example text-ink-primary ea-body focus:border-border-accent disabled:cursor-not-allowed disabled:opacity-60"
            />
            <p id={hintId} className="text-ink-muted ea-caption break-words">
              {prompt.input_hint_es}
            </p>
          </div>
        </div>
      );
    }

    case 'word_ordering': {
      const selectedIndices =
        draft?.kind === 'word_ordering' ? draft.selectedIndices : [];

      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <p className="font-semibold text-ink-secondary ea-caption break-words">
              {prompt.instruction_es}
            </p>
            <p className="text-ink-primary ea-body break-words">
              {prompt.prompt}
            </p>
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
                    disabled={isSelected || isDisabled}
                    onClick={() =>
                      onChangeDraft({
                        kind: 'word_ordering',
                        selectedIndices: appendTokenIndex(
                          selectedIndices,
                          tokenIndex,
                          prompt.tokens.length,
                        ),
                      })
                    }
                    className="min-h-11 cursor-pointer rounded-control border border-border-control bg-action-secondary px-3 py-2 font-example text-ink-primary ea-body transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-40"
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
              {selectedIndices.length > 0 && !isDisabled ? (
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      kind: 'word_ordering',
                      selectedIndices: [],
                    })
                  }
                  className="cursor-pointer text-ink-action ea-caption font-semibold hover:underline"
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
                        disabled={position === 0 || isDisabled}
                        onClick={() =>
                          onChangeDraft({
                            kind: 'word_ordering',
                            selectedIndices: moveSelectedToken(
                              selectedIndices,
                              position,
                              'left',
                            ),
                          })
                        }
                        className="min-h-8 min-w-8 cursor-pointer rounded-control border border-border-subtle px-2 text-ink-secondary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={`${copy.wordOrderingMoveRight}: ${token}`}
                        disabled={
                          position === selectedIndices.length - 1 || isDisabled
                        }
                        onClick={() =>
                          onChangeDraft({
                            kind: 'word_ordering',
                            selectedIndices: moveSelectedToken(
                              selectedIndices,
                              position,
                              'right',
                            ),
                          })
                        }
                        className="min-h-8 min-w-8 cursor-pointer rounded-control border border-border-subtle px-2 text-ink-secondary hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        →
                      </button>
                      <button
                        type="button"
                        aria-label={`${copy.wordOrderingRemove}: ${token}`}
                        disabled={isDisabled}
                        onClick={() =>
                          onChangeDraft({
                            kind: 'word_ordering',
                            selectedIndices: removeTokenPosition(
                              selectedIndices,
                              position,
                            ),
                          })
                        }
                        className="min-h-8 min-w-8 cursor-pointer rounded-control border border-border-subtle px-2 text-ink-error hover:bg-surface-error disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        ×
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {!isDisabled && selectedIndices.length < prompt.tokens.length ? (
            <p className="text-ink-muted ea-caption">
              {copy.wordOrderingCompleteHint}
            </p>
          ) : null}
        </div>
      );
    }

    case 'matching': {
      const selectedPairs = draft?.kind === 'matching' ? draft.pairs : {};
      const assignedCount = Object.keys(selectedPairs).length;

      return (
        <div className="space-y-3">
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
            <p className="text-ink-primary ea-body break-words">
              {prompt.prompt}
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="sr-only">{copy.matchingPairsGroupLabel}</legend>
            {prompt.left_items.map((leftItem) => {
              const selectId = `batch-match-${prompt.exercise_id}-${leftItem.id}`;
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
                    disabled={isDisabled}
                    aria-invalid={isMissing && selectedRightId === ''}
                    onChange={(event) =>
                      onChangeDraft({
                        kind: 'matching',
                        pairs: assignMatchingDraftPair(
                          selectedPairs,
                          leftItem.id,
                          event.target.value,
                        ),
                      })
                    }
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

          {assignedCount > 0 && !isDisabled ? (
            <div>
              <button
                type="button"
                onClick={() => onChangeDraft({ kind: 'matching', pairs: {} })}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {copy.matchingClearButton}
              </button>
            </div>
          ) : null}
        </div>
      );
    }
  }
}

export function PracticeBatchSection({
  sectionExercises,
  exercisesById,
  priorAttemptsByExerciseId,
  answeredExerciseIds,
  onSubmitAttempt,
  onGoToExplanation,
  speechAudioService = defaultSpeechAudioService,
}: PracticeBatchSectionProps) {
  const copy = es.catalog.lessonPlayer.practice;
  const batchCopy = copy.batch;

  const [lockedCorrectIds, setLockedCorrectIds] = useState<ReadonlySet<string>>(
    () =>
      getInitialLockedCorrectIds(sectionExercises, priorAttemptsByExerciseId),
  );
  const [drafts, setDrafts] = useState<
    Readonly<Record<string, PracticeDraftResponse>>
  >({});
  const [resultsByExerciseId, setResultsByExerciseId] = useState<
    Readonly<Record<string, SubmitAttemptResponse>>
  >({});
  const [incorrectCountsByExerciseId, setIncorrectCountsByExerciseId] =
    useState<Readonly<Record<string, number>>>({});
  const [missingExerciseIds, setMissingExerciseIds] = useState<
    ReadonlySet<string>
  >(() => new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorCode, setSubmitErrorCode] =
    useState<AttemptErrorCode | null>(null);
  const [roundSummary, setRoundSummary] = useState<PracticeRoundSummary | null>(
    null,
  );
  const [hasResetSession, setHasResetSession] = useState(false);

  const publishedExercises: PublishedLessonExercise[] = [];
  for (const prompt of sectionExercises) {
    const published = exercisesById[prompt.exercise_id];
    if (published) {
      publishedExercises.push(published);
    }
  }

  const allLocked =
    publishedExercises.length > 0 &&
    publishedExercises.every((exercise) =>
      lockedCorrectIds.has(exercise.exerciseId),
    );
  const hasLockedCorrections = lockedCorrectIds.size > 0 && !allLocked;

  const handleDraftChange = (
    exerciseId: string,
    nextDraft: PracticeDraftResponse,
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [exerciseId]: nextDraft,
    }));
    if (missingExerciseIds.has(exerciseId)) {
      setMissingExerciseIds((prev) => {
        const next = new Set(prev);
        next.delete(exerciseId);
        return next;
      });
    }
    if (submitErrorCode !== null) {
      setSubmitErrorCode(null);
    }
  };

  const submitCurrentBatch = async () => {
    if (isSubmitting || allLocked) {
      return;
    }

    const validation = validatePracticeBatch(
      publishedExercises,
      drafts,
      lockedCorrectIds,
    );

    if (!validation.valid) {
      setMissingExerciseIds(new Set(validation.missingExerciseIds));
      setSubmitErrorCode(null);
      return;
    }

    setMissingExerciseIds(new Set());
    setSubmitErrorCode(null);
    setIsSubmitting(true);

    const nextLocked = new Set(lockedCorrectIds);
    const nextResults: Record<string, SubmitAttemptResponse> = {
      ...resultsByExerciseId,
    };
    const nextIncorrectCounts: Record<string, number> = {
      ...incorrectCountsByExerciseId,
    };
    let firstErrorCode: AttemptErrorCode | null = null;

    for (const item of validation.submissions) {
      const response = await onSubmitAttempt(item.exerciseId, item.input);
      if (!response.ok || !response.data) {
        firstErrorCode = response.errorCode ?? 'UNEXPECTED_ERROR';
        break;
      }

      nextResults[item.exerciseId] = response.data;
      if (response.data.is_correct) {
        nextLocked.add(item.exerciseId);
      } else {
        nextIncorrectCounts[item.exerciseId] =
          (nextIncorrectCounts[item.exerciseId] ?? 0) + 1;
      }
    }

    setLockedCorrectIds(nextLocked);
    setResultsByExerciseId(nextResults);
    setIncorrectCountsByExerciseId(nextIncorrectCounts);
    setIsSubmitting(false);

    if (firstErrorCode !== null) {
      setSubmitErrorCode(firstErrorCode);
      return;
    }

    const nextSummary = evaluatePracticeRound({
      totalExercisesCount: publishedExercises.length,
      correctExerciseIds: nextLocked,
      previousConsecutiveFailedRounds:
        roundSummary?.consecutiveFailedRounds ?? 0,
    });
    setRoundSummary(nextSummary);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitCurrentBatch();
  };

  const handleRestartPractice = () => {
    setLockedCorrectIds(new Set());
    setDrafts({});
    setResultsByExerciseId({});
    setIncorrectCountsByExerciseId({});
    setMissingExerciseIds(new Set());
    setSubmitErrorCode(null);
    setRoundSummary(null);
    setHasResetSession(true);
  };

  const missingCount = missingExerciseIds.size;
  const submitButtonLabel = isSubmitting
    ? batchCopy.submittingButton
    : hasLockedCorrections
      ? batchCopy.submitCorrectionsButton
      : batchCopy.submitAllButton;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <p className="font-semibold text-ink-secondary ea-caption">
        {copy.progressPrefix} {answeredExerciseIds.size} {copy.progressOf}{' '}
        {sectionExercises.length}
      </p>

      <div className="space-y-5">
        {sectionExercises.map((exercisePrompt, index) => {
          const published = exercisesById[exercisePrompt.exercise_id];
          if (!published) {
            return (
              <div
                key={exercisePrompt.exercise_id}
                className="rounded-control border border-border-subtle bg-surface-subtle p-4 text-ink-muted ea-caption"
              >
                {copy.exerciseUnavailable}
              </div>
            );
          }

          const exerciseId = published.exerciseId;
          const isLocked = lockedCorrectIds.has(exerciseId);
          const isMissing = !isLocked && missingExerciseIds.has(exerciseId);
          const attemptResponse = resultsByExerciseId[exerciseId] ?? null;
          const incorrectCount = incorrectCountsByExerciseId[exerciseId] ?? 0;
          const priorAttempt = !hasResetSession
            ? priorAttemptsByExerciseId[exerciseId]
            : undefined;
          const hasPriorCorrect =
            priorAttempt !== undefined &&
            (priorAttempt.hasEverBeenCorrect ?? priorAttempt.isCorrect);

          const cardBorderClass = isLocked
            ? 'border-border-success bg-surface-card'
            : isMissing
              ? 'border-border-error bg-surface-card'
              : 'border-border-subtle bg-surface-card';

          return (
            <article
              key={exerciseId}
              className={`space-y-4 rounded-card border p-5 shadow-card ${cardBorderClass}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink-muted ea-caption">
                  {batchCopy.exerciseNumberPrefix} {index + 1}
                </p>
                {isLocked ? (
                  <StatusBadge
                    label={batchCopy.lockedCorrectBadge}
                    variant="success"
                  />
                ) : null}
              </div>

              <PracticeExerciseFields
                prompt={published.prompt}
                draft={drafts[exerciseId]}
                isDisabled={isLocked || isSubmitting}
                isMissing={isMissing}
                speechAudioService={speechAudioService}
                onChangeDraft={(nextDraft) =>
                  handleDraftChange(exerciseId, nextDraft)
                }
              />

              {isMissing ? (
                <p className="font-semibold text-ink-error ea-caption">
                  {batchCopy.missingExerciseNote}
                </p>
              ) : null}

              {isLocked && attemptResponse === null && hasPriorCorrect ? (
                <div className="rounded-control border border-border-success bg-surface-success p-3 text-ink-primary ea-caption break-words">
                  {batchCopy.priorCorrectNote}
                </div>
              ) : null}

              {attemptResponse !== null ? (
                <ExerciseFeedbackPanel
                  isSubmitting={false}
                  submitErrorCode={null}
                  attemptResponse={attemptResponse}
                  incorrectAttemptsCount={incorrectCount}
                  speechAudioService={speechAudioService}
                  onRetrySubmit={() => void submitCurrentBatch()}
                  onRetryExercise={() => {
                    setResultsByExerciseId((prev) => {
                      const next = { ...prev };
                      delete next[exerciseId];
                      return next;
                    });
                  }}
                />
              ) : null}
            </article>
          );
        })}
      </div>

      {missingCount > 0 ? (
        <div
          role="alert"
          className="rounded-control border border-border-error bg-surface-error p-4"
        >
          <p className="font-semibold text-ink-error ea-caption break-words">
            {`${batchCopy.missingValidationPrefix} ${missingCount} ${
              missingCount === 1
                ? batchCopy.missingValidationSingular
                : batchCopy.missingValidationPlural
            }`}
          </p>
        </div>
      ) : null}

      {submitErrorCode !== null ? (
        <div
          role="alert"
          className="space-y-3 rounded-control border border-border-error bg-surface-error p-4"
        >
          <p className="font-semibold text-ink-error ea-caption break-words">
            {copy.submitErrors[submitErrorCode]}
          </p>
          <p className="text-ink-secondary ea-caption break-words">
            {batchCopy.partialErrorNote}
          </p>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void submitCurrentBatch()}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {batchCopy.retrySubmitButton}
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {!allLocked ? (
          <button
            type="submit"
            disabled={isSubmitting}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-5 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitButtonLabel}
          </button>
        ) : (
          <p className="text-ink-secondary ea-caption break-words">
            {batchCopy.allLockedMessage}
          </p>
        )}

        {(roundSummary !== null || lockedCorrectIds.size > 0) &&
        !roundSummary?.shouldRecommendRestart ? (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleRestartPractice}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {batchCopy.restartPracticeButton}
          </button>
        ) : null}
      </div>

      {roundSummary !== null ? (
        <section
          role="status"
          aria-live="polite"
          className={`space-y-3 rounded-card border p-5 ${
            roundSummary.passed
              ? 'border-border-success bg-surface-success'
              : 'border-border-warning bg-surface-warning'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge
              label={
                roundSummary.passed
                  ? batchCopy.passedBadge
                  : roundSummary.shouldRecommendRestart
                    ? batchCopy.secondFailBadge
                    : batchCopy.firstFailBadge
              }
              variant={roundSummary.passed ? 'success' : 'warning'}
            />
          </div>

          <p className="font-semibold text-ink-primary ea-body break-words">
            {`${batchCopy.resultPrefix} ${roundSummary.correctCount} ${batchCopy.resultOf} ${roundSummary.totalCount} ${batchCopy.resultCorrectSuffix} (${batchCopy.resultMinPrefix} ${roundSummary.requiredCorrectCount} · ${LESSON_PASS_THRESHOLD_PERCENT} %)`}
          </p>

          {roundSummary.passed ? (
            <div className="space-y-1.5">
              <p className="text-ink-primary ea-caption break-words">
                {batchCopy.passedDescription}
              </p>
              {!allLocked ? (
                <p className="text-ink-secondary ea-caption break-words">
                  {batchCopy.passedWithRemainingNote}
                </p>
              ) : null}
            </div>
          ) : roundSummary.shouldRecommendRestart ? (
            <div className="space-y-3">
              <p className="font-semibold text-ink-primary ea-caption break-words">
                {batchCopy.secondFailTitle}
              </p>
              <p className="text-ink-secondary ea-caption break-words">
                {batchCopy.secondFailDescription}
              </p>
              <div className="flex flex-wrap gap-3">
                {onGoToExplanation ? (
                  <button
                    type="button"
                    onClick={onGoToExplanation}
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                  >
                    {batchCopy.goToExplanationButton}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleRestartPractice}
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {batchCopy.restartPracticeButton}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-ink-secondary ea-caption break-words">
              {batchCopy.firstFailDescription}
            </p>
          )}
        </section>
      ) : null}
    </form>
  );
}
