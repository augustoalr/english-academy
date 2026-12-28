import { trimExerciseWhitespace } from './answerNormalization';
import type { ServiceResult } from './appStatus';

export const MAX_DISPLAY_NAME_LENGTH = 100;

export type ProfileErrorCode =
  | 'INVALID_DISPLAY_NAME'
  | 'UNAUTHENTICATED'
  | 'PROFILE_NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type ProfileResult<T> = ServiceResult<T, ProfileErrorCode>;

export interface UpdateDisplayNameInput {
  readonly userId: string;
  readonly displayName: string;
}

export type DisplayNameValidationErrorCode = 'TOO_LONG' | 'INVALID_CHARACTERS';

export type DisplayNameValidationResult =
  | { readonly ok: true; readonly value: string | null }
  | { readonly ok: false; readonly code: DisplayNameValidationErrorCode };

// eslint-disable-next-line no-control-regex
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

export function normalizeDisplayNameInput(
  raw: string,
): DisplayNameValidationResult {
  const trimmed = trimExerciseWhitespace(raw);

  if (trimmed.length === 0) {
    return { ok: true, value: null };
  }

  if (CONTROL_CHAR_PATTERN.test(trimmed)) {
    return { ok: false, code: 'INVALID_CHARACTERS' };
  }

  if (trimmed.length > MAX_DISPLAY_NAME_LENGTH) {
    return { ok: false, code: 'TOO_LONG' };
  }

  return { ok: true, value: trimmed };
}
