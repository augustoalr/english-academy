import { PRIVACY_ROUTE, TERMS_ROUTE } from '../../domain/authRoutes';
import { es } from '../../i18n/es';
import { AppLink } from '../components/AppLink';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  GraduationCapIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from '../components/Icons';

export interface PublicLandingViewProps {
  readonly onNavigate: (to: string) => void;
}

const PILLAR_ICONS = {
  'spanish-explanations': BookOpenIcon,
  'server-practice': ShieldCheckIcon,
  'smart-review': RefreshIcon,
} as const;

export function PublicLandingView({ onNavigate }: PublicLandingViewProps) {
  const { hero, pillars, cycle, transparency } = es.landing;

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="public-landing-heading"
        className="ea-hero-surface p-6 sm:p-8 lg:p-10"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <div className="inline-flex max-w-full items-center gap-2 rounded-pill border border-border-navy bg-surface-navy-pill px-3.5 py-1.5 ea-caption font-semibold text-ink-on-dark-muted">
              <GraduationCapIcon className="h-4 w-4 text-ink-on-dark" />
              <span className="min-w-0 break-words">{hero.badge}</span>
            </div>

            <h1
              id="public-landing-heading"
              className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-on-dark break-words"
            >
              {hero.title}
            </h1>

            <p className="ea-reading-width text-ink-on-dark-muted break-words">
              {hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <AppLink
                to="/register"
                onNavigate={onNavigate}
                className="ea-touch-target inline-flex items-center justify-center gap-2 rounded-control bg-action-on-dark px-5 py-2.5 font-semibold text-ink-on-dark-action no-underline transition-colors hover:bg-action-on-dark-hover"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRightIcon className="h-4 w-4" />
              </AppLink>

              <AppLink
                to="/login"
                onNavigate={onNavigate}
                className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-navy bg-surface-navy-elevated px-5 py-2.5 font-semibold text-ink-on-dark no-underline transition-colors hover:bg-surface-navy-pill"
              >
                {hero.secondaryCta}
              </AppLink>
            </div>
          </div>

          <aside
            aria-label={hero.previewLabel}
            className="min-w-0 space-y-4 rounded-card border border-border-navy bg-surface-navy-elevated p-5 lg:col-span-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="ea-caption font-semibold text-ink-on-dark-muted break-words">
                {hero.previewLabel}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-pill border border-border-navy bg-surface-navy-pill px-2.5 py-0.5 ea-caption font-semibold text-ink-on-dark">
                  {hero.previewUsTag}
                </span>
                <span className="rounded-pill border border-border-navy bg-surface-navy px-2.5 py-0.5 ea-caption font-medium text-ink-on-dark-muted">
                  {hero.previewUkTag}
                </span>
              </div>
            </div>

            <div className="rounded-control border border-border-subtle bg-surface-english p-4 text-ink-primary">
              <p
                lang="en"
                className="ea-english-example font-semibold text-ink-primary break-words"
              >
                {hero.previewExampleEn}
              </p>
            </div>

            <p className="ea-caption text-ink-on-dark-muted break-words">
              {hero.previewNoteEs}
            </p>
          </aside>
        </div>
      </section>

      <section
        aria-labelledby="public-pillars-heading"
        className="space-y-4"
      >
        <div className="space-y-1">
          <p className="ea-caption font-semibold text-ink-action break-words">
            {pillars.eyebrow}
          </p>
          <h2
            id="public-pillars-heading"
            className="ea-heading font-bold text-ink-primary break-words"
          >
            {pillars.title}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {pillars.items.map((item) => {
            const Icon = PILLAR_ICONS[item.id];
            return (
              <article
                key={item.id}
                className="ea-card-interactive min-w-0 space-y-3 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-border-subtle bg-surface-english text-ink-action">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="ea-subheading font-bold text-ink-primary break-words">
                  {item.title}
                </h3>
                <p className="ea-caption text-ink-secondary break-words">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="public-cycle-heading"
        className="space-y-5 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
      >
        <div className="space-y-1">
          <p className="ea-caption font-semibold text-ink-action break-words">
            {cycle.eyebrow}
          </p>
          <h2
            id="public-cycle-heading"
            className="ea-heading font-bold text-ink-primary break-words"
          >
            {cycle.title}
          </h2>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cycle.steps.map((step) => (
            <li
              key={step.number}
              className="min-w-0 space-y-2 rounded-control border border-border-subtle bg-surface-subtle p-4"
            >
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-pill bg-surface-navy ea-caption font-bold text-ink-on-dark">
                  {step.number}
                </span>
                <span className="font-bold text-ink-primary break-words">
                  {step.stage}
                </span>
              </div>
              <p className="ea-caption text-ink-secondary break-words">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="public-transparency-heading"
        className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-success bg-surface-success px-3 py-1 ea-caption font-semibold text-ink-success">
            <ShieldCheckIcon className="h-4 w-4" />
            <span>{transparency.badge}</span>
          </span>
        </div>

        <div className="space-y-2">
          <h2
            id="public-transparency-heading"
            className="ea-heading font-bold text-ink-primary break-words"
          >
            {transparency.title}
          </h2>
          <p className="ea-reading-width text-ink-secondary break-words">
            {transparency.description}
          </p>
        </div>

        <ul className="space-y-2.5">
          {transparency.items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-ink-primary"
            >
              <CheckCircleIcon className="mt-0.5 h-5 w-5 text-ink-success" />
              <span className="min-w-0 ea-caption text-ink-secondary break-words">
                {item}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-4">
          <span className="ea-caption font-medium text-ink-muted break-words">
            {transparency.legalPrompt}
          </span>
          <AppLink
            to={PRIVACY_ROUTE}
            onNavigate={onNavigate}
            className="ea-touch-target inline-flex items-center ea-caption font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
          >
            {es.legal.privacyLinkLabel}
          </AppLink>
          <AppLink
            to={TERMS_ROUTE}
            onNavigate={onNavigate}
            className="ea-touch-target inline-flex items-center ea-caption font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
          >
            {es.legal.termsLinkLabel}
          </AppLink>
        </div>
      </section>
    </div>
  );
}
