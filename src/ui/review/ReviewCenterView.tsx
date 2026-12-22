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
import type {
  ReviewQueueSnapshot,
  SmartReviewErrorCode,
  SmartReviewIntervalDays,
  SubmitReviewAttemptResponse,
} from '../../domain/smartReview';
import { es } from '../../i18n/es';
import type { SmartReviewService } from '../../services/smartReviewService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';
import { FillInTheBlankExercise } from '../lesson/exercises/FillInTheBlankExercise';
import { MultipleChoiceExercise } from '../lesson/exercises/MultipleChoiceExercise';
import { WordOrderingExercise } from '../lesson/exercises/WordOrderingExercise';

export interface ReviewCenterViewProps {
  readonly userId: string;
  readonly smartReviewService: SmartReviewService;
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
  onNavigate,
}: ReviewCenterViewProps) {
  const copy = es.smartReview;
  const [loadState, setLoadState] = useState<ReviewQueueLoadState>({
    status: 'loading',
  });
  const [completedResult, setCompletedResult] =
    useState<SubmitReviewAttemptResponse | null>(null);
  const [incorrectKeepDueNotice, setIncorrectKeepDueNotice] = useState(false);
  const [queueAlertCode, setQueueAlertCode] = useState<
    'REVIEW_ITEM_NOT_DUE' | 'REVIEW_ITEM_NOT_AVAILABLE' | null
  >(null);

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

  const activeItem = dueItems[0] ?? null;
  const hasMoreDueItems = dueItems.length > 1;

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
          <StatusBadge
            label={`${copy.dueCounterPrefix} ${dueItems.length}`}
            variant={dueItems.length > 0 ? 'warning' : 'success'}
          />
        </div>
        <p className="ea-reading-width text-ink-secondary break-words">
          {copy.description}
        </p>
      </section>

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
          <p className="rounded-control border border-border-subtle bg-surface-subtle p-4 text-ink-secondary ea-body break-words">
            {copy.dueNoneNotice}
          </p>
        ) : (
          <article
            key={activeItem.reviewItemId}
            className="space-y-4 rounded-card border border-border-subtle bg-surface-subtle p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="ea-caption font-semibold text-ink-action break-words">
                  {`${activeItem.lessonId} · ${activeItem.reviewItemId}`}
                </p>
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
                onClick={() => onNavigate(buildLessonPath(activeItem.lessonId))}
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
                  <StatusBadge label={copy.completedBadge} variant="success" />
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

                <div className="rounded-control border border-border-subtle bg-surface-english p-3">
                  <p className="font-semibold text-ink-secondary ea-caption">
                    {copy.exampleLabel}
                  </p>
                  <p
                    lang="en"
                    className="font-example text-ink-primary ea-example break-words"
                  >
                    {completedResult.attempt.example_en}
                  </p>
                </div>

                {completedResult.attempt.correct_answer_display ? (
                  <p className="text-ink-secondary ea-caption break-words">
                    <span className="font-semibold text-ink-primary">
                      {copy.correctAnswerLabel}{' '}
                    </span>
                    <span lang="en" className="font-example">
                      {completedResult.attempt.correct_answer_display}
                    </span>
                  </p>
                ) : null}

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
                {activeItem.prompt.type === 'multiple_choice' ? (
                  <MultipleChoiceExercise
                    key={activeItem.reviewItemId}
                    exerciseVersionId={activeItem.exerciseVersionId}
                    prompt={activeItem.prompt}
                    onSubmitAttempt={(input) =>
                      handleSubmitReviewAttempt(activeItem.reviewItemId, input)
                    }
                  />
                ) : null}

                {activeItem.prompt.type === 'fill_in_the_blank' ? (
                  <FillInTheBlankExercise
                    key={activeItem.reviewItemId}
                    exerciseVersionId={activeItem.exerciseVersionId}
                    prompt={activeItem.prompt}
                    onSubmitAttempt={(input) =>
                      handleSubmitReviewAttempt(activeItem.reviewItemId, input)
                    }
                  />
                ) : null}

                {activeItem.prompt.type === 'word_ordering' ? (
                  <WordOrderingExercise
                    key={activeItem.reviewItemId}
                    exerciseVersionId={activeItem.exerciseVersionId}
                    prompt={activeItem.prompt}
                    onSubmitAttempt={(input) =>
                      handleSubmitReviewAttempt(activeItem.reviewItemId, input)
                    }
                  />
                ) : null}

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

        {upcomingItems.length === 0 ? (
          <p className="text-ink-secondary ea-caption break-words">
            {copy.upcomingEmptyNote}
          </p>
        ) : (
          <ul className="space-y-3">
            {upcomingItems.map((item) => (
              <li
                key={item.reviewItemId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border-subtle bg-surface-subtle p-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="ea-caption font-semibold text-ink-action break-words">
                    {`${item.lessonId} · ${item.reviewItemId}`}
                  </p>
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
                  onClick={() => onNavigate(buildLessonPath(item.lessonId))}
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {`${copy.sourceLessonButtonPrefix} ${item.lessonId}`}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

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
