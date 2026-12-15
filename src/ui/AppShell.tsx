import { useEffect, useState } from 'react';
import type { BackendReadinessSnapshot } from '../domain/appStatus';
import type { SignedInSession } from '../domain/auth';
import {
  buildLoginPathWithReturn,
  extractReturnPathFromSearch,
  isPublicAuthRoute,
  PRIVATE_HOME_ROUTE,
} from '../domain/authRoutes';
import { es } from '../i18n/es';
import type { AuthService } from '../services/authService';
import { AdultConfirmationGate } from './auth/AdultConfirmationGate';
import { ForgotPasswordPage } from './auth/ForgotPasswordPage';
import { LearnerHomeView } from './auth/LearnerHomeView';
import { LoginPage } from './auth/LoginPage';
import { ProfileLoadErrorView } from './auth/ProfileLoadErrorView';
import { RegisterPage } from './auth/RegisterPage';
import { ResetPasswordPage } from './auth/ResetPasswordPage';
import { useAuthSession } from './auth/useAuthSession';
import { ConnectionStatusCard } from './components/ConnectionStatusCard';
import { LoadingState } from './components/LoadingState';
import {
  useRouter,
  type NavigationAdapter,
} from './router/historyRouter';

export interface AppShellProps {
  readonly readiness: BackendReadinessSnapshot;
  readonly authService: AuthService;
  readonly navigation: NavigationAdapter;
}

