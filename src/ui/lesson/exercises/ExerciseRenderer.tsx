import type { PublicExercisePrompt } from '../../../domain/curriculumSchema';
import type {
  AttemptErrorCode,
  ExerciseSubmissionInput,
  SubmitAttemptResponse,
} from '../../../domain/exerciseAttempt';
import type { PriorExerciseAttemptSummary } from '../../../domain/lessonPlayer';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../../services/speechAudioService';
import { FillInTheBlankExercise } from './FillInTheBlankExercise';
import { MatchingExercise } from './MatchingExercise';
import { MultipleChoiceExercise } from './MultipleChoiceExercise';
import { WordOrderingExercise } from './WordOrderingExercise';

export interface ExerciseRendererProps {
  readonly exerciseVersionId: string;
  readonly prompt: PublicExercisePrompt;
  readonly priorAttempt?: PriorExerciseAttemptSummary;
  readonly speechAudioService?: SpeechAudioService;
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
  speechAudioService = defaultSpeechAudioService,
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
          speechAudioService={speechAudioService}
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
          speechAudioService={speechAudioService}
          onSubmitAttempt={onSubmitAttempt}
        />
      );

    case 'word_ordering':
      return (
        <WordOrderingExercise
          exerciseVersionId={exerciseVersionId}
          prompt={prompt}
          priorAttempt={priorAttempt}
          speechAudioService={speechAudioService}
          onSubmitAttempt={onSubmitAttempt}
        />
      );

    case 'matching':
      return (
        <MatchingExercise
          exerciseVersionId={exerciseVersionId}
          prompt={prompt}
          priorAttempt={priorAttempt}
          speechAudioService={speechAudioService}
          onSubmitAttempt={onSubmitAttempt}
        />
      );
  }
}
