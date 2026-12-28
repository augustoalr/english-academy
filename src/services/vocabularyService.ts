import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import {
  hasForbiddenCurriculumKeys,
  type CatalogLevelSummary,
  type CefrLevelId,
} from '../domain/catalog';
import {
  CefrLevelIdSchema,
  PublicUnitSchema,
} from '../domain/curriculumSchema';
import {
  compareVocabularyBankEntries,
  type VocabularyBankEntry,
  type VocabularyBankSnapshot,
  type VocabularyErrorCode,
  type VocabularyResult,
} from '../domain/vocabularyBank';
import {
  backendClient,
  type BackendClientWrapper,
} from './supabaseClient';

export interface VocabularyService {
  readonly getPublishedVocabularyBank: () => Promise<
    VocabularyResult<VocabularyBankSnapshot>
  >;
}

interface LevelRow {
  readonly id: string;
  readonly program_id: string;
  readonly sort_order: number;
  readonly title_en: string;
  readonly title_es: string;
  readonly status: string;
}

interface SupabaseLikeError {
  readonly code?: string;
  readonly status?: number;
  readonly name?: string;
  readonly message?: string;
}

const LEVEL_SELECT_COLUMNS =
  'id, program_id, sort_order, title_en, title_es, status';
const UNIT_SELECT_COLUMNS =
  'id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status';

function extractErrorInfo(error: unknown): SupabaseLikeError {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const candidate = error as Record<string, unknown>;
  return {
    code: typeof candidate.code === 'string' ? candidate.code : undefined,
    status: typeof candidate.status === 'number' ? candidate.status : undefined,
    name: typeof candidate.name === 'string' ? candidate.name : undefined,
    message:
      typeof candidate.message === 'string' ? candidate.message : undefined,
  };
}

function mapVocabularyError(error: unknown): VocabularyResult<never> {
  const info = extractErrorInfo(error);
  if (
    info.status === 401 ||
    info.code === 'PGRST301' ||
    info.code === '42501'
  ) {
    return createErrorResult<VocabularyErrorCode>('UNAUTHENTICATED', false);
  }

  if (
    info.name === 'TypeError' ||
    info.status === 0 ||
    (info.message && info.message.toLowerCase().includes('fetch'))
  ) {
    return createErrorResult<VocabularyErrorCode>('NETWORK_ERROR', true);
  }

  return createErrorResult<VocabularyErrorCode>('UNEXPECTED_ERROR', true);
}

function parsePublishedLevels(
  rows: readonly LevelRow[],
): CatalogLevelSummary[] | null {
  const levels: CatalogLevelSummary[] = [];

  for (const row of rows) {
    const parsedLevelId = CefrLevelIdSchema.safeParse(row.id);
    if (
      !parsedLevelId.success ||
      typeof row.sort_order !== 'number' ||
      !Number.isInteger(row.sort_order) ||
      row.sort_order <= 0 ||
      typeof row.title_en !== 'string' ||
      typeof row.title_es !== 'string'
    ) {
      return null;
    }

    levels.push({
      id: parsedLevelId.data,
      sortOrder: row.sort_order,
      titleEn: row.title_en,
      titleEs: row.title_es,
    });
  }

  return levels.sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
  );
}

export function createVocabularyService(
  clientProvider: BackendClientWrapper = backendClient,
): VocabularyService {
  const getClientOrError = (): VocabularyResult<SupabaseClient> => {
    const clientResult = clientProvider.getClient();
    if (!clientResult.ok) {
      return createErrorResult<VocabularyErrorCode>(
        clientResult.error.code,
        clientResult.error.retryable,
      );
    }
    return createSuccessResult(clientResult.data);
  };

  return {
    async getPublishedVocabularyBank() {
      const clientResult = getClientOrError();
      if (!clientResult.ok) {
        return clientResult;
      }
      const client = clientResult.data;

      try {
        const [levelsRes, unitsRes] = await Promise.all([
          client
            .from('levels')
            .select(LEVEL_SELECT_COLUMNS)
            .eq('status', 'published')
            .order('sort_order', { ascending: true }),
          client
            .from('units')
            .select(UNIT_SELECT_COLUMNS)
            .eq('status', 'published')
            .order('sort_order', { ascending: true }),
        ]);

        if (levelsRes.error) {
          return mapVocabularyError(levelsRes.error);
        }
        if (unitsRes.error) {
          return mapVocabularyError(unitsRes.error);
        }

        const levelRows = (levelsRes.data ?? []) as LevelRow[];
        const unitRows = (unitsRes.data ?? []) as unknown[];

        if (
          hasForbiddenCurriculumKeys(levelRows) ||
          hasForbiddenCurriculumKeys(unitRows)
        ) {
          return createErrorResult<VocabularyErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }

        const levels = parsePublishedLevels(levelRows);
        if (levels === null) {
          return createErrorResult<VocabularyErrorCode>(
            'UNEXPECTED_ERROR',
            false,
          );
        }

        const levelById = new Map<CefrLevelId, CatalogLevelSummary>();
        for (const level of levels) {
          levelById.set(level.id, level);
        }

        const entries: VocabularyBankEntry[] = [];
        for (const rawUnit of unitRows) {
          const parsedUnit = PublicUnitSchema.safeParse(rawUnit);
          if (!parsedUnit.success) {
            return createErrorResult<VocabularyErrorCode>(
              'UNEXPECTED_ERROR',
              false,
            );
          }

          const unit = parsedUnit.data;
          const level = levelById.get(unit.level_id);
          if (!level) {
            continue;
          }

          for (const vocabItem of unit.vocabulary_bank) {
            entries.push({
              ...vocabItem,
              unitTitleEs: unit.title_es,
              unitTitleEn: unit.title_en,
              levelTitleEs: level.titleEs,
              levelSortOrder: level.sortOrder,
              unitSortOrder: unit.sort_order,
            });
          }
        }

        const sortedEntries = [...entries].sort(compareVocabularyBankEntries);

        return createSuccessResult<VocabularyBankSnapshot>({
          levels,
          items: sortedEntries,
          totalCount: sortedEntries.length,
        });
      } catch (error) {
        return mapVocabularyError(error);
      }
    },
  };
}

export const vocabularyService = createVocabularyService();
