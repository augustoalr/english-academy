import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import {
  createErrorResult,
  createSuccessResult,
} from '../domain/appStatus';
import type { BackendClientWrapper } from './supabaseClient';
import { createUnitAssessmentService } from './unitAssessmentService';

const VERSION_ID = '30000000-0000-4000-8000-000000000101';
const ITEM_UUID = '40000000-0000-4000-8000-000000000101';
const ATTEMPT_UUID = '50000000-0000-4000-8000-000000000001';
const USER_ID = '11111111-1111-4111-8111-111111111111';

const SAMPLE_VERSION_ROW = {
  id: VERSION_ID,
  assessment_id: 'A1-U01-ASSESS',
  version_number: 1,
  status: 'published',
  title_en: 'Unit Assessment A1-U01 — Introductions',
  title_es: 'Evaluación de Unidad A1-U01 — Presentaciones y saludos',
  pass_threshold_percent: 80,
  estimated_minutes: 10,
  blueprint_json: {
    outcomes_assessed: ['A1-U01-OUT-01'],
    skills_assessed: ['grammar_in_context'],
    objective_item_count: 10,
    total_objective_points: 10,
    pass_threshold_percent: 80,
    pass_threshold_note: 'Hipótesis configurable (80 %).',
    estimated_minutes: 10,
    time_limit_enforced: false,
    retry_policy: 'Ilimitado.',
    security_policy: 'Solo servidor.',
    limitations_disclosure_es: 'Sin certificación CEFR oficial.',
    weighting: { multiple_choice: 3 },
  },
  reading_stimulus_json: {
    source_marker: 'original_content',
    title_en: 'Conference Name Badges & Bio',
    passage_en: 'Good afternoon! My name is Clara.',
    word_count: 36,
  },
  guided_productive_task_json: {
    task_id: 'A1-U01-ASSESS-PROD',
    scored_automatically: false,
    outcome_refs: ['A1-U01-OUT-01'],
    instruction_es: 'Escribe una presentación.',
    model_answer_en: "Good evening! I'm Carlos.",
    self_assessment_rubric_es: ['Saludo adecuado.'],
  },
};

const SAMPLE_ITEM_ROW = {
  id: ITEM_UUID,
  assessment_version_id: VERSION_ID,
  item_id: 'A1-U01-ASSESS-Q01',
  sort_order: 1,
  exercise_type: 'multiple_choice',
  outcome_ref: 'A1-U01-OUT-01',
  points: 1,
  prompt_payload: {
    exercise_id: 'A1-U01-ASSESS-Q01',
    type: 'multiple_choice',
    outcome_ref: 'A1-U01-OUT-01',
    instruction_es: 'Elige la despedida correcta.',
    prompt: '¿Qué dices al despedirte?',
    options: [
      { id: 'a', text: 'Good evening!' },
      { id: 'b', text: 'Good night!' },
    ],
    skill_tags: ['vocabulary'],
    grammar_tags: [],
    vocabulary_tags: ['VOC-A1-01'],
    difficulty: 'easy',
    points: 1,
  },
};

function createChainMock(resolvedValue: { data: unknown; error: unknown }) {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const builder: Record<string, unknown> = {
    select: (...args: unknown[]) => {
      calls.push({ method: 'select', args });
      return builder;
    },
    eq: (...args: unknown[]) => {
      calls.push({ method: 'eq', args });
      return builder;
    },
    in: (...args: unknown[]) => {
      calls.push({ method: 'in', args });
      return builder;
    },
    order: (...args: unknown[]) => {
      calls.push({ method: 'order', args });
      return builder;
    },
    maybeSingle: () => {
      calls.push({ method: 'maybeSingle', args: [] });
      return Promise.resolve(resolvedValue);
    },
    then: (
      onFulfilled?: (value: { data: unknown; error: unknown }) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) => Promise.resolve(resolvedValue).then(onFulfilled, onRejected),
  };
  return { builder, calls };
}

function createWrapper(mockClient: unknown): BackendClientWrapper {
  return {
    isConfigured: true,
    getReadiness: () => ({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    }),
    getClient: () => createSuccessResult(mockClient as SupabaseClient),
  };
}

