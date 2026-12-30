import { useCallback, useEffect, useState } from 'react';
import {
  buildLessonPath,
  buildUnitAssessmentPath,
  buildUnitPath,
  buildUnitPlacementAssessmentPath,
  PRIVATE_HOME_ROUTE,
} from '../../domain/authRoutes';
import type {
  CatalogErrorCode,
  CatalogLessonStatus,
  CatalogUnitDetail,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { CatalogService } from '../../services/catalogService';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  CompassIcon,
  GraduationCapIcon,
  LockIcon,
} from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { ProgressBar } from '../components/ProgressBar';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';

export interface UnitDetailViewProps {
  readonly unitId: string;
  readonly userId?: string;
  readonly catalogService: CatalogService;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (to: string) => void;
}

type UnitLoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'not_found' }
  | { readonly status: 'error'; readonly code: CatalogErrorCode }
  | { readonly status: 'ready'; readonly data: CatalogUnitDetail };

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

export function UnitDetailView({
  unitId,
  userId,
  catalogService,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: UnitDetailViewProps) {
  const [loadState, setLoadState] = useState<UnitLoadState>({
    status: 'loading',
  });
  const [showVocabulary, setShowVocabulary] = useState(false);

  const applyResult = useCallback(
    (result: Awaited<ReturnType<CatalogService['getUnitDetail']>>) => {
      if (!result.ok) {
        if (result.error.code === 'NOT_FOUND') {
          setLoadState({ status: 'not_found' });
          return;
        }
        setLoadState({ status: 'error', code: result.error.code });
        return;
      }
      setLoadState({ status: 'ready', data: result.data });
    },
    [],
  );

  const handleRetry = useCallback(async () => {
    setLoadState({ status: 'loading' });
    const result = await catalogService.getUnitDetail(unitId, userId);
    applyResult(result);
  }, [applyResult, catalogService, unitId, userId]);

  useEffect(() => {
    let active = true;
    void catalogService.getUnitDetail(unitId, userId).then((result) => {
      if (active) {
        applyResult(result);
      }
    });
    return () => {
      active = false;
    };
  }, [applyResult, catalogService, unitId, userId]);

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>{es.catalog.unitDetail.backToDashboard}</span>
        </button>
      </div>

      {loadState.status === 'loading' ? (
        <LoadingState
          title={`${es.catalog.loadingUnitTitle} ${unitId}`}
          description={es.catalog.loadingUnitDescription}
        />
      ) : null}

      {loadState.status === 'not_found' ? (
        <EmptyState
          title={es.catalog.notFoundTitle}
          description={es.catalog.notFoundDescription}
          actionLabel={es.catalog.backToDashboardLabel}
          onAction={() => onNavigate(PRIVATE_HOME_ROUTE)}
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

      {loadState.status === 'ready' ? (
        <div className="space-y-6">
          <section
            aria-labelledby="unit-detail-heading"
            className="space-y-5 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
          >
            <div className="space-y-2.5">
              <span className="inline-flex max-w-full items-center rounded-pill border border-border-subtle bg-surface-english px-3 py-1 ea-caption font-semibold text-ink-action break-words">
                {`${loadState.data.level.titleEs} · ${loadState.data.id}`}
              </span>
              <h1
                id="unit-detail-heading"
                className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
              >
                {loadState.data.titleEs}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <p
                  lang="en"
                  className="min-w-0 ea-english-example font-medium text-ink-secondary break-words"
                >
                  {loadState.data.titleEn}
                </p>
                <SpeakButton
                  text={loadState.data.titleEn}
                  accent="en-US"
                  label={es.audio.speakPromptLabel}
                  ariaLabel={`${es.audio.speakTitleAriaPrefix} ${loadState.data.titleEn}`}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${loadState.data.titleEn}`}
                  speechAudioService={speechAudioService}
                />
              </div>
              <p className="ea-reading-width text-ink-secondary break-words">
                {loadState.data.summaryEs}
              </p>
            </div>

            <div className="border-t border-border-subtle pt-4">
              <ProgressBar
                id="unit-content-progress"
                label={es.catalog.unitDetail.progressBarLabel}
                valueText={`${loadState.data.completedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${loadState.data.publishedLessonsCount} ${
                  loadState.data.publishedLessonsCount === 1
                    ? es.catalog.unitDetail.completedLessonSingular
                    : es.catalog.unitDetail.completedLessonPlural
                }`}
                value={loadState.data.completedLessonsCount}
                max={loadState.data.publishedLessonsCount}
                variant={
                  loadState.data.publishedLessonsCount > 0 &&
                  loadState.data.completedLessonsCount >=
                    loadState.data.publishedLessonsCount
                    ? 'success'
                    : 'primary'
                }
              />
            </div>
          </section>

          {loadState.data.isLevelLocked === true ? (
            <section
              aria-labelledby="unit-level-locked-banner-heading"
              className="space-y-4 rounded-card border border-border-warning bg-surface-warning p-6 shadow-card"
            >
              <div className="flex flex-wrap items-center gap-2 text-ink-primary">
                <LockIcon className="h-5 w-5" />
                <StatusBadge
                  label={es.catalog.unitDetail.levelLockedBanner.badge}
                  variant="warning"
                />
              </div>
              <div className="space-y-1.5">
                <h2
                  id="unit-level-locked-banner-heading"
                  className="ea-heading font-bold text-ink-primary break-words"
                >
                  {`${es.catalog.unitDetail.levelLockedBanner.titlePrefix} ${loadState.data.levelId} ${es.catalog.unitDetail.levelLockedBanner.titleSuffix}`}
                </h2>
                <p className="ea-reading-width text-ink-secondary break-words">
                  {loadState.data.canTakePlacementExam &&
                  loadState.data.unlockAssessmentUnitId
                    ? `${es.catalog.unitDetail.levelLockedBanner.descriptionCanPlacementPrefix} ${loadState.data.unlockPrerequisiteLevelId ?? 'A1'} ${es.catalog.unitDetail.levelLockedBanner.descriptionCanPlacementSuffix}`
                    : `${es.catalog.unitDetail.levelLockedBanner.descriptionMustUnlockPrevPrefix} ${loadState.data.levelId} ${es.catalog.unitDetail.levelLockedBanner.descriptionMustUnlockPrevSuffix}`}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {loadState.data.canTakePlacementExam &&
                loadState.data.unlockAssessmentUnitId ? (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        buildUnitPlacementAssessmentPath(
                          loadState.data.unlockAssessmentUnitId!,
                        ),
                      )
                    }
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                  >
                    <span>
                      {`${es.catalog.unitDetail.levelLockedBanner.takePlacementButtonPrefix} ${loadState.data.levelId}`}
                    </span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span>
                      {es.catalog.unitDetail.levelLockedBanner.backToDashboardButton}
                    </span>
                  </button>
                )}
              </div>
            </section>
          ) : loadState.data.isLocked === true ? (
            <section
              aria-labelledby="unit-locked-banner-heading"
              className="space-y-4 rounded-card border border-border-warning bg-surface-warning p-6 shadow-card"
            >
              <div className="flex flex-wrap items-center gap-2 text-ink-primary">
                <LockIcon className="h-5 w-5" />
                <StatusBadge
                  label={es.catalog.unitDetail.unitLockedBanner.badge}
                  variant="warning"
                />
              </div>
              <div className="space-y-1.5">
                <h2
                  id="unit-locked-banner-heading"
                  className="ea-heading font-bold text-ink-primary break-words"
                >
                  {`${es.catalog.unitDetail.unitLockedBanner.titlePrefix} ${loadState.data.id} ${es.catalog.unitDetail.unitLockedBanner.titleSuffix}`}
                </h2>
                <p className="ea-reading-width text-ink-secondary break-words">
                  {loadState.data.unlockPrerequisiteUnitId
                    ? `${es.catalog.unitDetail.unitLockedBanner.descriptionPrefix} ${loadState.data.unlockPrerequisiteUnitId} ${es.catalog.unitDetail.unitLockedBanner.descriptionSuffix}`
                    : es.catalog.unitDetail.unitLockedBanner.descriptionFallback}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {loadState.data.unlockPrerequisiteUnitId ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          buildUnitAssessmentPath(
                            loadState.data.unlockPrerequisiteUnitId!,
                          ),
                        )
                      }
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                    >
                      <span>
                        {`${es.catalog.unitDetail.unitLockedBanner.goToAssessmentPrefix} ${loadState.data.unlockPrerequisiteUnitId}`}
                      </span>
                      <ArrowRightIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          buildUnitPath(
                            loadState.data.unlockPrerequisiteUnitId!,
                          ),
                        )
                      }
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                    >
                      {`${es.catalog.unitDetail.unitLockedBanner.goToUnitPrefix} ${loadState.data.unlockPrerequisiteUnitId}`}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span>
                      {es.catalog.unitDetail.unitLockedBanner.backToDashboardButton}
                    </span>
                  </button>
                )}
              </div>
            </section>
          ) : null}

          <section
            aria-labelledby="unit-outcomes-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
                <CompassIcon className="h-5 w-5" />
              </span>
              <h2
                id="unit-outcomes-heading"
                className="ea-heading font-bold text-ink-primary break-words"
              >
                {es.catalog.unitDetail.outcomesTitle}
              </h2>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {loadState.data.learningOutcomes.map((outcome) => (
                <li
                  key={outcome.id}
                  className="flex min-w-0 items-start gap-3 rounded-control border border-border-subtle bg-surface-page p-4"
                >
                  <CheckCircleIcon className="mt-0.5 h-5 w-5 text-ink-action" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="font-medium text-ink-primary break-words">
                      {outcome.statement_es}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        lang="en"
                        className="min-w-0 flex-1 ea-caption text-ink-muted break-words"
                      >
                        {outcome.statement_en}
                      </p>
                      <SpeakButton
                        text={outcome.statement_en}
                        accent="en-US"
                        label={es.audio.speakPromptLabel}
                        ariaLabel={`${es.audio.speakOutcomeAriaPrefix} ${outcome.statement_en}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${outcome.statement_en}`}
                        speechAudioService={speechAudioService}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="unit-lessons-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <h2
              id="unit-lessons-heading"
              className="ea-heading font-bold text-ink-primary break-words"
            >
              {es.catalog.unitDetail.lessonsTitle}
            </h2>

            {loadState.data.lessons.length === 0 ? (
              <EmptyState
                title={es.catalog.unitDetail.emptyLessonsTitle}
                description={es.catalog.unitDetail.emptyLessonsDescription}
              />
            ) : (
              <ol className="space-y-3">
                {loadState.data.lessons.map((lesson, index) => {
                  const stepLabel = String(index + 1).padStart(2, '0');
                  return (
                    <li
                      key={lesson.id}
                      className="ea-card-interactive flex flex-wrap items-center justify-between gap-4 rounded-card border border-border-subtle bg-surface-page p-5"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <span
                          aria-hidden="true"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface-navy ea-caption font-bold text-ink-on-dark"
                        >
                          {stepLabel}
                        </span>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="ea-caption font-semibold text-ink-action">
                              {lesson.id}
                            </span>
                            {lesson.isLocked ? (
                              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                                <LockIcon className="h-4 w-4" />
                                <StatusBadge
                                  label={es.catalog.unitDetail.lockedBadge}
                                  variant="neutral"
                                />
                              </span>
                            ) : (
                              <StatusBadge
                                label={es.catalog.lessonStatuses[lesson.status]}
                                variant={getLessonStatusVariant(lesson.status)}
                              />
                            )}
                          </div>
                          <p className="ea-subheading font-bold text-ink-primary break-words">
                            {lesson.titleEs}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              lang="en"
                              className="min-w-0 ea-english-example text-ink-secondary break-words"
                            >
                              {lesson.titleEn}
                            </p>
                            <SpeakButton
                              text={lesson.titleEn}
                              accent="en-US"
                              label={es.audio.speakPromptLabel}
                              ariaLabel={`${es.audio.speakTitleAriaPrefix} ${lesson.titleEn}`}
                              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${lesson.titleEn}`}
                              speechAudioService={speechAudioService}
                            />
                          </div>
                          <p className="ea-caption text-ink-secondary break-words">
                            {lesson.summaryEs}
                          </p>
                          {lesson.isLocked ? (
                            <p className="inline-flex flex-wrap items-center gap-1.5 ea-caption font-medium text-ink-muted break-words">
                              <LockIcon className="h-3.5 w-3.5" />
                              <span>
                                {lesson.prerequisiteLessonIds.length > 0
                                  ? `${es.catalog.unitDetail.lockedPrerequisitePrefix} ${lesson.prerequisiteLessonIds.join(', ')} ${es.catalog.unitDetail.lockedPrerequisiteSuffix}`
                                  : loadState.data.isLevelLocked === true
                                    ? `${es.catalog.unitDetail.levelLockedLessonHintPrefix} ${loadState.data.levelId} ${es.catalog.unitDetail.levelLockedLessonHintSuffix}`
                                    : loadState.data.isLocked === true
                                      ? loadState.data.unlockPrerequisiteUnitId
                                        ? `${es.catalog.unitDetail.unitLockedLessonHintPrefix} ${loadState.data.unlockPrerequisiteUnitId} ${es.catalog.unitDetail.unitLockedLessonHintSuffix}`
                                        : es.catalog.unitDetail.unitLockedLessonFallbackHint
                                      : es.catalog.unitDetail.lockedPrerequisiteHint}
                              </span>
                            </p>
                          ) : null}
                          <p className="inline-flex flex-wrap items-center gap-1.5 ea-caption text-ink-muted break-words">
                            <ClockIcon className="h-4 w-4" />
                            <span>
                              {`${lesson.estimatedMinutes} ${es.catalog.minutesSuffix} · ${es.catalog.practicedExercisesPrefix} ${lesson.practicedExercisesCount}`}
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={lesson.isLocked}
                        onClick={() => onNavigate(buildLessonPath(lesson.id))}
                        className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-4 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {lesson.isLocked ? (
                          <LockIcon className="h-4 w-4" />
                        ) : null}
                        <span>
                          {lesson.isLocked
                            ? es.catalog.unitDetail.lockedBadge
                            : lesson.status === 'completed'
                              ? es.catalog.unitDetail.reviewLessonLabel
                              : es.catalog.unitDetail.openLessonLabel}
                        </span>
                        {!lesson.isLocked ? (
                          <ArrowRightIcon className="h-4 w-4" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section
            aria-labelledby="unit-assessment-card-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            {(() => {
              const isLevelLocked = loadState.data.isLevelLocked === true;
              const isUnitLocked = loadState.data.isLocked === true;
              const isAssessmentUnlocked =
                !isLevelLocked &&
                !isUnitLocked &&
                loadState.data.publishedLessonsCount > 0 &&
                loadState.data.completedLessonsCount >=
                  loadState.data.publishedLessonsCount;
              const assessCard = es.catalog.unitDetail.assessmentCard;

              return (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
                      <GraduationCapIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2
                          id="unit-assessment-card-heading"
                          className="ea-heading font-bold text-ink-primary break-words"
                        >
                          {assessCard.title}
                        </h2>
                        {isAssessmentUnlocked ? (
                          <StatusBadge
                            label={assessCard.unlockedBadge}
                            variant="success"
                          />
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-ink-muted">
                            <LockIcon className="h-4 w-4" />
                            <StatusBadge
                              label={assessCard.lockedBadge}
                              variant="neutral"
                            />
                          </span>
                        )}
                      </div>
                      <p className="ea-caption text-ink-secondary break-words">
                        {assessCard.description}
                      </p>
                      <p className="ea-caption font-medium text-ink-muted break-words">
                        {isAssessmentUnlocked
                          ? assessCard.unlockedNote
                          : isLevelLocked
                            ? `${assessCard.levelLockedNotePrefix} ${loadState.data.levelId} ${assessCard.levelLockedNoteSuffix}`
                            : isUnitLocked
                              ? loadState.data.unlockPrerequisiteUnitId
                                ? `${assessCard.unitLockedNotePrefix} ${loadState.data.unlockPrerequisiteUnitId} ${assessCard.unitLockedNoteSuffix}`
                                : assessCard.unitLockedNoteFallback
                              : `${assessCard.lockedProgressPrefix} ${loadState.data.completedLessonsCount} ${es.catalog.dashboard.completedLessonsOf} ${loadState.data.publishedLessonsCount}.`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!isAssessmentUnlocked}
                    onClick={() =>
                      onNavigate(buildUnitAssessmentPath(loadState.data.id))
                    }
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-4 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {!isAssessmentUnlocked ? (
                      <LockIcon className="h-4 w-4" />
                    ) : null}
                    <span>
                      {isAssessmentUnlocked
                        ? assessCard.openButtonLabel
                        : assessCard.lockedButtonLabel}
                    </span>
                    {isAssessmentUnlocked ? (
                      <ArrowRightIcon className="h-4 w-4" />
                    ) : null}
                  </button>
                </div>
              );
            })()}
          </section>

          <section
            aria-labelledby="unit-vocabulary-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
                  <BookOpenIcon className="h-5 w-5" />
                </span>
                <h2
                  id="unit-vocabulary-heading"
                  className="ea-heading font-bold text-ink-primary break-words"
                >
                  {es.catalog.unitDetail.vocabularyTitle}
                </h2>
              </div>
              <button
                type="button"
                aria-expanded={showVocabulary}
                onClick={() => setShowVocabulary((prev) => !prev)}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {showVocabulary
                  ? es.catalog.unitDetail.vocabularyToggleHide
                  : es.catalog.unitDetail.vocabularyToggleShow}
              </button>
            </div>

            {showVocabulary ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {loadState.data.vocabularyBank.map((item) => (
                  <li
                    key={item.vocab_id}
                    className="flex min-w-0 flex-col justify-between gap-3 rounded-card border border-border-subtle bg-surface-page p-4"
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <p className="min-w-0 break-words">
                            <span className="ea-caption font-semibold text-ink-action">
                              {`${es.catalog.unitDetail.vocabularyUsLabel} `}
                            </span>
                            <span
                              lang="en"
                              className="ea-english-example font-semibold text-ink-primary"
                            >
                              {item.us_form}
                            </span>
                          </p>
                          <SpeakButton
                            text={item.us_form}
                            accent="en-US"
                            label={es.audio.speakUsLabel}
                            ariaLabel={`${es.audio.speakUsAriaPrefix} ${item.us_form}`}
                            stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.us_form}`}
                            speechAudioService={speechAudioService}
                          />
                        </div>
                        {item.uk_form ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex max-w-full items-center gap-1 rounded-pill border border-border-subtle bg-surface-card px-2.5 py-0.5 ea-caption font-medium text-ink-secondary break-words">
                              <span>
                                {es.catalog.unitDetail.vocabularyUkLabel}
                              </span>
                              <span lang="en">{item.uk_form}</span>
                            </span>
                            <SpeakButton
                              text={item.uk_form}
                              accent="en-GB"
                              label={es.audio.speakUkLabel}
                              ariaLabel={`${es.audio.speakUkAriaPrefix} ${item.uk_form}`}
                              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.uk_form}`}
                              speechAudioService={speechAudioService}
                            />
                          </div>
                        ) : null}
                      </div>

                      <p className="font-medium text-ink-secondary break-words">
                        {item.meaning_es}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-2 rounded-control border border-border-subtle bg-surface-english px-3.5 py-2.5">
                      <p className="min-w-0 flex-1 ea-caption text-ink-secondary break-words">
                        <span className="font-semibold text-ink-primary">
                          {`${es.catalog.unitDetail.vocabularyExampleLabel} `}
                        </span>
                        <span
                          lang="en"
                          className="ea-english-example text-ink-primary"
                        >
                          {item.example_en}
                        </span>
                      </p>
                      <SpeakButton
                        text={item.example_en}
                        accent="en-US"
                        label={es.audio.speakExampleLabel}
                        ariaLabel={`${es.audio.speakExampleAriaPrefix} ${item.example_en}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.example_en}`}
                        speechAudioService={speechAudioService}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}