export function AppShell({
  readiness,
  authService,
  navigation,
}: AppShellProps) {
  const { location, route, navigate, replace } = useRouter(navigation);
  const [passwordUpdatedNotice, setPasswordUpdatedNotice] = useState(false);

  const session = useAuthSession({
    authService,
    readiness,
    currentPathname: location.pathname,
    currentSearch: location.search,
    currentHash: location.hash,
  });

  const { snapshot } = session;

  useEffect(() => {
    if (!readiness.isConfigured) {
      return;
    }

    const isKnownRoute =
      location.pathname === PRIVATE_HOME_ROUTE ||
      isPublicAuthRoute(location.pathname);

    if (!isKnownRoute) {
      if (snapshot.status === 'unauthenticated') {
        replace('/login');
      } else {
        replace(PRIVATE_HOME_ROUTE);
      }
      return;
    }

    if (snapshot.status === 'recovery') {
      if (route !== '/reset-password') {
        replace('/reset-password');
      }
      return;
    }

    if (snapshot.status === 'unauthenticated') {
      if (route === PRIVATE_HOME_ROUTE) {
        const returnTarget = `${location.pathname}${location.search}`;
        replace(buildLoginPathWithReturn(returnTarget));
      }
      return;
    }

    if (snapshot.status === 'authenticated') {
      if (
        route === '/login' ||
        route === '/register' ||
        route === '/forgot-password'
      ) {
        replace(extractReturnPathFromSearch(location.search));
      }
    }
  }, [
    location.pathname,
    location.search,
    readiness.isConfigured,
    replace,
    route,
    snapshot.status,
  ]);

  const handleAuthenticated = (signedIn: SignedInSession) => {
    session.handleSignedIn(signedIn);
    const destination = extractReturnPathFromSearch(location.search);
    replace(destination);
  };

  const handleProfileLoadFailedFromAuth = () => {
    session.handleProfileLoadFailed();
    replace(PRIVATE_HOME_ROUTE);
  };

  const handlePasswordUpdated = async () => {
    setPasswordUpdatedNotice(true);
    await session.completePasswordRecovery(() => {
      replace(PRIVATE_HOME_ROUTE);
    });
  };

  const handleSignOut = async () => {
    const result = await session.signOut();
    if (result.ok) {
      setPasswordUpdatedNotice(false);
      replace('/login');
    }
    return result;
  };

  const renderMainContent = () => {
    if (!readiness.isConfigured || snapshot.status === 'unconfigured') {
      return (
        <div className="space-y-6">
          <section
            aria-labelledby="pilot-hero-heading"
            className="space-y-4 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
          >
            <p className="font-semibold text-ink-action ea-caption break-words">
              {es.hero.eyebrow}
            </p>
            <h1
              id="pilot-hero-heading"
              className="font-bold tracking-tight text-ink-primary ea-display-title ea-reading-width break-words"
            >
              {es.hero.title}
            </h1>
            <p className="text-ink-secondary ea-reading-width break-words">
              {es.hero.description}
            </p>
          </section>

          <ConnectionStatusCard readiness={readiness} />
        </div>
      );
    }

    if (route === '/reset-password') {
      return (
        <ResetPasswordPage
          authService={authService}
          sessionStatus={snapshot.status}
          onNavigate={navigate}
          onPasswordUpdated={handlePasswordUpdated}
        />
      );
    }

    if (snapshot.status === 'loading') {
      return (
        <div className="mx-auto w-full max-w-lg">
          <LoadingState
            title={es.auth.sessionLoading.title}
            description={es.auth.sessionLoading.description}
          />
        </div>
      );
    }

    if (route === '/login') {
      return (
        <LoginPage
          authService={authService}
          onNavigate={navigate}
          onAuthenticated={handleAuthenticated}
          onProfileLoadFailed={handleProfileLoadFailedFromAuth}
        />
      );
    }

    if (route === '/register') {
      return (
        <RegisterPage
          authService={authService}
          origin={location.origin}
          onNavigate={navigate}
          onAuthenticated={handleAuthenticated}
          onProfileLoadFailed={handleProfileLoadFailedFromAuth}
        />
      );
    }

    if (route === '/forgot-password') {
      return (
        <ForgotPasswordPage
          authService={authService}
          origin={location.origin}
          onNavigate={navigate}
        />
      );
    }

    if (snapshot.status === 'unauthenticated') {
      return (
        <div className="mx-auto w-full max-w-lg">
          <LoadingState
            title={es.auth.redirectingToLogin.title}
            description={es.auth.redirectingToLogin.description}
          />
        </div>
      );
    }

    if (snapshot.errorCode === 'PROFILE_LOAD_FAILED') {
      return (
        <ProfileLoadErrorView
          onRetry={session.retrySession}
          onSignOut={handleSignOut}
        />
      );
    }

    if (
      snapshot.user !== null &&
      (snapshot.profile === null || !snapshot.profile.isAdultConfirmed)
    ) {
      return (
        <AdultConfirmationGate
          user={snapshot.user}
          authService={authService}
          onConfirmed={session.handleAdultConfirmed}
          onSignOut={handleSignOut}
        />
      );
    }

    if (snapshot.user !== null && snapshot.profile !== null) {
      return (
        <LearnerHomeView
          user={snapshot.user}
          profile={snapshot.profile}
          passwordUpdatedNotice={passwordUpdatedNotice}
          onDismissPasswordNotice={() => setPasswordUpdatedNotice(false)}
          onSignOut={handleSignOut}
        />
      );
    }

    return (
      <div className="mx-auto w-full max-w-lg">
        <LoadingState
          title={es.auth.sessionLoading.title}
          description={es.auth.sessionLoading.description}
        />
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-page text-ink-primary">
      <a href="#main-content" className="ea-skip-link">
        {es.brand.skipToContent}
      </a>

      <header className="border-b border-border-subtle bg-surface-navy text-ink-on-dark">
        <div className="ea-container flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0">
            <p className="font-bold tracking-tight ea-heading break-words">
              {es.brand.name}
            </p>
            <p className="ea-caption opacity-90 break-words">
              {es.brand.tagline}
            </p>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="ea-container flex-1 space-y-6 py-8"
      >
        {renderMainContent()}
      </main>

      <footer className="border-t border-border-subtle bg-surface-card">
        <div className="ea-container space-y-1 py-6">
          <p className="font-medium text-ink-primary ea-caption break-words">
            {es.footer.pilotNotice}
          </p>
          <p className="text-ink-muted ea-caption break-words">
            {es.footer.architectureNote}
          </p>
        </div>
      </footer>
    </div>
  );
}
