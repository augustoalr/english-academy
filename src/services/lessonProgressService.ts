import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import { findForbiddenPublicCurriculumKeys } from '../domain/curriculumSchema';
import {
  CompleteLessonInputSchema,
  CompleteLessonResponseSchema,
  type CompleteLessonResponse,
  type LessonProgressErrorCode,
  type LessonProgressResult,
} from '../domain/lessonProgress';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

interface RpcLikeError {
  readonly code?: string;
  readonly hint?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

export interface LessonProgressService {
  readonly completeLesson: (
    lessonVersionId: string,
  ) => Promise<LessonProgressResult<CompleteLessonResponse>>;
}

const NETWORK_ERROR_MESSAGE_PATTERN =
  /failed to fetch|fetch failed|networkerror|network request failed|econnrefused|etimedout/i;

function extractRpcErrorInfo(error: unknown): RpcLikeError {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const record = error as Record<string, unknown>;
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    hint: typeof record.hint === 'string' ? record.hint : undefined,
    status: typeof record.status === 'number' ? record.status : undefined,
    name: typeof record.name === 'string' ? record.name : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  };
}

function isNetworkFailure(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true;
  }

  const info = extractRpcErrorInfo(error);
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

function mapCompleteLessonRpcError(error: unknown): {
  readonly code: LessonProgressErrorCode;
  readonly retryable: boolean;
} {
  if (isNetworkFailure(error)) {
    return { code: 'NETWORK_ERROR', retryable: true };
  }

  const info = extractRpcErrorInfo(error);

  if (
    info.code === '42501' ||
    info.code === 'PGRST301' ||
    info.status === 401 ||
    info.status === 403
  ) {
    return { code: 'UNAUTHENTICATED', retryable: false };
  }

  if (info.code === 'P0001' && info.hint === 'LESSON_LOCKED') {
    return { code: 'LESSON_LOCKED', retryable: false };
  }

  if (
    info.code === 'P0001' &&
    info.hint === 'INCOMPLETE_REQUIRED_EXERCISES'
  ) {
    return { code: 'INCOMPLETE_REQUIRED_EXERCISES', retryable: false };
  }

  if (
    info.code === 'P0001' &&
    info.hint === 'INSUFFICIENT_CORRECT_EXERCISES'
  ) {
    return { code: 'INSUFFICIENT_CORRECT_EXERCISES', retryable: false };
  }

  if (info.code === 'P0002') {
    return { code: 'LESSON_NOT_AVAILABLE', retryable: false };
  }

  if (info.status !== undefined && info.status >= 500) {
    return { code: 'UNEXPECTED_ERROR', retryable: true };
  }

  return { code: 'UNEXPECTED_ERROR', retryable: false };
}

export function createLessonProgressService(
  clientProvider: BackendClientWrapper = backendClient,
): LessonProgressService {
  const resolveClient = (): LessonProgressResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  const completeLesson = async (
    lessonVersionId: string,
  ): Promise<LessonProgressResult<CompleteLessonResponse>> => {
    const parsedVersionId = CompleteLessonInputSchema.safeParse(lessonVersionId);
    if (!parsedVersionId.success) {
      return createErrorResult('LESSON_NOT_AVAILABLE', false);
    }

    const clientResult = resolveClient();
    if (!clientResult.ok) {
      return clientResult;
    }

    try {
      const { data, error } = await clientResult.data.rpc('complete_lesson', {
        p_lesson_version_id: parsedVersionId.data,
      });

      if (error) {
        const mapped = mapCompleteLessonRpcError(error);
        return createErrorResult(mapped.code, mapped.retryable);
      }

      if (findForbiddenPublicCurriculumKeys(data).length > 0) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      const parsedResponse = CompleteLessonResponseSchema.safeParse(data);
      if (!parsedResponse.success) {
        return createErrorResult('UNEXPECTED_ERROR', false);
      }

      return createSuccessResult(parsedResponse.data);
    } catch (error: unknown) {
      const mapped = mapCompleteLessonRpcError(error);
      return createErrorResult(mapped.code, mapped.retryable);
    }
  };

  return {
    completeLesson,
  };
}

export const lessonProgressService: LessonProgressService =
  createLessonProgressService();
