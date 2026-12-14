import type { BackendReadinessSnapshot } from './domain/appStatus';
import { backendClient } from './services/supabaseClient';
import { AppShell } from './ui/AppShell';

export interface AppProps {
  readonly readiness?: BackendReadinessSnapshot;
}

export function App({ readiness }: AppProps) {
  const resolvedReadiness = readiness ?? backendClient.getReadiness();

  return <AppShell readiness={resolvedReadiness} />;
}

export default App;
