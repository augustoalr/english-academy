import { useCallback, useEffect, useState } from 'react';
import {
  buildLessonPath,
  PRIVATE_HOME_ROUTE,
} from '../../domain/authRoutes';
import type {
  CatalogErrorCode,
  CatalogLessonStatus,
  CatalogUnitDetail,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { CatalogService } from '../../services/catalogService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';

export interface UnitDetailViewProps {
  readonly unitId: string;
  readonly catalogService: CatalogService;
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
  catalogService,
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
    const result = await catalogService.getUnitDetail(unitId);
    applyResult(result);
  }, [applyResult, catalogService, unitId]);

  useEffect(() => {
    let active = true;
    void catalogService.getUnitDetail(unitId).then((result) => {
      if (active) {
        applyResult(result);
      }
    });
    return () => {
      active = false;
    };
  }, [applyResult, catalogService, unitId]);

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {es.catalog.unitDetail.backToDashboard}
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
            className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <p className="ea-caption font-semibold text-ink-action break-words">
              {`${loadState.data.level.titleEs} · ${loadState.data.id}`}
            </p>
            <h1
              id="unit-detail-heading"
              className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
            >
              {loadState.data.titleEs}
            </h1>
            <p
              lang="en"
              className="ea-heading font-medium text-ink-secondary break-words"
            >
              {loadState.data.titleEn}
            </p>
            <p className="ea-reading-width text-ink-secondary break-words">
              {loadState.data.summaryEs}
            </p>
          </section>

          <section
            aria-labelledby="unit-outcomes-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <h2
              id="unit-outcomes-heading"
              className="ea-heading font-bold text-ink-primary break-words"
            >
              {es.catalog.unitDetail.outcomesTitle}
            </h2>
            <ul className="space-y-3">
              {loadState.data.learningOutcomes.map((outcome) => (
                <li
                  key={outcome.id}
                  className="rounded-control border border-border-subtle bg-surface-subtle p-4"
                >
                  <p className="font-medium text-ink-primary break-words">
                    {outcome.statement_es}
                  </p>
                  <p
                    lang="en"
                    className="mt-1 ea-caption text-ink-muted break-words"
                  >
                    {outcome.statement_en}
                  </p>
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
              <ul className="space-y-3">
                {loadState.data.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-control border border-border-subtle bg-surface-subtle p-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ea-caption font-semibold text-ink-action">
                          {lesson.id}
                        </span>
                        <StatusBadge
                          label={es.catalog.lessonStatuses[lesson.status]}
                          variant={getLessonStatusVariant(lesson.status)}
                        />
                      </div>
                      <p className="font-semibold text-ink-primary break-words">
                        {lesson.titleEs}
                      </p>
                      <p
                        lang="en"
                        className="ea-caption text-ink-secondary break-words"
                      >
                        {lesson.titleEn}
                      </p>
                      <p className="ea-caption text-ink-secondary break-words">
                        {lesson.summaryEs}
                      </p>
                      <p className="ea-caption text-ink-muted break-words">
                        {`${lesson.estimatedMinutes} ${es.catalog.minutesSuffix} · ${es.catalog.practicedExercisesPrefix} ${lesson.practicedExercisesCount}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(buildLessonPath(lesson.id))}
                      className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
                    >
                      {lesson.status === 'completed'
                        ? es.catalog.unitDetail.reviewLessonLabel
                        : es.catalog.unitDetail.openLessonLabel}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="unit-vocabulary-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="unit-vocabulary-heading"
                className="ea-heading font-bold text-ink-primary break-words"
              >
                {es.catalog.unitDetail.vocabularyTitle}
              </h2>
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
                    className="min-w-0 space-y-1.5 rounded-control border border-border-subtle bg-surface-subtle p-4"
                  >
                    <p
                      lang="en"
                      className="font-semibold text-ink-primary break-words"
                    >
                      {`${es.catalog.unitDetail.vocabularyUsLabel} ${item.us_form}`}
                    </p>
                    {item.uk_form ? (
                      <p
                        lang="en"
                        className="ea-caption text-ink-muted break-words"
                      >
                        {`${es.catalog.unitDetail.vocabularyUkLabel} ${item.uk_form}`}
                      </p>
                    ) : null}
                    <p className="ea-caption font-medium text-ink-secondary break-words">
                      {item.meaning_es}
                    </p>
                    <p className="ea-caption text-ink-secondary break-words">
                      <span>{`${es.catalog.unitDetail.vocabularyExampleLabel} `}</span>
                      <span lang="en">{item.example_en}</span>
                    </p>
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
