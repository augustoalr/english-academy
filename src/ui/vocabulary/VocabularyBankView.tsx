import { useCallback, useEffect, useMemo, useState } from 'react';
import { PRIVATE_HOME_ROUTE } from '../../domain/authRoutes';
import {
  DEFAULT_VOCABULARY_FILTER_CRITERIA,
  filterVocabularyItems,
  type VocabularyBankSnapshot,
  type VocabularyErrorCode,
  type VocabularyFilterCriteria,
  type VocabularyLevelFilter,
  type VocabularyPriorityFilter,
} from '../../domain/vocabularyBank';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import type { VocabularyService } from '../../services/vocabularyService';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { ArrowLeftIcon, BookOpenIcon } from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { VocabularyFilterControls } from './VocabularyFilterControls';
import { VocabularyTermCard } from './VocabularyTermCard';

export interface VocabularyBankViewProps {
  readonly vocabularyService: VocabularyService;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (to: string) => void;
}

type VocabularyLoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly code: VocabularyErrorCode }
  | { readonly status: 'ready'; readonly data: VocabularyBankSnapshot };

export function VocabularyBankView({
  vocabularyService,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: VocabularyBankViewProps) {
  const [loadState, setLoadState] = useState<VocabularyLoadState>({
    status: 'loading',
  });
  const [criteria, setCriteria] = useState<VocabularyFilterCriteria>(
    DEFAULT_VOCABULARY_FILTER_CRITERIA,
  );

  const applyResult = useCallback(
    (
      result: Awaited<
        ReturnType<VocabularyService['getPublishedVocabularyBank']>
      >,
    ) => {
      if (!result.ok) {
        setLoadState({ status: 'error', code: result.error.code });
        return;
      }
      setLoadState({ status: 'ready', data: result.data });
    },
    [],
  );

  const handleRetry = useCallback(async () => {
    setLoadState({ status: 'loading' });
    const result = await vocabularyService.getPublishedVocabularyBank();
    applyResult(result);
  }, [applyResult, vocabularyService]);

  useEffect(() => {
    let active = true;
    void vocabularyService.getPublishedVocabularyBank().then((result) => {
      if (active) {
        applyResult(result);
      }
    });
    return () => {
      active = false;
    };
  }, [applyResult, vocabularyService]);

  const filteredItems = useMemo(() => {
    if (loadState.status !== 'ready') {
      return [];
    }
    return filterVocabularyItems(loadState.data.items, criteria);
  }, [criteria, loadState]);

  const handleQueryChange = useCallback((query: string) => {
    setCriteria((prev) => ({ ...prev, query }));
  }, []);

  const handleLevelChange = useCallback((levelId: VocabularyLevelFilter) => {
    setCriteria((prev) => ({ ...prev, levelId }));
  }, []);

  const handlePriorityChange = useCallback(
    (priority: VocabularyPriorityFilter) => {
      setCriteria((prev) => ({ ...prev, priority }));
    },
    [],
  );

  const handleClearFilters = useCallback(() => {
    setCriteria(DEFAULT_VOCABULARY_FILTER_CRITERIA);
  }, []);

  const copy = es.vocabulary;

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate(PRIVATE_HOME_ROUTE)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>{copy.backToDashboard}</span>
        </button>
      </div>

      <section
        aria-labelledby="vocabulary-bank-heading"
        className="space-y-3 rounded-panel border border-border-subtle bg-surface-card p-6 shadow-card sm:p-8"
      >
        <div className="inline-flex max-w-full items-center gap-2 rounded-pill border border-border-subtle bg-surface-english px-3 py-1 ea-caption font-semibold text-ink-action break-words">
          <BookOpenIcon className="h-4 w-4" />
          <span className="min-w-0 break-words">{copy.eyebrow}</span>
        </div>
        <h1
          id="vocabulary-bank-heading"
          className="ea-display-title ea-reading-width font-bold tracking-tight text-ink-primary break-words"
        >
          {copy.title}
        </h1>
        <p className="ea-reading-width text-ink-secondary break-words">
          {copy.description}
        </p>
      </section>

      {loadState.status === 'loading' ? (
        <LoadingState
          title={copy.loadingTitle}
          description={copy.loadingDescription}
        />
      ) : null}

      {loadState.status === 'error' ? (
        <ErrorState
          title={copy.errorTitle}
          description={copy.errors[loadState.code]}
          retryLabel={copy.errorRetryLabel}
          onRetry={() => {
            void handleRetry();
          }}
        />
      ) : null}

      {loadState.status === 'ready' && loadState.data.items.length === 0 ? (
        <EmptyState
          title={copy.emptyBankTitle}
          description={copy.emptyBankDescription}
          actionLabel={copy.backToDashboard}
          onAction={() => onNavigate(PRIVATE_HOME_ROUTE)}
        />
      ) : null}

      {loadState.status === 'ready' && loadState.data.items.length > 0 ? (
        <div className="space-y-6">
          <VocabularyFilterControls
            criteria={criteria}
            filteredCount={filteredItems.length}
            totalCount={loadState.data.totalCount}
            onQueryChange={handleQueryChange}
            onLevelChange={handleLevelChange}
            onPriorityChange={handlePriorityChange}
          />

          {filteredItems.length === 0 ? (
            <EmptyState
              title={copy.noMatchesTitle}
              description={copy.noMatchesDescription}
              actionLabel={copy.clearFiltersLabel}
              onAction={handleClearFilters}
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {filteredItems.map((entry) => (
                <VocabularyTermCard
                  key={entry.vocab_id}
                  entry={entry}
                  speechAudioService={speechAudioService}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