describe('unitAssessmentService', () => {
  it('aplica filtros explícitos de status=published y user_id (seguro para admin) y omite lesson_progress si no hay lecciones publicadas', async () => {
    const mocksByTable = {
      unit_assessments: createChainMock({
        data: {
          id: 'A1-U01-ASSESS',
          unit_id: 'A1-U01',
          current_published_version_id: VERSION_ID,
          status: 'published',
        },
        error: null,
      }),
      assessment_versions: createChainMock({
        data: SAMPLE_VERSION_ROW,
        error: null,
      }),
      assessment_items: createChainMock({
        data: [SAMPLE_ITEM_ROW],
        error: null,
      }),
      lessons: createChainMock({
        data: [],
        error: null,
      }),
      assessment_attempts: createChainMock({
        data: [],
        error: null,
      }),
    };

    const from = vi.fn((table: string) => {
      if (table === 'lesson_progress') {
        throw new Error(
          'No debe consultar lesson_progress cuando publishedLessonIds está vacío',
        );
      }
      return mocksByTable[table as keyof typeof mocksByTable].builder;
    });

    const service = createUnitAssessmentService(createWrapper({ from }));
    const result = await service.getUnitAssessmentForUnit('A1-U01', USER_ID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.publishedLessonsCount).toBe(0);
      expect(result.data.completedLessonsCount).toBe(0);
      expect(result.data.isUnlocked).toBe(false);
    }

    expect(mocksByTable.unit_assessments.calls).toContainEqual({
      method: 'eq',
      args: ['status', 'published'],
    });
    expect(mocksByTable.assessment_versions.calls).toContainEqual({
      method: 'eq',
      args: ['status', 'published'],
    });
    expect(mocksByTable.lessons.calls).toContainEqual({
      method: 'eq',
      args: ['status', 'published'],
    });
    expect(mocksByTable.assessment_attempts.calls).toContainEqual({
      method: 'eq',
      args: ['user_id', USER_ID],
    });
    expect(mocksByTable.assessment_attempts.calls).toContainEqual({
      method: 'eq',
      args: ['assessment_id', 'A1-U01-ASSESS'],
    });
  });

  it('mantiene isUnlocked=true por invariante de repetición si ya existe un intento aprobado aunque haya lecciones sin completar', async () => {
    const mocksByTable = {
      unit_assessments: createChainMock({
        data: {
          id: 'A1-U01-ASSESS',
          unit_id: 'A1-U01',
          current_published_version_id: VERSION_ID,
          status: 'published',
        },
        error: null,
      }),
      assessment_versions: createChainMock({
        data: SAMPLE_VERSION_ROW,
        error: null,
      }),
      assessment_items: createChainMock({
        data: [SAMPLE_ITEM_ROW],
        error: null,
      }),
      lessons: createChainMock({
        data: [{ id: 'A1-U01-L01' }, { id: 'A1-U01-L06' }],
        error: null,
      }),
      lesson_progress: createChainMock({
        data: [{ lesson_id: 'A1-U01-L01', status: 'completed' }],
        error: null,
      }),
      assessment_attempts: createChainMock({
        data: [
          {
            id: ATTEMPT_UUID,
            assessment_id: 'A1-U01-ASSESS',
            assessment_version_id: VERSION_ID,
            unit_id: 'A1-U01',
            content_version: 1,
            attempt_number: 1,
            earned_points: 9,
            max_points: 10,
            score_percent: 90,
            pass_threshold_percent: 80,
            passed: true,
            item_results: [
              {
                item_id: 'A1-U01-ASSESS-Q01',
                exercise_type: 'multiple_choice',
                outcome_ref: 'A1-U01-OUT-01',
                is_correct: true,
                outcome: 'correct',
                points_earned: 1,
                max_points: 1,
                normalized_response: 'b',
                feedback_es: '¡Correcto!',
                explanation_es: 'Good night se usa al despedirse.',
                example_en: 'Good night!',
                correct_answer_display: 'Good night!',
                evidence_span_display: null,
              },
            ],
            submitted_at: '2026-12-26T10:00:00.000Z',
          },
        ],
        error: null,
      }),
    };

    const from = vi.fn(
      (table: string) =>
        mocksByTable[table as keyof typeof mocksByTable].builder,
    );
    const service = createUnitAssessmentService(createWrapper({ from }));
    const result = await service.getUnitAssessmentForUnit('A1-U01', USER_ID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.completedLessonsCount).toBe(1);
      expect(result.data.publishedLessonsCount).toBe(2);
      expect(result.data.isUnlocked).toBe(true);
      expect(result.data.bestAttempt?.scorePercent).toBe(90);
    }
  });

  it('mapea todos los errores RPC de submitUnitAssessment y valida el payload devuelto', async () => {
    const rpc = vi.fn();
    const service = createUnitAssessmentService(createWrapper({ rpc }));

    const validInput = {
      assessmentVersionId: VERSION_ID,
      responses: {
        'A1-U01-ASSESS-Q01': { selected_option_id: 'b' },
      },
    };

    // Validación cliente previa al RPC
    const invalidInputResult = await service.submitUnitAssessment({
      assessmentVersionId: 'not-a-uuid',
      responses: {},
    });
    expect(invalidInputResult).toEqual(
      createErrorResult('INVALID_RESPONSES', false),
    );
    expect(rpc).not.toHaveBeenCalled();

    // 42501 -> UNAUTHENTICATED
    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: '42501', hint: 'UNAUTHENTICATED' },
    });
    expect(await service.submitUnitAssessment(validInput)).toEqual(
      createErrorResult('UNAUTHENTICATED', false),
    );

    // P0002 -> NOT_FOUND
    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: 'P0002' },
    });
    expect(await service.submitUnitAssessment(validInput)).toEqual(
      createErrorResult('NOT_FOUND', false),
    );

    // P0001 + ASSESSMENT_LOCKED -> ASSESSMENT_LOCKED
    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: 'P0001', hint: 'ASSESSMENT_LOCKED' },
    });
    expect(await service.submitUnitAssessment(validInput)).toEqual(
      createErrorResult('ASSESSMENT_LOCKED', false),
    );

    // 22023 -> INVALID_RESPONSES
    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: '22023' },
    });
    expect(await service.submitUnitAssessment(validInput)).toEqual(
      createErrorResult('INVALID_RESPONSES', false),
    );

    // TypeError (red) -> NETWORK_ERROR reintentable
    rpc.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    expect(await service.submitUnitAssessment(validInput)).toEqual(
      createErrorResult('NETWORK_ERROR', true),
    );

    // HTTP 500 -> UNEXPECTED_ERROR reintentable
    rpc.mockResolvedValueOnce({
      data: null,
      error: { status: 500, message: 'Internal server error' },
    });
    expect(await service.submitUnitAssessment(validInput)).toEqual(
      createErrorResult('UNEXPECTED_ERROR', true),
    );

    // Respuesta válida completa
    const okPayload = {
      attempt_id: ATTEMPT_UUID,
      assessment_id: 'A1-U01-ASSESS',
      assessment_version_id: VERSION_ID,
      unit_id: 'A1-U01',
      content_version: 1,
      attempt_number: 1,
      earned_points: 1,
      max_points: 1,
      score_percent: 100,
      pass_threshold_percent: 80,
      passed: true,
      submitted_at: '2026-12-26T12:00:00.000Z',
      item_results: [
        {
          item_id: 'A1-U01-ASSESS-Q01',
          exercise_type: 'multiple_choice',
          outcome_ref: 'A1-U01-OUT-01',
          is_correct: true,
          outcome: 'correct',
          points_earned: 1,
          max_points: 1,
          normalized_response: 'b',
          feedback_es: '¡Correcto!',
          explanation_es: 'Good night se usa para despedirse.',
          example_en: 'Good night!',
          correct_answer_display: 'Good night!',
          evidence_span_display: null,
        },
      ],
    };
    rpc.mockResolvedValueOnce({ data: okPayload, error: null });
    const okRes = await service.submitUnitAssessment(validInput);
    expect(okRes).toEqual(createSuccessResult(okPayload));
  });

  it('resuelve modo placement en getUnitAssessmentForUnit (desbloqueado, LEVEL_LOCKED, PLACEMENT_NOT_AVAILABLE) y despacha submit_level_placement_assessment (T-27)', async () => {
    const levelRules = [
      {
        level_id: 'A2',
        prerequisite_level_id: 'A1',
        required_assessment_id: 'A1-U01-ASSESS',
      },
      {
        level_id: 'B1',
        prerequisite_level_id: 'A2',
        required_assessment_id: 'A2-U01-ASSESS',
      },
    ];

    // 1. Placement A1-U01-ASSESS (para desbloquear A2): desbloqueado aunque 0/5 lecciones completadas y resuelve placementTargetUnitId=A2-U01
    const placementA1Tables = {
      unit_assessments: createChainMock({
        data: {
          id: 'A1-U01-ASSESS',
          unit_id: 'A1-U01',
          current_published_version_id: VERSION_ID,
          status: 'published',
        },
        error: null,
      }),
      assessment_versions: createChainMock({
        data: SAMPLE_VERSION_ROW,
        error: null,
      }),
      assessment_items: createChainMock({
        data: [SAMPLE_ITEM_ROW],
        error: null,
      }),
      lessons: createChainMock({ data: [{ id: 'A1-U01-L01' }], error: null }),
      lesson_progress: createChainMock({ data: [], error: null }),
      assessment_attempts: createChainMock({ data: [], error: null }),
      level_prerequisites: createChainMock({ data: levelRules, error: null }),
      units: createChainMock({
        data: [{ id: 'A2-U01', sort_order: 1, level_id: 'A2' }],
        error: null,
      }),
    };

    const a1Service = createUnitAssessmentService(
      createWrapper({
        from: vi.fn(
          (table: string) =>
            placementA1Tables[table as keyof typeof placementA1Tables].builder,
        ),
      }),
    );
    const a1Placement = await a1Service.getUnitAssessmentForUnit(
      'A1-U01',
      USER_ID,
      'placement',
    );
    expect(a1Placement.ok).toBe(true);
    if (a1Placement.ok) {
      expect(a1Placement.data.mode).toBe('placement');
      expect(a1Placement.data.isUnlocked).toBe(true);
      expect(a1Placement.data.placementTargetLevelId).toBe('A2');
      expect(a1Placement.data.placementTargetUnitId).toBe('A2-U01');
      expect(a1Placement.data.placementPrerequisiteLevelId).toBe('A1');
      expect(a1Placement.data.placementLockReason).toBeNull();
    }

    // 2. Placement A2-U01-ASSESS sin aprobar A1 -> LEVEL_LOCKED
    const placementA2Tables = {
      ...placementA1Tables,
      unit_assessments: createChainMock({
        data: {
          id: 'A2-U01-ASSESS',
          unit_id: 'A2-U01',
          current_published_version_id: VERSION_ID,
          status: 'published',
        },
        error: null,
      }),
      assessment_versions: createChainMock({
        data: { ...SAMPLE_VERSION_ROW, assessment_id: 'A2-U01-ASSESS' },
        error: null,
      }),
      units: createChainMock({
        data: [{ id: 'B1-U01', sort_order: 1, level_id: 'B1' }],
        error: null,
      }),
    };
    const a2Service = createUnitAssessmentService(
      createWrapper({
        from: vi.fn(
          (table: string) =>
            placementA2Tables[table as keyof typeof placementA2Tables].builder,
        ),
      }),
    );
    const a2PlacementLocked = await a2Service.getUnitAssessmentForUnit(
      'A2-U01',
      USER_ID,
      'placement',
    );
    expect(a2PlacementLocked.ok).toBe(true);
    if (a2PlacementLocked.ok) {
      expect(a2PlacementLocked.data.isUnlocked).toBe(false);
      expect(a2PlacementLocked.data.placementTargetLevelId).toBe('B1');
      expect(a2PlacementLocked.data.placementPrerequisiteLevelId).toBe('A2');
      expect(a2PlacementLocked.data.placementLockReason).toBe('LEVEL_LOCKED');
    }

    // 3. Placement B1-U01-ASSESS (sin regla en level_prerequisites) -> PLACEMENT_NOT_AVAILABLE
    const placementB1Tables = {
      ...placementA1Tables,
      unit_assessments: createChainMock({
        data: {
          id: 'B1-U01-ASSESS',
          unit_id: 'B1-U01',
          current_published_version_id: VERSION_ID,
          status: 'published',
        },
        error: null,
      }),
      assessment_versions: createChainMock({
        data: { ...SAMPLE_VERSION_ROW, assessment_id: 'B1-U01-ASSESS' },
        error: null,
      }),
    };
    const b1Service = createUnitAssessmentService(
      createWrapper({
        from: vi.fn(
          (table: string) =>
            placementB1Tables[table as keyof typeof placementB1Tables].builder,
        ),
      }),
    );
    const b1PlacementUnavailable = await b1Service.getUnitAssessmentForUnit(
      'B1-U01',
      USER_ID,
      'placement',
    );
    expect(b1PlacementUnavailable.ok).toBe(true);
    if (b1PlacementUnavailable.ok) {
      expect(b1PlacementUnavailable.data.isUnlocked).toBe(false);
      expect(b1PlacementUnavailable.data.placementLockReason).toBe(
        'PLACEMENT_NOT_AVAILABLE',
      );
    }

    // 4. submitUnitAssessment con mode='placement' invoca submit_level_placement_assessment y mapea LEVEL_LOCKED / PLACEMENT_NOT_AVAILABLE
    const rpc = vi.fn();
    const submitService = createUnitAssessmentService(createWrapper({ rpc }));
    const placementInput = {
      assessmentVersionId: VERSION_ID,
      responses: { 'A1-U01-ASSESS-Q01': { selected_option_id: 'b' } },
      mode: 'placement' as const,
    };

    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: 'P0001', hint: 'LEVEL_LOCKED' },
    });
    expect(await submitService.submitUnitAssessment(placementInput)).toEqual(
      createErrorResult('LEVEL_LOCKED', false),
    );
    expect(rpc).toHaveBeenLastCalledWith('submit_level_placement_assessment', {
      p_assessment_version_id: VERSION_ID,
      p_responses: placementInput.responses,
    });

    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: 'P0001', hint: 'PLACEMENT_NOT_AVAILABLE' },
    });
    expect(await submitService.submitUnitAssessment(placementInput)).toEqual(
      createErrorResult('PLACEMENT_NOT_AVAILABLE', false),
    );
  });
});
