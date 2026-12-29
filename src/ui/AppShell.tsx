import { useEffect, useState } from 'react';
import type { BackendReadinessSnapshot } from '../domain/appStatus';
import type { SignedInSession } from '../domain/auth';
import {
  ADMIN_ROUTE,
  buildLoginPathWithReturn,
  buildUnitPath,
  extractReturnPathFromSearch,
  isKnownAppRoute,
  isPlacementModeSearch,
  parseAppRoute,
  PRIVACY_ROUTE,
  PRIVATE_HOME_ROUTE,
  PROFILE_ROUTE,
  REVIEW_ROUTE,
  TERMS_ROUTE,
  VOCABULARY_ROUTE,
} from '../domain/authRoutes';
import { es } from '../i18n/es';
import {
  adminPublishingService as defaultAdminPublishingService,
  type AdminPublishingService,
} from '../services/adminPublishingService';
import type { AuthService } from '../services/authService';
import type { CatalogService } from '../services/catalogService';
import {
  contentReportService as defaultContentReportService,
  type ContentReportService,
} from '../services/contentReportService';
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
  profileService as defaultProfileService,
  type ProfileService,
} from '../services/profileService';
import {
  smartReviewService as defaultSmartReviewService,
  type SmartReviewService,
} from '../services/smartReviewService';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../services/speechAudioService';
import {
  unitAssessmentService as defaultUnitAssessmentService,
  type UnitAssessmentService,
} from '../services/unitAssessmentService';
import {
  vocabularyService as defaultVocabularyService,
  type VocabularyService,
} from '../services/vocabularyService';
import { AdminPublishingView } from './admin/AdminPublishingView';
import { UnitAssessmentView } from './assessment/UnitAssessmentView';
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
import {
  BookOpenIcon,
  CompassIcon,
  LayersIcon,
  LogOutIcon,
  RefreshIcon,
  SearchIcon,
  UserIcon,
} from './components/Icons';
import { LoadingState } from './components/LoadingState';
import { LearnerDashboardView } from './dashboard/LearnerDashboardView';
import { PublicLandingView } from './landing/PublicLandingView';
import { ProfileView } from './profile/ProfileView';
import { ReviewCenterView } from './review/ReviewCenterView';
import {
  useRouter,
  type NavigationAdapter,
} from './router/historyRouter';
import { VocabularyBankView } from './vocabulary/VocabularyBankView';

