import { useState } from 'react';
import type { UnitAssessmentGuidedProductiveTask } from '../../domain/unitAssessment';
import { es } from '../../i18n/es';
import {
  speechAudioService as defaultSpeechAudioService,
  type SpeechAudioService,
} from '../../services/speechAudioService';
import { SpeakButton } from '../components/SpeakButton';
import { StatusBadge } from '../components/StatusBadge';

export interface GuidedProductiveTaskCardProps {
  readonly task: UnitAssessmentGuidedProductiveTask;
  readonly limitationsDisclosureEs: string;
  readonly speechAudioService?: SpeechAudioService;
}

export function GuidedProductiveTaskCard({
  task,
  limitationsDisclosureEs,
  speechAudioService = defaultSpeechAudioService,
}: GuidedProductiveTaskCardProps) {
  const copy = es.unitAssessment.productiveTask;
  const [draft, setDraft] = useState('');
  const [checkedCriteria, setCheckedCriteria] = useState<readonly number[]>([]);
  const [showModel, setShowModel] = useState(false);

  const toggleCriterion = (index: number) => {
    setCheckedCriteria((prev) =>
      prev.includes(index)
        ? prev.filter((item) => item !== index)
        : [...prev, index],
    );
  };

  const draftId = `productive-draft-${task.task_id}`;

  return (
    <section
      aria-labelledby="guided-productive-task-heading"
      className="space-y-5 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={copy.badge} variant="neutral" />
          <span className="ea-caption font-semibold text-ink-muted">
            {task.task_id}
          </span>
        </div>
        <h2
          id="guided-productive-task-heading"
          className="ea-heading font-bold text-ink-primary break-words"
        >
          {copy.title}
        </h2>
        <p className="ea-reading-width text-ink-secondary break-words">
          {task.instruction_es}
        </p>
      </div>

      <div className="rounded-control border border-border-subtle bg-surface-subtle p-4">
        <p className="ea-caption text-ink-secondary break-words">
          <span className="font-semibold text-ink-primary">
            {`${copy.limitationsLabel} `}
          </span>
          {limitationsDisclosureEs}
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={draftId}
          className="block ea-caption font-semibold text-ink-primary"
        >
          {copy.draftLabel}
        </label>
        <textarea
          id={draftId}
          rows={4}
          lang="en"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={copy.draftPlaceholder}
          className="w-full rounded-control border border-border-control bg-surface-page px-3.5 py-2.5 font-example text-ink-primary ea-body focus:border-border-accent"
        />
      </div>

      <fieldset className="space-y-2.5">
        <legend className="ea-caption font-bold text-ink-primary">
          {copy.rubricTitle}
        </legend>
        {task.self_assessment_rubric_es.map((criterion, index) => {
          const checkboxId = `rubric-${task.task_id}-${index}`;
          const isChecked = checkedCriteria.includes(index);

          return (
            <label
              key={criterion}
              htmlFor={checkboxId}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-border-subtle bg-surface-page p-3 transition-colors hover:bg-surface-subtle"
            >
              <input
                id={checkboxId}
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleCriterion(index)}
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span className="min-w-0 ea-caption text-ink-primary break-words">
                {criterion}
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="space-y-3">
        <button
          type="button"
          aria-expanded={showModel}
          onClick={() => setShowModel((prev) => !prev)}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {showModel ? copy.hideModelButton : copy.showModelButton}
        </button>

        {showModel ? (
          <div className="space-y-2 rounded-control border border-border-subtle bg-surface-english p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="ea-caption font-semibold text-ink-action">
                {copy.modelAnswerTitle}
              </p>
              <SpeakButton
                text={task.model_answer_en}
                accent="en-US"
                label={es.audio.speakModelResponseLabel}
                ariaLabel={es.audio.speakModelResponseAria}
                stopAriaLabel={`${es.audio.stopSpeakingAriaPrefix} ${task.model_answer_en}`}
                speechAudioService={speechAudioService}
              />
            </div>
            <p
              lang="en"
              className="ea-english-example text-ink-primary break-words"
            >
              {task.model_answer_en}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
