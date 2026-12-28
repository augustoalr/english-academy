import { describe, expect, it } from 'vitest';
import {
  CONTENT_REPORT_DESCRIPTION_MAX_LENGTH,
  CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH,
  ContentReportRecordSchema,
  ResolveContentReportInputSchema,
  SubmitContentReportInputSchema,
  filterContentReportsByStatus,
  normalizeOptionalResolutionNote,
  type ContentReportRecord,
} from './contentReport';

const REPORT_ID = '90000000-0000-4000-8000-000000000001';
const USER_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';

const VALID_LESSON_REPORT: ContentReportRecord = {
  id: REPORT_ID,
  reporter_user_id: USER_ID,
  target_type: 'lesson',
  target_id: 'A1-U01-L01',
  unit_id: 'A1-U01',
  lesson_id: 'A1-U01-L01',
  assessment_id: null,
  category: 'typo',
  description_es: 'Hay una errata menor en el segundo ejemplo de saludo.',
  status: 'open',
  resolution_note_es: null,
  resolved_by: null,
  resolved_at: null,
  created_at: '2026-12-28T10:00:00Z',
  updated_at: '2026-12-28T10:00:00Z',
};

describe('Dominio de reportes de contenido (T-21)', () => {
  it('valida entradas de envío respetando límites 10..1000 y recorte con NBSP (U+00A0)', () => {
    expect(
      SubmitContentReportInputSchema.safeParse({
        targetType: 'lesson',
        targetId: ' A1-U01-L01\u00A0',
        category: 'typo',
        descriptionEs: '\u00A0Error claro en el texto.\u00A0',
      }).success,
    ).toBe(true);

    // Solo espacios y NBSP -> inválido
    expect(
      SubmitContentReportInputSchema.safeParse({
        targetType: 'lesson',
        targetId: 'A1-U01-L01',
        category: 'typo',
        descriptionEs: '\u00A0'.repeat(25),
      }).success,
    ).toBe(false);

    // Menos de 10 chars tras recortar NBSP -> inválido
    expect(
      SubmitContentReportInputSchema.safeParse({
        targetType: 'lesson',
        targetId: 'A1-U01-L01',
        category: 'typo',
        descriptionEs: '\u00A0123456789\u00A0',
      }).success,
    ).toBe(false);

    // Exactamente 1000 chars -> válido; 1001 -> inválido
    expect(
      SubmitContentReportInputSchema.safeParse({
        targetType: 'assessment',
        targetId: 'A1-U01-ASSESS',
        category: 'answer_key',
        descriptionEs: 'a'.repeat(CONTENT_REPORT_DESCRIPTION_MAX_LENGTH),
      }).success,
    ).toBe(true);
    expect(
      SubmitContentReportInputSchema.safeParse({
        targetType: 'assessment',
        targetId: 'A1-U01-ASSESS',
        category: 'answer_key',
        descriptionEs: 'a'.repeat(CONTENT_REPORT_DESCRIPTION_MAX_LENGTH + 1),
      }).success,
    ).toBe(false);
  });

  it('valida entradas de resolución administrativa y normaliza notas vacías o solo NBSP a null', () => {
    expect(
      ResolveContentReportInputSchema.safeParse({
        reportId: REPORT_ID,
        status: 'resolved',
        resolutionNoteEs: 'Corregido en borrador v2.',
      }).success,
    ).toBe(true);

    expect(
      ResolveContentReportInputSchema.safeParse({
        reportId: REPORT_ID,
        status: 'open',
      }).success,
    ).toBe(false);

    expect(
      ResolveContentReportInputSchema.safeParse({
        reportId: REPORT_ID,
        status: 'dismissed',
        resolutionNoteEs: 'x'.repeat(
          CONTENT_REPORT_RESOLUTION_NOTE_MAX_LENGTH + 1,
        ),
      }).success,
    ).toBe(false);

    expect(normalizeOptionalResolutionNote('\u00A0  \t\n\u00A0')).toBeNull();
    expect(normalizeOptionalResolutionNote(null)).toBeNull();
    expect(normalizeOptionalResolutionNote(undefined)).toBeNull();
    expect(normalizeOptionalResolutionNote('\u00A0Revisado.\u00A0')).toBe(
      'Revisado.',
    );
  });

  it('valida coherencia estricta de ContentReportRecordSchema (target_type, resolución y sin claves extra)', () => {
    expect(
      ContentReportRecordSchema.safeParse(VALID_LESSON_REPORT).success,
    ).toBe(true);

    // Resuelto con resolved_by = null (caso ON DELETE SET NULL tras borrar admin) sigue siendo válido
    expect(
      ContentReportRecordSchema.safeParse({
        ...VALID_LESSON_REPORT,
        status: 'resolved',
        resolved_by: null,
        resolved_at: '2026-12-28T11:00:00Z',
        resolution_note_es: 'Ajuste aplicado.',
      }).success,
    ).toBe(true);

    // Resuelto sin resolved_at -> inválido
    expect(
      ContentReportRecordSchema.safeParse({
        ...VALID_LESSON_REPORT,
        status: 'resolved',
        resolved_by: ADMIN_ID,
        resolved_at: null,
      }).success,
    ).toBe(false);

    // Incoherencia lesson con assessment_id -> inválido
    expect(
      ContentReportRecordSchema.safeParse({
        ...VALID_LESSON_REPORT,
        assessment_id: 'A1-U01-ASSESS',
      }).success,
    ).toBe(false);

    // Clave extra / privada -> inválido (.strict())
    expect(
      ContentReportRecordSchema.safeParse({
        ...VALID_LESSON_REPORT,
        answer_spec: { expected_answer: 'hi' },
      }).success,
    ).toBe(false);
  });

  it('filtra reportes por estado de manera determinista', () => {
    const reports: readonly ContentReportRecord[] = [
      VALID_LESSON_REPORT,
      {
        ...VALID_LESSON_REPORT,
        id: '90000000-0000-4000-8000-000000000002',
        status: 'in_review',
      },
      {
        ...VALID_LESSON_REPORT,
        id: '90000000-0000-4000-8000-000000000003',
        status: 'resolved',
        resolved_by: ADMIN_ID,
        resolved_at: '2026-12-28T12:00:00Z',
      },
    ];

    expect(filterContentReportsByStatus(reports, 'all')).toHaveLength(3);
    expect(filterContentReportsByStatus(reports, 'open')).toHaveLength(1);
    expect(filterContentReportsByStatus(reports, 'in_review')).toHaveLength(1);
    expect(filterContentReportsByStatus(reports, 'resolved')).toHaveLength(1);
    expect(filterContentReportsByStatus(reports, 'dismissed')).toHaveLength(0);
  });
});
