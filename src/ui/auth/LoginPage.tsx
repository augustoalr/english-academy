import { useState, type FormEvent } from 'react';
import type { AuthErrorCode, SignedInSession } from '../../domain/auth';
import {
  validateLoginForm,
  type AuthFieldErrorCode,
  type LoginFieldName,
} from '../../domain/authValidation';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import { AppLink } from '../components/AppLink';
import { FormField } from '../components/FormField';
import { AuthCardLayout } from './AuthCardLayout';

export interface LoginPageProps {
  readonly authService: AuthService;
  readonly onNavigate: (to: string) => void;
  readonly onAuthenticated: (session: SignedInSession) => void;
  readonly onProfileLoadFailed: () => void;
}

export function LoginPage({
  authService,
  onNavigate,
  onAuthenticated,
  onProfileLoadFailed,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    Readonly<Partial<Record<LoginFieldName, AuthFieldErrorCode>>>
  >({});
  const [formErrorCode, setFormErrorCode] = useState<AuthErrorCode | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrorCode(null);

    const validation = validateLoginForm({ email, password });
    if (!validation.isValid || validation.value === null) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await authService.signIn(validation.value);
    setIsSubmitting(false);

    if (!result.ok) {
      if (result.error.code === 'PROFILE_LOAD_FAILED') {
        onProfileLoadFailed();
        return;
      }
      setFormErrorCode(result.error.code);
      return;
    }

    onAuthenticated(result.data);
  };

  return (
    <AuthCardLayout
      headingId="login-heading"
      eyebrow={es.auth.login.eyebrow}
      title={es.auth.login.title}
      description={es.auth.login.description}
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
          id="login-email"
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

        <FormField
          id="login-password"
          name="password"
          type="password"
          label={es.auth.fields.passwordLabel}
          autoComplete="current-password"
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

        <div className="flex justify-end">
          <AppLink
            to="/forgot-password"
            onNavigate={onNavigate}
            className="font-semibold text-ink-action underline underline-offset-4 ea-caption hover:text-action-primary-hover"
          >
            {es.auth.login.forgotPasswordLink}
          </AppLink>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="ea-touch-target inline-flex w-full items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting
            ? es.auth.login.submittingLabel
            : es.auth.login.submitLabel}
        </button>
      </form>

      <p className="border-t border-border-subtle pt-4 text-center text-ink-secondary ea-caption break-words">
        {es.auth.login.noAccountPrompt}{' '}
        <AppLink
          to="/register"
          onNavigate={onNavigate}
          className="font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
        >
          {es.auth.login.registerLink}
        </AppLink>
      </p>
    </AuthCardLayout>
  );
}
