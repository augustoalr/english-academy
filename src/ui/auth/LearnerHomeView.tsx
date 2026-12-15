import { useState } from 'react';
import type {
  AuthErrorCode,
  AuthResult,
  AuthUser,
  UserProfile,
} from '../../domain/auth';
import { es } from '../../i18n/es';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';

export interface LearnerHomeViewProps {
  readonly user: AuthUser;
  readonly profile: UserProfile;
  readonly passwordUpdatedNotice: boolean;
  readonly onDismissPasswordNotice: () => void;
  readonly onSignOut: () => Promise<AuthResult<void>>;
}

export function LearnerHomeView({
  user,
  profile,
  passwordUpdatedNotice,
  onDismissPasswordNotice,
  onSignOut,
}: LearnerHomeViewProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutErrorCode, setSignOutErrorCode] =
    useState<AuthErrorCode | null>(null);

  const displayIdentifier = profile.displayName ?? user.email;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutErrorCode(null);
    const result = await onSignOut();
    setIsSigningOut(false);
    if (!result.ok) {
      setSignOutErrorCode(result.error.code);
    }
  };

  return (
    <div className="space-y-6">
      {passwordUpdatedNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-start justify-between gap-3 rounded-card border border-border-success bg-surface-success p-4"
        >
          <div className="space-y-1.5 min-w-0">
            <StatusBadge
              label={es.learnerHome.passwordUpdatedBadge}
              variant="success"
            />
            <p className="text-ink-primary ea-caption break-words">
              {es.learnerHome.passwordUpdatedNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissPasswordNotice}
            className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 font-semibold text-ink-primary ea-caption transition-colors hover:bg-action-secondary-hover cursor-pointer"
          >
            {es.learnerHome.dismissNoticeLabel}
          </button>
        </div>
      ) : null}

      {signOutErrorCode ? (
        <div
          role="alert"
          className="rounded-card border border-border-error bg-surface-error p-4 text-ink-error ea-caption break-words"
        >
          {`${es.learnerHome.signOutErrorPrefix} ${es.auth.errors[signOutErrorCode]}`}
        </div>
      ) : null}

      <section
        aria-labelledby="learner-home-heading"
        className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2 min-w-0">
            <p className="font-semibold text-ink-action ea-caption break-words">
              {es.learnerHome.eyebrow}
            </p>
            <h1
              id="learner-home-heading"
              className="font-bold tracking-tight text-ink-primary ea-display-title ea-reading-width break-words"
            >
              {`${es.learnerHome.greetingPrefix} ${displayIdentifier}`}
            </h1>
          </div>

          <StatusBadge
            label={es.learnerHome.accountVerifiedBadge}
            variant="success"
          />
        </div>

        <p className="text-ink-secondary ea-reading-width break-words">
          {es.learnerHome.introDescription}
        </p>

        <div className="rounded-control border border-border-subtle bg-surface-subtle p-3.5 min-w-0">
          <p className="font-semibold text-ink-muted ea-caption break-words">
            {es.learnerHome.accountEmailLabel}
          </p>
          <p className="mt-1 font-semibold text-ink-primary ea-caption break-all">
            {user.email}
          </p>
        </div>

        <dl
          aria-label={es.learnerHome.pilotHighlightsTitle}
          className="grid gap-3 pt-1 sm:grid-cols-3"
        >
          {es.hero.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-control border border-border-subtle bg-surface-subtle p-3 min-w-0"
            >
              <dt className="font-semibold text-ink-muted ea-caption break-words">
                {item.label}
              </dt>
              <dd className="mt-1 font-semibold text-ink-primary ea-caption break-words">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            {isSigningOut
              ? es.header.signingOutButton
              : es.header.signOutButton}
          </button>
        </div>
      </section>

      <EmptyState
        badgeLabel={es.learnerHome.catalogPendingBadge}
        title={es.learnerHome.catalogPendingTitle}
        description={es.learnerHome.catalogPendingDescription}
      />
    </div>
  );
}
