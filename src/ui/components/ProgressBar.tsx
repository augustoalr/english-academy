export type ProgressBarVariant = 'primary' | 'success';

export interface ProgressBarProps {
  readonly id?: string;
  readonly label: string;
  readonly valueText: string;
  readonly value: number;
  readonly max: number;
  readonly variant?: ProgressBarVariant;
  readonly className?: string;
}

export function ProgressBar({
  id,
  label,
  valueText,
  value,
  max,
  variant = 'primary',
  className,
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 1;
  const clampedValue = Number.isFinite(value)
    ? Math.min(Math.max(0, value), safeMax)
    : 0;
  const displayValue = max > 0 ? clampedValue : 0;

  const progressClass =
    variant === 'success' ? 'ea-progress ea-progress-success' : 'ea-progress';

  return (
    <div className={`min-w-0 space-y-1.5 ${className ?? ''}`.trim()}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label
          htmlFor={id}
          className="ea-caption font-medium text-ink-secondary break-words"
        >
          {label}
        </label>
        <span className="ea-caption font-semibold text-ink-primary break-words">
          {valueText}
        </span>
      </div>
      <progress
        id={id}
        value={displayValue}
        max={safeMax}
        aria-label={id ? undefined : label}
        aria-valuetext={valueText}
        className={progressClass}
      />
    </div>
  );
}
