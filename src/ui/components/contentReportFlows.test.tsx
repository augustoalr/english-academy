import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../../domain/appStatus';
import type { ContentReportRecord } from '../../domain/contentReport';
import type { LoadedLessonData } from '../../domain/lessonPlayer';
import type { UnitAssessmentWorkspace } from '../../domain/unitAssessment';
import type { ContentReportService } from '../../services/contentReportService';
import type { ExerciseAttemptService } from '../../services/exerciseAttemptService';
import type { LessonPlayerService } from '../../services/lessonPlayerService';
import type { LessonProgressService } from '../../services/lessonProgressService';
import type { UnitAssessmentService } from '../../services/unitAssessmentService';
import { UnitAssessmentView } from '../assessment/UnitAssessmentView';
import { LessonPlayerView } from '../lesson/LessonPlayerView';
import { ContentReportPanel } from './ContentReportPanel';

afterEach(() => {
  cleanup();
});

const USER_ID = '11111111-1111-4111-8111-111111111111';
const REPORT_ID = '90000000-0000-4000-8000-000000000001';
const LESSON_VERSION_ID = '10000000-0000-4000-8000-000000000101';
const ASSESSMENT_VERSION_ID = '30000000-0000-4000-8000-000000000101';

function buildReportRecord(
  overrides: Partial<ContentReportRecord> = {},
): ContentReportRecord {
  return {
    id: REPORT_ID,
    reporter_user_id: USER_ID,
    target_type: 'lesson',
    target_id: 'A1-U01-L01',
    unit_id: 'A1-U01',
    lesson_id: 'A1-U01-L01',
    assessment_id: null,
    category: 'typo',
    description_es: 'Errata encontrada en la primera sección de la lección.',
    status: 'open',
    resolution_note_es: null,
    resolved_by: null,
    resolved_at: null,
    created_at: '2026-12-28T10:00:00Z',
    updated_at: '2026-12-28T10:00:00Z',
    ...overrides,
  };
}

function createSampleLoadedLesson(): LoadedLessonData {
  return {
    lessonId: 'A1-U01-L01',
    unitId: 'A1-U01',
    unitTitleEs: 'Presentaciones y saludos',
    version: {
      id: LESSON_VERSION_ID,
      lesson_id: 'A1-U01-L01',
      version_number: 1,
      status: 'published',
      title_en: 'Greetings & Basic Introductions',
      title_es: 'Saludos y presentaciones básicas',
      summary_es: 'Aprende a saludar y presentarte.',
      estimated_minutes: 15,
      content_json: {
        prerequisites: [],
        learning_objectives: ['A1-U01-OUT-01'],
        success_criteria: ['Saludar con naturalidad.'],
        skill_tags: ['reading'],
        grammar_tags: ['greetings'],
        vocabulary_tags: ['hello'],
        function_tags: ['greeting'],
        pronunciation_tags: [],
        sections: [
          {
            section_id: 'S01',
            type: 'context',
            cycle_stage: 'understand',
            title_es: 'Introducción',
            body_es: 'Saludos básicos en inglés internacional.',
          },
        ],
      },
    },
    vocabularyById: {},
    exercisesById: {},
    priorAttemptsByExerciseId: {},
    lessonProgress: null,
  };
}

