import { MAX_FILL_IN_THE_BLANK_LENGTH } from '../../domain/exerciseAttempt';
import {
  appendTokenIndex,
  moveSelectedToken,
  removeTokenPosition,
} from '../../domain/lessonPlayer';
import type {
  AssessmentDraftResponse,
  AssessmentItemEntry,
} from '../../domain/unitAssessment';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';

export interface AssessmentItemFieldProps {
  readonly item: AssessmentItemEntry;
  readonly index: number;
  readonly totalItems: number;
  readonly value: AssessmentDraftResponse | undefined;
  readonly isMissing: boolean;
  readonly disabled: boolean;
  readonly speechAudioService?: SpeechAudioService;
  readonly onChange: (next: AssessmentDraftResponse) => void;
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

export function AssessmentItemField({
  item,
  index,
  totalItems,
  value,
  isMissing,
  disabled,
  speechAudioService = defaultSpeechAudioService,
  onChange,
}: AssessmentItemFieldProps) {
  const practiceCopy = es.catalog.lessonPlayer.practice;
  const assessCopy = es.unitAssessment;
  const prompt = item.prompt;

  const pointsText =
    item.points === 1
      ? `1 ${assessCopy.pointsSingular}`
      : `${item.points} ${assessCopy.pointsPlural}`;

  const subtypeBadgeLabel =
    prompt.type === 'reading_comprehension'
      ? practiceCopy.exerciseTypeBadges.reading_comprehension
      : prompt.type === 'true_false'
        ? practiceCopy.exerciseTypeBadges.true_false
        : prompt.type === 'sentence_transformation'
          ? practiceCopy.exerciseTypeBadges.sentence_transformation
          : prompt.type === 'short_answer'
            ? practiceCopy.exerciseTypeBadges.short_answer
            : prompt.type === 'matching'
              ? practiceCopy.exerciseTypeBadges.matching
              : null;

  return (
    <article
      aria-labelledby={`assess-item-heading-${item.itemId}`}
      className={`space-y-4 rounded-card border bg-surface-card p-5 shadow-card ${
        isMissing ? 'border-border-error' : 'border-border-subtle'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            id={`assess-item-heading-${item.itemId}`}
            className="ea-subheading font-bold text-ink-primary break-words"
          >
            {`${assessCopy.questionNumberPrefix} ${index + 1} ${assessCopy.questionOf} ${totalItems}`}
          </h3>
          {subtypeBadgeLabel !== null ? (
            <StatusBadge label={subtypeBadgeLabel} variant="neutral" />
          ) : null}
        </div>
        <span className="ea-caption font-semibold text-ink-muted">
          {`${item.itemId} · ${pointsText}`}
        </span>
      </div>

      <div className="space-y-1.5">
        <p className="font-semibold text-ink-secondary ea-caption break-words">
          {prompt.instruction_es}
        </p>
        {prompt.type === 'true_false' ? (
          <div className="flex flex-wrap items-start justify-between gap-2 rounded-control border border-border-subtle bg-surface-english p-3">
            <p
              lang="en"
              className="min-w-0 flex-1 font-example text-ink-primary ea-body break-words"
            >
              {prompt.prompt}
            </p>
            <SpeakButton
              text={prompt.prompt}
              accent="en-US"
              label={es.audio.speakPromptLabel}
              ariaLabel={`${es.audio.speakStatementAriaPrefix} ${prompt.prompt}`}
              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${prompt.prompt}`}
              speechAudioService={speechAudioService}
            />
          </div>
        ) : (
          <p
            className={`break-words ${
              prompt.type === 'multiple_choice' ||
              prompt.type === 'reading_comprehension'
                ? 'rounded-control border border-border-subtle bg-surface-english p-3 text-ink-primary ea-body'
                : 'text-ink-primary ea-body'
            }`}
          >
            {prompt.prompt}
          </p>
        )}
      </div>

