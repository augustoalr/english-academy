import { useCallback, useEffect, useState } from 'react';
import type { AuthUser, UserProfile } from '../../domain/auth';
import {
  buildLessonPath,
  buildUnitPath,
  REVIEW_ROUTE,
} from '../../domain/authRoutes';
import type {
  CatalogErrorCode,
  CatalogLessonStatus,
  DashboardSnapshot,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { CatalogService } from '../../services/catalogService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';

export interface LearnerDashboardViewProps {
  readonly user: AuthUser;
  readonly profile: UserProfile;
  readonly catalogService: CatalogService;
  readonly passwordUpdatedNotice: boolean;
  readonly onDismissPasswordNotice: () => void;
  readonly onNavigate: (to: string) => void;
}

type DashboardLoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly code: CatalogErrorCode; readonly retryable: boolean }
  | { readonly status: 'ready'; readonly data: DashboardSnapshot };

function getLessonStatusVariant(
  status: CatalogLessonStatus,
): 'neutral' | 'warning' | 'success' {
  switch (status) {
    case 'completed':
      return 'success';
    case 'in_progress':
      return 'warning';
    case 'not_started':
      return 'neutral';
  }
}

export function LearnerDashboardView({
  user,
  profile,
  catalogService,
  passwordUpdatedNotice,
  onDismissPasswordNotice,
  onNavigate,
}: LearnerDashboardViewProps) {
  const [loadState, setLoadState] = useState<DashboardLoadState>({
    status: 'loading',
  });

  const applyResult = useCallback(
    (result: Awaited<ReturnType<CatalogService['getDashboardSnapshot']>>) => {
      if (!result.ok) {
        setLoadState({
          status: 'error',
          code: result.error.code,
          retryable: result.error.retryable,
        });
        return;
      }
      setLoadState({ status: 'ready', data: result.data });
    },
    [],
  );

  const handleRetry = useCallback(async () => {
    setLoadState({ status: 'loading' });
    const result = await catalogService.getDashboardSnapshot(user.id);
    applyResult(result);
  }, [applyResult, catalogService, user.id]);

  useEffect(() => {
    let active = true;
    void catalogService.getDashboardSnapshot(user.id).then((result) => {
      if (active) {
        applyResult(result);
      }
    });
    return () => {
      active = false;
    };
  }, [applyResult, catalogService, user.id]);

  const displayIdentifier = profile.displayName ?? user.email;

  return (
    <div className="space-y-6">
      {passwordUpdatedNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-start justify-between gap-3 rounded-card border border-border-success bg-surface-success p-4"
        >
          <div className="min-w-0 space-y-1.5">
            <StatusBadge
              label={es.learnerHome.passwordUpdatedBadge}
              variant="success"
            />
            <p className="ea-caption text-ink-primary break-words">
              {es.learnerHome.passwordUpdatedNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissPasswordNotice}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
          >
            {es.learnerHome.dismissNoticeLabel}
          </button>
        </div>
      ) : null}

      <section
        aria-labelledby="learner-home-heading"
        className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <p className="ea-caption font-semibold text-ink-action break-words">
              {es.learnerHome.eyebrow}
            </p>
            <h1
              id="learner-home-heading"
              className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
            >
              {`${es.learnerHome.greetingPrefix} ${displayIdentifier}`}
            </h1>
          </div>

          <StatusBadge
            label={es.learnerHome.accountVerifiedBadge}
            variant="success"
          />
        </div>

        <p className="ea-caption text-ink-muted break-all">{user.email}</p>
      </section>

      {loadState.status === 'loading' ? (
        <LoadingState
          title={es.catalog.loadingDashboardTitle}
          description={es.catalog.loadingDashboardDescription}
        />
      ) : null}

      {loadState.status === 'error' ? (
        <ErrorState
          title={es.catalog.errorTitle}
          description={es.catalog.errors[loadState.code]}
          retryLabel={es.catalog.errorRetryLabel}
          onRetry={() => {
            void handleRetry();
          }}
        />
      ) : null}

      {loadState.status === 'ready' && loadState.data.units.length === 0 ? (
        <EmptyState
          title={es.catalog.emptyDashboardTitle}
          description={es.catalog.emptyDashboardDescription}
        />
      ) : null}

      {loadState.status === 'ready' && loadState.data.units.length > 0 ? (
        <div className="space-y-6">
          {loadState.data.recommendedLesson && loadState.data.currentUnit ? (
            <section
              aria-labelledby="continue-learning-heading"
              className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="continue-learning-heading"
                  className="ea-heading font-bold text-ink-primary break-words"
                >
                  {es.catalog.dashboard.continueSectionTitle}
                </h2>
                <StatusBadge
                  label={
                    es.catalog.lessonStatuses[
                      loadState.data.recommendedLesson.status
                    ]
                  }
                  variant={getLessonStatusVariant(
                    loadState.data.recommendedLesson.status,
                  )}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="ea-caption font-semibold text-ink-action break-words">
                  {loadState.data.recommendedLesson.id}
                </p>
                <p className="ea-heading font-semibold text-ink-primary break-words">
                  {loadState.data.recommendedLesson.titleEs}
                </p>
                <p
                  lang="en"
                  className="ea-caption font-medium text-ink-secondary break-words"
                >
                  {loadState.data.recommendedLesson.titleEn}
                </p>
                <p className="ea-reading-width text-ink-secondary break-words">
                  {loadState.data.recommendedLesson.summaryEs}
                </p>
                <p className="ea-caption text-ink-muted break-words">
                  {`${loadState.data.recommendedLesson.estimatedMinutes} ${es.catalog.minutesSuffix} · ${es.catalog.versionPrefix} ${loadState.data.recommendedLesson.versionNumber}`}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      buildLessonPath(loadState.data.recommendedLesson!.id),
                    )
                  }
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                >
                  {loadState.data.recommendedLesson.status === 'completed'
                    ? es.catalog.dashboard.reviewLessonActionLabel
                    : es.catalog.dashboard.continueActionLabel}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(buildUnitPath(loadState.data.currentUnit!.id))
                  }
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {`${es.catalog.dashboard.viewUnitActionLabel} ${loadState.data.currentUnit.id}`}
                </button>
              </div>
            </section>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-3">
            <section
              aria-labelledby="current-level-heading"
              className="min-w-0 space-y-2 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
            >
              <h2
                id="current-level-heading"
                className="ea-caption font-semibold text-ink-muted break-words"
              >
                {es.catalog.dashboard.currentLevelLabel}
              </h2>
              {loadState.data.currentLevel ? (
                <p className="font-bold text-ink-primary break-words">
                  {loadState.data.currentLevel.titleEs}
                </p>
              ) : null}
              {loadState.data.currentUnit ? (
                <p className="ea-caption text-ink-secondary break-words">
                  {`${es.catalog.dashboard.currentUnitLabel}: ${loadState.data.currentUnit.id} — ${loadState.data.currentUnit.titleEs}`}
                </p>
              ) : null}
              <p className="ea-caption text-ink-muted break-words">
                {es.catalog.varietyNote}
              </p>
            </section>

            <section
              aria-labelledby="reviews-due-heading"
              className="min-w-0 space-y-2 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
            >
              <h2
                id="reviews-due-heading"
                className="ea-caption font-semibold text-ink-muted break-words"
              >
                {es.catalog.dashboard.reviewsLabel}
              </h2>
              <p className="ea-display-title font-bold text-ink-primary">
                {loadState.data.dueReviewCount}
              </p>
              <p className="ea-caption text-ink-secondary break-words">
                {loadState.data.dueReviewCount === 0
                  ? es.catalog.dashboard.reviewsEmptyNote
                  : loadState.data.dueReviewCount === 1
                    ? es.catalog.dashboard.reviewsDueNoteSingular
                    : `${es.catalog.dashboard.reviewsDueNotePluralPrefix} ${loadState.data.dueReviewCount} ${es.catalog.dashboard.reviewsDueNotePluralSuffix}`}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(REVIEW_ROUTE)}
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {es.catalog.dashboard.openReviewCenterLabel}
                </button>
              </div>
            </section>

            <section
              aria-labelledby="content-progress-heading"
              className="min-w-0 space-y-2 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
            >
              <h2
                id="content-progress-heading"
                className="ea-caption font-semibold text-ink-muted break-words"
              >
                {es.catalog.dashboard.progressLabel}
              </h2>
              <p className="font-bold text-ink-primary break-words">
                {`${es.catalog.dashboard.completedLessonsPrefix} ${loadState.data.completedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${loadState.data.publishedLessonsCount} ${
                  loadState.data.publishedLessonsCount === 1
                    ? es.catalog.dashboard.lessonSingular
                    : es.catalog.dashboard.lessonPlural
                }`}
              </p>
            </section>
          </div>

          <section
            aria-labelledby="published-units-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <h2
              id="published-units-heading"
              className="ea-heading font-bold text-ink-primary break-words"
            >
              {es.catalog.dashboard.unitsListTitle}
            </h2>
            <ul className="space-y-3">
              {loadState.data.units.map((unit) => (
                <li
                  key={unit.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-control border border-border-subtle bg-surface-subtle p-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="ea-caption font-semibold text-ink-action break-words">
                      {`${unit.levelId} · ${unit.id}`}
                    </p>
                    <p className="font-semibold text-ink-primary break-words">
                      {unit.titleEs}
                    </p>
                    <p
                      lang="en"
                      className="ea-caption text-ink-secondary break-words"
                    >
                      {unit.titleEn}
                    </p>
                    <p className="ea-caption text-ink-secondary break-words">
                      {unit.summaryEs}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(buildUnitPath(unit.id))}
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                  >
                    {es.catalog.dashboard.openUnitLabel}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </div>
  );
}
