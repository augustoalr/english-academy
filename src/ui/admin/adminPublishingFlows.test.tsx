import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import type { AdminPublishingWorkspace } from '../../domain/adminPublishing';
import { createErrorResult, createSuccessResult, type BackendReadinessSnapshot } from '../../domain/appStatus';
import type { DashboardSnapshot } from '../../domain/catalog';
import type { ContentReportRecord } from '../../domain/contentReport';
import type { AdminPublishingService } from '../../services/adminPublishingService';
import type { AuthService } from '../../services/authService';
import type { CatalogService } from '../../services/catalogService';
import type { ContentReportService } from '../../services/contentReportService';
import { createMemoryNavigationAdapter } from '../router/historyRouter';

const CONFIGURED_READINESS: BackendReadinessSnapshot = {
  status: 'configured',
  isConfigured: true,
  missingVariables: [],
  hasInvalidUrl: false,
};

const USER_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';
const LESSON_V1_ID = '10000000-0000-4000-8000-000000000101';
const LESSON_V2_ID = '10000000-0000-4000-8000-000000000102';
const AUDIT_CREATE_ID = '55555555-5555-4555-8555-555555555551';
const AUDIT_PUBLISH_ID = '55555555-5555-4555-8555-555555555552';

const SAMPLE_DASHBOARD: DashboardSnapshot = {
  currentLevel: {
    id: 'A1',
    sortOrder: 1,
    titleEn: 'A1 — Beginner',
    titleEs: 'A1 — Principiante',
  },
  currentUnit: {
    id: 'A1-U01',
    levelId: 'A1',
    sortOrder: 1,
    titleEn: 'Introductions',
    titleEs: 'Presentaciones y saludos',
    summaryEs: 'Saludos básicos y presentaciones.',
    publishedLessonsCount: 1,
    completedLessonsCount: 0,
  },
  recommendedLesson: {
    id: 'A1-U01-L01',
    unitId: 'A1-U01',
    sortOrder: 1,
    versionId: LESSON_V1_ID,
    versionNumber: 1,
    titleEn: 'Greetings & Basic Introductions',
    titleEs: 'Saludos y presentaciones básicas',
    summaryEs: 'Aprende a saludar y presentarte.',
    estimatedMinutes: 15,
    status: 'not_started',
    practicedExercisesCount: 0,
    prerequisiteLessonIds: [],
    isLocked: false,
  },
  completedLessonsCount: 0,
  publishedLessonsCount: 1,
  dueReviewCount: 0,
  units: [],
};

function createAuthenticatedAuthService(userId: string): AuthService {
  const user = { id: userId, email: 'user@example.com' };
  const profile = {
    id: userId,
    displayName: 'Augusto',
    isAdultConfirmed: true,
    preferredLocale: 'es' as const,
  };
  return {
    getReadiness: () => CONFIGURED_READINESS,
    getCurrentSession: vi.fn(async () =>
      createSuccessResult({ status: 'authenticated' as const, user, profile }),
    ),
    loadOwnProfile: vi.fn(async () => createSuccessResult(profile)),
    confirmAdultMajority: vi.fn(async () => createSuccessResult(profile)),
    subscribeAuthChanges: vi.fn(() => () => {}),
    signIn: vi.fn(async () => createSuccessResult({ user, profile })),
    signUp: vi.fn(async () =>
      createSuccessResult({ outcome: 'confirmation_required' as const }),
    ),
    signOut: vi.fn(async () => createSuccessResult(undefined)),
    requestPasswordReset: vi.fn(async () => createSuccessResult(undefined)),
    updatePassword: vi.fn(async () => createSuccessResult(undefined)),
  };
}

function createCatalogServiceMock(): CatalogService {
  return {
    getDashboardSnapshot: vi.fn(async () =>
      createSuccessResult(SAMPLE_DASHBOARD),
    ),
    getUnitDetail: vi.fn(),
    getLessonSummary: vi.fn(),
  };
}

function createContentReportServiceMock(
  initialReports: readonly ContentReportRecord[] = [],
): ContentReportService {
  return {
    submitContentReport: vi.fn(),
    listReportsForAdmin: vi.fn(async () => createSuccessResult(initialReports)),
    resolveContentReport: vi.fn(),
  };
}

