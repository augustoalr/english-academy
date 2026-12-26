import type { PublicExercisePrompt } from '../../../domain/curriculumSchema';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../../domain/exerciseAttempt';
import type { PriorExerciseAttemptSummary } from '../../../domain/lessonPlayer';
import { FillInTheBlankExercise } from './FillInTheBlankExercise';
import { MatchingExercise } from './MatchingExercise';
import { MultipleChoiceExercise } from './MultipleChoiceExercise';
import { WordOrderingExercise } from './WordOrderingExercise';

export interface ExerciseRendererProps {
  readonly exerciseVersionId: string;
  readonly prompt: PublicExercisePrompt;
  readonly priorAttempt?: PriorExerciseAttemptSummary;
  readonly onSubmitAttempt: (
    input: ExerciseSubmissionInput,
  ) => Promise<{
    readonly ok: boolean;
    readonly data?: SubmitAttemptResponse;
    readonly errorCode?: AttemptErrorCode;
  }>;
}

export function ExerciseRenderer({
  exerciseVersionId,
  prompt,
  priorAttempt,
  onSubmitAttempt,
}: ExerciseRendererProps) {
  switch (prompt.type) {
    case 'multiple_choice':
    case 'reading_comprehension':
    case 'true_false':
      return (
        <MultipleChoiceExercise
          exerciseVersionId={exerciseVersionId}
          prompt={prompt}
          priorAttempt={priorAttempt}
          onSubmitAttempt={onSubmitAttempt}
        />
      );

    case 'fill_in_the_blank':
    case 'sentence_transformation':
    case 'short_answer':
      return (
        <FillInTheBlankExercise
          exerciseVersionId={exerciseVersionId}
          prompt={prompt}
          priorAttempt={priorAttempt}
          onSubmitAttempt={onSubmitAttempt}
        />
      );

    case 'word_ordering':
      return (
        <WordOrderingExercise
          exerciseVersionId={exerciseVersionId}
          prompt={prompt}
          priorAttempt={priorAttempt}
          onSubmitAttempt={onSubmitAttempt}
        />
      );

    case 'matching':
      return (
        <MatchingExercise
          exerciseVersionId={exerciseVersionId}
          prompt={prompt}
          priorAttempt={priorAttempt}
          onSubmitAttempt={onSubmitAttempt}
        />
      );
  }
}
