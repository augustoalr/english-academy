import { describe, expect, it } from 'vitest';
import {
  hasMatchingTokenMultiset,
  normalizeExerciseText,
  trimExerciseWhitespace,
} from './answerNormalization';
import {
  FORBIDDEN_PUBLIC_CURRICULUM_KEYS,
  type NormalizationRules,
} from './curriculumSchema';
import {
  ExerciseSubmissionSchema,
  SubmitAttemptResponseSchema,
} from './exerciseAttempt';

const ALL_RULES_ENABLED: NormalizationRules = {
  unicode_nfc: true,
  trim_whitespace: true,
  collapse_internal_whitespace: true,
  case_insensitive: true,
  normalize_typographic_apostrophe: true,
  strip_terminal_punctuation: true,
};

const ALL_RULES_DISABLED: NormalizationRules = {
  unicode_nfc: false,
  trim_whitespace: false,
  collapse_internal_whitespace: false,
  case_insensitive: false,
  normalize_typographic_apostrophe: false,
  strip_terminal_punctuation: false,
};

const SAMPLE_ATTEMPT_RESPONSE = {
  attempt_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  exercise_version_id: '20000000-0000-4000-8000-000000000103',
  exercise_id: 'A1-U01-L01-EX03',
  content_version: 1,
  is_correct: true,
  outcome: 'correct' as const,
  score: 1,
  max_score: 1,
  normalized_response: "i'm",
  feedback_es: '¡Correcto!',
  explanation_es: "Usa 'I'm' o 'I am' para presentarte.",
  example_en: "Hello! I'm Elena.",
  review_tags: {
    skill_tags: ['grammar'],
    grammar_tags: ['GRM-A1-01'],
    vocabulary_tags: ['VOC-A1-01'],
  },
  correct_answer_display: "I'm",
};

describe('normalizeExerciseText', () => {
  it('aplica Unicode NFC solo cuando unicode_nfc es true', () => {
    const decomposed = 'cafe\u0301';
    const composed = 'caf\u00e9';

    expect(
      normalizeExerciseText(decomposed, {
        ...ALL_RULES_DISABLED,
        unicode_nfc: true,
      }),
    ).toBe(composed);

    expect(
      normalizeExerciseText(decomposed, {
        ...ALL_RULES_DISABLED,
        unicode_nfc: false,
      }),
    ).toBe(decomposed);
  });

  it('recorta y colapsa espacios incluyendo tab, salto de línea, tabulación vertical y NBSP (U+00A0) sin alterar la letra v', () => {
    const input = '\u00A0\t\n Good\u00A0\u00A0\t\r\f\v evening,\u00A0very   well \u00A0';

    expect(
      normalizeExerciseText(input, {
        ...ALL_RULES_DISABLED,
        trim_whitespace: true,
      }),
    ).toBe('Good\u00A0\u00A0\t\r\f\v evening,\u00A0very   well');

    expect(
      normalizeExerciseText(input, {
        ...ALL_RULES_DISABLED,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
      }),
    ).toBe('Good evening, very well');

    expect(trimExerciseWhitespace(' \t\n\r\f\v\u00A0 ')).toBe('');
  });

  it('normaliza apóstrofos tipográficos U+2019, U+2018 y acento grave ` solo cuando normalize_typographic_apostrophe es true', () => {
    expect(
      normalizeExerciseText('I\u2019m, \u2018name\u2019s, I`m', {
        ...ALL_RULES_DISABLED,
        normalize_typographic_apostrophe: true,
      }),
    ).toBe("I'm, 'name's, I'm");

    expect(
      normalizeExerciseText('I\u2019m', {
        ...ALL_RULES_DISABLED,
        normalize_typographic_apostrophe: false,
      }),
    ).toBe('I\u2019m');
  });

  it('elimina puntuación terminal (. ! ?) y re-recorta espacios cuando trim_whitespace es true, pudiendo resultar en cadena vacía', () => {
    expect(
      normalizeExerciseText('\u00A0Hello   world\u00A0!!!\u00A0', ALL_RULES_ENABLED),
    ).toBe('hello world');

    expect(
      normalizeExerciseText('...', {
        ...ALL_RULES_DISABLED,
        strip_terminal_punctuation: true,
      }),
    ).toBe('');

    expect(
      normalizeExerciseText('\u00A0!?!\u00A0', ALL_RULES_ENABLED),
    ).toBe('');

    expect(
      normalizeExerciseText("I'm fine. Thanks!", {
        ...ALL_RULES_DISABLED,
        strip_terminal_punctuation: true,
      }),
    ).toBe("I'm fine. Thanks");
  });

  it('respeta case_insensitive true vs false y nunca aplica fuzzy matching', () => {
    expect(
      normalizeExerciseText("I'm From Peru", {
        ...ALL_RULES_DISABLED,
        case_insensitive: true,
      }),
    ).toBe("i'm from peru");

    expect(
      normalizeExerciseText("I'm From Peru", {
        ...ALL_RULES_DISABLED,
        case_insensitive: false,
      }),
    ).toBe("I'm From Peru");

    // Sin fuzzy matching: errores gramaticales siguen siendo distintos
    expect(normalizeExerciseText('im', ALL_RULES_ENABLED)).not.toBe(
      normalizeExerciseText("I'm", ALL_RULES_ENABLED),
    );
    expect(normalizeExerciseText('am', ALL_RULES_ENABLED)).not.toBe(
      normalizeExerciseText("I'm", ALL_RULES_ENABLED),
    );
  });
});