      {prompt.type === 'multiple_choice' ||
      prompt.type === 'reading_comprehension' ||
      prompt.type === 'true_false' ? (
        <fieldset className="space-y-2">
          <legend className="sr-only">
            {`${assessCopy.questionNumberPrefix} ${index + 1}: ${practiceCopy.multipleChoiceGroupHint}`}
          </legend>
          {prompt.options.map((option) => {
            const inputId = `assess-${item.itemId}-${option.id}`;
            const selectedOptionId =
              value?.kind === 'choice' ? value.selectedOptionId : '';
            const isChecked = selectedOptionId === option.id;

            return (
              <div
                key={option.id}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-control border p-3 transition-colors ${
                  isChecked
                    ? 'border-border-accent bg-surface-english'
                    : 'border-border-subtle bg-surface-card hover:bg-surface-subtle'
                }`}
              >
                <label
                  htmlFor={inputId}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3"
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={`assess-mc-${item.itemId}`}
                    value={option.id}
                    checked={isChecked}
                    disabled={disabled}
                    onChange={() =>
                      onChange({ kind: 'choice', selectedOptionId: option.id })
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
      ) : null}

      {prompt.type === 'fill_in_the_blank' ||
      prompt.type === 'sentence_transformation' ||
      prompt.type === 'short_answer' ? (
        <div className="space-y-3">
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
          <div className="space-y-1.5">
            <label
              htmlFor={`assess-input-${item.itemId}`}
              className="block font-semibold text-ink-primary ea-caption"
            >
              {prompt.type === 'sentence_transformation'
                ? practiceCopy.sentenceTransformationLabel
                : prompt.type === 'short_answer'
                  ? practiceCopy.shortAnswerLabel
                  : practiceCopy.fillBlankLabel}
            </label>
            <input
              id={`assess-input-${item.itemId}`}
              type="text"
              lang="en"
              autoComplete="off"
              maxLength={MAX_FILL_IN_THE_BLANK_LENGTH}
              value={value?.kind === 'text' ? value.text : ''}
              disabled={disabled}
              aria-describedby={`assess-hint-${item.itemId}`}
              aria-invalid={isMissing}
              onChange={(event) =>
                onChange({ kind: 'text', text: event.target.value })
              }
              className="min-h-11 w-full rounded-control border border-border-control bg-surface-card px-3 py-2 font-example text-ink-primary ea-body focus:border-border-accent disabled:cursor-not-allowed disabled:opacity-50"
            />
            <p
              id={`assess-hint-${item.itemId}`}
              className="text-ink-muted ea-caption break-words"
            >
              {prompt.input_hint_es}
            </p>
          </div>
        </div>
      ) : null}

      {prompt.type === 'word_ordering' ? (
        <div className="space-y-3">
          {(() => {
            const selectedIndices =
              value?.kind === 'word_ordering' ? value.selectedIndices : [];

            return (
              <>
                <div className="space-y-2">
                  <p className="font-semibold text-ink-primary ea-caption">
                    {practiceCopy.wordOrderingAvailableLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {prompt.tokens.map((token, tokenIndex) => {
                      const isSelected = selectedIndices.includes(tokenIndex);
                      return (
                        <button
                          key={`${item.itemId}-tok-${tokenIndex}-${token}`}
                          type="button"
                          lang="en"
                          disabled={isSelected || disabled}
                          onClick={() =>
                            onChange({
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
                      {practiceCopy.wordOrderingAnswerLabel}
                    </p>
                    {selectedIndices.length > 0 ? (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          onChange({
                            kind: 'word_ordering',
                            selectedIndices: [],
                          })
                        }
                        className="cursor-pointer text-ink-action ea-caption font-semibold hover:underline disabled:opacity-50"
                      >
                        {practiceCopy.wordOrderingClear}
                      </button>
                    ) : null}
                  </div>

                  {selectedIndices.length === 0 ? (
                    <p className="text-ink-muted ea-caption">
                      {practiceCopy.wordOrderingEmptyAnswer}
                    </p>
                  ) : (
                    <ol className="flex flex-wrap gap-2">
                      {selectedIndices.map((tokenIndex, position) => {
                        const token = prompt.tokens[tokenIndex]!;
                        return (
                          <li
                            key={`${item.itemId}-pos-${position}-${tokenIndex}`}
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
                              aria-label={`${practiceCopy.wordOrderingMoveLeft}: ${token} (${item.itemId})`}
                              disabled={position === 0 || disabled}
                              onClick={() =>
                                onChange({
                                  kind: 'word_ordering',
                                  selectedIndices: moveSelectedToken(
                                    selectedIndices,
                                    position,
                                    'left',
                                  ),
                                })
                              }
                              className="min-h-8 min-w-8 cursor-pointer rounded-control border border-border-subtle px-2 text-ink-secondary hover:bg-surface-subtle disabled:opacity-40"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              aria-label={`${practiceCopy.wordOrderingMoveRight}: ${token} (${item.itemId})`}
                              disabled={
                                position === selectedIndices.length - 1 ||
                                disabled
                              }
                              onClick={() =>
                                onChange({
                                  kind: 'word_ordering',
                                  selectedIndices: moveSelectedToken(
                                    selectedIndices,
                                    position,
                                    'right',
                                  ),
                                })
                              }
                              className="min-h-8 min-w-8 cursor-pointer rounded-control border border-border-subtle px-2 text-ink-secondary hover:bg-surface-subtle disabled:opacity-40"
                            >
                              →
                            </button>
                            <button
                              type="button"
                              aria-label={`${practiceCopy.wordOrderingRemove}: ${token} (${item.itemId})`}
                              disabled={disabled}
                              onClick={() =>
                                onChange({
                                  kind: 'word_ordering',
                                  selectedIndices: removeTokenPosition(
                                    selectedIndices,
                                    position,
                                  ),
                                })
                              }
                              className="min-h-8 min-w-8 cursor-pointer rounded-control border border-border-subtle px-2 text-ink-error hover:bg-surface-error disabled:opacity-40"
                            >
                              ×
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>

                {selectedIndices.length < prompt.tokens.length ? (
                  <p className="text-ink-muted ea-caption">
                    {practiceCopy.wordOrderingCompleteHint}
                  </p>
                ) : null}
              </>
            );
          })()}
        </div>
      ) : null}

      {prompt.type === 'matching' ? (
        <div className="space-y-3">
          <fieldset className="space-y-3">
            <legend className="sr-only">
              {`${assessCopy.questionNumberPrefix} ${index + 1}: ${practiceCopy.matchingPairsGroupLabel}`}
            </legend>
            {(() => {
              const currentPairs = value?.kind === 'matching' ? value.pairs : {};
              return prompt.left_items.map((leftItem) => {
                const selectId = `assess-match-${item.itemId}-${leftItem.id}`;
                const selectedRightId = currentPairs[leftItem.id] ?? '';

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
                      disabled={disabled}
                      aria-invalid={isMissing && selectedRightId === ''}
                      onChange={(event) =>
                        onChange({
                          kind: 'matching',
                          pairs: assignMatchingPair(
                            currentPairs,
                            leftItem.id,
                            event.target.value,
                          ),
                        })
                      }
                      className="ea-touch-target w-full min-w-0 rounded-control border border-border-control bg-surface-card px-3 py-2 font-example text-ink-primary ea-body transition-colors focus:border-border-accent disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">{practiceCopy.matchingPlaceholder}</option>
                      {prompt.right_items.map((rightItem) => (
                        <option key={rightItem.id} value={rightItem.id} lang="en">
                          {rightItem.text}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              });
            })()}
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
        </div>
      ) : null}
    </article>
  );
}
