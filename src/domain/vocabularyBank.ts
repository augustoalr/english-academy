import type { z } from 'zod';
import type { ServiceResult } from './appStatus';
import type {
  CatalogLevelSummary,
  CefrLevelId,
  UnitVocabularyItem,
} from './catalog';
import type { ReviewPrioritySchema } from './curriculumSchema';

export type ReviewPriority = z.infer<typeof ReviewPrioritySchema>;

export type VocabularyLevelFilter = 'ALL' | CefrLevelId;

export type VocabularyPriorityFilter = 'all' | ReviewPriority;

export type VocabularyErrorCode =
  | 'UNAUTHENTICATED'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type VocabularyResult<T> = ServiceResult<T, VocabularyErrorCode>;

export interface VocabularyBankEntry
  extends Readonly<Omit<UnitVocabularyItem, 'topic_tags'>> {
  readonly topic_tags: readonly string[];
  readonly unitTitleEs: string;
  readonly unitTitleEn: string;
  readonly levelTitleEs: string;
  readonly levelSortOrder: number;
  readonly unitSortOrder: number;
}

export interface VocabularyBankSnapshot {
  readonly levels: readonly CatalogLevelSummary[];
  readonly items: readonly VocabularyBankEntry[];
  readonly totalCount: number;
}

export interface VocabularyFilterCriteria {
  readonly query: string;
  readonly levelId: VocabularyLevelFilter;
  readonly priority: VocabularyPriorityFilter;
}

export const DEFAULT_VOCABULARY_FILTER_CRITERIA: VocabularyFilterCriteria = {
  query: '',
  levelId: 'ALL',
  priority: 'all',
};

/**
 * Normaliza acentos (NFD sin diacríticos) y minúsculas para búsqueda
 * tolerante a tildes y mayúsculas en español e inglés.
 */
export function normalizeVocabularySearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Ordenamiento determinista del banco de vocabulario por:
 * (levelSortOrder, unitSortOrder, lemma, vocab_id).
 */
export function compareVocabularyBankEntries(
  a: VocabularyBankEntry,
  b: VocabularyBankEntry,
): number {
  return (
    a.levelSortOrder - b.levelSortOrder ||
    a.unitSortOrder - b.unitSortOrder ||
    a.lemma.localeCompare(b.lemma, 'en', { sensitivity: 'base' }) ||
    a.lemma.localeCompare(b.lemma, 'en') ||
    a.vocab_id.localeCompare(b.vocab_id, 'en')
  );
}

/**
 * Filtra entradas del banco de vocabulario sin mutar el arreglo original.
 */
export function filterVocabularyItems(
  items: readonly VocabularyBankEntry[],
  criteria: VocabularyFilterCriteria,
): readonly VocabularyBankEntry[] {
  const normalizedQuery = normalizeVocabularySearchText(criteria.query);

  return items.filter((item) => {
    if (criteria.levelId !== 'ALL' && item.level !== criteria.levelId) {
      return false;
    }

    if (
      criteria.priority !== 'all' &&
      item.review_priority !== criteria.priority
    ) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const searchableFields = [
      item.lemma,
      item.us_form,
      item.uk_form ?? '',
      item.meaning_es,
      item.example_en,
      item.example_translation_es,
    ];

    return searchableFields.some((field) =>
      normalizeVocabularySearchText(field).includes(normalizedQuery),
    );
  });
}
