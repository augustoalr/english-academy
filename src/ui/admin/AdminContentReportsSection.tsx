import { useState } from 'react';
import {
  CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH,
  filterContentReportsByStatus,
  normalizeContentReportText,
  type ContentReportErrorCode,
  type ContentReportFilterStatus,
  type ContentReportRecord,
  type ContentReportResolveStatus,
  type ContentReportResult,
  type ContentReportStatus,
  type ResolveContentReportInput,
} from '../../domain/contentReport';
import { es } from '../../i18n/es';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import {
  StatusBadge,
  type StatusBadgeVariant,
} from '../components/StatusBadge';

export type AdminContentReportsLoadState =
  | { readonly status: 'loading' }
  | {
      readonly status: 'error';
      readonly code: ContentReportErrorCode;
      readonly retryable: boolean;
    }
  | {
      readonly status: 'ready';
      readonly reports: readonly ContentReportRecord[];
    };

export interface AdminContentReportsSectionProps {
  readonly loadState: AdminContentReportsLoadState;
  readonly isGlobalBusy?: boolean;
  readonly onRetry: () => void;
  readonly onResolveReport: (
    input: ResolveContentReportInput,
  ) => Promise<ContentReportResult<ContentReportRecord>>;
}

const FILTER_OPTIONS: readonly ContentReportFilterStatus[] = [
  'all',
  'open',
  'in_review',
  'resolved',
  'dismissed',
];

const STATUS_BADGE_VARIANT: Readonly<
  Record<ContentReportStatus, StatusBadgeVariant>
> = {
  open: 'warning',
  in_review: 'neutral',
  resolved: 'success',
  dismissed: 'neutral',
};

