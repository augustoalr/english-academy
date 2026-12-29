import { useCallback, useEffect, useState } from 'react';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../domain/exerciseAttempt';
import {
  countProductionChecklistItems,
  evaluateProductionSectionGate,
  type LessonPlayerErrorCode,
  type LoadedLessonData,
} from '../../domain/lessonPlayer';
import {
  mapCompleteLessonResponseToSummary,
  type LessonProgressErrorCode,
  type LessonProgressSummary,
} from '../../domain/lessonProgress';
import { es } from '../../i18n/es';
import {
  contentReportService as defaultContentReportService,
  type ContentReportService,
} from '../../services/contentReportService';
import type { ExerciseAttemptService } from '../../services/exerciseAttemptService';
import type { LessonPlayerService } from '../../services/lessonPlayerService';
import type { LessonProgressService } from '../../services/lessonProgressService';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { ContentReportPanel } from '../components/ContentReportPanel';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
} from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { ProgressBar } from '../components/ProgressBar';
import { SpeakButton } from '../components/SpeakButton';
import { LessonSectionRenderer } from './LessonSectionRenderer';

export interface LessonPlayerViewProps {
  readonly lessonId: string;
  readonly userId?: string;
  readonly lessonPlayerService: LessonPlayerService;
  readonly exerciseAttemptService: ExerciseAttemptService;
  readonly lessonProgressService: LessonProgressService;
  readonly contentReportService?: ContentReportService;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (path: string) => void;
}

type ViewState =
  | { readonly status: 'loading' }
  | {
      readonly status: 'error';
      readonly code: LessonPlayerErrorCode;
      readonly retryable: boolean;
    }
  | { readonly status: 'ready'; readonly data: LoadedLessonData };

const EMPTY_NUMBER_SET: ReadonlySet<number> = new Set<number>();

