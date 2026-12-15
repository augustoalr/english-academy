import type {
  AuthChangeEvent,
  SupabaseClient,
  User,
} from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
} from '../domain/appStatus';
import type {
  AuthChangeEventType,
  AuthErrorCode,
  AuthResult,
  AuthStateChangeEvent,
  AuthUser,
  CurrentSessionData,
  PasswordResetRequestInput,
  SignedInSession,
  SignInInput,
  SignUpInput,
  SignUpOutcome,
  UpdatePasswordInput,
  UserProfile,
} from '../domain/auth';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

interface ProfileRow {
  readonly id: string;
  readonly display_name: string | null;
  readonly is_adult_confirmed: boolean;
  readonly preferred_locale: string;
}

interface SupabaseLikeError {
  readonly code?: string;
  readonly status?: number;
  readonly name?: string;
}

export interface AuthService {
  readonly getReadiness: () => BackendReadinessSnapshot;
  readonly getCurrentSession: () => Promise<AuthResult<CurrentSessionData>>;
  readonly loadOwnProfile: (userId: string) => Promise<AuthResult<UserProfile | null>>;
  readonly confirmAdultMajority: (userId: string) => Promise<AuthResult<UserProfile>>;
  readonly subscribeAuthChanges: (
    listener: (event: AuthStateChangeEvent) => void,
  ) => () => void;
  readonly signUp: (input: SignUpInput) => Promise<AuthResult<SignUpOutcome>>;
  readonly signIn: (input: SignInInput) => Promise<AuthResult<SignedInSession>>;
  readonly signOut: () => Promise<AuthResult<void>>;
  readonly requestPasswordReset: (
    input: PasswordResetRequestInput,
  ) => Promise<AuthResult<void>>;
  readonly updatePassword: (
    input: UpdatePasswordInput,
  ) => Promise<AuthResult<void>>;
}

const PROFILE_SELECT_COLUMNS =
  'id, display_name, is_adult_confirmed, preferred_locale';

const RATE_LIMIT_ERROR_CODES = new Set([
  'over_request_rate_limit',
  'over_email_send_rate_limit',
  'over_sms_send_rate_limit',
]);

const EXISTING_ACCOUNT_ERROR_CODES = new Set([
  'user_already_exists',
  'email_exists',
]);

const MISSING_SESSION_ERROR_CODES = new Set([
  'session_not_found',
  'session_expired',
  'bad_jwt',
  'reauthentication_needed',
  'no_authorization',
  'refresh_token_not_found',
  'refresh_token_already_used',
]);

const RESET_ANTI_ENUMERATION_CODES = new Set([
  'user_not_found',
  'email_address_not_authorized',
  'invalid_credentials',
]);

function extractErrorInfo(error: unknown): SupabaseLikeError {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const record = error as Record<string, unknown>;
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    status: typeof record.status === 'number' ? record.status : undefined,
    name: typeof record.name === 'string' ? record.name : undefined,
  };
}

function isNetworkFailure(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true;
  }
  const info = extractErrorInfo(error);
  if (info.name === 'AuthRetryableFetchError') {
    return true;
  }
  if (info.code === 'request_timeout') {
    return true;
  }
  if (info.status === 0) {
    return true;
  }
  return false;
}

