import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ContentReportRecordSchema,
  type ContentReportRecord,
} from '../../src/domain/contentReport.ts';
import { findForbiddenPublicCurriculumKeys } from '../../src/domain/curriculumSchema.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');
const T21_MIGRATION_FILENAME =
  '20261228000300_content_reports_rls_and_rpcs.sql';

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '11111111-1111-4111-8111-111111111112';
const EDITOR_ID = '22222222-2222-4222-8222-222222222222';
const REVIEWER_ID = '33333333-3333-4333-8333-333333333333';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';
const TEMP_ADMIN_ID = '44444444-4444-4444-8444-444444444445';

const LESSON_ID = 'A1-U01-L01';
const ASSESSMENT_ID = 'A1-U01-ASSESS';

const SUPABASE_ENV_SHIM_SQL = `
  create role anon nologin nobypassrls;
  create role authenticated nologin nobypassrls;

  create schema auth;

  create table auth.users (
    id uuid primary key,
    raw_user_meta_data jsonb
  );

  create or replace function auth.uid()
  returns uuid
  language sql
  stable
  as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
  $$;

  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;

  -- Réplica fiel de pg_default_acl de Supabase real: tablas, secuencias y funciones en public
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`;

function loadMigrationSqlFiles(): ReadonlyArray<{
  readonly filename: string;
  readonly sql: string;
}> {
  const filenames = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

  if (filenames.length === 0) {
    throw new Error(`No SQL migrations found in ${MIGRATIONS_DIR}`);
  }

  return filenames.map((filename) => ({
    filename,
    sql: readFileSync(path.join(MIGRATIONS_DIR, filename), 'utf8'),
  }));
}

async function createMigratedDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SUPABASE_ENV_SHIM_SQL);

  for (const migration of loadMigrationSqlFiles()) {
    await db.exec(migration.sql);
  }

  return db;
}

async function createAuthUser(
  db: PGlite,
  userId: string,
  displayName: string,
): Promise<void> {
  await db.query(
    'insert into auth.users (id, raw_user_meta_data) values ($1, $2::jsonb)',
    [
      userId,
      JSON.stringify({
        display_name: displayName,
        is_adult_confirmed: true,
      }),
    ],
  );
}

async function grantRoleAsOwner(
  db: PGlite,
  userId: string,
  roleCode: 'learner' | 'editor' | 'reviewer' | 'admin',
): Promise<void> {
  await db.query(
    `
      insert into public.user_roles (user_id, role_id)
      select $1::uuid, r.id
      from public.roles as r
      where r.code = $2
      on conflict (user_id, role_id) do nothing
    `,
    [userId, roleCode],
  );
}

async function asAuthenticated<T>(
  db: PGlite,
  userId: string | null,
  callback: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [
      userId ?? '',
    ]);
    await tx.exec('set local role authenticated;');
    return callback(tx);
  });
}

async function asAnon<T>(
  db: PGlite,
  callback: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', '', true)");
    await tx.exec('set local role anon;');
    return callback(tx);
  });
}

function extractPgError(error: unknown): {
  code?: string;
  hint?: string;
  message?: string;
} {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const record = error as Record<string, unknown>;
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    hint: typeof record.hint === 'string' ? record.hint : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  };
}

async function expectPgError(
  operation: () => Promise<unknown>,
  expectedCode: string,
  expectedHint?: string,
): Promise<void> {
  try {
    await operation();
  } catch (error: unknown) {
    const info = extractPgError(error);
    expect(info.code).toBe(expectedCode);
    if (expectedHint !== undefined) {
      expect(info.hint).toBe(expectedHint);
    }
    return;
  }
  expect.fail(
    `Expected PostgreSQL error code ${expectedCode}, but query succeeded`,
  );
}

async function submitReport(
  db: PGlite,
  userId: string,
  params: {
    readonly targetType: 'lesson' | 'assessment';
    readonly targetId: string;
    readonly category:
      | 'typo'
      | 'translation'
      | 'answer_key'
      | 'audio_or_media'
      | 'ui_bug'
      | 'other';
    readonly descriptionEs: string;
  },
): Promise<ContentReportRecord> {
  const res = await asAuthenticated(db, userId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.submit_content_report($1::text, $2::text, $3::text, $4::text) as payload',
      [
        params.targetType,
        params.targetId,
        params.category,
        params.descriptionEs,
      ],
    ),
  );
  const rawPayload = res.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return ContentReportRecordSchema.parse(rawPayload);
}

