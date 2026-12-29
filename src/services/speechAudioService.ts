import {
  clampSpeechRate,
  sanitizeSpeechSegments,
  selectPreferredVoiceIndex,
  type SpeechAccent,
  type SpeechPlaybackRate,
  type SpeechSegment,
  type SpeechVoiceDescriptor,
} from '../domain/speechAudio';

export interface SpeechPlaybackCallbacks {
  readonly onSegmentStart?: (segmentIndex: number, segmentId: string) => void;
  readonly onEnd?: () => void;
  readonly onError?: () => void;
  readonly onCancel?: () => void;
}

export interface SpeechPlaybackOptions {
  readonly accent?: SpeechAccent;
  readonly rate?: SpeechPlaybackRate;
}

export interface SpeechAudioService {
  readonly isSupported: () => boolean;
  readonly speakSegments: (
    segments: readonly SpeechSegment[],
    options: SpeechPlaybackOptions,
    callbacks?: SpeechPlaybackCallbacks,
  ) => boolean;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly stop: () => void;
}

export interface SpeechUtteranceErrorLike {
  readonly error?: string;
}

export interface SpeechSynthesisUtteranceLike<
  TVoice extends SpeechVoiceDescriptor = SpeechVoiceDescriptor,
> {
  text: string;
  lang: string;
  rate: number;
  voice: TVoice | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechUtteranceErrorLike) => void) | null;
}

export interface SpeechSynthesisLike<
  TVoice extends SpeechVoiceDescriptor = SpeechVoiceDescriptor,
> {
  readonly getVoices: () => readonly TVoice[];
  readonly speak: (utterance: SpeechSynthesisUtteranceLike<TVoice>) => void;
  readonly cancel: () => void;
  readonly pause: () => void;
  readonly resume: () => void;
}

export interface SpeechSynthesisHost<
  TVoice extends SpeechVoiceDescriptor = SpeechVoiceDescriptor,
> {
  readonly speechSynthesis?: SpeechSynthesisLike<TVoice> | null;
  readonly createUtterance?: (
    text: string,
  ) => SpeechSynthesisUtteranceLike<TVoice>;
}

const IGNORED_SPEECH_ERRORS: ReadonlySet<string> = new Set([
  'interrupted',
  'canceled',
  'cancelled',
]);

function resolveBrowserSpeechHost(): SpeechSynthesisHost<SpeechSynthesisVoice> | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const synthesis = window.speechSynthesis;
  const UtteranceCtor = window.SpeechSynthesisUtterance;

  if (!synthesis || typeof UtteranceCtor !== 'function') {
    return null;
  }

  return {
    speechSynthesis: {
      getVoices: () => synthesis.getVoices(),
      speak: (utterance) => {
        synthesis.speak(utterance as SpeechSynthesisUtterance);
      },
      cancel: () => {
        synthesis.cancel();
      },
      pause: () => {
        synthesis.pause();
      },
      resume: () => {
        synthesis.resume();
      },
    },
    createUtterance: (text: string) => {
      const utterance = new UtteranceCtor(text);
      return utterance as SpeechSynthesisUtteranceLike<SpeechSynthesisVoice>;
    },
  };
}

function getSafeVoices<TVoice extends SpeechVoiceDescriptor>(
  synthesis: SpeechSynthesisLike<TVoice>,
): readonly TVoice[] {
  try {
    return synthesis.getVoices();
  } catch {
    return [];
  }
}

export function createSpeechAudioService<
  TVoice extends SpeechVoiceDescriptor = SpeechVoiceDescriptor,
