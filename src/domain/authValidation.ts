export const MIN_PASSWORD_LENGTH = 8;
export const MAX_DISPLAY_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type AuthFieldErrorCode =
  | 'EMAIL_REQUIRED'
  | 'EMAIL_INVALID'
  | 'PASSWORD_REQUIRED'
  | 'PASSWORD_TOO_SHORT'
  | 'PASSWORD_CONFIRMATION_REQUIRED'
  | 'PASSWORDS_DO_NOT_MATCH'
  | 'DISPLAY_NAME_TOO_LONG'
  | 'ADULT_CONFIRMATION_REQUIRED';

export interface ValidationResult<T, F extends string> {
  readonly isValid: boolean;
  readonly value: T | null;
  readonly errors: Readonly<Partial<Record<F, AuthFieldErrorCode>>>;
}

export interface LoginFormValues {
  readonly email: string;
  readonly password: string;
}

export interface ValidatedLoginValues {
  readonly email: string;
  readonly password: string;
}

export type LoginFieldName = 'email' | 'password';

export interface RegisterFormValues {
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly displayName: string;
  readonly isAdultConfirmed: boolean;
}

export interface ValidatedRegisterValues {
  readonly email: string;
  readonly password: string;
  readonly displayName: string | null;
  readonly isAdultConfirmed: true;
}

export type RegisterFieldName =
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'displayName'
  | 'isAdultConfirmed';

export interface ForgotPasswordFormValues {
  readonly email: string;
}

export interface ValidatedForgotPasswordValues {
  readonly email: string;
}

export type ForgotPasswordFieldName = 'email';

export interface ResetPasswordFormValues {
  readonly password: string;
  readonly confirmPassword: string;
}

export interface ValidatedResetPasswordValues {
  readonly newPassword: string;
}

export type ResetPasswordFieldName = 'password' | 'confirmPassword';

export function validateEmail(rawEmail: string): {
  readonly normalized: string;
  readonly error: AuthFieldErrorCode | null;
} {
  const normalized = rawEmail.trim();
  if (normalized.length === 0) {
    return { normalized, error: 'EMAIL_REQUIRED' };
  }
  if (normalized.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(normalized)) {
    return { normalized, error: 'EMAIL_INVALID' };
  }
  return { normalized, error: null };
}

export function validateDisplayName(rawDisplayName: string): {
  readonly normalized: string | null;
  readonly error: AuthFieldErrorCode | null;
} {
  const trimmed = rawDisplayName.trim();
  if (trimmed.length === 0) {
    return { normalized: null, error: null };
  }
  if (trimmed.length > MAX_DISPLAY_NAME_LENGTH) {
    return { normalized: null, error: 'DISPLAY_NAME_TOO_LONG' };
  }
  return { normalized: trimmed, error: null };
}

export function validateNewPassword(
  password: string,
  confirmPassword: string,
): {
  readonly passwordError: AuthFieldErrorCode | null;
  readonly confirmPasswordError: AuthFieldErrorCode | null;
} {
  let passwordError: AuthFieldErrorCode | null = null;
  if (password.length === 0) {
    passwordError = 'PASSWORD_REQUIRED';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    passwordError = 'PASSWORD_TOO_SHORT';
  }

  let confirmPasswordError: AuthFieldErrorCode | null = null;
  if (confirmPassword.length === 0) {
    confirmPasswordError = 'PASSWORD_CONFIRMATION_REQUIRED';
  } else if (password !== confirmPassword) {
    confirmPasswordError = 'PASSWORDS_DO_NOT_MATCH';
  }

  return { passwordError, confirmPasswordError };
}

export function validateLoginForm(
  values: LoginFormValues,
): ValidationResult<ValidatedLoginValues, LoginFieldName> {
  const errors: Partial<Record<LoginFieldName, AuthFieldErrorCode>> = {};

  const emailCheck = validateEmail(values.email);
  if (emailCheck.error !== null) {
    errors.email = emailCheck.error;
  }

  if (values.password.length === 0) {
    errors.password = 'PASSWORD_REQUIRED';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, value: null, errors };
  }

  return {
    isValid: true,
    value: {
      email: emailCheck.normalized,
      password: values.password,
    },
    errors,
  };
}

export function validateRegisterForm(
  values: RegisterFormValues,
): ValidationResult<ValidatedRegisterValues, RegisterFieldName> {
  const errors: Partial<Record<RegisterFieldName, AuthFieldErrorCode>> = {};

  const emailCheck = validateEmail(values.email);
  if (emailCheck.error !== null) {
    errors.email = emailCheck.error;
  }

  const displayNameCheck = validateDisplayName(values.displayName);
  if (displayNameCheck.error !== null) {
    errors.displayName = displayNameCheck.error;
  }

  const passwordCheck = validateNewPassword(
    values.password,
    values.confirmPassword,
  );
  if (passwordCheck.passwordError !== null) {
    errors.password = passwordCheck.passwordError;
  }
  if (passwordCheck.confirmPasswordError !== null) {
    errors.confirmPassword = passwordCheck.confirmPasswordError;
  }

  if (values.isAdultConfirmed !== true) {
    errors.isAdultConfirmed = 'ADULT_CONFIRMATION_REQUIRED';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, value: null, errors };
  }

  return {
    isValid: true,
    value: {
      email: emailCheck.normalized,
      password: values.password,
      displayName: displayNameCheck.normalized,
      isAdultConfirmed: true,
    },
    errors,
  };
}

export function validateForgotPasswordForm(
  values: ForgotPasswordFormValues,
): ValidationResult<ValidatedForgotPasswordValues, ForgotPasswordFieldName> {
  const errors: Partial<Record<ForgotPasswordFieldName, AuthFieldErrorCode>> = {};

  const emailCheck = validateEmail(values.email);
  if (emailCheck.error !== null) {
    errors.email = emailCheck.error;
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, value: null, errors };
  }

  return {
    isValid: true,
    value: { email: emailCheck.normalized },
    errors,
  };
}

export function validateResetPasswordForm(
  values: ResetPasswordFormValues,
): ValidationResult<ValidatedResetPasswordValues, ResetPasswordFieldName> {
  const errors: Partial<Record<ResetPasswordFieldName, AuthFieldErrorCode>> = {};

  const passwordCheck = validateNewPassword(
    values.password,
    values.confirmPassword,
  );
  if (passwordCheck.passwordError !== null) {
    errors.password = passwordCheck.passwordError;
  }
  if (passwordCheck.confirmPasswordError !== null) {
    errors.confirmPassword = passwordCheck.confirmPasswordError;
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, value: null, errors };
  }

  return {
    isValid: true,
    value: { newPassword: values.password },
    errors,
  };
}
