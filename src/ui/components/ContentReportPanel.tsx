import { useId, useState, type FormEvent } from 'react';
import {
  CONTENT_REPORT_CATEGORIES,
  CONTENT_REPORT_DESCRIPTION_MAX_LENGTH,
  CONTENT_REPORT_DESCRIPTION_MIN_LENGTH,
  normalizeContentReportText,
  type ContentReportCategory,
  type ContentReportErrorCode,
  type ContentReportTargetType,
} from '../../domain/contentReport';
import { es } from '../../i18n/es';
import {
  contentReportService as defaultContentReportService,
  type ContentReportService,
} from '../../services/contentReportService';

export interface ContentReportPanelProps {
  readonly targetType: ContentReportTargetType;
  readonly targetId: string;
  readonly contentReportService?: ContentReportService;
}

export function ContentReportPanel({
  targetType,
  targetId,
  contentReportService = defaultContentReportService,
}: ContentReportPanelProps) {
  const copy = es.contentReports;
  const panelId = useId();
  const categoryId = useId();
  const descriptionId = useId();
  const counterId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<ContentReportCategory>('typo');
  const [descriptionEs, setDescriptionEs] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [serviceErrorCode, setServiceErrorCode] =
    useState<ContentReportErrorCode | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const trimmedLength = normalizeContentReportText(descriptionEs).length;

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setValidationError(null);
        setServiceErrorCode(null);
        setIsSubmitted(false);
      }
      return next;
    });
  };

  const handleClose = () => {
    setIsOpen(false);
    setValidationError(null);
    setServiceErrorCode(null);
    setIsSubmitted(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmed = normalizeContentReportText(descriptionEs);
    if (trimmed.length < CONTENT_REPORT_DESCRIPTION_MIN_LENGTH) {
      setValidationError(copy.descriptionTooShortError);
      setServiceErrorCode(null);
      return;
    }

    if (trimmed.length > CONTENT_REPORT_DESCRIPTION_MAX_LENGTH) {
      setValidationError(copy.descriptionTooLongError);
      setServiceErrorCode(null);
      return;
    }

    setValidationError(null);
    setServiceErrorCode(null);
    setIsSubmitting(true);

    const result = await contentReportService.submitContentReport({
      targetType,
      targetId,
      category,
      descriptionEs: trimmed,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setServiceErrorCode(result.error.code);
      return;
    }

    setDescriptionEs('');
    setCategory('typo');
    setIsSubmitted(true);
  };

  return (
    <aside
      aria-label={copy.panelTitle}
      className="space-y-3 rounded-card border border-border-subtle bg-surface-card p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={handleToggle}
          className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
        >
          {copy.triggerButton}
        </button>

        {isOpen ? (
          <button
            type="button"
            onClick={handleClose}
            className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-subtle bg-surface-subtle px-3 py-1.5 ea-caption font-semibold text-ink-secondary transition-colors hover:bg-action-secondary-hover"
          >
            {copy.closeButton}
          </button>
        ) : null}
      </div>

      {isOpen ? (
        <div
          id={panelId}
          className="space-y-4 border-t border-border-subtle pt-4"
        >
          <div className="space-y-1">
            <h2 className="ea-subheading font-bold text-ink-primary break-words">
              {copy.panelTitle}
            </h2>
            <p className="ea-caption text-ink-secondary break-words">
              {copy.panelDescription}
            </p>
          </div>

          {isSubmitted ? (
            <div className="space-y-3">
              <div
                role="status"
                aria-live="polite"
                className="rounded-control border border-border-success bg-surface-success p-4 ea-caption font-semibold text-ink-success break-words"
              >
                {copy.successMessage}
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control border border-border-control bg-action-secondary px-4 py-2 ea-caption font-semibold text-ink-primary transition-colors hover:bg-action-secondary-hover"
                >
                  {copy.closeButton}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor={categoryId}
                  className="block ea-caption font-semibold text-ink-primary"
                >
                  {copy.categoryLabel}
                </label>
                <select
                  id={categoryId}
                  value={category}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setCategory(event.target.value as ContentReportCategory)
                  }
                  className="ea-touch-target w-full rounded-control border border-border-control bg-surface-page px-3 py-2 text-ink-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {CONTENT_REPORT_CATEGORIES.map((categoryOption) => (
                    <option key={categoryOption} value={categoryOption}>
                      {copy.categories[categoryOption]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={descriptionId}
                  className="block ea-caption font-semibold text-ink-primary"
                >
                  {copy.descriptionLabel}
                </label>
                <textarea
                  id={descriptionId}
                  rows={4}
                  value={descriptionEs}
                  disabled={isSubmitting}
                  placeholder={copy.descriptionPlaceholder}
                  aria-describedby={counterId}
                  onChange={(event) => {
                    setDescriptionEs(event.target.value);
                    if (validationError !== null) {
                      setValidationError(null);
                    }
                    if (serviceErrorCode !== null) {
                      setServiceErrorCode(null);
                    }
                  }}
                  className="w-full rounded-control border border-border-control bg-surface-page p-3 text-ink-primary placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-60"
                />
                <div
                  id={counterId}
                  className="flex flex-wrap items-center justify-between gap-2 ea-caption text-ink-muted"
                >
                  <span>{copy.descriptionMinHint}</span>
                  <span>
                    {`${trimmedLength} / ${CONTENT_REPORT_DESCRIPTION_MAX_LENGTH} ${copy.descriptionCounterSuffix}`}
                  </span>
                </div>
              </div>

              {validationError !== null ? (
                <div
                  role="alert"
                  className="rounded-control border border-border-error bg-surface-error p-3 ea-caption font-semibold text-ink-error break-words"
                >
                  {validationError}
                </div>
              ) : null}

              {serviceErrorCode !== null ? (
                <div
                  role="alert"
                  className="rounded-control border border-border-error bg-surface-error p-3 ea-caption font-semibold text-ink-error break-words"
                >
                  {copy.errors[serviceErrorCode]}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="ea-touch-target inline-flex cursor-pointer items-center justify-center rounded-control bg-action-primary px-4 py-2 ea-caption font-semibold text-ink-on-dark transition-colors hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? copy.submittingButton : copy.submitButton}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </aside>
  );
}