function createSampleAssessmentWorkspace(): UnitAssessmentWorkspace {
  return {
    assessment: {
      assessmentId: 'A1-U01-ASSESS',
      unitId: 'A1-U01',
      versionId: ASSESSMENT_VERSION_ID,
      versionNumber: 1,
      titleEn: 'Unit Assessment A1-U01',
      titleEs: 'Evaluación de Unidad A1-U01',
      passThresholdPercent: 80,
      estimatedMinutes: 10,
      blueprint: {
        outcomes_assessed: ['A1-U01-OUT-01'],
        skills_assessed: ['grammar_in_context'],
        objective_item_count: 1,
        total_objective_points: 1,
        pass_threshold_percent: 80,
        pass_threshold_note: 'Umbral sugerido del producto.',
        estimated_minutes: 10,
        time_limit_enforced: false,
        retry_policy: 'Ilimitado.',
        security_policy: 'Validación en servidor.',
        limitations_disclosure_es: 'Sin certificación oficial CEFR.',
        weighting: { multiple_choice: 1 },
      },
      readingStimulus: null,
      guidedProductiveTask: {
        task_id: 'A1-U01-ASSESS-PROD',
        scored_automatically: false,
        outcome_refs: ['A1-U01-OUT-01'],
        instruction_es: 'Escribe una presentación breve.',
        model_answer_en: "Hello! I'm Ana.",
        self_assessment_rubric_es: ['Incluye saludo.'],
      },
      items: [
        {
          id: '40000000-0000-4000-8000-000000000101',
          itemId: 'A1-U01-ASSESS-Q01',
          sortOrder: 1,
          exerciseType: 'multiple_choice',
          outcomeRef: 'A1-U01-OUT-01',
          points: 1,
          prompt: {
            exercise_id: 'A1-U01-ASSESS-Q01',
            type: 'multiple_choice',
            outcome_ref: 'A1-U01-OUT-01',
            instruction_es: 'Elige la opción correcta.',
            prompt: '_____, my name is Ana.',
            options: [
              { id: 'a', text: 'Hello' },
              { id: 'b', text: 'Night' },
            ],
            points: 1,
            difficulty: 'easy',
            skill_tags: ['reading'],
            grammar_tags: ['greetings'],
            vocabulary_tags: ['hello'],
          },
        },
      ],
    },
    isUnlocked: true,
    publishedLessonsCount: 5,
    completedLessonsCount: 5,
    latestAttempt: null,
    bestAttempt: null,
    attemptsHistory: [],
  };
}