export function LessonPlayerView({
  lessonId,
  userId,
  lessonPlayerService,
  exerciseAttemptService,
  lessonProgressService,
  contentReportService = defaultContentReportService,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: LessonPlayerViewProps) {
  const [viewState, setViewState] = useState<ViewState>({ status: 'loading' });
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [answeredExerciseIds, setAnsweredExerciseIds] = useState<
    ReadonlySet<string>
  >(new Set());
  const [correctExerciseIds, setCorrectExerciseIds] = useState<
    ReadonlySet<string>
  >(new Set());
  const [lessonProgress, setLessonProgress] =
    useState<LessonProgressSummary | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<{
    readonly code: LessonProgressErrorCode;
    readonly retryable: boolean;
  } | null>(null);
  const [productionDraftsBySectionId, setProductionDraftsBySectionId] =
    useState<Readonly<Record<string, string>>>({});
  const [productionChecksBySectionId, setProductionChecksBySectionId] =
    useState<Readonly<Record<string, ReadonlySet<number>>>>({});

  const applyLoadedLesson = useCallback((loaded: LoadedLessonData) => {
    const priorCorrectIds = new Set<string>();
    for (const attempt of Object.values(loaded.priorAttemptsByExerciseId)) {
      if (attempt.hasEverBeenCorrect ?? attempt.isCorrect) {
        priorCorrectIds.add(attempt.exerciseId);
      }
    }

    setActiveSectionIndex(0);
    setAnsweredExerciseIds(
      new Set(Object.keys(loaded.priorAttemptsByExerciseId)),
    );
    setCorrectExerciseIds(priorCorrectIds);
    setLessonProgress(loaded.lessonProgress);
    setCompleteError(null);
    setProductionDraftsBySectionId({});
    setProductionChecksBySectionId({});
    setViewState({ status: 'ready', data: loaded });
  }, []);

  const handleChangeProductionDraft = useCallback(
    (sectionId: string, value: string) => {
      setProductionDraftsBySectionId((prev) => ({
        ...prev,
        [sectionId]: value,
      }));
    },
    [],
  );

  const handleToggleProductionCheck = useCallback(
    (sectionId: string, itemIndex: number) => {
      setProductionChecksBySectionId((prev) => {
        const currentSet = prev[sectionId] ?? EMPTY_NUMBER_SET;
        const nextSet = new Set(currentSet);
        if (nextSet.has(itemIndex)) {
          nextSet.delete(itemIndex);
        } else {
          nextSet.add(itemIndex);
        }
        return {
          ...prev,
          [sectionId]: nextSet,
        };
      });
    },
    [],
  );

  const fetchLesson = useCallback(async () => {
    const result = await lessonPlayerService.getPublishedLesson(
      lessonId,
      userId,
    );
    if (!result.ok) {
      setViewState({
        status: 'error',
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }

    applyLoadedLesson(result.data);
  }, [applyLoadedLesson, lessonId, lessonPlayerService, userId]);

  const handleRetry = () => {
    setViewState({ status: 'loading' });
    void fetchLesson();
  };

  useEffect(() => {
    let isMounted = true;
    void lessonPlayerService
      .getPublishedLesson(lessonId, userId)
      .then((result) => {
        if (!isMounted) return;
        if (!result.ok) {
          setViewState({
            status: 'error',
            code: result.error.code,
            retryable: result.error.retryable,
          });
          return;
        }

        applyLoadedLesson(result.data);
      });

    return () => {
      isMounted = false;
    };
  }, [applyLoadedLesson, lessonId, lessonPlayerService, userId]);

  const handleSubmitAttempt = async (
    exerciseId: string,
    input: ExerciseSubmissionInput,
  ): Promise<{
    readonly ok: boolean;
    readonly data?: SubmitAttemptResponse;
    readonly errorCode?: AttemptErrorCode;
  }> => {
    const result = await exerciseAttemptService.submitAttempt(input);
    if (!result.ok) {
      return { ok: false, errorCode: result.error.code };
    }

    setAnsweredExerciseIds((prev) => {
      const next = new Set(prev);
      next.add(exerciseId);
      return next;
    });
    if (result.data.is_correct) {
      setCorrectExerciseIds((prev) => {
        const next = new Set(prev);
        next.add(exerciseId);
        return next;
      });
    }
    setCompleteError((prev) =>
      prev?.code === 'INCOMPLETE_REQUIRED_EXERCISES' ||
      prev?.code === 'INSUFFICIENT_CORRECT_EXERCISES'
        ? null
        : prev,
    );

    return { ok: true, data: result.data };
  };

  const handleCompleteLesson = async () => {
    if (viewState.status !== 'ready' || isCompleting) {
      return;
    }

    setIsCompleting(true);
    setCompleteError(null);

    const result = await lessonProgressService.completeLesson(
      viewState.data.version.id,
    );

    setIsCompleting(false);

    if (!result.ok) {
      setCompleteError({
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }

    setLessonProgress(mapCompleteLessonResponseToSummary(result.data));
  };

  if (viewState.status === 'loading') {
    return (
      <LoadingState
        title={es.catalog.loadingLessonTitle}
        description={es.catalog.loadingLessonDescription}
      />
    );
  }

  if (viewState.status === 'error') {
    const isNotFound = viewState.code === 'NOT_FOUND';
    const isLocked = viewState.code === 'LESSON_LOCKED';
    const errorHeading = isLocked
      ? es.catalog.lessonLockedTitle
      : isNotFound
        ? es.catalog.notFoundTitle
        : es.catalog.errorTitle;
    const errorDescription = isNotFound
      ? es.catalog.notFoundDescription
      : es.catalog.errors[viewState.code];

    return (
      <section
        role="alert"
        className={`space-y-4 rounded-card border p-6 shadow-card ${
          isLocked
            ? 'border-border-warning bg-surface-warning'
            : 'border-border-error bg-surface-error'
        }`}
      >
        <h1
          className={`font-bold ea-heading ${
            isLocked ? 'text-ink-primary' : 'text-ink-error'
          }`}
        >
          {errorHeading}
        </h1>
        <p className="text-ink-primary break-words">{errorDescription}</p>
        <div className="flex flex-wrap gap-3">
          {viewState.retryable && !isLocked ? (
            <button
              type="button"
              onClick={handleRetry}
              className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
            >
              {es.catalog.errorRetryLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
          >
            {es.catalog.errorBackToDashboardLabel}
          </button>
        </div>
      </section>
    );
  }

  const { data } = viewState;
  const sections = data.version.content_json.sections;
  const currentSection = sections[activeSectionIndex] ?? sections[0]!;
  const isLessonCompleted = lessonProgress?.status === 'completed';
  const firstIncompleteProductionIndex = isLessonCompleted
    ? -1
    : sections.findIndex((sec) => {
        if (sec.type !== 'production') {
          return false;
        }
        const gate = evaluateProductionSectionGate({
          draft: productionDraftsBySectionId[sec.section_id] ?? '',
          checkedIndices:
            productionChecksBySectionId[sec.section_id] ?? EMPTY_NUMBER_SET,
          totalChecklistCount: countProductionChecklistItems(sec),
        });
        return !gate.isComplete;
      });
  const isNextBlockedByProduction =
    firstIncompleteProductionIndex !== -1 &&
    activeSectionIndex >= firstIncompleteProductionIndex;
  const isNextDisabled =
    activeSectionIndex >= sections.length - 1 || isNextBlockedByProduction;
  const practiceSectionIndex = sections.findIndex(
    (section) => section.type === 'practice',
  );
  const requiredExercisesCount = Math.max(
    Object.keys(data.exercisesById).length,
    lessonProgress?.requiredExercisesCount ?? 0,
  );
  const submittedExercisesCount = Math.max(
    answeredExerciseIds.size,
    lessonProgress?.submittedExercisesCount ?? 0,
  );
  const correctExercisesCount =
    lessonProgress !== null &&
    lessonProgress.lessonVersionId === data.version.id
      ? Math.max(correctExerciseIds.size, lessonProgress.correctExercisesCount)
      : correctExerciseIds.size;
  const copy = es.catalog.lessonPlayer;
  const sectionProgressText = `${copy.sectionProgressPrefix} ${activeSectionIndex + 1} ${copy.sectionProgressOf} ${sections.length}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate(`/units/${data.unitId}`)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>
            {copy.backToUnitPrefix} {data.unitTitleEs}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-subtle bg-surface-subtle px-4 py-2 ea-caption font-semibold text-ink-secondary transition-colors hover:bg-action-secondary-hover"
        >
          {copy.backToDashboard}
        </button>
      </div>

      <header className="space-y-4 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-english px-3 py-1 ea-caption font-semibold text-ink-action">
            {copy.cycleStages[currentSection.cycle_stage]}
          </span>
          <span className="inline-flex flex-wrap items-center gap-1.5 ea-caption text-ink-muted">
            <ClockIcon className="h-4 w-4" />
            <span>
              {data.version.estimated_minutes} {es.catalog.minutesSuffix} ·{' '}
              {es.catalog.versionPrefix} {data.version.version_number}
            </span>
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words">
            {data.version.title_es}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <p
              lang="en"
              className="min-w-0 ea-english-example text-ink-secondary break-words"
            >
              {data.version.title_en}
            </p>
            <SpeakButton
              text={data.version.title_en}
              accent="en-US"
              label={es.audio.speakPromptLabel}
              ariaLabel={`${es.audio.speakTitleAriaPrefix} ${data.version.title_en}`}
              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${data.version.title_en}`}
              speechAudioService={speechAudioService}
            />
          </div>
        </div>

        <div className="border-t border-border-subtle pt-4">
          <ProgressBar
            id="lesson-section-progress"
            label={copy.progressBarLabel}
            valueText={sectionProgressText}
            value={activeSectionIndex + 1}
            max={sections.length}
            variant={
              activeSectionIndex >= sections.length - 1 ? 'success' : 'primary'
            }
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <nav
          aria-label={copy.sectionIndexLabel}
          className="rounded-card border border-border-subtle bg-surface-card p-3 shadow-card lg:col-span-1 lg:self-start lg:p-4"
        >
          <p className="mb-2.5 px-1 ea-caption font-semibold text-ink-muted break-words">
            {copy.sectionIndexLabel}
          </p>
          <ol className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1.5">
            {sections.map((sec, index) => {
              const isCurrent = index === activeSectionIndex;
              const isLockedByProduction =
                firstIncompleteProductionIndex !== -1 &&
                index > firstIncompleteProductionIndex;
              return (
                <li
                  key={sec.section_id}
                  className="min-w-0 max-w-full lg:w-full"
                >
                  <button
                    type="button"
                    disabled={isLockedByProduction}
                    title={
                      isLockedByProduction
                        ? copy.production.lockedNextHint
                        : undefined
                    }
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      if (!isLockedByProduction) {
                        setActiveSectionIndex(index);
                      }
                    }}
                    className={`ea-touch-target inline-flex max-w-full cursor-pointer items-center justify-between gap-2 rounded-control border px-3 py-2 text-left ea-caption transition-colors disabled:cursor-not-allowed disabled:opacity-50 lg:flex lg:w-full ${
                      isCurrent
                        ? 'border-action-primary bg-action-primary font-semibold text-ink-on-dark'
                        : 'border-border-subtle bg-surface-subtle text-ink-primary hover:bg-action-secondary-hover lg:border-transparent lg:bg-transparent lg:hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="min-w-0 break-words">
                      {index + 1}. {sec.title_es}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <section
          aria-labelledby="lesson-section-heading"
          className="min-w-0 space-y-6 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card lg:col-span-3"
        >
          <h2
            id="lesson-section-heading"
            className="ea-heading ea-reading-width font-bold text-ink-primary break-words"
          >
            {currentSection.title_es}
          </h2>

          <LessonSectionRenderer
            section={currentSection}
            unitId={data.unitId}
            vocabularyById={data.vocabularyById}
            exercisesById={data.exercisesById}
            priorAttemptsByExerciseId={data.priorAttemptsByExerciseId}
            answeredExerciseIds={answeredExerciseIds}
            lessonProgress={lessonProgress}
            requiredExercisesCount={requiredExercisesCount}
            submittedExercisesCount={submittedExercisesCount}
            correctExercisesCount={correctExercisesCount}
            isCompleting={isCompleting}
            completeError={completeError}
            onCompleteLesson={() => {
              void handleCompleteLesson();
            }}
            onGoToPractice={
              practiceSectionIndex >= 0
                ? () => setActiveSectionIndex(practiceSectionIndex)
                : undefined
            }
            onGoToExplanation={() => setActiveSectionIndex(0)}
            productionDraft={
              currentSection.type === 'production'
                ? (productionDraftsBySectionId[currentSection.section_id] ?? '')
                : undefined
            }
            productionCheckedItems={
              currentSection.type === 'production'
                ? (productionChecksBySectionId[currentSection.section_id] ??
                  EMPTY_NUMBER_SET)
                : undefined
            }
            onChangeProductionDraft={handleChangeProductionDraft}
            onToggleProductionCheck={handleToggleProductionCheck}
            onSubmitAttempt={handleSubmitAttempt}
            speechAudioService={speechAudioService}
            onNavigate={onNavigate}
          />

          <div className="space-y-3 border-t border-border-subtle pt-5">
            {isNextBlockedByProduction &&
            activeSectionIndex < sections.length - 1 ? (
              <p
                role="status"
                aria-live="polite"
                className="rounded-control border border-border-warning bg-surface-warning px-3 py-2 text-ink-warning ea-caption break-words"
              >
                {copy.production.lockedNextHint}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeSectionIndex === 0}
                onClick={() =>
                  setActiveSectionIndex((prev) => Math.max(0, prev - 1))
                }
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2.5 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>{copy.previousSection}</span>
              </button>
              <button
                type="button"
                disabled={isNextDisabled}
                onClick={() => {
                  if (!isNextDisabled) {
                    setActiveSectionIndex((prev) =>
                      Math.min(sections.length - 1, prev + 1),
                    );
                  }
                }}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-5 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>{copy.nextSection}</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>

      <ContentReportPanel
        targetType="lesson"
        targetId={data.lessonId}
        contentReportService={contentReportService}
      />
    </div>
  );
}
