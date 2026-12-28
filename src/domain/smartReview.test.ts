import { describe, expect, it } from 'vitest';
import {
  computeNextSmartReviewSchedule,
  countReviewItemsByLevel,
  deriveReviewItemLevelId,
  filterReviewItemsByLevel,
  MAX_CONSECUTIVE_SUCCESSES,
  resolveReviewItemLevelId,
  SMART_REVIEW_LEVEL_FILTERS,
  SmartReviewScheduleSchema,
  SubmitReviewAttemptResponseSchema,
  type ReviewQueueItem,
} from './smartReview';

const BASE_NOW = new Date('2026-12-22T12:00:00.000Z');
const DAY_MS = 24 * 60 * 60 * 1000;

describe('smartReview domain (T-09)', () => {
  it('calcula la escalera determinista 0 -> 1 -> 3 -> 7 -> 14 -> 30 días y tope smallint', () => {
    const step1 = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: 0,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(step1).toEqual({
      lastResult: 'correct',
      consecutiveSuccesses: 1,
      hadRecentError: false,
      intervalDays: 1,
      dueAt: new Date(BASE_NOW.getTime() + 1 * DAY_MS),
    });

    const step2 = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: 1,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(step2.consecutiveSuccesses).toBe(2);
    expect(step2.intervalDays).toBe(3);
    expect(step2.dueAt).toEqual(new Date(BASE_NOW.getTime() + 3 * DAY_MS));

    const step3 = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: 2,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(step3.consecutiveSuccesses).toBe(3);
    expect(step3.intervalDays).toBe(7);

    const step4 = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: 3,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(step4.consecutiveSuccesses).toBe(4);
    expect(step4.intervalDays).toBe(14);

    const step5 = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: 4,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(step5.consecutiveSuccesses).toBe(5);
    expect(step5.intervalDays).toBe(30);

    const capped = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: MAX_CONSECUTIVE_SUCCESSES,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(capped.consecutiveSuccesses).toBe(MAX_CONSECUTIVE_SUCCESSES);
    expect(capped.intervalDays).toBe(30);
  });

  it('reinicia a intervalo 0 tras fallo y fija 1 día al acertar después de error reciente', () => {
    const failed = computeNextSmartReviewSchedule({
      isCorrect: false,
      previousConsecutiveSuccesses: 5,
      previousHadRecentError: false,
      now: BASE_NOW,
    });
    expect(failed).toEqual({
      lastResult: 'incorrect',
      consecutiveSuccesses: 0,
      hadRecentError: true,
      intervalDays: 0,
      dueAt: BASE_NOW,
    });

    const recovered = computeNextSmartReviewSchedule({
      isCorrect: true,
      previousConsecutiveSuccesses: 0,
      previousHadRecentError: true,
      now: BASE_NOW,
    });
    expect(recovered.consecutiveSuccesses).toBe(1);
    expect(recovered.hadRecentError).toBe(false);
    expect(recovered.intervalDays).toBe(1);
    expect(recovered.dueAt).toEqual(new Date(BASE_NOW.getTime() + 1 * DAY_MS));
  });

  it('valida coherencia de SmartReviewScheduleSchema y rechaza claves prohibidas', () => {
    const validScheduled = SmartReviewScheduleSchema.safeParse({
      review_item_id: 'REV-A1-U01-L01-01',
      last_result: 'scheduled',
      consecutive_successes: 0,
      had_recent_error: false,
      interval_days: 0,
      due_at: '2026-12-22T12:00:00Z',
      last_reviewed_at: null,
      last_attempt_id: null,
      review_count: 0,
      error_count: 0,
    });
    expect(validScheduled.success).toBe(true);

    const invalidScheduledWithError = SmartReviewScheduleSchema.safeParse({
      review_item_id: 'REV-A1-U01-L01-01',
      last_result: 'scheduled',
      consecutive_successes: 0,
      had_recent_error: true,
      interval_days: 0,
      due_at: '2026-12-22T12:00:00Z',
      last_reviewed_at: null,
      last_attempt_id: null,
      review_count: 0,
      error_count: 0,
    });
    expect(invalidScheduledWithError.success).toBe(false);

    const forbiddenPayload = SubmitReviewAttemptResponseSchema.safeParse({
      review_item_id: 'REV-A1-U01-L01-01',
      attempt: {
        attempt_id: '11111111-1111-4111-8111-111111111111',
        exercise_version_id: '20000000-0000-4000-8000-000000000101',
        exercise_id: 'A1-U01-L01-EX01',
        content_version: 1,
        is_correct: true,
        outcome: 'correct',
        score: 1,
        max_score: 1,
        normalized_response: 'b',
        feedback_es: 'Correcto.',
        explanation_es: 'Explicación.',
        example_en: 'Good evening!',
        review_tags: {
          skill_tags: ['reading'],
          grammar_tags: [],
          vocabulary_tags: ['VOC-A1-01-02'],
        },
        correct_answer_display: 'Good evening.',
        answer_spec: { leaked: true },
      },
      schedule: {
        review_item_id: 'REV-A1-U01-L01-01',
        last_result: 'correct',
        consecutive_successes: 1,
        had_recent_error: false,
        interval_days: 1,
        due_at: '2026-12-23T12:00:00Z',
        last_reviewed_at: '2026-12-22T12:00:00Z',
        last_attempt_id: '11111111-1111-4111-8111-111111111111',
        review_count: 1,
        error_count: 0,
      },
    });
    expect(forbiddenPayload.success).toBe(false);
  });
});

