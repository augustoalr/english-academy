import { useState, type FormEvent } from 'react';
import {
  ADMIN_NOTE_MAX_LENGTH,
  ADMIN_SUMMARY_MAX_LENGTH,
  ADMIN_TITLE_MAX_LENGTH,
  type AdminLessonVersionSummary,
  type AdminLessonWithVersions,
  type CreateLessonDraftInput,
  type PublishLessonVersionInput,
} from '../../domain/adminPublishing';
import type { CurriculumStatus } from '../../domain/curriculumSchema';
import { es } from '../../i18n/es';
import {
  StatusBadge,
  type StatusBadgeVariant,
} from '../components/StatusBadge';

export interface AdminLessonCardProps {
  readonly lessonGroup: AdminLessonWithVersions;
  readonly isBusy: boolean;
  readonly onCreateDraft: (input: CreateLessonDraftInput) => Promise<boolean>;
  readonly onPublishDraft: (
    input: PublishLessonVersionInput,
  ) => Promise<boolean>;
}

const STATUS_BADGE_VARIANTS: Readonly<
  Record<CurriculumStatus, StatusBadgeVariant>
> = {
  published: 'success',
  draft: 'warning',
  retired: 'neutral',
};

function formatTimestamp(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) {
    return isoDate;
  }
  try {
    return new Intl.DateTimeFormat('es', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(parsed));
  } catch {
    return isoDate;
  }
}

