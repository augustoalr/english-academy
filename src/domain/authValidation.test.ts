import { describe, expect, it } from 'vitest';
import {
  MAX_DISPLAY_NAME_LENGTH,
  validateDisplayName,
  validateEmail,
  validateForgotPasswordForm,
  validateLoginForm,
  validateRegisterForm,
  validateResetPasswordForm,
} from './authValidation';

describe('authValidation (dominio puro)', () => {
  it('valida y recorta espacios del correo electrónico', () => {
    expect(validateEmail('  ana.perez@example.com  ')).toEqual({
      normalized: 'ana.perez@example.com',
      error: null,
    });
    expect(validateEmail('   ')).toEqual({
      normalized: '',
      error: 'EMAIL_REQUIRED',
    });
    expect(validateEmail('correo-sin-arroba')).toEqual({
      normalized: 'correo-sin-arroba',
      error: 'EMAIL_INVALID',
    });
    expect(validateEmail('ana@dominio')).toEqual({
      normalized: 'ana@dominio',
      error: 'EMAIL_INVALID',
    });
  });

  it('valida displayName opcional alineado con el check de public.profiles (vacío o 1..100 tras trim)', () => {
    expect(validateDisplayName('')).toEqual({ normalized: null, error: null });
    expect(validateDisplayName('    ')).toEqual({
      normalized: null,
      error: null,
    });
    expect(validateDisplayName('  María López  ')).toEqual({
      normalized: 'María López',
      error: null,
    });

    const exact100 = 'a'.repeat(MAX_DISPLAY_NAME_LENGTH);
    expect(validateDisplayName(`  ${exact100}  `)).toEqual({
      normalized: exact100,
      error: null,
    });

    const tooLong = 'a'.repeat(MAX_DISPLAY_NAME_LENGTH + 1);
    expect(validateDisplayName(tooLong)).toEqual({
      normalized: null,
      error: 'DISPLAY_NAME_TOO_LONG',
    });
  });

  it('valida registro exigiendo +18, contraseña >= 8 caracteres y coincidencia de confirmación', () => {
    const invalid = validateRegisterForm({
      email: 'invalido',
      displayName: 'a'.repeat(101),
      password: 'corta',
      confirmPassword: 'otra',
      isAdultConfirmed: false,
    });

    expect(invalid.isValid).toBe(false);
    expect(invalid.value).toBeNull();
    expect(invalid.errors).toEqual({
      email: 'EMAIL_INVALID',
      displayName: 'DISPLAY_NAME_TOO_LONG',
      password: 'PASSWORD_TOO_SHORT',
      confirmPassword: 'PASSWORDS_DO_NOT_MATCH',
      isAdultConfirmed: 'ADULT_CONFIRMATION_REQUIRED',
    });

    const missingAdultOnly = validateRegisterForm({
      email: 'adulto@example.com',
      displayName: 'Carlos',
      password: 'PasswordSeguro1',
      confirmPassword: 'PasswordSeguro1',
      isAdultConfirmed: false,
    });
    expect(missingAdultOnly.isValid).toBe(false);
    expect(missingAdultOnly.errors).toEqual({
      isAdultConfirmed: 'ADULT_CONFIRMATION_REQUIRED',
    });

    const valid = validateRegisterForm({
      email: '  adulto@example.com ',
      displayName: '  Carlos Ruiz  ',
      password: 'PasswordSeguro1',
      confirmPassword: 'PasswordSeguro1',
      isAdultConfirmed: true,
    });
    expect(valid).toEqual({
      isValid: true,
      value: {
        email: 'adulto@example.com',
        displayName: 'Carlos Ruiz',
        password: 'PasswordSeguro1',
        isAdultConfirmed: true,
      },
      errors: {},
    });
  });

  it('valida formularios de inicio de sesión, recuperación y cambio de contraseña', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      isValid: false,
      value: null,
      errors: {
        email: 'EMAIL_REQUIRED',
        password: 'PASSWORD_REQUIRED',
      },
    });

    expect(
      validateLoginForm({
        email: ' estudiante@example.com ',
        password: 'mi-password',
      }),
    ).toEqual({
      isValid: true,
      value: {
        email: 'estudiante@example.com',
        password: 'mi-password',
      },
      errors: {},
    });

    expect(validateForgotPasswordForm({ email: 'mal' }).isValid).toBe(false);
    expect(
      validateForgotPasswordForm({ email: '  valido@example.com ' }),
    ).toEqual({
      isValid: true,
      value: { email: 'valido@example.com' },
      errors: {},
    });

    expect(
      validateResetPasswordForm({
        password: '1234567',
        confirmPassword: '',
      }),
    ).toEqual({
      isValid: false,
      value: null,
      errors: {
        password: 'PASSWORD_TOO_SHORT',
        confirmPassword: 'PASSWORD_CONFIRMATION_REQUIRED',
      },
    });

    expect(
      validateResetPasswordForm({
        password: 'NuevaPassword123',
        confirmPassword: 'NuevaPassword123',
      }),
    ).toEqual({
      isValid: true,
      value: { newPassword: 'NuevaPassword123' },
      errors: {},
    });
  });
});
