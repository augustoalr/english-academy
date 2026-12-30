import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  hasMatchingTokenMultiset,
  normalizeExerciseText,
} from '../../src/domain/answerNormalization.ts';
import { hasForbiddenCurriculumKeys } from '../../src/domain/catalog.ts';
import {
  PublicExercisePromptSchema,
  PublicLessonContentSchema,
  PublicUnitSchema,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
  type PublicExercisePrompt,
  type ServerAnswerKey,
} from '../../src/domain/curriculumSchema.ts';
import {
  PublicAssessmentItemSchema,
  UnitAssessmentBlueprintSchema,
  UnitAssessmentGuidedProductiveTaskSchema,
  UnitAssessmentReadingStimulusSchema,
} from '../../src/domain/unitAssessment.ts';

interface RawVocabItem {
  vocab_id: string;
  introduced_at: string;
  uk_form: string | null;
  [key: string]: unknown;
}

interface RawPracticeSection {
  type: 'practice';
  exercises: Array<Record<string, unknown>>;
}

interface RawVocabularySection {
  type: 'vocabulary';
  vocab_refs: string[];
}

interface RawProductionSection {
  type: 'production';
  rubric_self_assessment?: unknown[];
}

interface RawLessonReviewSection {
  type: 'lesson_review';
  smart_review_seed_items: Array<{
    review_item_id: string;
    target_type: string;
    target_ref: string;
    linked_exercise_id: string;
    rationale_es: string;
  }>;
}

type RawLessonSection =
  | RawPracticeSection
  | RawVocabularySection
  | RawProductionSection
  | RawLessonReviewSection
  | { type: string; [key: string]: unknown };

interface RawLesson {
  id: string;
  order: number;
  prerequisites: string[];
  learning_objectives: string[];
  success_criteria: string[];
  skill_tags: string[];
  grammar_tags: string[];
  vocabulary_tags: string[];
  function_tags: string[];
  pronunciation_tags: string[];
  sections: RawLessonSection[];
  [key: string]: unknown;
}

