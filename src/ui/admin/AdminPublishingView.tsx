import { useCallback, useEffect, useState } from 'react';
import type {
  AdminPublishingErrorCode,
  AdminPublishingWorkspace,
  CreateLessonDraftInput,
  PublishLessonVersionInput,
} from '../../domain/adminPublishing';
import { PRIVATE_HOME_ROUTE } from '../../domain/authRoutes';
import type {
  ContentReportRecord,
  ContentReportResult,
  ResolveContentReportInput,
} from '../../domain/contentReport';
import { es } from '../../i18n/es';
import type { AdminPublishingService } from '../../services/adminPublishingService';
import {
  contentReportService as defaultContentReportService,
  type ContentReportService,
} from '../../services/contentReportService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';
import { AdminAuditLogList } from './AdminAuditLogList';
import {
  AdminContentReportsSection,
  type AdminContentReportsLoadState,
} from './AdminContentReportsSection';
import { AdminLessonCard } from './AdminLessonCard';

export interface AdminPublishingViewProps {
  readonly userId: string;
  readonly adminPublishingService: AdminPublishingService;
  readonly contentReportService?: ContentReportService;
  readonly onNavigate: (to: string) => void;
}

type AdminWorkspaceLoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'forbidden' }
  | {
      readonly status: 'error';
      readonly code: AdminPublishingErrorCode;
      readonly retryable: boolean;
    }
  | { readonly status: 'ready'; readonly data: AdminPublishingWorkspace };

