import { useCallback, useSyncExternalStore } from 'react';
import {
  resolveAppRoute,
  type AppRoute,
} from '../../domain/authRoutes';

export interface LocationSnapshot {
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
  readonly origin: string;
}

export interface NavigationAdapter {
  readonly getLocation: () => LocationSnapshot;
  readonly push: (to: string) => void;
  readonly replace: (to: string) => void;
  readonly subscribe: (listener: () => void) => () => void;
}

export interface RouterState {
  readonly location: LocationSnapshot;
  readonly route: AppRoute;
  readonly navigate: (to: string) => void;
  readonly replace: (to: string) => void;
}

function readWindowLocation(win: Window): LocationSnapshot {
  return {
    pathname: win.location.pathname,
    search: win.location.search,
    hash: win.location.hash,
    origin: win.location.origin,
  };
}

function isSameLocation(a: LocationSnapshot, b: LocationSnapshot): boolean {
  return (
    a.pathname === b.pathname &&
    a.search === b.search &&
    a.hash === b.hash &&
    a.origin === b.origin
  );
}

export function createBrowserNavigationAdapter(
  win: Window = window,
): NavigationAdapter {
  const listeners = new Set<() => void>();
  let cachedLocation: LocationSnapshot = readWindowLocation(win);

  const syncLocation = (): LocationSnapshot => {
    const next = readWindowLocation(win);
    if (!isSameLocation(cachedLocation, next)) {
      cachedLocation = next;
    }
    return cachedLocation;
  };

  const notify = () => {
    syncLocation();
    for (const listener of listeners) {
      listener();
    }
  };

  const getLocation = (): LocationSnapshot => syncLocation();

  const push = (to: string) => {
    win.history.pushState(null, '', to);
    notify();
  };

  const replace = (to: string) => {
    win.history.replaceState(null, '', to);
    notify();
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    const handlePopState = () => {
      syncLocation();
      listener();
    };
    win.addEventListener('popstate', handlePopState);
    return () => {
      listeners.delete(listener);
      win.removeEventListener('popstate', handlePopState);
    };
  };

  return {
    getLocation,
    push,
    replace,
    subscribe,
  };
}

export function createMemoryNavigationAdapter(
  initialPath = '/',
  origin = 'https://academy.local',
): NavigationAdapter {
  const listeners = new Set<() => void>();

  const parsePath = (raw: string): LocationSnapshot => {
    const parsed = new URL(raw, origin);
    return {
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
      origin,
    };
  };

  let currentLocation: LocationSnapshot = parsePath(initialPath);

  const notify = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    getLocation: () => currentLocation,
    push: (to: string) => {
      currentLocation = parsePath(to);
      notify();
    },
    replace: (to: string) => {
      currentLocation = parsePath(to);
      notify();
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function useRouter(adapter: NavigationAdapter): RouterState {
  const location = useSyncExternalStore(adapter.subscribe, adapter.getLocation);

  const navigate = useCallback(
    (to: string) => {
      adapter.push(to);
    },
    [adapter],
  );

  const replace = useCallback(
    (to: string) => {
      adapter.replace(to);
    },
    [adapter],
  );

  return {
    location,
    route: resolveAppRoute(location.pathname),
    navigate,
    replace,
  };
}
