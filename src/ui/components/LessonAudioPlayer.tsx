import { useEffect, useMemo, useRef, useState } from 'react';
import {
  clampSpeechRate,
  sanitizeSpeechSegments,
  SPEECH_PLAYBACK_RATES,
  type SpeechAccent,
  type SpeechPlaybackRate,
  type SpeechPlaybackStatus,
  type SpeechSegment,
} from '../../domain/speechAudio';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { PauseIcon, PlayIcon, StopIcon, VolumeIcon } from './Icons';

export interface LessonAudioPlayerProps {
  readonly title: string;
  readonly segments: readonly SpeechSegment[];
  readonly accent?: SpeechAccent;
  readonly defaultRate?: SpeechPlaybackRate;
  readonly speechAudioService?: SpeechAudioService;
  readonly onActiveSegmentChange?: (segmentId: string | null) => void;
  readonly playbackSessionId?: number;
}

const RATE_LABELS: Readonly<Record<SpeechPlaybackRate, string>> = {
  0.75: es.audio.rateLabels['0.75'],
  1: es.audio.rateLabels['1'],
  1.15: es.audio.rateLabels['1.15'],
};

function buildSegmentsSignature(segments: readonly SpeechSegment[]): string {
  return segments
    .map(
      (segment) =>
        `${segment.id}\u001F${segment.accent ?? ''}\u001F${segment.text}`,
    )
    .join('\u001E');
}

