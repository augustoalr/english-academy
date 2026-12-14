import { es } from '../../i18n/es';

export function TypographySampleCard() {
  return (
    <section
      aria-labelledby="typography-sample-heading"
      className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card"
    >
      <div className="space-y-1 min-w-0">
        <h2
          id="typography-sample-heading"
          className="font-semibold text-ink-primary ea-heading break-words"
        >
          {es.typographySample.sectionTitle}
        </h2>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {es.typographySample.sectionDescription}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-control border-l-4 border-border-accent bg-surface-english p-4 min-w-0">
          <p className="font-semibold text-ink-action ea-caption break-words">
            {es.typographySample.englishLabel}
          </p>
          <p
            lang="en"
            className="text-ink-primary ea-english-example break-words"
          >
            {es.typographySample.englishPhrase}
          </p>
          <p className="text-ink-secondary ea-caption break-words">
            <strong className="font-semibold text-ink-primary">
              {es.typographySample.ukNoteLabel}:{' '}
            </strong>
            {es.typographySample.ukNoteText}
          </p>
        </div>

        <div className="space-y-2 rounded-control border border-border-subtle bg-surface-subtle p-4 min-w-0">
          <p className="font-semibold text-ink-primary ea-caption break-words">
            {es.typographySample.spanishLabel}
          </p>
          <p className="text-ink-secondary ea-caption ea-reading-width break-words">
            {es.typographySample.spanishExplanation}
          </p>
        </div>
      </div>
    </section>
  );
}
