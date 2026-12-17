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
import {
  exerciseAttemptService as defaultExerciseAttemptService,
  type ExerciseAttemptService,
} from './services/exerciseAttemptService';
import {
  lessonPlayerService as defaultLessonPlayerService,
  type LessonPlayerService,
} from './services/lessonPlayerService';
import { AppShell } from './ui/AppShell';
import {
  createBrowserNavigationAdapter,
  type NavigationAdapter,
} from './ui/router/historyRouter';

export interface AppProps {
  readonly readiness?: BackendReadinessSnapshot;
  readonly authService?: AuthService;
  readonly catalogService?: CatalogService;
  readonly lessonPlayerService?: LessonPlayerService;
  readonly exerciseAttemptService?: ExerciseAttemptService;
  readonly navigation?: NavigationAdapter;
}

export function App({
  readiness,
  authService = defaultAuthService,
  catalogService = defaultCatalogService,
  lessonPlayerService = defaultLessonPlayerService,
  exerciseAttemptService = defaultExerciseAttemptService,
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
      lessonPlayerService={lessonPlayerService}
      exerciseAttemptService={exerciseAttemptService}
      navigation={resolvedNavigation}
    />
  );
}

export default App;
