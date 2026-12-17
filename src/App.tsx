import { useMemo } from 'react';
import type { BackendReadinessSnapshot } from './domain/appStatus';
import {
  authService as defaultAuthService,
  type AuthService,
} from './services/authService';
import {
  catalogService as defaultCatalogService,
  type CatalogService,
} from './services/catalogService';
import { AppShell } from './ui/AppShell';
import {
  createBrowserNavigationAdapter,
  type NavigationAdapter,
} from './ui/router/historyRouter';

export interface AppProps {
  readonly readiness?: BackendReadinessSnapshot;
  readonly authService?: AuthService;
  readonly catalogService?: CatalogService;
  readonly navigation?: NavigationAdapter;
}

export function App({
  readiness,
  authService = defaultAuthService,
  catalogService = defaultCatalogService,
  navigation,
}: AppProps) {
  const resolvedReadiness = readiness ?? authService.getReadiness();
  const resolvedNavigation = useMemo(
    () => navigation ?? createBrowserNavigationAdapter(),
    [navigation],
  );

  return (
    <AppShell
      readiness={resolvedReadiness}
      authService={authService}
      catalogService={catalogService}
      navigation={resolvedNavigation}
    />
  );
}

export default App;
