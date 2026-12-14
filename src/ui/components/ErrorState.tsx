import { es } from '../../i18n/es';
import { StatusBadge } from './StatusBadge';

export interface ErrorStateProps {
  readonly title?: string;
  readonly description?: string;
  readonly badgeLabel?: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
  readonly footnote?: string;
}

export function ErrorState({
  title = es.states.error.defaultTitle,
  description = es.states.error.defaultDescription,
  badgeLabel = es.states.error.badge,
  retryLabel = es.states.error.defaultRetryLabel,
  onRetry,
  footnote,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="space-y-4 rounded-card border border-border-error bg-surface-error p-5 shadow-card"
    >
      <div className="space-y-2 min-w-0">
        <StatusBadge label={badgeLabel} variant="error" />
        <h3 className="font-semibold text-ink-primary ea-subheading break-words">
          {title}
        </h3>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {description}
        </p>
        {footnote ? (
          <p className="font-medium text-ink-error ea-caption break-words">
            {footnote}
          </p>
        ) : null}
      </div>
      {onRetry ? (
        <div>
          <button
            type="button"
            onClick={onRetry}
            className="ea-touch-target inline-flex items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover cursor-pointer"
          >
            {retryLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
