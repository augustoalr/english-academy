import { describe, expect, it, vi } from 'vitest';
import { createErrorResult, createSuccessResult } from '../domain/appStatus';
import { createLessonPlayerService } from './lessonPlayerService';
import type { BackendClientWrapper } from './supabaseClient';

const VERSION_UUID = '10000000-0000-4000-8000-000000000101';
const EX01_UUID = '20000000-0000-4000-8000-000000000001';

function createValidLessonVersionRow() {
  return {
    id: VERSION_UUID,
    lesson_id: 'A1-U01-L01',
    version_number: 1,
    status: 'published',
    title_en: 'Hello! Greetings and Introductions',
    title_es: '¡Hola! Saludos y presentaciones',
    summary_es: 'Aprende a saludar y presentarte en inglés.',
    estimated_minutes: 12,
    content_json: {
      prerequisites: [],
      learning_objectives: ['Saludar con naturalidad'],
      success_criteria: ['Usa Hello y Hi'],
      skill_tags: ['speaking'],
      grammar_tags: ['verb_to_be'],
      vocabulary_tags: ['greetings'],
      function_tags: ['greeting'],
      pronunciation_tags: ['stress'],
      sections: [
        {
          section_id: 'sec-1',
          cycle_stage: 'understand',
          type: 'objectives',
          title_es: 'Objetivos',
          items_es: ['Saludar en inglés'],
        },
        {
          section_id: 'sec-2',
          cycle_stage: 'understand',
          type: 'vocabulary',
          title_es: 'Vocabulario clave',
          vocab_refs: ['VOC-A1-01-01'],
          pronunciation_tip_es: 'Pronuncia la h suave.',
        },
        {
          section_id: 'sec-3',
          cycle_stage: 'practice',
          type: 'practice',
          title_es: 'Práctica guiada',
          exercises: [
            {
              exercise_id: 'EX01',
              mvp_slice_compatible: true,
              type: 'multiple_choice',
              instruction_es: 'Elige el saludo correcto.',
              prompt: '_____, I am Ana.',
              options: [
                { id: 'a', text: 'Hello' },
                { id: 'b', text: 'Goodbye' },
              ],
              skill_tags: ['reading'],
              grammar_tags: ['greetings'],
              vocabulary_tags: ['hello'],
              difficulty: 'easy',
              points: 10,
              content_version: 1,
            },
          ],
        },
      ],
    },
  };
}

function createValidUnitRow() {
  return {
    id: 'A1-U01',
    level_id: 'A1',
    sort_order: 1,
    title_en: 'First Contacts',
    title_es: 'Primeros contactos',
    summary_es: 'Saludos básicos.',
    learning_outcomes: [
      {
        id: 'LO-1',
        statement_en: 'Greet people',
        statement_es: 'Saludar a otras personas',
      },
    ],
    vocabulary_bank: [
      {
        vocab_id: 'VOC-A1-01-01',
        lemma: 'hello',
        part_of_speech: 'interjection',
        meaning_es: 'hola',
        example_en: 'Hello, nice to meet you.',
        example_translation_es: 'Hola, mucho gusto.',
        level: 'A1',
        unit_id: 'A1-U01',
        introduced_at: 'A1-U01-L01',
        topic_tags: ['greetings'],
        register: 'neutral',
        us_form: 'hello',
        uk_form: null,
        pronunciation_hint: '/həˈloʊ/',
        audio_asset_id: null,
        review_priority: 'high',
      },
    ],
    status: 'published',
  };
}

