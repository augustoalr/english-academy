import { useCallback, useState } from 'react';
import { REVIEW_ROUTE } from '../../domain/authRoutes';
import type { UnitVocabularyItem } from '../../domain/catalog';
import type { PublicLessonContent } from '../../domain/curriculumSchema';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../domain/exerciseAttempt';
import {
  countProductionChecklistItems,
  evaluateProductionSectionGate,
  type PriorExerciseAttemptSummary,
  type PublishedLessonExercise,
} from '../../domain/lessonPlayer';
import {
  computeRequiredCorrectExercisesCount,
  LESSON_PASS_THRESHOLD_PERCENT,
  type LessonProgressErrorCode,
  type LessonProgressSummary,
} from '../../domain/lessonProgress';
import {
  normalizeSpeechClipText,
  resolveSpeakerVoiceVariant,
  suggestSpeechRateFromWpm,
  type SpeechSegment,
  type SpeechVoiceVariant,
} from '../../domain/speechAudio';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { VolumeIcon } from '../components/Icons';
import { LessonAudioPlayer } from '../components/LessonAudioPlayer';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';
import { PracticeBatchSection } from './PracticeBatchSection';

type LessonSection = PublicLessonContent['sections'][number];

interface ParsedTranscriptLine {
  readonly speaker: string | null;
  readonly text: string;
}

function splitReadingParagraphs(passage: string): readonly string[] {
  return passage
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

function parseTranscriptLines(
  transcript: string,
): readonly ParsedTranscriptLine[] {
  return transcript
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const match = /^([^:]{1,40}):\s+(.+)$/.exec(line);
      if (!match) {
        return { speaker: null, text: line };
      }
      return {
        speaker: match[1]!.trim(),
        text: match[2]!.trim(),
      };
    });
}

function createSpeakerVoiceVariantResolver(): (
  speaker: string | null | undefined,
) => SpeechVoiceVariant {
  const speakerOrder = new Map<string, number>();

  return (speaker) => {
    if (typeof speaker !== 'string') {
      return 'default';
    }
    const normalizedSpeaker = normalizeSpeechClipText(speaker);
    if (normalizedSpeaker.length === 0) {
      return 'default';
    }
    let speakerIndex = speakerOrder.get(normalizedSpeaker);
    if (speakerIndex === undefined) {
      speakerIndex = speakerOrder.size;
      speakerOrder.set(normalizedSpeaker, speakerIndex);
    }
    return resolveSpeakerVoiceVariant(speakerIndex);
  };
}

export interface LessonSectionRendererProps {
  readonly section: LessonSection;
  readonly unitId: string;
  readonly vocabularyById: Readonly<Record<string, UnitVocabularyItem>>;
  readonly exercisesById: Readonly<Record<string, PublishedLessonExercise>>;
  readonly priorAttemptsByExerciseId: Readonly<
    Record<string, PriorExerciseAttemptSummary>
  >;
  readonly answeredExerciseIds: ReadonlySet<string>;
  readonly lessonProgress: LessonProgressSummary | null;
  readonly requiredExercisesCount: number;
  readonly submittedExercisesCount: number;
  readonly correctExercisesCount?: number;
  readonly isCompleting: boolean;
  readonly completeError: {
    readonly code: LessonProgressErrorCode;
    readonly retryable: boolean;
  } | null;
  readonly onCompleteLesson: () => void;
  readonly onGoToPractice?: () => void;
  readonly onGoToExplanation?: () => void;
  readonly productionDraft?: string;
  readonly productionCheckedItems?: ReadonlySet<number>;
  readonly onChangeProductionDraft?: (sectionId: string, value: string) => void;
  readonly onToggleProductionCheck?: (
    sectionId: string,
    itemIndex: number,
  ) => void;
  readonly onSubmitAttempt: (
    exerciseId: string,
    input: ExerciseSubmissionInput,
  ) => Promise<{
    readonly ok: boolean;
    readonly data?: SubmitAttemptResponse;
    readonly errorCode?: AttemptErrorCode;
  }>;
  readonly speechAudioService?: SpeechAudioService;
  readonly onNavigate: (path: string) => void;
}

