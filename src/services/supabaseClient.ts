import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
  type BackendReadinessSnapshot,
  type RequiredSupabaseEnvVar,
  type ServiceResult,
} from '../domain/appStatus';

export interface SupabaseEnvSource {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

export interface SupabaseConfigState {
  readonly isConfigured: boolean;
  readonly url: string | null;
  readonly anonKey: string | null;
  readonly missingVariables: readonly RequiredSupabaseEnvVar[];
  readonly hasInvalidUrl: boolean;
}

export interface BackendClientWrapper {
  readonly isConfigured: boolean;
  readonly getReadiness: () => BackendReadinessSnapshot;
  readonly getClient: () => ServiceResult<SupabaseClient>;
}

function isValidHttpUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function readBrowserEnv(): SupabaseEnvSource {
  return {
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  };
}

export function readSupabaseConfig(
  env: SupabaseEnvSource = readBrowserEnv(),
): SupabaseConfigState {
  const rawUrl = typeof env.VITE_SUPABASE_URL === 'string'
    ? env.VITE_SUPABASE_URL.trim()
    : '';
  const rawAnonKey = typeof env.VITE_SUPABASE_ANON_KEY === 'string'
    ? env.VITE_SUPABASE_ANON_KEY.trim()
    : '';

  const missingVariables: RequiredSupabaseEnvVar[] = [];
  if (rawUrl.length === 0) {
    missingVariables.push('VITE_SUPABASE_URL');
  }
  if (rawAnonKey.length === 0) {
    missingVariables.push('VITE_SUPABASE_ANON_KEY');
  }

  if (missingVariables.length > 0) {
    return {
      isConfigured: false,
      url: null,
      anonKey: null,
      missingVariables,
      hasInvalidUrl: false,
    };
  }

  if (!isValidHttpUrl(rawUrl)) {
    return {
      isConfigured: false,
      url: null,
      anonKey: null,
      missingVariables: [],
      hasInvalidUrl: true,
    };
  }

  return {
    isConfigured: true,
    url: rawUrl,
    anonKey: rawAnonKey,
    missingVariables: [],
    hasInvalidUrl: false,
  };
}

export function createBackendClient(
  env?: SupabaseEnvSource,
): BackendClientWrapper {
  const config = readSupabaseConfig(env);
  let cachedClient: SupabaseClient | null = null;

  const getReadiness = (): BackendReadinessSnapshot => ({
    status: config.isConfigured ? 'configured' : 'unconfigured',
    isConfigured: config.isConfigured,
    missingVariables: config.missingVariables,
    hasInvalidUrl: config.hasInvalidUrl,
  });

  const getClient = (): ServiceResult<SupabaseClient> => {
    if (config.hasInvalidUrl) {
      return createErrorResult('INVALID_CONFIG', false);
    }

    if (!config.isConfigured || config.url === null || config.anonKey === null) {
      return createErrorResult('BACKEND_NOT_CONFIGURED', false);
    }

    if (cachedClient === null) {
      cachedClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
        },
      });
    }

    return createSuccessResult(cachedClient);
  };

  return {
    isConfigured: config.isConfigured,
    getReadiness,
    getClient,
  };
}

export const backendClient: BackendClientWrapper = createBackendClient();
