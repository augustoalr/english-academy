export interface EvidenceSpanCalloutProps {
  readonly isCorrect: boolean;
  readonly evidenceSpan: string | null | undefined;
  readonly label: string;
}

export function EvidenceSpanCallout({
  isCorrect,
  evidenceSpan,
  label,
}: EvidenceSpanCalloutProps) {
  if (!isCorrect || !evidenceSpan) {
    return null;
  }

  return (
    <div className="space-y-1 rounded-control border border-border-subtle border-l-4 border-l-border-accent bg-surface-card p-3">
      <p className="font-semibold text-ink-secondary ea-caption break-words">
        {label}
      </p>
      <blockquote
        lang="en"
        className="m-0 ea-english-example text-ink-primary break-words"
      >
        “{evidenceSpan}”
      </blockquote>
    </div>
  );
}
