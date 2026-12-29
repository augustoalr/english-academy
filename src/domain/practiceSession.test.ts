import { describe, expect, it } from 'vitest';
import { MAX_FILL_IN_THE_BLANK_LENGTH } from './exerciseAttempt';
import type { PublishedLessonExercise } from './lessonPlayer';
import {
  assignMatchingDraftPair,
  buildPracticeSubmissionInput,
  evaluatePracticeRound,
  validatePracticeBatch,
  type PracticeDraftResponse,
} from './practiceSession';

const UUID_BASE = '20000000-0000-4000-8000-00000000010';

function makeExercise(
  index: number,
  prompt: PublishedLessonExercise['prompt'],
): PublishedLessonExercise {
  return {
    exerciseId: prompt.exercise_id,
    exerciseVersionId: `${UUID_BASE}${index}`,
    sortOrder: index,
    versionNumber: 1,
    points: 1,
    prompt,
  };
}

const mcExercise = makeExercise(1, {
  exercise_id: 'EX-MC',
  type: 'multiple_choice',
  mvp_slice_compatible: true,
  instruction_es: 'Elige la opción correcta.',
  prompt: '_____, I am Ana.',
  options: [
    { id: 'a', text: 'Hello' },
    { id: 'b', text: 'Goodbye' },
  ],
  skill_tags: ['reading'],
  grammar_tags: ['greetings'],
  vocabulary_tags: ['hello'],
  difficulty: 'easy',
  points: 1,
  content_version: 1,
});

const readingExercise = makeExercise(2, {
  exercise_id: 'EX-RC',
  type: 'reading_comprehension',
  mvp_slice_compatible: true,
  instruction_es: 'Responde según el texto.',
  prompt: 'Where is Mateo from?',
  options: [
    { id: 'a', text: 'Peru' },
    { id: 'b', text: 'Chile' },
  ],
  skill_tags: ['reading'],
  grammar_tags: ['be'],
  vocabulary_tags: ['countries'],
  difficulty: 'easy',
  points: 1,
  content_version: 1,
});

const trueFalseExercise = makeExercise(3, {
  exercise_id: 'EX-TF',
  type: 'true_false',
  mvp_slice_compatible: false,
  instruction_es: 'Indica verdadero o falso.',
  prompt: 'Mei is a nurse.',
  options: [
    { id: 'true', text: 'True' },
    { id: 'false', text: 'False' },
  ],
  skill_tags: ['reading'],
  grammar_tags: ['be'],
  vocabulary_tags: ['jobs'],
  difficulty: 'easy',
  points: 1,
  content_version: 1,
});

const fitbExercise = makeExercise(4, {
  exercise_id: 'EX-FITB',
  type: 'fill_in_the_blank',
  mvp_slice_compatible: true,
  instruction_es: 'Completa el espacio.',
  prompt: 'Escribe el verbo:',
  stimulus: 'I ___ a student.',
  input_hint_es: 'Una palabra.',
  skill_tags: ['writing'],
  grammar_tags: ['be'],
  vocabulary_tags: ['student'],
  difficulty: 'easy',
  points: 1,
  content_version: 1,
});

const transformationExercise = makeExercise(5, {
  exercise_id: 'EX-ST',
  type: 'sentence_transformation',
  mvp_slice_compatible: false,
  instruction_es: 'Reescribe en negativa.',
  prompt: 'Pasa a negativa:',
  stimulus: 'She is a doctor.',
  input_hint_es: 'Usa forma completa o contracción.',
  skill_tags: ['writing'],
  grammar_tags: ['be'],
  vocabulary_tags: ['jobs'],
  difficulty: 'medium',
  points: 1,
  content_version: 1,
});

const shortAnswerExercise = makeExercise(6, {
  exercise_id: 'EX-SA',
  type: 'short_answer',
  mvp_slice_compatible: false,
  instruction_es: 'Responde en forma corta.',
  prompt: 'Responde que no:',
  stimulus: 'Is he a teacher? — ___',
  input_hint_es: 'Usa he.',
  skill_tags: ['writing'],
  grammar_tags: ['be'],
  vocabulary_tags: ['jobs'],
  difficulty: 'medium',
  points: 1,
  content_version: 1,
});

const wordOrderingExercise = makeExercise(7, {
  exercise_id: 'EX-WO',
  type: 'word_ordering',
  mvp_slice_compatible: true,
  instruction_es: 'Ordena las palabras.',
  prompt: 'Forma la oración:',
  tokens: ['Nice', 'to', 'meet', 'you'],
  skill_tags: ['writing'],
  grammar_tags: ['greetings'],
  vocabulary_tags: ['nice'],
  difficulty: 'easy',
  points: 1,
  content_version: 1,
});

