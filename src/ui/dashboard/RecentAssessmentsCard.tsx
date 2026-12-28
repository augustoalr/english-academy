import { buildUnitAssessmentPath } from '../../domain/authRoutes';
import type { DashboardRecentAssessment } from '../../domain/catalog';
import { es } from '../../i18n/es';
import { ArrowRightIcon, GraduationCapIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';

export interface RecentAssessmentsCardProps {
  readonly assessments: readonly DashboardRecentAssessment[];
  readonly onNavigate: (to: string) => void;
}

function formatRecentAssessmentDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return iso;
  }
  try {
    return new Intl.DateTimeFormat('es', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(parsed));
  } catch {
    return iso;
  }
}

export function RecentAssessmentsCard({
  assessments,
  onNavigate,
}: RecentAssessmentsCardProps) {
  const copy = es.catalog.dashboard.recentAssessments;
  const visibleAssessments = assessments.slice(0, 5);

  return (
    <section
      aria-labelledby="recent-assessments-heading"
      className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
            <GraduationCapIcon className="h-5 w-5" />
          </span>
          <h2
            id="recent-assessments-heading"
            className="ea-heading font-bold text-ink-primary break-words"
          >
            {copy.title}
          </h2>
        </div>
        <p className="ea-caption text-ink-muted break-words">
          {copy.honestThresholdNote}
        </p>
      </div>

      {visibleAssessments.length === 0 ? (
        <div className="space-y-1.5 rounded-card border border-border-subtle bg-surface-page p-4">
          <p className="ea-caption font-semibold text-ink-primary break-words">
            {copy.emptyTitle}
          </p>
          <p className="ea-caption text-ink-secondary break-words">
            {copy.emptyDescription}
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {visibleAssessments.map((item) => (
            <li
              key={item.attemptId}
              className="ea-card-interactive flex flex-wrap items-center justify-between gap-4 rounded-card border border-border-subtle bg-surface-page p-4 sm:p-5"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-english px-2.5 py-0.5 ea-caption font-semibold text-ink-action">
                    {`${item.levelId} · ${item.unitId}`}
                  </span>
                  <span className="ea-caption font-semibold text-ink-muted">
                    {`${copy.attemptPrefix}${item.attemptNumber}`}
                  </span>
                  <StatusBadge
                    label={
                      item.passed ? copy.passedBadge : copy.inProgressBadge
                    }
                    variant={item.passed ? 'success' : 'warning'}
                  />
                </div>

                <p className="ea-subheading font-bold text-ink-primary break-words">
                  {item.unitTitleEs}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 ea-caption text-ink-secondary">
                  <span className="font-semibold text-ink-primary">
                    {`${item.earnedPoints} / ${item.maxPoints} (${item.scorePercent} %)`}
                  </span>
                  <span>
                    {`${copy.thresholdPrefix} ${item.passThresholdPercent} %`}
                  </span>
                  <span className="text-ink-muted">
                    {formatRecentAssessmentDate(item.submittedAt)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(buildUnitAssessmentPath(item.unitId))}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                <span>{`${copy.openAssessmentPrefix} ${item.unitId}`}</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
