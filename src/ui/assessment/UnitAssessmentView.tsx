import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  buildUnitPath,
  PRIVATE_HOME_ROUTE,
} from '../../domain/authRoutes';
import type { SpeechSegment } from '../../domain/speechAudio';
import {
  mapSubmitResponseToAttemptSummary,
  validateAssessmentResponsesComplete,
  type AssessmentAttemptSummary,
  type AssessmentDraftResponse,
  type UnitAssessmentErrorCode,
  type UnitAssessmentMode,
  type UnitAssessmentWorkspace,
} from '../../domain/unitAssessment';
import { es } from '../../i18n/es';
import {
  contentReportService as defaultContentReportService,
  type ContentReportService,
} from '../../services/contentReportService';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import type { UnitAssessmentService } from '../../services/unitAssessmentService';
import { ContentReportPanel } from '../components/ContentReportPanel';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import {
  ArrowLeftIcon,
  BookOpenIcon,
  ClockIcon,
  GraduationCapIcon,
  LockIcon,
  VolumeIcon,
} from '../components/Icons';
import { LessonAudioPlayer } from '../components/LessonAudioPlayer';
import { LoadingState } from '../components/LoadingState';
import { ProgressBar } from '../components/ProgressBar';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';
import { AssessmentItemField } from './AssessmentItemField';
import { AssessmentResultsPanel } from './AssessmentResultsPanel';
import { GuidedProductiveTaskCard } from './GuidedProductiveTaskCard';

export interface UnitAssessmentViewProps {
  readonly unitId: string;
  readonly userId: string;
  readonly mode?: UnitAssessmentMode;
  readonly unitAssessmentService: UnitAssessmentService;
  readonly contentReportService?: ContentReportService;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (to: string) => void;
}

