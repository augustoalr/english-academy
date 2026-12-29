import { describe, expect, it } from 'vitest';
import {
  appendTokenIndex,
  canSubmitWordOrdering,
  countProductionChecklistItems,
  deriveFeedbackTone,
  evaluateProductionSectionGate,
  MIN_PRODUCTION_DRAFT_CHARS,
  MIN_PRODUCTION_DRAFT_WORDS,
  moveSelectedToken,
  removeTokenPosition,
  summarizePriorAttempts,
} from './lessonPlayer';

describe('lessonPlayer domain helpers', () => {
  it('derives feedback tone for correct, first incorrect, and repeated incorrect attempts', () => {
    expect(deriveFeedbackTone(true, 0)).toBe('correct');
    expect(deriveFeedbackTone(true, 3)).toBe('correct');
    expect(deriveFeedbackTone(false, 1)).toBe('almost');
    expect(deriveFeedbackTone(false, 2)).toBe('review_point');
    expect(deriveFeedbackTone(false, 5)).toBe('review_point');
  });

  it('summarizes prior attempts keeping the latest chronological submission and total count', () => {
    const summary = summarizePriorAttempts([
      {
        exercise_id: 'EX01',
        exercise_version_id: 'v1',
        is_correct: false,
        outcome: 'incorrect',
        score: 0,
        max_score: 10,
        feedback_es: 'Primer intento',
        submitted_at: '2026-12-17T10:00:00.000Z',
      },
      {
        exercise_id: 'EX01',
        exercise_version_id: 'v1',
        is_correct: true,
        outcome: 'correct',
        score: 10,
        max_score: 10,
        feedback_es: 'Segundo intento correcto',
        submitted_at: '2026-12-17T10:05:00.000Z',
      },
      {
        exercise_id: 'EX02',
        exercise_version_id: 'v2',
        is_correct: false,
        outcome: 'incorrect',
        score: 0,
        max_score: 10,
        feedback_es: 'Revisa el verbo',
        submitted_at: '2026-12-17T10:02:00.000Z',
      },
    ]);

    expect(summary.EX01).toEqual({
      exerciseId: 'EX01',
      exerciseVersionId: 'v1',
      isCorrect: true,
      hasEverBeenCorrect: true,
      outcome: 'correct',
      score: 10,
      maxScore: 10,
      feedbackEs: 'Segundo intento correcto',
      submittedAt: '2026-12-17T10:05:00.000Z',
      attemptsCount: 2,
    });
    expect(summary.EX02?.attemptsCount).toBe(1);
    expect(summary.EX02?.isCorrect).toBe(false);
    expect(summary.EX02?.hasEverBeenCorrect).toBe(false);
  });

  it('tracks hasEverBeenCorrect as true even if a later attempt is incorrect', () => {
    const summary = summarizePriorAttempts([
      {
        exercise_id: 'EX01',
        exercise_version_id: 'v1',
        is_correct: true,
        outcome: 'correct',
        score: 10,
        max_score: 10,
        feedback_es: 'Primer intento correcto',
        submitted_at: '2026-12-17T10:00:00.000Z',
      },
      {
        exercise_id: 'EX01',
        exercise_version_id: 'v1',
        is_correct: false,
        outcome: 'incorrect',
        score: 0,
        max_score: 10,
        feedback_es: 'Segundo intento incorrecto',
        submitted_at: '2026-12-17T10:05:00.000Z',
      },
    ]);

    expect(summary.EX01).toEqual({
      exerciseId: 'EX01',
      exerciseVersionId: 'v1',
      isCorrect: false,
      hasEverBeenCorrect: true,
      outcome: 'incorrect',
      score: 0,
      maxScore: 10,
      feedbackEs: 'Segundo intento incorrecto',
      submittedAt: '2026-12-17T10:05:00.000Z',
      attemptsCount: 2,
    });
  });

  it('validates word ordering completeness and supports duplicate tokens by index', () => {
    const tokens = ['I', 'am', 'I', 'happy'];
    expect(canSubmitWordOrdering(tokens, [0, 1, 2])).toBe(false);
    expect(canSubmitWordOrdering(tokens, [0, 1, 2, 2])).toBe(false);
    expect(canSubmitWordOrdering(tokens, [0, 1, 2, 3])).toBe(true);

    let selected: readonly number[] = [];
    selected = appendTokenIndex(selected, 0, tokens.length);
    selected = appendTokenIndex(selected, 2, tokens.length);
    selected = appendTokenIndex(selected, 2, tokens.length); // ignored duplicate index
    expect(selected).toEqual([0, 2]);

    selected = moveSelectedToken(selected, 1, 'left');
    expect(selected).toEqual([2, 0]);

    selected = moveSelectedToken(selected, 0, 'right');
    expect(selected).toEqual([0, 2]);

    selected = removeTokenPosition(selected, 0);
    expect(selected).toEqual([2]);
  });

  it('evaluates production section gate across empty, whitespace/NBSP, short, partial checklist, complete, and zero-checklist cases', () => {
    expect(MIN_PRODUCTION_DRAFT_CHARS).toBe(20);
    expect(MIN_PRODUCTION_DRAFT_WORDS).toBe(4);

    // Vacío
    expect(
      evaluateProductionSectionGate({
        draft: '',
        checkedIndices: new Set(),
        totalChecklistCount: 2,
      }),
    ).toEqual({
      charCount: 0,
      wordCount: 0,
      minChars: 20,
      minWords: 4,
      hasEnoughText: false,
      checkedCount: 0,
      totalChecklistCount: 2,
      hasAllChecklistChecked: false,
      isComplete: false,
    });

    // Solo espacios ASCII y NBSP (más de 20 caracteres crudos, 0 útiles)
    expect(
      evaluateProductionSectionGate({
        draft: '     \u00A0\u00A0\u00A0\t\n   \u00A0\u00A0\u00A0     ',
        checkedIndices: new Set([0, 1]),
        totalChecklistCount: 2,
      }),
    ).toMatchObject({
      charCount: 0,
      wordCount: 0,
      hasEnoughText: false,
      checkedCount: 2,
      hasAllChecklistChecked: true,
      isComplete: false,
    });

    // Texto largo de 1 sola palabra (>= 20 chars pero wordCount = 1)
    expect(
      evaluateProductionSectionGate({
        draft: 'supercalifragilisticexpialidocious',
        checkedIndices: new Set([0, 1]),
        totalChecklistCount: 2,
      }),
    ).toMatchObject({
      charCount: 34,
      wordCount: 1,
      hasEnoughText: false,
      isComplete: false,
    });

    // 4 palabras muy cortas (< 20 chars tras colapsar espacios/NBSP)
    expect(
      evaluateProductionSectionGate({
        draft: '  I\u00A0\u00A0am   a   man  ',
        checkedIndices: new Set([0, 1]),
        totalChecklistCount: 2,
      }),
    ).toMatchObject({
      charCount: 10,
      wordCount: 4,
      hasEnoughText: false,
      isComplete: false,
    });

    // Texto válido sin todas las casillas marcadas (ignora índices fuera de rango o no enteros)
    expect(
      evaluateProductionSectionGate({
        draft: 'Hello, my name is Ana and I am from Colombia.',
        checkedIndices: new Set([0, -1, 5, 1.5]),
        totalChecklistCount: 2,
      }),
    ).toMatchObject({
      hasEnoughText: true,
      checkedCount: 1,
      totalChecklistCount: 2,
      hasAllChecklistChecked: false,
      isComplete: false,
    });

    // Texto válido + todas las casillas marcadas
    expect(
      evaluateProductionSectionGate({
        draft: '  Hello,   my\u00A0name is Ana.  ',
        checkedIndices: new Set([0, 1]),
        totalChecklistCount: 2,
      }),
    ).toMatchObject({
      charCount: 22,
      wordCount: 5,
      hasEnoughText: true,
      checkedCount: 2,
      totalChecklistCount: 2,
      hasAllChecklistChecked: true,
      isComplete: true,
    });

    // Sección sin casillas (totalChecklistCount = 0)
    expect(
      evaluateProductionSectionGate({
        draft: 'Hi, I live in Bogota and study English.',
        checkedIndices: new Set(),
        totalChecklistCount: 0,
      }),
    ).toMatchObject({
      hasEnoughText: true,
      checkedCount: 0,
      totalChecklistCount: 0,
      hasAllChecklistChecked: true,
      isComplete: true,
    });

    expect(
      countProductionChecklistItems({
        self_assessment_checklist_es: ['a', 'b'],
        rubric_self_assessment: ['c'],
      }),
    ).toBe(3);
  });
});
