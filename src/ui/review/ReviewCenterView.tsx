import { useCallback, useEffect, useState } from 'react';
import {
  buildLessonPath,
  PRIVATE_HOME_ROUTE,
} from '../../domain/authRoutes';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../domain/exerciseAttempt';
import {
  countReviewItemsByLevel,
  filterReviewItemsByLevel,
  resolveReviewItemLevelId,
  type ReviewQueueSnapshot,
  type SmartReviewErrorCode,
  type SmartReviewIntervalDays,
  type SmartReviewLevelFilter,
  type SubmitReviewAttemptResponse,
} from '../../domain/smartReview';
import { es } from '../../i18n/es';
import type { SmartReviewService } from '../../services/smartReviewService';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';
import { EvidenceSpanCallout } from '../lesson/exercises/EvidenceSpanCallout';
import { ExerciseRenderer } from '../lesson/exercises/ExerciseRenderer';
import { ReviewLevelFilterBar } from './ReviewLevelFilterBar';

export interface ReviewCenterViewProps {
  readonly userId: string;
  readonly smartReviewService: SmartReviewService;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (to: string) => void;
}

type ReviewQueueLoadState =
  | { readonly status: 'loading' }
  | {
      readonly status: 'error';
      readonly code: SmartReviewErrorCode;
      readonly retryable: boolean;
    }
  | { readonly status: 'ready'; readonly data: ReviewQueueSnapshot };

function formatIntervalLabel(intervalDays: SmartReviewIntervalDays): string {
  if (intervalDays === 1) {
    return es.smartReview.intervalDaySingular;
  }
  return `${intervalDays} ${es.smartReview.intervalDaysSuffix}`;
}

function formatDueDate(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) {
    return isoDate;
  }
  try {
    return new Intl.DateTimeFormat('es', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(parsed));
  } catch {
    return isoDate;
  }
}

function mapSmartReviewErrorToAttemptError(
  code: SmartReviewErrorCode,
): AttemptErrorCode {
  switch (code) {
    case 'UNAUTHENTICATED':
      return 'UNAUTHENTICATED';
    case 'INVALID_RESPONSE':
      return 'INVALID_RESPONSE';
    case 'NETWORK_ERROR':
      return 'NETWORK_ERROR';
    case 'BACKEND_NOT_CONFIGURED':
      return 'BACKEND_NOT_CONFIGURED';
    case 'INVALID_CONFIG':
      return 'INVALID_CONFIG';
    case 'REVIEW_ITEM_NOT_AVAILABLE':
    case 'REVIEW_ITEM_NOT_DUE':
      return 'EXERCISE_NOT_AVAILABLE';
    case 'UNEXPECTED_ERROR':
      return 'UNEXPECTED_ERROR';
  }
}

