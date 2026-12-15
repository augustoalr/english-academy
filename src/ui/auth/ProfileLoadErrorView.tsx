import { useState } from 'react';
import type { AuthErrorCode, AuthResult } from '../../domain/auth';
import { es } from '../../i18n/es';
import { ErrorState } from '../components/ErrorState';

export interface ProfileLoadErrorViewProps {
  readonly onRetry: () => Promise<void>;
  readonly onSignOut: () => Promise<AuthResult<void>>;
}

export function ProfileLoadErrorView({
  onRetry,
  onSignOut,
}: ProfileLoadErrorViewProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutErrorCode, setSignOutErrorCode] =
    useState<AuthErrorCode | null>(null);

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
    <div className="mx-auto w-full max-w-lg space-y-4">
      <ErrorState
        title={es.auth.profileError.title}
        description={es.auth.profileError.description}
        retryLabel={es.auth.profileError.retryLabel}
        onRetry={() => void onRetry()}
      />

      {signOutErrorCode ? (
        <div
          role="alert"
          className="rounded-control border border-border-error bg-surface-error p-3.5 text-ink-error ea-caption break-words"
        >
          {`${es.learnerHome.signOutErrorPrefix} ${es.auth.errors[signOutErrorCode]}`}
        </div>
      ) : null}

      <div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={isSigningOut}
          className="ea-touch-target inline-flex items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
        >
          {isSigningOut
            ? es.header.signingOutButton
            : es.auth.profileError.signOutLabel}
        </button>
      </div>
    </div>
  );
}
