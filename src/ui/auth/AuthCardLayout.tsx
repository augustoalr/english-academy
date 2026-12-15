import type { ReactNode } from 'react';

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
      className="mx-auto w-full max-w-md space-y-6 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
    >
      <header className="space-y-2 min-w-0">
        <p className="font-semibold text-ink-action ea-caption break-words">
          {eyebrow}
        </p>
        <h1
          id={headingId}
          className="font-bold tracking-tight text-ink-primary ea-display-title break-words"
        >
          {title}
        </h1>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {description}
        </p>
      </header>

      {children}
    </section>
  );
}
