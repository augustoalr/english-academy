import type { SupabaseClient } from '@supabase/supabase-js';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import type { UserProfile } from '../domain/auth';
import {
  normalizeDisplayNameInput,
  type ProfileErrorCode,
  type ProfileResult,
  type UpdateDisplayNameInput,
} from '../domain/profile';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface ProfileService {
  readonly updateDisplayName: (
    input: UpdateDisplayNameInput,
  ) => Promise<ProfileResult<UserProfile>>;
}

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
  readonly message?: string;
}

const PROFILE_SELECT_COLUMNS =
  'id, display_name, is_adult_confirmed, preferred_locale';

const NETWORK_ERROR_MESSAGE_PATTERN =
  /failed to fetch|fetch failed|networkerror|network request failed|econnrefused|etimedout/i;

function extractErrorInfo(error: unknown): SupabaseLikeError {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const record = error as Record<string, unknown>;
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    status: typeof record.status === 'number' ? record.status : undefined,
    name: typeof record.name === 'string' ? record.name : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  };
}

function isNetworkFailure(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true;
  }

  const info = extractErrorInfo(error);
  if (
    info.name === 'FetchError' ||
    info.name === 'AuthRetryableFetchError' ||
    info.code === 'request_timeout' ||
    info.status === 0
  ) {
    return true;
  }

  if (
    (info.code === undefined || info.code === '') &&
    info.message !== undefined &&
    NETWORK_ERROR_MESSAGE_PATTERN.test(info.message)
  ) {
    return true;
  }

  return false;
}

function mapProfileUpdateError(error: unknown): {
  readonly code: ProfileErrorCode;
  readonly retryable: boolean;
} {
  if (isNetworkFailure(error)) {
    return { code: 'NETWORK_ERROR', retryable: true };
  }

  const info = extractErrorInfo(error);

  if (
    info.status === 401 ||
    info.code === 'PGRST301' ||
    info.code === '42501' ||
    info.status === 403
  ) {
    return { code: 'UNAUTHENTICATED', retryable: false };
  }

  if (info.code === '23514' || info.code === '22001') {
    return { code: 'INVALID_DISPLAY_NAME', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

function parseProfileRow(raw: unknown): UserProfile | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  if (typeof record.id !== 'string' || record.id.trim().length === 0) {
    return null;
  }

  if (typeof record.is_adult_confirmed !== 'boolean') {
    return null;
  }

  if (
    record.display_name !== null &&
    typeof record.display_name !== 'string'
  ) {
    return null;
  }

  return {
    id: record.id,
    displayName: record.display_name,
    isAdultConfirmed: record.is_adult_confirmed,
    preferredLocale: 'es',
  };
}

export function createProfileService(
  clientProvider: BackendClientWrapper = backendClient,
): ProfileService {
  const resolveClient = (): ProfileResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<ProfileErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const updateDisplayName = async (
    input: UpdateDisplayNameInput,
  ): Promise<ProfileResult<UserProfile>> => {
    if (input.userId.trim().length === 0) {
      return createErrorResult('INVALID_DISPLAY_NAME', false);
    }

    const normalized = normalizeDisplayNameInput(input.displayName);
    if (!normalized.ok) {
      return createErrorResult('INVALID_DISPLAY_NAME', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data
        .from('profiles')
        .update({ display_name: normalized.value })
        .eq('id', input.userId)
        .select(PROFILE_SELECT_COLUMNS)
        .maybeSingle<ProfileRow>();

      if (error) {
        const mapped = mapProfileUpdateError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (data === null) {
        return createErrorResult('PROFILE_NOT_FOUND', false);
      }

      const mappedProfile = parseProfileRow(data);
      if (mappedProfile === null) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(mappedProfile);
    } catch (error: unknown) {
      const mapped = mapProfileUpdateError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    updateDisplayName,
  };
}

export const profileService: ProfileService = createProfileService();
