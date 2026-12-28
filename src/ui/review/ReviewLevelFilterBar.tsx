import {
  SMART_REVIEW_LEVEL_FILTERS,
  type SmartReviewLevelFilter,
} from '../../domain/smartReview';
import { es } from '../../i18n/es';

export interface ReviewLevelFilterBarProps {
  readonly selectedLevel: SmartReviewLevelFilter;
  readonly dueCountsByLevel: Readonly<Record<SmartReviewLevelFilter, number>>;
  readonly onSelectLevel: (level: SmartReviewLevelFilter) => void;
}

function getFilterLabel(filter: SmartReviewLevelFilter): string {
  if (filter === 'ALL') {
    return es.smartReview.levelFilter.allLabel;
  }
  return filter;
}

function getButtonClassName(isSelected: boolean): string {
  return isSelected
    ? 'ea-touch-target inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border border-action-primary bg-action-primary px-3.5 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover'
    : 'ea-touch-target inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover';
}

function getCounterBadgeClassName(isSelected: boolean): string {
  return isSelected
    ? 'shrink-0 rounded-pill border border-border-subtle bg-surface-english px-2 py-0.5 ea-caption font-semibold text-ink-action'
    : 'shrink-0 rounded-pill border border-border-control bg-surface-subtle px-2 py-0.5 ea-caption font-semibold text-ink-secondary';
}

export function ReviewLevelFilterBar({
  selectedLevel,
  dueCountsByLevel,
  onSelectLevel,
}: ReviewLevelFilterBarProps) {
  const copy = es.smartReview.levelFilter;

  return (
    <section
      aria-labelledby="review-level-filter-heading"
      className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
    >
      <div className="space-y-1">
        <h2
          id="review-level-filter-heading"
          className="ea-caption font-semibold text-ink-primary break-words"
        >
          {copy.heading}
        </h2>
        <p className="ea-caption text-ink-secondary break-words">
          {copy.dueCountHint}
        </p>
      </div>

      <div
        role="group"
        aria-label={copy.ariaLabel}
        className="flex flex-wrap items-center gap-2"
      >
        {SMART_REVIEW_LEVEL_FILTERS.map((filter) => {
          const isSelected = selectedLevel === filter;
          const label = getFilterLabel(filter);
          const dueCount = dueCountsByLevel[filter];
          const dueUnitLabel =
            dueCount === 1 ? copy.dueCountSrSingular : copy.dueCountSrPlural;

          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectLevel(filter)}
              className={getButtonClassName(isSelected)}
            >
              <span className="min-w-0 break-words">{label}</span>{' '}
              <span className={getCounterBadgeClassName(isSelected)}>
                {dueCount}
                <span className="sr-only">{` ${dueUnitLabel}`}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
