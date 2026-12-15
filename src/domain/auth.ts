import type { ServiceResult } from './appStatus';

export type SupportedLocale = 'es';

export interface AuthUser {
  readonly id: string;
  readonly email: string;
}

export interface UserProfile {
  readonly id: string;
  readonly displayName: string | null;
  readonly isAdultConfirmed: boolean;
  readonly preferredLocale: SupportedLocale;
}

export type AuthSessionStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'recovery'
  | 'unconfigured';

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_NOT_CONFIRMED'
  | 'RATE_LIMITED'
  | 'NETWORK_ERROR'
  | 'WEAK_PASSWORD'
  | 'RECOVERY_SESSION_REQUIRED'
  | 'PROFILE_LOAD_FAILED'
  | 'ADULT_CONFIRMATION_REQUIRED'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type AuthResult<T> = ServiceResult<T, AuthErrorCode>;

export interface AuthSessionSnapshot {
  readonly status: AuthSessionStatus;
  readonly user: AuthUser | null;
  readonly profile: UserProfile | null;
  readonly errorCode: AuthErrorCode | null;
}

export type CurrentSessionData =
  | {
      readonly status: 'unauthenticated';
      readonly user: null;
      readonly profile: null;
    }
  | {
      readonly status: 'authenticated';
      readonly user: AuthUser;
      readonly profile: UserProfile | null;
    };

export type AuthChangeEventType =
  | 'INITIAL_SESSION'
  | 'SIGNED_IN'
  | 'SIGNED_OUT'
  | 'TOKEN_REFRESHED'
  | 'USER_UPDATED'
  | 'PASSWORD_RECOVERY'
  | 'OTHER';

export interface AuthStateChangeEvent {
  readonly event: AuthChangeEventType;
  readonly hasSession: boolean;
  readonly user: AuthUser | null;
}

export interface SignUpInput {
  readonly email: string;
  readonly password: string;
  readonly displayName?: string;
  readonly isAdultConfirmed: boolean;
  readonly origin: string;
}

export type SignUpOutcome =
  | {
      readonly outcome: 'confirmation_required';
    }
  | {
      readonly outcome: 'authenticated';
      readonly user: AuthUser;
      readonly profile: UserProfile | null;
    };

export interface SignInInput {
  readonly email: string;
  readonly password: string;
}

export interface SignedInSession {
  readonly user: AuthUser;
  readonly profile: UserProfile | null;
}

export interface PasswordResetRequestInput {
  readonly email: string;
  readonly origin: string;
}

export interface UpdatePasswordInput {
  readonly newPassword: string;
}
