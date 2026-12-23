import type { AdminAuditLogEntry } from '../../domain/adminPublishing';
import { es } from '../../i18n/es';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';

export interface AdminAuditLogListProps {
  readonly auditLogs: readonly AdminAuditLogEntry[];
}

function formatAuditDate(isoDate: string): string {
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

function extractVersionNumber(metadata: Readonly<Record<string, unknown>>): number | null {
  const candidate =
    metadata.published_version_number ?? metadata.version_number;
  return typeof candidate === 'number' && Number.isInteger(candidate)
    ? candidate
    : null;
}

function extractNote(metadata: Readonly<Record<string, unknown>>): string | null {
  const candidate = metadata.reason_es ?? metadata.change_note_es;
  return typeof candidate === 'string' && candidate.trim().length > 0
    ? candidate.trim()
    : null;
}

export function AdminAuditLogList({ auditLogs }: AdminAuditLogListProps) {
  const copy = es.adminPublishing.auditLogs;

  return (
    <section
      aria-labelledby="admin-audit-logs-heading"
      className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
    >
      <h2
        id="admin-audit-logs-heading"
        className="ea-heading font-bold text-ink-primary break-words"
      >
        {copy.sectionTitle}
      </h2>

      {auditLogs.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDescription}
        />
      ) : (
        <ul className="space-y-3">
          {auditLogs.map((entry) => {
            const versionNumber = extractVersionNumber(entry.metadata);
            const note = extractNote(entry.metadata);
            const badgeVariant =
              entry.action === 'publish_lesson_version' ? 'success' : 'neutral';

            return (
              <li
                key={entry.id}
                className="space-y-2 rounded-control border border-border-subtle bg-surface-subtle p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge
                    label={copy.actions[entry.action]}
                    variant={badgeVariant}
                  />
                  <span className="ea-caption text-ink-muted break-words">
                    {`${copy.dateLabel} ${formatAuditDate(entry.created_at)}`}
                  </span>
                </div>

                <div className="space-y-1 ea-caption text-ink-secondary break-words">
                  <p>
                    <span className="font-semibold text-ink-primary">
                      {copy.lessonLabel}{' '}
                    </span>
                    {entry.lesson_id}
                    {versionNumber !== null
                      ? ` · ${copy.versionLabel} ${es.adminPublishing.versionPrefix}${versionNumber}`
                      : ''}
                  </p>
                  <p className="break-all">
                    <span className="font-semibold text-ink-primary">
                      {copy.actorLabel}{' '}
                    </span>
                    {entry.actor_user_id}
                  </p>
                  {note ? (
                    <p>
                      <span className="font-semibold text-ink-primary">
                        {copy.noteLabel}{' '}
                      </span>
                      {note}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