export function ReviewCenterView({
  userId,
  smartReviewService,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: ReviewCenterViewProps) {
  const copy = es.smartReview;
  const [loadState, setLoadState] = useState<ReviewQueueLoadState>({
    status: 'loading',
  });
  const [selectedLevel, setSelectedLevel] =
    useState<SmartReviewLevelFilter>('ALL');
  const [completedResult, setCompletedResult] =
    useState<SubmitReviewAttemptResponse | null>(null);
  const [incorrectKeepDueNotice, setIncorrectKeepDueNotice] = useState(false);
  const [queueAlertCode, setQueueAlertCode] = useState<
    'REVIEW_ITEM_NOT_DUE' | 'REVIEW_ITEM_NOT_AVAILABLE' | null
  >(null);

  const handleSelectLevel = (nextLevel: SmartReviewLevelFilter) => {
    setSelectedLevel(nextLevel);
    setCompletedResult(null);
    setIncorrectKeepDueNotice(false);
    setQueueAlertCode(null);
  };

  const loadQueue = useCallback(async () => {
    setLoadState({ status: 'loading' });
    setCompletedResult(null);
    setIncorrectKeepDueNotice(false);
    setQueueAlertCode(null);

    const result = await smartReviewService.getReviewQueue(userId);
    if (!result.ok) {
      setLoadState({
        status: 'error',
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }

    setLoadState({ status: 'ready', data: result.data });
  }, [smartReviewService, userId]);

  useEffect(() => {
    let active = true;
    void smartReviewService.getReviewQueue(userId).then((result) => {
      if (!active) {
        return;
      }
      if (!result.ok) {
        setLoadState({
          status: 'error',
          code: result.error.code,
          retryable: result.error.retryable,
        });
        return;
      }
      setLoadState({ status: 'ready', data: result.data });
    });

    return () => {
      active = false;
    };
  }, [smartReviewService, userId]);

  const handleSubmitReviewAttempt = async (
    reviewItemId: string,
    input: ExerciseSubmissionInput,
  ): Promise<{
    readonly ok: boolean;
    readonly data?: SubmitAttemptResponse;
    readonly errorCode?: AttemptErrorCode;
  }> => {
    setQueueAlertCode(null);
    const result = await smartReviewService.submitReviewAttempt(
      reviewItemId,
      input,
    );

    if (!result.ok) {
      if (
        result.error.code === 'REVIEW_ITEM_NOT_DUE' ||
        result.error.code === 'REVIEW_ITEM_NOT_AVAILABLE'
      ) {
        setQueueAlertCode(result.error.code);
      }
      return {
        ok: false,
        errorCode: mapSmartReviewErrorToAttemptError(result.error.code),
      };
    }

    if (result.data.attempt.is_correct) {
      setCompletedResult(result.data);
      setIncorrectKeepDueNotice(false);
    } else {
      setIncorrectKeepDueNotice(true);
    }

    return {
      ok: true,
      data: result.data.attempt,
    };
  };

  if (loadState.status === 'loading') {
    return (
      <LoadingState
        title={copy.loadingTitle}
        description={copy.loadingDescription}
      />
    );
  }

  if (loadState.status === 'error') {
    return (
      <ErrorState
        title={copy.errorTitle}
        description={copy.errors[loadState.code]}
        retryLabel={copy.errorRetryLabel}
        onRetry={() => {
          void loadQueue();
        }}
      />
    );
  }

  const { dueItems, upcomingItems } = loadState.data;
  const isCompletelyEmpty = dueItems.length === 0 && upcomingItems.length === 0;

  if (isCompletelyEmpty) {
    return (
      <div className="space-y-6">
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDescription}
          actionLabel={copy.emptyActionLabel}
          onAction={() => onNavigate(PRIVATE_HOME_ROUTE)}
        />
      </div>
    );
  }

  const dueCountsByLevel = countReviewItemsByLevel(dueItems);
  const filteredDueItems = filterReviewItemsByLevel(dueItems, selectedLevel);
  const filteredUpcomingItems = filterReviewItemsByLevel(
    upcomingItems,
    selectedLevel,
  );
  const isFilteredLevelEmpty =
    selectedLevel !== 'ALL' &&
    filteredDueItems.length === 0 &&
    filteredUpcomingItems.length === 0;
  const activeItem = filteredDueItems[0] ?? null;
  const activeLevelId =
    activeItem !== null ? resolveReviewItemLevelId(activeItem) : null;
  const hasMoreDueItems = filteredDueItems.length > 1;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="review-center-heading"
        className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <p className="ea-caption font-semibold text-ink-action break-words">
              {copy.eyebrow}
            </p>
            <h1
              id="review-center-heading"
              className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
            >
              {copy.title}
            </h1>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge
              label={`${copy.dueCounterPrefix} ${filteredDueItems.length}`}
              variant={filteredDueItems.length > 0 ? 'warning' : 'success'}
            />
            {selectedLevel !== 'ALL' &&
            dueItems.length !== filteredDueItems.length ? (
              <p className="ea-caption text-ink-secondary break-words">
                {`${copy.levelFilter.globalDuePrefix} ${dueItems.length}`}
              </p>
            ) : null}
          </div>
        </div>
        <p className="ea-reading-width text-ink-secondary break-words">
          {copy.description}
        </p>
      </section>

      <ReviewLevelFilterBar
        selectedLevel={selectedLevel}
        dueCountsByLevel={dueCountsByLevel}
        onSelectLevel={handleSelectLevel}
      />

      {isFilteredLevelEmpty ? (
        <EmptyState
          title={`${copy.levelFilter.emptyLevelTitlePrefix} ${selectedLevel}`}
          description={`${copy.levelFilter.emptyLevelDescriptionPrefix} ${selectedLevel} ${copy.levelFilter.emptyLevelDescriptionSuffix}`}
          actionLabel={copy.levelFilter.showAllLevelsButton}
          onAction={() => handleSelectLevel('ALL')}
        />
      ) : (
        <>
          <section
            aria-labelledby="due-reviews-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="due-reviews-heading"
                className="ea-heading font-bold text-ink-primary break-words"
              >
                {copy.dueSectionTitle}
              </h2>
              <button
                type="button"
                onClick={() => {
                  void loadQueue();
                }}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {copy.refreshQueueButton}
              </button>
            </div>

            {activeItem === null ? (
              selectedLevel !== 'ALL' ? (
                <div className="space-y-3 rounded-control border border-border-subtle bg-surface-subtle p-4">
                  <p className="text-ink-secondary ea-body break-words">
                    {`${copy.levelFilter.dueNoneForLevelPrefix} ${selectedLevel}${copy.levelFilter.dueNoneForLevelSuffix}`}
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleSelectLevel('ALL')}
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                    >
                      {copy.levelFilter.showAllLevelsButton}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="rounded-control border border-border-subtle bg-surface-subtle p-4 text-ink-secondary ea-body break-words">
                  {copy.dueNoneNotice}
                </p>
              )
            ) : (
              <article
                key={activeItem.reviewItemId}
                className="space-y-4 rounded-card border border-border-subtle bg-surface-subtle p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {activeLevelId !== null ? (
                        <span className="inline-flex shrink-0 items-center rounded-pill border border-border-subtle bg-surface-english px-2.5 py-0.5 ea-caption font-semibold text-ink-action">
                          {`${copy.levelFilter.levelPrefix} ${activeLevelId}`}
                        </span>
                      ) : null}
                      <p className="ea-caption font-semibold text-ink-action break-words">
                        {`${activeItem.unitId} · ${activeItem.lessonId} · ${activeItem.reviewItemId}`}
                      </p>
                    </div>
                    <h3 className="ea-subheading font-bold text-ink-primary break-words">
                      {activeItem.titleEs}
                    </h3>
                    <p className="ea-caption text-ink-secondary break-words">
                      <span className="font-semibold text-ink-primary">
                        {copy.rationaleLabel}{' '}
                      </span>
                      {activeItem.rationaleEs}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(buildLessonPath(activeItem.lessonId))
                    }
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                  >
                    {`${copy.sourceLessonButtonPrefix} ${activeItem.lessonId}`}
                  </button>
                </div>

                {queueAlertCode !== null ? (
                  <div
                    role="alert"
                    className="space-y-3 rounded-control border border-border-error bg-surface-error p-4"
                  >
                    <p className="font-semibold text-ink-error ea-caption break-words">
                      {copy.errors[queueAlertCode]}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        void loadQueue();
                      }}
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                    >
                      {copy.refreshQueueButton}
                    </button>
                  </div>
                ) : null}

                {completedResult !== null ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="space-y-3 rounded-card border border-border-success bg-surface-success p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        label={copy.completedBadge}
                        variant="success"
                      />
                      <p className="font-semibold text-ink-success ea-caption break-words">
                        {`${copy.nextReviewPrefix} ${formatIntervalLabel(
                          completedResult.schedule.interval_days,
                        )}`}
                      </p>
                    </div>

                    <p className="font-semibold text-ink-primary ea-body break-words">
                      {completedResult.attempt.feedback_es}
                    </p>

                    <p className="text-ink-secondary ea-caption break-words">
                      <span className="font-semibold text-ink-primary">
                        {copy.explanationLabel}{' '}
                      </span>
                      {completedResult.attempt.explanation_es}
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
                          {completedResult.attempt.example_en}
                        </p>
                        <SpeakButton
                          text={completedResult.attempt.example_en}
                          accent="en-US"
                          label={es.audio.speakExampleLabel}
                          ariaLabel={`${es.audio.speakExampleAriaPrefix} ${completedResult.attempt.example_en}`}
                          stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${completedResult.attempt.example_en}`}
                          speechAudioService={speechAudioService}
                        />
                      </div>
                    </div>

                    {completedResult.attempt.is_correct &&
                    completedResult.attempt.correct_answer_display ? (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="min-w-0 flex-1 text-ink-secondary ea-caption break-words">
                          <span className="font-semibold text-ink-primary">
                            {copy.correctAnswerLabel}{' '}
                          </span>
                          <span lang="en" className="font-example">
                            {completedResult.attempt.correct_answer_display}
                          </span>
                        </p>
                        <SpeakButton
                          text={completedResult.attempt.correct_answer_display}
                          accent="en-US"
                          label={es.audio.speakPromptLabel}
                          ariaLabel={`${es.audio.speakAnswerAriaPrefix} ${completedResult.attempt.correct_answer_display}`}
                          stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${completedResult.attempt.correct_answer_display}`}
                          speechAudioService={speechAudioService}
                        />
                      </div>
                    ) : null}

                    <EvidenceSpanCallout
                      isCorrect={completedResult.attempt.is_correct}
                      evidenceSpan={
                        completedResult.attempt.evidence_span_display
                      }
                      label={copy.evidenceSpanLabel}
                    />

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          void loadQueue();
                        }}
                        className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                      >
                        {hasMoreDueItems
                          ? copy.nextReviewButton
                          : copy.refreshQueueButton}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-5">
                    <ExerciseRenderer
                      key={activeItem.reviewItemId}
                      exerciseVersionId={activeItem.exerciseVersionId}
                      prompt={activeItem.prompt}
                      speechAudioService={speechAudioService}
                      onSubmitAttempt={(input) =>
                        handleSubmitReviewAttempt(
                          activeItem.reviewItemId,
                          input,
                        )
                      }
                    />

                    {incorrectKeepDueNotice ? (
                      <p
                        role="status"
                        aria-live="polite"
                        className="rounded-control border border-border-warning bg-surface-warning p-3 font-medium text-ink-warning ea-caption break-words"
                      >
                        {copy.incorrectKeepDueNotice}
                      </p>
                    ) : null}
                  </div>
                )}
              </article>
            )}
          </section>

          <section
            aria-labelledby="upcoming-reviews-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <h2
              id="upcoming-reviews-heading"
              className="ea-heading font-bold text-ink-primary break-words"
            >
              {copy.upcomingSectionTitle}
            </h2>

            {filteredUpcomingItems.length === 0 ? (
              <p className="text-ink-secondary ea-caption break-words">
                {copy.upcomingEmptyNote}
              </p>
            ) : (
              <ul className="space-y-3">
                {filteredUpcomingItems.map((item) => {
                  const itemLevelId = resolveReviewItemLevelId(item);
                  return (
                    <li
                      key={item.reviewItemId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border-subtle bg-surface-subtle p-4"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {itemLevelId !== null ? (
                            <span className="inline-flex shrink-0 items-center rounded-pill border border-border-subtle bg-surface-english px-2.5 py-0.5 ea-caption font-semibold text-ink-action">
                              {`${copy.levelFilter.levelPrefix} ${itemLevelId}`}
                            </span>
                          ) : null}
                          <p className="ea-caption font-semibold text-ink-action break-words">
                            {`${item.unitId} · ${item.lessonId} · ${item.reviewItemId}`}
                          </p>
                        </div>
                        <p className="font-semibold text-ink-primary break-words">
                          {item.titleEs}
                        </p>
                        <p className="ea-caption text-ink-secondary break-words">
                          {`${copy.upcomingIntervalPrefix} ${formatIntervalLabel(
                            item.intervalDays,
                          )} · ${copy.upcomingDuePrefix} ${formatDueDate(item.dueAt)}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(buildLessonPath(item.lessonId))
                        }
                        className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                      >
                        {`${copy.sourceLessonButtonPrefix} ${item.lessonId}`}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      <div>
        <button
          type="button"
          onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {copy.backToDashboard}
        </button>
      </div>
    </div>
  );
}
