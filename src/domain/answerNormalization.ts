import type { NormalizationRules } from './curriculumSchema';

/**
 * Clase explícita de espacios compartida con PostgreSQL
 * (`E'[ \t\n\r\f\u000B\u00A0]'`) para garantizar paridad exacta con NBSP (U+00A0)
 * entre PGlite/PostgreSQL y JavaScript.
 */
const EDGE_WHITESPACE_PATTERN = /^[ \t\n\r\f\v\u00A0]+|[ \t\n\r\f\v\u00A0]+$/g;
const INTERNAL_WHITESPACE_PATTERN = /[ \t\n\r\f\v\u00A0]+/g;
const TYPOGRAPHIC_APOSTROPHE_PATTERN = /[\u2019\u2018`]/g;
const TERMINAL_PUNCTUATION_PATTERN = /[.!?]+$/;

export function trimExerciseWhitespace(input: string): string {
  return input.replace(EDGE_WHITESPACE_PATTERN, '');
}

/**
 * Pipeline conservador de normalización de respuestas (docs/curriculum/INDEX.md §3.4).
 * Espejo exacto de `private.normalize_exercise_text(text, jsonb)` en PostgreSQL.
 * Sin coincidencia difusa (fuzzy matching) que acepte errores gramaticales.
 */
export function normalizeExerciseText(
  input: string,
  rules: NormalizationRules,
): string {
  let normalized = input;

  if (rules.unicode_nfc) {
    normalized = normalized.normalize('NFC');
  }

  if (rules.trim_whitespace) {
    normalized = trimExerciseWhitespace(normalized);
  }

  if (rules.collapse_internal_whitespace) {
    normalized = normalized.replace(INTERNAL_WHITESPACE_PATTERN, ' ');
  }

  if (rules.normalize_typographic_apostrophe) {
    normalized = normalized.replace(TYPOGRAPHIC_APOSTROPHE_PATTERN, "'");
  }

  if (rules.strip_terminal_punctuation) {
    normalized = normalized.replace(TERMINAL_PUNCTUATION_PATTERN, '');
    if (rules.trim_whitespace) {
      normalized = trimExerciseWhitespace(normalized);
    }
  }

  if (rules.case_insensitive) {
    normalized = normalized.toLowerCase();
  }

  return normalized;
}

/**
 * Verifica que `orderedTokens` contiene exactamente el mismo multiset
 * (sensible a mayúsculas, puntuación y multiplicidad) que `expectedTokens`.
 */
export function hasMatchingTokenMultiset(
  expectedTokens: readonly string[],
  orderedTokens: readonly string[],
): boolean {
  if (expectedTokens.length !== orderedTokens.length) {
    return false;
  }

  const tokenCounts = new Map<string, number>();
  for (const token of expectedTokens) {
    tokenCounts.set(token, (tokenCounts.get(token) ?? 0) + 1);
  }

  for (const token of orderedTokens) {
    const remaining = tokenCounts.get(token);
    if (remaining === undefined || remaining <= 0) {
      return false;
    }
    tokenCounts.set(token, remaining - 1);
  }

  return true;
}
