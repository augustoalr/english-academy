/// <reference types="node" />
import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  NEURAL_AUDIO_BASE_PATH,
  NEURAL_AUDIO_CLIP_IDS,
  resolveConfiguredNeuralAudioBasePath,
  resolveNeuralAudioUrl,
} from './neuralAudioManifest';
import { computeSpeechAudioClipId } from './speechAudio';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(CURRENT_DIR, '..', '..');
const PUBLIC_AUDIO_DIR = resolve(REPO_ROOT, 'public', 'audio');

const CLIP_ID_PATTERN = /^[0-9a-f]{16}$/;
const R2_AUDIO_BASE_URL =
  'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio';

describe('neuralAudioManifest and R2 CDN configuration (T-31, T-37, T-38, T-42)', () => {
  it('contains at least 1706 unique 16-char lowercase hex clip IDs', () => {
    expect(NEURAL_AUDIO_BASE_PATH).toBe('/audio');
    expect(NEURAL_AUDIO_CLIP_IDS.size).toBeGreaterThanOrEqual(1706);

    for (const clipId of NEURAL_AUDIO_CLIP_IDS) {
      expect(clipId).toMatch(CLIP_ID_PATTERN);
    }
  });

  it('guards against committing or leaving MP3 binaries in public/audio/ inside the repository', () => {
    if (!existsSync(PUBLIC_AUDIO_DIR)) {
      expect(existsSync(PUBLIC_AUDIO_DIR)).toBe(false);
      return;
    }

    const mp3Files = readdirSync(PUBLIC_AUDIO_DIR).filter((name) =>
      name.toLowerCase().endsWith('.mp3'),
    );
    expect(mp3Files).toEqual([]);
  });

  it('validates and normalizes configured VITE_AUDIO_BASE_URL values safely', () => {
    // URLs válidas de Cloudflare R2 (con y sin barra final, y raíz sin ruta)
    expect(resolveConfiguredNeuralAudioBasePath(R2_AUDIO_BASE_URL)).toBe(
      R2_AUDIO_BASE_URL,
    );
    expect(resolveConfiguredNeuralAudioBasePath(`${R2_AUDIO_BASE_URL}/`)).toBe(
      R2_AUDIO_BASE_URL,
    );
    expect(
      resolveConfiguredNeuralAudioBasePath(
        '  https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio///  ',
      ),
    ).toBe(R2_AUDIO_BASE_URL);
    expect(
      resolveConfiguredNeuralAudioBasePath(
        'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev',
      ),
    ).toBe('https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev');

    // Rutas relativas seguras
    expect(resolveConfiguredNeuralAudioBasePath('/audio')).toBe('/audio');
    expect(resolveConfiguredNeuralAudioBasePath('/cdn/audio/')).toBe(
      '/cdn/audio',
    );
    expect(resolveConfiguredNeuralAudioBasePath('/')).toBe('/');

    // Orígenes locales HTTP permitidos para desarrollo/pruebas
    expect(
      resolveConfiguredNeuralAudioBasePath('http://localhost:8787/audio'),
    ).toBe('http://localhost:8787/audio');
    expect(
      resolveConfiguredNeuralAudioBasePath('http://localhost:8787/audio/'),
    ).toBe('http://localhost:8787/audio');
    expect(
      resolveConfiguredNeuralAudioBasePath('http://127.0.0.1:4173/audio'),
    ).toBe('http://127.0.0.1:4173/audio');

    // Valores vacíos, inválidos o inseguros degradan a '/audio'
    const unsafeInputs = [
      '',
      '   ',
      'javascript:alert(1)',
      'data:audio/mpeg;base64,AAAA',
      'http://evil.com/audio',
      'http://localhost.evil.com/audio',
      '//evil.com/audio',
      '///evil.com/audio',
      'https://user:pass@pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio',
      'https://user@pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio',
      'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio?token=123',
      'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio?',
      'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio#frag',
      'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio#',
      '/audio with space',
      '/audio\nline',
      '/audio\\backslash',
      'audio/missing-leading-slash',
      'not a valid url',
    ];

    for (const invalidValue of unsafeInputs) {
      expect(
        resolveConfiguredNeuralAudioBasePath(invalidValue),
        `Expected fallback for ${JSON.stringify(invalidValue)}`,
      ).toBe(NEURAL_AUDIO_BASE_PATH);
    }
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

    // Frases públicas, turnos alternos ('alt') y variantes en-GB de U03 (T-42)
    const a1U03Example = 'I have an older sister and a younger brother.';
    const a1U03ExampleId = computeSpeechAudioClipId(
      a1U03Example,
      'en-US',
      'default',
    );
    expect(resolveNeuralAudioUrl(a1U03Example, 'en-US', 'default')).toBe(
      `/audio/${a1U03ExampleId}.mp3`,
    );

    const a1U03AltTurn =
      'Not really. I have one older sister, Sofia. What about you? Do you have any brothers or sisters?';
    const a1U03AltTurnId = computeSpeechAudioClipId(
      a1U03AltTurn,
      'en-US',
      'alt',
    );
    expect(resolveNeuralAudioUrl(a1U03AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${a1U03AltTurnId}.mp3`,
    );

    const a2U03Example = "What's wrong? You look really tired today.";
    const a2U03ExampleId = computeSpeechAudioClipId(
      a2U03Example,
      'en-US',
      'default',
    );
    expect(resolveNeuralAudioUrl(a2U03Example, 'en-US', 'default')).toBe(
      `/audio/${a2U03ExampleId}.mp3`,
    );

    const a2U03AltTurn =
      "I don't feel well today. I have a headache and a dry cough.";
    const a2U03AltTurnId = computeSpeechAudioClipId(
      a2U03AltTurn,
      'en-US',
      'alt',
    );
    expect(resolveNeuralAudioUrl(a2U03AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${a2U03AltTurnId}.mp3`,
    );

    const b1U03Example =
      'I have worked in customer operations for five years.';
    const b1U03ExampleId = computeSpeechAudioClipId(
      b1U03Example,
      'en-US',
      'default',
    );
    expect(resolveNeuralAudioUrl(b1U03Example, 'en-US', 'default')).toBe(
      `/audio/${b1U03ExampleId}.mp3`,
    );

    const b1U03AltTurn =
      "Thank you! I've been working in freelance operations for three years, and I'm excited to join a permanent team where I can grow.";
    const b1U03AltTurnId = computeSpeechAudioClipId(
      b1U03AltTurn,
      'en-US',
      'alt',
    );
    expect(resolveNeuralAudioUrl(b1U03AltTurn, 'en-US', 'alt')).toBe(
      `/audio/${b1U03AltTurnId}.mp3`,
    );

    for (const ukU03Term of [
      'mum',
      'flatmate',
      'chemist',
      'plaster',
      'CV',
      'pay rise',
    ]) {
      const ukU03Id = computeSpeechAudioClipId(ukU03Term, 'en-GB', 'default');
      expect(resolveNeuralAudioUrl(ukU03Term, 'en-GB', 'default')).toBe(
        `/audio/${ukU03Id}.mp3`,
      );
      expect(resolveNeuralAudioUrl(ukU03Term, 'en-GB', 'alt')).toBe(
        `/audio/${ukU03Id}.mp3`,
      );
    }

    // BasePath personalizado normaliza barra final (relativo y URL R2)
    expect(
      resolveNeuralAudioUrl(a1Example, 'en-US', 'default', '/cdn/audio/'),
    ).toBe(`/cdn/audio/${a1ExampleId}.mp3`);
    expect(
      resolveNeuralAudioUrl(
        a1Example,
        'en-US',
        'default',
        `${R2_AUDIO_BASE_URL}/`,
      ),
    ).toBe(`${R2_AUDIO_BASE_URL}/${a1ExampleId}.mp3`);
    expect(resolveNeuralAudioUrl(a1Example, 'en-US', 'default', '/')).toBe(
      `/${a1ExampleId}.mp3`,
    );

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
