import { useState, type FormEvent } from 'react';
import { trimExerciseWhitespace } from '../../../domain/answerNormalization';
import type { PublicExercisePrompt } from '../../../domain/curriculumSchema';
import {
  MAX_FILL_IN_THE_BLANK_LENGTH,
  type AttemptErrorCode,
  type ExerciseSubmissionInput,
  type SubmitAttemptResponse,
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

type FillInTheBlankPrompt = Extract<
  PublicExercisePrompt,
  { type: 'fill_in_the_blank' | 'sentence_transformation' | 'short_answer' }
>;

export interface FillInTheBlankExerciseProps {
  readonly exerciseVersionId: string;
  readonly prompt: FillInTheBlankPrompt;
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

export function FillInTheBlankExercise({
  exerciseVersionId,
  prompt,
  priorAttempt,
  speechAudioService = defaultSpeechAudioService,
  onSubmitAttempt,
}: FillInTheBlankExerciseProps) {
  const copy = es.catalog.lessonPlayer.practice;
  const [textValue, setTextValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorCode, setSubmitErrorCode] =
    useState<AttemptErrorCode | null>(null);
  const [attemptResponse, setAttemptResponse] =
    useState<SubmitAttemptResponse | null>(null);
  const [incorrectCount, setIncorrectCount] = useState(0);

  const inputId = `fitb-input-${prompt.exercise_id}`;
  const hintId = `fitb-hint-${prompt.exercise_id}`;

  const submitCurrent = async () => {
    if (isSubmitting) {
      return;
    }

    const trimmed = trimExerciseWhitespace(textValue);
    if (trimmed.length === 0) {
      setValidationError(copy.fillBlankEmptyError);
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);
    setSubmitErrorCode(null);

    const result = await onSubmitAttempt({
      exerciseVersionId,
      exerciseType: prompt.type,
      response: { text: trimmed },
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
        <p className="text-ink-primary ea-body break-words">{prompt.prompt}</p>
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
          onChange={(event) => {
            setTextValue(event.target.value);
            if (validationError !== null) {
              setValidationError(null);
            }
          }}
          aria-describedby={hintId}
          aria-invalid={validationError !== null}
          disabled={isSubmitting}
          className="min-h-11 w-full rounded-control border border-border-control bg-surface-card px-3 py-2 font-example text-ink-primary ea-body focus:border-border-accent"
        />
        <p id={hintId} className="text-ink-muted ea-caption break-words">
          {prompt.input_hint_es}
        </p>
        {validationError !== null ? (
          <p role="alert" className="font-semibold text-ink-error ea-caption">
            {validationError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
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
