import { buildUnitPath } from '../../domain/authRoutes';
import type {
  ReviewPriority,
  VocabularyBankEntry,
} from '../../domain/vocabularyBank';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { ArrowRightIcon } from '../components/Icons';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge, type StatusBadgeVariant } from '../components/StatusBadge';

export interface VocabularyTermCardProps {
  readonly entry: VocabularyBankEntry;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (to: string) => void;
}

function getPriorityVariant(priority: ReviewPriority): StatusBadgeVariant {
  switch (priority) {
    case 'high':
      return 'warning';
    case 'medium':
      return 'neutral';
    case 'low':
      return 'success';
  }
}

export function VocabularyTermCard({
  entry,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: VocabularyTermCardProps) {
  const copy = es.vocabulary;
  const partOfSpeechLabel =
    copy.partsOfSpeech[entry.part_of_speech] ?? entry.part_of_speech;
  const priorityLabel = `${copy.priorityBadgePrefix} ${copy.priorityLabels[entry.review_priority]}`;

  return (
    <li className="ea-card-interactive flex min-w-0 flex-col justify-between gap-4 rounded-card border border-border-subtle bg-surface-card p-5 shadow-card">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center rounded-pill border border-border-subtle bg-surface-english px-2.5 py-0.5 ea-caption font-semibold text-ink-action break-words">
              {`${entry.level} · ${entry.unit_id}`}
            </span>
            <span className="inline-flex max-w-full items-center rounded-pill border border-border-subtle bg-surface-subtle px-2.5 py-0.5 ea-caption font-medium text-ink-secondary break-words">
              {`${copy.originLessonPrefix} ${entry.introduced_at}`}
            </span>
          </div>

          <StatusBadge
            label={priorityLabel}
            variant={getPriorityVariant(entry.review_priority)}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <p className="min-w-0 break-words">
                <span className="ea-caption font-semibold text-ink-action">
                  {`${copy.usLabel} `}
                </span>
                <span
                  lang="en"
                  className="ea-english-example font-bold text-ink-primary"
                >
                  {entry.us_form}
                </span>
              </p>
              <SpeakButton
                text={entry.us_form}
                accent="en-US"
                label={es.audio.speakUsLabel}
                ariaLabel={`${es.audio.speakUsAriaPrefix} ${entry.us_form}`}
                stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${entry.us_form}`}
                speechAudioService={speechAudioService}
              />
            </div>

            {entry.uk_form ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex max-w-full items-center gap-1 rounded-pill border border-border-subtle bg-surface-page px-2.5 py-0.5 ea-caption font-medium text-ink-secondary break-words">
                  <span>{copy.ukLabel}</span>
                  <span lang="en">{entry.uk_form}</span>
                </span>
                <SpeakButton
                  text={entry.uk_form}
                  accent="en-GB"
                  label={es.audio.speakUkLabel}
                  ariaLabel={`${es.audio.speakUkAriaPrefix} ${entry.uk_form}`}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${entry.uk_form}`}
                  speechAudioService={speechAudioService}
                />
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex max-w-full items-center rounded-pill border border-border-subtle bg-surface-page px-2.5 py-0.5 ea-caption font-medium text-ink-secondary break-words">
              {partOfSpeechLabel}
            </span>
            <p className="ea-caption text-ink-muted break-words">
              <span className="font-semibold text-ink-secondary">
                {`${copy.pronunciationLabel} `}
              </span>
              <span>{entry.pronunciation_hint}</span>
            </p>
          </div>
        </div>

        <p className="font-semibold text-ink-primary break-words">
          {entry.meaning_es}
        </p>

        <div className="space-y-1.5 rounded-control border border-border-subtle bg-surface-english px-3.5 py-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 flex-1 ea-caption text-ink-primary break-words">
              <span className="font-semibold">{`${copy.exampleLabel} `}</span>
              <span lang="en" className="ea-english-example text-ink-primary">
                {entry.example_en}
              </span>
            </p>
            <SpeakButton
              text={entry.example_en}
              accent="en-US"
              label={es.audio.speakExampleLabel}
              ariaLabel={`${es.audio.speakExampleAriaPrefix} ${entry.example_en}`}
              stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${entry.example_en}`}
              speechAudioService={speechAudioService}
            />
          </div>
          <p className="ea-caption text-ink-secondary break-words">
            {entry.example_translation_es}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <p className="min-w-0 ea-caption text-ink-muted break-words">
          {entry.unitTitleEs}
        </p>
        <button
          type="button"
          onClick={() => onNavigate(buildUnitPath(entry.unit_id))}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          <span>{`${copy.openUnitLabel} ${entry.unit_id}`}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
