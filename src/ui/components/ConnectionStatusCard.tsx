import type { BackendReadinessSnapshot } from '../../domain/appStatus';
import { es } from '../../i18n/es';
import { StatusBadge } from './StatusBadge';

export interface ConnectionStatusCardProps {
  readonly readiness: BackendReadinessSnapshot;
}

export function ConnectionStatusCard({ readiness }: ConnectionStatusCardProps) {
  const isConfigured = readiness.isConfigured;

  const title = isConfigured
    ? es.connection.configuredTitle
    : readiness.hasInvalidUrl
      ? es.connection.invalidUrlTitle
      : es.connection.unconfiguredTitle;

  const description = isConfigured
    ? es.connection.configuredDescription
    : readiness.hasInvalidUrl
      ? es.connection.invalidUrlDescription
      : es.connection.unconfiguredDescription;

  return (
    <section
      aria-labelledby="connection-status-heading"
      className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="connection-status-heading"
          className="font-semibold text-ink-primary ea-heading break-words"
        >
          {es.connection.sectionTitle}
        </h2>
        <StatusBadge
          label={
            isConfigured
              ? es.connection.configuredBadge
              : es.connection.unconfiguredBadge
          }
          variant={isConfigured ? 'success' : 'warning'}
        />
      </div>

      <div className="space-y-2 min-w-0">
        <p className="font-semibold text-ink-primary ea-subheading break-words">
          {title}
        </p>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {description}
        </p>
      </div>

      {!isConfigured && readiness.missingVariables.length > 0 ? (
        <div className="rounded-control border border-border-subtle bg-surface-subtle p-3">
          <p className="font-semibold text-ink-primary ea-caption break-words">
            {es.connection.missingVariablesLabel}
          </p>
          <ul className="mt-1 list-disc pl-5 text-ink-secondary ea-caption">
            {readiness.missingVariables.map((variableName) => (
              <li key={variableName} className="break-all">
                <code>{variableName}</code>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
