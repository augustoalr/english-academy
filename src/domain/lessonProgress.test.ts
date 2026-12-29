import { describe, expect, it } from 'vitest';
import {
  CompleteLessonResponseSchema,
  computeRequiredCorrectExercisesCount,
  hasMetLessonAccuracyThreshold,
  LESSON_PASS_THRESHOLD_PERCENT,
  LessonProgressRowSchema,
} from './lessonProgress';

const VERSION_UUID = '10000000-0000-4000-8000-000000000101';

describe('lessonProgress domain helpers (T-24)', () => {
  it('calcula el mínimo de ejercicios acertados para 80 % y rechaza entradas no válidas', () => {
    expect(LESSON_PASS_THRESHOLD_PERCENT).toBe(80);
    expect(computeRequiredCorrectExercisesCount(6)).toBe(5);
    expect(computeRequiredCorrectExercisesCount(5)).toBe(4);
    expect(computeRequiredCorrectExercisesCount(4)).toBe(4);
    expect(computeRequiredCorrectExercisesCount(3)).toBe(3);
    expect(computeRequiredCorrectExercisesCount(1)).toBe(1);

    expect(computeRequiredCorrectExercisesCount(0)).toBe(0);
    expect(computeRequiredCorrectExercisesCount(-1)).toBe(0);
    expect(computeRequiredCorrectExercisesCount(0.5)).toBe(0);
    expect(computeRequiredCorrectExercisesCount(Number.NaN)).toBe(0);
    expect(computeRequiredCorrectExercisesCount(Number.POSITIVE_INFINITY)).toBe(
      0,
    );
    expect(computeRequiredCorrectExercisesCount(6, 0)).toBe(0);
    expect(computeRequiredCorrectExercisesCount(6, -10)).toBe(0);
    expect(computeRequiredCorrectExercisesCount(6, Number.NaN)).toBe(0);
  });

  it('evalúa con aritmética exacta si se cumple el umbral mínimo de precisión', () => {
    expect(hasMetLessonAccuracyThreshold(0, 6)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(4, 6)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, 6)).toBe(true);
    expect(hasMetLessonAccuracyThreshold(6, 6)).toBe(true);
    expect(hasMetLessonAccuracyThreshold(2, 3)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(3, 3)).toBe(true);
    expect(hasMetLessonAccuracyThreshold(4, 5)).toBe(true);

    expect(hasMetLessonAccuracyThreshold(-1, 6)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, 0)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, -6)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(Number.NaN, 6)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, Number.NaN)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, 6, 0)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, 6, -80)).toBe(false);
    expect(hasMetLessonAccuracyThreshold(5, 6, Number.POSITIVE_INFINITY)).toBe(
      false,
    );
  });

  it('mantiene retrocompatibilidad de esquemas con filas históricas completadas (< 80 %)', () => {
    const historicalResponse = CompleteLessonResponseSchema.safeParse({
      lesson_id: 'A1-U01-L01',
      lesson_version_id: VERSION_UUID,
      content_version: 1,
      status: 'completed',
      required_exercises_count: 6,
      submitted_exercises_count: 6,
      correct_exercises_count: 3,
      started_at: '2026-12-20T10:00:00.000Z',
      completed_at: '2026-12-20T10:15:00.000Z',
      completed_lesson_version_id: VERSION_UUID,
      completed_content_version: 1,
      already_completed: true,
    });
    expect(historicalResponse.success).toBe(true);

    const historicalRow = LessonProgressRowSchema.safeParse({
      lesson_id: 'A1-U01-L01',
      lesson_version_id: VERSION_UUID,
      content_version: 1,
      status: 'completed',
      required_exercises_count: 6,
      submitted_exercises_count: 6,
      correct_exercises_count: 3,
      started_at: '2026-12-20T10:00:00.000Z',
      last_activity_at: '2026-12-20T10:15:00.000Z',
      completed_at: '2026-12-20T10:15:00.000Z',
      completed_lesson_version_id: VERSION_UUID,
      completed_content_version: 1,
    });
    expect(historicalRow.success).toBe(true);
  });
});
