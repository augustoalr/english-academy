import { useState, type FormEvent } from 'react';
import type { AuthErrorCode } from '../../domain/auth';
import {
  validateForgotPasswordForm,
  type AuthFieldErrorCode,
  type ForgotPasswordFieldName,
} from '../../domain/authValidation';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import { AppLink } from '../components/AppLink';
import { FormField } from '../components/FormField';
import { StatusBadge } from '../components/StatusBadge';
import { AuthCardLayout } from './AuthCardLayout';

export interface ForgotPasswordPageProps {
  readonly authService: AuthService;
  readonly origin: string;
  readonly onNavigate: (to: string) => void;
}

export function ForgotPasswordPage({
  authService,
  origin,
  onNavigate,
}: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    Readonly<Partial<Record<ForgotPasswordFieldName, AuthFieldErrorCode>>>
  >({});
  const [formErrorCode, setFormErrorCode] = useState<AuthErrorCode | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrorCode(null);

    const validation = validateForgotPasswordForm({ email });
    if (!validation.isValid || validation.value === null) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await authService.requestPasswordReset({
      email: validation.value.email,
      origin,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setFormErrorCode(result.error.code);
      return;
    }

    setIsSent(true);
  };

  if (isSent) {
    return (
      <AuthCardLayout
        headingId="forgot-sent-heading"
        eyebrow={es.auth.forgotPassword.eyebrow}
        title={es.auth.forgotPassword.sentTitle}
        description={es.auth.forgotPassword.sentDescription}
      >
        <div
          role="status"
          aria-live="polite"
          className="space-y-3 rounded-control border border-border-success bg-surface-success p-4"
        >
          <StatusBadge
            label={es.auth.forgotPassword.sentBadge}
            variant="success"
          />
          <p className="text-ink-primary ea-caption break-words">
            {es.auth.forgotPassword.sentDescription}
          </p>
        </div>

        <AppLink
          to="/login"
          onNavigate={onNavigate}
          className="ea-touch-target inline-flex w-full items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
        >
          {es.auth.forgotPassword.backToLoginLink}
        </AppLink>
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      headingId="forgot-password-heading"
      eyebrow={es.auth.forgotPassword.eyebrow}
      title={es.auth.forgotPassword.title}
      description={es.auth.forgotPassword.description}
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
          id="forgot-email"
          name="email"
          type="email"
          label={es.auth.fields.emailLabel}
          placeholder={es.auth.fields.emailPlaceholder}
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={
            fieldErrors.email ? es.auth.validation[fieldErrors.email] : undefined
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
            ? es.auth.forgotPassword.submittingLabel
            : es.auth.forgotPassword.submitLabel}
        </button>
      </form>

      <p className="border-t border-border-subtle pt-4 text-center ea-caption">
        <AppLink
          to="/login"
          onNavigate={onNavigate}
          className="font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
        >
          {es.auth.forgotPassword.backToLoginLink}
        </AppLink>
      </p>
    </AuthCardLayout>
  );
}