export function AdminPublishingView({
  userId,
  adminPublishingService,
  contentReportService = defaultContentReportService,
  onNavigate,
}: AdminPublishingViewProps) {
  const copy = es.adminPublishing;
  const [loadState, setLoadState] = useState<AdminWorkspaceLoadState>({
    status: 'loading',
  });
  const [reportsState, setReportsState] =
    useState<AdminContentReportsLoadState>({
      status: 'loading',
    });
  const [isMutating, setIsMutating] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<
    string | null
  >(null);
  const [actionErrorCode, setActionErrorCode] =
    useState<AdminPublishingErrorCode | null>(null);

  const isWorkspaceReady = loadState.status === 'ready';

  const loadWorkspace = useCallback(async () => {
    setLoadState({ status: 'loading' });
    setReportsState({ status: 'loading' });
    const result = await adminPublishingService.getAdminWorkspace(userId);
    if (!result.ok) {
      if (result.error.code === 'FORBIDDEN') {
        setLoadState({ status: 'forbidden' });
        return;
      }
      setLoadState({
        status: 'error',
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }

    setLoadState({ status: 'ready', data: result.data });
  }, [adminPublishingService, userId]);

  const reloadReports = useCallback(async () => {
    setReportsState({ status: 'loading' });
    const result = await contentReportService.listReportsForAdmin();
    if (!result.ok) {
      setReportsState({
        status: 'error',
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }
    setReportsState({ status: 'ready', reports: result.data });
  }, [contentReportService]);

  const handleResolveReport = useCallback(
    async (
      input: ResolveContentReportInput,
    ): Promise<ContentReportResult<ContentReportRecord>> => {
      const result = await contentReportService.resolveContentReport(input);
      if (result.ok) {
        setReportsState((prev) => {
          if (prev.status !== 'ready') {
            return prev;
          }
          return {
            status: 'ready',
            reports: prev.reports.map((report) =>
              report.id === result.data.id ? result.data : report,
            ),
          };
        });
      }
      return result;
    },
    [contentReportService],
  );

  useEffect(() => {
    if (!isWorkspaceReady) {
      return;
    }

    let isMounted = true;
    void contentReportService.listReportsForAdmin().then((result) => {
      if (!isMounted) {
        return;
      }
      if (!result.ok) {
        setReportsState({
          status: 'error',
          code: result.error.code,
          retryable: result.error.retryable,
        });
        return;
      }
      setReportsState({ status: 'ready', reports: result.data });
    });

    return () => {
      isMounted = false;
    };
  }, [contentReportService, isWorkspaceReady]);

  useEffect(() => {
    let isMounted = true;
    void adminPublishingService.getAdminWorkspace(userId).then((result) => {
      if (!isMounted) {
        return;
      }
      if (!result.ok) {
        if (result.error.code === 'FORBIDDEN') {
          setLoadState({ status: 'forbidden' });
          return;
        }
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
      isMounted = false;
    };
  }, [adminPublishingService, userId]);

  const handleCreateDraft = async (
    input: CreateLessonDraftInput,
  ): Promise<boolean> => {
    setIsMutating(true);
    setActionErrorCode(null);
    setActionSuccessMessage(null);

    const result = await adminPublishingService.createDraftFromPublished(input);
    if (!result.ok) {
      setActionErrorCode(result.error.code);
      setIsMutating(false);
      return false;
    }

    setActionSuccessMessage(
      `${copy.createDraft.successNoticePrefix} ${result.data.lesson_id} ${copy.versionPrefix}${result.data.version_number}.`,
    );

    const refreshed = await adminPublishingService.getAdminWorkspace(userId);
    if (refreshed.ok) {
      setLoadState({ status: 'ready', data: refreshed.data });
    } else if (refreshed.error.code === 'FORBIDDEN') {
      setLoadState({ status: 'forbidden' });
    } else {
      setActionErrorCode(refreshed.error.code);
    }

    setIsMutating(false);
    return true;
  };

  const handlePublishDraft = async (
    input: PublishLessonVersionInput,
  ): Promise<boolean> => {
    setIsMutating(true);
    setActionErrorCode(null);
    setActionSuccessMessage(null);

    const result = await adminPublishingService.publishLessonVersion(input);
    if (!result.ok) {
      setActionErrorCode(result.error.code);
      setIsMutating(false);
      return false;
    }

    setActionSuccessMessage(
      `${copy.publishDraft.successNoticePrefix} ${result.data.lesson_id} ${copy.versionPrefix}${result.data.published_version_number}.`,
    );

    const refreshed = await adminPublishingService.getAdminWorkspace(userId);
    if (refreshed.ok) {
      setLoadState({ status: 'ready', data: refreshed.data });
    } else if (refreshed.error.code === 'FORBIDDEN') {
      setLoadState({ status: 'forbidden' });
    } else {
      setActionErrorCode(refreshed.error.code);
    }

    setIsMutating(false);
    return true;
  };

  if (loadState.status === 'loading') {
    return (
      <LoadingState
        title={copy.loadingTitle}
        description={copy.loadingDescription}
      />
    );
  }

  if (loadState.status === 'forbidden') {
    return (
      <section
        aria-labelledby="admin-forbidden-heading"
        className="mx-auto max-w-2xl space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <StatusBadge label={copy.forbiddenBadge} variant="warning" />
        <h1
          id="admin-forbidden-heading"
          className="ea-display-title font-bold tracking-tight text-ink-primary break-words"
        >
          {copy.forbiddenTitle}
        </h1>
        <p className="ea-reading-width text-ink-secondary break-words">
          {copy.forbiddenDescription}
        </p>
        <div>
          <button
            type="button"
            onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
          >
            {copy.forbiddenBackButton}
          </button>
        </div>
      </section>
    );
  }

  if (loadState.status === 'error') {
    return (
      <ErrorState
        title={copy.errorTitle}
        description={copy.errors[loadState.code]}
        retryLabel={copy.errorRetryLabel}
        onRetry={() => {
          void loadWorkspace();
        }}
      />
    );
  }

  const { lessons, auditLogs } = loadState.data;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="admin-publishing-heading"
        className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <p className="ea-caption font-semibold text-ink-action break-words">
              {copy.eyebrow}
            </p>
            <h1
              id="admin-publishing-heading"
              className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
            >
              {copy.title}
            </h1>
          </div>
          <button
            type="button"
            disabled={isMutating}
            onClick={() => {
              void loadWorkspace();
            }}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {copy.refreshButton}
          </button>
        </div>
        <p className="ea-reading-width text-ink-secondary break-words">
          {copy.description}
        </p>
      </section>

      {actionSuccessMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-control border border-border-success bg-surface-success p-4 font-semibold text-ink-success ea-caption break-words"
        >
          {actionSuccessMessage}
        </div>
      ) : null}

      {actionErrorCode ? (
        <div
          role="alert"
          className="rounded-control border border-border-error bg-surface-error p-4 font-semibold text-ink-error ea-caption break-words"
        >
          {copy.errors[actionErrorCode]}
        </div>
      ) : null}

      <section
        aria-labelledby="admin-lessons-heading"
        className="space-y-4"
      >
        <h2
          id="admin-lessons-heading"
          className="ea-heading font-bold text-ink-primary break-words"
        >
          {copy.lessonsSectionTitle}
        </h2>

        {lessons.length === 0 ? (
          <EmptyState
            title={copy.emptyLessonsTitle}
            description={copy.emptyLessonsDescription}
          />
        ) : (
          <div className="space-y-4">
            {lessons.map((lessonGroup) => (
              <AdminLessonCard
                key={lessonGroup.lesson.id}
                lessonGroup={lessonGroup}
                isBusy={isMutating}
                onCreateDraft={handleCreateDraft}
                onPublishDraft={handlePublishDraft}
              />
            ))}
          </div>
        )}
      </section>

      <AdminContentReportsSection
        loadState={reportsState}
        isGlobalBusy={isMutating}
        onRetry={() => {
          void reloadReports();
        }}
        onResolveReport={handleResolveReport}
      />

      <AdminAuditLogList auditLogs={auditLogs} />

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
