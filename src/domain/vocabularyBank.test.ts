import { describe, expect, it } from 'vitest';
import {
  compareVocabularyBankEntries,
  DEFAULT_VOCABULARY_FILTER_CRITERIA,
  filterVocabularyItems,
  normalizeVocabularySearchText,
  type VocabularyBankEntry,
} from './vocabularyBank';

const SAMPLE_ENTRIES: readonly VocabularyBankEntry[] = Object.freeze([
  Object.freeze({
    vocab_id: 'A1-U01-V01',
    lemma: 'apartment',
    part_of_speech: 'noun',
    meaning_es: 'departamento o piso',
    example_en: 'I live in a small apartment.',
    example_translation_es: 'Vivo en un departamento pequeño.',
    level: 'A1' as const,
    unit_id: 'A1-U01',
    introduced_at: 'A1-U01-L02',
    topic_tags: Object.freeze(['housing']),
    register: 'neutral',
    us_form: 'apartment',
    uk_form: 'flat',
    pronunciation_hint: 'uh-PART-muhnt',
    audio_asset_id: null,
    review_priority: 'high' as const,
    unitTitleEs: 'Presentaciones y saludos',
    unitTitleEn: 'Introductions',
    levelTitleEs: 'A1 — Principiante',
    levelSortOrder: 1,
    unitSortOrder: 1,
  }),
  Object.freeze({
    vocab_id: 'A2-U01-V01',
    lemma: 'yesterday',
    part_of_speech: 'adverb',
    meaning_es: 'ayer',
    example_en: 'We visited a museum yesterday.',
    example_translation_es: 'Visitamos un museo ayer.',
    level: 'A2' as const,
    unit_id: 'A2-U01',
    introduced_at: 'A2-U01-L01',
    topic_tags: Object.freeze(['past_time']),
    register: 'neutral',
    us_form: 'yesterday',
    uk_form: null,
    pronunciation_hint: 'YES-ter-dei',
    audio_asset_id: null,
    review_priority: 'medium' as const,
    unitTitleEs: 'Experiencias pasadas',
    unitTitleEn: 'Past Experiences',
    levelTitleEs: 'A2 — Elemental',
    levelSortOrder: 2,
    unitSortOrder: 1,
  }),
  Object.freeze({
    vocab_id: 'B1-U01-V01',
    lemma: 'accomplishment',
    part_of_speech: 'noun',
    meaning_es: 'logro o realización',
    example_en: 'Finishing my degree was a huge accomplishment.',
    example_translation_es: 'Terminar mi carrera fue un gran logro.',
    level: 'B1' as const,
    unit_id: 'B1-U01',
    introduced_at: 'B1-U01-L03',
    topic_tags: Object.freeze(['life_events']),
    register: 'formal',
    us_form: 'accomplishment',
    uk_form: null,
    pronunciation_hint: 'uh-KOM-plish-muhnt',
    audio_asset_id: null,
    review_priority: 'low' as const,
    unitTitleEs: 'Experiencias de vida',
    unitTitleEn: 'Life Experiences',
    levelTitleEs: 'B1 — Intermedio',
    levelSortOrder: 3,
    unitSortOrder: 1,
  }),
]);

describe('vocabularyBank (dominio puro T-20)', () => {
  it('normaliza acentos y mayúsculas en normalizeVocabularySearchText', () => {
    expect(normalizeVocabularySearchText('  Realización  ')).toBe(
      'realizacion',
    );
    expect(normalizeVocabularySearchText('PEQUEÑO')).toBe('pequeno');
    expect(normalizeVocabularySearchText('ÁéÍóÚ ü')).toBe('aeiou u');
  });

  it('devuelve todos los elementos sin mutar el arreglo original cuando no hay filtros activos', () => {
    const result = filterVocabularyItems(
      SAMPLE_ENTRIES,
      DEFAULT_VOCABULARY_FILTER_CRITERIA,
    );

    expect(result).toHaveLength(3);
    expect(result).not.toBe(SAMPLE_ENTRIES);
    expect(result.map((item) => item.vocab_id)).toEqual([
      'A1-U01-V01',
      'A2-U01-V01',
      'B1-U01-V01',
    ]);
  });

  it('busca sin distinguir tildes ni mayúsculas en lemma, us_form, uk_form, meaning_es, example_en y example_translation_es', () => {
    // uk_form
    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        ...DEFAULT_VOCABULARY_FILTER_CRITERIA,
        query: 'FLAT',
      }).map((item) => item.vocab_id),
    ).toEqual(['A1-U01-V01']);

    // meaning_es con y sin tilde
    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        ...DEFAULT_VOCABULARY_FILTER_CRITERIA,
        query: 'realizacion',
      }).map((item) => item.vocab_id),
    ).toEqual(['B1-U01-V01']);

    // example_en
    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        ...DEFAULT_VOCABULARY_FILTER_CRITERIA,
        query: 'MUSEUM',
      }).map((item) => item.vocab_id),
    ).toEqual(['A2-U01-V01']);

    // example_translation_es con tilde / ñ normalizada
    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        ...DEFAULT_VOCABULARY_FILTER_CRITERIA,
        query: 'pequeno',
      }).map((item) => item.vocab_id),
    ).toEqual(['A1-U01-V01']);

    // lemma / us_form
    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        ...DEFAULT_VOCABULARY_FILTER_CRITERIA,
        query: '  accomplish  ',
      }).map((item) => item.vocab_id),
    ).toEqual(['B1-U01-V01']);
  });

  it('filtra por nivel (ALL, A1, A2, B1) y por prioridad (all, high, medium, low)', () => {
    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        query: '',
        levelId: 'A2',
        priority: 'all',
      }).map((item) => item.vocab_id),
    ).toEqual(['A2-U01-V01']);

    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        query: '',
        levelId: 'ALL',
        priority: 'high',
      }).map((item) => item.vocab_id),
    ).toEqual(['A1-U01-V01']);

    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        query: '',
        levelId: 'B1',
        priority: 'high',
      }),
    ).toEqual([]);

    expect(
      filterVocabularyItems(SAMPLE_ENTRIES, {
        query: 'carrera',
        levelId: 'B1',
        priority: 'low',
      }).map((item) => item.vocab_id),
    ).toEqual(['B1-U01-V01']);
  });

  it('ordena entradas de forma determinista por (levelSortOrder, unitSortOrder, lemma)', () => {
    const unsorted: VocabularyBankEntry[] = [
      SAMPLE_ENTRIES[2]!,
      {
        ...SAMPLE_ENTRIES[0]!,
        vocab_id: 'A1-U01-V02',
        lemma: 'zebra',
        us_form: 'zebra',
      },
      SAMPLE_ENTRIES[1]!,
      SAMPLE_ENTRIES[0]!,
    ];

    const sorted = [...unsorted].sort(compareVocabularyBankEntries);

    expect(sorted.map((item) => item.vocab_id)).toEqual([
      'A1-U01-V01',
      'A1-U01-V02',
      'A2-U01-V01',
      'B1-U01-V01',
    ]);
  });
});
