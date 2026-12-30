/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(CURRENT_DIR, '..', '..');

const PRIVACY_TERMS_PATH = resolve(
  REPO_ROOT,
  'docs',
  'PRIVACIDAD_Y_TERMINOS.md',
);
const CHANGELOG_PATH = resolve(REPO_ROOT, 'CHANGELOG.md');
const README_PATH = resolve(REPO_ROOT, 'README.md');

describe('Release documentation (T-12: Privacidad/Términos y CHANGELOG v0.1.0)', () => {
  it('documents the +18 pilot draft privacy policy and terms in docs/PRIVACIDAD_Y_TERMINOS.md', () => {
    expect(existsSync(PRIVACY_TERMS_PATH)).toBe(true);

    const content = readFileSync(PRIVACY_TERMS_PATH, 'utf8');

    // Aviso explícito de borrador pendiente de aprobación y revisión legal
    expect(content).toMatch(/BORRADOR DEL PILOTO/i);
    expect(content).toMatch(/Augusto/i);
    expect(content).toMatch(/revisión legal/i);

    // Alcance +18 sin fecha de nacimiento
    expect(content).toMatch(/\+18/);
    expect(content).toMatch(/menores de 18/i);
    expect(content).toMatch(/No solicitamos ni almacenamos fecha de nacimiento/i);

    // Datos mínimos recolectados y proveedores reales del piloto
    expect(content).toMatch(/Correo electrónico/i);
    expect(content).toMatch(/is_adult_confirmed/);
    expect(content).toMatch(/exercise_attempts/);
    expect(content).toMatch(/lesson_progress/);
    expect(content).toMatch(/assessment_attempts/);
    expect(content).toMatch(/user_review_schedule/);
    expect(content).toMatch(/content_reports/);
    expect(content).toMatch(/Cloudflare Pages/i);
    expect(content).toMatch(/Supabase/i);
    expect(content).toMatch(/RLS/i);

    // Sin cobros ni certificación CEFR oficial ni IA automática en Apply
    expect(content).toMatch(/sin cobros/i);
    expect(content).toMatch(/no constituye una certificación oficial CEFR/i);
    expect(content).toMatch(/sin calificación automática por inteligencia artificial/i);
  });

  it('documents Keep a Changelog + SemVer and Vertical Slice v0.1.0 in CHANGELOG.md', () => {
    expect(existsSync(CHANGELOG_PATH)).toBe(true);

    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('Keep a Changelog');
    expect(content).toContain('https://keepachangelog.com/es-ES/1.1.0/');
    expect(content).toContain('https://semver.org/lang/es/');
    expect(content).toContain('## [Unreleased]');
    expect(content).toContain('## [0.1.0] - 2026-12-23');
    expect(content).toContain('### Added');
    expect(content).toContain('### Security');
    expect(content).toContain('### Documentation');

    for (const taskId of [
      'T-01',
      'T-02',
      'T-03',
      'T-04',
      'T-05',
      'T-06',
      'T-07',
      'T-08',
      'T-09',
      'T-10',
      'T-11',
      'T-12',
    ]) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('A1-U01-L01');
    expect(content).toContain('submit_exercise_attempt');
    expect(content).toContain('complete_lesson');
    expect(content).toContain('submit_review_attempt');
    expect(content).toContain('publish_lesson_version');
  });

  it('documents Phase 2 release v0.2.0 (T-13..T-17 and A1-U01-ASSESS) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.2.0] - 2026-12-26');
    for (const taskId of ['T-13', 'T-14', 'T-15', 'T-16', 'T-17']) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('A1-U01-ASSESS');
    expect(content).toContain('submit_unit_assessment');
    expect(content).toContain('assessment_attempts');
    expect(content).toContain(
      '[0.2.0]: https://github.com/augustoalr/english-academy/compare/v0.1.0...v0.2.0',
    );
  });

  it('documents Phase 3 release v0.3.0 (T-18..T-20, A2-U01, B1-U01 and /vocabulary) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.3.0] - 2026-12-28');
    for (const taskId of ['T-18', 'T-19', 'T-20']) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('A2-U01');
    expect(content).toContain('B1-U01');
    expect(content).toContain('/vocabulary');
    expect(content).toContain('rubric_self_assessment');
    expect(content).toContain(
      '[0.3.0]: https://github.com/augustoalr/english-academy/compare/v0.2.0...v0.3.0',
    );
  });

  it('documents Phase 4 release v0.4.0 (T-21..T-23, content_reports, /profile and Smart Review level filters) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.4.0] - 2026-12-28');
    for (const taskId of ['T-21', 'T-22', 'T-23']) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('content_reports');
    expect(content).toContain('submit_content_report');
    expect(content).toContain('resolve_content_report');
    expect(content).toContain('/profile');
    expect(content).toContain(
      '[0.4.0]: https://github.com/augustoalr/english-academy/compare/v0.3.0...v0.4.0',
    );
  });

  it('documents Phase 5 release v0.5.0 (T-24..T-30, min accuracy 80%, level prerequisites/placement and accessible audio) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.5.0] - 2026-12-29');
    for (const taskId of [
      'T-24',
      'T-25',
      'T-26',
      'T-27',
      'T-28',
      'T-29',
      'T-30',
    ]) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('INSUFFICIENT_CORRECT_EXERCISES');
    expect(content).toContain('level_prerequisites');
    expect(content).toContain('submit_level_placement_assessment');
    expect(content).toContain('speechAudioService');
    expect(content).toContain('LessonAudioPlayer');
    expect(content).toContain('SpeakButton');
    expect(content).toContain(
      '[0.5.0]: https://github.com/augustoalr/english-academy/compare/v0.4.0...v0.5.0',
    );
  });

  it('documents Phase 6 release v0.6.0 (T-31..T-33, Kokoro-82M neural audio and 100% English coverage) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.6.0] - 2026-12-29');
    for (const taskId of ['T-31', 'T-32', 'T-33']) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('Kokoro-82M');
    expect(content).toContain('neuralAudioManifest');
    expect(content).toContain("media-src 'self'");
    expect(content).toContain(
      '[0.6.0]: https://github.com/augustoalr/english-academy/compare/v0.5.0...v0.6.0',
    );
  });

  it('documents Phase 7 release v0.7.0 (T-34..T-37, A1-U02/A2-U02/B1-U02, unit_prerequisites and full U02 neural audio) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.7.0] - 2026-12-30');
    for (const taskId of ['T-34', 'T-35', 'T-36', 'T-37']) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('A1-U02');
    expect(content).toContain('A2-U02');
    expect(content).toContain('B1-U02');
    expect(content).toContain('unit_prerequisites');
    expect(content).toContain('is_unit_unlocked');
    expect(content).toContain(
      '[0.7.0]: https://github.com/augustoalr/english-academy/compare/v0.6.0...v0.7.0',
    );
  });

  it('documents Phase 8 release v0.8.0 (T-38..T-42, Cloudflare R2, A1-U03/A2-U03/B1-U03 and U03 neural audio) in CHANGELOG.md', () => {
    const content = readFileSync(CHANGELOG_PATH, 'utf8');

    expect(content).toContain('## [0.8.0] - 2026-12-30');
    for (const taskId of ['T-38', 'T-39', 'T-40', 'T-41', 'T-42']) {
      expect(content).toContain(taskId);
    }

    expect(content).toContain('Cloudflare R2');
    expect(content).toContain('VITE_AUDIO_BASE_URL');
    expect(content).toContain('A1-U03');
    expect(content).toContain('A2-U03');
    expect(content).toContain('B1-U03');
    expect(content).toContain(
      '[0.8.0]: https://github.com/augustoalr/english-academy/compare/v0.7.0...v0.8.0',
    );
    expect(content).toContain(
      '[Unreleased]: https://github.com/augustoalr/english-academy/compare/v0.8.0...HEAD',
    );
  });

  it('links docs/PRIVACIDAD_Y_TERMINOS.md and CHANGELOG.md from README.md', () => {
    expect(existsSync(README_PATH)).toBe(true);

    const readme = readFileSync(README_PATH, 'utf8');
    expect(readme).toContain('docs/PRIVACIDAD_Y_TERMINOS.md');
    expect(readme).toContain('CHANGELOG.md');
  });
});
