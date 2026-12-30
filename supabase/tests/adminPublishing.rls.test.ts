import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  CreateLessonDraftResponseSchema,
  PublishLessonVersionResponseSchema,
  type CreateLessonDraftResponse,
  type PublishLessonVersionResponse,
} from '../../src/domain/adminPublishing.ts';
import {
  findForbiddenPublicCurriculumKeys,
  PublicLessonVersionSchema,
} from '../../src/domain/curriculumSchema.ts';
import { SubmitReviewAttemptResponseSchema } from '../../src/domain/smartReview.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const LEARNER_ID = '11111111-1111-4111-8111-111111111111';
const EDITOR_ID = '22222222-2222-4222-8222-222222222222';
const REVIEWER_ID = '33333333-3333-4333-8333-333333333333';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';

const LESSON_ID = 'A1-U01-L01';
const LESSON_V1_ID = '10000000-0000-4000-8000-000000000101';
const EX01_V1_ID = '20000000-0000-4000-8000-000000000101';
const EX02_V1_ID = '20000000-0000-4000-8000-000000000102';
const EX03_V1_ID = '20000000-0000-4000-8000-000000000103';
const EX04_V1_ID = '20000000-0000-4000-8000-000000000104';
const EX05_V1_ID = '20000000-0000-4000-8000-000000000105';
const EX06_V1_ID = '20000000-0000-4000-8000-000000000106';
const REV_ITEM_01_ID = 'REV-A1-U01-L01-01';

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

function loadMigrationSqlFiles(): string[] {
  const filenames = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

  if (filenames.length === 0) {
    throw new Error(`No SQL migrations found in ${MIGRATIONS_DIR}`);
  }

  return filenames.map((filename) =>
    readFileSync(path.join(MIGRATIONS_DIR, filename), 'utf8'),
  );
}

async function createMigratedDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SUPABASE_ENV_SHIM_SQL);

  for (const sql of loadMigrationSqlFiles()) {
    await db.exec(sql);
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

async function createDraftAsAdmin(
  db: PGlite,
  adminId: string,
  params: {
    readonly lessonId: string;
    readonly titleEs?: string | null;
    readonly summaryEs?: string | null;
    readonly changeNoteEs?: string | null;
  },
): Promise<CreateLessonDraftResponse> {
  const res = await asAuthenticated(db, adminId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.create_lesson_draft_from_published($1::text, $2::text, $3::text, $4::text) as payload',
      [
        params.lessonId,
        params.titleEs ?? null,
        params.summaryEs ?? null,
        params.changeNoteEs ?? null,
      ],
    ),
  );
  const rawPayload = res.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return CreateLessonDraftResponseSchema.parse(rawPayload);
}

async function publishDraftAsAdmin(
  db: PGlite,
  adminId: string,
  lessonVersionId: string,
  reasonEs: string | null = null,
): Promise<PublishLessonVersionResponse> {
  const res = await asAuthenticated(db, adminId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.publish_lesson_version($1::uuid, $2::text) as payload',
      [lessonVersionId, reasonEs],
    ),
  );
  const rawPayload = res.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return PublishLessonVersionResponseSchema.parse(rawPayload);
}