describe('Flujos UI de reportes de contenido (T-21)', () => {
  it('ContentReportPanel no hace fetch al montar, valida longitud con NBSP, maneja errores y muestra confirmación', async () => {
    const submitContentReport = vi
      .fn<ContentReportService['submitContentReport']>()
      .mockResolvedValueOnce(createErrorResult('TOO_MANY_OPEN_REPORTS', false))
      .mockResolvedValueOnce(createSuccessResult(buildReportRecord()));

    const service: ContentReportService = {
      submitContentReport,
      listReportsForAdmin: vi.fn(),
      resolveContentReport: vi.fn(),
    };

    render(
      <ContentReportPanel
        targetType="lesson"
        targetId="A1-U01-L01"
        contentReportService={service}
      />,
    );

    expect(submitContentReport).not.toHaveBeenCalled();

    const trigger = screen.getByRole('button', { name: 'Reportar un error' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    // Solo NBSP -> alerta accesible sin disparar RPC
    const textarea = screen.getByLabelText('Describe el error encontrado');
    fireEvent.change(textarea, { target: { value: '\u00A0'.repeat(15) } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar reporte' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /al menos 10 caracteres útiles/i,
    );
    expect(submitContentReport).not.toHaveBeenCalled();

    // Error del servidor (TOO_MANY_OPEN_REPORTS)
    fireEvent.change(textarea, {
      target: {
        value: 'Errata encontrada en la primera sección de la lección.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar reporte' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /límite temporal de 20 reportes/i,
    );

    // Envío exitoso -> confirmación role="status" y botón Cerrar
    fireEvent.click(screen.getByRole('button', { name: 'Enviar reporte' }));
    expect(await screen.findByRole('status')).toHaveTextContent(
      /Gracias por tu aviso/i,
    );

    const closeButtons = screen.getAllByRole('button', { name: 'Cerrar' });
    fireEvent.click(closeButtons[0]!);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('LessonPlayerView integra ContentReportPanel pasando targetType="lesson" y targetId=lessonId fuera de otros formularios', async () => {
    const submitContentReport = vi
      .fn<ContentReportService['submitContentReport']>()
      .mockResolvedValue(createSuccessResult(buildReportRecord()));

    const lessonPlayerService: LessonPlayerService = {
      getPublishedLesson: vi.fn(async () =>
        createSuccessResult(createSampleLoadedLesson()),
      ),
    };
    const exerciseAttemptService: ExerciseAttemptService = {
      submitAttempt: vi.fn(),
    };
    const lessonProgressService: LessonProgressService = {
      completeLesson: vi.fn(),
    };
    const contentReportService: ContentReportService = {
      submitContentReport,
      listReportsForAdmin: vi.fn(),
      resolveContentReport: vi.fn(),
    };

    render(
      <LessonPlayerView
        lessonId="A1-U01-L01"
        userId={USER_ID}
        lessonPlayerService={lessonPlayerService}
        exerciseAttemptService={exerciseAttemptService}
        lessonProgressService={lessonProgressService}
        contentReportService={contentReportService}
        onNavigate={vi.fn()}
      />,
    );

    const reportBtn = await screen.findByRole('button', {
      name: 'Reportar un error',
    });
    fireEvent.click(reportBtn);

    fireEvent.change(screen.getByLabelText('Categoría del problema'), {
      target: { value: 'translation' },
    });
    fireEvent.change(screen.getByLabelText('Describe el error encontrado'), {
      target: { value: 'La traducción de la sección inicial puede mejorar.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar reporte' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /Gracias por tu aviso/i,
    );
    expect(submitContentReport).toHaveBeenCalledWith({
      targetType: 'lesson',
      targetId: 'A1-U01-L01',
      category: 'translation',
      descriptionEs: 'La traducción de la sección inicial puede mejorar.',
    });
  });

  it('UnitAssessmentView renderiza ContentReportPanel fuera del <form> de preguntas y envía assessmentId exacto (no unitId)', async () => {
    const submitContentReport = vi
      .fn<ContentReportService['submitContentReport']>()
      .mockResolvedValue(
        createSuccessResult(
          buildReportRecord({
            target_type: 'assessment',
            target_id: 'A1-U01-ASSESS',
            lesson_id: null,
            assessment_id: 'A1-U01-ASSESS',
            category: 'answer_key',
          }),
        ),
      );

    const unitAssessmentService: UnitAssessmentService = {
      getUnitAssessmentForUnit: vi.fn(async () =>
        createSuccessResult(createSampleAssessmentWorkspace()),
      ),
      submitUnitAssessment: vi.fn(),
    };
    const contentReportService: ContentReportService = {
      submitContentReport,
      listReportsForAdmin: vi.fn(),
      resolveContentReport: vi.fn(),
    };

    render(
      <UnitAssessmentView
        unitId="A1-U01"
        userId={USER_ID}
        unitAssessmentService={unitAssessmentService}
        contentReportService={contentReportService}
        onNavigate={vi.fn()}
      />,
    );

    const reportBtn = await screen.findByRole('button', {
      name: 'Reportar un error',
    });
    // Verificar que el botón del panel NO está anidado dentro del <form> de evaluación
    expect(reportBtn.closest('form')).toBeNull();

    fireEvent.click(reportBtn);

    const submitReportButton = screen.getByRole('button', {
      name: 'Enviar reporte',
    });
    const reportForm = submitReportButton.closest('form');
    expect(reportForm).not.toBeNull();
    // Verificar que el <form> del reporte no tiene otro <form> ancestro
    expect(reportForm?.parentElement?.closest('form')).toBeNull();

    fireEvent.change(screen.getByLabelText('Categoría del problema'), {
      target: { value: 'answer_key' },
    });
    fireEvent.change(screen.getByLabelText('Describe el error encontrado'), {
      target: {
        value: 'La pregunta Q01 podría aceptar una respuesta alternativa.',
      },
    });
    fireEvent.click(submitReportButton);

    expect(await screen.findByRole('status')).toHaveTextContent(
      /Gracias por tu aviso/i,
    );
    expect(submitContentReport).toHaveBeenCalledWith({
      targetType: 'assessment',
      targetId: 'A1-U01-ASSESS',
      category: 'answer_key',
      descriptionEs:
        'La pregunta Q01 podría aceptar una respuesta alternativa.',
    });
  });
});
