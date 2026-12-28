import { useCallback, useEffect, useRef, useState } from 'react';
import type { BackendReadinessSnapshot } from '../../domain/appStatus';
import type {
  AuthResult,
  AuthSessionSnapshot,
  AuthUser,
  CurrentSessionData,
  SignedInSession,
  UserProfile,
} from '../../domain/auth';
import {
  hasSensitiveAuthParams,
  resolveAppRoute,
} from '../../domain/authRoutes';
import type { AuthService } from '../../services/authService';

export interface UseAuthSessionOptions {
  readonly authService: AuthService;
  readonly readiness: BackendReadinessSnapshot;
  readonly currentPathname: string;
  readonly currentSearch: string;
  readonly currentHash: string;
}

export interface AuthSessionController {
  readonly snapshot: AuthSessionSnapshot;
  readonly retrySession: () => Promise<void>;
  readonly handleSignedIn: (session: SignedInSession) => void;
  readonly handleProfileLoadFailed: () => void;
  readonly handleAdultConfirmed: (profile: UserProfile) => void;
  readonly handleProfileUpdated: (profile: UserProfile) => void;
  readonly completePasswordRecovery: (
    onReplaceUrl: () => void,
  ) => Promise<void>;
  readonly signOut: () => Promise<AuthResult<void>>;
}

function createInitialSnapshot(
  isConfigured: boolean,
  hasInvalidUrl: boolean,
): AuthSessionSnapshot {
  if (!isConfigured) {
    return {
      status: 'unconfigured',
      user: null,
      profile: null,
      errorCode: hasInvalidUrl ? 'INVALID_CONFIG' : 'BACKEND_NOT_CONFIGURED',
    };
  }

  return {
    status: 'loading',
    user: null,
    profile: null,
    errorCode: null,
  };
}

