export const PRIVATE_HOME_ROUTE = '/' as const;
export const REVIEW_ROUTE = '/review' as const;
export const VOCABULARY_ROUTE = '/vocabulary' as const;
export const PROFILE_ROUTE = '/profile' as const;
export const ADMIN_ROUTE = '/admin' as const;
export const PRIVACY_ROUTE = '/privacy' as const;
export const TERMS_ROUTE = '/terms' as const;

export const PUBLIC_AUTH_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
] as const;

export const PUBLIC_LEGAL_ROUTES = [PRIVACY_ROUTE, TERMS_ROUTE] as const;

export type PublicAuthRoute = (typeof PUBLIC_AUTH_ROUTES)[number];
export type PublicLegalRoute = (typeof PUBLIC_LEGAL_ROUTES)[number];
export type UnitCatalogRoute = `/units/${string}`;
export type UnitAssessmentRoute = `/units/${string}/assessment`;
export type LessonPlayerRoute = `/lessons/${string}`;
export type AppRoute =
  | typeof PRIVATE_HOME_ROUTE
  | typeof REVIEW_ROUTE
  | typeof VOCABULARY_ROUTE
  | typeof PROFILE_ROUTE
  | typeof ADMIN_ROUTE
  | PublicAuthRoute
  | PublicLegalRoute
  | UnitCatalogRoute
  | UnitAssessmentRoute
  | LessonPlayerRoute;

export type ParsedAppRoute =
  | { readonly kind: 'home' }
  | { readonly kind: 'review' }
  | { readonly kind: 'vocabulary' }
  | { readonly kind: 'profile' }
  | { readonly kind: 'admin' }
  | { readonly kind: 'public_auth'; readonly route: PublicAuthRoute }
  | { readonly kind: 'public_legal'; readonly route: PublicLegalRoute }
  | { readonly kind: 'unit'; readonly unitId: string }
  | { readonly kind: 'unit_assessment'; readonly unitId: string }
  | { readonly kind: 'lesson'; readonly lessonId: string };

const SAFE_ROUTE_PARAM_PATTERN = /^[A-Za-z0-9_-]+$/;

const SAFE_INTERNAL_ORIGIN = 'https://academy.local';
// eslint-disable-next-line no-control-regex
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;
const SENSITIVE_AUTH_PARAM_KEYS = new Set([
  'code',
  'token',
  'token_hash',
  'access_token',
  'refresh_token',
  'type',
  'error_code',
]);

function normalizePathname(pathname: string): string {
  if (pathname.length <= 1) {
    return pathname;
  }
  return pathname.replace(/\/+$/, '') || PRIVATE_HOME_ROUTE;
}

export function isPublicAuthRoute(pathname: string): pathname is PublicAuthRoute {
  const normalized = normalizePathname(pathname);
  return (PUBLIC_AUTH_ROUTES as readonly string[]).includes(normalized);
}

export function isPublicLegalRoute(
  pathname: string,
): pathname is PublicLegalRoute {
  const normalized = normalizePathname(pathname);
  return (PUBLIC_LEGAL_ROUTES as readonly string[]).includes(normalized);
}

export function isValidRouteParam(value: string): boolean {
  return SAFE_ROUTE_PARAM_PATTERN.test(value);
}

export function buildUnitPath(unitId: string): UnitCatalogRoute {
  return `/units/${unitId}`;
}

export function buildUnitAssessmentPath(unitId: string): UnitAssessmentRoute {
  return `/units/${unitId}/assessment`;
}

export function buildUnitPlacementAssessmentPath(unitId: string): string {
  return `/units/${unitId}/assessment?mode=placement`;
}

export function isPlacementModeSearch(search: string): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('mode') === 'placement';
  } catch {
    return false;
  }
}

export function buildLessonPath(lessonId: string): LessonPlayerRoute {
  return `/lessons/${lessonId}`;
}

