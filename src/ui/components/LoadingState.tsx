import { es } from '../../i18n/es';

export interface LoadingStateProps {
  readonly title?: string;
  readonly description?: string;
}

export function LoadingState({
  title = es.states.loading.defaultTitle,
  description = es.states.loading.defaultDescription,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex items-start gap-4 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
    >
      <span className="ea-spinner mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-semibold text-ink-primary ea-subheading break-words">
          {title}
        </p>
        {description.length > 0 ? (
          <p className="text-ink-secondary ea-caption ea-reading-width break-words">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