function createMockClientProvider(
  tableResponses: Record<string, { data: unknown; error: unknown }>,
  queriedTables: string[] = [],
  eqCalls: Array<{ table: string; column: string; value: unknown }> = [],
  inCalls: Array<{
    table: string;
    column: string;
    values: readonly unknown[];
  }> = [],
): BackendClientWrapper {
  const buildChain = (table: string) => {
    queriedTables.push(table);
    const response = tableResponses[table] ?? { data: null, error: null };
    const chain: Record<string, unknown> = {
      select: () => chain,
      eq: (column: string, value: unknown) => {
        eqCalls.push({ table, column, value });
        return chain;
      },
      in: (column: string, values: readonly unknown[]) => {
        inCalls.push({ table, column, values });
        return chain;
      },
      order: () => Promise.resolve(response),
      maybeSingle: () => Promise.resolve(response),
      then: (
        onFulfilled?: (value: unknown) => unknown,
        onRejected?: (reason: unknown) => unknown,
      ) => Promise.resolve(response).then(onFulfilled, onRejected),
    };
    return chain;
  };

  return {
    isConfigured: true,
    getReadiness: () => ({
      status: 'configured',
      isConfigured: true,
      missingVariables: [],
      hasInvalidUrl: false,
    }),
    getClient: () =>
      createSuccessResult({
        from: (table: string) => buildChain(table),
      } as never),
  };
}

