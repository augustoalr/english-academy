import { useState, type FormEvent } from 'react';
import type { AuthErrorCode, AuthSessionStatus } from '../../domain/auth';
import {
  validateResetPasswordForm,
  type AuthFieldErrorCode,
  type ResetPasswordFieldName,
} from '../../domain/authValidation';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import { AppLink } from '../components/AppLink';
import { ErrorState } from '../components/ErrorState';
import { FormField } from '../components/FormField';
import { LoadingState } from '../components/LoadingState';
import { AuthCardLayout } from './AuthCardLayout';

export interface ResetPasswordPageProps {
  readonly authService: AuthService;
  readonly sessionStatus: AuthSessionStatus;
  readonly onNavigate: (to: string) => void;
  readonly onPasswordUpdated: () => Promise<void>;
}

export function ResetPasswordPage({
  authService,
  sessionStatus,
  onNavigate,
  onPasswordUpdated,
}: ResetPasswordPageProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    Readonly<Partial<Record<ResetPasswordFieldName, AuthFieldErrorCode>>>
  >({});
  const [formErrorCode, setFormErrorCode] = useState<AuthErrorCode | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (sessionStatus === 'loading') {
    return (
      <div className="mx-auto w-full max-w-md">
        <LoadingState
          title={es.auth.sessionLoading.title}
          description={es.auth.sessionLoading.description}
        />
      </div>
    );
  }

  if (sessionStatus !== 'recovery') {
    return (
      <div className="mx-auto w-full max-w-md space-y-4">
        <ErrorState
          title={es.auth.resetPassword.invalidSessionTitle}
          description={es.auth.resetPassword.invalidSessionDescription}
        />
        <div className="flex flex-wrap items-center gap-3">
          <AppLink
            to="/forgot-password"
            onNavigate={onNavigate}
            className="ea-touch-target inline-flex items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
          >
            {es.auth.resetPassword.requestNewLinkLabel}
          </AppLink>
          <AppLink
            to="/login"
            onNavigate={onNavigate}
            className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
          >
            {es.auth.resetPassword.backToLoginLink}
          </AppLink>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrorCode(null);

    const validation = validateResetPasswordForm({ password, confirmPassword });
    if (!validation.isValid || validation.value === null) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await authService.updatePassword(validation.value);
    if (!result.ok) {
      setIsSubmitting(false);
      setFormErrorCode(result.error.code);
      return;
    }

    await onPasswordUpdated();
    setIsSubmitting(false);
  };

  return (
    <AuthCardLayout
      headingId="reset-password-heading"
      eyebrow={es.auth.resetPassword.eyebrow}
      title={es.auth.resetPassword.title}
      description={es.auth.resetPassword.description}
    >
      {formErrorCode ? (
        <div
          role="alert"
          className="rounded-control border border-border-error bg-surface-error p-3.5 text-ink-error ea-caption break-words"
        >
          {es.auth.errors[formErrorCode]}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="reset-password"
          name="password"
          type="password"
          label={es.auth.fields.newPasswordLabel}
          hint={es.auth.fields.passwordHint}
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={
            fieldErrors.password
              ? es.auth.validation[fieldErrors.password]
              : undefined
          }
          required
          disabled={isSubmitting}
        />

        <FormField
          id="reset-confirm-password"
          name="confirmPassword"
          type="password"
          label={es.auth.fields.confirmNewPasswordLabel}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={
            fieldErrors.confirmPassword
              ? es.auth.validation[fieldErrors.confirmPassword]
              : undefined
          }
          required
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="ea-touch-target inline-flex w-full items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting
            ? es.auth.resetPassword.submittingLabel
            : es.auth.resetPassword.submitLabel}
        </button>
      </form>
    </AuthCardLayout>
  );
}