const WORKSPACE_INITIAL: AdminPublishingWorkspace = {
  lessons: [
    {
      lesson: {
        id: 'A1-U01-L01',
        unit_id: 'A1-U01',
        sort_order: 1,
        current_published_version_id: LESSON_V1_ID,
        status: 'published',
      },
      versions: [
        {
          id: LESSON_V1_ID,
          lesson_id: 'A1-U01-L01',
          version_number: 1,
          status: 'published',
          title_en: 'Greetings & Basic Introductions',
          title_es: 'Saludos y presentaciones básicas',
          summary_es: 'Aprende a saludar y presentarte.',
          estimated_minutes: 15,
          published_at: '2026-12-15T10:00:00Z',
          published_by: null,
          retired_at: null,
          created_at: '2026-12-15T10:00:00Z',
        },
      ],
    },
  ],
  auditLogs: [],
};

const WORKSPACE_WITH_DRAFT: AdminPublishingWorkspace = {
  lessons: [
    {
      lesson: WORKSPACE_INITIAL.lessons[0]!.lesson,
      versions: [
        {
          id: LESSON_V2_ID,
          lesson_id: 'A1-U01-L01',
          version_number: 2,
          status: 'draft',
          title_en: 'Greetings & Basic Introductions',
          title_es: 'Saludos y presentaciones (v2)',
          summary_es: 'Aprende a saludar y presentarte.',
          estimated_minutes: 15,
          published_at: null,
          published_by: null,
          retired_at: null,
          created_at: '2026-12-22T11:00:00Z',
        },
        WORKSPACE_INITIAL.lessons[0]!.versions[0]!,
      ],
    },
  ],
  auditLogs: [
    {
      id: AUDIT_CREATE_ID,
      actor_user_id: ADMIN_ID,
      action: 'create_lesson_draft',
      entity_type: 'lesson_version',
      entity_id: LESSON_V2_ID,
      lesson_id: 'A1-U01-L01',
      metadata: {
        version_number: 2,
        change_note_es: 'Ajuste editorial v2',
      },
      created_at: '2026-12-22T11:00:00Z',
    },
  ],
};

const WORKSPACE_AFTER_PUBLISH: AdminPublishingWorkspace = {
  lessons: [
    {
      lesson: {
        ...WORKSPACE_INITIAL.lessons[0]!.lesson,
        current_published_version_id: LESSON_V2_ID,
      },
      versions: [
        {
          ...WORKSPACE_WITH_DRAFT.lessons[0]!.versions[0]!,
          status: 'published',
          published_at: '2026-12-22T11:05:00Z',
          published_by: ADMIN_ID,
        },
        {
          ...WORKSPACE_INITIAL.lessons[0]!.versions[0]!,
          status: 'retired',
          retired_at: '2026-12-22T11:05:00Z',
        },
      ],
    },
  ],
  auditLogs: [
    {
      id: AUDIT_PUBLISH_ID,
      actor_user_id: ADMIN_ID,
      action: 'publish_lesson_version',
      entity_type: 'lesson_version',
      entity_id: LESSON_V2_ID,
      lesson_id: 'A1-U01-L01',
      metadata: {
        published_version_number: 2,
        retired_version_number: 1,
        reason_es: 'Aprobación académica piloto A1',
      },
      created_at: '2026-12-22T11:05:00Z',
    },
    WORKSPACE_WITH_DRAFT.auditLogs[0]!,
  ],
};

