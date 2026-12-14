import type { BackendReadinessSnapshot } from '../domain/appStatus';
import { es } from '../i18n/es';
import { ConnectionStatusCard } from './components/ConnectionStatusCard';
import { StatePreviewSection } from './components/StatePreviewSection';
import { TypographySampleCard } from './components/TypographySampleCard';

export interface AppShellProps {
  readonly readiness: BackendReadinessSnapshot;
}

export function AppShell({ readiness }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-page text-ink-primary">
      <a href="#main-content" className="ea-skip-link">
        {es.brand.skipToContent}
      </a>

      <header className="border-b border-border-subtle bg-surface-navy text-ink-on-dark">
        <div className="ea-container flex flex-wrap items-center justify-between gap-2 py-4">
          <div className="min-w-0">
            <p className="font-bold tracking-tight ea-heading break-words">
              {es.brand.name}
            </p>
            <p className="ea-caption opacity-90 break-words">
              {es.brand.tagline}
            </p>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="ea-container flex-1 space-y-6 py-8"
      >
        <section
          aria-labelledby="pilot-hero-heading"
          className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
        >
          <p className="font-semibold text-ink-action ea-caption break-words">
            {es.hero.eyebrow}
          </p>
          <h1
            id="pilot-hero-heading"
            className="font-bold tracking-tight text-ink-primary ea-display-title ea-reading-width break-words"
          >
            {es.hero.title}
          </h1>
          <p className="text-ink-secondary ea-reading-width break-words">
            {es.hero.description}
          </p>

          <dl
            aria-label={es.hero.highlightsLabel}
            className="grid gap-3 pt-2 sm:grid-cols-3"
          >
            {es.hero.highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-control border border-border-subtle bg-surface-subtle p-3 min-w-0"
              >
                <dt className="font-semibold text-ink-muted ea-caption break-words">
                  {item.label}
                </dt>
                <dd className="mt-1 font-semibold text-ink-primary ea-caption break-words">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <ConnectionStatusCard readiness={readiness} />
        <TypographySampleCard />
        <StatePreviewSection />
      </main>

      <footer className="border-t border-border-subtle bg-surface-card">
        <div className="ea-container space-y-1 py-6">
          <p className="font-medium text-ink-primary ea-caption break-words">
            {es.footer.pilotNotice}
          </p>
          <p className="text-ink-muted ea-caption break-words">
            {es.footer.architectureNote}
          </p>
        </div>
      </footer>
    </div>
  );
}