export function LessonSectionRenderer({
  section,
  unitId,
  vocabularyById,
  exercisesById,
  priorAttemptsByExerciseId,
  answeredExerciseIds,
  lessonProgress,
  requiredExercisesCount,
  submittedExercisesCount,
  correctExercisesCount,
  isCompleting,
  completeError,
  onCompleteLesson,
  onGoToPractice,
  onGoToExplanation,
  productionDraft,
  productionCheckedItems,
  onChangeProductionDraft,
  onToggleProductionCheck,
  onSubmitAttempt,
  speechAudioService = defaultSpeechAudioService,
  onNavigate,
}: LessonSectionRendererProps) {
  const [showTranslations, setShowTranslations] = useState(false);
  const [localProductionDraft, setLocalProductionDraft] = useState('');
  const [showModelResponse, setShowModelResponse] = useState(false);
  const [localCheckedChecklistItems, setLocalCheckedChecklistItems] = useState<
    ReadonlySet<number>
  >(new Set());
  const [activeAudio, setActiveAudio] = useState<{
    readonly sectionId: string;
    readonly segmentId: string | null;
  }>({ sectionId: section.section_id, segmentId: null });
  const [transcriptVisibility, setTranscriptVisibility] = useState<{
    readonly sectionId: string;
    readonly visible: boolean;
  }>({ sectionId: section.section_id, visible: true });
  const [dialoguePlayerResetNonce, setDialoguePlayerResetNonce] = useState(0);

  const activeAudioSegmentId =
    activeAudio.sectionId === section.section_id ? activeAudio.segmentId : null;
  const isTranscriptVisible =
    transcriptVisibility.sectionId === section.section_id
      ? transcriptVisibility.visible
      : true;
  const isAudioSupported = speechAudioService.isSupported();

  const handleActiveSegmentChange = useCallback(
    (segmentId: string | null) => {
      setActiveAudio({ sectionId: section.section_id, segmentId });
    },
    [section.section_id],
  );

  const effectiveProductionDraft = productionDraft ?? localProductionDraft;
  const effectiveCheckedChecklistItems =
    productionCheckedItems ?? localCheckedChecklistItems;

  const handleProductionDraftChange = (sectionId: string, value: string) => {
    if (onChangeProductionDraft) {
      onChangeProductionDraft(sectionId, value);
      return;
    }
    setLocalProductionDraft(value);
  };

  const handleProductionCheckToggle = (
    sectionId: string,
    itemIndex: number,
  ) => {
    if (onToggleProductionCheck) {
      onToggleProductionCheck(sectionId, itemIndex);
      return;
    }
    setLocalCheckedChecklistItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemIndex)) {
        next.delete(itemIndex);
      } else {
        next.add(itemIndex);
      }
      return next;
    });
  };

  const copy = es.catalog.lessonPlayer;

  switch (section.type) {
    case 'objectives':
      return (
        <ul className="list-disc space-y-2 pl-5 text-ink-primary ea-body">
          {section.items_es.map((item, index) => (
            <li key={index} className="break-words">
              {item}
            </li>
          ))}
        </ul>
      );

    case 'context':
      return (
        <p className="text-ink-primary ea-body ea-reading-width break-words">
          {section.body_es}
        </p>
      );

    case 'vocabulary':
      return (
        <div className="space-y-4">
          <div className="rounded-control border border-border-subtle bg-surface-subtle p-3">
            <p className="text-ink-secondary ea-caption break-words">
              <span className="font-semibold text-ink-primary">
                {copy.vocabulary.tipLabel}{' '}
              </span>
              {section.pronunciation_tip_es}
            </p>
          </div>
          <div className="space-y-3">
            {section.vocab_refs.map((vocabRef) => {
              const item = vocabularyById[vocabRef];
              if (!item) {
                return (
                  <div
                    key={vocabRef}
                    className="rounded-control border border-border-subtle bg-surface-subtle p-3 text-ink-muted ea-caption"
                  >
                    {copy.vocabulary.missingRef}
                  </div>
                );
              }
              return (
                <article
                  key={vocabRef}
                  className="space-y-2 rounded-control border border-border-subtle bg-surface-card p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span
                        lang="en"
                        className="font-example font-bold text-ink-primary ea-example break-words"
                      >
                        {item.us_form}
                      </span>
                      <SpeakButton
                        text={item.us_form}
                        accent="en-US"
                        label={es.audio.speakUsLabel}
                        ariaLabel={`${es.audio.speakUsAriaPrefix} ${item.us_form}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.us_form}`}
                        speechAudioService={speechAudioService}
                      />
                      <span className="text-ink-muted ea-caption">
                        {item.pronunciation_hint}
                      </span>
                    </div>
                    <span className="font-semibold text-ink-secondary ea-caption">
                      {item.meaning_es}
                    </span>
                  </div>
                  {item.uk_form ? (
                    <div className="flex flex-wrap items-center gap-2 text-ink-muted ea-caption">
                      <p className="min-w-0 break-words">
                        {copy.vocabulary.ukLabel}{' '}
                        <span lang="en">{item.uk_form}</span>
                      </p>
                      <SpeakButton
                        text={item.uk_form}
                        accent="en-GB"
                        label={es.audio.speakUkLabel}
                        ariaLabel={`${es.audio.speakUkAriaPrefix} ${item.uk_form}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.uk_form}`}
                        speechAudioService={speechAudioService}
                      />
                    </div>
                  ) : null}
                  <div className="space-y-1.5 rounded-control border border-border-subtle bg-surface-english p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p
                        lang="en"
                        className="min-w-0 flex-1 font-example text-ink-primary ea-body break-words"
                      >
                        {item.example_en}
                      </p>
                      <SpeakButton
                        text={item.example_en}
                        accent="en-US"
                        label={es.audio.speakExampleLabel}
                        ariaLabel={`${es.audio.speakExampleAriaPrefix} ${item.example_en}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.example_en}`}
                        speechAudioService={speechAudioService}
                      />
                    </div>
                    <p className="text-ink-secondary ea-caption break-words">
                      {item.example_translation_es}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      );

    case 'explanation':
      return (
        <div className="space-y-4">
          {section.blocks.map((block, index) => (
            <div
              key={index}
              className="space-y-1.5 rounded-control border border-border-subtle bg-surface-subtle p-4"
            >
              <h3 className="font-semibold text-ink-primary ea-subheading break-words">
                {block.subtitle_es}
              </h3>
              <p className="text-ink-secondary ea-body break-words">
                {block.body_es}
              </p>
            </div>
          ))}
        </div>
      );

    case 'examples':
      return (
        <div className="space-y-4">
          <div>
            <button
              type="button"
              onClick={() => setShowTranslations((prev) => !prev)}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
            >
              {showTranslations
                ? copy.examples.hideTranslations
                : copy.examples.showTranslations}
            </button>
          </div>
          <div className="space-y-3">
            {section.items.map((item, index) => (
              <div
                key={index}
                className="space-y-1.5 rounded-control border border-border-subtle bg-surface-english p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p
                    lang="en"
                    className="min-w-0 flex-1 font-example font-semibold text-ink-primary ea-example break-words"
                  >
                    {item.en}
                  </p>
                  <SpeakButton
                    text={item.en}
                    accent="en-US"
                    label={es.audio.speakExampleLabel}
                    ariaLabel={`${es.audio.speakExampleAriaPrefix} ${item.en}`}
                    stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${item.en}`}
                    speechAudioService={speechAudioService}
                  />
                </div>
                {showTranslations ? (
                  <p className="text-ink-secondary ea-body break-words">
                    {item.es}
                  </p>
                ) : null}
                <p className="text-ink-muted ea-caption break-words">
                  {item.note_es}
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'dialogue': {
      const resolveVoiceVariant = createSpeakerVoiceVariantResolver();
      const dialogueSegments: readonly SpeechSegment[] = section.turns.map(
        (turn, index) => ({
          id: `${section.section_id}-turn-${index}`,
          text: turn.en,
          speaker: turn.speaker,
          voiceVariant: resolveVoiceVariant(turn.speaker),
        }),
      );

      const handlePlaySingleTurn = (turnSegment: SpeechSegment) => {
        setDialoguePlayerResetNonce((prev) => prev + 1);
        speechAudioService.speakSegments(
          [turnSegment],
          { accent: 'en-US', rate: 1 },
          {
            onSegmentStart: (_, segmentId) => {
              setActiveAudio({ sectionId: section.section_id, segmentId });
            },
            onEnd: () => {
              setActiveAudio({
                sectionId: section.section_id,
                segmentId: null,
              });
            },
            onError: () => {
              setActiveAudio({
                sectionId: section.section_id,
                segmentId: null,
              });
            },
          },
        );
      };

      return (
        <div className="space-y-4">
          <p className="text-ink-secondary ea-body break-words">
            {section.context_es}
          </p>
          <LessonAudioPlayer
            key={section.section_id}
            title={copy.dialogue.audioPlayerTitle}
            segments={dialogueSegments}
            speechAudioService={speechAudioService}
            playbackSessionId={dialoguePlayerResetNonce}
            onActiveSegmentChange={handleActiveSegmentChange}
          />
          {section.audio_status === 'deferred_in_vertical_slice' &&
          !isAudioSupported ? (
            <div className="rounded-control border border-border-subtle bg-surface-subtle p-3 text-ink-secondary ea-caption">
              {copy.dialogue.audioDeferredNotice}
            </div>
          ) : null}
          <div>
            <button
              type="button"
              onClick={() => setShowTranslations((prev) => !prev)}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
            >
              {showTranslations
                ? copy.examples.hideTranslations
                : copy.examples.showTranslations}
            </button>
          </div>
          <div className="space-y-2.5">
            {section.turns.map((turn, index) => {
              const turnSegment = dialogueSegments[index]!;
              const isActiveTurn = activeAudioSegmentId === turnSegment.id;

              return (
                <div
                  key={turnSegment.id}
                  data-active-audio={isActiveTurn ? 'true' : undefined}
                  className={`space-y-1.5 rounded-control border p-3 transition-colors ${
                    isActiveTurn
                      ? 'border-border-accent bg-surface-card shadow-card'
                      : 'border-border-subtle bg-surface-english'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink-action ea-caption">
                        {turn.speaker}
                      </p>
                      {isActiveTurn ? (
                        <span className="inline-flex items-center gap-1 rounded-pill border border-border-accent bg-surface-english px-2 py-0.5 ea-caption font-semibold text-ink-action">
                          <VolumeIcon className="h-3.5 w-3.5" />
                          <span>{es.audio.activeSegmentLabel}</span>
                        </span>
                      ) : null}
                    </div>
                    {isAudioSupported ? (
                      <button
                        type="button"
                        aria-label={`${copy.dialogue.playTurnAriaPrefix} ${turn.speaker} (${index + 1})`}
                        onClick={() => handlePlaySingleTurn(turnSegment)}
                        className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control border border-border-control bg-action-secondary px-3 py-1.5 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                      >
                        <VolumeIcon className="h-4 w-4 text-ink-action" />
                        <span>{copy.dialogue.playTurnButton}</span>
                      </button>
                    ) : null}
                  </div>
                  <p
                    lang="en"
                    className="font-example text-ink-primary ea-example break-words"
                  >
                    {turn.en}
                  </p>
                  {showTranslations ? (
                    <p className="text-ink-secondary ea-caption break-words">
                      {turn.es}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="rounded-control border border-border-subtle bg-surface-subtle p-3 text-ink-secondary ea-caption break-words">
            {section.guided_observation_es}
          </p>
        </div>
      );
    }

    case 'reading': {
      const paragraphs = splitReadingParagraphs(section.passage_en);
      const readingSegments: readonly SpeechSegment[] = paragraphs.map(
        (paragraph, index) => ({
          id: `${section.section_id}-paragraph-${index}`,
          text: paragraph,
        }),
      );

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-english px-3 py-1 ea-caption font-semibold text-ink-action">
              {`${copy.reading.levelPrefix} ${section.reading_metadata.target_level}`}
            </span>
            <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-subtle px-3 py-1 ea-caption font-medium text-ink-secondary">
              {`${section.reading_metadata.word_count} ${copy.reading.wordsSuffix}`}
            </span>
          </div>

          <div className="space-y-1.5 rounded-control border border-border-subtle bg-surface-subtle p-4">
            <p className="font-semibold text-ink-primary ea-caption">
              {copy.reading.objectivesLabel}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-ink-secondary ea-caption">
              {section.reading_metadata.comprehension_objectives.map(
                (objective, index) => (
                  <li key={index} className="break-words">
                    {objective}
                  </li>
                ),
              )}
            </ul>
          </div>

          <LessonAudioPlayer
            key={section.section_id}
            title={copy.reading.audioPlayerTitle}
            segments={readingSegments}
            speechAudioService={speechAudioService}
            onActiveSegmentChange={handleActiveSegmentChange}
          />

          <article className="space-y-4 rounded-card border border-border-subtle bg-surface-english p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                lang="en"
                className="min-w-0 flex-1 font-example font-bold text-ink-primary ea-subheading break-words"
              >
                {section.passage_title_en}
              </h3>
              <SpeakButton
                text={section.passage_title_en}
                accent="en-US"
                label={es.audio.speakPromptLabel}
                ariaLabel={`${es.audio.speakReadingTitleAria} ${section.passage_title_en}`}
                stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${section.passage_title_en}`}
                speechAudioService={speechAudioService}
              />
            </div>
            <div className="space-y-3">
              {paragraphs.map((paragraph, index) => {
                const segmentId = readingSegments[index]!.id;
                const isActiveParagraph = activeAudioSegmentId === segmentId;

                return (
                  <div
                    key={segmentId}
                    data-active-audio={isActiveParagraph ? 'true' : undefined}
                    className={`space-y-1 rounded-control border p-3 transition-colors ${
                      isActiveParagraph
                        ? 'border-border-accent bg-surface-card shadow-card'
                        : 'border-transparent'
                    }`}
                  >
                    {isActiveParagraph ? (
                      <span className="inline-flex items-center gap-1 rounded-pill border border-border-accent bg-surface-english px-2 py-0.5 ea-caption font-semibold text-ink-action">
                        <VolumeIcon className="h-3.5 w-3.5" />
                        <span>{es.audio.activeSegmentLabel}</span>
                      </span>
                    ) : null}
                    <p
                      lang="en"
                      className="whitespace-pre-line ea-english-example text-ink-primary ea-reading-width break-words"
                    >
                      {paragraph}
                    </p>
                  </div>
                );
              })}
            </div>
          </article>

          {section.glossary_es.length > 0 ? (
            <div className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-4">
              <p className="font-semibold text-ink-primary ea-caption">
                {copy.reading.glossaryTitle}
              </p>
              <dl className="grid gap-2.5 sm:grid-cols-2">
                {section.glossary_es.map((entry, index) => (
                  <div
                    key={index}
                    className="space-y-1 rounded-control border border-border-subtle bg-surface-page p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <dt
                        lang="en"
                        className="min-w-0 flex-1 font-example font-semibold text-ink-primary ea-body break-words"
                      >
                        {entry.en}
                      </dt>
                      <SpeakButton
                        text={entry.en}
                        accent="en-US"
                        label={es.audio.speakPromptLabel}
                        ariaLabel={`${es.audio.speakGlossaryAriaPrefix} ${entry.en}`}
                        stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${entry.en}`}
                        speechAudioService={speechAudioService}
                      />
                    </div>
                    <dd className="m-0 text-ink-secondary ea-caption break-words">
                      {entry.es}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      );
    }

    case 'listening': {
      const transcriptLines = parseTranscriptLines(section.transcript_en);
      const resolveVoiceVariant = createSpeakerVoiceVariantResolver();
      const listeningSegments: readonly SpeechSegment[] = transcriptLines.map(
        (line, index) => ({
          id: `${section.section_id}-line-${index}`,
          text: line.text,
          speaker: line.speaker,
          voiceVariant: resolveVoiceVariant(line.speaker),
        }),
      );
      const suggestedRate = suggestSpeechRateFromWpm(
        section.audio_metadata.planned_speech_rate_wpm,
      );
      const transcriptPanelId = `listening-transcript-${section.section_id}`;

      return (
        <div className="space-y-4">
          {section.asset_status === 'deferred_in_vertical_slice' ? (
            <div className="space-y-2.5 rounded-control border border-border-subtle bg-surface-subtle p-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={copy.listening.audioDeferredBadge}
                  variant="neutral"
                />
                <span className="inline-flex items-center rounded-pill border border-border-subtle bg-surface-card px-3 py-1 ea-caption font-medium text-ink-secondary">
                  {`${copy.listening.speechRateLabel} ~${section.audio_metadata.planned_speech_rate_wpm} ${copy.listening.speechRateUnit}`}
                </span>
              </div>
              <p className="ea-caption text-ink-secondary break-words">
                <span className="font-semibold text-ink-primary">
                  {copy.listening.speakersLabel}{' '}
                </span>
                {section.audio_metadata.speakers.join(' · ')}
              </p>
              <p className="ea-caption text-ink-secondary break-words">
                {section.fallback_note_es}
              </p>
            </div>
          ) : (
            <p className="rounded-control border border-border-subtle bg-surface-subtle p-3 text-ink-secondary ea-caption break-words">
              {section.fallback_note_es}
            </p>
          )}

          <LessonAudioPlayer
            key={section.section_id}
            title={copy.listening.audioPlayerTitle}
            segments={listeningSegments}
            defaultRate={suggestedRate}
            speechAudioService={speechAudioService}
            onActiveSegmentChange={handleActiveSegmentChange}
          />

          <div className="space-y-3 rounded-card border border-border-subtle bg-surface-english p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink-secondary ea-caption">
                {copy.listening.transcriptLabel}
              </p>
              <button
                type="button"
                aria-expanded={isTranscriptVisible}
                aria-controls={transcriptPanelId}
                onClick={() =>
                  setTranscriptVisibility({
                    sectionId: section.section_id,
                    visible: !isTranscriptVisible,
                  })
                }
                className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
              >
                {isTranscriptVisible
                  ? copy.listening.hideTranscriptButton
                  : copy.listening.showTranscriptButton}
              </button>
            </div>

            {isTranscriptVisible ? (
              <div id={transcriptPanelId} className="space-y-2.5">
                {transcriptLines.map((line, index) => {
                  const segmentId = listeningSegments[index]!.id;
                  const isActiveLine = activeAudioSegmentId === segmentId;

                  return (
                    <div
                      key={segmentId}
                      data-active-audio={isActiveLine ? 'true' : undefined}
                      className={`space-y-1 rounded-control border p-3 transition-colors ${
                        isActiveLine
                          ? 'border-border-accent bg-surface-card shadow-card'
                          : 'border-border-subtle bg-surface-card'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {line.speaker !== null ? (
                          <p className="font-semibold text-ink-action ea-caption break-words">
                            {line.speaker}
                          </p>
                        ) : (
                          <span />
                        )}
                        {isActiveLine ? (
                          <span className="inline-flex items-center gap-1 rounded-pill border border-border-accent bg-surface-english px-2 py-0.5 ea-caption font-semibold text-ink-action">
                            <VolumeIcon className="h-3.5 w-3.5" />
                            <span>{es.audio.activeSegmentLabel}</span>
                          </span>
                        ) : null}
                      </div>
                      <p
                        lang="en"
                        className="ea-english-example text-ink-primary ea-reading-width break-words"
                      >
                        {line.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p
                id={transcriptPanelId}
                className="rounded-control border border-border-subtle bg-surface-card p-3 text-ink-secondary ea-caption break-words"
              >
                {copy.listening.transcriptHiddenHint}
              </p>
            )}
          </div>

          <div className="space-y-1 rounded-control border border-border-subtle border-l-4 border-l-border-accent bg-surface-subtle p-4">
            <p className="font-semibold text-ink-primary ea-caption">
              {copy.listening.pronunciationCueLabel}
            </p>
            <p className="text-ink-secondary ea-body break-words">
              {section.pronunciation_reading_cue_es}
            </p>
          </div>
        </div>
      );
    }

    case 'practice':
      return (
        <PracticeBatchSection
          key={section.section_id}
          sectionExercises={section.exercises}
          exercisesById={exercisesById}
          priorAttemptsByExerciseId={priorAttemptsByExerciseId}
          answeredExerciseIds={answeredExerciseIds}
          onSubmitAttempt={onSubmitAttempt}
          onGoToExplanation={onGoToExplanation}
          speechAudioService={speechAudioService}
        />
      );

    case 'production': {
      const isLessonCompleted = lessonProgress?.status === 'completed';
      const totalChecklistCount = countProductionChecklistItems(section);
      const productionGate = evaluateProductionSectionGate({
        draft: effectiveProductionDraft,
        checkedIndices: effectiveCheckedChecklistItems,
        totalChecklistCount,
      });

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={copy.production.selfAssessedBadge}
              variant="neutral"
            />
          </div>
          <p className="rounded-control border border-border-subtle bg-surface-subtle p-3 text-ink-secondary ea-caption">
            {copy.production.selfAssessedNotice}
          </p>
          {!isLessonCompleted ? (
            <div
              className={`space-y-2 rounded-control border p-4 ${
                productionGate.isComplete
                  ? 'border-border-success bg-surface-success'
                  : 'border-border-subtle bg-surface-subtle'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink-primary ea-caption break-words">
                  {copy.production.gateTitle}
                </p>
                <StatusBadge
                  label={
                    productionGate.isComplete
                      ? copy.production.gateReadyBadge
                      : copy.production.gatePendingBadge
                  }
                  variant={productionGate.isComplete ? 'success' : 'warning'}
                />
              </div>
              <ul className="space-y-1 text-ink-secondary ea-caption">
                <li className="flex flex-wrap items-baseline justify-between gap-2 break-words">
                  <span>
                    <span className="font-semibold text-ink-primary">
                      {copy.production.gateDraftLabel}{' '}
                    </span>
                    {`${productionGate.charCount}/${productionGate.minChars} ${copy.production.gateCharsUnit} · ${productionGate.wordCount}/${productionGate.minWords} ${copy.production.gateWordsUnit}`}
                  </span>
                  <span
                    className={`font-semibold ${
                      productionGate.hasEnoughText
                        ? 'text-ink-success'
                        : 'text-ink-warning'
                    }`}
                  >
                    {productionGate.hasEnoughText
                      ? copy.production.gateStatusDone
                      : copy.production.gateStatusPending}
                  </span>
                </li>
                {productionGate.totalChecklistCount > 0 ? (
                  <li className="flex flex-wrap items-baseline justify-between gap-2 break-words">
                    <span>
                      <span className="font-semibold text-ink-primary">
                        {copy.production.gateChecklistLabel}{' '}
                      </span>
                      {`${productionGate.checkedCount}/${productionGate.totalChecklistCount} ${copy.production.gateChecklistUnit}`}
                    </span>
                    <span
                      className={`font-semibold ${
                        productionGate.hasAllChecklistChecked
                          ? 'text-ink-success'
                          : 'text-ink-warning'
                      }`}
                    >
                      {productionGate.hasAllChecklistChecked
                        ? copy.production.gateStatusDone
                        : copy.production.gateStatusPending}
                    </span>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
          <p className="text-ink-primary ea-body break-words">
            {section.task_es}
          </p>
          <div className="space-y-1.5">
            <p className="font-semibold text-ink-primary ea-caption">
              {copy.production.requiredElementsTitle}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-ink-secondary ea-caption">
              {section.required_elements_es.map((el, index) => (
                <li key={index}>{el}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor={`prod-draft-${section.section_id}`}
              className="block font-semibold text-ink-primary ea-caption"
            >
              {copy.production.draftLabel}
            </label>
            <textarea
              id={`prod-draft-${section.section_id}`}
              rows={3}
              lang="en"
              value={effectiveProductionDraft}
              onChange={(event) =>
                handleProductionDraftChange(
                  section.section_id,
                  event.target.value,
                )
              }
              placeholder={copy.production.draftPlaceholder}
              className="w-full rounded-control border border-border-control bg-surface-card p-3 font-example text-ink-primary ea-body"
            />
          </div>
          <div>
            <button
              type="button"
              onClick={() => setShowModelResponse((prev) => !prev)}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
            >
              {showModelResponse
                ? copy.production.hideModelButton
                : copy.production.showModelButton}
            </button>
          </div>
          {showModelResponse ? (
            <div className="space-y-2 rounded-control border border-border-subtle bg-surface-english p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink-secondary ea-caption">
                  {copy.production.modelTitle}
                </p>
                <SpeakButton
                  text={section.model_response_en}
                  accent="en-US"
                  label={es.audio.speakModelResponseLabel}
                  ariaLabel={es.audio.speakModelResponseAria}
                  stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${section.model_response_en}`}
                  speechAudioService={speechAudioService}
                />
              </div>
              <p
                lang="en"
                className="font-example text-ink-primary ea-example break-words"
              >
                {section.model_response_en}
              </p>
              <p className="text-ink-secondary ea-caption break-words">
                {section.model_response_es}
              </p>
            </div>
          ) : null}
          {section.self_assessment_checklist_es &&
          section.self_assessment_checklist_es.length > 0 ? (
            <div className="space-y-2">
              <p className="font-semibold text-ink-primary ea-caption">
                {copy.production.checklistTitle}
              </p>
              <ul className="space-y-2">
                {section.self_assessment_checklist_es.map((item, index) => {
                  const isChecked = effectiveCheckedChecklistItems.has(index);
                  return (
                    <li key={index}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control border border-border-subtle bg-surface-card p-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            handleProductionCheckToggle(
                              section.section_id,
                              index,
                            )
                          }
                          className="h-4 w-4 shrink-0"
                        />
                        <span className="text-ink-primary ea-caption break-words">
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
          {section.rubric_self_assessment &&
          section.rubric_self_assessment.length > 0 ? (
            <div className="space-y-2">
              <p className="font-semibold text-ink-primary ea-caption">
                {copy.production.rubricTitle}
              </p>
              <ul className="space-y-2">
                {section.rubric_self_assessment.map((rubricItem, index) => {
                  const itemKey =
                    (section.self_assessment_checklist_es?.length ?? 0) + index;
                  const isChecked = effectiveCheckedChecklistItems.has(itemKey);
                  return (
                    <li key={index}>
                      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-border-subtle bg-surface-card p-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            handleProductionCheckToggle(
                              section.section_id,
                              itemKey,
                            )
                          }
                          className="mt-1 h-4 w-4 shrink-0"
                        />
                        {typeof rubricItem === 'string' ? (
                          <span className="min-w-0 text-ink-primary ea-caption break-words">
                            {rubricItem}
                          </span>
                        ) : (
                          <span className="min-w-0 space-y-0.5 ea-caption">
                            <span className="block font-semibold text-ink-primary break-words">
                              {rubricItem.criterion_es}
                            </span>
                            <span className="block text-ink-secondary break-words">
                              {rubricItem.check_es}
                            </span>
                          </span>
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      );
    }

    case 'lesson_review': {
      const isCompleted = lessonProgress?.status === 'completed';
      const displayedSubmitted = isCompleted
        ? lessonProgress.submittedExercisesCount
        : submittedExercisesCount;
      const displayedRequired = isCompleted
        ? lessonProgress.requiredExercisesCount
        : requiredExercisesCount;
      const displayedCorrect = isCompleted
        ? lessonProgress.correctExercisesCount
        : (correctExercisesCount ?? lessonProgress?.correctExercisesCount ?? 0);
      const minRequiredCorrect = computeRequiredCorrectExercisesCount(
        displayedRequired,
        LESSON_PASS_THRESHOLD_PERCENT,
      );

      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-ink-primary ea-subheading">
              {copy.review.summaryTitle}
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-ink-primary ea-body">
              {section.summary_points_es.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-control border border-border-subtle bg-surface-subtle p-4">
            <p className="font-semibold text-ink-primary ea-caption">
              {copy.review.reflectionTitle}
            </p>
            <p className="mt-1 text-ink-secondary ea-body break-words">
              {section.reflection_prompt_es}
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-ink-primary ea-caption">
              {copy.review.smartReviewPreviewTitle}
            </p>
            <ul className="space-y-2">
              {section.smart_review_seed_items.map((seed) => (
                <li
                  key={seed.review_item_id}
                  className="rounded-control border border-border-subtle bg-surface-card p-3 text-ink-secondary ea-caption"
                >
                  {seed.rationale_es}
                </li>
              ))}
            </ul>
          </div>

          <section
            aria-labelledby="lesson-completion-checkpoint-heading"
            className={`space-y-3 rounded-card border p-4 ${
              isCompleted
                ? 'border-border-success bg-surface-success'
                : 'border-border-subtle bg-surface-subtle'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="lesson-completion-checkpoint-heading"
                className="font-semibold text-ink-primary ea-subheading break-words"
              >
                {isCompleted
                  ? copy.review.completedSummaryTitle
                  : copy.review.progressTitle}
              </h3>
              {isCompleted ? (
                <StatusBadge
                  label={copy.review.completedBadge}
                  variant="success"
                />
              ) : null}
            </div>

            <p className="font-semibold text-ink-secondary ea-caption break-words">
              {`${copy.review.progressCountPrefix} ${displayedSubmitted} ${copy.review.progressCountOf} ${displayedRequired}`}
            </p>

            {!isCompleted ? (
              <p className="text-ink-secondary ea-caption break-words">
                {minRequiredCorrect > 0
                  ? `${copy.review.correctProgressCountPrefix} ${displayedCorrect} ${copy.review.progressCountOf} ${displayedRequired} (${copy.review.minAccuracyRequirementPrefix} ${minRequiredCorrect} · ${LESSON_PASS_THRESHOLD_PERCENT} % ${copy.review.minAccuracyRequirementSuffix})`
                  : `${copy.review.correctProgressCountPrefix} ${displayedCorrect} ${copy.review.progressCountOf} ${displayedRequired}`}
              </p>
            ) : null}

            {isCompleted ? (
              <div
                role="status"
                aria-live="polite"
                className="space-y-1.5 text-ink-secondary ea-caption"
              >
                <p className="break-words">
                  {`${copy.review.completedCorrectPrefix} ${lessonProgress.correctExercisesCount} ${copy.review.progressCountOf} ${lessonProgress.requiredExercisesCount}`}
                </p>
                <p className="text-ink-primary ea-body break-words">
                  {copy.review.completedSummaryDescription}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isCompleting}
                    onClick={onCompleteLesson}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isCompleting
                      ? copy.review.completingButton
                      : copy.review.completeButton}
                  </button>
                </div>

                {completeError !== null ? (
                  <div
                    role="alert"
                    className="space-y-3 rounded-control border border-border-error bg-surface-error p-3"
                  >
                    <p className="font-semibold text-ink-error ea-caption break-words">
                      {copy.review.completeErrors[completeError.code]}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(completeError.code ===
                        'INCOMPLETE_REQUIRED_EXERCISES' ||
                        completeError.code ===
                          'INSUFFICIENT_CORRECT_EXERCISES') &&
                      onGoToPractice ? (
                        <button
                          type="button"
                          onClick={onGoToPractice}
                          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                        >
                          {copy.review.goToPracticeButton}
                        </button>
                      ) : null}
                      {completeError.retryable ? (
                        <button
                          type="button"
                          onClick={onCompleteLesson}
                          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                        >
                          {copy.review.retryCompleteButton}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </section>

          <p className="rounded-control border border-border-subtle bg-surface-subtle p-3 text-ink-secondary ea-caption">
            {copy.review.pendingTrackingNotice}
          </p>
          <div className="flex flex-wrap gap-3">
            {isCompleted ? (
              <button
                type="button"
                onClick={() => onNavigate(REVIEW_ROUTE)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover"
              >
                {copy.review.goToReviewCenterButton}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onNavigate(`/units/${unitId}`)}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
            >
              {copy.backToUnitPrefix} {unitId}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control px-4 py-2 font-semibold transition-colors ${
                isCompleted
                  ? 'border border-border-control bg-action-secondary text-ink-primary hover:bg-action-secondary-hover'
                  : 'bg-action-primary text-ink-on-dark hover:bg-action-primary-hover'
              }`}
            >
              {copy.backToDashboard}
            </button>
          </div>
        </div>
      );
    }
  }
}
