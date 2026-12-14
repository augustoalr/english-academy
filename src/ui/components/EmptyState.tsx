import { es } from '../../i18n/es';
import { StatusBadge } from './StatusBadge';

export interface EmptyStateProps {
  readonly title?: string;
  readonly description?: string;
  readonly badgeLabel?: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

export function EmptyState({
  title = es.states.empty.defaultTitle,
  description = es.states.empty.defaultDescription,
  badgeLabel = es.states.empty.badge,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card">
      <div className="space-y-2 min-w-0">
        <StatusBadge label={badgeLabel} variant="neutral" />
        <h3 className="font-semibold text-ink-primary ea-subheading break-words">
          {title}
        </h3>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {description}
        </p>
      </div>
      {actionLabel && onAction ? (
        <div>
          <button
            type="button"
            onClick={onAction}
            className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
