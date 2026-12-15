export interface FormFieldProps {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly type: 'email' | 'password' | 'text';
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly autoComplete?: string;
  readonly placeholder?: string;
  readonly hint?: string;
  readonly error?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly maxLength?: number;
}

export function FormField({
  id,
  name,
  label,
  type,
  value,
  onChange,
  autoComplete,
  placeholder,
  hint,
  error,
  required = false,
  disabled = false,
  maxLength,
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter((part): part is string => Boolean(part)).join(' ') ||
    undefined;

  return (
    <div className="space-y-1.5 min-w-0">
      <label
        htmlFor={id}
        className="block font-semibold text-ink-primary ea-caption break-words"
      >
        {label}
      </label>

      {hint ? (
        <p
          id={hintId}
          className="text-ink-muted ea-caption break-words"
        >
          {hint}
        </p>
      ) : null}

      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`ea-touch-target block w-full rounded-control border bg-surface-card px-3.5 py-2 text-ink-primary transition-colors placeholder:text-ink-muted disabled:cursor-not-allowed disabled:bg-surface-subtle ${
          error ? 'border-border-error' : 'border-border-control'
        }`}
      />

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="font-medium text-ink-error ea-caption break-words"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
