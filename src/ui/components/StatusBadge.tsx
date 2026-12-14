export type StatusBadgeVariant = 'success' | 'warning' | 'error' | 'neutral';

export interface StatusBadgeProps {
  readonly label: string;
  readonly variant: StatusBadgeVariant;
}

const VARIANT_STYLES: Readonly<Record<StatusBadgeVariant, string>> = {
  success:
    'bg-surface-success text-ink-success border-border-success',
  warning:
    'bg-surface-warning text-ink-warning border-border-warning',
  error:
    'bg-surface-error text-ink-error border-border-error',
  neutral:
    'bg-surface-subtle text-ink-primary border-border-control',
};

const VARIANT_MARKERS: Readonly<Record<StatusBadgeVariant, string>> = {
  success: '✓',
  warning: '!',
  error: '×',
  neutral: '•',
};

export function StatusBadge({ label, variant }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-pill border px-3 py-1 font-semibold ea-caption break-words ${VARIANT_STYLES[variant]}`}
    >
      <span aria-hidden="true" className="shrink-0 font-bold">
        {VARIANT_MARKERS[variant]}
      </span>
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
}
