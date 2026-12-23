import {
  PRIVACY_ROUTE,
  PRIVATE_HOME_ROUTE,
  TERMS_ROUTE,
  type PublicLegalRoute,
} from '../../domain/authRoutes';
import { es } from '../../i18n/es';
import { AppLink } from '../components/AppLink';
import { StatusBadge } from '../components/StatusBadge';

export interface LegalDocumentViewProps {
  readonly route: PublicLegalRoute;
  readonly isAuthenticated: boolean;
  readonly onNavigate: (to: string) => void;
}

export function LegalDocumentView({
  route,
  isAuthenticated,
  onNavigate,
}: LegalDocumentViewProps) {
  const isPrivacy = route === PRIVACY_ROUTE;
  const documentCopy = isPrivacy ? es.legal.privacy : es.legal.terms;
  const siblingRoute = isPrivacy ? TERMS_ROUTE : PRIVACY_ROUTE;
  const siblingLabel = isPrivacy
    ? es.legal.switchToTermsLabel
    : es.legal.switchToPrivacyLabel;
  const backRoute = isAuthenticated ? PRIVATE_HOME_ROUTE : '/login';
  const backLabel = isAuthenticated
    ? es.legal.backToDashboardLabel
    : es.legal.backToLoginLabel;

  return (
    <article
      aria-labelledby="legal-document-heading"
      className="mx-auto w-full max-w-3xl space-y-6"
    >
      <header className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-ink-action ea-caption break-words">
            {documentCopy.eyebrow}
          </p>
          <StatusBadge label={es.legal.draftBadge} variant="warning" />
        </div>

        <h1
          id="legal-document-heading"
          className="font-bold tracking-tight text-ink-primary ea-display-title ea-reading-width break-words"
        >
          {documentCopy.title}
        </h1>

        <p className="text-ink-secondary ea-reading-width break-words">
          {documentCopy.description}
        </p>

        <div
          role="note"
          className="rounded-control border border-border-warning bg-surface-warning p-4 text-ink-warning ea-caption ea-reading-width break-words"
        >
          {es.legal.draftNotice}
        </div>
      </header>

      <div className="space-y-4">
        {documentCopy.sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <h2
              id={section.id}
              className="font-bold text-ink-primary ea-heading break-words"
            >
              {section.title}
            </h2>

            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-ink-secondary ea-reading-width break-words"
              >
                {paragraph}
              </p>
            ))}

            {section.items.length > 0 ? (
              <ul className="list-disc space-y-2 pl-5 text-ink-secondary ea-reading-width break-words">
                {section.items.map((item) => (
                  <li key={item} className="break-words">
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <nav
        aria-label={es.legal.documentNavLabel}
        className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-subtle bg-surface-card p-4 shadow-card"
      >
        <AppLink
          to={backRoute}
          onNavigate={onNavigate}
          className="ea-touch-target inline-flex items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
        >
          {backLabel}
        </AppLink>

        <AppLink
          to={siblingRoute}
          onNavigate={onNavigate}
          className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {siblingLabel}
        </AppLink>
      </nav>
    </article>
  );
}
