import { useEffect, useRef, useState } from 'react';
import type { SpeechAccent, SpeechPlaybackRate } from '../../domain/speechAudio';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { StopIcon, VolumeIcon } from './Icons';

export interface SpeakButtonProps {
  readonly text: string;
  readonly accent?: SpeechAccent;
  readonly label: string;
  readonly ariaLabel: string;
  readonly stopAriaLabel?: string;
  readonly rate?: SpeechPlaybackRate;
  readonly speechAudioService?: SpeechAudioService;
}

export function SpeakButton({
  text,
  accent = 'en-US',
  label,
  ariaLabel,
  stopAriaLabel,
  rate = 1,
  speechAudioService = defaultSpeechAudioService,
}: SpeakButtonProps) {
  const trimmedText = text.trim();
  const stateSignature = `${accent}\u001F${trimmedText}`;

  const [playingSignature, setPlayingSignature] = useState<string | null>(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (isPlayingRef.current) {
        isPlayingRef.current = false;
        speechAudioService.stop();
      }
    };
  }, [stateSignature, speechAudioService]);

  if (!speechAudioService.isSupported() || trimmedText.length === 0) {
    return null;
  }

  const isPlaying = playingSignature === stateSignature;
  const effectiveAriaLabel = isPlaying
    ? (stopAriaLabel ?? `${es.audio.stopSpeakingAriaPrefix} ${trimmedText}`)
    : ariaLabel;

  const handleClick = () => {
    if (isPlaying) {
      isPlayingRef.current = false;
      setPlayingSignature(null);
      speechAudioService.stop();
      return;
    }

    isPlayingRef.current = true;
    setPlayingSignature(stateSignature);

    const started = speechAudioService.speakSegments(
      [
        {
          id: `speak-${accent}-${trimmedText}`,
          text: trimmedText,
          accent,
        },
      ],
      { accent, rate },
      {
        onEnd: () => {
          isPlayingRef.current = false;
          setPlayingSignature(null);
        },
        onError: () => {
          isPlayingRef.current = false;
          setPlayingSignature(null);
        },
        onCancel: () => {
          isPlayingRef.current = false;
          setPlayingSignature(null);
        },
      },
    );

    if (!started) {
      isPlayingRef.current = false;
      setPlayingSignature(null);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isPlaying}
      aria-label={effectiveAriaLabel}
      className={`inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-control border px-2.5 py-1 ea-caption font-semibold transition-colors ${
        isPlaying
          ? 'border-border-accent bg-surface-english text-ink-action shadow-card hover:bg-action-secondary-hover'
          : 'border-border-control bg-action-secondary text-ink-primary hover:bg-action-secondary-hover'
      }`}
    >
      {isPlaying ? (
        <StopIcon className="h-3.5 w-3.5 text-ink-action" />
      ) : (
        <VolumeIcon className="h-3.5 w-3.5 text-ink-action" />
      )}
      <span>{isPlaying ? es.audio.stopSpeakingLabel : label}</span>
    </button>
  );
}
