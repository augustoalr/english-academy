import type { AttemptErrorCode, SubmitAttemptResponse } from '../../../domain/exerciseAttempt';
import {
  deriveFeedbackTone,
  type FeedbackTone,
  type PriorExerciseAttemptSummary,
} from '../../../domain/lessonPlayer';
import { es } from '../../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../../services/speechAudioService';
import { SpeakButton } from '../../components/SpeakButton';
import { StatusBadge, type StatusBadgeVariant } from '../../components/StatusBadge';
import { EvidenceSpanCallout } from './EvidenceSpanCallout';

export interface ExerciseFeedbackPanelProps {
  readonly isSubmitting: boolean;
  readonly submitErrorCode: AttemptErrorCode | null;
  readonly attemptResponse: SubmitAttemptResponse | null;
  readonly incorrectAttemptsCount: number;
  readonly priorAttempt?: PriorExerciseAttemptSummary;
  readonly speechAudioService?: SpeechAudioService;
  readonly onRetrySubmit: () => void;
  readonly onRetryExercise: () => void;
}

const TONE_BADGE_VARIANT: Readonly<Record<FeedbackTone, StatusBadgeVariant>> = {
  correct: 'success',
  almost: 'warning',
  review_point: 'error',
};

const TONE_SURFACE_CLASS: Readonly<Record<FeedbackTone, string>> = {
  correct: 'border-border-success bg-surface-success',
  almost: 'border-border-warning bg-surface-warning',
  review_point: 'border-border-error bg-surface-error',
};

export function ExerciseFeedbackPanel({
  isSubmitting,
  submitErrorCode,
  attemptResponse,
  incorrectAttemptsCount,
  priorAttempt,
  speechAudioService = defaultSpeechAudioService,
  onRetrySubmit,
  onRetryExercise,
}: ExerciseFeedbackPanelProps) {
  const copy = es.catalog.lessonPlayer.practice;

  if (isSubmitting) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-control border border-border-subtle bg-surface-subtle p-4 text-ink-secondary ea-caption"
      >
        {copy.submittingButton}
      </div>
    );
  }

  if (submitErrorCode !== null) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-control border border-border-error bg-surface-error p-4"
      >
        <p className="font-semibold text-ink-error ea-caption break-words">
          {copy.submitErrors[submitErrorCode]}
        </p>
        <button
          type="button"
          onClick={onRetrySubmit}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {copy.retrySubmitButton}
        </button>
      </div>
    );
  }

  if (attemptResponse !== null) {
    const tone = deriveFeedbackTone(
      attemptResponse.is_correct,
      incorrectAttemptsCount,
    );
    const toneLabel = copy.feedbackTones[tone];

    return (
      <div
        role="status"
        aria-live="polite"
        className={`space-y-3 rounded-control border p-4 ${TONE_SURFACE_CLASS[tone]}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge label={toneLabel} variant={TONE_BADGE_VARIANT[tone]} />
          <span className="font-semibold text-ink-secondary ea-caption">
            {attemptResponse.score}/{attemptResponse.max_score}
          </span>
        </div>

        <p className="font-semibold text-ink-primary ea-body break-words">
          {attemptResponse.feedback_es}
        </p>

        <p className="text-ink-secondary ea-caption break-words">
          <span className="font-semibold text-ink-primary">
            {copy.explanationLabel}{' '}
          </span>
          {attemptResponse.explanation_es}
        </p>

        <div className="space-y-1.5 rounded-control border border-border-subtle bg-surface-english p-3">
          <p className="font-semibold text-ink-secondary ea-caption">
            {copy.exampleLabel}
          </p>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p
              lang="en"
              className="min-w-0 flex-1 font-example text-ink-primary ea-example break-words"
            >
              {attemptResponse.example_en}
            </p>
            <SpeakButton
              text={attemptResponse.example_en}
              accent="en-US"
              label={es.audio.speakExampleLabel}
              ariaLabel={`${es.audio.speakExampleAriaPrefix} ${attemptResponse.example_en}`}
              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${attemptResponse.example_en}`}
              speechAudioService={speechAudioService}
            />
          </div>
        </div>

        {attemptResponse.is_correct &&
        attemptResponse.correct_answer_display !== null ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 flex-1 text-ink-secondary ea-caption break-words">
              <span className="font-semibold text-ink-primary">
                {copy.correctAnswerLabel}{' '}
              </span>
              <span lang="en" className="font-semibold text-ink-primary">
                {attemptResponse.correct_answer_display}
              </span>
            </p>
            <SpeakButton
              text={attemptResponse.correct_answer_display}
              accent="en-US"
              label={es.audio.speakPromptLabel}
              ariaLabel={`${es.audio.speakAnswerAriaPrefix} ${attemptResponse.correct_answer_display}`}
              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${attemptResponse.correct_answer_display}`}
              speechAudioService={speechAudioService}
            />
          </div>
        ) : null}

        <EvidenceSpanCallout
          isCorrect={attemptResponse.is_correct}
          evidenceSpan={attemptResponse.evidence_span_display}
          label={copy.evidenceSpanLabel}
        />

        {!attemptResponse.is_correct ? (
          <button
            type="button"
            onClick={onRetryExercise}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
          >
            {copy.retryExerciseButton}
          </button>
        ) : null}
      </div>
    );
  }

  if (priorAttempt !== undefined) {
    const priorVariant: StatusBadgeVariant = priorAttempt.isCorrect
      ? 'success'
      : 'warning';
    const priorLabel = priorAttempt.isCorrect
      ? copy.feedbackTones.correct
      : copy.feedbackTones.almost;

    return (
      <div className="space-y-2 rounded-control border border-border-subtle bg-surface-subtle p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-ink-secondary ea-caption">
            {copy.priorAttemptPrefix}
          </span>
          <StatusBadge label={priorLabel} variant={priorVariant} />
        </div>
        <p className="text-ink-primary ea-caption break-words">
          {priorAttempt.feedbackEs}
        </p>
        <p className="text-ink-muted ea-caption">
          {copy.priorAttemptCountLabel} {priorAttempt.attemptsCount}
        </p>
      </div>
    );
  }

  return null;
}