function mapSupabaseAuthError(
  error: unknown,
  context: 'signIn' | 'signUp' | 'signOut' | 'resetRequest' | 'updatePassword',
): { readonly code: AuthErrorCode; readonly retryable: boolean } {
  if (isNetworkFailure(error)) {
    return { code: 'NETWORK_ERROR', retryable: true };
  }

  const info = extractErrorInfo(error);
  const rawCode = info.code;

  if (
    (rawCode !== undefined && RATE_LIMIT_ERROR_CODES.has(rawCode)) ||
    info.status === 429
  ) {
    return { code: 'RATE_LIMITED', retryable: true };
  }

  if (rawCode === 'email_not_confirmed') {
    return { code: 'EMAIL_NOT_CONFIRMED', retryable: false };
  }

  if (rawCode === 'invalid_credentials') {
    return { code: 'INVALID_CREDENTIALS', retryable: false };
  }

  if (rawCode === 'weak_password' || rawCode === 'same_password') {
    return { code: 'WEAK_PASSWORD', retryable: false };
  }

  if (
    context === 'updatePassword' &&
    (info.name === 'AuthSessionMissingError' ||
      (rawCode !== undefined && MISSING_SESSION_ERROR_CODES.has(rawCode)) ||
      info.status === 401 ||
      info.status === 403)
  ) {
    return { code: 'RECOVERY_SESSION_REQUIRED', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

function mapAuthUser(user: Pick<User, 'id' | 'email'>): AuthUser {
  return {
    id: user.id,
    email: user.email ?? '',
  };
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    isAdultConfirmed: Boolean(row.is_adult_confirmed),
    preferredLocale: row.preferred_locale === 'es' ? 'es' : 'es',
  };
}

function mapAuthChangeEvent(event: AuthChangeEvent): AuthChangeEventType {
  switch (event) {
    case 'INITIAL_SESSION':
    case 'SIGNED_IN':
    case 'SIGNED_OUT':
    case 'TOKEN_REFRESHED':
    case 'USER_UPDATED':
    case 'PASSWORD_RECOVERY':
      return event;
    default:
      return 'OTHER';
  }
}

function buildFixedRedirectUrl(
  origin: string,
  fixedPath: '/login' | '/reset-password',
): string | null {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return `${parsed.origin}${fixedPath}`;
  } catch {
    return null;
  }
}

async function fetchOwnProfileFromClient(
  client: SupabaseClient,
  userId: string,
): Promise<AuthResult<UserProfile | null>> {
  try {
    const { data, error } = await client
      .from('profiles')
      .select(PROFILE_SELECT_COLUMNS)
      .eq('id', userId)
      .maybeSingle<ProfileRow>();

    if (error) {
      return createErrorResult('PROFILE_LOAD_FAILED', true);
    }

    if (data === null) {
      return createSuccessResult(null);
    }

    return createSuccessResult(mapProfileRow(data));
  } catch {
    return createErrorResult('PROFILE_LOAD_FAILED', true);
  }
}

export function createAuthService(
  clientProvider: BackendClientWrapper = backendClient,
): AuthService {
  const resolveClient = (): AuthResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const getReadiness = (): BackendReadinessSnapshot =>
    clientProvider.getReadiness();

  const loadOwnProfile = async (
    userId: string,
  ): Promise<AuthResult<UserProfile | null>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }
    return fetchOwnProfileFromClient(clientResult.data, userId);
  };

  const getCurrentSession = async (): Promise<
    AuthResult<CurrentSessionData>
  > => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    const client = clientResult.data;

    try {
      const { data: sessionData, error: sessionError } =
        await client.auth.getSession();

      if (sessionError) {
        if (isNetworkFailure(sessionError)) {
          return createErrorResult('NETWORK_ERROR', true);
        }
        return createSuccessResult({
          status: 'unauthenticated',
          user: null,
          profile: null,
        });
      }

      if (sessionData.session === null) {
        return createSuccessResult({
          status: 'unauthenticated',
          user: null,
          profile: null,
        });
      }

      const { data: userData, error: userError } = await client.auth.getUser();

      if (userError) {
        if (isNetworkFailure(userError)) {
          return createErrorResult('NETWORK_ERROR', true);
        }
        return createSuccessResult({
          status: 'unauthenticated',
          user: null,
          profile: null,
        });
      }

      if (userData.user === null) {
        return createSuccessResult({
          status: 'unauthenticated',
          user: null,
          profile: null,
        });
      }

      const profileResult = await fetchOwnProfileFromClient(
        client,
        userData.user.id,
      );
      if (!profileResult.ok) {
        return profileResult;
      }

      return createSuccessResult({
        status: 'authenticated',
        user: mapAuthUser(userData.user),
        profile: profileResult.data,
      });
    } catch (error: unknown) {
      if (isNetworkFailure(error)) {
        return createErrorResult('NETWORK_ERROR', true);
      }
      return createErrorResult('UNEXPECTED_ERROR', true);
    }
  };

  const confirmAdultMajority = async (
    userId: string,
  ): Promise<AuthResult<UserProfile>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data
        .from('profiles')
        .update({ is_adult_confirmed: true })
        .eq('id', userId)
        .select(PROFILE_SELECT_COLUMNS)
        .maybeSingle<ProfileRow>();

      if (error || data === null) {
        return createErrorResult('PROFILE_LOAD_FAILED', true);
      }

      return createSuccessResult(mapProfileRow(data));
    } catch (error: unknown) {
      if (isNetworkFailure(error)) {
        return createErrorResult('NETWORK_ERROR', true);
      }
      return createErrorResult('PROFILE_LOAD_FAILED', true);
    }
  };

  const subscribeAuthChanges = (
    listener: (event: AuthStateChangeEvent) => void,
  ): (() => void) => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return () => {};
    }

    const { data } = clientResult.data.auth.onAuthStateChange(
      (event, session) => {
        listener({
          event: mapAuthChangeEvent(event),
          hasSession: session !== null,
          user: session?.user ? mapAuthUser(session.user) : null,
        });
      },
    );

    return () => {
      data.subscription.unsubscribe();
    };
  };

  const signUp = async (
    input: SignUpInput,
  ): Promise<AuthResult<SignUpOutcome>> => {
    if (input.isAdultConfirmed !== true) {
      return createErrorResult('ADULT_CONFIRMATION_REQUIRED', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    const emailRedirectTo = buildFixedRedirectUrl(input.origin, '/login');
    if (emailRedirectTo === null) {
      return createErrorResult('INVALID_CONFIG', false);
    }

    const trimmedEmail = input.email.trim();
    const trimmedDisplayName = input.displayName?.trim() ?? '';
    const metadata: Record<string, unknown> = {
      is_adult_confirmed: true,
      ...(trimmedDisplayName.length > 0
        ? { display_name: trimmedDisplayName }
        : {}),
    };

    try {
      const { data, error } = await clientResult.data.auth.signUp({
        email: trimmedEmail,
        password: input.password,
        options: {
          emailRedirectTo,
          data: metadata,
        },
      });

      if (error) {
        const info = extractErrorInfo(error);
        if (
          info.code !== undefined &&
          EXISTING_ACCOUNT_ERROR_CODES.has(info.code)
        ) {
          return createSuccessResult({ outcome: 'confirmation_required' });
        }
        const mapped = mapSupabaseAuthError(error, 'signUp');
        return createErrorResult(mapped.code, mapped.retryable);
      }

      const identities = data.user?.identities;
      const isRepeatedUnconfirmedIdentity =
        Array.isArray(identities) && identities.length === 0;

      if (
        data.session === null ||
        data.user === null ||
        isRepeatedUnconfirmedIdentity
      ) {
        return createSuccessResult({ outcome: 'confirmation_required' });
      }

      const profileResult = await fetchOwnProfileFromClient(
        clientResult.data,
        data.user.id,
      );
      if (!profileResult.ok) {
        return profileResult;
      }

      return createSuccessResult({
        outcome: 'authenticated',
        user: mapAuthUser(data.user),
        profile: profileResult.data,
      });
    } catch (error: unknown) {
      const mapped = mapSupabaseAuthError(error, 'signUp');
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const signIn = async (
    input: SignInInput,
  ): Promise<AuthResult<SignedInSession>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } =
        await clientResult.data.auth.signInWithPassword({
          email: input.email.trim(),
          password: input.password,
        });

      if (error) {
        const mapped = mapSupabaseAuthError(error, 'signIn');
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (data.user === null) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const profileResult = await fetchOwnProfileFromClient(
        clientResult.data,
        data.user.id,
      );
      if (!profileResult.ok) {
        return profileResult;
      }

      return createSuccessResult({
        user: mapAuthUser(data.user),
        profile: profileResult.data,
      });
    } catch (error: unknown) {
      const mapped = mapSupabaseAuthError(error, 'signIn');
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const signOut = async (): Promise<AuthResult<void>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { error } = await clientResult.data.auth.signOut();
      if (error) {
        const mapped = mapSupabaseAuthError(error, 'signOut');
        return createErrorResult(mapped.code, mapped.retryable);
      }
      return createSuccessResult(undefined);
    } catch (error: unknown) {
      const mapped = mapSupabaseAuthError(error, 'signOut');
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const requestPasswordReset = async (
    input: PasswordResetRequestInput,
  ): Promise<AuthResult<void>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    const redirectTo = buildFixedRedirectUrl(input.origin, '/reset-password');
    if (redirectTo === null) {
      return createErrorResult('INVALID_CONFIG', false);
    }

    try {
      const { error } = await clientResult.data.auth.resetPasswordForEmail(
        input.email.trim(),
        { redirectTo },
      );

      if (error) {
        if (isNetworkFailure(error)) {
          return createErrorResult('NETWORK_ERROR', true);
        }

        const info = extractErrorInfo(error);
        if (
          (info.code !== undefined && RATE_LIMIT_ERROR_CODES.has(info.code)) ||
          info.status === 429
        ) {
          return createErrorResult('RATE_LIMITED', true);
        }

        if (
          (info.code !== undefined &&
            RESET_ANTI_ENUMERATION_CODES.has(info.code)) ||
          info.status === 400 ||
          info.status === 404
        ) {
          return createSuccessResult(undefined);
        }

        const mapped = mapSupabaseAuthError(error, 'resetRequest');
        return createErrorResult(mapped.code, mapped.retryable);
      }

      return createSuccessResult(undefined);
    } catch (error: unknown) {
      const mapped = mapSupabaseAuthError(error, 'resetRequest');
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  const updatePassword = async (
    input: UpdatePasswordInput,
  ): Promise<AuthResult<void>> => {
    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    const client = clientResult.data;

    try {
      const { data: sessionData, error: sessionError } =
        await client.auth.getSession();

      if (sessionError) {
        if (isNetworkFailure(sessionError)) {
          return createErrorResult('NETWORK_ERROR', true);
        }
        return createErrorResult('RECOVERY_SESSION_REQUIRED', false);
      }

      if (sessionData.session === null) {
        return createErrorResult('RECOVERY_SESSION_REQUIRED', false);
      }

      const { error } = await client.auth.updateUser({
        password: input.newPassword,
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error, 'updatePassword');
        return createErrorResult(mapped.code, mapped.retryable);
      }

      return createSuccessResult(undefined);
    } catch (error: unknown) {
      const mapped = mapSupabaseAuthError(error, 'updatePassword');
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    getReadiness,
    getCurrentSession,
    loadOwnProfile,
    confirmAdultMajority,
    subscribeAuthChanges,
    signUp,
    signIn,
    signOut,
    requestPasswordReset,
    updatePassword,
  };
}

export const authService: AuthService = createAuthService();
