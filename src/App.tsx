import { useMemo } from 'react';
import type { BackendReadinessSnapshot } from './domain/appStatus';
import {
  authService as defaultAuthService,
  type AuthService,
} from './services/authService';
import { AppShell } from './ui/AppShell';
import {
  createBrowserNavigationAdapter,
  type NavigationAdapter,
} from './ui/router/historyRouter';

export interface AppProps {
  readonly readiness?: BackendReadinessSnapshot;
  readonly authService?: AuthService;
  readonly navigation?: NavigationAdapter;
}

export function App({
  readiness,
  authService = defaultAuthService,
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
      navigation={resolvedNavigation}
    />
  );
}

export default App;
