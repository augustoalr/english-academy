/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(CURRENT_DIR, '..', '..');

const REDIRECTS_PATH = resolve(REPO_ROOT, 'public', '_redirects');
const HEADERS_PATH = resolve(REPO_ROOT, 'public', '_headers');
const DEPLOY_DOC_PATH = resolve(REPO_ROOT, 'docs', 'DEPLOY.md');

function parseCloudflareHeaders(
  content: string,
): ReadonlyMap<string, ReadonlyMap<string, string>> {
  const sections = new Map<string, Map<string, string>>();
  let currentPath: string | null = null;

  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }

    const isIndented = rawLine.startsWith(' ') || rawLine.startsWith('\t');
    if (!isIndented) {
      currentPath = trimmed;
      if (!sections.has(currentPath)) {
        sections.set(currentPath, new Map<string, string>());
      }
      continue;
    }

    if (currentPath === null) {
      continue;
    }

    const separatorIndex = trimmed.indexOf(':');
    if (separatorIndex <= 0) {
      continue;
    }

    const headerName = trimmed.slice(0, separatorIndex).trim();
    const headerValue = trimmed.slice(separatorIndex + 1).trim();
    sections.get(currentPath)?.set(headerName, headerValue);
  }

  return sections;
}

function parseCspDirectives(cspValue: string): ReadonlyMap<string, readonly string[]> {
  const directives = new Map<string, readonly string[]>();

  for (const rawDirective of cspValue.split(';')) {
    const trimmed = rawDirective.trim();
    if (trimmed.length === 0) {
      continue;
    }

    const parts = trimmed.split(/\s+/);
    const name = parts[0];
    if (!name) {
      continue;
    }

    directives.set(name, parts.slice(1));
  }

  return directives;
}

describe('Cloudflare Pages deployment configuration', () => {
  it('defines SPA fallback rule in public/_redirects', () => {
    expect(existsSync(REDIRECTS_PATH)).toBe(true);

    const content = readFileSync(REDIRECTS_PATH, 'utf8');
    const nonCommentLines = content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith('#'));

    expect(nonCommentLines).toContain('/* /index.html 200');
  });

  it('defines required security and caching headers in public/_headers', () => {
    expect(existsSync(HEADERS_PATH)).toBe(true);

    const content = readFileSync(HEADERS_PATH, 'utf8');
    const sections = parseCloudflareHeaders(content);

    const globalHeaders = sections.get('/*');
    expect(globalHeaders).toBeDefined();
    expect(globalHeaders?.get('X-Content-Type-Options')).toBe('nosniff');
    expect(globalHeaders?.get('X-Frame-Options')).toBe('DENY');
    expect(globalHeaders?.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(globalHeaders?.get('Permissions-Policy')).toBe(
      'camera=(), microphone=(), geolocation=()',
    );
    expect(globalHeaders?.get('Strict-Transport-Security')).toBe(
      'max-age=31536000; includeSubDomains',
    );

    const cspHeader = globalHeaders?.get('Content-Security-Policy');
    expect(cspHeader).toBeDefined();
    const directives = parseCspDirectives(cspHeader ?? '');

    expect(directives.get('default-src')).toContain("'self'");

    const scriptSrc = directives.get('script-src') ?? [];
    expect(scriptSrc).toContain("'self'");
    expect(scriptSrc).not.toContain("'unsafe-eval'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");

    expect(directives.get('media-src')).toContain("'self'");
    expect(directives.get('media-src')).toEqual([
      "'self'",
      'https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev',
    ]);

    const connectSrc = directives.get('connect-src') ?? [];
    expect(connectSrc).toContain("'self'");
    expect(connectSrc).toContain('https://*.supabase.co');
    expect(connectSrc).toContain('wss://*.supabase.co');

    expect(directives.get('frame-ancestors')).toContain("'none'");
    expect(directives.get('base-uri')).toContain("'self'");
    expect(directives.get('form-action')).toContain("'self'");
    expect(directives.get('object-src')).toContain("'none'");

    const assetsHeaders = sections.get('/assets/*');
    expect(assetsHeaders?.get('Cache-Control')).toBe(
      'public, max-age=31536000, immutable',
    );

    const audioHeaders = sections.get('/audio/*');
    expect(audioHeaders?.get('Cache-Control')).toBe(
      'public, max-age=31536000, immutable',
    );

    const indexHeaders = sections.get('/index.html');
    expect(indexHeaders?.get('Cache-Control')).toBe('no-cache');
  });

  it('documents environments, Cloudflare Pages, Supabase Auth URLs, migrations, rollback and free-tier limits in docs/DEPLOY.md', () => {
    expect(existsSync(DEPLOY_DOC_PATH)).toBe(true);

    const content = readFileSync(DEPLOY_DOC_PATH, 'utf8');

    // Entornos
    expect(content).toMatch(/Arquitectura de entornos/i);
    expect(content).toMatch(/Preview/i);
    expect(content).toMatch(/Producción/i);

    // Cloudflare Pages build & env vars
    expect(content).toMatch(/Cloudflare Pages/i);
    expect(content).toContain('npm run build');
    expect(content).toContain('dist');
    expect(content).toContain('NODE_VERSION');
    expect(content).toContain('VITE_SUPABASE_URL');
    expect(content).toContain('VITE_SUPABASE_ANON_KEY');
    expect(content).toContain('VITE_AUDIO_BASE_URL');
    expect(content).toMatch(/Cloudflare R2/i);
    expect(content).toContain('SUPABASE_SERVICE_ROLE_KEY');

    // Supabase Auth URLs
    expect(content).toMatch(/Supabase Auth/i);
    expect(content).toContain('Site URL');
    expect(content).toContain('Redirect URLs');
    expect(content).toContain('pages.dev');
    expect(content).toContain('http://localhost:5173/**');

    // Migraciones en orden (T-02..T-10)
    expect(content).toContain('supabase/migrations/');
    expect(content).toContain('20261214000100_initial_profiles_roles_rls.sql');
    expect(content).toContain(
      '20261215000100_curriculum_versioning_and_seed_a1_u01_l01.sql',
    );
    expect(content).toContain(
      '20261215000200_exercise_attempts_and_submit_rpc.sql',
    );
    expect(content).toContain(
      '20261217000100_lesson_progress_and_complete_lesson.sql',
    );
    expect(content).toContain('20261222000100_smart_review_schedule_and_rpc.sql');
    expect(content).toContain(
      '20261222000200_admin_audit_logs_and_publish_rpc.sql',
    );

    // Rollback y límites gratuitos
    expect(content).toMatch(/rollback/i);
    expect(content).toMatch(/Rollback to this deployment/i);
    expect(content).toMatch(/pg_dump/i);
    expect(content).toMatch(/7 días/i);
    expect(content).toMatch(/500 MB/i);
  });
});
