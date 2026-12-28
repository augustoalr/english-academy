import { useEffect, useRef, useState, type FormEvent } from 'react';
import { trimExerciseWhitespace } from '../../domain/answerNormalization';
import type { AuthUser, UserProfile } from '../../domain/auth';
import {
  PRIVACY_ROUTE,
  PRIVATE_HOME_ROUTE,
  TERMS_ROUTE,
} from '../../domain/authRoutes';
import {
  MAX_DISPLAY_NAME_LENGTH,
  normalizeDisplayNameInput,
  type DisplayNameValidationErrorCode,
  type ProfileErrorCode,
} from '../../domain/profile';
import { es } from '../../i18n/es';
import type { ProfileService } from '../../services/profileService';
import { AppLink } from '../components/AppLink';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  UserIcon,
} from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';

export interface ProfileViewProps {
  readonly user: AuthUser;
  readonly profile: UserProfile;
  readonly profileService: ProfileService;
  readonly onProfileUpdated: (profile: UserProfile) => void;
  readonly onNavigate: (to: string) => void;
}

interface ServerErrorState {
  readonly code: ProfileErrorCode;
  readonly retryable: boolean;
}

type SaveActionKind = 'save' | 'clear';
type SuccessKind = 'saved' | 'cleared';

const DISPLAY_NAME_INPUT_ID = 'profile-display-name';
const DISPLAY_NAME_HINT_ID = 'profile-display-name-hint';
const DISPLAY_NAME_COUNTER_ID = 'profile-display-name-counter';
const DISPLAY_NAME_ERROR_ID = 'profile-display-name-error';

