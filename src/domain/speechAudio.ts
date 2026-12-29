export type SpeechAccent = 'en-US' | 'en-GB';

export type SpeechVoiceVariant = 'default' | 'alt';

export const SPEECH_PLAYBACK_RATES = [0.75, 1, 1.15] as const;

export type SpeechPlaybackRate = (typeof SPEECH_PLAYBACK_RATES)[number];

export type SpeechPlaybackStatus = 'idle' | 'playing' | 'paused' | 'error';

export interface SpeechSegment {
  readonly id: string;
  readonly text: string;
  readonly accent?: SpeechAccent;
  readonly speaker?: string | null;
  readonly voiceVariant?: SpeechVoiceVariant;
}

const FNV1A_64_OFFSET_BASIS = 0xcbf29ce484222325n;
const FNV1A_64_PRIME = 0x100000001b3n;
const FNV1A_64_MASK = 0xffffffffffffffffn;
const UTF8_TEXT_ENCODER = new TextEncoder();

export function normalizeSpeechClipText(text: string): string {
  return text.replace(/[ \t\n\r\f\v\u00A0]+/g, ' ').trim();
}

export function computeSpeechAudioClipId(
  text: string,
  accent: SpeechAccent = 'en-US',
  voiceVariant: SpeechVoiceVariant = 'default',
): string {
  const normalizedText = normalizeSpeechClipText(text);
  if (normalizedText.length === 0) {
    return '';
  }

  const payload = `${accent}|${voiceVariant}|${normalizedText}`;
  const bytes = UTF8_TEXT_ENCODER.encode(payload);

  let hash = FNV1A_64_OFFSET_BASIS;
  for (const byte of bytes) {
    hash ^= BigInt(byte);
    hash = (hash * FNV1A_64_PRIME) & FNV1A_64_MASK;
  }

  return hash.toString(16).padStart(16, '0');
}

export function resolveSpeakerVoiceVariant(
  speakerIndex: number,
): SpeechVoiceVariant {
  return speakerIndex % 2 === 1 ? 'alt' : 'default';
}

export interface SpeechVoiceDescriptor {
  readonly name: string;
  readonly lang: string;
  readonly default?: boolean;
  readonly localService?: boolean;
}

export function clampSpeechRate(rate: number): SpeechPlaybackRate {
  if (!Number.isFinite(rate)) {
    return 1;
  }

  let bestRate: SpeechPlaybackRate = 1;
  let bestDistance = Math.abs(rate - 1);

  for (const candidate of SPEECH_PLAYBACK_RATES) {
    const distance = Math.abs(rate - candidate);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestRate = candidate;
    }
  }

  return bestRate;
}

export function suggestSpeechRateFromWpm(
  plannedWpm: number | null | undefined,
): SpeechPlaybackRate {
  if (
    plannedWpm === null ||
    plannedWpm === undefined ||
    !Number.isFinite(plannedWpm) ||
    plannedWpm <= 0
  ) {
    return 1;
  }

  if (plannedWpm <= 105) {
    return 0.75;
  }

  if (plannedWpm <= 135) {
    return 1;
  }

  return 1.15;
}

function normalizeVoiceLang(lang: string): string {
  return lang.trim().toLowerCase().replace(/_/g, '-');
}

function isPreferredNaturalVoiceName(name: string): boolean {
  return /\b(natural|neural|enhanced|premium)\b/i.test(name);
}

export function selectPreferredVoiceIndex(
  voices: readonly SpeechVoiceDescriptor[],
  accent: SpeechAccent,
): number {
  const targetLang = normalizeVoiceLang(accent);

  let bestIndex = -1;
  let bestTier = 0;
  let bestScore = -1;

  for (let index = 0; index < voices.length; index += 1) {
    const voice = voices[index];
    if (!voice) {
      continue;
    }

    const normalizedLang = normalizeVoiceLang(voice.lang);
    let tier = 0;

    if (
      normalizedLang === targetLang ||
      normalizedLang.startsWith(`${targetLang}-`)
    ) {
      tier = 2;
    } else if (normalizedLang === 'en' || normalizedLang.startsWith('en-')) {
      tier = 1;
    }

    if (tier === 0) {
      continue;
    }

    const score =
      (voice.localService === true ? 4 : 0) +
      (isPreferredNaturalVoiceName(voice.name) ? 2 : 0) +
      (voice.default === true ? 1 : 0);

    if (tier > bestTier || (tier === bestTier && score > bestScore)) {
      bestTier = tier;
      bestScore = score;
      bestIndex = index;
    }
  }

  return bestIndex;
}

export function sanitizeSpeechSegments(
  segments: readonly SpeechSegment[],
): readonly SpeechSegment[] {
  const sanitized: SpeechSegment[] = [];

  for (const segment of segments) {
    const trimmedId = segment.id.trim();
    const trimmedText = segment.text.trim();

    if (trimmedId.length === 0 || trimmedText.length === 0) {
      continue;
    }

    const trimmedSpeaker =
      typeof segment.speaker === 'string'
        ? segment.speaker.trim() || null
        : segment.speaker;

    sanitized.push({
      id: trimmedId,
      text: trimmedText,
      ...(segment.accent !== undefined ? { accent: segment.accent } : {}),
      ...(trimmedSpeaker !== undefined ? { speaker: trimmedSpeaker } : {}),
      ...(segment.voiceVariant !== undefined
        ? { voiceVariant: segment.voiceVariant }
        : {}),
    });
  }

  return sanitized;
}