async function submitAllSixV1ExercisesAndComplete(
  db: PGlite,
  userId: string,
): Promise<void> {
  const submissions: ReadonlyArray<readonly [string, unknown]> = [
    [EX01_V1_ID, { selected_option_id: 'b' }],
    [EX02_V1_ID, { selected_option_id: 'c' }],
    [EX03_V1_ID, { text: "I'm" }],
    [EX04_V1_ID, { text: 'from' }],
    [EX05_V1_ID, { ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'] }],
    [EX06_V1_ID, { ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'] }],
  ];

  for (const [evId, payload] of submissions) {
    await asAuthenticated(db, userId, (tx) =>
      tx.query('select public.submit_exercise_attempt($1::uuid, $2::jsonb)', [
        evId,
        JSON.stringify(payload),
      ]),
    );
  }

  await asAuthenticated(db, userId, (tx) =>
    tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
  );
}

describe('T-10 Publicación administrativa inmutable (audit_logs y RPCs admin)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  }, 30_000);

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS, índices, privilegios mínimos, append-only P0001 y CHECK recursivo en audit_logs', async () => {
    const rlsRes = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `
        select c.relname, c.relrowsecurity
        from pg_class as c
        join pg_namespace as n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relname = 'audit_logs'
      `,
    );
    expect(rlsRes.rows).toEqual([
      { relname: 'audit_logs', relrowsecurity: true },
    ]);

    const indexesRes = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename = 'audit_logs'
    `);
    const indexNames = indexesRes.rows.map((row) => row.indexname);
    expect(indexNames).toContain('idx_audit_logs_created_at');
    expect(indexNames).toContain('idx_audit_logs_lesson_created_at');
    expect(indexNames).toContain('idx_audit_logs_actor_user_id');

    const tablePrivs = await db.query<{
      anon_sel: boolean;
      anon_ins: boolean;
      auth_sel: boolean;
      auth_ins: boolean;
      auth_upd: boolean;
      auth_del: boolean;
    }>(`
      select
        has_table_privilege('anon', 'public.audit_logs', 'SELECT') as anon_sel,
        has_table_privilege('anon', 'public.audit_logs', 'INSERT') as anon_ins,
        has_table_privilege('authenticated', 'public.audit_logs', 'SELECT') as auth_sel,
        has_table_privilege('authenticated', 'public.audit_logs', 'INSERT') as auth_ins,
        has_table_privilege('authenticated', 'public.audit_logs', 'UPDATE') as auth_upd,
        has_table_privilege('authenticated', 'public.audit_logs', 'DELETE') as auth_del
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
      anon_draft: boolean;
      auth_draft: boolean;
      anon_pub: boolean;
      auth_pub: boolean;
      anon_trig: boolean;
      auth_trig: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.create_lesson_draft_from_published(text, text, text, text)', 'EXECUTE') as anon_draft,
        has_function_privilege('authenticated', 'public.create_lesson_draft_from_published(text, text, text, text)', 'EXECUTE') as auth_draft,
        has_function_privilege('anon', 'public.publish_lesson_version(uuid, text)', 'EXECUTE') as anon_pub,
        has_function_privilege('authenticated', 'public.publish_lesson_version(uuid, text)', 'EXECUTE') as auth_pub,
        has_function_privilege('anon', 'private.enforce_audit_logs_append_only()', 'EXECUTE') as anon_trig,
        has_function_privilege('authenticated', 'private.enforce_audit_logs_append_only()', 'EXECUTE') as auth_trig
    `);
    expect(fnPrivs.rows).toEqual([
      {
        anon_draft: false,
        auth_draft: true,
        anon_pub: false,
        auth_pub: true,
        anon_trig: false,
        auth_trig: false,
      },
    ]);

    await createAuthUser(db, ADMIN_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');
    await createAuthUser(db, LEARNER_ID, 'Estudiante');

    // CHECK recursivo bloquea claves prohibidas y metadata no-objeto -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.audit_logs (
              actor_user_id, action, entity_type, entity_id, lesson_id, metadata
            )
            values ($1, 'create_lesson_draft', 'lesson_version', $2, $3, $4::jsonb)
          `,
          [
            ADMIN_ID,
            LESSON_V1_ID,
            LESSON_ID,
            JSON.stringify({ nested: { answer_spec: { expected_answer: 'x' } } }),
          ],
        ),
      '23514',
    );
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.audit_logs (
              actor_user_id, action, entity_type, entity_id, lesson_id, metadata
            )
            values ($1, 'create_lesson_draft', 'lesson_version', $2, $3, '[]'::jsonb)
          `,
          [ADMIN_ID, LESSON_V1_ID, LESSON_ID],
        ),
      '23514',
    );

    // Inserción legítima vía RPC crea registro; luego UPDATE/DELETE incluso como owner fallan con P0001
    const draft = await createDraftAsAdmin(db, ADMIN_ID, {
      lessonId: LESSON_ID,
      changeNoteEs: '   ',
    });

    const noteCheck = await db.query<{ note: string | null }>(
      "select metadata ->> 'change_note_es' as note from public.audit_logs where id = $1",
      [draft.audit_log_id],
    );
    expect(noteCheck.rows[0]?.note).toBeNull();

    await expectPgError(
      () =>
        db.query(
          "update public.audit_logs set metadata = '{}'::jsonb where id = $1",
          [draft.audit_log_id],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query('delete from public.audit_logs where id = $1', [
          draft.audit_log_id,
        ]),
      'P0001',
    );

    // Escritura directa bloqueada con 42501 incluso para admin y learner
    for (const actorId of [LEARNER_ID, ADMIN_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              `
                insert into public.audit_logs (
                  actor_user_id, action, entity_type, entity_id, lesson_id, metadata
                )
                values ($1, 'create_lesson_draft', 'lesson_version', $2, $3, '{}'::jsonb)
              `,
              [actorId, LESSON_V1_ID, LESSON_ID],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              "update public.audit_logs set metadata = '{}'::jsonb where id = $1",
              [draft.audit_log_id],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query('delete from public.audit_logs where id = $1', [
              draft.audit_log_id,
            ]),
          ),
        '42501',
      );
    }
  });

  it('2. bloquea escalación de privilegios (anon, auth.uid() null, learner, editor, reviewer) sin mutaciones ni logs', async () => {
    await createAuthUser(db, LEARNER_ID, 'Estudiante');
    await createAuthUser(db, EDITOR_ID, 'Editor');
    await createAuthUser(db, REVIEWER_ID, 'Revisor');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, EDITOR_ID, 'editor');
    await grantRoleAsOwner(db, REVIEWER_ID, 'reviewer');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // anon rechazado en tabla y RPCs con 42501
    await expectPgError(
      () => asAnon(db, (tx) => tx.query('select * from public.audit_logs')),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text)',
            [LESSON_ID],
          ),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query('select public.publish_lesson_version($1::uuid)', [
            LESSON_V1_ID,
          ]),
        ),
      '42501',
    );

    // authenticated con auth.uid() IS NULL -> 42501 + hint UNAUTHENTICATED
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text)',
            [LESSON_ID],
          ),
        ),
      '42501',
      'UNAUTHENTICATED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query('select public.publish_lesson_version($1::uuid)', [
            LESSON_V1_ID,
          ]),
        ),
      '42501',
      'UNAUTHENTICATED',
    );

    // learner, editor y reviewer -> 42501 + hint ADMIN_ROLE_REQUIRED en ambos RPCs
    for (const nonAdminId of [LEARNER_ID, EDITOR_ID, REVIEWER_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, nonAdminId, (tx) =>
            tx.query(
              'select public.create_lesson_draft_from_published($1::text)',
              [LESSON_ID],
            ),
          ),
        '42501',
        'ADMIN_ROLE_REQUIRED',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, nonAdminId, (tx) =>
            tx.query('select public.publish_lesson_version($1::uuid)', [
              LESSON_V1_ID,
            ]),
          ),
        '42501',
        'ADMIN_ROLE_REQUIRED',
      );
    }

    // 0 mutaciones en lesson_versions (siguen las 45 sembradas de A1/A2/B1-U01, U02 y U03) y 0 filas en audit_logs
    const counts = await db.query<{ lv_count: number; log_count: number }>(`
      select
        (select count(*)::int from public.lesson_versions) as lv_count,
        (select count(*)::int from public.audit_logs) as log_count
    `);
    expect(counts.rows[0]).toEqual({ lv_count: 45, log_count: 0 });

    // Aunque exista un registro en audit_logs creado por admin, roles no-admin ven 0 filas
    await createDraftAsAdmin(db, ADMIN_ID, { lessonId: LESSON_ID });
    for (const nonAdminId of [LEARNER_ID, EDITOR_ID, REVIEWER_ID]) {
      const visible = await asAuthenticated(db, nonAdminId, (tx) =>
        tx.query('select * from public.audit_logs'),
      );
      expect(visible.rows).toHaveLength(0);
    }
    const adminVisible = await asAuthenticated(db, ADMIN_ID, (tx) =>
      tx.query('select * from public.audit_logs'),
    );
    expect(adminVisible.rows).toHaveLength(1);
  });

  it('3. valida entradas (22023), rechaza borradores duplicados/corruptos/enlace cruzado/ruptura de Smart Review sin retirar v1', async () => {
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // Validación de parámetros 22023 en create_lesson_draft_from_published
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text)',
            ['   '],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text, $2::text)',
            [LESSON_ID, '   '],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text, $2::text)',
            [LESSON_ID, 'a'.repeat(201)],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text, null, $2::text)',
            [LESSON_ID, '   '],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text, null, $2::text)',
            [LESSON_ID, 'b'.repeat(1001)],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text, null, null, $2::text)',
            [LESSON_ID, 'c'.repeat(501)],
          ),
        ),
      '22023',
    );

    // P0002 para lección inexistente
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text)',
            ['A1-U99-L99'],
          ),
        ),
      'P0002',
    );

    // Validación 22023 / P0002 / LESSON_VERSION_NOT_DRAFT en publish_lesson_version
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query('select public.publish_lesson_version(null::uuid)'),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.publish_lesson_version($1::uuid, $2::text)',
            [LESSON_V1_ID, 'r'.repeat(501)],
          ),
        ),
      '22023',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query('select public.publish_lesson_version($1::uuid)', [
            '99999999-9999-4999-8999-999999999999',
          ]),
        ),
      'P0002',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query('select public.publish_lesson_version($1::uuid)', [
            LESSON_V1_ID,
          ]),
        ),
      'P0001',
      'LESSON_VERSION_NOT_DRAFT',
    );

    // Crear borrador v2 válido y comprobar rechazo de borrador duplicado (DRAFT_ALREADY_EXISTS)
    const draftV2 = await createDraftAsAdmin(db, ADMIN_ID, {
      lessonId: LESSON_ID,
      titleEs: 'Saludos y presentaciones (v2)',
      changeNoteEs: 'Actualización de prueba',
    });
    expect(draftV2.version_number).toBe(2);
    expect(draftV2.cloned_exercises_count).toBe(6);

    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_ID, (tx) =>
          tx.query(
            'select public.create_lesson_draft_from_published($1::text)',
            [LESSON_ID],
          ),
        ),
      'P0001',
      'DRAFT_ALREADY_EXISTS',
    );

    // Validar que v2 pasa PublicLessonVersionSchema y mantiene content_version = 2 en content_json y prompt_payload
    const v2RowRes = await db.query<{
      id: string;
      lesson_id: string;
      version_number: number;
      status: string;
      title_en: string;
      title_es: string;
      summary_es: string;
      estimated_minutes: number;
      content_json: unknown;
    }>(
      `
        select id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        from public.lesson_versions
        where id = $1
      `,
      [draftV2.draft_version_id],
    );
    const parsedV2 = PublicLessonVersionSchema.safeParse(v2RowRes.rows[0]);
    expect(parsedV2.success).toBe(true);
    if (parsedV2.success) {
      const practiceSection = parsedV2.data.content_json.sections.find(
        (sec) => sec.type === 'practice',
      );
      expect(practiceSection?.type).toBe('practice');
      if (practiceSection && practiceSection.type === 'practice') {
        expect(
          practiceSection.exercises.every((ex) => ex.content_version === 2),
        ).toBe(true);
      }
    }

    const v2EvVersions = await db.query<{ cv: string }>(
      `
        select prompt_payload ->> 'content_version' as cv
        from public.exercise_versions
        where lesson_version_id = $1
      `,
      [draftV2.draft_version_id],
    );
    expect(v2EvVersions.rows).toHaveLength(6);
    expect(v2EvVersions.rows.every((r) => r.cv === '2')).toBe(true);

    // Vector A: borrador con clave de respuesta eliminada -> INCOMPLETE_DRAFT_EXERCISES
    const ex02DraftRes = await db.query<{ id: string }>(
      `
        select id from public.exercise_versions
        where lesson_version_id = $1 and exercise_id = 'A1-U01-L01-EX02'
      `,
      [draftV2.draft_version_id],
    );
    const ex02DraftId = ex02DraftRes.rows[0]!.id;
    const savedKeyRes = await db.query<{ answer_spec: unknown }>(
      'select answer_spec from public.exercise_answer_keys where exercise_version_id = $1',
      [ex02DraftId],
    );
    await db.query(
      'delete from public.exercise_answer_keys where exercise_version_id = $1',
      [ex02DraftId],
    );
    await expectPgError(
      () => publishDraftAsAdmin(db, ADMIN_ID, draftV2.draft_version_id),
      'P0001',
      'INCOMPLETE_DRAFT_EXERCISES',
    );
    // Restaurar clave para probar los siguientes vectores
    await db.query(
      'insert into public.exercise_answer_keys (exercise_version_id, answer_spec) values ($1, $2::jsonb)',
      [ex02DraftId, JSON.stringify(savedKeyRes.rows[0]!.answer_spec)],
    );

    // Vector B: borrador con ejercicio perteneciente a OTRA lección -> INCOMPLETE_DRAFT_EXERCISES
    await db.exec(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L99', 'A1-U01', 99, 'draft')
      on conflict (id) do nothing;
      insert into public.exercises (id, lesson_id, sort_order)
      values ('A1-U01-L99-EX01', 'A1-U01-L99', 1)
      on conflict (id) do nothing;
    `);
    const foreignEvRes = await db.query<{ id: string }>(
      `
        insert into public.exercise_versions (
          exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          'A1-U01-L99-EX01',
          $1,
          1,
          'draft',
          'multiple_choice',
          '{"exercise_id":"A1-U01-L99-EX01","type":"multiple_choice","options":[{"id":"a","text":"Hi"},{"id":"b","text":"Bye"}]}'::jsonb,
          1
        )
        returning id
      `,
      [draftV2.draft_version_id],
    );
    const foreignEvId = foreignEvRes.rows[0]!.id;
    await db.query(
      `insert into public.exercise_answer_keys (exercise_version_id, answer_spec) values ($1, '{"exercise_type":"multiple_choice","correct_option_id":"a"}'::jsonb)`,
      [foreignEvId],
    );
    await expectPgError(
      () => publishDraftAsAdmin(db, ADMIN_ID, draftV2.draft_version_id),
      'P0001',
      'INCOMPLETE_DRAFT_EXERCISES',
    );
    await db.query(
      'delete from public.exercise_answer_keys where exercise_version_id = $1',
      [foreignEvId],
    );
    await db.query('delete from public.exercise_versions where id = $1', [
      foreignEvId,
    ]);

    // Vector C: borrador que omite EX01 (vinculado a review_items publicado) -> MISSING_REVIEW_LINKED_EXERCISES
    const ex01DraftRes = await db.query<{ id: string }>(
      `
        select id from public.exercise_versions
        where lesson_version_id = $1 and exercise_id = 'A1-U01-L01-EX01'
      `,
      [draftV2.draft_version_id],
    );
    const ex01DraftId = ex01DraftRes.rows[0]!.id;
    await db.query(
      'delete from public.exercise_answer_keys where exercise_version_id = $1',
      [ex01DraftId],
    );
    await db.query('delete from public.exercise_versions where id = $1', [
      ex01DraftId,
    ]);
    await expectPgError(
      () => publishDraftAsAdmin(db, ADMIN_ID, draftV2.draft_version_id),
      'P0001',
      'MISSING_REVIEW_LINKED_EXERCISES',
    );

    // Vector D: borrador sin ningún ejercicio -> INCOMPLETE_DRAFT_EXERCISES
    await db.query(
      `
        delete from public.exercise_answer_keys
        where exercise_version_id in (
          select id from public.exercise_versions where lesson_version_id = $1
        )
      `,
      [draftV2.draft_version_id],
    );
    await db.query(
      'delete from public.exercise_versions where lesson_version_id = $1',
      [draftV2.draft_version_id],
    );
    await expectPgError(
      () => publishDraftAsAdmin(db, ADMIN_ID, draftV2.draft_version_id),
      'P0001',
      'INCOMPLETE_DRAFT_EXERCISES',
    );

    // Confirmar atomicidad: v1 sigue publicada y vigente tras todos los rechazos
    const lessonState = await db.query<{
      current_published_version_id: string;
      v1_status: string;
    }>(
      `
        select l.current_published_version_id, lv.status as v1_status
        from public.lessons as l
        join public.lesson_versions as lv on lv.id = $1
        where l.id = $2
      `,
      [LESSON_V1_ID, LESSON_ID],
    );
    expect(lessonState.rows[0]).toEqual({
      current_published_version_id: LESSON_V1_ID,
      v1_status: 'published',
    });
  });

  it('4. publica v2 inmutable, retira v1, preserva exercise_attempts/lesson_progress previos, bloquea intentos sobre v1 retirada y mantiene operativo v2 + Smart Review', async () => {
    await createAuthUser(db, LEARNER_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // Estudiante completa A1-U01-L01 en v1
    await submitAllSixV1ExercisesAndComplete(db, LEARNER_ID);

    const progressBefore = await db.query<{
      status: string;
      completed_lesson_version_id: string;
      completed_content_version: number;
      completed_at: Date;
    }>(
      `
        select status, completed_lesson_version_id, completed_content_version, completed_at
        from public.lesson_progress
        where user_id = $1 and lesson_id = $2
      `,
      [LEARNER_ID, LESSON_ID],
    );
    expect(progressBefore.rows).toHaveLength(1);
    expect(progressBefore.rows[0]?.completed_lesson_version_id).toBe(
      LESSON_V1_ID,
    );
    expect(progressBefore.rows[0]?.completed_content_version).toBe(1);

    const attemptsBefore = await db.query<{ count: number }>(
      'select count(*)::int as count from public.exercise_attempts where user_id = $1 and lesson_version_id = $2',
      [LEARNER_ID, LESSON_V1_ID],
    );
    expect(attemptsBefore.rows[0]?.count).toBe(6);

    // Admin crea borrador v2 y lo publica con motivo editorial
    const draftV2 = await createDraftAsAdmin(db, ADMIN_ID, {
      lessonId: LESSON_ID,
      titleEs: 'Saludos y presentaciones básicas (edición revisada)',
      summaryEs:
        'Aprende a saludar según el momento del día, despedirte con naturalidad y presentarte con claridad.',
      changeNoteEs: 'Mejora de claridad en el título y resumen',
    });

    const published = await publishDraftAsAdmin(
      db,
      ADMIN_ID,
      draftV2.draft_version_id,
      'Revisión académica aprobada',
    );
    expect(published.lesson_id).toBe(LESSON_ID);
    expect(published.published_version_id).toBe(draftV2.draft_version_id);
    expect(published.published_version_number).toBe(2);
    expect(published.retired_version_id).toBe(LESSON_V1_ID);
    expect(published.retired_version_number).toBe(1);
    expect(published.published_exercises_count).toBe(6);
    expect(published.published_by).toBe(ADMIN_ID);

    // Verificar estado de lessons, v1 (retired) y v2 (published)
    const versionsState = await db.query<{
      id: string;
      version_number: number;
      status: string;
      published_by: string | null;
      retired_at: Date | null;
    }>(
      `
        select id, version_number, status, published_by, retired_at
        from public.lesson_versions
        where lesson_id = $1
        order by version_number asc
      `,
      [LESSON_ID],
    );
    expect(versionsState.rows).toHaveLength(2);
    expect(versionsState.rows[0]?.status).toBe('retired');
    expect(versionsState.rows[0]?.retired_at).not.toBeNull();
    expect(versionsState.rows[1]?.id).toBe(draftV2.draft_version_id);
    expect(versionsState.rows[1]?.status).toBe('published');
    expect(versionsState.rows[1]?.published_by).toBe(ADMIN_ID);

    const lessonPointer = await db.query<{
      current_published_version_id: string;
    }>('select current_published_version_id from public.lessons where id = $1', [
      LESSON_ID,
    ]);
    expect(lessonPointer.rows[0]?.current_published_version_id).toBe(
      draftV2.draft_version_id,
    );

    // v2 publicada pasa PublicLessonVersionSchema
    const v2PublicRow = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{
        id: string;
        lesson_id: string;
        version_number: number;
        status: string;
        title_en: string;
        title_es: string;
        summary_es: string;
        estimated_minutes: number;
        content_json: unknown;
      }>(
        `
          select id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
          from public.lesson_versions
          where lesson_id = $1
        `,
        [LESSON_ID],
      ),
    );
    expect(v2PublicRow.rows).toHaveLength(1);
    expect(PublicLessonVersionSchema.safeParse(v2PublicRow.rows[0]).success).toBe(
      true,
    );

    // Inmutabilidad post-publicación de v1, v2 y exercise_answer_keys de v2 -> P0001
    await expectPgError(
      () =>
        db.query(
          "update public.lesson_versions set title_es = 'Alterado' where id = $1",
          [LESSON_V1_ID],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query(
          "update public.lesson_versions set title_es = 'Alterado' where id = $1",
          [draftV2.draft_version_id],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query('delete from public.lesson_versions where id = $1', [
          draftV2.draft_version_id,
        ]),
      'P0001',
    );

    const ex01V2Res = await db.query<{ id: string }>(
      `
        select id from public.exercise_versions
        where lesson_version_id = $1 and exercise_id = 'A1-U01-L01-EX01'
      `,
      [draftV2.draft_version_id],
    );
    const ex01V2Id = ex01V2Res.rows[0]!.id;

    await expectPgError(
      () =>
        db.query(
          "update public.exercise_answer_keys set answer_spec = '{}'::jsonb where exercise_version_id = $1",
          [ex01V2Id],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query(
          'delete from public.exercise_answer_keys where exercise_version_id = $1',
          [ex01V2Id],
        ),
      'P0001',
    );

    // Integridad histórica intacta: exercise_attempts y lesson_progress siguen referenciando v1
    const attemptsAfterPublish = await db.query<{ count: number }>(
      'select count(*)::int as count from public.exercise_attempts where user_id = $1 and lesson_version_id = $2',
      [LEARNER_ID, LESSON_V1_ID],
    );
    expect(attemptsAfterPublish.rows[0]?.count).toBe(6);

    const progressAfterPublish = await db.query<{
      status: string;
      completed_lesson_version_id: string;
      completed_content_version: number;
      completed_at: Date;
    }>(
      `
        select status, completed_lesson_version_id, completed_content_version, completed_at
        from public.lesson_progress
        where user_id = $1 and lesson_id = $2
      `,
      [LEARNER_ID, LESSON_ID],
    );
    expect(progressAfterPublish.rows[0]?.status).toBe('completed');
    expect(progressAfterPublish.rows[0]?.completed_lesson_version_id).toBe(
      LESSON_V1_ID,
    );
    expect(progressAfterPublish.rows[0]?.completed_content_version).toBe(1);
    expect(progressAfterPublish.rows[0]?.completed_at.toISOString()).toBe(
      progressBefore.rows[0]?.completed_at.toISOString(),
    );

    // Intentar responder un exercise_version retirado de v1 falla con P0002
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [EX01_V1_ID, JSON.stringify({ selected_option_id: 'b' })],
          ),
        ),
      'P0002',
    );

    // Responder sobre v2 publicada funciona y registra content_version = 2 sin alterar el cierre histórico en v1
    const v2AttemptRes = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ payload: { content_version: number; is_correct: boolean } }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as payload',
        [ex01V2Id, JSON.stringify({ selected_option_id: 'b' })],
      ),
    );
    expect(v2AttemptRes.rows[0]?.payload.content_version).toBe(2);
    expect(v2AttemptRes.rows[0]?.payload.is_correct).toBe(true);

    // Smart Review sobre REV-A1-U01-L01-01 funciona contra EX01 de v2
    const reviewRes = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ payload: unknown }>(
        'select public.submit_review_attempt($1::text, $2::jsonb) as payload',
        [REV_ITEM_01_ID, JSON.stringify({ selected_option_id: 'b' })],
      ),
    );
    const parsedReview = SubmitReviewAttemptResponseSchema.parse(
      reviewRes.rows[0]?.payload,
    );
    expect(parsedReview.attempt.content_version).toBe(2);
    expect(parsedReview.attempt.is_correct).toBe(true);

    // Verificar audit_logs registrados con quién, qué versión y cuándo
    const logs = await asAuthenticated(db, ADMIN_ID, (tx) =>
      tx.query<{
        actor_user_id: string;
        action: string;
        entity_id: string;
        lesson_id: string;
        metadata: Record<string, unknown>;
      }>(
        `
          select actor_user_id, action, entity_id, lesson_id, metadata
          from public.audit_logs
          order by created_at asc, action asc
        `,
      ),
    );
    expect(logs.rows).toHaveLength(2);
    expect(findForbiddenPublicCurriculumKeys(logs.rows)).toEqual([]);
    expect(logs.rows.map((r) => r.action)).toEqual([
      'create_lesson_draft',
      'publish_lesson_version',
    ]);
    expect(logs.rows.every((r) => r.actor_user_id === ADMIN_ID)).toBe(true);
    expect(logs.rows.every((r) => r.lesson_id === LESSON_ID)).toBe(true);
    expect(logs.rows[1]?.metadata.published_version_number).toBe(2);
    expect(logs.rows[1]?.metadata.retired_version_number).toBe(1);
    expect(logs.rows[1]?.metadata.reason_es).toBe(
      'Revisión académica aprobada',
    );
  });
});