export function useAuthSession({
  authService,
  readiness,
  currentPathname,
  currentSearch,
  currentHash,
}: UseAuthSessionOptions): AuthSessionController {
  const { isConfigured, hasInvalidUrl } = readiness;

  const [snapshot, setSnapshot] = useState<AuthSessionSnapshot>(() =>
    createInitialSnapshot(isConfigured, hasInvalidUrl),
  );

  const isMountedRef = useRef(true);
  const recoveryActiveRef = useRef(false);
  const requestSeqRef = useRef(0);
  const pathnameRef = useRef(currentPathname);
  const searchRef = useRef(currentSearch);
  const hashRef = useRef(currentHash);

  useEffect(() => {
    pathnameRef.current = currentPathname;
    searchRef.current = currentSearch;
    hashRef.current = currentHash;
  }, [currentPathname, currentSearch, currentHash]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const applySessionResult = useCallback(
    (result: AuthResult<CurrentSessionData>) => {
      if (!result.ok) {
        const code = result.error.code;
        if (code === 'BACKEND_NOT_CONFIGURED' || code === 'INVALID_CONFIG') {
          setSnapshot({
            status: 'unconfigured',
            user: null,
            profile: null,
            errorCode: code,
          });
          return;
        }

        if (code === 'PROFILE_LOAD_FAILED') {
          setSnapshot((previous) => ({
            status: 'authenticated',
            user: previous.user,
            profile: null,
            errorCode: 'PROFILE_LOAD_FAILED',
          }));
          return;
        }

        setSnapshot({
          status: 'unauthenticated',
          user: null,
          profile: null,
          errorCode: code,
        });
        return;
      }

      if (result.data.status === 'unauthenticated') {
        setSnapshot({
          status: 'unauthenticated',
          user: null,
          profile: null,
          errorCode: null,
        });
        return;
      }

      const activeRoute = resolveAppRoute(pathnameRef.current);
      if (activeRoute === '/reset-password') {
        recoveryActiveRef.current = true;
        setSnapshot({
          status: 'recovery',
          user: result.data.user,
          profile: result.data.profile,
          errorCode: null,
        });
        return;
      }

      setSnapshot({
        status: 'authenticated',
        user: result.data.user,
        profile: result.data.profile,
        errorCode: null,
      });
    },
    [],
  );

  const loadCurrentSession = useCallback(async () => {
    if (!isConfigured) {
      return;
    }

    const seq = ++requestSeqRef.current;
    const result = await authService.getCurrentSession();

    if (
      !isMountedRef.current ||
      requestSeqRef.current !== seq ||
      recoveryActiveRef.current
    ) {
      return;
    }

    applySessionResult(result);
  }, [applySessionResult, authService, isConfigured]);

  const loadProfileOutsideCallback = useCallback(
    async (user: AuthUser) => {
      const seq = ++requestSeqRef.current;
      const profileResult = await authService.loadOwnProfile(user.id);

      if (
        !isMountedRef.current ||
        requestSeqRef.current !== seq ||
        recoveryActiveRef.current
      ) {
        return;
      }

      if (!profileResult.ok) {
        setSnapshot({
          status: 'authenticated',
          user,
          profile: null,
          errorCode: profileResult.error.code,
        });
        return;
      }

      setSnapshot({
        status: 'authenticated',
        user,
        profile: profileResult.data,
        errorCode: null,
      });
    },
    [authService],
  );

  useEffect(() => {
    if (!isConfigured) {
      recoveryActiveRef.current = false;
      return;
    }

    recoveryActiveRef.current = false;

    const unsubscribe = authService.subscribeAuthChanges((change) => {
      if (!isMountedRef.current) {
        return;
      }

      if (change.event === 'PASSWORD_RECOVERY') {
        recoveryActiveRef.current = true;
        requestSeqRef.current += 1;
        setSnapshot((previous) => ({
          status: 'recovery',
          user: change.user ?? previous.user,
          profile: previous.profile,
          errorCode: null,
        }));
        return;
      }

      if (change.event === 'SIGNED_OUT') {
        recoveryActiveRef.current = false;
        requestSeqRef.current += 1;
        setSnapshot({
          status: 'unauthenticated',
          user: null,
          profile: null,
          errorCode: null,
        });
        return;
      }

      if (
        change.event === 'SIGNED_IN' ||
        change.event === 'TOKEN_REFRESHED' ||
        change.event === 'USER_UPDATED'
      ) {
        if (recoveryActiveRef.current) {
          if (change.user !== null) {
            setSnapshot((previous) => ({
              ...previous,
              status: 'recovery',
              user: change.user,
            }));
          }
          return;
        }

        if (change.hasSession && change.user !== null) {
          const activeRoute = resolveAppRoute(pathnameRef.current);
          if (
            activeRoute === '/reset-password' &&
            hasSensitiveAuthParams(searchRef.current, hashRef.current)
          ) {
            recoveryActiveRef.current = true;
            requestSeqRef.current += 1;
            setSnapshot({
              status: 'recovery',
              user: change.user,
              profile: null,
              errorCode: null,
            });
            return;
          }

          const targetUser = change.user;
          queueMicrotask(() => {
            if (isMountedRef.current && !recoveryActiveRef.current) {
              void loadProfileOutsideCallback(targetUser);
            }
          });
        }
      }
    });

    const seq = ++requestSeqRef.current;
    void authService.getCurrentSession().then((result) => {
      if (
        !isMountedRef.current ||
        requestSeqRef.current !== seq ||
        recoveryActiveRef.current
      ) {
        return;
      }
      applySessionResult(result);
    });

    return () => {
      unsubscribe();
    };
  }, [
    applySessionResult,
    authService,
    isConfigured,
    loadProfileOutsideCallback,
  ]);

  const retrySession = useCallback(async () => {
    setSnapshot((previous) => ({
      ...previous,
      status: 'loading',
      errorCode: null,
    }));
    await loadCurrentSession();
  }, [loadCurrentSession]);

  const handleSignedIn = useCallback((session: SignedInSession) => {
    recoveryActiveRef.current = false;
    requestSeqRef.current += 1;
    setSnapshot({
      status: 'authenticated',
      user: session.user,
      profile: session.profile,
      errorCode: null,
    });
  }, []);

  const handleProfileLoadFailed = useCallback(() => {
    recoveryActiveRef.current = false;
    requestSeqRef.current += 1;
    setSnapshot((previous) => ({
      status: 'authenticated',
      user: previous.user,
      profile: null,
      errorCode: 'PROFILE_LOAD_FAILED',
    }));
  }, []);

  const handleAdultConfirmed = useCallback((profile: UserProfile) => {
    setSnapshot((previous) => ({
      ...previous,
      status: 'authenticated',
      profile,
      errorCode: null,
    }));
  }, []);

  const handleProfileUpdated = useCallback((profile: UserProfile) => {
    setSnapshot((previous) => {
      if (previous.status !== 'authenticated' || previous.user === null) {
        return previous;
      }
      return {
        ...previous,
        status: 'authenticated',
        user: previous.user,
        profile,
        errorCode: null,
      };
    });
  }, []);

  const completePasswordRecovery = useCallback(
    async (onReplaceUrl: () => void) => {
      recoveryActiveRef.current = false;
      requestSeqRef.current += 1;
      onReplaceUrl();
      pathnameRef.current = '/';
      searchRef.current = '';
      hashRef.current = '';
      setSnapshot((previous) => ({
        ...previous,
        status: 'loading',
        errorCode: null,
      }));
      await loadCurrentSession();
    },
    [loadCurrentSession],
  );

  const signOut = useCallback(async (): Promise<AuthResult<void>> => {
    const result = await authService.signOut();
    if (result.ok && isMountedRef.current) {
      recoveryActiveRef.current = false;
      requestSeqRef.current += 1;
      setSnapshot({
        status: 'unauthenticated',
        user: null,
        profile: null,
        errorCode: null,
      });
    }
    return result;
  }, [authService]);

  const effectiveSnapshot = isConfigured
    ? snapshot
    : createInitialSnapshot(false, hasInvalidUrl);

  return {
    snapshot: effectiveSnapshot,
    retrySession,
    handleSignedIn,
    handleProfileLoadFailed,
    handleAdultConfirmed,
    handleProfileUpdated,
    completePasswordRecovery,
    signOut,
  };
}
