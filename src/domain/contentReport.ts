import { z } from 'zod';
import { trimExerciseWhitespace } from './answerNormalization';
import type { ServiceResult } from './appStatus';
import { findForbiddenPublicCurriculumKeys } from './curriculumSchema';

export const CONTENT_REPORT_TARGET_ID_MAX_LENGTH = 120;
export const CONTENT_REPORT_DESCRIPTION_MIN_LENGTH = 10;
export const CONTENT_REPORT_DESCRIPTION_MAX_LENGTH = 1000;
export const CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH = 1000;

export const CONTENT_REPORT_TARGET_TYPES = ['lesson', 'assessment'] as const;

export const CONTENT_REPORT_CATEGORIES = [
  'typo',
  'translation',
  'answer_key',
  'audio_or_media',
  'ui_bug',
  'other',
] as const;

export const CONTENT_REPORT_STATUSES = [
  'open',
  'in_review',
  'resolved',
  'dismissed',
] as const;

export const CONTENT_REPORT_RESOLVE_STATUSES = [
  'in_review',
  'resolved',
  'dismissed',
] as const;

export const ContentReportTargetTypeSchema = z.enum(
  CONTENT_REPORT_TARGET_TYPES,
);
export const ContentReportCategorySchema = z.enum(CONTENT_REPORT_CATEGORIES);
export const ContentReportStatusSchema = z.enum(CONTENT_REPORT_STATUSES);
export const ContentReportResolveStatusSchema = z.enum(
  CONTENT_REPORT_RESOLVE_STATUSES,
);

const IsoDateTimeSchema = z.string().datetime({ offset: true });

const NonEmptyTrimmedIdSchema = z
  .string()
  .refine(
    (value) => {
      const trimmed = trimExerciseWhitespace(value);
      return (
        trimmed.length >= 1 &&
        trimmed.length <= CONTENT_REPORT_TARGET_ID_MAX_LENGTH
      );
    },
    {
      message: `El identificador debe tener entre 1 y ${CONTENT_REPORT_TARGET_ID_MAX_LENGTH} caracteres.`,
    },
  );

export const SubmitContentReportInputSchema = z
  .object({
    targetType: ContentReportTargetTypeSchema,
    targetId: NonEmptyTrimmedIdSchema,
    category: ContentReportCategorySchema,
    descriptionEs: z.string().refine(
      (value) => {
        const trimmed = trimExerciseWhitespace(value);
        return (
          trimmed.length >= CONTENT_REPORT_DESCRIPTION_MIN_LENGTH &&
          trimmed.length <= CONTENT_REPORT_DESCRIPTION_MAX_LENGTH
        );
      },
      {
        message: `La descripción debe tener entre ${CONTENT_REPORT_DESCRIPTION_MIN_LENGTH} y ${CONTENT_REPORT_DESCRIPTION_MAX_LENGTH} caracteres.`,
      },
    ),
  })
  .strict();

export const ResolveContentReportInputSchema = z
  .object({
    reportId: z.string().uuid(),
    status: ContentReportResolveStatusSchema,
    resolutionNoteEs: z
      .string()
      .refine(
        (value) =>
          trimExerciseWhitespace(value).length <=
          CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH,
        {
          message: `La nota de resolución no puede superar los ${CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH} caracteres.`,
        },
      )
      .nullable()
      .optional(),
  })
  .strict();

