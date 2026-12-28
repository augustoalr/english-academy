import { describe, expect, it } from 'vitest';
import {
  MAX_DISPLAY_NAME_LENGTH,
  normalizeDisplayNameInput,
} from './profile';

describe('dominio de perfil de estudiante (T-22)', () => {
  it('conserva nombres válidos con tildes, eñe y espacios internos', () => {
    expect(normalizeDisplayNameInput('Ana Sofía Núñez')).toEqual({
      ok: true,
      value: 'Ana Sofía Núñez',
    });
    expect(normalizeDisplayNameInput("María José O'Connor")).toEqual({
      ok: true,
      value: "María José O'Connor",
    });
  });

  it('recorta espacios estándar y NBSP en los extremos', () => {
    expect(normalizeDisplayNameInput('   Carlos Mendoza   ')).toEqual({
      ok: true,
      value: 'Carlos Mendoza',
    });
    expect(
      normalizeDisplayNameInput('\u00A0\t  Lucía Pérez  \n\u00A0'),
    ).toEqual({
      ok: true,
      value: 'Lucía Pérez',
    });
  });

  it('normaliza cadena vacía, solo espacios o solo NBSP a null', () => {
    expect(normalizeDisplayNameInput('')).toEqual({ ok: true, value: null });
    expect(normalizeDisplayNameInput('     ')).toEqual({
      ok: true,
      value: null,
    });
    expect(normalizeDisplayNameInput('\u00A0\u00A0\u00A0')).toEqual({
      ok: true,
      value: null,
    });
    expect(normalizeDisplayNameInput(' \t\n\r\u00A0 ')).toEqual({
      ok: true,
      value: null,
    });
  });

  it('acepta exactamente 100 caracteres (incluso con espacios en los bordes) y rechaza 101', () => {
    const exact100 = 'a'.repeat(MAX_DISPLAY_NAME_LENGTH);
    expect(normalizeDisplayNameInput(exact100)).toEqual({
      ok: true,
      value: exact100,
    });
    expect(
      normalizeDisplayNameInput(`\u00A0 ${exact100} \u00A0`),
    ).toEqual({
      ok: true,
      value: exact100,
    });

    const over100 = 'a'.repeat(MAX_DISPLAY_NAME_LENGTH + 1);
    expect(normalizeDisplayNameInput(over100)).toEqual({
      ok: false,
      code: 'TOO_LONG',
    });
  });

  it('rechaza caracteres de control ASCII dentro del nombre', () => {
    const invalidInputs = [
      'Ana\u0000García',
      'Ana\u0007',
      'Ana\nGarcía',
      'Ana\tGarcía',
      'Ana\u001fGarcía',
      'Ana\u007f',
      '\u0000',
    ];

    for (const candidate of invalidInputs) {
      expect(normalizeDisplayNameInput(candidate)).toEqual({
        ok: false,
        code: 'INVALID_CHARACTERS',
      });
    }
  });
});
