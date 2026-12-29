import { describe, expect, it } from 'vitest';
import {
  ADMIN_ROUTE,
  buildLessonPath,
  buildLoginPathWithReturn,
  buildUnitAssessmentPath,
  buildUnitPath,
  buildUnitPlacementAssessmentPath,
  extractReturnPathFromSearch,
  hasSensitiveAuthParams,
  isKnownAppRoute,
  isPlacementModeSearch,
  isPublicAuthRoute,
  isPublicLegalRoute,
  parseAppRoute,
  PRIVACY_ROUTE,
  PROFILE_ROUTE,
  PUBLIC_LEGAL_ROUTES,
  resolveAppRoute,
  REVIEW_ROUTE,
  sanitizeReturnPath,
  TERMS_ROUTE,
  VOCABULARY_ROUTE,
} from './authRoutes';

describe('authRoutes y prevención de open-redirect', () => {
  it('identifica rutas públicas de autenticación y resuelve desconocidas hacia /', () => {
    expect(isPublicAuthRoute('/login')).toBe(true);
    expect(isPublicAuthRoute('/register')).toBe(true);
    expect(isPublicAuthRoute('/forgot-password')).toBe(true);
    expect(isPublicAuthRoute('/reset-password')).toBe(true);
    expect(isPublicAuthRoute('/')).toBe(false);
    expect(isPublicAuthRoute('/desconocida')).toBe(false);

    expect(resolveAppRoute('/login')).toBe('/login');
    expect(resolveAppRoute('/reset-password/')).toBe('/reset-password');
    expect(resolveAppRoute('/')).toBe('/');
    expect(resolveAppRoute('/cualquier-otra')).toBe('/');
  });

  it('bloquea payloads de open-redirect y caracteres peligrosos en sanitizeReturnPath', () => {
    const unsafeCandidates = [
      null,
      undefined,
      '',
      '   ',
      '/\\evil.com',
      '\\evil.com',
      '//evil.com',
      '///evil.com',
      'https://evil.com',
      'http://evil.com/path',
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      '/\n//evil.com',
      '/\r/evil.com',
      '/\t/evil.com',
      '/ruta\u0000oculta',
      'evil.com/dashboard',
    ];

    for (const candidate of unsafeCandidates) {
      expect(sanitizeReturnPath(candidate)).toBe('/');
    }
  });

  it('bloquea rutas públicas de autenticación como destino de returnTo para evitar bucles', () => {
    expect(sanitizeReturnPath('/login')).toBe('/');
    expect(sanitizeReturnPath('/login/')).toBe('/');
    expect(sanitizeReturnPath('/login?returnTo=/')).toBe('/');
    expect(sanitizeReturnPath('/register')).toBe('/');
    expect(sanitizeReturnPath('/forgot-password')).toBe('/');
    expect(sanitizeReturnPath('/reset-password')).toBe('/');
    expect(sanitizeReturnPath('/reset-password?code=secret')).toBe('/');
  });

  it('conserva rutas internas válidas y sanea query strings de returnTo', () => {
    expect(sanitizeReturnPath('/')).toBe('/');
    expect(sanitizeReturnPath('/units/a1-u01?tab=overview')).toBe(
      '/units/a1-u01?tab=overview',
    );

    expect(extractReturnPathFromSearch('?returnTo=%2Funits%2Fa1-u01')).toBe(
      '/units/a1-u01',
    );
    expect(extractReturnPathFromSearch('?returnTo=https%3A%2F%2Fevil.com')).toBe(
      '/',
    );
    expect(extractReturnPathFromSearch('?returnTo=%2Flogin')).toBe('/');

    expect(buildLoginPathWithReturn('/')).toBe('/login');
    expect(buildLoginPathWithReturn('/login')).toBe('/login');
    expect(buildLoginPathWithReturn('https://evil.com')).toBe('/login');
    expect(buildLoginPathWithReturn('/units/a1-u01')).toBe(
      '/login?returnTo=%2Funits%2Fa1-u01',
    );
  });

  it('detecta parámetros sensibles de autenticación en search o hash', () => {
    expect(hasSensitiveAuthParams('?code=pkce-123', '')).toBe(true);
    expect(hasSensitiveAuthParams('?token_hash=abc&type=recovery', '')).toBe(
      true,
    );
    expect(hasSensitiveAuthParams('', '#access_token=jwt&type=recovery')).toBe(
      true,
    );
    expect(hasSensitiveAuthParams('?tab=1', '#section')).toBe(false);
  });

  it('reconoce rutas privadas del catálogo (/units/:unitId y /lessons/:lessonId) y rechaza parámetros inválidos', () => {
    expect(parseAppRoute('/units/A1-U01')).toEqual({
      kind: 'unit',
      unitId: 'A1-U01',
    });
    expect(parseAppRoute('/lessons/A1-U01-L01')).toEqual({
      kind: 'lesson',
      lessonId: 'A1-U01-L01',
    });
    expect(isKnownAppRoute('/units/A1-U01')).toBe(true);
    expect(isKnownAppRoute('/lessons/A1-U01-L01')).toBe(true);
    expect(resolveAppRoute('/units/A1-U01')).toBe('/units/A1-U01');
    expect(resolveAppRoute('/lessons/A1-U01-L01')).toBe('/lessons/A1-U01-L01');
    expect(buildUnitPath('A1-U01')).toBe('/units/A1-U01');
    expect(buildLessonPath('A1-U01-L01')).toBe('/lessons/A1-U01-L01');

    expect(parseAppRoute('/units/A1-U01/extra')).toBeNull();
    expect(parseAppRoute('/units/A1-U01/assessment')).toEqual({
      kind: 'unit_assessment',
      unitId: 'A1-U01',
    });
    expect(parseAppRoute('/units/A1-U01/assessment/')).toEqual({
      kind: 'unit_assessment',
      unitId: 'A1-U01',
    });
    expect(isKnownAppRoute('/units/A1-U01/assessment')).toBe(true);
    expect(resolveAppRoute('/units/A1-U01/assessment')).toBe(
      '/units/A1-U01/assessment',
    );
    expect(buildUnitAssessmentPath('A1-U01')).toBe('/units/A1-U01/assessment');
    expect(parseAppRoute('/units/invalid$id/assessment')).toBeNull();
    expect(buildLoginPathWithReturn('/units/A1-U01/assessment')).toBe(
      '/login?returnTo=%2Funits%2FA1-U01%2Fassessment',
    );
    expect(parseAppRoute('/units/invalid$id')).toBeNull();
    expect(parseAppRoute('/lessons/invalid.id')).toBeNull();
    expect(isKnownAppRoute('/otra-ruta')).toBe(false);
    expect(buildLoginPathWithReturn('/units/A1-U01')).toBe(
      '/login?returnTo=%2Funits%2FA1-U01',
    );
  });

  it('reconoce la ruta privada /review y conserva returnTo=%2Freview', () => {
    expect(REVIEW_ROUTE).toBe('/review');
    expect(isPublicAuthRoute('/review')).toBe(false);
    expect(parseAppRoute('/review')).toEqual({ kind: 'review' });
    expect(parseAppRoute('/review/')).toEqual({ kind: 'review' });
    expect(isKnownAppRoute('/review')).toBe(true);
    expect(resolveAppRoute('/review')).toBe('/review');
    expect(sanitizeReturnPath('/review')).toBe('/review');
    expect(buildLoginPathWithReturn('/review')).toBe(
      '/login?returnTo=%2Freview',
    );
    expect(extractReturnPathFromSearch('?returnTo=%2Freview')).toBe('/review');
  });

  it('reconoce la ruta privada /vocabulary y conserva returnTo=%2Fvocabulary', () => {
    expect(VOCABULARY_ROUTE).toBe('/vocabulary');
    expect(isPublicAuthRoute('/vocabulary')).toBe(false);
    expect(isPublicLegalRoute('/vocabulary')).toBe(false);
    expect(parseAppRoute('/vocabulary')).toEqual({ kind: 'vocabulary' });
    expect(parseAppRoute('/vocabulary/')).toEqual({ kind: 'vocabulary' });
    expect(isKnownAppRoute('/vocabulary')).toBe(true);
    expect(resolveAppRoute('/vocabulary')).toBe('/vocabulary');
    expect(resolveAppRoute('/vocabulary/')).toBe('/vocabulary');
    expect(sanitizeReturnPath('/vocabulary')).toBe('/vocabulary');
    expect(buildLoginPathWithReturn('/vocabulary')).toBe(
      '/login?returnTo=%2Fvocabulary',
    );
    expect(extractReturnPathFromSearch('?returnTo=%2Fvocabulary')).toBe(
      '/vocabulary',
    );
  });

  it('reconoce la ruta privada /profile y conserva returnTo=%2Fprofile', () => {
    expect(PROFILE_ROUTE).toBe('/profile');
    expect(isPublicAuthRoute('/profile')).toBe(false);
    expect(isPublicLegalRoute('/profile')).toBe(false);
    expect(parseAppRoute('/profile')).toEqual({ kind: 'profile' });
    expect(parseAppRoute('/profile/')).toEqual({ kind: 'profile' });
    expect(isKnownAppRoute('/profile')).toBe(true);
    expect(resolveAppRoute('/profile')).toBe('/profile');
    expect(resolveAppRoute('/profile/')).toBe('/profile');
    expect(sanitizeReturnPath('/profile')).toBe('/profile');
    expect(buildLoginPathWithReturn('/profile')).toBe(
      '/login?returnTo=%2Fprofile',
    );
    expect(extractReturnPathFromSearch('?returnTo=%2Fprofile')).toBe(
      '/profile',
    );
  });

  it('reconoce la ruta privada /admin y conserva returnTo=%2Fadmin', () => {
    expect(ADMIN_ROUTE).toBe('/admin');
    expect(isPublicAuthRoute('/admin')).toBe(false);
    expect(parseAppRoute('/admin')).toEqual({ kind: 'admin' });
    expect(parseAppRoute('/admin/')).toEqual({ kind: 'admin' });
    expect(isKnownAppRoute('/admin')).toBe(true);
    expect(resolveAppRoute('/admin')).toBe('/admin');
    expect(sanitizeReturnPath('/admin')).toBe('/admin');
    expect(buildLoginPathWithReturn('/admin')).toBe(
      '/login?returnTo=%2Fadmin',
    );
    expect(extractReturnPathFromSearch('?returnTo=%2Fadmin')).toBe('/admin');
  });

  it('reconoce las rutas legales públicas (/privacy y /terms) sin confundirlas con public_auth', () => {
    expect(PRIVACY_ROUTE).toBe('/privacy');
    expect(TERMS_ROUTE).toBe('/terms');
    expect(PUBLIC_LEGAL_ROUTES).toEqual(['/privacy', '/terms']);

    expect(isPublicLegalRoute('/privacy')).toBe(true);
    expect(isPublicLegalRoute('/privacy/')).toBe(true);
    expect(isPublicLegalRoute('/terms')).toBe(true);
    expect(isPublicLegalRoute('/terms/')).toBe(true);
    expect(isPublicLegalRoute('/login')).toBe(false);
    expect(isPublicLegalRoute('/')).toBe(false);

    expect(isPublicAuthRoute('/privacy')).toBe(false);
    expect(isPublicAuthRoute('/terms')).toBe(false);

    expect(parseAppRoute('/privacy')).toEqual({
      kind: 'public_legal',
      route: '/privacy',
    });
    expect(parseAppRoute('/terms/')).toEqual({
      kind: 'public_legal',
      route: '/terms',
    });

    expect(isKnownAppRoute('/privacy')).toBe(true);
    expect(isKnownAppRoute('/terms')).toBe(true);
    expect(resolveAppRoute('/privacy')).toBe('/privacy');
    expect(resolveAppRoute('/terms/')).toBe('/terms');

    expect(sanitizeReturnPath('/privacy')).toBe('/privacy');
    expect(sanitizeReturnPath('/terms')).toBe('/terms');
  });

  it('construye y detecta rutas de examen de salto de nivel (?mode=placement) preservando returnTo (T-27)', () => {
    expect(buildUnitPlacementAssessmentPath('A1-U01')).toBe(
      '/units/A1-U01/assessment?mode=placement',
    );
    expect(isPlacementModeSearch('?mode=placement')).toBe(true);
    expect(isPlacementModeSearch('?foo=bar&mode=placement')).toBe(true);
    expect(isPlacementModeSearch('?mode=standard')).toBe(false);
    expect(isPlacementModeSearch('')).toBe(false);
    expect(
      sanitizeReturnPath('/units/A1-U01/assessment?mode=placement'),
    ).toBe('/units/A1-U01/assessment?mode=placement');
    expect(
      buildLoginPathWithReturn('/units/A1-U01/assessment?mode=placement'),
    ).toBe('/login?returnTo=%2Funits%2FA1-U01%2Fassessment%3Fmode%3Dplacement');
  });
});