function buildReviewQueueItem(
  overrides: Partial<ReviewQueueItem> &
    Pick<ReviewQueueItem, 'reviewItemId' | 'unitId' | 'dueAt'>,
): ReviewQueueItem {
  return {
    lessonId: `${overrides.unitId}-L01`,
    targetType: 'functional_phrase',
    targetRef: 'VOC-REF',
    linkedExerciseId: `${overrides.unitId}-L01-EX01`,
    exerciseVersionId: '20000000-0000-4000-8000-000000000101',
    titleEs: `Ítem ${overrides.reviewItemId}`,
    rationaleEs: 'Motivo de repaso.',
    prompt: {
      exercise_id: `${overrides.unitId}-L01-EX01`,
      type: 'multiple_choice',
      mvp_slice_compatible: true,
      instruction_es: 'Elige una opción.',
      prompt: 'Pregunta de prueba.',
      options: [
        { id: 'a', text: 'Option A' },
        { id: 'b', text: 'Option B' },
      ],
      skill_tags: ['reading'],
      grammar_tags: [],
      vocabulary_tags: [],
      difficulty: 'easy',
      points: 1,
      content_version: 1,
    },
    lastResult: 'scheduled',
    consecutiveSuccesses: 0,
    hadRecentError: false,
    intervalDays: 0,
    lastReviewedAt: null,
    reviewCount: 0,
    errorCount: 0,
    ...overrides,
  };
}

describe('smartReview level filtering domain (T-23)', () => {
  it('expone SMART_REVIEW_LEVEL_FILTERS en orden ALL, A1, A2, B1', () => {
    expect(SMART_REVIEW_LEVEL_FILTERS).toEqual(['ALL', 'A1', 'A2', 'B1']);
  });

  it('deriva el nivel CEFR desde unitId con deriveReviewItemLevelId y devuelve null para valores inválidos', () => {
    expect(deriveReviewItemLevelId('A1-U01')).toBe('A1');
    expect(deriveReviewItemLevelId('A2-U01')).toBe('A2');
    expect(deriveReviewItemLevelId('B1-U01')).toBe('B1');
    expect(deriveReviewItemLevelId('  a2-u02  ')).toBe('A2');
    expect(deriveReviewItemLevelId('C2-U01')).toBeNull();
    expect(deriveReviewItemLevelId('')).toBeNull();
    expect(deriveReviewItemLevelId('   ')).toBeNull();
    expect(deriveReviewItemLevelId('U01')).toBeNull();
  });

  it('resuelve levelId explícito o hace fallback a unitId con resolveReviewItemLevelId', () => {
    expect(
      resolveReviewItemLevelId({ unitId: 'A1-U01', levelId: 'B1' }),
    ).toBe('B1');
    expect(resolveReviewItemLevelId({ unitId: 'A2-U01' })).toBe('A2');
    expect(resolveReviewItemLevelId({ unitId: 'C2-U01' })).toBeNull();
  });

  it('filtra ítems por nivel preservando el orden determinista original y cuenta exactamente por nivel', () => {
    const a1First = buildReviewQueueItem({
      reviewItemId: 'REV-A1-01',
      unitId: 'A1-U01',
      levelId: 'A1',
      dueAt: '2026-12-28T08:00:00Z',
    });
    const a2First = buildReviewQueueItem({
      reviewItemId: 'REV-A2-01',
      unitId: 'A2-U01',
      dueAt: '2026-12-28T09:00:00Z',
    });
    const a1Second = buildReviewQueueItem({
      reviewItemId: 'REV-A1-02',
      unitId: 'A1-U01',
      dueAt: '2026-12-28T10:00:00Z',
    });
    const b1First = buildReviewQueueItem({
      reviewItemId: 'REV-B1-01',
      unitId: 'B1-U01',
      levelId: 'B1',
      dueAt: '2026-12-28T11:00:00Z',
    });
    const a2Second = buildReviewQueueItem({
      reviewItemId: 'REV-A2-02',
      unitId: 'A2-U02',
      levelId: 'A2',
      dueAt: '2026-12-28T12:00:00Z',
    });

    const items = [a1First, a2First, a1Second, b1First, a2Second];

    expect(filterReviewItemsByLevel(items, 'ALL')).toBe(items);
    expect(
      filterReviewItemsByLevel(items, 'A1').map((i) => i.reviewItemId),
    ).toEqual(['REV-A1-01', 'REV-A1-02']);
    expect(
      filterReviewItemsByLevel(items, 'A2').map((i) => i.reviewItemId),
    ).toEqual(['REV-A2-01', 'REV-A2-02']);
    expect(
      filterReviewItemsByLevel(items, 'B1').map((i) => i.reviewItemId),
    ).toEqual(['REV-B1-01']);

    expect(countReviewItemsByLevel(items)).toEqual({
      ALL: 5,
      A1: 2,
      A2: 2,
      B1: 1,
    });

    expect(countReviewItemsByLevel([])).toEqual({
      ALL: 0,
      A1: 0,
      A2: 0,
      B1: 0,
    });

    const withInvalid = [
      a1First,
      buildReviewQueueItem({
        reviewItemId: 'REV-INVALID',
        unitId: 'C2-U01',
        dueAt: '2026-12-28T13:00:00Z',
      }),
    ];
    expect(countReviewItemsByLevel(withInvalid)).toEqual({
      ALL: 2,
      A1: 1,
      A2: 0,
      B1: 0,
    });
  });
});