describe('hasMatchingTokenMultiset', () => {
  const expected = ['name', 'Hello,', 'Daniel.', 'my', 'is'] as const;

  it('acepta exactamente el mismo multiset en cualquier orden y con repetidos exactos', () => {
    expect(
      hasMatchingTokenMultiset(expected, [
        'Hello,',
        'my',
        'name',
        'is',
        'Daniel.',
      ]),
    ).toBe(true);

    expect(
      hasMatchingTokenMultiset(['to', 'meet', 'to'], ['meet', 'to', 'to']),
    ).toBe(true);
  });

  it('rechaza cambios de mayúsculas, puntuación, faltantes, duplicados o tokens concatenados', () => {
    expect(
      hasMatchingTokenMultiset(expected, [
        'hello,',
        'my',
        'name',
        'is',
        'Daniel.',
      ]),
    ).toBe(false);

    expect(
      hasMatchingTokenMultiset(expected, ['Hello,', 'my', 'name', 'is']),
    ).toBe(false);

    expect(
      hasMatchingTokenMultiset(expected, [
        'Hello,',
        'Hello,',
        'my',
        'name',
        'is',
      ]),
    ).toBe(false);

    expect(
      hasMatchingTokenMultiset(expected, ['Hello, my', 'name', 'is', 'Daniel.']),
    ).toBe(false);
  });
});

describe('ExerciseSubmissionSchema y SubmitAttemptResponseSchema', () => {
  it('valida los 3 tipos de envío y rechaza payloads inválidos o con claves extra', () => {
    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: '20000000-0000-4000-8000-000000000101',
        exerciseType: 'multiple_choice',
        response: { selected_option_id: 'b' },
      }).success,
    ).toBe(true);

    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: '20000000-0000-4000-8000-000000000103',
        exerciseType: 'fill_in_the_blank',
        response: { text: "\u00A0I’m\u00A0" },
      }).success,
    ).toBe(true);

    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: '20000000-0000-4000-8000-000000000105',
        exerciseType: 'word_ordering',
        response: { ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'] },
      }).success,
    ).toBe(true);

    // Solo espacios / NBSP rechazado
    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: '20000000-0000-4000-8000-000000000103',
        exerciseType: 'fill_in_the_blank',
        response: { text: ' \u00A0\t\n ' },
      }).success,
    ).toBe(false);

    // Clave extra rechazada (.strict())
    expect(
      ExerciseSubmissionSchema.safeParse({
        exerciseVersionId: '20000000-0000-4000-8000-000000000101',
        exerciseType: 'multiple_choice',
        response: { selected_option_id: 'b', padding: 'extra' },
      }).success,
    ).toBe(false);
  });

  it('acepta normalized_response vacío ("") y rechaza cualquier clave privada filtrada o inconsistencia', () => {
    const emptyNormalized = SubmitAttemptResponseSchema.safeParse({
      ...SAMPLE_ATTEMPT_RESPONSE,
      is_correct: false,
      outcome: 'incorrect',
      score: 0,
      normalized_response: '',
      correct_answer_display: null,
    });
    expect(emptyNormalized.success).toBe(true);

    for (const forbiddenKey of FORBIDDEN_PUBLIC_CURRICULUM_KEYS) {
      const leaked = SubmitAttemptResponseSchema.safeParse({
        ...SAMPLE_ATTEMPT_RESPONSE,
        [forbiddenKey]: 'secret',
      });
      expect(leaked.success).toBe(false);
    }

    // Incorrecto nunca puede traer correct_answer_display distinto de null
    expect(
      SubmitAttemptResponseSchema.safeParse({
        ...SAMPLE_ATTEMPT_RESPONSE,
        is_correct: false,
        outcome: 'incorrect',
        score: 0,
        correct_answer_display: "I'm",
      }).success,
    ).toBe(false);

    // Inconsistencia is_correct vs outcome
    expect(
      SubmitAttemptResponseSchema.safeParse({
        ...SAMPLE_ATTEMPT_RESPONSE,
        is_correct: true,
        outcome: 'incorrect',
      }).success,
    ).toBe(false);
  });
});