interface RawAssessment {
  assessment_id: string;
  unit_id: string;
  level_id: string;
  content_version: number;
  blueprint: {
    pass_threshold_percent: number;
    objective_item_count: number;
    [key: string]: unknown;
  };
  reading_stimulus: {
    passage_en: string;
    [key: string]: unknown;
  };
  items: Array<Record<string, unknown>>;
  guided_productive_task: {
    task_id: string;
    scored_automatically: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface RawCurriculumPackage {
  schema_version: string;
  content_package_id: string;
  editorial_status: string;
  unit: {
    id: string;
    level_id: string;
    order: number;
    title_en: string;
    title_es: string;
    summary_es: string;
    learning_outcomes: unknown[];
    unit_vocabulary_bank: RawVocabItem[];
    [key: string]: unknown;
  };
  lessons: RawLesson[];
  unit_assessment: RawAssessment;
  server_only_answer_keys: Record<string, unknown>;
}

const CURRICULUM_DIR = path.resolve(process.cwd(), 'docs', 'curriculum');

const EXPECTED_PILOT_PACKAGES = [
  'pilot_A1_U01.json',
  'pilot_A1_U02.json',
  'pilot_A1_U03.json',
  'pilot_A2_U01.json',
  'pilot_A2_U02.json',
  'pilot_A2_U03.json',
  'pilot_B1_U01.json',
  'pilot_B1_U02.json',
  'pilot_B1_U03.json',
] as const;

const STRICT_PEDAGOGICAL_PILOT_PACKAGES = [
  'pilot_A1_U02.json',
  'pilot_A1_U03.json',
  'pilot_A2_U02.json',
  'pilot_A2_U03.json',
  'pilot_B1_U02.json',
  'pilot_B1_U03.json',
] as const;

const ALL_EVALUABLE_EXERCISE_TYPES = [
  'multiple_choice',
  'fill_in_the_blank',
  'word_ordering',
  'matching',
  'sentence_transformation',
  'short_answer',
  'reading_comprehension',
  'true_false',
] as const;

const discoveredPilotFiles = readdirSync(CURRICULUM_DIR)
  .filter((fileName) => /^pilot_.*\.json$/.test(fileName))
  .sort();

function loadCurriculumPackage(fileName: string): RawCurriculumPackage {
  const fullPath = path.join(CURRICULUM_DIR, fileName);
  return JSON.parse(readFileSync(fullPath, 'utf8')) as RawCurriculumPackage;
}

function normalizeAssessmentItemToExercisePrompt(
  item: Record<string, unknown>,
  contentVersion: number,
): Record<string, unknown> {
  const rest = { ...item };
  delete rest.outcome_ref;
  return {
    ...rest,
    mvp_slice_compatible: false,
    content_version: contentVersion,
  };
}

function isExactStringSetEqual(
  actual: readonly string[],
  expected: readonly string[],
): boolean {
  if (actual.length !== expected.length) {
    return false;
  }
  const actualSet = new Set(actual);
  const expectedSet = new Set(expected);
  if (actualSet.size !== expectedSet.size) {
    return false;
  }
  for (const value of expectedSet) {
    if (!actualSet.has(value)) {
      return false;
    }
  }
  return true;
}

describe('Inventario de paquetes curriculares pilot_*.json', () => {
  it('incluye todos los paquetes piloto esperados (A1-U01..U03, A2-U01..U03, B1-U01..U03)', () => {
    for (const expectedFile of EXPECTED_PILOT_PACKAGES) {
      expect(discoveredPilotFiles).toContain(expectedFile);
    }
  });
});

describe.each(discoveredPilotFiles)(
  'Validación estricta del paquete curricular %s',
  (fileName) => {
    const pkg = loadCurriculumPackage(fileName);

    it('mantiene aislamiento estricto de seguridad (0 claves privadas en payloads públicos)', () => {
      expect(hasForbiddenCurriculumKeys(pkg.unit)).toBe(false);
      expect(hasForbiddenCurriculumKeys(pkg.lessons)).toBe(false);
      expect(hasForbiddenCurriculumKeys(pkg.unit_assessment)).toBe(false);

      expect(findForbiddenPublicCurriculumKeys(pkg.unit)).toEqual([]);
      expect(findForbiddenPublicCurriculumKeys(pkg.lessons)).toEqual([]);
      expect(findForbiddenPublicCurriculumKeys(pkg.unit_assessment)).toEqual(
        [],
      );
    });

    it('cumple PublicUnitSchema y coherencia de vocabulario y referencias de lección', () => {
      const unitCandidate = {
        id: pkg.unit.id,
        level_id: pkg.unit.level_id,
        sort_order: pkg.unit.order,
        title_en: pkg.unit.title_en,
        title_es: pkg.unit.title_es,
        summary_es: pkg.unit.summary_es,
        learning_outcomes: pkg.unit.learning_outcomes,
        vocabulary_bank: pkg.unit.unit_vocabulary_bank,
        status: pkg.editorial_status,
      };

      const parsedUnit = PublicUnitSchema.safeParse(unitCandidate);
      expect(
        parsedUnit.success,
        parsedUnit.success ? '' : JSON.stringify(parsedUnit.error.issues),
      ).toBe(true);

      const lessonIds = new Set(pkg.lessons.map((lesson) => lesson.id));
      const vocabIds = new Set(
        pkg.unit.unit_vocabulary_bank.map((item) => item.vocab_id),
      );
      expect(vocabIds.size).toBe(pkg.unit.unit_vocabulary_bank.length);

      for (const vocabItem of pkg.unit.unit_vocabulary_bank) {
        expect(lessonIds.has(vocabItem.introduced_at)).toBe(true);
      }

      const referencedVocabIds = new Set<string>();
      for (const lesson of pkg.lessons) {
        for (const section of lesson.sections) {
          if (section.type === 'vocabulary') {
            const vocabSection = section as RawVocabularySection;
            for (const vocabRef of vocabSection.vocab_refs) {
              expect(vocabIds.has(vocabRef)).toBe(true);
              referencedVocabIds.add(vocabRef);
            }
          }
        }
      }

      expect(referencedVocabIds.size).toBeGreaterThan(0);
    });

    it('cumple PublicLessonContentSchema en las 5 lecciones y progresión encadenada de prerrequisitos', () => {
      expect(pkg.lessons).toHaveLength(5);

      for (let index = 0; index < pkg.lessons.length; index += 1) {
        const lesson = pkg.lessons[index]!;
        expect(lesson.order).toBe(index + 1);

        if (index === 0) {
          expect(
            lesson.prerequisites.some((prereq) =>
              prereq.startsWith(`${pkg.unit.id}-`),
            ),
          ).toBe(false);
        } else {
          const previousLesson = pkg.lessons[index - 1]!;
          expect(lesson.prerequisites).toContain(previousLesson.id);
        }

        const lessonContentCandidate = {
          prerequisites: lesson.prerequisites,
          learning_objectives: lesson.learning_objectives,
          success_criteria: lesson.success_criteria,
          skill_tags: lesson.skill_tags,
          grammar_tags: lesson.grammar_tags,
          vocabulary_tags: lesson.vocabulary_tags,
          function_tags: lesson.function_tags,
          pronunciation_tags: lesson.pronunciation_tags,
          sections: lesson.sections,
        };

        const parsedLesson = PublicLessonContentSchema.safeParse(
          lessonContentCandidate,
        );
        expect(
          parsedLesson.success,
          parsedLesson.success
            ? ''
            : `${lesson.id}: ${JSON.stringify(parsedLesson.error.issues)}`,
        ).toBe(true);
      }
    });

    it('valida los 30 ejercicios de lección, los 10 ítems de evaluación y las 40 claves en server_only_answer_keys', () => {
      const publicExercisesById = new Map<string, PublicExercisePrompt>();
      let lessonExerciseCount = 0;

      for (const lesson of pkg.lessons) {
        for (const section of lesson.sections) {
          if (section.type === 'practice') {
            const practiceSection = section as RawPracticeSection;
            for (const rawExercise of practiceSection.exercises) {
              const parsedPrompt =
                PublicExercisePromptSchema.safeParse(rawExercise);
              expect(
                parsedPrompt.success,
                parsedPrompt.success
                  ? ''
                  : JSON.stringify(parsedPrompt.error.issues),
              ).toBe(true);

              if (parsedPrompt.success) {
                expect(
                  publicExercisesById.has(parsedPrompt.data.exercise_id),
                ).toBe(false);
                publicExercisesById.set(
                  parsedPrompt.data.exercise_id,
                  parsedPrompt.data,
                );
                lessonExerciseCount += 1;
              }
            }
          }
        }
      }

      expect(lessonExerciseCount).toBe(30);
      expect(pkg.unit_assessment.items).toHaveLength(10);

      for (const rawAssessmentItem of pkg.unit_assessment.items) {
        const parsedAssessmentItem =
          PublicAssessmentItemSchema.safeParse(rawAssessmentItem);
        expect(
          parsedAssessmentItem.success,
          parsedAssessmentItem.success
            ? ''
            : JSON.stringify(parsedAssessmentItem.error.issues),
        ).toBe(true);

        const normalizedPrompt = normalizeAssessmentItemToExercisePrompt(
          rawAssessmentItem,
          pkg.unit_assessment.content_version,
        );
        const parsedAsExercisePrompt =
          PublicExercisePromptSchema.safeParse(normalizedPrompt);
        expect(
          parsedAsExercisePrompt.success,
          parsedAsExercisePrompt.success
            ? ''
            : JSON.stringify(parsedAsExercisePrompt.error.issues),
        ).toBe(true);

        if (parsedAsExercisePrompt.success) {
          expect(
            publicExercisesById.has(parsedAsExercisePrompt.data.exercise_id),
          ).toBe(false);
          publicExercisesById.set(
            parsedAsExercisePrompt.data.exercise_id,
            parsedAsExercisePrompt.data,
          );
        }
      }

      expect(publicExercisesById.size).toBe(40);

      const serverKeyEntries = Object.entries(pkg.server_only_answer_keys);
      expect(serverKeyEntries).toHaveLength(40);
      expect(
        isExactStringSetEqual(
          serverKeyEntries.map(([id]) => id),
          [...publicExercisesById.keys()],
        ),
      ).toBe(true);

      for (const [exerciseId, rawKey] of serverKeyEntries) {
        const parsedKey = ServerAnswerKeySchema.safeParse(rawKey);
        expect(
          parsedKey.success,
          parsedKey.success
            ? ''
            : `${exerciseId}: ${JSON.stringify(parsedKey.error.issues)}`,
        ).toBe(true);

        if (!parsedKey.success) {
          continue;
        }

        const key: ServerAnswerKey = parsedKey.data;
        const prompt = publicExercisesById.get(exerciseId)!;
        expect(key.exercise_type).toBe(prompt.type);

        switch (prompt.type) {
          case 'multiple_choice':
          case 'reading_comprehension':
          case 'true_false': {
            if (
              key.exercise_type !== 'multiple_choice' &&
              key.exercise_type !== 'reading_comprehension' &&
              key.exercise_type !== 'true_false'
            ) {
              throw new Error(`Tipo incompatible para ${exerciseId}`);
            }
            const optionIds = new Set(prompt.options.map((opt) => opt.id));
            expect(optionIds.has(key.correct_option_id)).toBe(true);

            if (key.feedback_by_distractor) {
              for (const distractorId of Object.keys(
                key.feedback_by_distractor,
              )) {
                expect(optionIds.has(distractorId)).toBe(true);
                expect(distractorId).not.toBe(key.correct_option_id);
              }
            }
            break;
          }

          case 'fill_in_the_blank':
          case 'sentence_transformation':
          case 'short_answer': {
            if (
              key.exercise_type !== 'fill_in_the_blank' &&
              key.exercise_type !== 'sentence_transformation' &&
              key.exercise_type !== 'short_answer'
            ) {
              throw new Error(`Tipo incompatible para ${exerciseId}`);
            }
            const normalizedExpected = normalizeExerciseText(
              key.expected_answer,
              key.normalization_rules,
            );
            const normalizedAccepted = key.accepted_answers.map((answer) =>
              normalizeExerciseText(answer, key.normalization_rules),
            );
            expect(normalizedAccepted).toContain(normalizedExpected);
            break;
          }

          case 'word_ordering': {
            if (key.exercise_type !== 'word_ordering') {
              throw new Error(`Tipo incompatible para ${exerciseId}`);
            }
            expect(
              hasMatchingTokenMultiset(prompt.tokens, key.expected_token_order),
            ).toBe(true);

            const normalizedJoined = normalizeExerciseText(
              key.expected_token_order.join(' '),
              key.normalization_rules,
            );
            const normalizedAccepted = key.accepted_answers.map((answer) =>
              normalizeExerciseText(answer, key.normalization_rules),
            );
            expect(normalizedAccepted).toContain(normalizedJoined);
            break;
          }

          case 'matching': {
            if (key.exercise_type !== 'matching') {
              throw new Error(`Tipo incompatible para ${exerciseId}`);
            }
            const leftIds = prompt.left_items.map((item) => item.id);
            const rightIds = prompt.right_items.map((item) => item.id);
            const pairKeys = Object.keys(key.expected_pairs);
            const pairValues = Object.values(key.expected_pairs);

            expect(leftIds.length).toBe(rightIds.length);
            expect(isExactStringSetEqual(pairKeys, leftIds)).toBe(true);
            expect(isExactStringSetEqual(pairValues, rightIds)).toBe(true);
            break;
          }
        }
      }
    });

    it('tiene exactamente 9 ítems de Smart Review coherentes y una evaluación de unidad válida', () => {
      const seenReviewIds = new Set<string>();
      const expectedPrefix = `REV-${pkg.unit.id}-`;

      for (const lesson of pkg.lessons) {
        const lessonExerciseIds = new Set<string>();
        for (const section of lesson.sections) {
          if (section.type === 'practice') {
            const practiceSection = section as RawPracticeSection;
            for (const exercise of practiceSection.exercises) {
              if (typeof exercise.exercise_id === 'string') {
                lessonExerciseIds.add(exercise.exercise_id);
              }
            }
          }
        }

        for (const section of lesson.sections) {
          if (section.type === 'lesson_review') {
            const reviewSection = section as RawLessonReviewSection;
            for (const reviewItem of reviewSection.smart_review_seed_items) {
              expect(reviewItem.review_item_id.startsWith(expectedPrefix)).toBe(
                true,
              );
              expect(seenReviewIds.has(reviewItem.review_item_id)).toBe(false);
              seenReviewIds.add(reviewItem.review_item_id);
              expect(lessonExerciseIds.has(reviewItem.linked_exercise_id)).toBe(
                true,
              );
            }
          }
        }
      }

      expect(seenReviewIds.size).toBe(9);

      const parsedBlueprint = UnitAssessmentBlueprintSchema.safeParse(
        pkg.unit_assessment.blueprint,
      );
      expect(
        parsedBlueprint.success,
        parsedBlueprint.success
          ? ''
          : JSON.stringify(parsedBlueprint.error.issues),
      ).toBe(true);

      const parsedStimulus = UnitAssessmentReadingStimulusSchema.safeParse(
        pkg.unit_assessment.reading_stimulus,
      );
      expect(
        parsedStimulus.success,
        parsedStimulus.success
          ? ''
          : JSON.stringify(parsedStimulus.error.issues),
      ).toBe(true);

      const parsedTask = UnitAssessmentGuidedProductiveTaskSchema.safeParse(
        pkg.unit_assessment.guided_productive_task,
      );
      expect(
        parsedTask.success,
        parsedTask.success ? '' : JSON.stringify(parsedTask.error.issues),
      ).toBe(true);

      expect(
        pkg.unit_assessment.guided_productive_task.scored_automatically,
      ).toBe(false);
      expect(pkg.unit_assessment.blueprint.pass_threshold_percent).toBe(80);
      expect(pkg.unit_assessment.reading_stimulus.passage_en.trim().length).toBeGreaterThan(
        0,
      );
    });
  },
);

describe.each(STRICT_PEDAGOGICAL_PILOT_PACKAGES)(
  'Criterios pedagógicos estrictos del paquete curricular (%s)',
  (fileName) => {
    const pkg = loadCurriculumPackage(fileName);

    it('incluye 4 learning_outcomes, cubre los 8 tipos evaluables, respeta puntos (2 en matching, 1 en el resto), incluye >= 3 variantes UK reales y referencia el 100 % del vocabulario', () => {
      expect(pkg.unit.learning_outcomes).toHaveLength(4);

      const coveredTypes = new Set<string>();
      const referencedVocabIds = new Set<string>();

      for (const lesson of pkg.lessons) {
        for (const section of lesson.sections) {
          if (section.type === 'practice') {
            const practiceSection = section as RawPracticeSection;
            for (const exercise of practiceSection.exercises) {
              if (typeof exercise.type === 'string') {
                coveredTypes.add(exercise.type);
                const expectedPoints = exercise.type === 'matching' ? 2 : 1;
                expect(exercise.points).toBe(expectedPoints);
              }
            }
          }
          if (section.type === 'vocabulary') {
            const vocabSection = section as RawVocabularySection;
            for (const vocabRef of vocabSection.vocab_refs) {
              referencedVocabIds.add(vocabRef);
            }
          }
        }
      }

      for (const assessmentItem of pkg.unit_assessment.items) {
        const expectedPoints = assessmentItem.type === 'matching' ? 2 : 1;
        expect(assessmentItem.points).toBe(expectedPoints);
      }

      for (const expectedType of ALL_EVALUABLE_EXERCISE_TYPES) {
        expect(coveredTypes.has(expectedType)).toBe(true);
      }

      const ukVariantItems = pkg.unit.unit_vocabulary_bank.filter(
        (item) => item.uk_form !== null && item.uk_form.trim().length > 0,
      );
      expect(ukVariantItems.length).toBeGreaterThanOrEqual(3);

      if (fileName !== 'pilot_A1_U02.json') {
        for (const item of ukVariantItems) {
          expect(item.uk_form).not.toMatch(/[()]/);
        }
      }

      expect(pkg.unit.unit_vocabulary_bank.length).toBeGreaterThanOrEqual(15);
      expect(pkg.unit.unit_vocabulary_bank.length).toBeLessThanOrEqual(16);
      for (const item of pkg.unit.unit_vocabulary_bank) {
        expect(referencedVocabIds.has(item.vocab_id)).toBe(true);
      }
    });

    it('incluye reading + listening en L04, rubric_self_assessment en L05, evidence_span en lectura y feedback para todos los distractores', () => {
      expect(pkg.lessons[0]!.prerequisites).toEqual([]);

      const lesson4 = pkg.lessons[3]!;
      const lesson4Types = new Set(
        lesson4.sections.map((section) => section.type),
      );
      expect(lesson4Types.has('reading')).toBe(true);
      expect(lesson4Types.has('listening')).toBe(true);

      const lesson5 = pkg.lessons[4]!;
      const lesson5Production = lesson5.sections.find(
        (section) => section.type === 'production',
      ) as RawProductionSection | undefined;
      expect(lesson5Production).toBeDefined();
      expect(lesson5Production?.rubric_self_assessment?.length).toBeGreaterThan(
        0,
      );

      const allPrompts: Array<Record<string, unknown>> = [];
      for (const lesson of pkg.lessons) {
        for (const section of lesson.sections) {
          if (section.type === 'practice') {
            allPrompts.push(...(section as RawPracticeSection).exercises);
          }
        }
      }
      allPrompts.push(...pkg.unit_assessment.items);

      const lesson4Prefix = `${pkg.unit.id}-L04-`;
      for (const prompt of allPrompts) {
        const exerciseId = String(prompt.exercise_id);
        const parsedKey = ServerAnswerKeySchema.parse(
          pkg.server_only_answer_keys[exerciseId],
        );

        if (
          parsedKey.exercise_type === 'multiple_choice' ||
          parsedKey.exercise_type === 'reading_comprehension' ||
          parsedKey.exercise_type === 'true_false'
        ) {
          const options = prompt.options as Array<{ id: string }>;
          const distractorIds = options
            .map((option) => option.id)
            .filter((id) => id !== parsedKey.correct_option_id);

          expect(parsedKey.feedback_by_distractor).toBeDefined();
          for (const distractorId of distractorIds) {
            expect(
              parsedKey.feedback_by_distractor?.[distractorId],
            ).toBeTruthy();
          }
        }

        if (
          parsedKey.exercise_type === 'reading_comprehension' ||
          parsedKey.exercise_type === 'true_false' ||
          exerciseId.startsWith(lesson4Prefix)
        ) {
          expect(parsedKey.evidence_span).toBeTruthy();
        }
      }
    });

    it('mantiene descripciones anti-spoiler en los 9 ítems de Smart Review (sin revelar la respuesta esperada)', () => {
      for (const lesson of pkg.lessons) {
        for (const section of lesson.sections) {
          if (section.type !== 'lesson_review') {
            continue;
          }
          const reviewSection = section as RawLessonReviewSection;
          for (const reviewItem of reviewSection.smart_review_seed_items) {
            const parsedKey = ServerAnswerKeySchema.parse(
              pkg.server_only_answer_keys[reviewItem.linked_exercise_id],
            );
            if ('expected_answer' in parsedKey) {
              const answerToken = parsedKey.expected_answer
                .trim()
                .toLowerCase();
              const rationaleLower = reviewItem.rationale_es.toLowerCase();
              const escapedAnswer = answerToken.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&',
              );
              const wholeTokenPattern = new RegExp(
                `(^|[^a-z0-9])${escapedAnswer}($|[^a-z0-9])`,
              );
              expect(wholeTokenPattern.test(rationaleLower)).toBe(false);
            }
          }
        }
      }
    });
  },
);