>(env?: SpeechSynthesisHost<TVoice>): SpeechAudioService {
  let sessionToken = 0;
  let activeOnCancel: (() => void) | null = null;

  const notifyActiveCancel = (): void => {
    const prevCancel = activeOnCancel;
    activeOnCancel = null;
    if (!prevCancel) {
      return;
    }
    try {
      prevCancel();
    } catch {
      // Never let a consumer onCancel callback break service control flow
    }
  };

  const getActiveHost = (): {
    readonly synthesis: SpeechSynthesisLike<TVoice>;
    readonly createUtterance: (
      text: string,
    ) => SpeechSynthesisUtteranceLike<TVoice>;
  } | null => {
    const resolved =
      env !== undefined
        ? env
        : (resolveBrowserSpeechHost() as SpeechSynthesisHost<TVoice> | null);

    if (!resolved?.speechSynthesis || !resolved.createUtterance) {
      return null;
    }

    return {
      synthesis: resolved.speechSynthesis,
      createUtterance: resolved.createUtterance,
    };
  };

  const isSupported = (): boolean => getActiveHost() !== null;

  const stop = (): void => {
    sessionToken += 1;
    notifyActiveCancel();
    const host = getActiveHost();
    if (!host) {
      return;
    }
    try {
      host.synthesis.cancel();
    } catch {
      // Safe no-op if the browser synthesis engine rejects cancel
    }
  };

  const pause = (): void => {
    const host = getActiveHost();
    if (!host) {
      return;
    }
    try {
      host.synthesis.pause();
    } catch {
      // Safe no-op if the browser synthesis engine rejects pause
    }
  };

  const resume = (): void => {
    const host = getActiveHost();
    if (!host) {
      return;
    }
    try {
      host.synthesis.resume();
    } catch {
      // Safe no-op if the browser synthesis engine rejects resume
    }
  };

  const speakSegments = (
    segments: readonly SpeechSegment[],
    options: SpeechPlaybackOptions,
    callbacks?: SpeechPlaybackCallbacks,
  ): boolean => {
    const host = getActiveHost();
    if (!host) {
      return false;
    }

    const sanitizedSegments = sanitizeSpeechSegments(segments);
    if (sanitizedSegments.length === 0) {
      stop();
      return false;
    }

    sessionToken += 1;
    const activeToken = sessionToken;
    notifyActiveCancel();
    if (activeToken !== sessionToken) {
      return false;
    }
    activeOnCancel = callbacks?.onCancel ?? null;

    try {
      host.synthesis.cancel();
    } catch {
      // Ignore cancel errors before starting fresh playback
    }

    const defaultAccent: SpeechAccent = options.accent ?? 'en-US';
    const playbackRate = clampSpeechRate(options.rate ?? 1);

    const speakSegmentAt = (index: number): boolean => {
      if (activeToken !== sessionToken) {
        return false;
      }

      const segment = sanitizedSegments[index];
      if (!segment) {
        activeOnCancel = null;
        callbacks?.onEnd?.();
        return true;
      }

      const segmentAccent: SpeechAccent = segment.accent ?? defaultAccent;
      const utterance = host.createUtterance(segment.text);
      utterance.lang = segmentAccent;
      utterance.rate = playbackRate;

      const voices = getSafeVoices(host.synthesis);
      const voiceIndex = selectPreferredVoiceIndex(voices, segmentAccent);
      if (voiceIndex >= 0 && voices[voiceIndex]) {
        utterance.voice = voices[voiceIndex]!;
      }

      utterance.onend = () => {
        if (activeToken !== sessionToken) {
          return;
        }
        speakSegmentAt(index + 1);
      };

      utterance.onerror = (event) => {
        if (activeToken !== sessionToken) {
          return;
        }
        const errorCode =
          typeof event?.error === 'string'
            ? event.error.trim().toLowerCase()
            : '';
        if (IGNORED_SPEECH_ERRORS.has(errorCode)) {
          return;
        }
        sessionToken += 1;
        activeOnCancel = null;
        callbacks?.onError?.();
      };

      callbacks?.onSegmentStart?.(index, segment.id);

      if (activeToken !== sessionToken) {
        return false;
      }

      try {
        host.synthesis.speak(utterance);
        return true;
      } catch {
        if (activeToken === sessionToken) {
          sessionToken += 1;
          activeOnCancel = null;
          callbacks?.onError?.();
        }
        return false;
      }
    };

    return speakSegmentAt(0);
  };

  return {
    isSupported,
    speakSegments,
    pause,
    resume,
    stop,
  };
}

export const speechAudioService: SpeechAudioService =
  createSpeechAudioService();
