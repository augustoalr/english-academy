import { describe, expect, it } from 'vitest';
import {
  computeIsLessonLocked,
  computeIsLevelUnlocked,
  type LevelPrerequisiteRule,
} from './catalog';

const LEVEL_RULES: readonly LevelPrerequisiteRule[] = [
  {
    levelId: 'A2',
    prerequisiteLevelId: 'A1',
    requiredAssessmentId: 'A1-U01-ASSESS',
  },
  {
    levelId: 'B1',
    prerequisiteLevelId: 'A2',
    requiredAssessmentId: 'A2-U01-ASSESS',
  },
];

describe('domain/catalog — computeIsLevelUnlocked y computeIsLessonLocked (T-27)', () => {
  it('mantiene A1 desbloqueado sin prerrequisitos y bloquea A2 y B1 sin evaluaciones aprobadas', () => {
    const emptyPassed = new Set<string>();
    expect(computeIsLevelUnlocked('A1', LEVEL_RULES, emptyPassed)).toBe(true);
    expect(computeIsLevelUnlocked('A2', LEVEL_RULES, emptyPassed)).toBe(false);
    expect(computeIsLevelUnlocked('B1', LEVEL_RULES, emptyPassed)).toBe(false);
  });

  it('desbloquea A2 al aprobar A1-U01-ASSESS y B1 al aprobar A2-U01-ASSESS', () => {
    const passedA1 = new Set<string>(['A1-U01-ASSESS']);
    expect(computeIsLevelUnlocked('A2', LEVEL_RULES, passedA1)).toBe(true);
    expect(computeIsLevelUnlocked('B1', LEVEL_RULES, passedA1)).toBe(false);

    const passedA1AndA2 = new Set<string>(['A1-U01-ASSESS', 'A2-U01-ASSESS']);
    expect(computeIsLevelUnlocked('A2', LEVEL_RULES, passedA1AndA2)).toBe(true);
    expect(computeIsLevelUnlocked('B1', LEVEL_RULES, passedA1AndA2)).toBe(true);
  });

  it('conserva desbloqueado un nivel con progreso histórico aunque falte la evaluación previa', () => {
    const emptyPassed = new Set<string>();
    const historical = new Set<'A1' | 'A2' | 'B1'>(['A2']);
    expect(
      computeIsLevelUnlocked('A2', LEVEL_RULES, emptyPassed, historical),
    ).toBe(true);
    expect(
      computeIsLevelUnlocked('B1', LEVEL_RULES, emptyPassed, historical),
    ).toBe(false);
  });

  it('respeta el invariante de repaso permanente en computeIsLessonLocked', () => {
    const completed = new Set<string>(['A1-U01-L02']);
    expect(
      computeIsLessonLocked(['A1-U01-L01'], completed, 'A1-U01-L02'),
    ).toBe(false);
    expect(
      computeIsLessonLocked(['A1-U01-L01'], new Set<string>(), 'A1-U01-L02'),
    ).toBe(true);
  });
});
