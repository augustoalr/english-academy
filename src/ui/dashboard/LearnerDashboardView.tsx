import { useCallback, useEffect, useState } from 'react';
import type { AuthUser, UserProfile } from '../../domain/auth';
import {
  buildLessonPath,
  buildUnitPath,
  buildUnitPlacementAssessmentPath,
  REVIEW_ROUTE,
} from '../../domain/authRoutes';
import {
  resolveDashboardLevels,
  type CatalogErrorCode,
  type CatalogLessonStatus,
  type CefrLevelId,
  type DashboardSnapshot,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { CatalogService } from '../../services/catalogService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  GraduationCapIcon,
  LockIcon,
  RefreshIcon,
  UserIcon,
} from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { LevelSelectorBar } from './LevelSelectorBar';
import { RecentAssessmentsCard } from './RecentAssessmentsCard';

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
  | {
      readonly status: 'error';
      readonly code: CatalogErrorCode;
      readonly retryable: boolean;
    }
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
  const [selectedLevelId, setSelectedLevelId] = useState<CefrLevelId | null>(
    null,
  );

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
  const readyData =
    loadState.status === 'ready' && loadState.data.units.length > 0
      ? loadState.data
      : null;

  const resolvedLevels = readyData ? resolveDashboardLevels(readyData) : [];
  const activeLevelOverview =
    resolvedLevels.length > 0
      ? (resolvedLevels.find((item) => item.level.id === selectedLevelId) ??
        resolvedLevels.find(
          (item) => item.level.id === readyData?.currentLevel?.id,
        ) ??
        resolvedLevels[0]!)
      : null;

  const isMultiLevel = resolvedLevels.length > 1;
  const isActiveLevelLocked = activeLevelOverview?.isLocked === true;
  const activeLevel =
    activeLevelOverview?.level ?? readyData?.currentLevel ?? null;
  const currentUnit =
    activeLevelOverview?.recommendedUnit ?? readyData?.currentUnit ?? null;
  const recommendedLesson =
    activeLevelOverview?.recommendedLesson ??
    readyData?.recommendedLesson ??
    null;
  const visibleUnits = activeLevelOverview
    ? activeLevelOverview.units
    : (readyData?.units ?? []);
  const activeCompletedLessonsCount = activeLevelOverview
    ? activeLevelOverview.completedLessonsCount
    : (readyData?.completedLessonsCount ?? 0);
  const activePublishedLessonsCount = activeLevelOverview
    ? activeLevelOverview.publishedLessonsCount
    : (readyData?.publishedLessonsCount ?? 0);
  const recentAssessments = readyData?.recentAssessments ?? [];

  const eyebrowText = activeLevel
    ? `${es.learnerHome.eyebrowLevelPrefix} ${activeLevel.id}`
    : es.learnerHome.eyebrow;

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
        className="ea-hero-surface space-y-6 p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <p className="inline-flex max-w-full items-center gap-2 rounded-pill border border-border-navy bg-surface-navy-pill px-3 py-1 ea-caption font-semibold text-ink-on-dark-muted break-words">
              <UserIcon className="h-4 w-4 text-ink-on-dark" />
              <span className="min-w-0 break-words">{eyebrowText}</span>
            </p>
            <h1
              id="learner-home-heading"
              className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-on-dark break-words"
            >
              {`${es.learnerHome.greetingPrefix} ${displayIdentifier}`}
            </h1>
            <p className="ea-caption text-ink-on-dark-muted break-all">
              {user.email}
            </p>
          </div>

          <StatusBadge
            label={es.learnerHome.accountVerifiedBadge}
            variant="success"
          />
        </div>

        {isMultiLevel && activeLevel ? (
          <LevelSelectorBar
            levels={resolvedLevels}
            selectedLevelId={activeLevel.id}
            onSelectLevel={setSelectedLevelId}
          />
        ) : null}

        {isActiveLevelLocked && activeLevel ? (
          <div
            aria-labelledby="level-locked-heading"
            className="space-y-4 rounded-card border border-border-navy bg-surface-navy-elevated p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <LockIcon className="h-5 w-5 text-ink-on-dark-muted" />
                <h2
                  id="level-locked-heading"
                  className="ea-heading font-bold text-ink-on-dark break-words"
                >
                  {es.catalog.dashboard.levelLockedCard.title}
                </h2>
              </div>
              <StatusBadge
                label={es.catalog.dashboard.levelLockedCard.badge}
                variant="neutral"
              />
            </div>

            <div className="min-w-0 space-y-2">
              <p className="ea-subheading font-bold text-ink-on-dark break-words">
                {activeLevel.titleEs}
              </p>
              {activeLevelOverview?.canTakePlacementExam &&
              activeLevelOverview.unlockAssessmentUnitId ? (
                <p className="ea-reading-width text-ink-on-dark-muted break-words">
                  {`${es.catalog.dashboard.levelLockedCard.descriptionTwoPathsPrefix} ${activeLevel.id} ${es.catalog.dashboard.levelLockedCard.descriptionTwoPathsMiddle} ${activeLevelOverview.unlockPrerequisiteLevelId ?? 'A1'} ${es.catalog.dashboard.levelLockedCard.descriptionTwoPathsSuffix}`}
                </p>
              ) : (
                <p className="ea-reading-width text-ink-on-dark-muted break-words">
                  {`${es.catalog.dashboard.levelLockedCard.descriptionPrerequisiteLockedPrefix} ${activeLevel.id} ${es.catalog.dashboard.levelLockedCard.descriptionPrerequisiteLockedMiddle} ${activeLevelOverview?.unlockPrerequisiteLevelId ?? 'A1'}${es.catalog.dashboard.levelLockedCard.descriptionPrerequisiteLockedSuffix}`}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {activeLevelOverview?.canTakePlacementExam &&
              activeLevelOverview.unlockAssessmentUnitId ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        buildUnitPlacementAssessmentPath(
                          activeLevelOverview.unlockAssessmentUnitId!,
                        ),
                      )
                    }
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-on-dark px-5 py-2.5 font-semibold text-ink-on-dark-action transition-colors hover:bg-action-on-dark-hover"
                  >
                    <span>
                      {`${es.catalog.dashboard.levelLockedCard.takePlacementButtonPrefix} ${activeLevel.id}`}
                    </span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                  {activeLevelOverview.unlockPrerequisiteLevelId ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedLevelId(
                          activeLevelOverview.unlockPrerequisiteLevelId!,
                        )
                      }
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-navy bg-surface-navy-pill px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-surface-navy"
                    >
                      {`${es.catalog.dashboard.levelLockedCard.goToPrerequisiteLevelPrefix} ${activeLevelOverview.unlockPrerequisiteLevelId}`}
                    </button>
                  ) : null}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedLevelId(
                      activeLevelOverview?.unlockPrerequisiteLevelId ??
                        resolvedLevels[0]?.level.id ??
                        'A1',
                    )
                  }
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-on-dark px-5 py-2.5 font-semibold text-ink-on-dark-action transition-colors hover:bg-action-on-dark-hover"
                >
                  <span>
                    {`${es.catalog.dashboard.levelLockedCard.goToPrerequisiteLevelPrefix} ${activeLevelOverview?.unlockPrerequisiteLevelId ?? resolvedLevels[0]?.level.id ?? 'A1'}`}
                  </span>
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : recommendedLesson && currentUnit ? (
          <div
            aria-labelledby="continue-learning-heading"
            className="space-y-4 rounded-card border border-border-navy bg-surface-navy-elevated p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <BookOpenIcon className="h-5 w-5 text-ink-on-dark-muted" />
                <h2
                  id="continue-learning-heading"
                  className="ea-heading font-bold text-ink-on-dark break-words"
                >
                  {es.catalog.dashboard.continueSectionTitle}
                </h2>
              </div>
              <StatusBadge
                label={es.catalog.lessonStatuses[recommendedLesson.status]}
                variant={getLessonStatusVariant(recommendedLesson.status)}
              />
            </div>

            <div className="min-w-0 space-y-1.5">
              <p className="ea-caption font-semibold text-ink-on-dark-muted break-words">
                {recommendedLesson.id}
              </p>
              <p className="ea-heading font-bold text-ink-on-dark break-words">
                {recommendedLesson.titleEs}
              </p>
              <p
                lang="en"
                className="ea-english-example text-ink-on-dark-muted break-words"
              >
                {recommendedLesson.titleEn}
              </p>
              <p className="ea-reading-width text-ink-on-dark-muted break-words">
                {recommendedLesson.summaryEs}
              </p>
              <p className="inline-flex flex-wrap items-center gap-1.5 pt-1 ea-caption text-ink-on-dark-muted break-words">
                <ClockIcon className="h-4 w-4" />
                <span>
                  {`${recommendedLesson.estimatedMinutes} ${es.catalog.minutesSuffix} · ${es.catalog.versionPrefix} ${recommendedLesson.versionNumber}`}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(buildLessonPath(recommendedLesson.id))}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-on-dark px-5 py-2.5 font-semibold text-ink-on-dark-action transition-colors hover:bg-action-on-dark-hover"
              >
                <span>
                  {recommendedLesson.status === 'completed'
                    ? es.catalog.dashboard.reviewLessonActionLabel
                    : es.catalog.dashboard.continueActionLabel}
                </span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(buildUnitPath(currentUnit.id))}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-navy bg-surface-navy-pill px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-surface-navy"
              >
                {`${es.catalog.dashboard.viewUnitActionLabel} ${currentUnit.id}`}
              </button>
            </div>
          </div>
        ) : null}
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

      {readyData ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <section
              aria-labelledby="current-level-heading"
              className="min-w-0 space-y-3 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
                  <GraduationCapIcon className="h-5 w-5" />
                </span>
                <h2
                  id="current-level-heading"
                  className="ea-caption font-semibold text-ink-muted break-words"
                >
                  {es.catalog.dashboard.currentLevelLabel}
                </h2>
              </div>
              {activeLevel ? (
                <p className="ea-subheading font-bold text-ink-primary break-words">
                  {activeLevel.titleEs}
                </p>
              ) : null}
              {currentUnit ? (
                <p className="ea-caption text-ink-secondary break-words">
                  {`${es.catalog.dashboard.currentUnitLabel}: ${currentUnit.id} — ${currentUnit.titleEs}`}
                </p>
              ) : null}
              <p className="ea-caption text-ink-muted break-words">
                {es.catalog.varietyNote}
              </p>
            </section>

            <section
              aria-labelledby="reviews-due-heading"
              className="flex min-w-0 flex-col justify-between gap-3 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
                    <RefreshIcon className="h-5 w-5" />
                  </span>
                  <h2
                    id="reviews-due-heading"
                    className="ea-caption font-semibold text-ink-muted break-words"
                  >
                    {es.catalog.dashboard.reviewsLabel}
                  </h2>
                </div>
                <p className="ea-display-title font-bold text-ink-primary">
                  {readyData.dueReviewCount}
                </p>
                <p className="ea-caption text-ink-secondary break-words">
                  {readyData.dueReviewCount === 0
                    ? es.catalog.dashboard.reviewsEmptyNote
                    : readyData.dueReviewCount === 1
                      ? es.catalog.dashboard.reviewsDueNoteSingular
                      : `${es.catalog.dashboard.reviewsDueNotePluralPrefix} ${readyData.dueReviewCount} ${es.catalog.dashboard.reviewsDueNotePluralSuffix}`}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate(REVIEW_ROUTE)}
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  <span>{es.catalog.dashboard.openReviewCenterLabel}</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </section>

            <section
              aria-labelledby="content-progress-heading"
              className="min-w-0 space-y-3 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-success text-ink-success">
                  <CheckCircleIcon className="h-5 w-5" />
                </span>
                <h2
                  id="content-progress-heading"
                  className="ea-caption font-semibold text-ink-muted break-words"
                >
                  {es.catalog.dashboard.progressLabel}
                </h2>
              </div>

              <p className="font-bold text-ink-primary break-words">
                {`${es.catalog.dashboard.completedLessonsPrefix} ${activeCompletedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${activePublishedLessonsCount} ${
                  activePublishedLessonsCount === 1
                    ? es.catalog.dashboard.lessonSingular
                    : es.catalog.dashboard.lessonPlural
                }`}
              </p>

              <ProgressBar
                id="dashboard-content-progress"
                label={es.catalog.dashboard.progressBarLabel}
                valueText={`${activeCompletedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${activePublishedLessonsCount} ${
                  activePublishedLessonsCount === 1
                    ? es.catalog.dashboard.lessonSingular
                    : es.catalog.dashboard.lessonPlural
                }`}
                value={activeCompletedLessonsCount}
                max={activePublishedLessonsCount}
                variant={
                  activePublishedLessonsCount > 0 &&
                  activeCompletedLessonsCount >= activePublishedLessonsCount
                    ? 'success'
                    : 'primary'
                }
              />

              {isMultiLevel ? (
                <p className="ea-caption text-ink-secondary break-words">
                  {`${es.catalog.dashboard.globalProgressPrefix} ${readyData.completedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${readyData.publishedLessonsCount} ${
                    readyData.publishedLessonsCount === 1
                      ? es.catalog.dashboard.lessonSingular
                      : es.catalog.dashboard.lessonPlural
                  }`}
                </p>
              ) : null}

              <p className="ea-caption text-ink-muted break-words">
                {es.catalog.dashboard.honestProgressNote}
              </p>
            </section>
          </div>

          <section
            aria-labelledby="published-units-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="published-units-heading"
                className="ea-heading font-bold text-ink-primary break-words"
              >
                {es.catalog.dashboard.unitsListTitle}
              </h2>
              {activeLevel ? (
                <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-english px-3 py-0.5 ea-caption font-semibold text-ink-action">
                  {activeLevel.titleEs}
                </span>
              ) : null}
            </div>

            <ul className="space-y-3">
              {visibleUnits.map((unit) => {
                const isUnitLocked =
                  !isActiveLevelLocked && unit.isLocked === true;
                return (
                  <li
                    key={unit.id}
                    className="ea-card-interactive flex flex-wrap items-center justify-between gap-4 rounded-card border border-border-subtle bg-surface-page p-5"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-english px-3 py-0.5 ea-caption font-semibold text-ink-action">
                          {`${unit.levelId} · ${unit.id}`}
                        </span>
                        {isUnitLocked ? (
                          <span className="inline-flex items-center gap-1.5 text-ink-muted">
                            <LockIcon className="h-4 w-4" />
                            <StatusBadge
                              label={es.catalog.dashboard.unitLockedBadge}
                              variant="neutral"
                            />
                          </span>
                        ) : null}
                      </div>
                      <p className="ea-subheading font-bold text-ink-primary break-words">
                        {unit.titleEs}
                      </p>
                      <p
                        lang="en"
                        className="ea-english-example text-ink-secondary break-words"
                      >
                        {unit.titleEn}
                      </p>
                      <p className="ea-caption text-ink-secondary break-words">
                        {unit.summaryEs}
                      </p>
                      {isUnitLocked ? (
                        <p className="inline-flex flex-wrap items-center gap-1.5 ea-caption font-medium text-ink-muted break-words">
                          <LockIcon className="h-3.5 w-3.5" />
                          <span>
                            {unit.unlockPrerequisiteUnitId
                              ? `${es.catalog.dashboard.unitLockedHintPrefix} ${unit.unlockPrerequisiteUnitId} ${es.catalog.dashboard.unitLockedHintSuffix}`
                              : es.catalog.dashboard.unitLockedHintFallback}
                          </span>
                        </p>
                      ) : null}
                      <ProgressBar
                        id={`dashboard-unit-progress-${unit.id}`}
                        label={es.catalog.dashboard.unitProgressBarLabel}
                        valueText={`${unit.completedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${unit.publishedLessonsCount} ${
                          unit.publishedLessonsCount === 1
                            ? es.catalog.dashboard.lessonSingular
                            : es.catalog.dashboard.lessonPlural
                        }`}
                        value={unit.completedLessonsCount}
                        max={unit.publishedLessonsCount}
                        variant={
                          unit.publishedLessonsCount > 0 &&
                          unit.completedLessonsCount >=
                            unit.publishedLessonsCount
                            ? 'success'
                            : 'primary'
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(buildUnitPath(unit.id))}
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                    >
                      <span>{es.catalog.dashboard.openUnitLabel}</span>
                      <ArrowRightIcon className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <RecentAssessmentsCard
            assessments={recentAssessments}
            onNavigate={onNavigate}
          />
        </div>
      ) : null}
    </div>
  );
}