export interface AppShellProps {
  readonly readiness: BackendReadinessSnapshot;
  readonly authService: AuthService;
  readonly catalogService: CatalogService;
  readonly lessonPlayerService?: LessonPlayerService;
  readonly exerciseAttemptService?: ExerciseAttemptService;
  readonly lessonProgressService?: LessonProgressService;
  readonly smartReviewService?: SmartReviewService;
  readonly adminPublishingService?: AdminPublishingService;
  readonly unitAssessmentService?: UnitAssessmentService;
  readonly vocabularyService?: VocabularyService;
  readonly contentReportService?: ContentReportService;
  readonly profileService?: ProfileService;
  readonly speechAudioService?: SpeechAudioService;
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
  unitAssessmentService = defaultUnitAssessmentService,
  vocabularyService = defaultVocabularyService,
  contentReportService = defaultContentReportService,
  profileService = defaultProfileService,
  speechAudioService = defaultSpeechAudioService,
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
    if (!readiness.isConfigured || snapshot.status === 'loading') {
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

    if (!isKnownAppRoute(location.pathname)) {
      if (snapshot.status === 'unauthenticated') {
        replace('/login');
      } else {
        replace(PRIVATE_HOME_ROUTE);
      }
      return;
    }

    if (snapshot.status === 'unauthenticated') {
      const currentParsed = parseAppRoute(location.pathname);
      if (
        currentParsed !== null &&
        currentParsed.kind !== 'public_auth' &&
        currentParsed.kind !== 'public_legal' &&
        currentParsed.kind !== 'home'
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
      if (parsedRoute?.kind === 'home') {
        return <PublicLandingView onNavigate={navigate} />;
      }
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
            userId={snapshot.user.id}
            catalogService={catalogService}
            speechAudioService={speechAudioService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'unit_assessment') {
        const assessmentMode = isPlacementModeSearch(location.search)
          ? 'placement'
          : 'standard';
        return (
          <UnitAssessmentView
            key={`${parsedRoute.unitId}:${assessmentMode}`}
            unitId={parsedRoute.unitId}
            userId={snapshot.user.id}
            mode={assessmentMode}
            unitAssessmentService={unitAssessmentService}
            contentReportService={contentReportService}
            speechAudioService={speechAudioService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'lesson') {
        return (
          <LessonPlayerView
            key={parsedRoute.lessonId}
            lessonId={parsedRoute.lessonId}
            userId={snapshot.user.id}
            lessonPlayerService={lessonPlayerService}
            exerciseAttemptService={exerciseAttemptService}
            lessonProgressService={lessonProgressService}
            contentReportService={contentReportService}
            speechAudioService={speechAudioService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'review') {
        return (
          <ReviewCenterView
            userId={snapshot.user.id}
            smartReviewService={smartReviewService}
            speechAudioService={speechAudioService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'vocabulary') {
        return (
          <VocabularyBankView
            vocabularyService={vocabularyService}
            speechAudioService={speechAudioService}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'profile') {
        return (
          <ProfileView
            key={snapshot.user.id}
            user={snapshot.user}
            profile={snapshot.profile}
            profileService={profileService}
            onProfileUpdated={session.handleProfileUpdated}
            onNavigate={navigate}
          />
        );
      }

      if (parsedRoute?.kind === 'admin') {
        return (
          <AdminPublishingView
            userId={snapshot.user.id}
            adminPublishingService={adminPublishingService}
            contentReportService={contentReportService}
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

  const showAuthenticatedNav =
    readiness.isConfigured &&
    snapshot.status === 'authenticated' &&
    snapshot.user !== null &&
    snapshot.profile !== null &&
    snapshot.profile.isAdultConfirmed;

  const showPublicNav =
    readiness.isConfigured &&
    snapshot.status === 'unauthenticated' &&
    parsedRoute !== null &&
    (parsedRoute.kind === 'home' ||
      parsedRoute.kind === 'public_legal' ||
      (parsedRoute.kind === 'public_auth' &&
        parsedRoute.route !== '/reset-password'));

  const activeNavUnitId =
    parsedRoute?.kind === 'unit' || parsedRoute?.kind === 'unit_assessment'
      ? parsedRoute.unitId
      : 'A1-U01';

  const isUnitNavActive =
    parsedRoute?.kind === 'unit' || parsedRoute?.kind === 'unit_assessment';

  const getAuthenticatedNavClass = (isActive: boolean): string =>
    isActive
      ? 'ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-action-on-dark bg-action-on-dark px-3.5 py-2 ea-caption font-semibold text-ink-on-dark-action transition-colors hover:bg-action-on-dark-hover'
      : 'ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-navy bg-surface-navy-elevated px-3.5 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-surface-navy-pill';

  return (
    <div className="flex min-h-screen flex-col bg-surface-page text-ink-primary">
      <a href="#main-content" className="ea-skip-link">
        {es.brand.skipToContent}
      </a>

      <header className="border-b border-border-navy bg-surface-navy text-ink-on-dark shadow-card">
        <div className="ea-container flex flex-wrap items-center justify-between gap-4 py-4">
          <AppLink
            to={PRIVATE_HOME_ROUTE}
            onNavigate={navigate}
            className="ea-touch-target inline-flex min-w-0 items-center gap-3 rounded-control text-ink-on-dark no-underline transition-opacity hover:opacity-90"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border-navy bg-surface-navy-elevated text-ink-on-dark">
              <BookOpenIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-bold tracking-tight ea-heading break-words">
                {es.brand.name}
              </span>
              <span className="block ea-caption text-ink-on-dark-muted break-words">
                {es.brand.tagline}
              </span>
            </span>
          </AppLink>

          {showAuthenticatedNav ? (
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
                className={getAuthenticatedNavClass(
                  parsedRoute?.kind === 'home',
                )}
              >
                <CompassIcon className="h-4 w-4" />
                <span>{es.navigation.dashboardLink}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(buildUnitPath(activeNavUnitId))}
                aria-current={isUnitNavActive ? 'page' : undefined}
                className={getAuthenticatedNavClass(isUnitNavActive)}
              >
                <BookOpenIcon className="h-4 w-4" />
                <span>{`${es.navigation.unitLinkPrefix} ${activeNavUnitId}`}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(VOCABULARY_ROUTE)}
                aria-current={
                  parsedRoute?.kind === 'vocabulary' ? 'page' : undefined
                }
                className={getAuthenticatedNavClass(
                  parsedRoute?.kind === 'vocabulary',
                )}
              >
                <SearchIcon className="h-4 w-4" />
                <span>{es.navigation.vocabularyLink}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(REVIEW_ROUTE)}
                aria-current={
                  parsedRoute?.kind === 'review' ? 'page' : undefined
                }
                className={getAuthenticatedNavClass(
                  parsedRoute?.kind === 'review',
                )}
              >
                <RefreshIcon className="h-4 w-4" />
                <span>{es.navigation.reviewLink}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(PROFILE_ROUTE)}
                aria-current={
                  parsedRoute?.kind === 'profile' ? 'page' : undefined
                }
                className={getAuthenticatedNavClass(
                  parsedRoute?.kind === 'profile',
                )}
              >
                <UserIcon className="h-4 w-4" />
                <span>{es.navigation.profileLink}</span>
              </button>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => navigate(ADMIN_ROUTE)}
                  aria-current={
                    parsedRoute?.kind === 'admin' ? 'page' : undefined
                  }
                  className={getAuthenticatedNavClass(
                    parsedRoute?.kind === 'admin',
                  )}
                >
                  <LayersIcon className="h-4 w-4" />
                  <span>{es.navigation.adminLink}</span>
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
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-navy bg-surface-navy-pill px-3.5 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-surface-navy-elevated disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOutIcon className="h-4 w-4" />
                <span>
                  {isSigningOut
                    ? es.navigation.signingOutButton
                    : es.navigation.signOutButton}
                </span>
              </button>
            </nav>
          ) : showPublicNav ? (
            <nav
              aria-label={es.header.publicNavLabel}
              className="flex flex-wrap items-center gap-2"
            >
              <AppLink
                to="/login"
                onNavigate={navigate}
                ariaCurrent={route === '/login' ? 'page' : undefined}
                className={
                  route === '/login'
                    ? 'ea-touch-target inline-flex items-center justify-center rounded-control border border-action-on-dark bg-action-on-dark px-4 py-2 ea-caption font-semibold text-ink-on-dark-action no-underline transition-colors hover:bg-action-on-dark-hover'
                    : 'ea-touch-target inline-flex items-center justify-center rounded-control border border-border-navy bg-surface-navy-elevated px-4 py-2 ea-caption font-semibold text-ink-on-dark no-underline transition-colors hover:bg-surface-navy-pill'
                }
              >
                {es.header.loginLink}
              </AppLink>
              <AppLink
                to="/register"
                onNavigate={navigate}
                ariaCurrent={route === '/register' ? 'page' : undefined}
                className={
                  route === '/register' || route !== '/login'
                    ? 'ea-touch-target inline-flex items-center justify-center rounded-control border border-action-on-dark bg-action-on-dark px-4 py-2 ea-caption font-semibold text-ink-on-dark-action no-underline transition-colors hover:bg-action-on-dark-hover'
                    : 'ea-touch-target inline-flex items-center justify-center rounded-control border border-border-navy bg-surface-navy-elevated px-4 py-2 ea-caption font-semibold text-ink-on-dark no-underline transition-colors hover:bg-surface-navy-pill'
                }
              >
                {es.header.registerLink}
              </AppLink>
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
