import { useMemo } from 'react';
import type { BackendReadinessSnapshot } from './domain/appStatus';
import {
  adminPublishingService as defaultAdminPublishingService,
  type AdminPublishingService,
} from './services/adminPublishingService';
import {
  authService as defaultAuthService,
  type AuthService,
} from './services/authService';
import {
  catalogService as defaultCatalogService,
  type CatalogService,
} from './services/catalogService';
import {
  contentReportService as defaultContentReportService,
  type ContentReportService,
} from './services/contentReportService';
import {
  exerciseAttemptService as defaultExerciseAttemptService,
  type ExerciseAttemptService,
} from './services/exerciseAttemptService';
import {
  lessonPlayerService as defaultLessonPlayerService,
  type LessonPlayerService,
} from './services/lessonPlayerService';
import {
  lessonProgressService as defaultLessonProgressService,
  type LessonProgressService,
} from './services/lessonProgressService';
import {
  profileService as defaultProfileService,
  type ProfileService,
} from './services/profileService';
import {
  smartReviewService as defaultSmartReviewService,
  type SmartReviewService,
} from './services/smartReviewService';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from './services/speechAudioService';
import {
  unitAssessmentService as defaultUnitAssessmentService,
  type UnitAssessmentService,
} from './services/unitAssessmentService';
import {
  vocabularyService as defaultVocabularyService,
  type VocabularyService,
} from './services/vocabularyService';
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
  readonly lessonProgressService?: LessonProgressService;
  readonly smartReviewService?: SmartReviewService;
  readonly adminPublishingService?: AdminPublishingService;
  readonly unitAssessmentService?: UnitAssessmentService;
  readonly vocabularyService?: VocabularyService;
  readonly contentReportService?: ContentReportService;
  readonly profileService?: ProfileService;
  readonly speechAudioService?: SpeechAudioService;
  readonly navigation?: NavigationAdapter;
}

export function App({
  readiness,
  authService = defaultAuthService,
  catalogService = defaultCatalogService,
  lessonPlayerService = defaultLessonPlayerService,
  exerciseAttemptService = defaultExerciseAttemptService,
  lessonProgressService = defaultLessonProgressService,
  smartReviewService = defaultSmartReviewService,
  adminPublishingService = defaultAdminPublishingService,
  unitAssessmentService = defaultUnitAssessmentService,
  vocabularyService = defaultVocabularyService,
  contentReportService = defaultContentReportService,
  profileService = defaultProfileService,
  speechAudioService = defaultSpeechAudioService,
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
      lessonProgressService={lessonProgressService}
      smartReviewService={smartReviewService}
      adminPublishingService={adminPublishingService}
      unitAssessmentService={unitAssessmentService}
      vocabularyService={vocabularyService}
      contentReportService={contentReportService}
      profileService={profileService}
      speechAudioService={speechAudioService}
      navigation={resolvedNavigation}
    />
  );
}

export default App;
