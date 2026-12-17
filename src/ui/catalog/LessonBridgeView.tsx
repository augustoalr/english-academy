import { useCallback, useEffect, useState } from 'react';
import {
  buildUnitPath,
  PRIVATE_HOME_ROUTE,
} from '../../domain/authRoutes';
import type {
  CatalogErrorCode,
  CatalogLessonSummary,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import type { CatalogService } from '../../services/catalogService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';

export interface LessonBridgeViewProps {
  readonly lessonId: string;
  readonly catalogService: CatalogService;
  readonly onNavigate: (to: string) => void;
}

type LessonLoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'not_found' }
  | { readonly status: 'error'; readonly code: CatalogErrorCode }
  | { readonly status: 'ready'; readonly data: CatalogLessonSummary };

export function LessonBridgeView({
  lessonId,
  catalogService,
  onNavigate,
}: LessonBridgeViewProps) {
  const [loadState, setLoadState] = useState<LessonLoadState>({
    status: 'loading',
  });

  const applyResult = useCallback(
    (result: Awaited<ReturnType<CatalogService['getLessonSummary']>>) => {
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
    const result = await catalogService.getLessonSummary(lessonId);
    applyResult(result);
  }, [applyResult, catalogService, lessonId]);

  useEffect(() => {
    let active = true;
    void catalogService.getLessonSummary(lessonId).then((result) => {
      if (active) {
        applyResult(result);
      }
    });
    return () => {
      active = false;
    };
  }, [applyResult, catalogService, lessonId]);

  return (
    <div className="space-y-6">
      {loadState.status === 'loading' ? (
        <LoadingState
          title={`${es.catalog.loadingLessonTitle} ${lessonId}`}
          description={es.catalog.loadingLessonDescription}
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
            aria-labelledby="lesson-bridge-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <p className="ea-caption font-semibold text-ink-action break-words">
              {`${es.catalog.lessonBridge.eyebrow} · ${loadState.data.id}`}
            </p>
            <h1
              id="lesson-bridge-heading"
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
            <p className="ea-caption text-ink-muted break-words">
              {`${loadState.data.estimatedMinutes} ${es.catalog.minutesSuffix} · ${es.catalog.versionPrefix} ${loadState.data.versionNumber}`}
            </p>

            <div className="rounded-control border border-border-subtle bg-surface-subtle p-4 space-y-2">
              <StatusBadge
                label={es.catalog.lessonBridge.pendingPlayerBadge}
                variant="neutral"
              />
              <h2 className="font-semibold text-ink-primary break-words">
                {es.catalog.lessonBridge.pendingPlayerTitle}
              </h2>
              <p className="ea-caption text-ink-secondary ea-reading-width break-words">
                {es.catalog.lessonBridge.pendingPlayerDescription}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(buildUnitPath(loadState.data.unitId))}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
              >
                {`${es.catalog.lessonBridge.backToUnitPrefix} ${loadState.data.unitId}`}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {es.catalog.lessonBridge.backToDashboard}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
