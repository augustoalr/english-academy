import type { CefrLevelId } from '../../domain/catalog';
import type {
  AssessmentAttemptSummary,
  AssessmentItemEntry,
} from '../../domain/unitAssessment';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  RefreshIcon,
} from '../components/Icons';
import { ProgressBar } from '../components/ProgressBar';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';
import { EvidenceSpanCallout } from '../lesson/exercises/EvidenceSpanCallout';

export interface AssessmentResultsPanelProps {
  readonly attempt: AssessmentAttemptSummary;
  readonly passThresholdNote: string;
  readonly items: readonly AssessmentItemEntry[];
  readonly attemptsHistory: readonly AssessmentAttemptSummary[];
  readonly bestAttempt: AssessmentAttemptSummary | null;
  readonly speechAudioService?: SpeechAudioService;
  readonly onRetake: () => void;
  readonly placementUnlockedLevelId?: CefrLevelId | null;
  readonly onGoToUnlockedLevel?: (() => void) | null;
}

function formatAttemptDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return iso;
  }
  try {
    return new Intl.DateTimeFormat('es', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(parsed));
  } catch {
    return iso;
  }
}

export function AssessmentResultsPanel({
  attempt,
  passThresholdNote,
  items,
  attemptsHistory,
  bestAttempt,
  speechAudioService = defaultSpeechAudioService,
  onRetake,
  placementUnlockedLevelId = null,
  onGoToUnlockedLevel = null,
}: AssessmentResultsPanelProps) {
  const copy = es.unitAssessment.results;
  const placementCopy = es.unitAssessment.placement;
  const itemById = new Map(items.map((entry) => [entry.itemId, entry]));
  const showPlacementUnlockCta =
    attempt.passed &&
    placementUnlockedLevelId !== null &&
    onGoToUnlockedLevel !== null;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="assessment-result-heading"
        className="space-y-5 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label={
                  attempt.passed ? copy.passedBadge : copy.notPassedBadge
                }
                variant={attempt.passed ? 'success' : 'warning'}
              />
              <span className="ea-caption font-semibold text-ink-muted">
                {`${copy.attemptNumberPrefix}${attempt.attemptNumber} · ${copy.contentVersionPrefix} ${attempt.contentVersion}`}
              </span>
            </div>
            <h2
              id="assessment-result-heading"
              className="ea-heading font-bold text-ink-primary break-words"
            >
              {copy.sectionTitle}
            </h2>
            <p className="ea-reading-width text-ink-secondary break-words">
              {attempt.passed ? copy.passedMessage : copy.notPassedMessage}
            </p>
          </div>

          <div className="rounded-card border border-border-subtle bg-surface-english px-5 py-4 text-left sm:text-right">
            <p className="ea-caption font-semibold text-ink-secondary">
              {copy.scoreLabel}
            </p>
            <p className="ea-display-title font-bold text-ink-primary">
              {`${attempt.earnedPoints} ${copy.pointsSeparator} ${attempt.maxPoints}`}
            </p>
            <p className="ea-subheading font-bold text-ink-action">
              {`${attempt.scorePercent} %`}
            </p>
          </div>
        </div>

        <ProgressBar
          id="assessment-result-score-bar"
          label={`${copy.thresholdSummaryPrefix} ${attempt.passThresholdPercent} %`}
          valueText={`${attempt.earnedPoints} / ${attempt.maxPoints} (${attempt.scorePercent} %)`}
          value={attempt.earnedPoints}
          max={attempt.maxPoints}
          variant={attempt.passed ? 'success' : 'primary'}
        />

        <p className="rounded-control border border-border-subtle bg-surface-subtle p-3.5 ea-caption text-ink-secondary break-words">
          {passThresholdNote}
        </p>

        {showPlacementUnlockCta ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center gap-2 rounded-control border border-border-success bg-surface-success p-4 ea-caption font-semibold text-ink-primary break-words"
          >
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-ink-success" />
            <span>
              {`${placementCopy.passedUnlockBannerPrefix} ${placementUnlockedLevelId}${placementCopy.passedUnlockBannerSuffix}`}
            </span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          {showPlacementUnlockCta ? (
            <button
              type="button"
              onClick={onGoToUnlockedLevel}
              className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
            >
              <span>
                {`${placementCopy.goToUnlockedLevelPrefix} ${placementUnlockedLevelId}`}
              </span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRetake}
            className={
              showPlacementUnlockCta
                ? 'ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-5 py-2.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover'
                : 'ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover'
            }
          >
            <RefreshIcon className="h-4 w-4" />
            <span>{copy.retakeButton}</span>
          </button>
        </div>
      </section>

      <section
        aria-labelledby="assessment-breakdown-heading"
        className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <h2
          id="assessment-breakdown-heading"
          className="ea-heading font-bold text-ink-primary break-words"
        >
          {copy.breakdownTitle}
        </h2>

        <ol className="space-y-4">
          {attempt.itemResults.map((result, index) => {
            const matchedItem = itemById.get(result.item_id);
            return (
              <li
                key={result.item_id}
                className={`space-y-3 rounded-card border p-4 ${
                  result.is_correct
                    ? 'border-border-success bg-surface-success'
                    : 'border-border-warning bg-surface-warning'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="ea-caption font-bold text-ink-primary">
                      {`${es.unitAssessment.questionNumberPrefix} ${index + 1}`}
                    </span>
                    <StatusBadge
                      label={
                        result.is_correct
                          ? copy.itemCorrectBadge
                          : copy.itemIncorrectBadge
                      }
                      variant={result.is_correct ? 'success' : 'warning'}
                    />
                  </div>
                  <span className="ea-caption font-semibold text-ink-secondary">
                    {`${result.item_id} · ${result.points_earned}/${result.max_points}`}
                  </span>
                </div>

                {matchedItem ? (
                  <p className="ea-caption font-medium text-ink-primary break-words">
                    {matchedItem.prompt.prompt}
                  </p>
                ) : null}

                <div className="space-y-2 rounded-control border border-border-subtle bg-surface-card p-3.5">
                  <p className="ea-caption text-ink-primary break-words">
                    <span className="font-semibold">{`${copy.feedbackLabel} `}</span>
                    {result.feedback_es}
                  </p>
                  <p className="ea-caption text-ink-secondary break-words">
                    <span className="font-semibold text-ink-primary">
                      {`${copy.explanationLabel} `}
                    </span>
                    {result.explanation_es}
                  </p>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 ea-caption text-ink-secondary break-words">
                      <span className="font-semibold text-ink-primary">
                        {`${copy.exampleLabel} `}
                      </span>
                      <span
                        lang="en"
                        className="ea-english-example text-ink-primary"
                      >
                        {result.example_en}
                      </span>
                    </p>
                    <SpeakButton
                      text={result.example_en}
                      accent="en-US"
                      label={es.audio.speakExampleLabel}
                      ariaLabel={`${es.audio.speakExampleAriaPrefix} ${result.example_en}`}
                      stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${result.example_en}`}
                      speechAudioService={speechAudioService}
                    />
                  </div>
                  {result.is_correct && result.correct_answer_display ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 ea-caption text-ink-secondary break-words">
                        <span className="font-semibold text-ink-primary">
                          {`${copy.correctAnswerLabel} `}
                        </span>
                        <span
                          lang="en"
                          className="ea-english-example font-semibold text-ink-primary"
                        >
                          {result.correct_answer_display}
                        </span>
                      </p>
                      <SpeakButton
                        text={result.correct_answer_display}
                        accent="en-US"
                        label={es.audio.speakPromptLabel}
                        ariaLabel={`${es.audio.speakAnswerAriaPrefix} ${result.correct_answer_display}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${result.correct_answer_display}`}
                        speechAudioService={speechAudioService}
                      />
                    </div>
                  ) : null}
                  <EvidenceSpanCallout
                    isCorrect={result.is_correct}
                    evidenceSpan={result.evidence_span_display}
                    label={copy.evidenceSpanLabel}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section
        aria-labelledby="assessment-history-heading"
        className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="assessment-history-heading"
            className="ea-heading font-bold text-ink-primary break-words"
          >
            {copy.historyTitle}
          </h2>
          {bestAttempt ? (
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-subtle bg-surface-english px-3 py-1 ea-caption font-semibold text-ink-action">
              <CheckCircleIcon className="h-4 w-4" />
              <span>
                {`${copy.bestScoreLabel} ${bestAttempt.earnedPoints}/${bestAttempt.maxPoints} (${bestAttempt.scorePercent} %)`}
              </span>
            </span>
          ) : null}
        </div>

        {attemptsHistory.length === 0 ? (
          <p className="ea-caption text-ink-muted">{copy.historyEmpty}</p>
        ) : (
          <ol className="space-y-2.5">
            {attemptsHistory.map((item) => (
              <li
                key={item.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border-subtle bg-surface-page p-3.5"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="ea-caption font-bold text-ink-primary">
                    {`${copy.attemptNumberPrefix}${item.attemptNumber}`}
                  </span>
                  <StatusBadge
                    label={
                      item.passed ? copy.passedBadge : copy.notPassedBadge
                    }
                    variant={item.passed ? 'success' : 'warning'}
                  />
                  <span className="ea-caption text-ink-muted">
                    {formatAttemptDate(item.submittedAt)}
                  </span>
                </div>
                <span className="ea-caption font-bold text-ink-primary">
                  {`${item.earnedPoints}/${item.maxPoints} (${item.scorePercent} %)`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