export const ContentReportRecordSchema = z
  .object({
    id: z.string().uuid(),
    reporter_user_id: z.string().uuid(),
    target_type: ContentReportTargetTypeSchema,
    target_id: z
      .string()
      .min(1)
      .max(CONTENT_REPORT_TARGET_ID_MAX_LENGTH)
      .refine((value) => trimExerciseWhitespace(value).length >= 1),
    unit_id: z
      .string()
      .min(1)
      .refine((value) => trimExerciseWhitespace(value).length >= 1),
    lesson_id: z
      .string()
      .min(1)
      .refine((value) => trimExerciseWhitespace(value).length >= 1)
      .nullable(),
    assessment_id: z
      .string()
      .min(1)
      .refine((value) => trimExerciseWhitespace(value).length >= 1)
      .nullable(),
    category: ContentReportCategorySchema,
    description_es: z
      .string()
      .min(CONTENT_REPORT_DESCRIPTION_MIN_LENGTH)
      .max(CONTENT_REPORT_DESCRIPTION_MAX_LENGTH)
      .refine(
        (value) =>
          trimExerciseWhitespace(value).length >=
          CONTENT_REPORT_DESCRIPTION_MIN_LENGTH,
      ),
    status: ContentReportStatusSchema,
    resolution_note_es: z
      .string()
      .min(1)
      .max(CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH)
      .refine((value) => trimExerciseWhitespace(value).length >= 1)
      .nullable(),
    resolved_by: z.string().uuid().nullable(),
    resolved_at: IsoDateTimeSchema.nullable(),
    created_at: IsoDateTimeSchema,
    updated_at: IsoDateTimeSchema,
  })
  .strict()
  .superRefine((value, ctx) => {
    const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
    for (const forbiddenPath of forbiddenPaths) {
      ctx.addIssue({
        code: 'custom',
        message: `Clave privada de respuesta prohibida en reporte de contenido: ${forbiddenPath}`,
      });
    }

    if (value.target_type === 'lesson') {
      if (
        value.lesson_id !== value.target_id ||
        value.assessment_id !== null
      ) {
        ctx.addIssue({
          code: 'custom',
          message:
            'Un reporte de lección debe tener lesson_id = target_id y assessment_id = null.',
        });
      }
    } else if (
      value.assessment_id !== value.target_id ||
      value.lesson_id !== null
    ) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Un reporte de evaluación debe tener assessment_id = target_id y lesson_id = null.',
      });
    }

    if (value.status === 'open' || value.status === 'in_review') {
      if (value.resolved_at !== null || value.resolved_by !== null) {
        ctx.addIssue({
          code: 'custom',
          message:
            'Un reporte abierto o en revisión no debe tener resolved_at ni resolved_by.',
        });
      }
    } else if (value.resolved_at === null) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Un reporte resuelto o descartado debe incluir resolved_at.',
      });
    }
  });

export type ContentReportTargetType = z.infer<
  typeof ContentReportTargetTypeSchema
>;
export type ContentReportCategory = z.infer<typeof ContentReportCategorySchema>;
export type ContentReportStatus = z.infer<typeof ContentReportStatusSchema>;
export type ContentReportResolveStatus = z.infer<
  typeof ContentReportResolveStatusSchema
>;
export type SubmitContentReportInput = z.infer<
  typeof SubmitContentReportInputSchema
>;
export type ResolveContentReportInput = z.infer<
  typeof ResolveContentReportInputSchema
>;
export type ContentReportRecord = z.infer<typeof ContentReportRecordSchema>;

export type ContentReportFilterStatus = 'all' | ContentReportStatus;

export type ContentReportErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'TARGET_NOT_AVAILABLE'
  | 'NOT_FOUND'
  | 'TOO_MANY_OPEN_REPORTS'
  | 'INVALID_INPUT'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type ContentReportResult<T> = ServiceResult<T, ContentReportErrorCode>;

export function normalizeContentReportText(value: string): string {
  return trimExerciseWhitespace(value);
}

export function normalizeOptionalResolutionNote(
  value: string | null | undefined,
): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = trimExerciseWhitespace(value);
  return trimmed.length > 0 ? trimmed : null;
}

export function filterContentReportsByStatus(
  reports: readonly ContentReportRecord[],
  filter: ContentReportFilterStatus,
): readonly ContentReportRecord[] {
  if (filter === 'all') {
    return reports;
  }
  return reports.filter((report) => report.status === filter);
}
