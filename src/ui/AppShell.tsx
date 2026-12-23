import { useEffect, useState } from 'react';
import type { BackendReadinessSnapshot } from '../domain/appStatus';
import type { SignedInSession } from '../domain/auth';
import {
  ADMIN_ROUTE,
  buildLoginPathWithReturn,
  buildUnitPath,
  extractReturnPathFromSearch,
  isKnownAppRoute,
  parseAppRoute,
  PRIVACY_ROUTE,
  PRIVATE_HOME_ROUTE,
  REVIEW_ROUTE,
  TERMS_ROUTE,
} from '../domain/authRoutes';
import { es } from '../i18n/es';
import {
  adminPublishingService as defaultAdminPublishingService,
  type AdminPublishingService,
} from '../services/adminPublishingService';
import type { AuthService } from '../services/authService';
import type { CatalogService } from '../services/catalogService';
import {
  exerciseAttemptService as defaultExerciseAttemptService,
  type ExerciseAttemptService,
} from '../services/exerciseAttemptService';
import {
  lessonPlayerService as defaultLessonPlayerService,
  type LessonPlayerService,
} from '../services/lessonPlayerService';
import {
  lessonProgressService as defaultLessonProgressService,
  type LessonProgressService,
} from '../services/lessonProgressService';
import {
  smartReviewService as defaultSmartReviewService,
  type SmartReviewService,
} from '../services/smartReviewService';
import { AdminPublishingView } from './admin/AdminPublishingView';
import { AdultConfirmationGate } from './auth/AdultConfirmationGate';
import { ForgotPasswordPage } from './auth/ForgotPasswordPage';
import { LoginPage } from './auth/LoginPage';
import { ProfileLoadErrorView } from './auth/ProfileLoadErrorView';
import { RegisterPage } from './auth/RegisterPage';
import { ResetPasswordPage } from './auth/ResetPasswordPage';
import { useAuthSession } from './auth/useAuthSession';
import { LessonPlayerView } from './lesson/LessonPlayerView';
import { LegalDocumentView } from './legal/LegalDocumentView';
import { UnitDetailView } from './catalog/UnitDetailView';
import { AppLink } from './components/AppLink';
import { ConnectionStatusCard } from './components/ConnectionStatusCard';
import { LoadingState } from './components/LoadingState';
import { LearnerDashboardView } from './dashboard/LearnerDashboardView';
import { ReviewCenterView } from './review/ReviewCenterView';
import {
  useRouter,
  type NavigationAdapter,
} from './router/historyRouter';

export interface AppShellProps {
  readonly readiness: BackendReadinessSnapshot;
  readonly authService: AuthService;
  readonly catalogService: CatalogService;
  readonly lessonPlayerService?: LessonPlayerService;
  readonly exerciseAttemptService?: ExerciseAttemptService;
  readonly lessonProgressService?: LessonProgressService;
  readonly smartReviewService?: SmartReviewService;
  readonly adminPublishingService?: AdminPublishingService;
  readonly navigation: NavigationAdapter;
}