export function ProfileView({
  user,
  profile,
  profileService,
  onProfileUpdated,
  onNavigate,
}: ProfileViewProps) {
  const copy = es.profile;
  const isMountedRef = useRef(true);

  const [draftDisplayName, setDraftDisplayName] = useState(
    profile.displayName ?? '',
  );
  const [validationErrorCode, setValidationErrorCode] =
    useState<DisplayNameValidationErrorCode | null>(null);
  const [serverError, setServerError] = useState<ServerErrorState | null>(null);
  const [activeAction, setActiveAction] = useState<SaveActionKind | null>(null);
  const [successKind, setSuccessKind] = useState<SuccessKind | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{
    readonly displayName: string;
    readonly action: SaveActionKind;
  } | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isSaving = activeAction !== null;
  const trimmedLength = trimExerciseWhitespace(draftDisplayName).length;
  const currentValidation = normalizeDisplayNameInput(draftDisplayName);
  const isUnchanged =
    currentValidation.ok && currentValidation.value === profile.displayName;
  const canClearDisplayName =
    profile.displayName !== null || draftDisplayName.length > 0;

  const persistDisplayName = async (
    rawDisplayName: string,
    action: SaveActionKind,
  ) => {
    if (isSaving) {
      return;
    }

    const validation = normalizeDisplayNameInput(rawDisplayName);
    if (!validation.ok) {
      setValidationErrorCode(validation.code);
      setServerError(null);
      setSuccessKind(null);
      return;
    }

    setValidationErrorCode(null);
    setServerError(null);
    setSuccessKind(null);
    setLastAttempt({ displayName: rawDisplayName, action });
    setActiveAction(action);

    const result = await profileService.updateDisplayName({
      userId: user.id,
      displayName: rawDisplayName,
    });

    if (!isMountedRef.current) {
      return;
    }

    setActiveAction(null);

    if (!result.ok) {
      setServerError({
        code: result.error.code,
        retryable: result.error.retryable,
      });
      return;
    }

    setDraftDisplayName(result.data.displayName ?? '');
    setLastAttempt(null);
    setSuccessKind(result.data.displayName === null ? 'cleared' : 'saved');
    onProfileUpdated(result.data);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await persistDisplayName(draftDisplayName, 'save');
  };

  const handleClearDisplayName = async () => {
    if (isSaving) {
      return;
    }

    if (profile.displayName === null) {
      setDraftDisplayName('');
      setValidationErrorCode(null);
      setServerError(null);
      setSuccessKind(null);
      return;
    }

    await persistDisplayName('', 'clear');
  };

  const handleRetry = async () => {
    if (lastAttempt === null) {
      return;
    }
    await persistDisplayName(lastAttempt.displayName, lastAttempt.action);
  };

  const describedBy = [
    DISPLAY_NAME_HINT_ID,
    DISPLAY_NAME_COUNTER_ID,
    validationErrorCode !== null ? DISPLAY_NAME_ERROR_ID : null,
  ]
    .filter((id): id is string => id !== null)
    .join(' ');

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
          className="ea-touch-target inline-flex cursor-pointer items-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>{copy.backToDashboard}</span>
        </button>
      </div>

      <section
        aria-labelledby="profile-page-heading"
        className="ea-hero-surface space-y-3 p-6 sm:p-8"
      >
        <p className="inline-flex max-w-full items-center gap-2 rounded-pill border border-border-navy bg-surface-navy-pill px-3 py-1 ea-caption font-semibold text-ink-on-dark-muted break-words">
          <UserIcon className="h-4 w-4 text-ink-on-dark" />
          <span className="min-w-0 break-words">{copy.eyebrow}</span>
        </p>
        <h1
          id="profile-page-heading"
          className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-on-dark break-words"
        >
          {copy.title}
        </h1>
        <p className="ea-reading-width text-ink-on-dark-muted break-words">
          {copy.description}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="profile-summary-heading"
          className="min-w-0 space-y-5 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
        >
          <h2
            id="profile-summary-heading"
            className="ea-heading font-bold text-ink-primary break-words"
          >
            {copy.summary.sectionTitle}
          </h2>

          <dl className="space-y-4">
            <div className="space-y-1 border-b border-border-subtle pb-4">
              <dt className="ea-caption font-semibold text-ink-muted">
                {copy.summary.emailLabel}
              </dt>
              <dd className="font-semibold text-ink-primary break-all">
                {user.email}
              </dd>
              <dd className="ea-caption text-ink-secondary break-words">
                {copy.summary.emailHint}
              </dd>
            </div>

            <div className="space-y-1 border-b border-border-subtle pb-4">
              <dt className="ea-caption font-semibold text-ink-muted">
                {copy.summary.displayNameLabel}
              </dt>
              <dd className="font-semibold text-ink-primary break-words">
                {profile.displayName ?? copy.summary.displayNameFallback}
              </dd>
            </div>

            <div className="space-y-2 border-b border-border-subtle pb-4">
              <dt className="ea-caption font-semibold text-ink-muted">
                {copy.summary.adultStatusLabel}
              </dt>
              <dd className="flex flex-wrap items-center gap-2">
                <ShieldCheckIcon className="h-5 w-5 text-ink-success" />
                <StatusBadge
                  label={copy.summary.adultStatusConfirmedBadge}
                  variant="success"
                />
              </dd>
              <dd className="ea-caption text-ink-secondary break-words">
                {copy.summary.adultStatusNote}
              </dd>
            </div>

            <div className="space-y-1 border-b border-border-subtle pb-4">
              <dt className="ea-caption font-semibold text-ink-muted">
                {copy.summary.localeLabel}
              </dt>
              <dd className="font-semibold text-ink-primary break-words">
                {copy.summary.localeValue}
              </dd>
            </div>

            <div className="space-y-2">
              <dt className="ea-caption font-semibold text-ink-muted">
                {copy.summary.legalLinksLabel}
              </dt>
              <dd className="flex flex-wrap items-center gap-4">
                <AppLink
                  to={PRIVACY_ROUTE}
                  onNavigate={onNavigate}
                  className="ea-touch-target inline-flex items-center font-semibold text-ink-action ea-caption underline underline-offset-4 hover:text-action-primary-hover"
                >
                  {es.legal.privacyLinkLabel}
                </AppLink>
                <AppLink
                  to={TERMS_ROUTE}
                  onNavigate={onNavigate}
                  className="ea-touch-target inline-flex items-center font-semibold text-ink-action ea-caption underline underline-offset-4 hover:text-action-primary-hover"
                >
                  {es.legal.termsLinkLabel}
                </AppLink>
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="profile-edit-heading"
          className="min-w-0 space-y-5 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
        >
          <div className="space-y-1">
            <h2
              id="profile-edit-heading"
              className="ea-heading font-bold text-ink-primary break-words"
            >
              {copy.editForm.sectionTitle}
            </h2>
            <p className="ea-caption text-ink-secondary break-words">
              {copy.editForm.sectionDescription}
            </p>
          </div>

          {successKind !== null ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2.5 rounded-control border border-border-success bg-surface-success p-4 ea-caption font-semibold text-ink-success break-words"
            >
              <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-success" />
              <span className="min-w-0 break-words">
                {successKind === 'cleared'
                  ? copy.editForm.clearedMessage
                  : copy.editForm.savedMessage}
              </span>
            </div>
          ) : null}

          {serverError !== null ? (
            <div
              role="alert"
              className="space-y-3 rounded-control border border-border-error bg-surface-error p-4"
            >
              <p className="ea-caption font-semibold text-ink-error break-words">
                {copy.errors[serverError.code]}
              </p>
              {serverError.retryable && lastAttempt !== null ? (
                <div>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => {
                      void handleRetry();
                    }}
                    className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {copy.editForm.retryButton}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={DISPLAY_NAME_INPUT_ID}
                className="block ea-caption font-semibold text-ink-primary break-words"
              >
                {copy.editForm.displayNameLabel}
              </label>

              <p
                id={DISPLAY_NAME_HINT_ID}
                className="ea-caption text-ink-muted break-words"
              >
                {copy.editForm.displayNameHint}
              </p>

              <input
                id={DISPLAY_NAME_INPUT_ID}
                name="displayName"
                type="text"
                autoComplete="name"
                value={draftDisplayName}
                placeholder={copy.editForm.displayNamePlaceholder}
                disabled={isSaving}
                aria-invalid={validationErrorCode !== null ? 'true' : 'false'}
                aria-describedby={describedBy}
                onChange={(event) => {
                  setDraftDisplayName(event.target.value);
                  if (validationErrorCode !== null) {
                    setValidationErrorCode(null);
                  }
                  if (serverError !== null) {
                    setServerError(null);
                  }
                  if (successKind !== null) {
                    setSuccessKind(null);
                  }
                }}
                className={`ea-touch-target block w-full rounded-control border bg-surface-page px-3.5 py-2 text-ink-primary transition-colors placeholder:text-ink-muted disabled:cursor-not-allowed disabled:bg-surface-subtle ${
                  validationErrorCode !== null
                    ? 'border-border-error'
                    : 'border-border-control'
                }`}
              />

              <div
                id={DISPLAY_NAME_COUNTER_ID}
                className={`ea-caption ${
                  trimmedLength > MAX_DISPLAY_NAME_LENGTH
                    ? 'font-semibold text-ink-error'
                    : 'text-ink-muted'
                }`}
              >
                {`${trimmedLength} / ${MAX_DISPLAY_NAME_LENGTH} ${copy.editForm.counterSuffix}`}
              </div>

              {validationErrorCode !== null ? (
                <p
                  id={DISPLAY_NAME_ERROR_ID}
                  role="alert"
                  className="ea-caption font-semibold text-ink-error break-words"
                >
                  {copy.validation[validationErrorCode]}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSaving || isUnchanged}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2.5 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {activeAction === 'save'
                  ? copy.editForm.savingButton
                  : copy.editForm.saveButton}
              </button>

              <button
                type="button"
                disabled={isSaving || !canClearDisplayName}
                onClick={() => {
                  void handleClearDisplayName();
                }}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {activeAction === 'clear'
                  ? copy.editForm.clearingButton
                  : copy.editForm.clearButton}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