function formatReportDate(isoDate: string): string {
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

export function AdminContentReportsSection({
  loadState,
  isGlobalBusy = false,
  onRetry,
  onResolveReport,
}: AdminContentReportsSectionProps) {
  const copy = es.contentReports;
  const adminCopy = copy.admin;

  const [activeFilter, setActiveFilter] =
    useState<ContentReportFilterStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<
    Readonly<Record<string, string>>
  >({});
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);
  const [actionErrorByReportId, setActionErrorByReportId] = useState<
    Readonly<Record<string, string>>
  >({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleAction = async (
    report: ContentReportRecord,
    nextStatus: ContentReportResolveStatus,
  ) => {
    if (updatingReportId !== null || isGlobalBusy) {
      return;
    }

    const rawDraft = noteDrafts[report.id] ?? report.resolution_note_es ?? '';
    const trimmed = normalizeContentReportText(rawDraft);
    if (trimmed.length > CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH) {
      setActionErrorByReportId((prev) => ({
        ...prev,
        [report.id]: adminCopy.noteTooLongError,
      }));
      setStatusMessage(null);
      return;
    }

    setUpdatingReportId(report.id);
    setActionErrorByReportId((prev) => {
      const next = { ...prev };
      delete next[report.id];
      return next;
    });
    setStatusMessage(null);

    const result = await onResolveReport({
      reportId: report.id,
      status: nextStatus,
      resolutionNoteEs: trimmed.length > 0 ? trimmed : null,
    });

    setUpdatingReportId(null);

    if (!result.ok) {
      setActionErrorByReportId((prev) => ({
        ...prev,
        [report.id]: copy.errors[result.error.code],
      }));
      return;
    }

    setNoteDrafts((prev) => ({
      ...prev,
      [report.id]: result.data.resolution_note_es ?? '',
    }));
    setStatusMessage(
      `${adminCopy.updateSuccessPrefix} ${adminCopy.statuses[result.data.status]} (${result.data.target_id}).`,
    );
  };

  return (
    <section
      aria-labelledby="admin-content-reports-heading"
      className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
    >
      <div className="space-y-1">
        <h2
          id="admin-content-reports-heading"
          className="ea-heading font-bold text-ink-primary break-words"
        >
          {adminCopy.sectionTitle}
        </h2>
        <p className="ea-caption text-ink-secondary break-words">
          {adminCopy.sectionDescription}
        </p>
      </div>

      {loadState.status === 'loading' ? (
        <LoadingState
          title={adminCopy.loadingTitle}
          description={adminCopy.loadingDescription}
        />
      ) : null}

      {loadState.status === 'error' ? (
        <ErrorState
          title={adminCopy.errorTitle}
          description={copy.errors[loadState.code]}
          retryLabel={adminCopy.errorRetryLabel}
          onRetry={onRetry}
        />
      ) : null}

      {loadState.status === 'ready' ? (
        <div className="space-y-4">
          {statusMessage !== null ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-control border border-border-success bg-surface-success p-4 ea-caption font-semibold text-ink-success break-words"
            >
              {statusMessage}
            </div>
          ) : null}

          {loadState.reports.length === 0 ? (
            <EmptyState
              title={adminCopy.emptyTitle}
              description={adminCopy.emptyDescription}
            />
          ) : (
            <>
              <div
                role="group"
                aria-label={adminCopy.filterGroupLabel}
                className="flex flex-wrap gap-2"
              >
                {FILTER_OPTIONS.map((filterOption) => {
                  const isActive = activeFilter === filterOption;
                  const count = filterContentReportsByStatus(
                    loadState.reports,
                    filterOption,
                  ).length;

                  return (
                    <button
                      key={filterOption}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveFilter(filterOption)}
                      className={`ea-touch-target inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control border px-3 py-1.5 ea-caption font-semibold transition-colors ${
                        isActive
                          ? 'border-action-primary bg-action-primary text-ink-on-dark'
                          : 'border-border-control bg-action-secondary text-ink-primary hover:bg-action-secondary-hover'
                      }`}
                    >
                      <span>{adminCopy.filters[filterOption]}</span>
                      <span>{`(${count})`}</span>
                    </button>
                  );
                })}
              </div>

              {(() => {
                const visibleReports = filterContentReportsByStatus(
                  loadState.reports,
                  activeFilter,
                );

                if (visibleReports.length === 0) {
                  return (
                    <EmptyState
                      title={adminCopy.emptyFilterTitle}
                      description={adminCopy.emptyFilterDescription}
                    />
                  );
                }

                return (
                  <ul className="space-y-4">
                    {visibleReports.map((report) => {
                      const isRowUpdating = updatingReportId === report.id;
                      const isDisabled =
                        updatingReportId !== null || isGlobalBusy;
                      const noteValue =
                        noteDrafts[report.id] ??
                        report.resolution_note_es ??
                        '';
                      const rowError = actionErrorByReportId[report.id];
                      const noteFieldId = `report-note-${report.id}`;

                      return (
                        <li
                          key={report.id}
                          className="space-y-4 rounded-control border border-border-subtle bg-surface-subtle p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge
                                label={adminCopy.statuses[report.status]}
                                variant={STATUS_BADGE_VARIANT[report.status]}
                              />
                              <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-card px-2.5 py-0.5 ea-caption font-semibold text-ink-secondary">
                                {copy.categories[report.category]}
                              </span>
                            </div>
                            <span className="ea-caption text-ink-muted break-words">
                              {`${adminCopy.createdAtLabel} ${formatReportDate(report.created_at)}`}
                            </span>
                          </div>

                          <div className="space-y-1.5 ea-caption text-ink-secondary break-words">
                            <p>
                              <span className="font-semibold text-ink-primary">
                                {`${adminCopy.targetLabel} `}
                              </span>
                              {`${adminCopy.targetTypes[report.target_type]} · ${report.target_id} (${adminCopy.unitLabel} ${report.unit_id})`}
                            </p>
                            <p className="rounded-control border border-border-subtle bg-surface-card p-3 text-ink-primary break-words">
                              {report.description_es}
                            </p>
                            <p className="break-all text-ink-muted">
                              <span className="font-semibold text-ink-secondary">
                                {`${adminCopy.reporterLabel} `}
                              </span>
                              {report.reporter_user_id}
                            </p>
                            {report.resolution_note_es !== null ? (
                              <p>
                                <span className="font-semibold text-ink-primary">
                                  {`${adminCopy.currentNoteLabel} `}
                                </span>
                                {report.resolution_note_es}
                              </p>
                            ) : null}
                            {report.resolved_at !== null ? (
                              <p className="break-all text-ink-muted">
                                <span className="font-semibold text-ink-secondary">
                                  {`${adminCopy.resolvedAtLabel} `}
                                </span>
                                {formatReportDate(report.resolved_at)}
                                {report.resolved_by !== null
                                  ? ` · ${adminCopy.resolvedByLabel} ${report.resolved_by}`
                                  : ''}
                              </p>
                            ) : null}
                          </div>

                          <div className="space-y-3 border-t border-border-subtle pt-3">
                            <div className="space-y-1">
                              <label
                                htmlFor={noteFieldId}
                                className="block ea-caption font-semibold text-ink-primary"
                              >
                                {adminCopy.noteInputLabel}
                              </label>
                              <textarea
                                id={noteFieldId}
                                rows={2}
                                value={noteValue}
                                disabled={isDisabled}
                                placeholder={adminCopy.noteInputPlaceholder}
                                onChange={(event) => {
                                  setNoteDrafts((prev) => ({
                                    ...prev,
                                    [report.id]: event.target.value,
                                  }));
                                  if (rowError !== undefined) {
                                    setActionErrorByReportId((prev) => {
                                      const next = { ...prev };
                                      delete next[report.id];
                                      return next;
                                    });
                                  }
                                }}
                                className="w-full rounded-control border border-border-control bg-surface-card p-2.5 ea-caption text-ink-primary placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-60"
                              />
                            </div>

                            {rowError !== undefined ? (
                              <div
                                role="alert"
                                className="rounded-control border border-border-error bg-surface-error p-3 ea-caption font-semibold text-ink-error break-words"
                              >
                                {rowError}
                              </div>
                            ) : null}

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={isDisabled}
                                onClick={() => {
                                  void handleAction(report, 'in_review');
                                }}
                                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isRowUpdating
                                  ? adminCopy.updatingButton
                                  : adminCopy.actionInReview}
                              </button>
                              <button
                                type="button"
                                disabled={isDisabled}
                                onClick={() => {
                                  void handleAction(report, 'resolved');
                                }}
                                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-3 py-1.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isRowUpdating
                                  ? adminCopy.updatingButton
                                  : adminCopy.actionResolve}
                              </button>
                              <button
                                type="button"
                                disabled={isDisabled}
                                onClick={() => {
                                  void handleAction(report, 'dismissed');
                                }}
                                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-surface-card px-3 py-1.5 ea-caption font-semibold text-ink-secondary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isRowUpdating
                                  ? adminCopy.updatingButton
                                  : adminCopy.actionDismiss}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                );
              })()}
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}
