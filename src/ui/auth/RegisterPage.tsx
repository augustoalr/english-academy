import { useState, type FormEvent } from 'react';
import type { AuthErrorCode, SignedInSession } from '../../domain/auth';
import { PRIVACY_ROUTE, TERMS_ROUTE } from '../../domain/authRoutes';
import {
  MAX_DISPLAY_NAME_LENGTH,
  validateRegisterForm,
  type AuthFieldErrorCode,
  type RegisterFieldName,
} from '../../domain/authValidation';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services/authService';
import { AppLink } from '../components/AppLink';
import { FormField } from '../components/FormField';
import { StatusBadge } from '../components/StatusBadge';
import { AuthCardLayout } from './AuthCardLayout';

export interface RegisterPageProps {
  readonly authService: AuthService;
  readonly origin: string;
  readonly onNavigate: (to: string) => void;
  readonly onAuthenticated: (session: SignedInSession) => void;
  readonly onProfileLoadFailed: () => void;
}

export function RegisterPage({
  authService,
  origin,
  onNavigate,
  onAuthenticated,
  onProfileLoadFailed,
}: RegisterPageProps) {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isAdultConfirmed, setIsAdultConfirmed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Readonly<Partial<Record<RegisterFieldName, AuthFieldErrorCode>>>
  >({});
  const [formErrorCode, setFormErrorCode] = useState<AuthErrorCode | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrorCode(null);

    const validation = validateRegisterForm({
      email,
      displayName,
      password,
      confirmPassword,
      isAdultConfirmed,
    });

    if (!validation.isValid || validation.value === null) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await authService.signUp({
      email: validation.value.email,
      password: validation.value.password,
      displayName: validation.value.displayName ?? undefined,
      isAdultConfirmed: validation.value.isAdultConfirmed,
      origin,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      if (result.error.code === 'PROFILE_LOAD_FAILED') {
        onProfileLoadFailed();
        return;
      }
      setFormErrorCode(result.error.code);
      return;
    }

    if (result.data.outcome === 'confirmation_required') {
      setConfirmationSent(true);
      return;
    }

    onAuthenticated({
      user: result.data.user,
      profile: result.data.profile,
    });
  };

  if (confirmationSent) {
    return (
      <AuthCardLayout
        headingId="register-confirmation-heading"
        eyebrow={es.auth.register.eyebrow}
        title={es.auth.register.confirmationTitle}
        description={es.auth.register.confirmationDescription}
      >
        <div
          role="status"
          aria-live="polite"
          className="space-y-4 rounded-control border border-border-success bg-surface-success p-4"
        >
          <StatusBadge
            label={es.auth.register.confirmationBadge}
            variant="success"
          />
          <p className="text-ink-primary ea-caption break-words">
            {es.auth.register.confirmationDescription}
          </p>
        </div>

        <AppLink
          to="/login"
          onNavigate={onNavigate}
          className="ea-touch-target inline-flex w-full items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
        >
          {es.auth.register.backToLoginLink}
        </AppLink>
      </AuthCardLayout>
    );
  }

  const adultErrorId = fieldErrors.isAdultConfirmed
    ? 'register-adult-confirmed-error'
    : undefined;

  return (
    <AuthCardLayout
      headingId="register-heading"
      eyebrow={es.auth.register.eyebrow}
      title={es.auth.register.title}
      description={es.auth.register.description}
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
          id="register-email"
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
          id="register-display-name"
          name="displayName"
          type="text"
          label={es.auth.fields.displayNameLabel}
          placeholder={es.auth.fields.displayNamePlaceholder}
          hint={es.auth.fields.displayNameHint}
          autoComplete="name"
          value={displayName}
          onChange={setDisplayName}
          maxLength={MAX_DISPLAY_NAME_LENGTH + 20}
          error={
            fieldErrors.displayName
              ? es.auth.validation[fieldErrors.displayName]
              : undefined
          }
          disabled={isSubmitting}
        />

        <FormField
          id="register-password"
          name="password"
          type="password"
          label={es.auth.fields.passwordLabel}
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
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          label={es.auth.fields.confirmPasswordLabel}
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

        <div className="space-y-1.5 rounded-control border border-border-subtle bg-surface-subtle p-3.5">
          <label
            htmlFor="register-adult-confirmed"
            className="ea-touch-target flex items-start gap-3 cursor-pointer"
          >
            <input
              id="register-adult-confirmed"
              name="isAdultConfirmed"
              type="checkbox"
              checked={isAdultConfirmed}
              onChange={(event) => setIsAdultConfirmed(event.target.checked)}
              disabled={isSubmitting}
              aria-invalid={fieldErrors.isAdultConfirmed ? 'true' : 'false'}
              aria-describedby={adultErrorId}
              className="mt-1 h-5 w-5 shrink-0 rounded-sm border border-border-control accent-action-primary cursor-pointer"
            />
            <span className="text-ink-primary ea-caption break-words">
              {es.auth.fields.adultCheckboxLabel}
            </span>
          </label>

          {fieldErrors.isAdultConfirmed ? (
            <p
              id={adultErrorId}
              role="alert"
              className="font-medium text-ink-error ea-caption break-words"
            >
              {es.auth.validation[fieldErrors.isAdultConfirmed]}
            </p>
          ) : null}

          <p className="pt-1 text-ink-secondary ea-caption break-words">
            {es.legal.registerConsentPrefix}{' '}
            <AppLink
              to={PRIVACY_ROUTE}
              onNavigate={onNavigate}
              className="font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
            >
              {es.legal.privacyLinkLabel}
            </AppLink>{' '}
            {es.legal.registerConsentConnector}{' '}
            <AppLink
              to={TERMS_ROUTE}
              onNavigate={onNavigate}
              className="font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
            >
              {es.legal.termsLinkLabel}
            </AppLink>{' '}
            {es.legal.registerConsentSuffix}
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="ea-touch-target inline-flex w-full items-center justify-center rounded-control bg-action-primary px-4 py-2.5 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting
            ? es.auth.register.submittingLabel
            : es.auth.register.submitLabel}
        </button>
      </form>

      <p className="border-t border-border-subtle pt-4 text-center text-ink-secondary ea-caption break-words">
        {es.auth.register.hasAccountPrompt}{' '}
        <AppLink
          to="/login"
          onNavigate={onNavigate}
          className="font-semibold text-ink-action underline underline-offset-4 hover:text-action-primary-hover"
        >
          {es.auth.register.loginLink}
        </AppLink>
      </p>
    </AuthCardLayout>
  );
}