describe('lessonPlayerService', () => {
  it('loads published lesson, vocabulary, exercises and prior attempts without querying forbidden tables', async () => {
    const queriedTables: string[] = [];
    const provider = createMockClientProvider(
      {
        lessons: {
          data: {
            id: 'A1-U01-L01',
            unit_id: 'A1-U01',
            sort_order: 1,
            current_published_version_id: VERSION_UUID,
            status: 'published',
          },
          error: null,
        },
        lesson_versions: {
          data: createValidLessonVersionRow(),
          error: null,
        },
        units: {
          data: createValidUnitRow(),
          error: null,
        },
        exercises: {
          data: [{ id: 'EX01', lesson_id: 'A1-U01-L01', sort_order: 1 }],
          error: null,
        },
        exercise_versions: {
          data: [
            {
              id: EX01_UUID,
              exercise_id: 'EX01',
              lesson_version_id: VERSION_UUID,
              version_number: 1,
              status: 'published',
              exercise_type: 'multiple_choice',
              points: 10,
              prompt_payload:
                createValidLessonVersionRow().content_json.sections[2]!
                  .exercises![0],
            },
          ],
          error: null,
        },
        exercise_attempts: {
          data: [
            {
              exercise_id: 'EX01',
              exercise_version_id: EX01_UUID,
              is_correct: true,
              outcome: 'correct',
              score: 10,
              max_score: 10,
              feedback_es: '¡Bien hecho!',
              submitted_at: '2026-12-17T10:00:00.000Z',
            },
          ],
          error: null,
        },
        lesson_prerequisites: {
          data: [],
          error: null,
        },
        lesson_progress: {
          data: [
            {
              lesson_id: 'A1-U01-L01',
              lesson_version_id: VERSION_UUID,
              content_version: 1,
              status: 'completed',
              required_exercises_count: 1,
              submitted_exercises_count: 1,
              correct_exercises_count: 1,
              started_at: '2026-12-17T09:50:00.000Z',
              last_activity_at: '2026-12-17T10:00:00.000Z',
              completed_at: '2026-12-17T10:00:00.000Z',
              completed_lesson_version_id: VERSION_UUID,
              completed_content_version: 1,
            },
          ],
          error: null,
        },
      },
      queriedTables,
    );

    const service = createLessonPlayerService(provider);
    const result = await service.getPublishedLesson('A1-U01-L01');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.lessonId).toBe('A1-U01-L01');
      expect(result.data.unitTitleEs).toBe('Primeros contactos');
      expect(result.data.vocabularyById['VOC-A1-01-01']?.us_form).toBe('hello');
      expect(result.data.exercisesById.EX01?.exerciseVersionId).toBe(EX01_UUID);
      expect(result.data.priorAttemptsByExerciseId.EX01?.isCorrect).toBe(true);
      expect(result.data.lessonProgress?.status).toBe('completed');
      expect(result.data.lessonProgress?.completedContentVersion).toBe(1);
    }

    expect(queriedTables).toContain('lesson_progress');
    expect(queriedTables).not.toContain('exercise_answer_keys');
    expect(queriedTables).not.toContain('review_items');
    expect(queriedTables).not.toContain('user_review_schedule');
  });

  it('returns NOT_FOUND when lesson does not exist', async () => {
    const provider = createMockClientProvider({
      lessons: { data: null, error: null },
    });
    const service = createLessonPlayerService(provider);
    const result = await service.getPublishedLesson('A1-U99-L99');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('NOT_FOUND');
    }
  });

  it('rejects payloads containing forbidden answer keys', async () => {
    const badVersion = createValidLessonVersionRow();
    (badVersion.content_json as Record<string, unknown>).correct_option_id =
      'a';

    const provider = createMockClientProvider({
      lessons: {
        data: {
          id: 'A1-U01-L01',
          unit_id: 'A1-U01',
          sort_order: 1,
          current_published_version_id: VERSION_UUID,
          status: 'published',
        },
        error: null,
      },
      lesson_versions: { data: badVersion, error: null },
      units: { data: createValidUnitRow(), error: null },
      exercises: { data: [], error: null },
      exercise_versions: { data: [], error: null },
      exercise_attempts: { data: [], error: null },
    });

    const service = createLessonPlayerService(provider);
    const result = await service.getPublishedLesson('A1-U01-L01');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('UNEXPECTED_ERROR');
    }
  });

  it('maps network errors safely without leaking raw details', async () => {
    const provider: BackendClientWrapper = {
      isConfigured: true,
      getReadiness: () => ({
        status: 'configured',
        isConfigured: true,
        missingVariables: [],
        hasInvalidUrl: false,
      }),
      getClient: () =>
        createSuccessResult({
          from: () => ({
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: vi
                    .fn()
                    .mockRejectedValue(new TypeError('Failed to fetch')),
                }),
              }),
            }),
          }),
        } as never),
    };

    const service = createLessonPlayerService(provider);
    const result = await service.getPublishedLesson('A1-U01-L01');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('NETWORK_ERROR');
      expect(result.error.retryable).toBe(true);
    }
  });

  it('returns LESSON_LOCKED (non-retryable) when prerequisite is not completed and filters by userId (T-15)', async () => {
    const queriedTables: string[] = [];
    const eqCalls: Array<{ table: string; column: string; value: unknown }> =
      [];
    const inCalls: Array<{
      table: string;
      column: string;
      values: readonly unknown[];
    }> = [];

    const provider = createMockClientProvider(
      {
        lessons: {
          data: {
            id: 'A1-U01-L02',
            unit_id: 'A1-U01',
            sort_order: 2,
            current_published_version_id: VERSION_UUID,
            status: 'published',
          },
          error: null,
        },
        lesson_prerequisites: {
          data: [
            { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
          ],
          error: null,
        },
        lesson_progress: {
          data: [],
          error: null,
        },
      },
      queriedTables,
      eqCalls,
      inCalls,
    );

    const service = createLessonPlayerService(provider);
    const result = await service.getPublishedLesson('A1-U01-L02', 'user-a');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('LESSON_LOCKED');
      expect(result.error.retryable).toBe(false);
    }
    expect(queriedTables).toContain('lesson_prerequisites');
    expect(queriedTables).not.toContain('lesson_versions');
    expect(inCalls).toContainEqual({
      table: 'lesson_progress',
      column: 'lesson_id',
      values: ['A1-U01-L02', 'A1-U01-L01'],
    });
    expect(eqCalls).toContainEqual({
      table: 'lesson_progress',
      column: 'user_id',
      value: 'user-a',
    });
  });

  it('allows opening L02 when L01 is completed and filters attempts and progress by userId (T-15)', async () => {
    const eqCalls: Array<{ table: string; column: string; value: unknown }> =
      [];
    const provider = createMockClientProvider(
      {
        lessons: {
          data: {
            id: 'A1-U01-L02',
            unit_id: 'A1-U01',
            sort_order: 2,
            current_published_version_id: VERSION_UUID,
            status: 'published',
          },
          error: null,
        },
        lesson_prerequisites: {
          data: [
            { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
          ],
          error: null,
        },
        lesson_progress: {
          data: [
            {
              lesson_id: 'A1-U01-L01',
              lesson_version_id: VERSION_UUID,
              content_version: 1,
              status: 'completed',
              required_exercises_count: 6,
              submitted_exercises_count: 6,
              correct_exercises_count: 6,
              started_at: '2026-12-17T09:50:00.000Z',
              last_activity_at: '2026-12-17T10:00:00.000Z',
              completed_at: '2026-12-17T10:00:00.000Z',
              completed_lesson_version_id: VERSION_UUID,
              completed_content_version: 1,
            },
          ],
          error: null,
        },
        lesson_versions: {
          data: { ...createValidLessonVersionRow(), lesson_id: 'A1-U01-L02' },
          error: null,
        },
        units: { data: createValidUnitRow(), error: null },
        exercises: {
          data: [{ id: 'EX01', lesson_id: 'A1-U01-L02', sort_order: 1 }],
          error: null,
        },
        exercise_versions: { data: [], error: null },
        exercise_attempts: { data: [], error: null },
      },
      [],
      eqCalls,
    );

    const service = createLessonPlayerService(provider);
    const result = await service.getPublishedLesson('A1-U01-L02', 'admin-99');

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.lessonId).toBe('A1-U01-L02');
      expect(result.data.lessonProgress).toBeNull();
    }
    expect(eqCalls).toContainEqual({
      table: 'lesson_progress',
      column: 'user_id',
      value: 'admin-99',
    });
    expect(eqCalls).toContainEqual({
      table: 'exercise_attempts',
      column: 'user_id',
      value: 'admin-99',
    });
  });

  it('devuelve LESSON_LOCKED si el nivel está bloqueado en level_prerequisites y permite abrir tras aprobar la evaluación previa (T-27)', async () => {
    const a2LessonRow = {
      id: 'A2-U01-L01',
      unit_id: 'A2-U01',
      sort_order: 1,
      current_published_version_id: VERSION_UUID,
      status: 'published',
    };
    const a2UnitRow = {
      ...createValidUnitRow(),
      id: 'A2-U01',
      level_id: 'A2',
    };
    const levelPrereqs = [
      {
        level_id: 'A2',
        prerequisite_level_id: 'A1',
        required_assessment_id: 'A1-U01-ASSESS',
      },
    ];

    // 1. Nivel A2 bloqueado: no debe consultar lesson_versions
    const lockedQueriedTables: string[] = [];
    const lockedProvider = createMockClientProvider(
      {
        lessons: { data: a2LessonRow, error: null },
        lesson_prerequisites: { data: [], error: null },
        lesson_progress: { data: [], error: null },
        units: { data: a2UnitRow, error: null },
        level_prerequisites: { data: levelPrereqs, error: null },
        assessment_attempts: { data: [], error: null },
      },
      lockedQueriedTables,
    );

    const lockedResult = await createLessonPlayerService(
      lockedProvider,
    ).getPublishedLesson('A2-U01-L01', 'learner-1');
    expect(lockedResult).toEqual(createErrorResult('LESSON_LOCKED', false));
    expect(lockedQueriedTables).toContain('level_prerequisites');
    expect(lockedQueriedTables).not.toContain('lesson_versions');

    // 2. Nivel A2 desbloqueado tras aprobar A1-U01-ASSESS
    const unlockedProvider = createMockClientProvider({
      lessons: { data: a2LessonRow, error: null },
      lesson_prerequisites: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      units: { data: a2UnitRow, error: null },
      level_prerequisites: { data: levelPrereqs, error: null },
      assessment_attempts: {
        data: [
          {
            assessment_id: 'A1-U01-ASSESS',
            unit_id: 'A1-U01',
            passed: true,
          },
        ],
        error: null,
      },
      lesson_versions: {
        data: { ...createValidLessonVersionRow(), lesson_id: 'A2-U01-L01' },
        error: null,
      },
      exercises: { data: [], error: null },
      exercise_versions: { data: [], error: null },
      exercise_attempts: { data: [], error: null },
    });

    const unlockedResult = await createLessonPlayerService(
      unlockedProvider,
    ).getPublishedLesson('A2-U01-L01', 'learner-1');
    expect(unlockedResult.ok).toBe(true);
    if (unlockedResult.ok) {
      expect(unlockedResult.data.lessonId).toBe('A2-U01-L01');
    }
  });

  it('devuelve LESSON_LOCKED si la unidad está bloqueada en unit_prerequisites y permite abrir tras aprobar la evaluación de la unidad anterior (T-36)', async () => {
    const u02LessonRow = {
      id: 'A1-U02-L01',
      unit_id: 'A1-U02',
      sort_order: 1,
      current_published_version_id: VERSION_UUID,
      status: 'published',
    };
    const u02UnitRow = {
      ...createValidUnitRow(),
      id: 'A1-U02',
      level_id: 'A1',
    };
    const unitPrereqs = [
      {
        unit_id: 'A1-U02',
        prerequisite_unit_id: 'A1-U01',
        required_assessment_id: 'A1-U01-ASSESS',
      },
    ];

    // 1. Unidad A1-U02 bloqueada (sin filas en level_prerequisites para A1): no consulta lesson_versions
    const lockedQueriedTables: string[] = [];
    const lockedProvider = createMockClientProvider(
      {
        lessons: { data: u02LessonRow, error: null },
        lesson_prerequisites: { data: [], error: null },
        lesson_progress: { data: [], error: null },
        units: { data: u02UnitRow, error: null },
        level_prerequisites: { data: [], error: null },
        unit_prerequisites: { data: unitPrereqs, error: null },
        assessment_attempts: { data: [], error: null },
      },
      lockedQueriedTables,
    );

    const lockedResult = await createLessonPlayerService(
      lockedProvider,
    ).getPublishedLesson('A1-U02-L01', 'learner-1');
    expect(lockedResult).toEqual(createErrorResult('LESSON_LOCKED', false));
    expect(lockedQueriedTables).toContain('unit_prerequisites');
    expect(lockedQueriedTables).not.toContain('lesson_versions');

    // 2. Unidad A1-U02 desbloqueada tras aprobar A1-U01-ASSESS
    const unlockedProvider = createMockClientProvider({
      lessons: { data: u02LessonRow, error: null },
      lesson_prerequisites: { data: [], error: null },
      lesson_progress: { data: [], error: null },
      units: { data: u02UnitRow, error: null },
      level_prerequisites: { data: [], error: null },
      unit_prerequisites: { data: unitPrereqs, error: null },
      assessment_attempts: {
        data: [
          {
            assessment_id: 'A1-U01-ASSESS',
            unit_id: 'A1-U01',
            passed: true,
          },
        ],
        error: null,
      },
      lesson_versions: {
        data: { ...createValidLessonVersionRow(), lesson_id: 'A1-U02-L01' },
        error: null,
      },
      exercises: { data: [], error: null },
      exercise_versions: { data: [], error: null },
      exercise_attempts: { data: [], error: null },
    });

    const unlockedResult = await createLessonPlayerService(
      unlockedProvider,
    ).getPublishedLesson('A1-U02-L01', 'learner-1');
    expect(unlockedResult.ok).toBe(true);
    if (unlockedResult.ok) {
      expect(unlockedResult.data.lessonId).toBe('A1-U02-L01');
    }
  });
});
