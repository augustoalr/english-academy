import { useCallback, useEffect, useState } from 'react';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../domain/exerciseAttempt';
import type { LoadedLessonData } from '../../domain/lessonPlayer';
import {
  mapCompleteLessonResponseToSummary,
  type LessonProgressErrorCode,
  type LessonProgressSummary,
} from '../../domain/lessonProgress';
import { es } from '../../i18n/es';
import type { ExerciseAttemptService } from '../../services/exerciseAttemptService';
import type { LessonPlayerService } from '../../services/lessonPlayerService';
import type { LessonProgressService } from '../../services/lessonProgressService';
import { LoadingState } from '../components/LoadingState';
import { LessonSectionRenderer } from './LessonSectionRenderer';

export interface LessonPlayerViewProps {
  readonly lessonId: string;
  readonly lessonPlayerService: LessonPlayerService;
  readonly exerciseAttemptService: ExerciseAttemptService;
  readonly lessonProgressService: LessonProgressService;
  readonly onNavigate: (path: string) => void;
}

type ViewState =
  | { readonly status: 'loading' }
  | {
      readonly status: 'error';
      readonly code:
        | 'UNAUTHENTICATED'
        | 'NOT_FOUND'
        | 'NETWORK_ERROR'
        | 'BACKEND_NOT_CONFIGURED'
        | 'INVALID_CONFIG'
        | 'UNEXPECTED_ERROR';
      readonly retryable: boolean;
    }
  | { readonly status: 'ready'; readonly data: LoadedLessonData };

export function LessonPlayerView({
  lessonId,
  lessonPlayerService,
  exerciseAttemptService,
  lessonProgressService,
  onNavigate,
}: LessonPlayerViewProps) {
  const [viewState, setViewState] = useState<ViewState>({ status: 'loading' });
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [answeredExerciseIds, setAnsweredExerciseIds] = useState<
    ReadonlySet<string>
  >(new Set());
  const [lessonProgress, setLessonProgress] =
    useState<LessonProgressSummary | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<{
    readonly code: LessonProgressErrorCode;
    readonly retryable: boolean;
  } | null>(null);

  const fetchLesson = useCallback(async () => {
    const result = await lessonPlayerService.getPublishedLesson(lessonId);
    if (!result.ok) {
      setViewState({
        status: 'error',
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }

    setActiveSectionIndex(0);
    setAnsweredExerciseIds(
      new Set(Object.keys(result.data.priorAttemptsByExerciseId)),
    );
    setLessonProgress(result.data.lessonProgress);
    setCompleteError(null);
    setViewState({ status: 'ready', data: result.data });
  }, [lessonId, lessonPlayerService]);

  const handleRetry = () => {
    setViewState({ status: 'loading' });
    void fetchLesson();
  };

  useEffect(() => {
    let isMounted = true;
    void lessonPlayerService.getPublishedLesson(lessonId).then((result) => {
      if (!isMounted) return;
      if (!result.ok) {
        setViewState({
          status: 'error',
          code: result.error.code,
          retryable: result.error.retryable,
        });
        return;
      }

      setActiveSectionIndex(0);
      setAnsweredExerciseIds(
        new Set(Object.keys(result.data.priorAttemptsByExerciseId)),
      );
      setLessonProgress(result.data.lessonProgress);
      setCompleteError(null);
      setViewState({ status: 'ready', data: result.data });
    });

    return () => {
      isMounted = false;
    };
  }, [lessonId, lessonPlayerService]);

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
    setCompleteError((prev) =>
      prev?.code === 'INCOMPLETE_REQUIRED_EXERCISES' ? null : prev,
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
    return (
      <section
        role="alert"
        className="space-y-4 rounded-card border border-border-error bg-surface-error p-6 shadow-card"
      >
        <h1 className="font-bold text-ink-error ea-heading">
          {isNotFound ? es.catalog.notFoundTitle : es.catalog.errorTitle}
        </h1>
        <p className="text-ink-primary ea-body break-words">
          {isNotFound
            ? es.catalog.notFoundDescription
            : es.catalog.errors[viewState.code]}
        </p>
        <div className="flex flex-wrap gap-3">
          {viewState.retryable ? (
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
            >
              {es.catalog.errorRetryLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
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
  const copy = es.catalog.lessonPlayer;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate(`/units/${data.unitId}`)}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {copy.backToUnitPrefix} {data.unitTitleEs}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-subtle bg-surface-subtle px-4 py-2 font-semibold text-ink-secondary transition-colors hover:bg-action-secondary-hover"
        >
          {copy.backToDashboard}
        </button>
      </div>

      <header className="space-y-2 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-ink-action ea-caption">
            {copy.cycleStages[currentSection.cycle_stage]}
          </span>
          <span className="text-ink-muted ea-caption">
            {copy.sectionProgressPrefix} {activeSectionIndex + 1}{' '}
            {copy.sectionProgressOf} {sections.length} ·{' '}
            {data.version.estimated_minutes} {es.catalog.minutesSuffix} ·{' '}
            {es.catalog.versionPrefix} {data.version.version_number}
          </span>
        </div>
        <h1 className="font-bold text-ink-primary ea-display-title ea-reading-width break-words">
          {data.version.title_es}
        </h1>
        <p
          lang="en"
          className="font-example text-ink-secondary ea-subheading break-words"
        >
          {data.version.title_en}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <nav
          aria-label={copy.sectionIndexLabel}
          className="rounded-card border border-border-subtle bg-surface-card p-4 shadow-card lg:col-span-1"
        >
          <ol className="space-y-1.5">
            {sections.map((sec, index) => {
              const isCurrent = index === activeSectionIndex;
              return (
                <li key={sec.section_id}>
                  <button
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => setActiveSectionIndex(index)}
                    className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-control px-3 py-2 text-left ea-caption transition-colors ${
                      isCurrent
                        ? 'bg-action-primary font-semibold text-ink-on-dark'
                        : 'text-ink-primary hover:bg-surface-subtle'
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
          className="space-y-6 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card lg:col-span-3"
        >
          <h2
            id="lesson-section-heading"
            className="font-bold text-ink-primary ea-heading ea-reading-width break-words"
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
            onSubmitAttempt={handleSubmitAttempt}
            onNavigate={onNavigate}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              disabled={activeSectionIndex === 0}
              onClick={() =>
                setActiveSectionIndex((prev) => Math.max(0, prev - 1))
              }
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copy.previousSection}
            </button>
            <button
              type="button"
              disabled={activeSectionIndex >= sections.length - 1}
              onClick={() =>
                setActiveSectionIndex((prev) =>
                  Math.min(sections.length - 1, prev + 1),
                )
              }
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copy.nextSection}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