function splitReadingParagraphs(passage: string): readonly string[] {
  return passage
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

type AssessmentViewState =
  | { readonly status: 'loading' }
  | { readonly status: 'not_found' }
  | { readonly status: 'error'; readonly code: UnitAssessmentErrorCode }
  | {
      readonly status: 'locked';
      readonly workspace: UnitAssessmentWorkspace;
    }
  | {
      readonly status: 'taking';
      readonly workspace: UnitAssessmentWorkspace;
    }
  | {
      readonly status: 'results';
      readonly workspace: UnitAssessmentWorkspace;
      readonly activeAttempt: AssessmentAttemptSummary;
    };

function selectBestAttempt(
  attempts: readonly AssessmentAttemptSummary[],
): AssessmentAttemptSummary | null {
  if (attempts.length === 0) {
    return null;
  }
  let best = attempts[0]!;
  for (let i = 1; i < attempts.length; i += 1) {
    const candidate = attempts[i]!;
    if (
      candidate.scorePercent > best.scorePercent ||
      (candidate.scorePercent === best.scorePercent &&
        candidate.earnedPoints > best.earnedPoints) ||
      (candidate.scorePercent === best.scorePercent &&
        candidate.earnedPoints === best.earnedPoints &&
        candidate.attemptNumber > best.attemptNumber)
    ) {
      best = candidate;
    }
  }
  return best;
}

export function UnitAssessmentView({
  unitId,
  userId,
  mode = 'standard',
  unitAssessmentService,
  contentReportService = defaultContentReportService,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: UnitAssessmentViewProps) {
  const copy = es.unitAssessment;
  const isPlacementMode = mode === 'placement';
  const [viewState, setViewState] = useState<AssessmentViewState>({
    status: 'loading',
  });
  const [draftResponses, setDraftResponses] = useState<
    Readonly<Record<string, AssessmentDraftResponse>>
  >({});
  const [missingItemIds, setMissingItemIds] = useState<readonly string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorCode, setSubmitErrorCode] =
    useState<UnitAssessmentErrorCode | null>(null);
  const [activeReadingSegmentId, setActiveReadingSegmentId] = useState<
    string | null
  >(null);

  const handleActiveReadingSegmentChange = useCallback(
    (segmentId: string | null) => {
      setActiveReadingSegmentId(segmentId);
    },
    [],
  );

  const applyWorkspaceResult = useCallback(
    (
      result: Awaited<
        ReturnType<UnitAssessmentService['getUnitAssessmentForUnit']>
      >,
    ) => {
      if (!result.ok) {
        if (result.error.code === 'NOT_FOUND') {
          setViewState({ status: 'not_found' });
          return;
        }
        setViewState({ status: 'error', code: result.error.code });
        return;
      }

      const workspace = result.data;
      if (!workspace.isUnlocked) {
        setViewState({ status: 'locked', workspace });
        return;
      }

      setViewState({ status: 'taking', workspace });
    },
    [],
  );

  const loadWorkspace = useCallback(async () => {
    setViewState({ status: 'loading' });
    setSubmitErrorCode(null);
    setMissingItemIds([]);
    const result = await unitAssessmentService.getUnitAssessmentForUnit(
      unitId,
      userId,
      mode,
    );
    applyWorkspaceResult(result);
  }, [applyWorkspaceResult, mode, unitAssessmentService, unitId, userId]);

  useEffect(() => {
    let active = true;
    void unitAssessmentService
      .getUnitAssessmentForUnit(unitId, userId, mode)
      .then((result) => {
        if (active) {
          applyWorkspaceResult(result);
        }
      });
    return () => {
      active = false;
    };
  }, [applyWorkspaceResult, mode, unitAssessmentService, unitId, userId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (viewState.status !== 'taking' || isSubmitting) {
      return;
    }

    const { workspace } = viewState;
    const validation = validateAssessmentResponsesComplete(
      workspace.assessment.items,
      draftResponses,
    );

    if (!validation.valid) {
      setMissingItemIds(validation.missingItemIds);
      setSubmitErrorCode(null);
      return;
    }

    setMissingItemIds([]);
    setSubmitErrorCode(null);
    setIsSubmitting(true);

    const result = await unitAssessmentService.submitUnitAssessment(
      isPlacementMode
        ? {
            assessmentVersionId: workspace.assessment.versionId,
            responses: validation.payload,
            mode: 'placement',
          }
        : {
            assessmentVersionId: workspace.assessment.versionId,
            responses: validation.payload,
          },
    );

    setIsSubmitting(false);

    if (!result.ok) {
      if (result.error.code === 'ASSESSMENT_LOCKED') {
        setViewState({
          status: 'locked',
          workspace: { ...workspace, isUnlocked: false },
        });
        return;
      }
      if (
        result.error.code === 'LEVEL_LOCKED' ||
        result.error.code === 'PLACEMENT_NOT_AVAILABLE'
      ) {
        setViewState({
          status: 'locked',
          workspace: {
            ...workspace,
            isUnlocked: false,
            placementLockReason: result.error.code,
          },
        });
        return;
      }
      setSubmitErrorCode(result.error.code);
      return;
    }

    const newAttempt = mapSubmitResponseToAttemptSummary(result.data);
    const updatedHistory = [newAttempt, ...workspace.attemptsHistory];
    const updatedWorkspace: UnitAssessmentWorkspace = {
      ...workspace,
      isUnlocked: true,
      latestAttempt: newAttempt,
      bestAttempt: selectBestAttempt(updatedHistory),
      attemptsHistory: updatedHistory,
    };

    setViewState({
      status: 'results',
      workspace: updatedWorkspace,
      activeAttempt: newAttempt,
    });
  };

  const handleRetake = () => {
    if (viewState.status !== 'results') {
      return;
    }
    setDraftResponses({});
    setMissingItemIds([]);
    setSubmitErrorCode(null);
    setViewState({ status: 'taking', workspace: viewState.workspace });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate(buildUnitPath(unitId))}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>{`${copy.backToUnitPrefix} ${unitId}`}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-subtle bg-surface-card px-4 py-2 ea-caption font-semibold text-ink-secondary transition-colors hover:bg-surface-subtle"
        >
          {copy.backToDashboard}
        </button>
      </div>

      {viewState.status === 'loading' ? (
        <LoadingState
          title={`${copy.loadingTitle} ${unitId}`}
          description={copy.loadingDescription}
        />
      ) : null}

      {viewState.status === 'not_found' ? (
        <EmptyState
          title={copy.notFoundTitle}
          description={copy.notFoundDescription}
          actionLabel={`${copy.backToUnitPrefix} ${unitId}`}
          onAction={() => onNavigate(buildUnitPath(unitId))}
        />
      ) : null}

      {viewState.status === 'error' ? (
        <ErrorState
          title={copy.errorTitle}
          description={copy.errors[viewState.code]}
          retryLabel={copy.errorRetryLabel}
          onRetry={() => {
            void loadWorkspace();
          }}
        />
      ) : null}

      {viewState.status === 'locked' ? (
        isPlacementMode ? (
          <section
            aria-labelledby="assessment-locked-heading"
            className="space-y-5 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
          >
            {(() => {
              const isLevelLocked =
                viewState.workspace.placementLockReason === 'LEVEL_LOCKED';
              const targetLevel = viewState.workspace.placementTargetLevelId;
              const prereqLevel =
                viewState.workspace.placementPrerequisiteLevelId;

              return (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-ink-muted">
                    <LockIcon className="h-5 w-5" />
                    <StatusBadge
                      label={
                        isLevelLocked
                          ? copy.placement.lockedLevelBadge
                          : copy.placement.lockedNotAvailableBadge
                      }
                      variant="neutral"
                    />
                  </div>
                  <div className="space-y-2">
                    <h1
                      id="assessment-locked-heading"
                      className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
                    >
                      {isLevelLocked
                        ? copy.placement.lockedLevelTitle
                        : copy.placement.lockedNotAvailableTitle}
                    </h1>
                    <p className="ea-reading-width text-ink-secondary break-words">
                      {isLevelLocked
                        ? targetLevel && prereqLevel
                          ? `${copy.placement.lockedLevelDescriptionPrefix} ${targetLevel} ${copy.placement.lockedLevelDescriptionMiddle} ${prereqLevel}${copy.placement.lockedLevelDescriptionSuffix}`
                          : copy.placement.lockedLevelDescriptionFallback
                        : copy.placement.lockedNotAvailableDescription}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                    >
                      <ArrowLeftIcon className="h-4 w-4" />
                      <span>{copy.placement.backToDashboardAction}</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </section>
        ) : (
          <section
            aria-labelledby="assessment-locked-heading"
            className="space-y-5 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-2 text-ink-muted">
              <LockIcon className="h-5 w-5" />
              <StatusBadge label={copy.lockedBadge} variant="neutral" />
            </div>
            <div className="space-y-2">
              <h1
                id="assessment-locked-heading"
                className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
              >
                {copy.lockedTitle}
              </h1>
              <p className="ea-reading-width text-ink-secondary break-words">
                {copy.lockedDescription}
              </p>
            </div>
            <ProgressBar
              id="assessment-locked-progress"
              label={copy.lockedProgressPrefix}
              valueText={`${viewState.workspace.completedLessonsCount} ${copy.lockedProgressOf} ${viewState.workspace.publishedLessonsCount}`}
              value={viewState.workspace.completedLessonsCount}
              max={viewState.workspace.publishedLessonsCount}
            />
            <div>
              <button
                type="button"
                onClick={() => onNavigate(buildUnitPath(unitId))}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>{copy.lockedActionLabel}</span>
              </button>
            </div>
          </section>
        )
      ) : null}

      {viewState.status === 'taking' || viewState.status === 'results' ? (
        <div className="space-y-6">
          <section
            aria-labelledby="unit-assessment-heading"
            className="space-y-4 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex max-w-full items-center gap-2 rounded-pill border border-border-subtle bg-surface-english px-3 py-1 ea-caption font-semibold text-ink-action break-words">
                <GraduationCapIcon className="h-4 w-4" />
                <span>
                  {isPlacementMode
                    ? viewState.workspace.placementTargetLevelId
                      ? `${copy.placement.headerEyebrowPrefix} ${viewState.workspace.placementTargetLevelId}`
                      : copy.placement.headerEyebrowFallback
                    : copy.headerEyebrow}
                </span>
              </span>
              {viewState.status === 'taking' &&
              viewState.workspace.latestAttempt !== null ? (
                <button
                  type="button"
                  onClick={() =>
                    setViewState({
                      status: 'results',
                      workspace: viewState.workspace,
                      activeAttempt: viewState.workspace.latestAttempt!,
                    })
                  }
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {copy.viewLatestResultsButton}
                </button>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <h1
                id="unit-assessment-heading"
                className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
              >
                {viewState.workspace.assessment.titleEs}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <p
                  lang="en"
                  className="min-w-0 ea-english-example font-medium text-ink-secondary break-words"
                >
                  {viewState.workspace.assessment.titleEn}
                </p>
                <SpeakButton
                  text={viewState.workspace.assessment.titleEn}
                  accent="en-US"
                  label={es.audio.speakPromptLabel}
                  ariaLabel={`${es.audio.speakTitleAriaPrefix} ${viewState.workspace.assessment.titleEn}`}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${viewState.workspace.assessment.titleEn}`}
                  speechAudioService={speechAudioService}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 ea-caption text-ink-secondary">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ClockIcon className="h-4 w-4" />
                <span>
                  {`${copy.estimatedMinutesPrefix} ${viewState.workspace.assessment.estimatedMinutes} ${copy.minutesSuffix}`}
                </span>
              </span>
              <span className="font-medium">
                {`${copy.thresholdPrefix} ${viewState.workspace.assessment.passThresholdPercent} %`}
              </span>
              {!viewState.workspace.assessment.blueprint.time_limit_enforced ? (
                <span className="font-medium">{copy.noTimeLimitLabel}</span>
              ) : null}
            </div>

            {isPlacementMode &&
            viewState.workspace.placementTargetLevelId !== null &&
            viewState.workspace.placementTargetLevelId !== undefined ? (
              <div className="rounded-control border border-border-accent bg-surface-english p-4 ea-caption text-ink-primary break-words">
                {`${copy.placement.honestNoticePrefix} ${viewState.workspace.assessment.passThresholdPercent} % ${copy.placement.honestNoticeMiddle} ${viewState.workspace.placementTargetLevelId} ${copy.placement.honestNoticeSuffix}`}
              </div>
            ) : null}

            <div className="space-y-2 rounded-control border border-border-subtle bg-surface-page p-4 ea-caption text-ink-secondary">
              <p className="break-words">
                <span className="font-semibold text-ink-primary">
                  {`${copy.retryPolicyLabel} `}
                </span>
                {viewState.workspace.assessment.blueprint.retry_policy}
              </p>
              <p className="break-words">
                <span className="font-semibold text-ink-primary">
                  {`${copy.thresholdNoteLabel} `}
                </span>
                {viewState.workspace.assessment.blueprint.pass_threshold_note}
              </p>
            </div>
          </section>

          {viewState.status === 'taking' ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {(() => {
                const { assessment } = viewState.workspace;
                const answeredCount = assessment.items.filter((item) => {
                  const singleCheck = validateAssessmentResponsesComplete(
                    [item],
                    draftResponses,
                  );
                  return singleCheck.valid;
                }).length;

                const firstReadingIndex = assessment.items.findIndex(
                  (item) =>
                    item.exerciseType === 'reading_comprehension' ||
                    item.exerciseType === 'true_false',
                );

                return (
                  <>
                    <div className="rounded-card border border-border-subtle bg-surface-card p-5 shadow-card">
                      <ProgressBar
                        id="assessment-answered-progress"
                        label={copy.answeredProgressLabel}
                        valueText={`${answeredCount} ${copy.questionOf} ${assessment.items.length}`}
                        value={answeredCount}
                        max={assessment.items.length}
                      />
                    </div>

                    <div className="space-y-5">
                      <h2 className="ea-heading font-bold text-ink-primary">
                        {copy.questionsSectionTitle}
                      </h2>

                      {assessment.items.map((item, index) => (
                        <div key={item.id} className="space-y-5">
                          {assessment.readingStimulus !== null &&
                          index ===
                            (firstReadingIndex >= 0 ? firstReadingIndex : 0) ? (
                            (() => {
                              const paragraphs = splitReadingParagraphs(
                                assessment.readingStimulus.passage_en,
                              );
                              const readingSegments: readonly SpeechSegment[] =
                                paragraphs.map((paragraph, paragraphIndex) => ({
                                  id: `${assessment.assessmentId}-reading-paragraph-${paragraphIndex}`,
                                  text: paragraph,
                                }));

                              return (
                                <section
                                  aria-labelledby="assessment-reading-stimulus-heading"
                                  className="space-y-3 rounded-card border border-border-accent bg-surface-english p-6 shadow-card"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-2 ea-caption font-semibold text-ink-action">
                                      <BookOpenIcon className="h-4 w-4" />
                                      <span>{copy.readingStimulusBadge}</span>
                                    </span>
                                    <span className="ea-caption text-ink-muted">
                                      {`${assessment.readingStimulus.word_count} ${copy.readingWordCountSuffix}`}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3
                                      id="assessment-reading-stimulus-heading"
                                      lang="en"
                                      className="min-w-0 flex-1 ea-subheading font-bold text-ink-primary break-words"
                                    >
                                      {assessment.readingStimulus.title_en}
                                    </h3>
                                    <SpeakButton
                                      text={assessment.readingStimulus.title_en}
                                      accent="en-US"
                                      label={es.audio.speakPromptLabel}
                                      ariaLabel={`${es.audio.speakReadingTitleAria} ${assessment.readingStimulus.title_en}`}
                                      stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${assessment.readingStimulus.title_en}`}
                                      speechAudioService={speechAudioService}
                                    />
                                  </div>
                                  <LessonAudioPlayer
                                    key={assessment.versionId}
                                    title={es.audio.assessmentReadingPlayerTitle}
                                    segments={readingSegments}
                                    speechAudioService={speechAudioService}
                                    onActiveSegmentChange={
                                      handleActiveReadingSegmentChange
                                    }
                                  />
                                  <div className="space-y-2.5">
                                    {paragraphs.map(
                                      (paragraph, paragraphIndex) => {
                                        const segmentId =
                                          readingSegments[paragraphIndex]!.id;
                                        const isActiveParagraph =
                                          activeReadingSegmentId === segmentId;

                                        return (
                                          <div
                                            key={segmentId}
                                            data-active-audio={
                                              isActiveParagraph
                                                ? 'true'
                                                : undefined
                                            }
                                            className={`space-y-1 rounded-control border p-4 transition-colors ${
                                              isActiveParagraph
                                                ? 'border-border-accent bg-surface-card shadow-card'
                                                : 'border-border-subtle bg-surface-card'
                                            }`}
                                          >
                                            {isActiveParagraph ? (
                                              <span className="inline-flex items-center gap-1 rounded-pill border border-border-accent bg-surface-english px-2 py-0.5 ea-caption font-semibold text-ink-action">
                                                <VolumeIcon className="h-3.5 w-3.5" />
                                                <span>
                                                  {es.audio.activeSegmentLabel}
                                                </span>
                                              </span>
                                            ) : null}
                                            <p
                                              lang="en"
                                              className="whitespace-pre-line ea-english-example ea-reading-width text-ink-primary break-words"
                                            >
                                              {paragraph}
                                            </p>
                                          </div>
                                        );
                                      },
                                    )}
                                  </div>
                                  <p className="ea-caption text-ink-secondary break-words">
                                    {copy.readingReferenceHint}
                                  </p>
                                </section>
                              );
                            })()
                          ) : null}

                          <AssessmentItemField
                            item={item}
                            index={index}
                            totalItems={assessment.items.length}
                            value={draftResponses[item.itemId]}
                            isMissing={missingItemIds.includes(item.itemId)}
                            disabled={isSubmitting}
                            speechAudioService={speechAudioService}
                            onChange={(nextValue) => {
                              setDraftResponses((prev) => ({
                                ...prev,
                                [item.itemId]: nextValue,
                              }));
                              if (missingItemIds.includes(item.itemId)) {
                                setMissingItemIds((prev) =>
                                  prev.filter((id) => id !== item.itemId),
                                );
                              }
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    {missingItemIds.length > 0 ? (
                      <div
                        role="alert"
                        className="rounded-control border border-border-error bg-surface-error p-4 ea-caption font-semibold text-ink-error break-words"
                      >
                        {`${copy.missingQuestionsPrefix} ${missingItemIds.join(', ')}`}
                      </div>
                    ) : null}

                    {submitErrorCode !== null ? (
                      <div
                        role="alert"
                        className="space-y-3 rounded-control border border-border-error bg-surface-error p-4"
                      >
                        <p className="ea-caption font-bold text-ink-error">
                          {copy.submitErrorTitle}
                        </p>
                        <p className="ea-caption text-ink-error break-words">
                          {copy.errors[submitErrorCode]}
                        </p>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-6 py-3 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSubmitting
                          ? copy.submittingButton
                          : copy.submitButton}
                      </button>
                    </div>
                  </>
                );
              })()}
            </form>
          ) : (
            <AssessmentResultsPanel
              attempt={viewState.activeAttempt}
              passThresholdNote={
                viewState.workspace.assessment.blueprint.pass_threshold_note
              }
              items={viewState.workspace.assessment.items}
              attemptsHistory={viewState.workspace.attemptsHistory}
              bestAttempt={viewState.workspace.bestAttempt}
              speechAudioService={speechAudioService}
              onRetake={handleRetake}
              placementUnlockedLevelId={
                isPlacementMode && viewState.activeAttempt.passed
                  ? (viewState.workspace.placementTargetLevelId ?? null)
                  : null
              }
              onGoToUnlockedLevel={
                isPlacementMode && viewState.activeAttempt.passed
                  ? () =>
                      onNavigate(
                        viewState.workspace.placementTargetUnitId
                          ? buildUnitPath(
                              viewState.workspace.placementTargetUnitId,
                            )
                          : PRIVATE_HOME_ROUTE,
                      )
                  : null
              }
            />
          )}

          {viewState.workspace.assessment.guidedProductiveTask !== null ? (
            <GuidedProductiveTaskCard
              task={viewState.workspace.assessment.guidedProductiveTask}
              limitationsDisclosureEs={
                viewState.workspace.assessment.blueprint
                  .limitations_disclosure_es
              }
              speechAudioService={speechAudioService}
            />
          ) : null}

          <ContentReportPanel
            targetType="assessment"
            targetId={viewState.workspace.assessment.assessmentId}
            contentReportService={contentReportService}
          />
        </div>
      ) : null}
    </div>
  );
}
