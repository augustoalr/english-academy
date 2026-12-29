import { describe, expect, it } from 'vitest';
import {
  clampSpeechRate,
  computeSpeechAudioClipId,
  normalizeSpeechClipText,
  resolveSpeakerVoiceVariant,
  sanitizeSpeechSegments,
  selectPreferredVoiceIndex,
  SPEECH_PLAYBACK_RATES,
  suggestSpeechRateFromWpm,
  type SpeechSegment,
  type SpeechVoiceDescriptor,
} from './speechAudio';

describe('speechAudio domain helpers', () => {
  it('exposes the exact allowed playback rates', () => {
    expect(SPEECH_PLAYBACK_RATES).toEqual([0.75, 1, 1.15]);
  });

  describe('clampSpeechRate', () => {
    it('keeps exact allowed rates unchanged', () => {
      expect(clampSpeechRate(0.75)).toBe(0.75);
      expect(clampSpeechRate(1)).toBe(1);
      expect(clampSpeechRate(1.15)).toBe(1.15);
    });

    it('clamps arbitrary finite numbers to the nearest allowed rate', () => {
      expect(clampSpeechRate(0.5)).toBe(0.75);
      expect(clampSpeechRate(0.85)).toBe(0.75);
      expect(clampSpeechRate(0.95)).toBe(1);
      expect(clampSpeechRate(1.05)).toBe(1);
      expect(clampSpeechRate(1.1)).toBe(1.15);
      expect(clampSpeechRate(2.0)).toBe(1.15);
    });

    it('falls back to 1 on ties and non-finite inputs', () => {
      expect(clampSpeechRate(0.875)).toBe(1);
      expect(clampSpeechRate(1.075)).toBe(1);
      expect(clampSpeechRate(Number.NaN)).toBe(1);
      expect(clampSpeechRate(Number.POSITIVE_INFINITY)).toBe(1);
      expect(clampSpeechRate(Number.NEGATIVE_INFINITY)).toBe(1);
    });
  });

  describe('suggestSpeechRateFromWpm', () => {
    it('maps planned WPM thresholds cleanly', () => {
      expect(suggestSpeechRateFromWpm(85)).toBe(0.75);
      expect(suggestSpeechRateFromWpm(100)).toBe(0.75);
      expect(suggestSpeechRateFromWpm(105)).toBe(0.75);
      expect(suggestSpeechRateFromWpm(106)).toBe(1);
      expect(suggestSpeechRateFromWpm(120)).toBe(1);
      expect(suggestSpeechRateFromWpm(135)).toBe(1);
      expect(suggestSpeechRateFromWpm(136)).toBe(1.15);
      expect(suggestSpeechRateFromWpm(160)).toBe(1.15);
    });

    it('falls back to 1 for missing, zero, negative, or non-finite values', () => {
      expect(suggestSpeechRateFromWpm(null)).toBe(1);
      expect(suggestSpeechRateFromWpm(undefined)).toBe(1);
      expect(suggestSpeechRateFromWpm(0)).toBe(1);
      expect(suggestSpeechRateFromWpm(-90)).toBe(1);
      expect(suggestSpeechRateFromWpm(Number.NaN)).toBe(1);
    });
  });

  describe('selectPreferredVoiceIndex', () => {
    it('returns -1 when no voices or no English voices exist', () => {
      expect(selectPreferredVoiceIndex([], 'en-US')).toBe(-1);
      const nonEnglish: readonly SpeechVoiceDescriptor[] = [
        { name: 'Monica', lang: 'es-ES' },
        { name: 'Amelie', lang: 'fr-FR', default: true },
      ];
      expect(selectPreferredVoiceIndex(nonEnglish, 'en-US')).toBe(-1);
      expect(selectPreferredVoiceIndex(nonEnglish, 'en-GB')).toBe(-1);
    });

    it('prefers exact accent match (including underscore normalization)', () => {
      const voices: readonly SpeechVoiceDescriptor[] = [
        { name: 'Spanish', lang: 'es-MX' },
        { name: 'Daniel', lang: 'en-GB' },
        { name: 'Samantha', lang: 'en_US' },
      ];
      expect(selectPreferredVoiceIndex(voices, 'en-US')).toBe(2);
      expect(selectPreferredVoiceIndex(voices, 'en-GB')).toBe(1);
    });

    it('prefers local/natural/default voices among exact accent matches', () => {
      const voices: readonly SpeechVoiceDescriptor[] = [
        { name: 'Cloud Basic', lang: 'en-US', localService: false },
        {
          name: 'Aria Natural',
          lang: 'en-US',
          localService: true,
          default: false,
        },
        { name: 'Default Basic', lang: 'en-US', default: true },
      ];
      expect(selectPreferredVoiceIndex(voices, 'en-US')).toBe(1);
    });

    it('falls back to any en-* voice when exact accent is unavailable', () => {
      const voices: readonly SpeechVoiceDescriptor[] = [
        { name: 'Spanish', lang: 'es-ES' },
        { name: 'Karen', lang: 'en-AU' },
      ];
      expect(selectPreferredVoiceIndex(voices, 'en-US')).toBe(1);
      expect(selectPreferredVoiceIndex(voices, 'en-GB')).toBe(1);
    });
  });

  describe('sanitizeSpeechSegments', () => {
    it('trims text and discards empty or whitespace-only segments without mutating input', () => {
      const input: readonly SpeechSegment[] = [
        {
          id: ' line-1 ',
          text: '  Good morning!  ',
          speaker: ' Host ',
          voiceVariant: 'default',
        },
        { id: 'line-2', text: '   \u00A0  ', speaker: 'Guest', voiceVariant: 'alt' },
        { id: '   ', text: 'Valid text but empty id' },
        {
          id: 'line-3',
          text: 'Nice to meet you.',
          accent: 'en-GB',
          voiceVariant: 'alt',
        },
      ];

      const result = sanitizeSpeechSegments(input);

      expect(result).toEqual([
        {
          id: 'line-1',
          text: 'Good morning!',
          speaker: 'Host',
          voiceVariant: 'default',
        },
        {
          id: 'line-3',
          text: 'Nice to meet you.',
          accent: 'en-GB',
          voiceVariant: 'alt',
        },
      ]);
      expect(input[0]?.text).toBe('  Good morning!  ');
    });
  });

  describe('normalizeSpeechClipText', () => {
    it('collapses ASCII whitespace and NBSP into single spaces and trims ends', () => {
      expect(
        normalizeSpeechClipText(
          '  Good\u00A0\n\t\r\f\v morning!   My name is Elena.  ',
        ),
      ).toBe('Good morning! My name is Elena.');
      expect(normalizeSpeechClipText('   \u00A0\t\n  ')).toBe('');
    });
  });

  describe('computeSpeechAudioClipId', () => {
    it('matches exact golden FNV-1a 64-bit UTF-8 hashes across accents, voice variants, and Unicode text', () => {
      expect(
        computeSpeechAudioClipId(
          'Good morning! My name is Elena.',
          'en-US',
          'default',
        ),
      ).toBe('c93b494ec68accf4');
      expect(
        computeSpeechAudioClipId('Good morning! My name is Elena.'),
      ).toBe('c93b494ec68accf4');
      expect(
        computeSpeechAudioClipId(
          'Good morning! My name is Elena.',
          'en-US',
          'alt',
        ),
      ).toBe('fbbcd1ab12bd910e');
      expect(
        computeSpeechAudioClipId(
          'Good morning! My name is Elena.',
          'en-GB',
          'default',
        ),
      ).toBe('cbff977d76164b45');
      expect(
        computeSpeechAudioClipId(
          '  Good\u00A0\n  morning!   My name is Elena.  ',
          'en-US',
          'default',
        ),
      ).toBe('c93b494ec68accf4');
      expect(
        computeSpeechAudioClipId(
          'Isabel still works in corporate logistics in Bogotá.',
          'en-US',
          'default',
        ),
      ).toBe('287b866938bb160f');
      expect(
        computeSpeechAudioClipId(
          'They spent two hours in a cozy café.',
          'en-US',
          'default',
        ),
      ).toBe('97f32a2c2360f808');
    });

    it('returns an empty string for empty or whitespace-only text', () => {
      expect(computeSpeechAudioClipId('')).toBe('');
      expect(computeSpeechAudioClipId('   \u00A0\t\n  ', 'en-GB', 'alt')).toBe(
        '',
      );
    });
  });

  describe('resolveSpeakerVoiceVariant', () => {
    it('alternates default for even indices and alt for odd indices', () => {
      expect(resolveSpeakerVoiceVariant(0)).toBe('default');
      expect(resolveSpeakerVoiceVariant(1)).toBe('alt');
      expect(resolveSpeakerVoiceVariant(2)).toBe('default');
      expect(resolveSpeakerVoiceVariant(3)).toBe('alt');
      expect(resolveSpeakerVoiceVariant(4)).toBe('default');
    });
  });
});
