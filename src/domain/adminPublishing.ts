import { z } from 'zod';
import type { ServiceResult } from './appStatus';
import {
  CurriculumStatusSchema,
  findForbiddenPublicCurriculumKeys,
} from './curriculumSchema';

export const ADMIN_TITLE_MAX_LENGTH = 200;
export const ADMIN_SUMMARY_MAX_LENGTH = 1000;
export const ADMIN_NOTE_MAX_LENGTH = 500;

const NonEmptyStringSchema = z.string().trim().min(1);
const IsoDateTimeSchema = z.string().datetime({ offset: true });

function addForbiddenKeySuperRefine(
  value: unknown,
  ctx: z.RefinementCtx,
): void {
  const forbiddenPaths = findForbiddenPublicCurriculumKeys(value);
  for (const forbiddenPath of forbiddenPaths) {
    ctx.addIssue({
      code: 'custom',
      message: `Clave privada de respuesta prohibida en payload administrativo: ${forbiddenPath}`,
    });
  }
}

export const AdminAuditActionSchema = z.enum([
  'create_lesson_draft',
  'publish_lesson_version',
]);

export const AdminAuditEntityTypeSchema = z.enum(['lesson_version']);

export const AdminLessonVersionSummarySchema = z
  .object({
    id: z.string().uuid(),
    lesson_id: NonEmptyStringSchema,
    version_number: z.number().int().positive(),
    status: CurriculumStatusSchema,
    title_en: NonEmptyStringSchema,
    title_es: NonEmptyStringSchema,
    summary_es: NonEmptyStringSchema,
    estimated_minutes: z.number().int().positive(),
    published_at: IsoDateTimeSchema.nullable(),
    published_by: z.string().uuid().nullable(),
    retired_at: IsoDateTimeSchema.nullable(),
    created_at: IsoDateTimeSchema,
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const AdminLessonSummarySchema = z
  .object({
    id: NonEmptyStringSchema,
    unit_id: NonEmptyStringSchema,
    sort_order: z.number().int().positive(),
    current_published_version_id: z.string().uuid().nullable(),
    status: CurriculumStatusSchema,
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const AdminAuditLogEntrySchema = z
  .object({
    id: z.string().uuid(),
    actor_user_id: z.string().uuid(),
    action: AdminAuditActionSchema,
    entity_type: AdminAuditEntityTypeSchema,
    entity_id: NonEmptyStringSchema,
    lesson_id: NonEmptyStringSchema,
    metadata: z.record(z.string(), z.unknown()),
    created_at: IsoDateTimeSchema,
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const CreateLessonDraftResponseSchema = z
  .object({
    lesson_id: NonEmptyStringSchema,
    draft_version_id: z.string().uuid(),
    version_number: z.number().int().positive(),
    source_version_id: z.string().uuid(),
    source_version_number: z.number().int().positive(),
    title_es: NonEmptyStringSchema,
    summary_es: NonEmptyStringSchema,
    cloned_exercises_count: z.number().int().positive(),
    audit_log_id: z.string().uuid(),
    created_at: IsoDateTimeSchema,
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const PublishLessonVersionResponseSchema = z
  .object({
    lesson_id: NonEmptyStringSchema,
    published_version_id: z.string().uuid(),
    published_version_number: z.number().int().positive(),
    retired_version_id: z.string().uuid().nullable(),
    retired_version_number: z.number().int().positive().nullable(),
    published_exercises_count: z.number().int().positive(),
    published_at: IsoDateTimeSchema,
    published_by: z.string().uuid(),
    audit_log_id: z.string().uuid(),
  })
  .strict()
  .superRefine(addForbiddenKeySuperRefine);

export const CreateLessonDraftInputSchema = z
  .object({
    lessonId: NonEmptyStringSchema,
    titleEs: z
      .string()
      .max(ADMIN_TITLE_MAX_LENGTH)
      .refine((value) => value.trim().length > 0, {
        message: 'titleEs no puede estar vacío.',
      })
      .nullable()
      .optional(),
    summaryEs: z
      .string()
      .max(ADMIN_SUMMARY_MAX_LENGTH)
      .refine((value) => value.trim().length > 0, {
        message: 'summaryEs no puede estar vacío.',
      })
      .nullable()
      .optional(),
    changeNoteEs: z
      .string()
      .max(ADMIN_NOTE_MAX_LENGTH)
      .nullable()
      .optional(),
  })
  .strict();

export const PublishLessonVersionInputSchema = z
  .object({
    lessonVersionId: z.string().uuid(),
    reasonEs: z
      .string()
      .max(ADMIN_NOTE_MAX_LENGTH)
      .nullable()
      .optional(),
  })
  .strict();

export type AdminAuditAction = z.infer<typeof AdminAuditActionSchema>;
export type AdminLessonVersionSummary = z.infer<
  typeof AdminLessonVersionSummarySchema
>;
export type AdminLessonSummary = z.infer<typeof AdminLessonSummarySchema>;
export type AdminAuditLogEntry = z.infer<typeof AdminAuditLogEntrySchema>;
export type CreateLessonDraftResponse = z.infer<
  typeof CreateLessonDraftResponseSchema
>;
export type PublishLessonVersionResponse = z.infer<
  typeof PublishLessonVersionResponseSchema
>;
export type CreateLessonDraftInput = z.infer<
  typeof CreateLessonDraftInputSchema
>;
export type PublishLessonVersionInput = z.infer<
  typeof PublishLessonVersionInputSchema
>;

export interface AdminLessonWithVersions {
  readonly lesson: AdminLessonSummary;
  readonly versions: readonly AdminLessonVersionSummary[];
}

export interface AdminPublishingWorkspace {
  readonly lessons: readonly AdminLessonWithVersions[];
  readonly auditLogs: readonly AdminAuditLogEntry[];
}

export type AdminPublishingErrorCode =
  | 'FORBIDDEN'
  | 'UNAUTHENTICATED'
  | 'NOT_FOUND'
  | 'DRAFT_ALREADY_EXISTS'
  | 'LESSON_VERSION_NOT_DRAFT'
  | 'INCOMPLETE_DRAFT_EXERCISES'
  | 'MISSING_REVIEW_LINKED_EXERCISES'
  | 'INVALID_INPUT'
  | 'NETWORK_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'INVALID_CONFIG'
  | 'UNEXPECTED_ERROR';

export type AdminPublishingResult<T> = ServiceResult<
  T,
  AdminPublishingErrorCode
>;