const matchingExercise = makeExercise(8, {
  exercise_id: 'EX-MT',
  type: 'matching',
  mvp_slice_compatible: false,
  instruction_es: 'Empareja.',
  prompt: 'Une las frases:',
  left_items: [
    { id: 'L1', text: 'Hello' },
    { id: 'L2', text: 'Goodbye' },
  ],
  right_items: [
    { id: 'R1', text: 'Adiós' },
    { id: 'R2', text: 'Hola' },
  ],
  skill_tags: ['vocabulary'],
  grammar_tags: ['greetings'],
  vocabulary_tags: ['hello'],
  difficulty: 'easy',
  points: 1,
  content_version: 1,
});

describe('practiceSession domain', () => {
  describe('buildPracticeSubmissionInput', () => {
    it('builds valid inputs for all 8 exercise types', () => {
      expect(
        buildPracticeSubmissionInput(mcExercise, {
          kind: 'choice',
          selectedOptionId: 'a',
        }),
      ).toEqual({
        exerciseVersionId: mcExercise.exerciseVersionId,
        exerciseType: 'multiple_choice',
        response: { selected_option_id: 'a' },
      });

      expect(
        buildPracticeSubmissionInput(readingExercise, {
          kind: 'choice',
          selectedOptionId: 'b',
        }),
      ).toEqual({
        exerciseVersionId: readingExercise.exerciseVersionId,
        exerciseType: 'reading_comprehension',
        response: { selected_option_id: 'b' },
      });

      expect(
        buildPracticeSubmissionInput(trueFalseExercise, {
          kind: 'choice',
          selectedOptionId: 'true',
        }),
      ).toEqual({
        exerciseVersionId: trueFalseExercise.exerciseVersionId,
        exerciseType: 'true_false',
        response: { selected_option_id: 'true' },
      });

      expect(
        buildPracticeSubmissionInput(fitbExercise, {
          kind: 'text',
          text: '  am \u00A0 ',
        }),
      ).toEqual({
        exerciseVersionId: fitbExercise.exerciseVersionId,
        exerciseType: 'fill_in_the_blank',
        response: { text: 'am' },
      });

      expect(
        buildPracticeSubmissionInput(transformationExercise, {
          kind: 'text',
          text: "She isn't a doctor.",
        }),
      ).toEqual({
        exerciseVersionId: transformationExercise.exerciseVersionId,
        exerciseType: 'sentence_transformation',
        response: { text: "She isn't a doctor." },
      });

      expect(
        buildPracticeSubmissionInput(shortAnswerExercise, {
          kind: 'text',
          text: "No, he isn't.",
        }),
      ).toEqual({
        exerciseVersionId: shortAnswerExercise.exerciseVersionId,
        exerciseType: 'short_answer',
        response: { text: "No, he isn't." },
      });

      expect(
        buildPracticeSubmissionInput(wordOrderingExercise, {
          kind: 'word_ordering',
          selectedIndices: [0, 1, 2, 3],
        }),
      ).toEqual({
        exerciseVersionId: wordOrderingExercise.exerciseVersionId,
        exerciseType: 'word_ordering',
        response: { ordered_tokens: ['Nice', 'to', 'meet', 'you'] },
      });

      expect(
        buildPracticeSubmissionInput(matchingExercise, {
          kind: 'matching',
          pairs: { L1: 'R2', L2: 'R1' },
        }),
      ).toEqual({
        exerciseVersionId: matchingExercise.exerciseVersionId,
        exerciseType: 'matching',
        response: { pairs: { L1: 'R2', L2: 'R1' } },
      });
    });

    it('rejects missing, wrong-kind, incomplete, duplicate or oversized drafts', () => {
      expect(buildPracticeSubmissionInput(mcExercise, undefined)).toBeNull();
      expect(
        buildPracticeSubmissionInput(mcExercise, {
          kind: 'choice',
          selectedOptionId: 'z',
        }),
      ).toBeNull();
      expect(
        buildPracticeSubmissionInput(mcExercise, {
          kind: 'text',
          text: 'a',
        }),
      ).toBeNull();

      expect(
        buildPracticeSubmissionInput(fitbExercise, {
          kind: 'text',
          text: '   \u00A0  ',
        }),
      ).toBeNull();
      expect(
        buildPracticeSubmissionInput(fitbExercise, {
          kind: 'text',
          text: 'a'.repeat(MAX_FILL_IN_THE_BLANK_LENGTH + 1),
        }),
      ).toBeNull();

      expect(
        buildPracticeSubmissionInput(wordOrderingExercise, {
          kind: 'word_ordering',
          selectedIndices: [0, 1, 2],
        }),
      ).toBeNull();
      expect(
        buildPracticeSubmissionInput(wordOrderingExercise, {
          kind: 'word_ordering',
          selectedIndices: [0, 0, 2, 3],
        }),
      ).toBeNull();

      expect(
        buildPracticeSubmissionInput(matchingExercise, {
          kind: 'matching',
          pairs: { L1: 'R2' },
        }),
      ).toBeNull();
      expect(
        buildPracticeSubmissionInput(matchingExercise, {
          kind: 'matching',
          pairs: { L1: 'R2', L2: 'R2' },
        }),
      ).toBeNull();
      expect(
        buildPracticeSubmissionInput(matchingExercise, {
          kind: 'matching',
          pairs: { L1: 'R2', L2: 'R99' },
        }),
      ).toBeNull();
    });
  });

  describe('validatePracticeBatch', () => {
    it('detects missing exercises when none are locked', () => {
      const drafts: Readonly<Record<string, PracticeDraftResponse>> = {
        'EX-MC': { kind: 'choice', selectedOptionId: 'a' },
      };

      const result = validatePracticeBatch(
        [mcExercise, fitbExercise, wordOrderingExercise],
        drafts,
        new Set(),
      );

      expect(result).toEqual({
        valid: false,
        missingExerciseIds: ['EX-FITB', 'EX-WO'],
      });
    });

    it('omits lockedCorrectIds and validates only remaining exercises', () => {
      const drafts: Readonly<Record<string, PracticeDraftResponse>> = {
        'EX-FITB': { kind: 'text', text: 'am' },
      };

      const result = validatePracticeBatch(
        [mcExercise, fitbExercise, wordOrderingExercise],
        drafts,
        new Set(['EX-MC', 'EX-WO']),
      );

      expect(result).toEqual({
        valid: true,
        submissions: [
          {
            exerciseId: 'EX-FITB',
            input: {
              exerciseVersionId: fitbExercise.exerciseVersionId,
              exerciseType: 'fill_in_the_blank',
              response: { text: 'am' },
            },
          },
        ],
      });
    });
  });

  describe('evaluatePracticeRound', () => {
    it('tracks 1 failure (no restart), 2 consecutive failures (recommend restart), and resets on pass', () => {
      const round1 = evaluatePracticeRound({
        totalExercisesCount: 5,
        correctExerciseIds: new Set(['EX1', 'EX2']),
        previousConsecutiveFailedRounds: 0,
      });
      expect(round1).toEqual({
        totalCount: 5,
        correctCount: 2,
        requiredCorrectCount: 4,
        passed: false,
        consecutiveFailedRounds: 1,
        shouldRecommendRestart: false,
      });

      const round2 = evaluatePracticeRound({
        totalExercisesCount: 5,
        correctExerciseIds: new Set(['EX1', 'EX2', 'EX3']),
        previousConsecutiveFailedRounds: round1.consecutiveFailedRounds,
      });
      expect(round2).toEqual({
        totalCount: 5,
        correctCount: 3,
        requiredCorrectCount: 4,
        passed: false,
        consecutiveFailedRounds: 2,
        shouldRecommendRestart: true,
      });

      const round3 = evaluatePracticeRound({
        totalExercisesCount: 5,
        correctExerciseIds: new Set(['EX1', 'EX2', 'EX3', 'EX4']),
        previousConsecutiveFailedRounds: round2.consecutiveFailedRounds,
      });
      expect(round3).toEqual({
        totalCount: 5,
        correctCount: 4,
        requiredCorrectCount: 4,
        passed: true,
        consecutiveFailedRounds: 0,
        shouldRecommendRestart: false,
      });
    });
  });

  describe('assignMatchingDraftPair', () => {
    it('enforces 1-to-1 reassignment immutably', () => {
      const step1 = assignMatchingDraftPair({}, 'L1', 'R1');
      expect(step1).toEqual({ L1: 'R1' });

      const step2 = assignMatchingDraftPair(step1, 'L2', 'R1');
      expect(step2).toEqual({ L2: 'R1' });
      expect(step1).toEqual({ L1: 'R1' });

      const step3 = assignMatchingDraftPair(step2, 'L2', '');
      expect(step3).toEqual({});
    });
  });
});