export function AppShell({
  readiness,
  authService,
  catalogService,
  lessonPlayerService = defaultLessonPlayerService,
  exerciseAttemptService = defaultExerciseAttemptService,
  lessonProgressService = defaultLessonProgressService,
  smartReviewService = defaultSmartReviewService,
  adminPublishingService = defaultAdminPublishingService,
  navigation,
}: AppShellProps) {
  const { location, route, navigate, replace } = useRouter(navigation);
  const [passwordUpdatedNotice, setPasswordUpdatedNotice] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const [adminForUserId, setAdminForUserId] = useState<string | null>(null);

  const parsedRoute = parseAppRoute(location.pathname);

  const session = useAuthSession({
    authService,
    readiness,
    currentPathname: location.pathname,
    currentSearch: location.search,
    currentHash: location.hash,
  });

  const { snapshot } = session;

  const authenticatedAdultUserId =
    readiness.isConfigured &&
    snapshot.status === 'authenticated' &&
    snapshot.user !== null &&
    snapshot.profile !== null &&
    snapshot.profile.isAdultConfirmed
      ? snapshot.user.id
      : null;

  useEffect(() => {
    if (authenticatedAdultUserId === null) {
      return;
    }

    let isMounted = true;
    void adminPublishingService
      .checkIsAdmin(authenticatedAdultUserId)
      .then((result) => {
        if (!isMounted) {
          return;
        }
        const nextAdminUserId =
          result.ok && result.data ? authenticatedAdultUserId : null;
        setAdminForUserId((prev) =>
          prev === nextAdminUserId ? prev : nextAdminUserId,
        );
      });

    return () => {
      isMounted = false;
    };
  }, [adminPublishingService, authenticatedAdultUserId]);

  const isAdmin =
    authenticatedAdultUserId !== null &&
    adminForUserId === authenticatedAdultUserId;

  useEffect(() => {
    if (!readiness.isConfigured) {
      return;
    }

    if (!isKnownAppRoute(location.pathname)) {
      if (snapshot.status === 'unauthenticated') {
        replace('/login');
      } else {
        replace(PRIVATE_HOME_ROUTE);
      }
      return;
    }

    if (snapshot.status === 'recovery') {
      const currentParsed = parseAppRoute(location.pathname);
      if (
        route !== '/reset-password' &&
        currentParsed?.kind !== 'public_legal'
      ) {
        replace('/reset-password');
      }
      return;
    }

    if (snapshot.status === 'unauthenticated') {
      const currentParsed = parseAppRoute(location.pathname);
      if (
        currentParsed !== null &&
        currentParsed.kind !== 'public_auth' &&
        currentParsed.kind !== 'public_legal'
      ) {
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
    setSignOutError(false);
    const result = await session.signOut();
    if (result.ok) {
      setPasswordUpdatedNotice(false);
      replace('/login');
    } else {
      setSignOutError(true);
    }
    return result;
  };

  const renderMainContent = () => {
    if (parsedRoute?.kind === 'public_legal') {
      return (
        <LegalDocumentView
          route={parsedRoute.route}
          isAuthenticated={
            readiness.isConfigured && snapshot.status === 'authenticated'
          }
          onNavigate={navigate}
        />
      );
    }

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
      if (parsedRoute?.kind === 'unit') {
        return (
          <UnitDetailView
            key={parsedRoute.unitId}
            unitId={parsedRoute.unitId}
            catalogService={catalogService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'lesson') {
        return (
          <LessonPlayerView
            key={parsedRoute.lessonId}
            lessonId={parsedRoute.lessonId}
            lessonPlayerService={lessonPlayerService}
            exerciseAttemptService={exerciseAttemptService}
            lessonProgressService={lessonProgressService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'review') {
        return (
          <ReviewCenterView
            userId={snapshot.user.id}
            smartReviewService={smartReviewService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'admin') {
        return (
          <AdminPublishingView
            userId={snapshot.user.id}
            adminPublishingService={adminPublishingService}
            onNavigate={navigate}
          />
        );
      }

      return (
        <LearnerDashboardView
          user={snapshot.user}
          profile={snapshot.profile}
          catalogService={catalogService}
          passwordUpdatedNotice={passwordUpdatedNotice}
          onDismissPasswordNotice={() => setPasswordUpdatedNotice(false)}
          onNavigate={navigate}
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

          {readiness.isConfigured &&
          snapshot.status === 'authenticated' &&
          snapshot.user !== null &&
          snapshot.profile !== null &&
          snapshot.profile.isAdultConfirmed ? (
            <nav
              aria-label={es.navigation.ariaLabel}
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => navigate(PRIVATE_HOME_ROUTE)}
                aria-current={
                  parsedRoute?.kind === 'home' ? 'page' : undefined
                }
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {es.navigation.dashboardLink}
              </button>
              <button
                type="button"
                onClick={() => navigate(buildUnitPath('A1-U01'))}
                aria-current={
                  parsedRoute?.kind === 'unit' &&
                  parsedRoute.unitId === 'A1-U01'
                    ? 'page'
                    : undefined
                }
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {`${es.navigation.unitLinkPrefix} A1-U01`}
              </button>
              <button
                type="button"
                onClick={() => navigate(REVIEW_ROUTE)}
                aria-current={
                  parsedRoute?.kind === 'review' ? 'page' : undefined
                }
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {es.navigation.reviewLink}
              </button>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => navigate(ADMIN_ROUTE)}
                  aria-current={
                    parsedRoute?.kind === 'admin' ? 'page' : undefined
                  }
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {es.navigation.adminLink}
                </button>
              ) : null}
              <button
                type="button"
                disabled={isSigningOut}
                onClick={async () => {
                  setIsSigningOut(true);
                  await handleSignOut();
                  setIsSigningOut(false);
                }}
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-surface-card px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSigningOut
                  ? es.navigation.signingOutButton
                  : es.navigation.signOutButton}
              </button>
            </nav>
          ) : null}
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="ea-container flex-1 space-y-6 py-8"
      >
        {signOutError ? (
          <div
            role="alert"
            className="rounded-control border border-border-error bg-surface-error p-4 font-semibold text-ink-error ea-caption"
          >
            {es.signOutError}
          </div>
        ) : null}
        {renderMainContent()}
      </main>

      <footer className="border-t border-border-subtle bg-surface-card">
        <div className="ea-container flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-medium text-ink-primary ea-caption break-words">
              {es.footer.pilotNotice}
            </p>
            <p className="text-ink-muted ea-caption break-words">
              {es.footer.architectureNote}
            </p>
          </div>

          <nav
            aria-label={es.legal.footerNavLabel}
            className="flex flex-wrap items-center gap-4"
          >
            <AppLink
              to={PRIVACY_ROUTE}
              onNavigate={navigate}
              className="ea-touch-target inline-flex items-center font-semibold text-ink-action ea-caption underline underline-offset-4 hover:text-action-primary-hover"
            >
              {es.legal.privacyLinkLabel}
            </AppLink>
            <AppLink
              to={TERMS_ROUTE}
              onNavigate={navigate}
              className="ea-touch-target inline-flex items-center font-semibold text-ink-action ea-caption underline underline-offset-4 hover:text-action-primary-hover"
            >
              {es.legal.termsLinkLabel}
            </AppLink>
          </nav>
        </div>
      </footer>
    </div>
  );
}
