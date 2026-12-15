export type AsyncViewState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

export type PreviewableState = 'ready' | 'loading' | 'error' | 'empty';

export type BackendConnectionStatus = 'configured' | 'unconfigured';

export type RequiredSupabaseEnvVar =
  | 'VITE_SUPABASE_URL'
  | 'VITE_SUPABASE_ANON_KEY';

export type ServiceErrorCode =
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export interface ServiceError<E extends string = ServiceErrorCode> {
  readonly code: E;
  readonly retryable: boolean;
}

export type ServiceResult<T, E extends string = ServiceErrorCode> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ServiceError<E> };

export interface BackendReadinessSnapshot {
  readonly status: BackendConnectionStatus;
  readonly isConfigured: boolean;
  readonly missingVariables: readonly RequiredSupabaseEnvVar[];
  readonly hasInvalidUrl: boolean;
}

export function createSuccessResult<T>(data: T): ServiceResult<T, never> {
  return { ok: true, data };
}

export function createErrorResult<E extends string = ServiceErrorCode>(
  code: E,
  retryable = false,
): ServiceResult<never, E> {
  return {
    ok: false,
    error: {
      code,
      retryable,
    },
  };
}