export function AdminLessonCard({
  lessonGroup,
  isBusy,
  onCreateDraft,
  onPublishDraft,
}: AdminLessonCardProps) {
  const copy = es.adminPublishing;
  const { lesson, versions } = lessonGroup;

  const [titleEs, setTitleEs] = useState('');
  const [summaryEs, setSummaryEs] = useState('');
  const [changeNoteEs, setChangeNoteEs] = useState('');
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);

  const [confirmingVersionId, setConfirmingVersionId] = useState<string | null>(
    null,
  );
  const [publishReasonEs, setPublishReasonEs] = useState('');
  const [isPublishingVersionId, setIsPublishingVersionId] = useState<
    string | null
  >(null);

  const hasOpenDraft = versions.some((version) => version.status === 'draft');
  const hasPublishedSource = lesson.current_published_version_id !== null;
  const canCreateDraft = !hasOpenDraft && hasPublishedSource && !isBusy;

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canCreateDraft || isCreatingDraft) {
      return;
    }

    const trimmedTitle = titleEs.trim();
    const trimmedSummary = summaryEs.trim();
    const trimmedNote = changeNoteEs.trim();

    setIsCreatingDraft(true);
    const succeeded = await onCreateDraft({
      lessonId: lesson.id,
      titleEs: trimmedTitle.length > 0 ? trimmedTitle : undefined,
      summaryEs: trimmedSummary.length > 0 ? trimmedSummary : undefined,
      changeNoteEs: trimmedNote.length > 0 ? trimmedNote : undefined,
    });
    setIsCreatingDraft(false);

    if (succeeded) {
      setTitleEs('');
      setSummaryEs('');
      setChangeNoteEs('');
    }
  };

  const handleConfirmPublish = async (version: AdminLessonVersionSummary) => {
    if (isBusy || isPublishingVersionId !== null) {
      return;
    }
    const trimmedReason = publishReasonEs.trim();
    setIsPublishingVersionId(version.id);
    const succeeded = await onPublishDraft({
      lessonVersionId: version.id,
      reasonEs: trimmedReason.length > 0 ? trimmedReason : undefined,
    });
    setIsPublishingVersionId(null);

    if (succeeded) {
      setConfirmingVersionId(null);
      setPublishReasonEs('');
    }
  };

  const titleInputId = `admin-draft-title-${lesson.id}`;
  const summaryInputId = `admin-draft-summary-${lesson.id}`;
  const noteInputId = `admin-draft-note-${lesson.id}`;

  return (
    <article className="space-y-5 rounded-card border border-border-subtle bg-surface-card p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="ea-caption font-semibold text-ink-action break-words">
            {`${lesson.unit_id} · ${lesson.id}`}
          </p>
          <h3 className="ea-heading font-bold text-ink-primary break-words">
            {versions[0]?.title_es ?? lesson.id}
          </h3>
        </div>
        <StatusBadge
          label={copy.versionStatuses[lesson.status]}
          variant={STATUS_BADGE_VARIANTS[lesson.status]}
        />
      </div>

      <div className="space-y-3">
        <h4 className="ea-subheading font-semibold text-ink-primary break-words">
          {copy.versionsHeading}
        </h4>

        <ul className="space-y-3">
          {versions.map((version) => {
            const isCurrentPointer =
              lesson.current_published_version_id === version.id;
            const isDraft = version.status === 'draft';
            const isConfirming = confirmingVersionId === version.id;
            const isPublishingThis = isPublishingVersionId === version.id;
            const reasonInputId = `admin-publish-reason-${version.id}`;

            return (
              <li
                key={version.id}
                className="space-y-3 rounded-control border border-border-subtle bg-surface-subtle p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink-primary ea-subheading">
                        {`${copy.versionPrefix}${version.version_number}`}
                      </span>
                      <StatusBadge
                        label={copy.versionStatuses[version.status]}
                        variant={STATUS_BADGE_VARIANTS[version.status]}
                      />
                      {isCurrentPointer ? (
                        <StatusBadge
                          label={copy.currentPointerBadge}
                          variant="success"
                        />
                      ) : null}
                    </div>
                    <p className="font-semibold text-ink-primary ea-body break-words">
                      {version.title_es}
                    </p>
                    <p className="text-ink-secondary ea-caption ea-reading-width break-words">
                      {version.summary_es}
                    </p>
                    <p className="text-ink-muted ea-caption break-words">
                      {version.published_at
                        ? `${copy.publishedAtLabel} ${formatTimestamp(version.published_at)}`
                        : `${copy.createdAtLabel} ${formatTimestamp(version.created_at)}`}
                      {version.retired_at
                        ? ` · ${copy.retiredAtLabel} ${formatTimestamp(version.retired_at)}`
                        : ''}
                    </p>
                  </div>
                </div>

                {isDraft ? (
                  <div className="space-y-3 border-t border-border-subtle pt-3">
                    {!isConfirming ? (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label
                            htmlFor={reasonInputId}
                            className="block font-semibold text-ink-primary ea-caption"
                          >
                            {copy.publishDraft.reasonLabel}
                          </label>
                          <input
                            id={reasonInputId}
                            type="text"
                            maxLength={ADMIN_NOTE_MAX_LENGTH}
                            value={publishReasonEs}
                            onChange={(event) =>
                              setPublishReasonEs(event.target.value)
                            }
                            placeholder={copy.publishDraft.reasonPlaceholder}
                            disabled={isBusy}
                            className="w-full rounded-control border border-border-control bg-surface-card px-3 py-2 text-ink-primary ea-body disabled:opacity-60"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmingVersionId(version.id)}
                          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {copy.publishDraft.openConfirmButton}
                        </button>
                      </div>
                    ) : (
                      <div
                        role="region"
                        aria-label={copy.publishDraft.confirmTitle}
                        className="space-y-3 rounded-control border border-border-warning bg-surface-warning p-4"
                      >
                        <p className="font-bold text-ink-warning ea-subheading break-words">
                          {copy.publishDraft.confirmTitle}
                        </p>
                        <p className="text-ink-primary ea-caption ea-reading-width break-words">
                          {copy.publishDraft.confirmDescription}
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            disabled={isBusy || isPublishingThis}
                            onClick={() => {
                              void handleConfirmPublish(version);
                            }}
                            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isPublishingThis
                              ? copy.publishDraft.confirmingButton
                              : copy.publishDraft.confirmButton}
                          </button>
                          <button
                            type="button"
                            disabled={isPublishingThis}
                            onClick={() => setConfirmingVersionId(null)}
                            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {copy.publishDraft.cancelButton}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      <form
        onSubmit={(event) => {
          void handleCreateSubmit(event);
        }}
        className="space-y-4 rounded-control border border-border-subtle bg-surface-subtle p-4"
      >
        <h4 className="ea-subheading font-semibold text-ink-primary break-words">
          {copy.createDraft.sectionTitle}
        </h4>

        {hasOpenDraft ? (
          <p className="text-ink-warning ea-caption font-medium break-words">
            {copy.createDraft.alreadyHasDraftNotice}
          </p>
        ) : null}

        {!hasPublishedSource ? (
          <p className="text-ink-secondary ea-caption break-words">
            {copy.createDraft.noPublishedSourceNotice}
          </p>
        ) : null}

        <div className="grid gap-3">
          <div className="space-y-1">
            <label
              htmlFor={titleInputId}
              className="block font-semibold text-ink-primary ea-caption"
            >
              {copy.createDraft.titleLabel}
            </label>
            <input
              id={titleInputId}
              type="text"
              maxLength={ADMIN_TITLE_MAX_LENGTH}
              value={titleEs}
              onChange={(event) => setTitleEs(event.target.value)}
              placeholder={copy.createDraft.titlePlaceholder}
              disabled={!canCreateDraft || isCreatingDraft}
              className="w-full rounded-control border border-border-control bg-surface-card px-3 py-2 text-ink-primary ea-body disabled:opacity-60"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={summaryInputId}
              className="block font-semibold text-ink-primary ea-caption"
            >
              {copy.createDraft.summaryLabel}
            </label>
            <textarea
              id={summaryInputId}
              rows={2}
              maxLength={ADMIN_SUMMARY_MAX_LENGTH}
              value={summaryEs}
              onChange={(event) => setSummaryEs(event.target.value)}
              placeholder={copy.createDraft.summaryPlaceholder}
              disabled={!canCreateDraft || isCreatingDraft}
              className="w-full rounded-control border border-border-control bg-surface-card px-3 py-2 text-ink-primary ea-body disabled:opacity-60"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={noteInputId}
              className="block font-semibold text-ink-primary ea-caption"
            >
              {copy.createDraft.changeNoteLabel}
            </label>
            <input
              id={noteInputId}
              type="text"
              maxLength={ADMIN_NOTE_MAX_LENGTH}
              value={changeNoteEs}
              onChange={(event) => setChangeNoteEs(event.target.value)}
              placeholder={copy.createDraft.changeNotePlaceholder}
              disabled={!canCreateDraft || isCreatingDraft}
              className="w-full rounded-control border border-border-control bg-surface-card px-3 py-2 text-ink-primary ea-body disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={!canCreateDraft || isCreatingDraft}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreatingDraft
              ? copy.createDraft.submittingButton
              : copy.createDraft.submitButton}
          </button>
        </div>
      </form>
    </article>
  );
}
