import type {
  CatalogLevelDashboardOverview,
  CefrLevelId,
} from '../../domain/catalog';
import { es } from '../../i18n/es';
import { LayersIcon, LockIcon } from '../components/Icons';

export interface LevelSelectorBarProps {
  readonly levels: readonly CatalogLevelDashboardOverview[];
  readonly selectedLevelId: CefrLevelId;
  readonly onSelectLevel: (levelId: CefrLevelId) => void;
}

export function LevelSelectorBar({
  levels,
  selectedLevelId,
  onSelectLevel,
}: LevelSelectorBarProps) {
  const copy = es.catalog.dashboard;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <LayersIcon className="h-4 w-4 text-ink-on-dark-muted" />
        <p className="ea-caption font-semibold text-ink-on-dark-muted break-words">
          {copy.levelSelectorHeading}
        </p>
      </div>

      <div
        role="group"
        aria-label={copy.levelSelectorAriaLabel}
        className="flex flex-wrap items-center gap-2"
      >
        {levels.map((overview) => {
          const isSelected = overview.level.id === selectedLevelId;
          const isLocked = overview.isLocked === true;
          const progressText = `${overview.completedLessonsCount} ${copy.levelProgressSeparator} ${overview.publishedLessonsCount}`;

          return (
            <button
              key={overview.level.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectLevel(overview.level.id)}
              className={
                isSelected
                  ? 'ea-touch-target inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border border-action-on-dark bg-action-on-dark px-3.5 py-2 ea-caption font-semibold text-ink-on-dark-action transition-colors hover:bg-action-on-dark-hover'
                  : 'ea-touch-target inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border border-border-navy bg-surface-navy-pill px-3.5 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-surface-navy-elevated'
              }
            >
              {isLocked ? (
                <LockIcon className="h-3.5 w-3.5 shrink-0" />
              ) : null}
              <span className="min-w-0 break-words">
                {overview.level.titleEs}
                {isLocked ? (
                  <span className="sr-only">{` ${copy.levelLockedSrLabel}`}</span>
                ) : null}
              </span>
              <span
                className={
                  isSelected
                    ? 'shrink-0 rounded-pill border border-border-subtle bg-surface-english px-2 py-0.5 ea-caption font-semibold text-ink-action'
                    : 'shrink-0 rounded-pill border border-border-navy bg-surface-navy-elevated px-2 py-0.5 ea-caption font-semibold text-ink-on-dark-muted'
                }
              >
                {progressText}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
