import type { CefrLevelId } from '../../domain/catalog';
import type {
  ReviewPriority,
  VocabularyFilterCriteria,
  VocabularyLevelFilter,
  VocabularyPriorityFilter,
} from '../../domain/vocabularyBank';
import { es } from '../../i18n/es';
import { SearchIcon } from '../components/Icons';

export interface VocabularyFilterControlsProps {
  readonly criteria: VocabularyFilterCriteria;
  readonly filteredCount: number;
  readonly totalCount: number;
  readonly onQueryChange: (query: string) => void;
  readonly onLevelChange: (levelId: VocabularyLevelFilter) => void;
  readonly onPriorityChange: (priority: VocabularyPriorityFilter) => void;
}

const LEVEL_OPTIONS: readonly {
  readonly value: VocabularyLevelFilter;
  readonly label: string;
}[] = [
  { value: 'ALL', label: es.vocabulary.levelAllLabel },
  { value: 'A1' satisfies CefrLevelId, label: 'A1' },
  { value: 'A2' satisfies CefrLevelId, label: 'A2' },
  { value: 'B1' satisfies CefrLevelId, label: 'B1' },
];

const PRIORITY_OPTIONS: readonly {
  readonly value: VocabularyPriorityFilter;
  readonly label: string;
}[] = [
  { value: 'all', label: es.vocabulary.priorityAllLabel },
  {
    value: 'high' satisfies ReviewPriority,
    label: es.vocabulary.priorityLabels.high,
  },
  {
    value: 'medium' satisfies ReviewPriority,
    label: es.vocabulary.priorityLabels.medium,
  },
  {
    value: 'low' satisfies ReviewPriority,
    label: es.vocabulary.priorityLabels.low,
  },
];

function getFilterButtonClass(isActive: boolean): string {
  return isActive
    ? 'ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-action-primary bg-action-primary px-3.5 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover'
    : 'ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover';
}

export function VocabularyFilterControls({
  criteria,
  filteredCount,
  totalCount,
  onQueryChange,
  onLevelChange,
  onPriorityChange,
}: VocabularyFilterControlsProps) {
  const copy = es.vocabulary;
  const termUnitLabel =
    totalCount === 1 ? copy.resultsCountSingular : copy.resultsCountPlural;

  return (
    <section
      aria-label={copy.searchLabel}
      className="space-y-5 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card sm:p-6"
    >
      <div className="space-y-2">
        <label
          htmlFor="vocabulary-search-input"
          className="block ea-caption font-semibold text-ink-primary break-words"
        >
          {copy.searchLabel}
        </label>
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-3.5 inline-flex items-center text-ink-muted">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            id="vocabulary-search-input"
            type="search"
            value={criteria.query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={copy.searchPlaceholder}
            className="ea-touch-target w-full min-w-0 rounded-control border border-border-control bg-surface-page py-2.5 pr-4 pl-10 text-ink-primary placeholder:text-ink-muted"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="ea-caption font-semibold text-ink-secondary break-words">
            {copy.levelFilterLabel}
          </p>
          <div
            role="group"
            aria-label={copy.levelFilterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            {LEVEL_OPTIONS.map((option) => {
              const isSelected = criteria.levelId === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onLevelChange(option.value)}
                  className={getFilterButtonClass(isSelected)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 space-y-2">
          <p className="ea-caption font-semibold text-ink-secondary break-words">
            {copy.priorityFilterLabel}
          </p>
          <div
            role="group"
            aria-label={copy.priorityFilterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            {PRIORITY_OPTIONS.map((option) => {
              const isSelected = criteria.priority === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onPriorityChange(option.value)}
                  className={getFilterButtonClass(isSelected)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-3">
        <p
          role="status"
          aria-live="polite"
          className="ea-caption font-semibold text-ink-secondary break-words"
        >
          {`${copy.resultsCountPrefix} ${filteredCount} ${copy.resultsCountOf} ${totalCount} ${termUnitLabel}`}
        </p>
      </div>
    </section>
  );
}
