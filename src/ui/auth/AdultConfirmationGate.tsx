import { useState, type FormEvent } from 'react';
import type {
  AuthErrorCode,
  AuthResult,
  AuthUser,
  UserProfile,
} from '../../domain/auth';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import { StatusBadge } from '../components/StatusBadge';

export interface AdultConfirmationGateProps {
  readonly user: AuthUser;
  readonly authService: AuthService;
  readonly onConfirmed: (profile: UserProfile) => void;
  readonly onSignOut: () => Promise<AuthResult<void>>;
}

export function AdultConfirmationGate({
  user,
  authService,
  onConfirmed,
  onSignOut,
}: AdultConfirmationGateProps) {
  const [checked, setChecked] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorCode(null);

    if (!checked) {
      setValidationError(es.auth.adultGate.checkboxRequiredAlert);
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);
    const result = await authService.confirmAdultMajority(user.id);
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorCode(result.error.code);
      return;
    }

    onConfirmed(result.data);
  };

  const handleSignOutClick = async () => {
    setIsSigningOut(true);
    setErrorCode(null);
    const result = await onSignOut();
    setIsSigningOut(false);
    if (!result.ok) {
      setErrorCode(result.error.code);
    }
  };

  return (
    <section
      aria-labelledby="adult-gate-heading"
      className="mx-auto w-full max-w-lg space-y-5 rounded-card border border-border-warning bg-surface-card p-6 shadow-card"
    >
      <div className="space-y-2 min-w-0">
        <StatusBadge label={es.auth.adultGate.badge} variant="warning" />
        <h1
          id="adult-gate-heading"
          className="font-bold tracking-tight text-ink-primary ea-display-title break-words"
        >
          {es.auth.adultGate.title}
        </h1>
        <p className="text-ink-secondary ea-caption ea-reading-width break-words">
          {es.auth.adultGate.description}
        </p>
      </div>

      {errorCode ? (
        <div
          role="alert"
          className="rounded-control border border-border-error bg-surface-error p-3.5 text-ink-error ea-caption break-words"
        >
          {es.auth.errors[errorCode]}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5 rounded-control border border-border-subtle bg-surface-subtle p-3.5">
          <label
            htmlFor="gate-adult-confirmed"
            className="ea-touch-target flex items-start gap-3 cursor-pointer"
          >
            <input
              id="gate-adult-confirmed"
              type="checkbox"
              checked={checked}
              onChange={(event) => {
                setChecked(event.target.checked);
                if (event.target.checked) {
                  setValidationError(null);
                }
              }}
              disabled={isSubmitting || isSigningOut}
              aria-invalid={validationError ? 'true' : 'false'}
              aria-describedby={
                validationError ? 'gate-adult-confirmed-error' : undefined
              }
              className="mt-1 h-5 w-5 shrink-0 rounded-sm border border-border-control accent-action-primary cursor-pointer"
            />
            <span className="text-ink-primary ea-caption break-words">
              {es.auth.fields.adultCheckboxLabel}
            </span>
          </label>

          {validationError ? (
            <p
              id="gate-adult-confirmed-error"
              role="alert"
              className="font-medium text-ink-error ea-caption break-words"
            >
              {validationError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isSubmitting || isSigningOut}
            className="ea-touch-target inline-flex items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            {isSubmitting
              ? es.auth.adultGate.confirmingButton
              : es.auth.adultGate.confirmButton}
          </button>

          <button
            type="button"
            onClick={() => void handleSignOutClick()}
            disabled={isSubmitting || isSigningOut}
            className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            {es.auth.adultGate.signOutButton}
          </button>
        </div>
      </form>
    </section>
  );
}
