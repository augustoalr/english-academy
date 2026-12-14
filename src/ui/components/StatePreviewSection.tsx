import { useState } from 'react';
import type { PreviewableState } from '../../domain/appStatus';
import { es } from '../../i18n/es';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';
import { StatusBadge } from './StatusBadge';

const STATE_OPTIONS: readonly PreviewableState[] = [
  'ready',
  'loading',
  'error',
  'empty',
];

export function StatePreviewSection() {
  const [selectedState, setSelectedState] = useState<PreviewableState>('ready');
  const [retryCount, setRetryCount] = useState<number>(0);

  const handleRetry = () => {
    setRetryCount((current) => current + 1);
  };

  return (
    <section
      aria-labelledby="state-preview-heading"
      className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
    >
      <div className="space-y-1 min-w-0">
        <h2
          id="state-preview-heading"
          className="font-semibold text-ink-primary ea-heading break-words"
        >
          {es.statePreview.sectionTitle}
        </h2>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {es.statePreview.sectionDescription}
        </p>
      </div>

      <div
        role="group"
        aria-label={es.statePreview.controlsLabel}
        className="flex flex-wrap gap-2"
      >
        {STATE_OPTIONS.map((stateOption) => {
          const isActive = selectedState === stateOption;
          return (
            <button
              key={stateOption}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedState(stateOption)}
              className={`ea-touch-target inline-flex items-center justify-center rounded-control border px-3.5 py-2 font-semibold ea-caption transition-colors cursor-pointer ${
                isActive
                  ? 'border-action-primary bg-action-primary text-ink-on-dark'
                  : 'border-border-control bg-action-secondary text-ink-primary hover:bg-action-secondary-hover'
              }`}
            >
              {es.statePreview.options[stateOption]}
            </button>
          );
        })}
      </div>

      <div>
        {selectedState === 'ready' ? (
          <div className="space-y-2 rounded-card border border-border-success bg-surface-success p-5">
            <StatusBadge
              label={es.statePreview.readyBadge}
              variant="success"
            />
            <h3 className="font-semibold text-ink-primary ea-subheading break-words">
              {es.statePreview.readyTitle}
            </h3>
            <p className="text-ink-secondary ea-caption ea-reading-width break-words">
              {es.statePreview.readyDescription}
            </p>
          </div>
        ) : null}

        {selectedState === 'loading' ? (
          <LoadingState
            title={es.statePreview.loadingTitle}
            description={es.statePreview.loadingDescription}
          />
        ) : null}

        {selectedState === 'error' ? (
          <ErrorState
            title={es.statePreview.errorTitle}
            description={es.statePreview.errorDescription}
            onRetry={handleRetry}
            footnote={
              retryCount > 0
                ? `${es.statePreview.errorRetryCountLabel} ${String(retryCount)}`
                : undefined
            }
          />
        ) : null}

        {selectedState === 'empty' ? (
          <EmptyState
            title={es.statePreview.emptyTitle}
            description={es.statePreview.emptyDescription}
            actionLabel={es.statePreview.emptyActionLabel}
            onAction={() => setSelectedState('ready')}
          />
        ) : null}
      </div>
    </section>
  );
}