describe('Flujos UI de publicación administrativa (/admin, T-10)', () => {
  it('bloquea visualmente a rol learner en /admin sin exponer datos ni enlace Admin en cabecera', async () => {
    const navigation = createMemoryNavigationAdapter('/admin');
    const adminPublishingService: AdminPublishingService = {
      checkIsAdmin: vi.fn(async () => createSuccessResult(false)),
      getAdminWorkspace: vi.fn(async () =>
        createErrorResult('FORBIDDEN', false),
      ),
      createDraftFromPublished: vi.fn(),
      publishLessonVersion: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService(USER_ID)}
        catalogService={createCatalogServiceMock()}
        adminPublishingService={adminPublishingService}
        contentReportService={createContentReportServiceMock()}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Acceso restringido' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Admin' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Crear nueva versión borrador'),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Volver al panel' }));
    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/');
    });
  });

  it('muestra ErrorState con Reintentar (nunca falso Acceso restringido) si falla checkIsAdmin/getAdminWorkspace por red', async () => {
    const navigation = createMemoryNavigationAdapter('/admin');
    const getAdminWorkspace = vi
      .fn<AdminPublishingService['getAdminWorkspace']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(createSuccessResult(WORKSPACE_INITIAL));

    const adminPublishingService: AdminPublishingService = {
      checkIsAdmin: vi.fn(async () => createErrorResult('NETWORK_ERROR', true)),
      getAdminWorkspace,
      createDraftFromPublished: vi.fn(),
      publishLessonVersion: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService(ADMIN_ID)}
        catalogService={createCatalogServiceMock()}
        adminPublishingService={adminPublishingService}
        contentReportService={createContentReportServiceMock()}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('No pudimos cargar el panel de publicación'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Acceso restringido' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Admin' }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(
      await screen.findByRole('heading', { name: 'Publicación de versiones' }),
    ).toBeInTheDocument();
  });

  it('ejecuta flujo completo como admin: navegar a /admin, crear borrador v2, confirmar y publicar, y ver auditoría', async () => {
    const navigation = createMemoryNavigationAdapter('/');
    const getAdminWorkspace = vi
      .fn<AdminPublishingService['getAdminWorkspace']>()
      .mockResolvedValueOnce(createSuccessResult(WORKSPACE_INITIAL))
      .mockResolvedValueOnce(createSuccessResult(WORKSPACE_WITH_DRAFT))
      .mockResolvedValueOnce(createSuccessResult(WORKSPACE_AFTER_PUBLISH));

    const createDraftFromPublished = vi
      .fn<AdminPublishingService['createDraftFromPublished']>()
      .mockResolvedValue(
        createSuccessResult({
          lesson_id: 'A1-U01-L01',
          draft_version_id: LESSON_V2_ID,
          version_number: 2,
          source_version_id: LESSON_V1_ID,
          source_version_number: 1,
          title_es: 'Saludos y presentaciones (v2)',
          summary_es: 'Aprende a saludar y presentarte.',
          cloned_exercises_count: 6,
          audit_log_id: AUDIT_CREATE_ID,
          created_at: '2026-12-22T11:00:00Z',
        }),
      );

    const publishLessonVersion = vi
      .fn<AdminPublishingService['publishLessonVersion']>()
      .mockResolvedValue(
        createSuccessResult({
          lesson_id: 'A1-U01-L01',
          published_version_id: LESSON_V2_ID,
          published_version_number: 2,
          retired_version_id: LESSON_V1_ID,
          retired_version_number: 1,
          published_exercises_count: 6,
          published_at: '2026-12-22T11:05:00Z',
          published_by: ADMIN_ID,
          audit_log_id: AUDIT_PUBLISH_ID,
        }),
      );

    const adminPublishingService: AdminPublishingService = {
      checkIsAdmin: vi.fn(async () => createSuccessResult(true)),
      getAdminWorkspace,
      createDraftFromPublished,
      publishLessonVersion,
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService(ADMIN_ID)}
        catalogService={createCatalogServiceMock()}
        adminPublishingService={adminPublishingService}
        contentReportService={createContentReportServiceMock()}
        navigation={navigation}
      />,
    );

    const adminNavButton = await screen.findByRole('button', { name: 'Admin' });
    fireEvent.click(adminNavButton);

    await waitFor(() => {
      expect(navigation.getLocation().pathname).toBe('/admin');
    });
    expect(
      await screen.findByRole('heading', { name: 'Publicación de versiones' }),
    ).toBeInTheDocument();

    // Crear borrador v2
    fireEvent.change(screen.getByLabelText('Título en español (opcional)'), {
      target: { value: 'Saludos y presentaciones (v2)' },
    });
    fireEvent.change(screen.getByLabelText('Nota de cambio (opcional)'), {
      target: { value: 'Ajuste editorial v2' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Crear nueva versión borrador' }),
    );

    expect(
      await screen.findByText(/Borrador creado correctamente: A1-U01-L01 v2/i),
    ).toBeInTheDocument();
    expect(createDraftFromPublished).toHaveBeenCalledWith({
      lessonId: 'A1-U01-L01',
      titleEs: 'Saludos y presentaciones (v2)',
      summaryEs: undefined,
      changeNoteEs: 'Ajuste editorial v2',
    });

    // El botón de crear borrador queda deshabilitado mientras exista un borrador abierto
    expect(
      screen.getByRole('button', { name: 'Crear nueva versión borrador' }),
    ).toBeDisabled();

    // Ingresar motivo, abrir confirmación explícita y confirmar publicación inmutable
    fireEvent.change(
      screen.getByLabelText('Motivo de publicación (opcional)'),
      {
        target: { value: 'Aprobación académica piloto A1' },
      },
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Publicar versión inmutable' }),
    );
    expect(
      screen.getByText('Confirmar publicación inmutable'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmar publicación' }),
    );

    expect(
      await screen.findByText(
        /Versión publicada de forma inmutable: A1-U01-L01 v2/i,
      ),
    ).toBeInTheDocument();
    expect(publishLessonVersion).toHaveBeenCalledWith({
      lessonVersionId: LESSON_V2_ID,
      reasonEs: 'Aprobación académica piloto A1',
    });

    // Verificar versión publicada, versión anterior retirada y registro en auditoría
    expect(screen.getByText('Retirada')).toBeInTheDocument();
    expect(
      screen.getByText('Aprobación académica piloto A1'),
    ).toBeInTheDocument();
    expect(screen.getByText('Ajuste editorial v2')).toBeInTheDocument();
  });

  it('permite triaje y resolución de reportes de contenido en /admin con filtro de estado y reintento ante error', async () => {
    const navigation = createMemoryNavigationAdapter('/admin');
    const reportOpen: ContentReportRecord = {
      id: '90000000-0000-4000-8000-000000000010',
      reporter_user_id: USER_ID,
      target_type: 'lesson',
      target_id: 'A1-U01-L01',
      unit_id: 'A1-U01',
      lesson_id: 'A1-U01-L01',
      assessment_id: null,
      category: 'typo',
      description_es: 'Errata en el saludo inicial de la sección 2.',
      status: 'open',
      resolution_note_es: null,
      resolved_by: null,
      resolved_at: null,
      created_at: '2026-12-28T09:00:00Z',
      updated_at: '2026-12-28T09:00:00Z',
    };
    const reportResolved: ContentReportRecord = {
      ...reportOpen,
      status: 'resolved',
      resolution_note_es: 'Corregido en borrador v2.',
      resolved_by: ADMIN_ID,
      resolved_at: '2026-12-28T10:30:00Z',
      updated_at: '2026-12-28T10:30:00Z',
    };

    const listReportsForAdmin = vi
      .fn<ContentReportService['listReportsForAdmin']>()
      .mockResolvedValueOnce(createErrorResult('NETWORK_ERROR', true))
      .mockResolvedValueOnce(createSuccessResult([reportOpen]));

    const resolveContentReport = vi
      .fn<ContentReportService['resolveContentReport']>()
      .mockResolvedValueOnce(createSuccessResult(reportResolved));

    const contentReportService: ContentReportService = {
      submitContentReport: vi.fn(),
      listReportsForAdmin,
      resolveContentReport,
    };

    const adminPublishingService: AdminPublishingService = {
      checkIsAdmin: vi.fn(async () => createSuccessResult(true)),
      getAdminWorkspace: vi.fn(async () =>
        createSuccessResult(WORKSPACE_INITIAL),
      ),
      createDraftFromPublished: vi.fn(),
      publishLessonVersion: vi.fn(),
    };

    render(
      <App
        readiness={CONFIGURED_READINESS}
        authService={createAuthenticatedAuthService(ADMIN_ID)}
        catalogService={createCatalogServiceMock()}
        adminPublishingService={adminPublishingService}
        contentReportService={contentReportService}
        navigation={navigation}
      />,
    );

    expect(
      await screen.findByText('No pudimos cargar los reportes de contenido'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByText('Errata en el saludo inicial de la sección 2.'),
    ).toBeInTheDocument();
    expect(listReportsForAdmin).toHaveBeenCalledTimes(2);

    // Filtrar por Resueltos (0) y volver a Abiertos (1)
    fireEvent.click(screen.getByRole('button', { name: /Resueltos/i }));
    expect(
      screen.getByText('Sin reportes en este estado'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Abiertos/i }));
    expect(
      screen.getByText('Errata en el saludo inicial de la sección 2.'),
    ).toBeInTheDocument();

    // Resolver reporte con nota opcional
    fireEvent.change(screen.getByLabelText('Nota de resolución (opcional)'), {
      target: { value: 'Corregido en borrador v2.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Resolver' }));

    expect(
      await screen.findByText(
        /Reporte actualizado a estado: Resuelto \(A1-U01-L01\)/i,
      ),
    ).toBeInTheDocument();
    expect(resolveContentReport).toHaveBeenCalledWith({
      reportId: reportOpen.id,
      status: 'resolved',
      resolutionNoteEs: 'Corregido en borrador v2.',
    });
  });
});
