import { resolveNeuralAudioUrl } from '../domain/neuralAudioManifest';
import {
  clampSpeechRate,
  sanitizeSpeechSegments,
  selectPreferredVoiceIndex,
  type SpeechAccent,
  type SpeechPlaybackRate,
  type SpeechSegment,
  type SpeechVoiceDescriptor,
  type SpeechVoiceVariant,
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

export interface MediaAudioElementLike {
  src: string;
  playbackRate: number;
  currentTime: number;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  readonly play: () => Promise<void> | void;
  readonly pause: () => void;
}

export interface SpeechSynthesisHost<
  TVoice extends SpeechVoiceDescriptor = SpeechVoiceDescriptor,
> {
  readonly speechSynthesis?: SpeechSynthesisLike<TVoice> | null;
  readonly createUtterance?: (
    text: string,
  ) => SpeechSynthesisUtteranceLike<TVoice>;
  readonly createMediaAudio?: (url: string) => MediaAudioElementLike;
  readonly resolveAudioUrl?: (
    text: string,
    accent: SpeechAccent,
    voiceVariant: SpeechVoiceVariant,
  ) => string | null;
}

const IGNORED_SPEECH_ERRORS: ReadonlySet<string> = new Set([
  'interrupted',
  'canceled',
  'cancelled',
]);

let cachedBrowserAudioCtor: typeof window.Audio | null = null;
let cachedBrowserCanPlayMpeg = false;

function resolveBrowserMediaAudioHost(): {
  readonly createMediaAudio: (url: string) => MediaAudioElementLike;
} | null {
  if (typeof window === 'undefined' || typeof window.Audio !== 'function') {
    return null;
  }

  const AudioCtor = window.Audio;
  if (cachedBrowserAudioCtor !== AudioCtor) {
    cachedBrowserAudioCtor = AudioCtor;
    cachedBrowserCanPlayMpeg = false;
    try {
      const probe = new AudioCtor();
      cachedBrowserCanPlayMpeg =
        typeof probe.canPlayType === 'function' &&
        probe.canPlayType('audio/mpeg') !== '';
    } catch {
      cachedBrowserCanPlayMpeg = false;
    }
  }

  if (!cachedBrowserCanPlayMpeg) {
    return null;
  }

  return {
    createMediaAudio: (url: string) => {
      const audio = new AudioCtor(url);
      audio.preload = 'auto';
      return audio as unknown as MediaAudioElementLike;
    },
  };
}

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
  let activeMediaAudio: MediaAudioElementLike | null = null;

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

  const stopActiveMediaAudio = (): void => {
    const currentAudio = activeMediaAudio;
    activeMediaAudio = null;
    if (!currentAudio) {
      return;
    }
    currentAudio.onended = null;
    currentAudio.onerror = null;
    try {
      currentAudio.pause();
    } catch {
      // Safe no-op if the media element rejects pause
    }
    try {
      currentAudio.currentTime = 0;
    } catch {
      // Safe no-op if currentTime is not seekable yet
    }
  };

  const getActiveChannels = (): {
    readonly speech: {
      readonly synthesis: SpeechSynthesisLike<TVoice>;
      readonly createUtterance: (
        text: string,
      ) => SpeechSynthesisUtteranceLike<TVoice>;
    } | null;
    readonly media: {
      readonly createMediaAudio: (url: string) => MediaAudioElementLike;
    } | null;
    readonly resolveAudioUrl: (
      text: string,
      accent: SpeechAccent,
      voiceVariant: SpeechVoiceVariant,
    ) => string | null;
  } => {
    if (env !== undefined) {
      return {
        speech:
          env.speechSynthesis && env.createUtterance
            ? {
                synthesis: env.speechSynthesis,
                createUtterance: env.createUtterance,
              }
            : null,
        media: env.createMediaAudio
          ? { createMediaAudio: env.createMediaAudio }
          : null,
        resolveAudioUrl: env.resolveAudioUrl ?? resolveNeuralAudioUrl,
      };
    }

    const browserSpeech =
      resolveBrowserSpeechHost() as SpeechSynthesisHost<TVoice> | null;
    const browserMedia = resolveBrowserMediaAudioHost();

    return {
      speech:
        browserSpeech?.speechSynthesis && browserSpeech.createUtterance
          ? {
              synthesis: browserSpeech.speechSynthesis,
              createUtterance: browserSpeech.createUtterance,
            }
          : null,
      media: browserMedia,
      resolveAudioUrl: resolveNeuralAudioUrl,
    };
  };

  const isSupported = (): boolean => {
    const channels = getActiveChannels();
    return channels.media !== null || channels.speech !== null;
  };

  const stop = (): void => {
    sessionToken += 1;
    stopActiveMediaAudio();
    const channels = getActiveChannels();
    if (channels.speech) {
      try {
        channels.speech.synthesis.cancel();
      } catch {
        // Safe no-op if the browser synthesis engine rejects cancel
      }
    }
    notifyActiveCancel();
  };

  const pause = (): void => {
    if (activeMediaAudio !== null) {
      try {
        activeMediaAudio.pause();
      } catch {
        // Safe no-op if the media element rejects pause
      }
      return;
    }

    const channels = getActiveChannels();
    if (!channels.speech) {
      return;
    }
    try {
      channels.speech.synthesis.pause();
    } catch {
      // Safe no-op if the browser synthesis engine rejects pause
    }
  };

  const resume = (): void => {
    if (activeMediaAudio !== null) {
      try {
        void Promise.resolve(activeMediaAudio.play()).catch(() => {
          // Ignore resume play rejection without unhandled promise rejection
        });
      } catch {
        // Safe no-op if the media element throws synchronously on resume
      }
      return;
    }

    const channels = getActiveChannels();
    if (!channels.speech) {
      return;
    }
    try {
      channels.speech.synthesis.resume();
    } catch {
      // Safe no-op if the browser synthesis engine rejects resume
    }
  };

  const speakSegments = (
    segments: readonly SpeechSegment[],
    options: SpeechPlaybackOptions,
    callbacks?: SpeechPlaybackCallbacks,
  ): boolean => {
    const channels = getActiveChannels();
    if (!channels.media && !channels.speech) {
      return false;
    }

    const sanitizedSegments = sanitizeSpeechSegments(segments);
    if (sanitizedSegments.length === 0) {
      stop();
      return false;
    }

    sessionToken += 1;
    const activeToken = sessionToken;
    stopActiveMediaAudio();
    if (channels.speech) {
      try {
        channels.speech.synthesis.cancel();
      } catch {
        // Ignore cancel errors before starting fresh playback
      }
    }
    notifyActiveCancel();
    if (activeToken !== sessionToken) {
      return false;
    }
    activeOnCancel = callbacks?.onCancel ?? null;

    const defaultAccent: SpeechAccent = options.accent ?? 'en-US';
    const playbackRate = clampSpeechRate(options.rate ?? 1);

    const failSession = (): void => {
      if (activeToken !== sessionToken) {
        return;
      }
      sessionToken += 1;
      stopActiveMediaAudio();
      activeOnCancel = null;
      callbacks?.onError?.();
    };

    const speakSegmentWithSpeech = (
      index: number,
      segment: SpeechSegment,
      segmentAccent: SpeechAccent,
      alreadyNotifiedStart: boolean,
    ): boolean => {
      if (activeToken !== sessionToken) {
        return false;
      }

      if (!channels.speech) {
        failSession();
        return false;
      }

      const utterance = channels.speech.createUtterance(segment.text);
      utterance.lang = segmentAccent;
      utterance.rate = playbackRate;

      const voices = getSafeVoices(channels.speech.synthesis);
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
        failSession();
      };

      if (!alreadyNotifiedStart) {
        callbacks?.onSegmentStart?.(index, segment.id);

        if (activeToken !== sessionToken) {
          return false;
        }
      }

      try {
        channels.speech.synthesis.speak(utterance);
        return true;
      } catch {
        failSession();
        return false;
      }
    };

    const speakSegmentAt = (index: number): boolean => {
      if (activeToken !== sessionToken) {
        return false;
      }

      const segment = sanitizedSegments[index];
      if (!segment) {
        stopActiveMediaAudio();
        activeOnCancel = null;
        callbacks?.onEnd?.();
        return true;
      }

      const segmentAccent: SpeechAccent = segment.accent ?? defaultAccent;
      const voiceVariant: SpeechVoiceVariant =
        segment.voiceVariant ?? 'default';

      let audioUrl: string | null = null;
      if (channels.media) {
        try {
          audioUrl = channels.resolveAudioUrl(
            segment.text,
            segmentAccent,
            voiceVariant,
          );
        } catch {
          audioUrl = null;
        }
      }

      if (audioUrl !== null && channels.media) {
        let audio: MediaAudioElementLike;
        try {
          audio = channels.media.createMediaAudio(audioUrl);
        } catch {
          return speakSegmentWithSpeech(index, segment, segmentAccent, false);
        }

        let settled = false;
        const detachAudio = (): void => {
          audio.onended = null;
          audio.onerror = null;
          if (activeMediaAudio === audio) {
            activeMediaAudio = null;
          }
        };

        const fallbackFromMediaError = (
          alreadyNotifiedStart: boolean,
        ): boolean => {
          if (settled || activeToken !== sessionToken) {
            return false;
          }
          settled = true;
          detachAudio();
          try {
            audio.pause();
          } catch {
            // Safe no-op on failed media element
          }
          return speakSegmentWithSpeech(
            index,
            segment,
            segmentAccent,
            alreadyNotifiedStart,
          );
        };

        audio.playbackRate = playbackRate;
        activeMediaAudio = audio;

        audio.onended = () => {
          if (settled || activeToken !== sessionToken) {
            return;
          }
          settled = true;
          detachAudio();
          speakSegmentAt(index + 1);
        };

        audio.onerror = () => {
          fallbackFromMediaError(true);
        };

        callbacks?.onSegmentStart?.(index, segment.id);

        if (activeToken !== sessionToken) {
          settled = true;
          detachAudio();
          try {
            audio.pause();
          } catch {
            // Safe no-op
          }
          return false;
        }

        try {
          const playResult = audio.play();
          if (playResult && typeof playResult.then === 'function') {
            void playResult.catch(() => {
              fallbackFromMediaError(true);
            });
          }
          return true;
        } catch {
          return fallbackFromMediaError(true);
        }
      }

      return speakSegmentWithSpeech(index, segment, segmentAccent, false);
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
