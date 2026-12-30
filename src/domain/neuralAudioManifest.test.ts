/// <reference types="node" />
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  NEURAL_AUDIO_BASE_PATH,
  NEURAL_AUDIO_CLIP_IDS,
  resolveNeuralAudioUrl,
} from './neuralAudioManifest';
import { computeSpeechAudioClipId } from './speechAudio';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(CURRENT_DIR, '..', '..');
const PUBLIC_AUDIO_DIR = resolve(REPO_ROOT, 'public', 'audio');

const CLIP_ID_PATTERN = /^[0-9a-f]{16}$/;
const MIN_MP3_BYTES = 500;
const MAX_MP3_BYTES = 350_000;
const MAX_TOTAL_AUDIO_BYTES = 40 * 1024 * 1024;

describe('neuralAudioManifest and public/audio corpus integrity (T-31, T-37)', () => {
  it('contains at least 950 unique 16-char lowercase hex clip IDs', () => {
    expect(NEURAL_AUDIO_BASE_PATH).toBe('/audio');
    expect(NEURAL_AUDIO_CLIP_IDS.size).toBeGreaterThanOrEqual(950);

    for (const clipId of NEURAL_AUDIO_CLIP_IDS) {
      expect(clipId).toMatch(CLIP_ID_PATTERN);
    }
  });

  it('maintains 1:1 parity between NEURAL_AUDIO_CLIP_IDS and valid MP3 files in public/audio/', () => {
    expect(existsSync(PUBLIC_AUDIO_DIR)).toBe(true);

    const diskEntries = readdirSync(PUBLIC_AUDIO_DIR);
    const mp3Files = diskEntries.filter((name) => name.endsWith('.mp3'));

    // Ningún archivo temporal (.wav, .onnx, .bin) ni archivos ajenos en public/audio/
    expect(diskEntries).toEqual(mp3Files);

    const diskClipIds = new Set(mp3Files.map((name) => name.slice(0, -4)));

    // 0 huérfanos en disco fuera del manifiesto
    const orphanIds = [...diskClipIds].filter(
      (clipId) => !NEURAL_AUDIO_CLIP_IDS.has(clipId),
    );
    expect(orphanIds).toEqual([]);

    // 0 faltantes del manifiesto y cada MP3 dentro de límites saludables de tamaño
    let totalBytes = 0;
    for (const clipId of NEURAL_AUDIO_CLIP_IDS) {
      const mp3Path = resolve(PUBLIC_AUDIO_DIR, `${clipId}.mp3`);
      expect(existsSync(mp3Path), `Missing MP3 for ${clipId}`).toBe(true);

      const { size } = statSync(mp3Path);
      expect(
        size,
        `MP3 ${clipId}.mp3 too small (${size} bytes)`,
      ).toBeGreaterThan(MIN_MP3_BYTES);
      expect(
        size,
        `MP3 ${clipId}.mp3 too large (${size} bytes)`,
      ).toBeLessThanOrEqual(MAX_MP3_BYTES);
      totalBytes += size;
    }

    expect(totalBytes).toBeLessThan(MAX_TOTAL_AUDIO_BYTES);
  });

  it('resolves real public phrases across A1, A2, B1, en-GB variants, alt dialogue turns, and default fallback', () => {
    // A1 en-US default
    const a1Example = 'Good morning! My name is Elena.';
    const a1ExampleId = computeSpeechAudioClipId(a1Example, 'en-US', 'default');
    expect(resolveNeuralAudioUrl(a1Example, 'en-US', 'default')).toBe(
      `/audio/${a1ExampleId}.mp3`,
    );

    // Fallback alt -> default cuando el texto solo existe en variante default
    expect(resolveNeuralAudioUrl(a1Example, 'en-US', 'alt')).toBe(
      `/audio/${a1ExampleId}.mp3`,
    );

    // A1 turno alterno de diálogo (segundo hablante: Kenji -> alt)
    const a1AltTurn = "Hi, Elena! My name is Kenji. I'm from Japan.";
    const a1AltTurnId = computeSpeechAudioClipId(a1AltTurn, 'en-US', 'alt');
    expect(resolveNeuralAudioUrl(a1AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${a1AltTurnId}.mp3`,
    );

    // A2 en-US default
    const a2Example = 'How was your weekend? — It was really relaxing.';
    const a2ExampleId = computeSpeechAudioClipId(a2Example, 'en-US', 'default');
    expect(resolveNeuralAudioUrl(a2Example, 'en-US', 'default')).toBe(
      `/audio/${a2ExampleId}.mp3`,
    );

    // B1 en-US default
    const b1Example =
      "I've switched careers twice so far. My biggest change happened in 2022.";
    const b1ExampleId = computeSpeechAudioClipId(b1Example, 'en-US', 'default');
    expect(resolveNeuralAudioUrl(b1Example, 'en-US', 'default')).toBe(
      `/audio/${b1ExampleId}.mp3`,
    );

    // Variante UK (en-GB) real de vocabulario (U01)
    const ukVariant = 'exciting / boring (film)';
    const ukVariantId = computeSpeechAudioClipId(ukVariant, 'en-GB', 'default');
    expect(resolveNeuralAudioUrl(ukVariant, 'en-GB', 'default')).toBe(
      `/audio/${ukVariantId}.mp3`,
    );
    expect(resolveNeuralAudioUrl(ukVariant, 'en-GB', 'alt')).toBe(
      `/audio/${ukVariantId}.mp3`,
    );

    // Frases públicas, turnos alternos ('alt') y variantes en-GB de U02 (T-37)
    const a1U02Example = "I'm from Colombia. I'm Colombian.";
    const a1U02ExampleId = computeSpeechAudioClipId(
      a1U02Example,
      'en-US',
      'default',
    );
    expect(resolveNeuralAudioUrl(a1U02Example, 'en-US', 'default')).toBe(
      `/audio/${a1U02ExampleId}.mp3`,
    );

    const a1U02AltTurn = "Yes, I am. I'm Brazilian. I'm from Curitiba.";
    const a1U02AltTurnId = computeSpeechAudioClipId(
      a1U02AltTurn,
      'en-US',
      'alt',
    );
    expect(resolveNeuralAudioUrl(a1U02AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${a1U02AltTurnId}.mp3`,
    );

    const a2U02Example =
      'I usually travel to Madrid by train, not by plane.';
    const a2U02ExampleId = computeSpeechAudioClipId(
      a2U02Example,
      'en-US',
      'default',
    );
    expect(resolveNeuralAudioUrl(a2U02Example, 'en-US', 'default')).toBe(
      `/audio/${a2U02ExampleId}.mp3`,
    );

    const a2U02AltTurn =
      "Hello. I'd like a round-trip ticket to Boston, please.";
    const a2U02AltTurnId = computeSpeechAudioClipId(
      a2U02AltTurn,
      'en-US',
      'alt',
    );
    expect(resolveNeuralAudioUrl(a2U02AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${a2U02AltTurnId}.mp3`,
    );

    const b1U02Example =
      "The flight leaves at 7:15, and I'm meeting the team at 10:00.";
    const b1U02ExampleId = computeSpeechAudioClipId(
      b1U02Example,
      'en-US',
      'default',
    );
    expect(resolveNeuralAudioUrl(b1U02Example, 'en-US', 'default')).toBe(
      `/audio/${b1U02ExampleId}.mp3`,
    );

    const b1U02AltTurn =
      "Yes! My flight leaves at 7:15 on Tuesday, and I'm meeting the local coordinator at 11:00.";
    const b1U02AltTurnId = computeSpeechAudioClipId(
      b1U02AltTurn,
      'en-US',
      'alt',
    );
    expect(resolveNeuralAudioUrl(b1U02AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${b1U02AltTurnId}.mp3`,
    );

    for (const ukU02Term of ['surname', 'holiday', 'timetable']) {
      const ukU02Id = computeSpeechAudioClipId(ukU02Term, 'en-GB', 'default');
      expect(resolveNeuralAudioUrl(ukU02Term, 'en-GB', 'default')).toBe(
        `/audio/${ukU02Id}.mp3`,
      );
      expect(resolveNeuralAudioUrl(ukU02Term, 'en-GB', 'alt')).toBe(
        `/audio/${ukU02Id}.mp3`,
      );
    }

    // BasePath personalizado normaliza barra final
    expect(
      resolveNeuralAudioUrl(a1Example, 'en-US', 'default', '/cdn/audio/'),
    ).toBe(`/cdn/audio/${a1ExampleId}.mp3`);

    // Textos inexistentes o vacíos devuelven null
    expect(
      resolveNeuralAudioUrl(
        'This synthetic phrase is definitely not in the pilot curriculum.',
        'en-US',
        'default',
      ),
    ).toBeNull();
    expect(resolveNeuralAudioUrl('   \u00A0\t  ', 'en-US', 'default')).toBeNull();
  });
});
