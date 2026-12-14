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

export interface ServiceError {
  readonly code: ServiceErrorCode;
  readonly retryable: boolean;
}

export type ServiceResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ServiceError };

export interface BackendReadinessSnapshot {
  readonly status: BackendConnectionStatus;
  readonly isConfigured: boolean;
  readonly missingVariables: readonly RequiredSupabaseEnvVar[];
  readonly hasInvalidUrl: boolean;
}

export function createSuccessResult<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

export function createErrorResult(
  code: ServiceErrorCode,
  retryable = false,
): ServiceResult<never> {
  return {
    ok: false,
    error: {
      code,
      retryable,
    },
  };
}
