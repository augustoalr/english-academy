export const PRIVATE_HOME_ROUTE = '/' as const;

export const PUBLIC_AUTH_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
] as const;

export type PublicAuthRoute = (typeof PUBLIC_AUTH_ROUTES)[number];
export type AppRoute = typeof PRIVATE_HOME_ROUTE | PublicAuthRoute;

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

export function resolveAppRoute(pathname: string): AppRoute {
  const normalized = normalizePathname(pathname);
  if (isPublicAuthRoute(normalized)) {
    return normalized;
  }
  return PRIVATE_HOME_ROUTE;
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
