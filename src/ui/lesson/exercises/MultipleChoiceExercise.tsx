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

type MultipleChoicePrompt = Extract<
  PublicExercisePrompt,
  { type: 'multiple_choice' | 'reading_comprehension' | 'true_false' }
>;

export interface MultipleChoiceExerciseProps {
  readonly exerciseVersionId: string;
  readonly prompt: MultipleChoicePrompt;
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

export function MultipleChoiceExercise({
  exerciseVersionId,
  prompt,
  priorAttempt,
  speechAudioService = defaultSpeechAudioService,
  onSubmitAttempt,
}: MultipleChoiceExerciseProps) {
  const copy = es.catalog.lessonPlayer.practice;
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorCode, setSubmitErrorCode] =
    useState<AttemptErrorCode | null>(null);
  const [attemptResponse, setAttemptResponse] =
    useState<SubmitAttemptResponse | null>(null);
  const [incorrectCount, setIncorrectCount] = useState(0);

  const submitCurrent = async () => {
    if (!selectedOptionId || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitErrorCode(null);

    const result = await onSubmitAttempt({
      exerciseVersionId,
      exerciseType: prompt.type,
      response: { selected_option_id: selectedOptionId },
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

  const subtypeBadgeLabel =
    prompt.type === 'reading_comprehension'
      ? copy.exerciseTypeBadges.reading_comprehension
      : prompt.type === 'true_false'
        ? copy.exerciseTypeBadges.true_false
        : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          const inputId = `${prompt.exercise_id}-${option.id}`;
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
                  name={`mc-${prompt.exercise_id}`}
                  value={option.id}
                  checked={isChecked}
                  onChange={() => setSelectedOptionId(option.id)}
                  disabled={isSubmitting}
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

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!selectedOptionId || isSubmitting}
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
