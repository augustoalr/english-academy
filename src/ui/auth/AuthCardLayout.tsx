import type { ReactNode } from 'react';
import { GraduationCapIcon } from '../components/Icons';

export interface AuthCardLayoutProps {
  readonly headingId: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
}

export function AuthCardLayout({
  headingId,
  eyebrow,
  title,
  description,
  children,
}: AuthCardLayoutProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto w-full max-w-md space-y-6 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-elevated sm:p-8"
    >
      <header className="min-w-0 space-y-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-surface-navy text-ink-on-dark">
          <GraduationCapIcon className="h-5 w-5" />
        </span>

        <div className="space-y-1.5">
          <p className="ea-caption font-semibold text-ink-action break-words">
            {eyebrow}
          </p>
          <h1
            id={headingId}
            className="ea-display-title font-bold tracking-tight text-ink-primary break-words"
          >
            {title}
          </h1>
          <p className="ea-caption ea-reading-width text-ink-secondary break-words">
            {description}
          </p>
        </div>
      </header>

      {children}
    </section>
  );
}