export function parseAppRoute(pathname: string): ParsedAppRoute | null {
  const normalized = normalizePathname(pathname);
  if (normalized === PRIVATE_HOME_ROUTE) {
    return { kind: 'home' };
  }

  if (normalized === REVIEW_ROUTE) {
    return { kind: 'review' };
  }

  if (normalized === VOCABULARY_ROUTE) {
    return { kind: 'vocabulary' };
  }

  if (normalized === PROFILE_ROUTE) {
    return { kind: 'profile' };
  }

  if (normalized === ADMIN_ROUTE) {
    return { kind: 'admin' };
  }

  if (isPublicAuthRoute(normalized)) {
    return { kind: 'public_auth', route: normalized };
  }

  if (isPublicLegalRoute(normalized)) {
    return { kind: 'public_legal', route: normalized };
  }

  const segments = normalized.split('/').filter((segment) => segment.length > 0);
  const prefix = segments[0];
  const param = segments[1];
  const suffix = segments[2];
  if (segments.length === 2 && prefix && param) {
    if (prefix === 'units' && isValidRouteParam(param)) {
      return { kind: 'unit', unitId: param };
    }
    if (prefix === 'lessons' && isValidRouteParam(param)) {
      return { kind: 'lesson', lessonId: param };
    }
  }

  if (
    segments.length === 3 &&
    prefix === 'units' &&
    param &&
    isValidRouteParam(param) &&
    suffix === 'assessment'
  ) {
    return { kind: 'unit_assessment', unitId: param };
  }

  return null;
}

export function isKnownAppRoute(pathname: string): boolean {
  return parseAppRoute(pathname) !== null;
}

export function resolveAppRoute(pathname: string): AppRoute {
  const parsed = parseAppRoute(pathname);
  if (!parsed) {
    return PRIVATE_HOME_ROUTE;
  }

  switch (parsed.kind) {
    case 'home':
      return PRIVATE_HOME_ROUTE;
    case 'review':
      return REVIEW_ROUTE;
    case 'vocabulary':
      return VOCABULARY_ROUTE;
    case 'profile':
      return PROFILE_ROUTE;
    case 'admin':
      return ADMIN_ROUTE;
    case 'public_auth':
      return parsed.route;
    case 'public_legal':
      return parsed.route;
    case 'unit':
      return buildUnitPath(parsed.unitId);
    case 'unit_assessment':
      return buildUnitAssessmentPath(parsed.unitId);
    case 'lesson':
      return buildLessonPath(parsed.lessonId);
  }
}

export function sanitizeReturnPath(
  candidate: string | null | undefined,
): string {
  if (typeof candidate !== 'string' || candidate.length === 0) {
    return PRIVATE_HOME_ROUTE;
  }

  if (candidate.includes('\\') || CONTROL_CHAR_PATTERN.test(candidate)) {
    return PRIVATE_HOME_ROUTE;
  }

  if (!candidate.startsWith('/') || candidate.startsWith('//')) {
    return PRIVATE_HOME_ROUTE;
  }

  try {
    const parsed = new URL(candidate, SAFE_INTERNAL_ORIGIN);
    if (
      parsed.origin !== SAFE_INTERNAL_ORIGIN ||
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'academy.local'
    ) {
      return PRIVATE_HOME_ROUTE;
    }

    if (
      !parsed.pathname.startsWith('/') ||
      parsed.pathname.startsWith('//') ||
      parsed.pathname.includes('\\')
    ) {
      return PRIVATE_HOME_ROUTE;
    }

    if (isPublicAuthRoute(parsed.pathname)) {
      return PRIVATE_HOME_ROUTE;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return PRIVATE_HOME_ROUTE;
  }
}

export function extractReturnPathFromSearch(search: string): string {
  try {
    const params = new URLSearchParams(search);
    return sanitizeReturnPath(params.get('returnTo'));
  } catch {
    return PRIVATE_HOME_ROUTE;
  }
}

export function buildLoginPathWithReturn(returnPath: string): string {
  const safeReturnPath = sanitizeReturnPath(returnPath);
  if (safeReturnPath === PRIVATE_HOME_ROUTE) {
    return '/login';
  }
  return `/login?returnTo=${encodeURIComponent(safeReturnPath)}`;
}

export function hasSensitiveAuthParams(search: string, hash: string): boolean {
  const searchParams = new URLSearchParams(search);
  for (const key of searchParams.keys()) {
    if (SENSITIVE_AUTH_PARAM_KEYS.has(key)) {
      return true;
    }
  }

  const trimmedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  if (trimmedHash.length > 0) {
    const hashParams = new URLSearchParams(trimmedHash);
    for (const key of hashParams.keys()) {
      if (SENSITIVE_AUTH_PARAM_KEYS.has(key)) {
        return true;
      }
    }
  }

  return false;
}