export function LessonAudioPlayer({
  title,
  segments,
  accent = 'en-US',
  defaultRate = 1,
  speechAudioService = defaultSpeechAudioService,
  onActiveSegmentChange,
  playbackSessionId = 0,
}: LessonAudioPlayerProps) {
  const copy = es.audio;
  const sanitizedSegments = useMemo(
    () => sanitizeSpeechSegments(segments),
    [segments],
  );
  const segmentsSignature = useMemo(
    () => buildSegmentsSignature(sanitizedSegments),
    [sanitizedSegments],
  );
  const stateSignature = `${segmentsSignature}::${playbackSessionId}`;
  const normalizedDefaultRate = clampSpeechRate(defaultRate);

  const [playbackState, setPlaybackState] = useState<{
    readonly signature: string;
    readonly status: SpeechPlaybackStatus;
    readonly activeIndex: number | null;
  }>({
    signature: stateSignature,
    status: 'idle',
    activeIndex: null,
  });

  const [rateSelection, setRateSelection] = useState<{
    readonly baseDefault: SpeechPlaybackRate;
    readonly value: SpeechPlaybackRate;
  }>({
    baseDefault: normalizedDefaultRate,
    value: normalizedDefaultRate,
  });

  const onActiveSegmentChangeRef = useRef(onActiveSegmentChange);
  useEffect(() => {
    onActiveSegmentChangeRef.current = onActiveSegmentChange;
  }, [onActiveSegmentChange]);

  useEffect(() => {
    return () => {
      speechAudioService.stop();
      onActiveSegmentChangeRef.current?.(null);
    };
  }, [segmentsSignature, speechAudioService]);

  const effectiveStatus: SpeechPlaybackStatus =
    playbackState.signature === stateSignature ? playbackState.status : 'idle';
  const effectiveActiveIndex: number | null =
    playbackState.signature === stateSignature
      ? playbackState.activeIndex
      : null;
  const currentRate: SpeechPlaybackRate =
    rateSelection.baseDefault === normalizedDefaultRate
      ? rateSelection.value
      : normalizedDefaultRate;

  const isSupported = speechAudioService.isSupported();

  const startPlayback = (rateToUse: SpeechPlaybackRate) => {
    if (sanitizedSegments.length === 0) {
      return;
    }

    const started = speechAudioService.speakSegments(
      sanitizedSegments,
      { accent, rate: rateToUse },
      {
        onSegmentStart: (segmentIndex, segmentId) => {
          setPlaybackState({
            signature: stateSignature,
            status: 'playing',
            activeIndex: segmentIndex,
          });
          onActiveSegmentChangeRef.current?.(segmentId);
        },
        onEnd: () => {
          setPlaybackState({
            signature: stateSignature,
            status: 'idle',
            activeIndex: null,
          });
          onActiveSegmentChangeRef.current?.(null);
        },
        onError: () => {
          setPlaybackState({
            signature: stateSignature,
            status: 'error',
            activeIndex: null,
          });
          onActiveSegmentChangeRef.current?.(null);
        },
      },
    );

    if (!started) {
      setPlaybackState({
        signature: stateSignature,
        status: 'error',
        activeIndex: null,
      });
      onActiveSegmentChangeRef.current?.(null);
    }
  };

  const handlePrimaryAction = () => {
    if (effectiveStatus === 'playing') {
      speechAudioService.pause();
      setPlaybackState({
        signature: stateSignature,
        status: 'paused',
        activeIndex: effectiveActiveIndex,
      });
      return;
    }

    if (effectiveStatus === 'paused') {
      speechAudioService.resume();
      setPlaybackState({
        signature: stateSignature,
        status: 'playing',
        activeIndex: effectiveActiveIndex,
      });
      return;
    }

    startPlayback(currentRate);
  };

  const handleStop = () => {
    speechAudioService.stop();
    setPlaybackState({
      signature: stateSignature,
      status: 'idle',
      activeIndex: null,
    });
    onActiveSegmentChangeRef.current?.(null);
  };

  const handleSelectRate = (nextRate: SpeechPlaybackRate) => {
    setRateSelection({
      baseDefault: normalizedDefaultRate,
      value: nextRate,
    });

    if (effectiveStatus === 'playing') {
      startPlayback(nextRate);
      return;
    }

    if (effectiveStatus === 'paused') {
      handleStop();
    }
  };

  if (!isSupported) {
    return (
      <div
        role="region"
        aria-label={title}
        className="flex items-start gap-3 rounded-control border border-border-subtle bg-surface-subtle p-3.5 text-ink-secondary ea-caption"
      >
        <VolumeIcon className="mt-0.5 h-4 w-4 text-ink-muted" />
        <p className="min-w-0 break-words">{copy.unsupportedNotice}</p>
      </div>
    );
  }

  const isActivePlayback =
    effectiveStatus === 'playing' || effectiveStatus === 'paused';

  const primaryButtonLabel =
    effectiveStatus === 'playing'
      ? copy.pauseButton
      : effectiveStatus === 'paused'
        ? copy.resumeButton
        : copy.playButton;

  const statusText =
    effectiveStatus === 'playing'
      ? sanitizedSegments.length > 1 && effectiveActiveIndex !== null
        ? `${copy.statusPlaying} (${copy.segmentProgressPrefix} ${effectiveActiveIndex + 1} ${copy.segmentProgressOf} ${sanitizedSegments.length})`
        : copy.statusPlaying
      : effectiveStatus === 'paused'
        ? copy.statusPaused
        : effectiveStatus === 'error'
          ? copy.statusError
          : '';

  return (
    <div
      role="region"
      aria-label={title}
      className="space-y-3 rounded-card border border-border-subtle bg-surface-subtle p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <VolumeIcon className="h-4 w-4 text-ink-action" />
          <p className="font-semibold text-ink-primary ea-caption break-words">
            {title}
          </p>
        </div>
        <span className="text-ink-muted ea-caption break-words">
          {copy.browserVoiceHint}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={sanitizedSegments.length === 0}
            onClick={handlePrimaryAction}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control bg-action-primary px-4 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {effectiveStatus === 'playing' ? (
              <PauseIcon className="h-4 w-4" />
            ) : (
              <PlayIcon className="h-4 w-4" />
            )}
            <span>{primaryButtonLabel}</span>
          </button>

          {isActivePlayback ? (
            <button
              type="button"
              onClick={handleStop}
              className="ea-touch-target inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-control bg-action-secondary px-3.5 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
            >
              <StopIcon className="h-4 w-4" />
              <span>{copy.stopButton}</span>
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label={copy.speedGroupLabel}
          className="flex flex-wrap items-center gap-1.5"
        >
          {SPEECH_PLAYBACK_RATES.map((rateOption) => {
            const isSelected = currentRate === rateOption;
            return (
              <button
                key={rateOption}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectRate(rateOption)}
                className={`ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border px-3 py-1.5 ea-caption font-semibold transition-colors ${
                  isSelected
                    ? 'border-border-accent bg-surface-card text-ink-action shadow-card'
                    : 'border-border-subtle bg-surface-page text-ink-secondary hover:bg-action-secondary-hover'
                }`}
              >
                {RATE_LABELS[rateOption]}
              </button>
            );
          })}
        </div>
      </div>

      <p
        aria-live="polite"
        className={`min-h-5 ea-caption break-words ${
          effectiveStatus === 'error'
            ? 'font-semibold text-ink-error'
            : 'text-ink-secondary'
        }`}
      >
        {statusText}
      </p>
    </div>
  );
}