async function resolveReport(
  db: PGlite,
  adminId: string,
  params: {
    readonly reportId: string;
    readonly status: 'in_review' | 'resolved' | 'dismissed';
    readonly resolutionNoteEs?: string | null;
  },
): Promise<ContentReportRecord> {
  const res = await asAuthenticated(db, adminId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.resolve_content_report($1::uuid, $2::text, $3::text) as payload',
      [params.reportId, params.status, params.resolutionNoteEs ?? null],
    ),
  );
  const rawPayload = res.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return ContentReportRecordSchema.parse(rawPayload);
}

describe('T-21 Reportes de contenido (public.content_reports, RLS y RPCs)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  }, 30_000);

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS, índices, privilegios mínimos (0 para anon, solo SELECT para authenticated), bloquea escritura directa e idempotencia', async () => {
    // Re-ejecución 100 % idempotente de la migración T-21
    const t21Sql = readFileSync(
      path.join(MIGRATIONS_DIR, T21_MIGRATION_FILENAME),
      'utf8',
    );
    await db.exec(t21Sql);

    const rlsRes = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `
        select c.relname, c.relrowsecurity
        from pg_class as c
        join pg_namespace as n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relname = 'content_reports'
      `,
    );
    expect(rlsRes.rows).toEqual([
      { relname: 'content_reports', relrowsecurity: true },
    ]);

    const indexesRes = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename = 'content_reports'
    `);
    const indexNames = indexesRes.rows.map((row) => row.indexname);
    expect(indexNames).toContain('idx_content_reports_reporter_created');
    expect(indexNames).toContain('idx_content_reports_status_created');
    expect(indexNames).toContain('idx_content_reports_unit_id');
    expect(indexNames).toContain('idx_content_reports_lesson_id');
    expect(indexNames).toContain('idx_content_reports_assessment_id');
    expect(indexNames).toContain('idx_content_reports_resolved_by');

    const tablePrivs = await db.query<{
      anon_sel: boolean;
      anon_ins: boolean;
      auth_sel: boolean;
      auth_ins: boolean;
      auth_upd: boolean;
      auth_del: boolean;
    }>(`
      select
        has_table_privilege('anon', 'public.content_reports', 'SELECT') as anon_sel,
        has_table_privilege('anon', 'public.content_reports', 'INSERT') as anon_ins,
        has_table_privilege('authenticated', 'public.content_reports', 'SELECT') as auth_sel,
        has_table_privilege('authenticated', 'public.content_reports', 'INSERT') as auth_ins,
        has_table_privilege('authenticated', 'public.content_reports', 'UPDATE') as auth_upd,
        has_table_privilege('authenticated', 'public.content_reports', 'DELETE') as auth_del
    `);
    expect(tablePrivs.rows).toEqual([
      {
        anon_sel: false,
        anon_ins: false,
        auth_sel: true,
        auth_ins: false,
        auth_upd: false,
        auth_del: false,
      },
    ]);

    const fnPrivs = await db.query<{
      anon_sub: boolean;
      auth_sub: boolean;
      anon_res: boolean;
      auth_res: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.submit_content_report(text, text, text, text)', 'EXECUTE') as anon_sub,
        has_function_privilege('authenticated', 'public.submit_content_report(text, text, text, text)', 'EXECUTE') as auth_sub,
        has_function_privilege('anon', 'public.resolve_content_report(uuid, text, text)', 'EXECUTE') as anon_res,
        has_function_privilege('authenticated', 'public.resolve_content_report(uuid, text, text)', 'EXECUTE') as auth_res
    `);
    expect(fnPrivs.rows).toEqual([
      {
        anon_sub: false,
        auth_sub: true,
        anon_res: false,
        auth_res: true,
      },
    ]);

    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // anon rechazado en tabla y RPCs con 42501
    await expectPgError(
      () =>
        asAnon(db, (tx) => tx.query('select * from public.content_reports')),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            "select public.submit_content_report('lesson', $1, 'typo', 'Descripción suficientemente larga.')",
            [LESSON_ID],
          ),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            "select public.resolve_content_report('90000000-0000-4000-8000-000000000001'::uuid, 'resolved', null)",
          ),
        ),
      '42501',
    );

    const created = await submitReport(db, LEARNER_A_ID, {
      targetType: 'lesson',
      targetId: LESSON_ID,
      category: 'typo',
      descriptionEs: 'Hay una errata visible en el saludo inicial.',
    });

    // Escritura directa bloqueada con 42501 tanto para learner como para admin
    for (const actorId of [LEARNER_A_ID, ADMIN_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              `
                insert into public.content_reports (
                  reporter_user_id, target_type, target_id, unit_id, lesson_id, category, description_es
                )
                values ($1, 'lesson', $2, 'A1-U01', $2, 'typo', 'Intento de inserción directa.')
              `,
              [actorId, LESSON_ID],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              "update public.content_reports set status = 'resolved' where id = $1",
              [created.id],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query('delete from public.content_reports where id = $1', [
              created.id,
            ]),
          ),
        '42501',
      );
    }
  });

  it('2. valida submit_content_report: auth, NULL/NBSP/longitudes (22023), borradores/inexistentes (P0002 TARGET_NOT_AVAILABLE), derivación FK y límite anti-spam 20', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // auth.uid() IS NULL -> 42501 UNAUTHENTICATED
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query(
            "select public.submit_content_report('lesson', $1, 'typo', 'Descripción suficientemente larga.')",
            [LESSON_ID],
          ),
        ),
      '42501',
      'UNAUTHENTICATED',
    );

    // Parámetros NULL, NBSP, longitudes fuera de rango, enums inválidos -> 22023
    const invalidInputs: ReadonlyArray<readonly [unknown, unknown, unknown, unknown]> = [
      [null, LESSON_ID, 'typo', 'Descripción válida de prueba.'],
      ['lesson', null, 'typo', 'Descripción válida de prueba.'],
      ['lesson', LESSON_ID, null, 'Descripción válida de prueba.'],
      ['lesson', LESSON_ID, 'typo', null],
      ['invalid', LESSON_ID, 'typo', 'Descripción válida de prueba.'],
      ['lesson', LESSON_ID, 'invalid_cat', 'Descripción válida de prueba.'],
      ['lesson', '\u00A0  \t\u00A0', 'typo', 'Descripción válida de prueba.'],
      ['lesson', 'x'.repeat(121), 'typo', 'Descripción válida de prueba.'],
      ['lesson', LESSON_ID, 'typo', '\u00A0'.repeat(30)],
      ['lesson', LESSON_ID, 'typo', '\u00A0123456789\u00A0'],
      ['lesson', LESSON_ID, 'typo', 'a'.repeat(1001)],
    ];

    for (const [tType, tId, cat, desc] of invalidInputs) {
      await expectPgError(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(
              'select public.submit_content_report($1::text, $2::text, $3::text, $4::text)',
              [tType, tId, cat, desc],
            ),
          ),
        '22023',
      );
    }

    // Borradores, sin versión publicada vigente e IDs inexistentes -> P0002 TARGET_NOT_AVAILABLE
    await db.exec(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L99', 'A1-U01', 99, 'draft')
      on conflict (id) do nothing;

      insert into public.lessons (id, unit_id, sort_order, status, current_published_version_id)
      values ('A1-U01-L98', 'A1-U01', 98, 'published', null)
      on conflict (id) do nothing;

      insert into public.units (id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status)
      values ('A1-U99', 'A1', 99, 'Draft Unit', 'Unidad borrador', 'Resumen', '[]'::jsonb, '[]'::jsonb, 'draft')
      on conflict (id) do nothing;

      insert into public.unit_assessments (id, unit_id, status)
      values ('A1-U99-ASSESS', 'A1-U99', 'draft')
      on conflict (id) do nothing;
    `);

    const unavailableTargets: ReadonlyArray<readonly ['lesson' | 'assessment', string]> = [
      ['lesson', 'A1-U01-L99'],
      ['lesson', 'A1-U01-L98'],
      ['lesson', 'A1-U99-L01'],
      ['assessment', 'A1-U99-ASSESS'],
      ['assessment', 'A1-U01-NONEXISTENT'],
      ['assessment', 'A1-U01'],
    ];

    for (const [targetType, targetId] of unavailableTargets) {
      await expectPgError(
        () =>
          submitReport(db, LEARNER_A_ID, {
            targetType,
            targetId,
            category: 'other',
            descriptionEs: 'Intento sobre objetivo inexistente o en borrador.',
          }),
        'P0002',
        'TARGET_NOT_AVAILABLE',
      );
    }

    // Derivación automática en servidor para lesson y assessment (recortando NBSP)
    const lessonReport = await submitReport(db, LEARNER_A_ID, {
      targetType: 'lesson',
      targetId: `\u00A0${LESSON_ID}\u00A0`,
      category: 'translation',
      descriptionEs:
        '\u00A0La traducción de Good evening podría aclarar el horario.\u00A0',
    });
    expect(lessonReport.target_type).toBe('lesson');
    expect(lessonReport.target_id).toBe(LESSON_ID);
    expect(lessonReport.unit_id).toBe('A1-U01');
    expect(lessonReport.lesson_id).toBe(LESSON_ID);
    expect(lessonReport.assessment_id).toBeNull();
    expect(lessonReport.status).toBe('open');
    expect(lessonReport.description_es).toBe(
      'La traducción de Good evening podría aclarar el horario.',
    );

    const assessmentReport = await submitReport(db, LEARNER_A_ID, {
      targetType: 'assessment',
      targetId: ASSESSMENT_ID,
      category: 'answer_key',
      descriptionEs:
        'En la pregunta 3 la opción aceptada parece tener una errata.',
    });
    expect(assessmentReport.target_type).toBe('assessment');
    expect(assessmentReport.target_id).toBe(ASSESSMENT_ID);
    expect(assessmentReport.unit_id).toBe('A1-U01');
    expect(assessmentReport.lesson_id).toBeNull();
    expect(assessmentReport.assessment_id).toBe(ASSESSMENT_ID);

    // Completar hasta 20 reportes abiertos/en revisión (ya llevamos 2; pasamos 1 a in_review para comprobar que cuenta)
    await resolveReport(db, ADMIN_ID, {
      reportId: lessonReport.id,
      status: 'in_review',
      resolutionNoteEs: 'En revisión editorial.',
    });

    for (let i = 3; i <= 20; i += 1) {
      await submitReport(db, LEARNER_A_ID, {
        targetType: 'lesson',
        targetId: LESSON_ID,
        category: 'other',
        descriptionEs: `Reporte de prueba número ${i} con texto suficiente.`,
      });
    }

    // Reporte n.º 21 -> P0001 TOO_MANY_OPEN_REPORTS
    await expectPgError(
      () =>
        submitReport(db, LEARNER_A_ID, {
          targetType: 'lesson',
          targetId: LESSON_ID,
          category: 'other',
          descriptionEs: 'Reporte número 21 que debe ser bloqueado por límite.',
        }),
      'P0001',
      'TOO_MANY_OPEN_REPORTS',
    );

    // Al resolver 1 reporte como admin, se desbloquea el envío del siguiente
    await resolveReport(db, ADMIN_ID, {
      reportId: assessmentReport.id,
      status: 'resolved',
      resolutionNoteEs: 'Revisado y verificado.',
    });

    const report21AfterResolve = await submitReport(db, LEARNER_A_ID, {
      targetType: 'assessment',
      targetId: ASSESSMENT_ID,
      category: 'ui_bug',
      descriptionEs:
        'Reporte posterior a resolución administrativa exitosa.',
    });
    expect(report21AfterResolve.status).toBe('open');
  });

  it('3. aísla lectura por usuario (learner B ve 0 reportes de learner A; admin ve todos)', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, LEARNER_B_ID, 'Estudiante B');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    const reportA = await submitReport(db, LEARNER_A_ID, {
      targetType: 'lesson',
      targetId: LESSON_ID,
      category: 'typo',
      descriptionEs: 'Reporte privado del estudiante A sobre la lección.',
    });
    const reportB = await submitReport(db, LEARNER_B_ID, {
      targetType: 'assessment',
      targetId: ASSESSMENT_ID,
      category: 'ui_bug',
      descriptionEs: 'Reporte privado del estudiante B sobre la evaluación.',
    });

    const visibleToA = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ id: string }>('select id from public.content_reports'),
    );
    expect(visibleToA.rows.map((r) => r.id)).toEqual([reportA.id]);

    const visibleToB = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
      tx.query<{ id: string }>('select id from public.content_reports'),
    );
    expect(visibleToB.rows.map((r) => r.id)).toEqual([reportB.id]);

    const visibleToAdmin = await asAuthenticated(db, ADMIN_ID, (tx) =>
      tx.query<{ id: string }>(
        'select id from public.content_reports order by created_at asc',
      ),
    );
    expect(visibleToAdmin.rows.map((r) => r.id)).toEqual([
      reportA.id,
      reportB.id,
    ]);
  });

  it('4. valida resolve_content_report: RBAC estricto, P0002 REPORT_NOT_FOUND, 22023, NBSP->null, transiciones y ON DELETE SET NULL', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, EDITOR_ID, 'Editor');
    await createAuthUser(db, REVIEWER_ID, 'Revisor');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await createAuthUser(db, TEMP_ADMIN_ID, 'Admin Temporal');
    await grantRoleAsOwner(db, EDITOR_ID, 'editor');
    await grantRoleAsOwner(db, REVIEWER_ID, 'reviewer');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');
    await grantRoleAsOwner(db, TEMP_ADMIN_ID, 'admin');

    const report = await submitReport(db, LEARNER_A_ID, {
      targetType: 'lesson',
      targetId: LESSON_ID,
      category: 'typo',
      descriptionEs: 'Reporte para probar ciclo de resolución completo.',
    });

    // auth.uid() IS NULL -> 42501 UNAUTHENTICATED
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query(
            "select public.resolve_content_report($1::uuid, 'resolved', null)",
            [report.id],
          ),
        ),
      '42501',
      'UNAUTHENTICATED',
    );

    // learner, editor y reviewer -> 42501 ADMIN_ROLE_REQUIRED
    for (const nonAdminId of [LEARNER_A_ID, EDITOR_ID, REVIEWER_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, nonAdminId, (tx) =>
            tx.query(
              "select public.resolve_content_report($1::uuid, 'resolved', 'Sin permiso')",
              [report.id],
            ),
          ),
        '42501',
        'ADMIN_ROLE_REQUIRED',
      );
    }

    // Parámetros inválidos -> 22023
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            "select public.resolve_content_report(null::uuid, 'resolved', null)",
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.resolve_content_report($1::uuid, null::text, null)',
            [report.id],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            "select public.resolve_content_report($1::uuid, 'open', null)",
            [report.id],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            "select public.resolve_content_report($1::uuid, 'resolved', $2::text)",
            [report.id, 'n'.repeat(1001)],
          ),
        ),
      '22023',
    );

    // UUID inexistente -> P0002 REPORT_NOT_FOUND
    await expectPgError(
      () =>
        resolveReport(db, ADMIN_ID, {
          reportId: '99999999-9999-4999-8999-999999999999',
          status: 'resolved',
          resolutionNoteEs: 'No existe.',
        }),
      'P0002',
      'REPORT_NOT_FOUND',
    );

    // Transición open -> in_review con nota solo NBSP normalizada a null
    const inReview = await resolveReport(db, ADMIN_ID, {
      reportId: report.id,
      status: 'in_review',
      resolutionNoteEs: '\u00A0  \t\n\u00A0',
    });
    expect(inReview.status).toBe('in_review');
    expect(inReview.resolution_note_es).toBeNull();
    expect(inReview.resolved_by).toBeNull();
    expect(inReview.resolved_at).toBeNull();

    // Transición in_review -> resolved con nota recortada
    const resolved = await resolveReport(db, ADMIN_ID, {
      reportId: report.id,
      status: 'resolved',
      resolutionNoteEs: '\u00A0Errata corregida en borrador v2.\u00A0',
    });
    expect(resolved.status).toBe('resolved');
    expect(resolved.resolution_note_es).toBe('Errata corregida en borrador v2.');
    expect(resolved.resolved_by).toBe(ADMIN_ID);
    expect(resolved.resolved_at).not.toBeNull();

    // Reapertura resolved -> in_review limpia resolved_by y resolved_at sin 23514
    const reopened = await resolveReport(db, ADMIN_ID, {
      reportId: report.id,
      status: 'in_review',
      resolutionNoteEs: 'Reabierto para segunda verificación.',
    });
    expect(reopened.status).toBe('in_review');
    expect(reopened.resolved_by).toBeNull();
    expect(reopened.resolved_at).toBeNull();
    expect(reopened.resolution_note_es).toBe(
      'Reabierto para segunda verificación.',
    );

    // Transición a dismissed por admin temporal y luego DELETE del admin temporal -> ON DELETE SET NULL sobrevive al CHECK
    const dismissed = await resolveReport(db, TEMP_ADMIN_ID, {
      reportId: report.id,
      status: 'dismissed',
      resolutionNoteEs: 'Comportamiento esperado según estándar US.',
    });
    expect(dismissed.status).toBe('dismissed');
    expect(dismissed.resolved_by).toBe(TEMP_ADMIN_ID);
    expect(dismissed.resolved_at).not.toBeNull();

    await db.query('delete from auth.users where id = $1', [TEMP_ADMIN_ID]);

    const afterAdminDeleted = await asAuthenticated(db, ADMIN_ID, (tx) =>
      tx.query<{ payload: unknown }>(
        'select to_jsonb(cr) as payload from public.content_reports as cr where cr.id = $1',
        [report.id],
      ),
    );
    expect(afterAdminDeleted.rows).toHaveLength(1);
    const parsedAfterDelete = ContentReportRecordSchema.parse(
      afterAdminDeleted.rows[0]?.payload,
    );
    expect(parsedAfterDelete.status).toBe('dismissed');
    expect(parsedAfterDelete.resolved_by).toBeNull();
    expect(parsedAfterDelete.resolved_at).not.toBeNull();
  });
});
