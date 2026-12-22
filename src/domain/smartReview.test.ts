import { describe, expect, it } from 'vitest';
import {
  computeNextSmartReviewSchedule,
  MAX_CONSECUTIVE_SUCCESSES,
  SmartReviewScheduleSchema,
  SubmitReviewAttemptResponseSchema,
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
