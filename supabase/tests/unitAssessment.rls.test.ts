import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  FORBIDDEN_PUBLIC_CURRICULUM_KEYS,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
} from '../../src/domain/curriculumSchema.ts';
import {
  PublicAssessmentItemSchema,
  SubmitUnitAssessmentResponseSchema,
  UnitAssessmentBlueprintSchema,
  UnitAssessmentGuidedProductiveTaskSchema,
  UnitAssessmentReadingStimulusSchema,
  type SubmitUnitAssessmentResponse,
} from '../../src/domain/unitAssessment.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');
const T17_MIGRATION_FILE =
  '20261226000300_unit_assessments_and_seed_a1_u01_assess.sql';

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

const ASSESS_VERSION_V1_ID = '30000000-0000-4000-8000-000000000101';
const ASSESS_ITEM_Q01_ID = '40000000-0000-4000-8000-000000000101';

const LESSON_VERSION_IDS = [
  { lessonId: 'A1-U01-L01', versionId: '10000000-0000-4000-8000-000000000101' },
  { lessonId: 'A1-U01-L02', versionId: '10000000-0000-4000-8000-000000000201' },
  { lessonId: 'A1-U01-L03', versionId: '10000000-0000-4000-8000-000000000301' },
  { lessonId: 'A1-U01-L04', versionId: '10000000-0000-4000-8000-000000000401' },
  { lessonId: 'A1-U01-L05', versionId: '10000000-0000-4000-8000-000000000501' },
] as const;

const PERFECT_RESPONSES: Record<string, unknown> = {
  'A1-U01-ASSESS-Q01': { selected_option_id: 'b' },
  'A1-U01-ASSESS-Q02': { selected_option_id: 'c' },
  'A1-U01-ASSESS-Q03': { selected_option_id: 'b' },
  'A1-U01-ASSESS-Q04': { text: 'it’s' },
  'A1-U01-ASSESS-Q05': { text: "'re not" },
  'A1-U01-ASSESS-Q06': { text: 'from' },
  'A1-U01-ASSESS-Q07': { ordered_tokens: ['What', 'is', 'your', 'name?'] },
  'A1-U01-ASSESS-Q08': {
    ordered_tokens: ['This', 'is', 'my', 'colleague,', 'David.'],
  },
  'A1-U01-ASSESS-Q09': { selected_option_id: 'b' },
  'A1-U01-ASSESS-Q10': { selected_option_id: 'false' },
};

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

  -- Réplica fiel de pg_default_acl de Supabase real (sin service_role)
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`;

function loadMigrationSqlFiles(): string[] {
  const filenames = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b));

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

async function markLessonsCompletedAsOwner(
  db: PGlite,
  userId: string,
  count: number,
): Promise<void> {
  for (let index = 0; index < count; index += 1) {
    const entry = LESSON_VERSION_IDS[index]!;
    await db.query(
      `
        insert into public.lesson_progress (
          user_id,
          lesson_id,
          lesson_version_id,
          content_version,
          status,
          required_exercises_count,
          submitted_exercises_count,
          correct_exercises_count,
          completed_at,
          completed_lesson_version_id,
          completed_content_version
        )
        values ($1::uuid, $2, $3::uuid, 1, 'completed', 6, 6, 6, now(), $3::uuid, 1)
        on conflict (user_id, lesson_id) do nothing
      `,
      [userId, entry.lessonId, entry.versionId],
    );
  }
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
  readonly code?: string;
  readonly hint?: string;
} {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  const record = error as Record<string, unknown>;
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    hint: typeof record.hint === 'string' ? record.hint : undefined,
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
    `Expected PostgreSQL error ${expectedCode}${expectedHint ? ` (${expectedHint})` : ''}, but query succeeded`,
  );
}

async function submitAssessmentAsLearner(
  db: PGlite,
  userId: string,
  assessmentVersionId: string,
  responses: unknown,
): Promise<SubmitUnitAssessmentResponse> {
  const res = await asAuthenticated(db, userId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.submit_unit_assessment($1::uuid, $2::jsonb) as payload',
      [assessmentVersionId, JSON.stringify(responses)],
    ),
  );
  const rawPayload = res.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return SubmitUnitAssessmentResponseSchema.parse(rawPayload);
}

describe('T-17: Evaluación de unidad A1-U01-ASSESS (esquema, RLS, inmutabilidad y RPC)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. verifica semilla idempotente (re-ejecución real de la migración) y valida con Zod los JSONB públicos y las 10 claves aisladas', async () => {
    const uaRes = await db.query<{
      id: string;
      unit_id: string;
      current_published_version_id: string | null;
      status: string;
    }>(
      `select id, unit_id, current_published_version_id, status from public.unit_assessments where id = 'A1-U01-ASSESS'`,
    );
    expect(uaRes.rows).toEqual([
      {
        id: 'A1-U01-ASSESS',
        unit_id: 'A1-U01',
        current_published_version_id: ASSESS_VERSION_V1_ID,
        status: 'published',
      },
    ]);

    const avRes = await db.query<{
      id: string;
      status: string;
      pass_threshold_percent: number;
      estimated_minutes: number;
      blueprint_json: unknown;
      reading_stimulus_json: unknown;
      guided_productive_task_json: unknown;
    }>(`
      select id, status, pass_threshold_percent, estimated_minutes,
             blueprint_json, reading_stimulus_json, guided_productive_task_json
      from public.assessment_versions
      where assessment_id = 'A1-U01-ASSESS'
    `);
    expect(avRes.rows).toHaveLength(1);
    const v1 = avRes.rows[0]!;
    expect(v1.id).toBe(ASSESS_VERSION_V1_ID);
    expect(v1.status).toBe('published');
    expect(v1.pass_threshold_percent).toBe(80);
    expect(v1.estimated_minutes).toBe(10);
    expect(findForbiddenPublicCurriculumKeys(v1.blueprint_json)).toEqual([]);
    expect(findForbiddenPublicCurriculumKeys(v1.reading_stimulus_json)).toEqual(
      [],
    );
    expect(
      findForbiddenPublicCurriculumKeys(v1.guided_productive_task_json),
    ).toEqual([]);
    UnitAssessmentBlueprintSchema.parse(v1.blueprint_json);
    UnitAssessmentReadingStimulusSchema.parse(v1.reading_stimulus_json);
    UnitAssessmentGuidedProductiveTaskSchema.parse(
      v1.guided_productive_task_json,
    );

    const itemsRes = await db.query<{
      id: string;
      item_id: string;
      sort_order: number;
      exercise_type: string;
      outcome_ref: string;
      points: number;
      prompt_payload: unknown;
    }>(`
      select id, item_id, sort_order, exercise_type, outcome_ref, points, prompt_payload
      from public.assessment_items
      where assessment_version_id = $1::uuid
      order by sort_order asc
    `, [ASSESS_VERSION_V1_ID]);
    expect(itemsRes.rows).toHaveLength(10);
    for (const row of itemsRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.prompt_payload)).toEqual([]);
      const parsed = PublicAssessmentItemSchema.parse(row.prompt_payload);
      expect(parsed.exercise_id).toBe(row.item_id);
      expect(parsed.type).toBe(row.exercise_type);
      expect(parsed.outcome_ref).toBe(row.outcome_ref);
      expect(parsed.points).toBe(row.points);
    }

    const keysRes = await db.query<{
      assessment_item_id: string;
      exercise_type: string;
      answer_spec: unknown;
    }>(`
      select aak.assessment_item_id, ai.exercise_type, aak.answer_spec
      from public.assessment_answer_keys as aak
      join public.assessment_items as ai on ai.id = aak.assessment_item_id
      where ai.assessment_version_id = $1::uuid
      order by ai.sort_order asc
    `, [ASSESS_VERSION_V1_ID]);
    expect(keysRes.rows).toHaveLength(10);
    for (const row of keysRes.rows) {
      const parsed = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsed.exercise_type).toBe(row.exercise_type);
    }

    // Re-ejecución completa real de la migración T-17 sin errores P0001 ni duplicados
    const t17Sql = readFileSync(
      path.join(MIGRATIONS_DIR, T17_MIGRATION_FILE),
      'utf8',
    );
    await db.exec(t17Sql);

    const countsRes = await db.query<{
      ua: number;
      av: number;
      ai: number;
      aak: number;
    }>(`
      select
        (select count(*)::int from public.unit_assessments) as ua,
        (select count(*)::int from public.assessment_versions) as av,
        (select count(*)::int from public.assessment_items) as ai,
        (select count(*)::int from public.assessment_answer_keys) as aak
    `);
    expect(countsRes.rows[0]).toEqual({ ua: 9, av: 9, ai: 90, aak: 90 });
  });

  it('2. activa RLS en las 5 tablas, revoca privilegios a anon/authenticated en answer_keys y funciones privadas, y bloquea SELECT directo a answer_keys incluso para admin', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Learner A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    const tables = [
      'unit_assessments',
      'assessment_versions',
      'assessment_items',
      'assessment_answer_keys',
      'assessment_attempts',
    ] as const;

    const rlsRes = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `
        select c.relname, c.relrowsecurity
        from pg_class as c
        join pg_namespace as n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relname = any($1::text[])
        order by c.relname
      `,
      [tables],
    );
    expect(rlsRes.rows).toHaveLength(5);
    for (const row of rlsRes.rows) {
      expect(row.relrowsecurity).toBe(true);
    }

    // anon tiene 0 privilegios en las 5 tablas y en submit_unit_assessment
    for (const table of tables) {
      await expectPgError(
        () => asAnon(db, (tx) => tx.query(`select 1 from public.${table}`)),
        '42501',
      );
    }
    const anonFnPriv = await db.query<{ ok: boolean }>(
      `select has_function_privilege('anon', 'public.submit_unit_assessment(uuid, jsonb)', 'EXECUTE') as ok`,
    );
    expect(anonFnPriv.rows[0]?.ok).toBe(false);

    // authenticated tiene 0 privilegios en assessment_answer_keys y en funciones privadas
    const authAnswerKeyPriv = await db.query<{ ok: boolean }>(
      `select has_table_privilege('authenticated', 'public.assessment_answer_keys', 'SELECT') as ok`,
    );
    expect(authAnswerKeyPriv.rows[0]?.ok).toBe(false);

    for (const fnSig of [
      'private.is_unit_assessment_unlocked(uuid, text)',
      'private.enforce_assessment_version_immutability()',
      'private.enforce_assessment_item_immutability()',
      'private.enforce_assessment_answer_key_immutability()',
    ]) {
      const priv = await db.query<{ auth_ok: boolean; anon_ok: boolean }>(
        `select
          has_function_privilege('authenticated', $1, 'EXECUTE') as auth_ok,
          has_function_privilege('anon', $1, 'EXECUTE') as anon_ok`,
        [fnSig],
      );
      expect(priv.rows[0]).toEqual({ auth_ok: false, anon_ok: false });
    }

    // SELECT directo a assessment_answer_keys falla con 42501 para learner y admin
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select * from public.assessment_answer_keys'),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query('select * from public.assessment_answer_keys'),
        ),
      '42501',
    );
  });

  it('3. bloquea borradores y evaluaciones bajo cadena padre no publicada para learner, y garantiza inmutabilidad total en versiones, ítems y claves', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Learner A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // Crear versión draft v2 con un ítem y su clave
    const draftVersionId = '30000000-0000-4000-8000-000000000102';
    const draftItemId = '40000000-0000-4000-8000-000000000201';
    await db.query(
      `
        insert into public.assessment_versions (
          id, assessment_id, version_number, status, title_en, title_es,
          pass_threshold_percent, estimated_minutes, blueprint_json
        )
        values ($1::uuid, 'A1-U01-ASSESS', 2, 'draft', 'Draft v2', 'Borrador v2', 80, 10, '{"objective_item_count":1}'::jsonb)
      `,
      [draftVersionId],
    );
    await db.query(
      `
        insert into public.assessment_items (
          id, assessment_version_id, item_id, sort_order, exercise_type, outcome_ref, points, prompt_payload
        )
        values (
          $1::uuid, $2::uuid, 'A1-U01-ASSESS-Q01', 1, 'multiple_choice', 'A1-U01-OUT-01', 1,
          '{"exercise_id":"A1-U01-ASSESS-Q01","type":"multiple_choice","options":[{"id":"a","text":"A"},{"id":"b","text":"B"}]}'::jsonb
        )
      `,
      [draftItemId, draftVersionId],
    );
    await db.query(
      `insert into public.assessment_answer_keys (assessment_item_id, answer_spec) values ($1::uuid, '{"correct_option_id":"a"}'::jsonb)`,
      [draftItemId],
    );

    // Crear unidad bajo nivel en draft (B2) para verificar bloqueo por cadena padre
    await db.query(
      `insert into public.levels (id, program_id, sort_order, title_en, title_es, status) values ('B2', 'english-academy-a1-b1', 4, 'B2', 'B2', 'draft')`,
    );
    await db.query(
      `insert into public.units (id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status)
       values ('B2-U01', 'B2', 1, 'Unit B2', 'Unidad B2', 'Resumen', '[]'::jsonb, '[]'::jsonb, 'published')`,
    );
    await db.query(
      `insert into public.unit_assessments (id, unit_id, status) values ('B2-U01-ASSESS', 'B2-U01', 'published')`,
    );

    // Learner ve solo evaluaciones publicadas con cadena padre publicada (no v2 draft ni B2-U01-ASSESS bajo nivel draft)
    const learnerAssess = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ id: string }>(
        'select id from public.unit_assessments order by id',
      ),
    );
    expect(learnerAssess.rows.map((r) => r.id)).toEqual([
      'A1-U01-ASSESS',
      'A1-U02-ASSESS',
      'A1-U03-ASSESS',
      'A2-U01-ASSESS',
      'A2-U02-ASSESS',
      'A2-U03-ASSESS',
      'B1-U01-ASSESS',
      'B1-U02-ASSESS',
      'B1-U03-ASSESS',
    ]);

    const learnerVersions = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ id: string }>(
        `select id from public.assessment_versions where assessment_id = 'A1-U01-ASSESS' order by version_number`,
      ),
    );
    expect(learnerVersions.rows.map((r) => r.id)).toEqual([
      ASSESS_VERSION_V1_ID,
    ]);

    const learnerItems = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ id: string }>('select id from public.assessment_items'),
    );
    expect(learnerItems.rows).toHaveLength(90);

    // Admin sí ve los borradores (orden determinista por assessment_id y version_number)
    const adminVersions = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ id: string }>(
        `select id from public.assessment_versions where assessment_id = 'A1-U01-ASSESS' order by assessment_id, version_number`,
      ),
    );
    expect(adminVersions.rows.map((r) => r.id)).toEqual([
      ASSESS_VERSION_V1_ID,
      draftVersionId,
    ]);

    // Inmutabilidad: INSERT/UPDATE/DELETE en ítems o claves de v1 published -> P0001
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.assessment_items (
              assessment_version_id, item_id, sort_order, exercise_type, outcome_ref, points, prompt_payload
            )
            values (
              $1::uuid, 'A1-U01-ASSESS-Q99', 99, 'multiple_choice', 'A1-U01-OUT-01', 1,
              '{"exercise_id":"A1-U01-ASSESS-Q99","type":"multiple_choice"}'::jsonb
            )
          `,
          [ASSESS_VERSION_V1_ID],
        ),
      'P0001',
    );

    await expectPgError(
      () =>
        db.query(
          `update public.assessment_items set points = 2 where id = $1::uuid`,
          [ASSESS_ITEM_Q01_ID],
        ),
      'P0001',
    );

    await expectPgError(
      () =>
        db.query(`delete from public.assessment_items where id = $1::uuid`, [
          ASSESS_ITEM_Q01_ID,
        ]),
      'P0001',
    );

    // Reasignación de FK desde ítem draft hacia versión published -> P0001
    await expectPgError(
      () =>
        db.query(
          `update public.assessment_items set assessment_version_id = $1::uuid where id = $2::uuid`,
          [ASSESS_VERSION_V1_ID, draftItemId],
        ),
      'P0001',
    );

    // Clave en v1 published: UPDATE / DELETE / reasignación -> P0001
    await expectPgError(
      () =>
        db.query(
          `update public.assessment_answer_keys set answer_spec = '{}'::jsonb where assessment_item_id = $1::uuid`,
          [ASSESS_ITEM_Q01_ID],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query(
          `delete from public.assessment_answer_keys where assessment_item_id = $1::uuid`,
          [ASSESS_ITEM_Q01_ID],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query(
          `update public.assessment_answer_keys set assessment_item_id = $1::uuid where assessment_item_id = $2::uuid`,
          [ASSESS_ITEM_Q01_ID, draftItemId],
        ),
      'P0001',
    );

    // assessment_versions published: modificar título o borrar -> P0001
    await expectPgError(
      () =>
        db.query(
          `update public.assessment_versions set title_es = 'Alterado' where id = $1::uuid`,
          [ASSESS_VERSION_V1_ID],
        ),
      'P0001',
    );
    await expectPgError(
      () =>
        db.query(`delete from public.assessment_versions where id = $1::uuid`, [
          ASSESS_VERSION_V1_ID,
        ]),
      'P0001',
    );

    // Transición válida published -> retired asigna retired_at y bloquea modificaciones posteriores
    const retiredRes = await db.query<{ status: string; retired_at: string }>(
      `update public.assessment_versions set status = 'retired' where id = $1::uuid returning status, retired_at`,
      [ASSESS_VERSION_V1_ID],
    );
    expect(retiredRes.rows[0]?.status).toBe('retired');
    expect(retiredRes.rows[0]?.retired_at).toBeTruthy();

    await expectPgError(
      () =>
        db.query(
          `update public.assessment_versions set status = 'published' where id = $1::uuid`,
          [ASSESS_VERSION_V1_ID],
        ),
      'P0001',
    );
  });

  it('4. rechaza las 11 claves prohibidas (raíz y anidadas), incoherencias de prompt_payload, FK cruzada de unit_id y scored_automatically = true', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Learner A');

    // Crear unidad extra para probar FK compuesta (assessment_id, unit_id)
    await db.query(
      `insert into public.units (id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status)
       values ('A1-U99', 'A1', 99, 'Unit 99', 'Unidad 99', 'Resumen', '[]'::jsonb, '[]'::jsonb, 'published')`,
    );

    // Probar las 11 claves prohibidas en blueprint_json (raíz y anidada)
    for (const forbiddenKey of FORBIDDEN_PUBLIC_CURRICULUM_KEYS) {
      await expectPgError(
        () =>
          db.query(
            `
              insert into public.assessment_versions (
                assessment_id, version_number, status, title_en, title_es,
                pass_threshold_percent, estimated_minutes, blueprint_json
              )
              values ('A1-U01-ASSESS', 99, 'draft', 'T', 'T', 80, 10, $1::jsonb)
            `,
            [JSON.stringify({ nested: { [forbiddenKey]: 'leak' } })],
          ),
        '23514',
      );
    }

    // Rechaza scored_automatically: true en guided_productive_task_json
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.assessment_versions (
              assessment_id, version_number, status, title_en, title_es,
              pass_threshold_percent, estimated_minutes, blueprint_json, guided_productive_task_json
            )
            values (
              'A1-U01-ASSESS', 98, 'draft', 'T', 'T', 80, 10,
              '{"objective_item_count":1}'::jsonb,
              '{"task_id":"PROD","scored_automatically":true}'::jsonb
            )
          `,
        ),
      '23514',
    );

    // Crear versión draft para probar CHECK en assessment_items
    const draftVerId = '30000000-0000-4000-8000-000000000199';
    await db.query(
      `
        insert into public.assessment_versions (
          id, assessment_id, version_number, status, title_en, title_es,
          pass_threshold_percent, estimated_minutes, blueprint_json
        )
        values ($1::uuid, 'A1-U01-ASSESS', 97, 'draft', 'T', 'T', 80, 10, '{"objective_item_count":1}'::jsonb)
      `,
      [draftVerId],
    );

    // Clave prohibida anidada en prompt_payload -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.assessment_items (
              assessment_version_id, item_id, sort_order, exercise_type, outcome_ref, points, prompt_payload
            )
            values (
              $1::uuid, 'A1-U01-ASSESS-Q01', 1, 'multiple_choice', 'A1-U01-OUT-01', 1,
              '{"exercise_id":"A1-U01-ASSESS-Q01","type":"multiple_choice","meta":{"evidence_span":"secret"}}'::jsonb
            )
          `,
          [draftVerId],
        ),
      '23514',
    );

    // Coherencia prompt_payload (type / exercise_id) -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.assessment_items (
              assessment_version_id, item_id, sort_order, exercise_type, outcome_ref, points, prompt_payload
            )
            values (
              $1::uuid, 'A1-U01-ASSESS-Q01', 1, 'multiple_choice', 'A1-U01-OUT-01', 1,
              '{"exercise_id":"A1-U01-ASSESS-Q99","type":"multiple_choice"}'::jsonb
            )
          `,
          [draftVerId],
        ),
      '23514',
    );

    // Clave prohibida en assessment_attempts.item_results -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.assessment_attempts (
              user_id, unit_id, assessment_id, assessment_version_id, content_version,
              attempt_number, earned_points, max_points, score_percent, pass_threshold_percent,
              passed, raw_responses, item_results
            )
            values (
              $1::uuid, 'A1-U01', 'A1-U01-ASSESS', $2::uuid, 1,
              1, 8, 10, 80, 80, true, '{}'::jsonb,
              '[{"item_id":"Q01","answer_spec":{"x":1}}]'::jsonb
            )
          `,
          [LEARNER_A_ID, ASSESS_VERSION_V1_ID],
        ),
      '23514',
    );

    // FK compuesta (assessment_id, unit_id) impide unit_id cruzado -> 23503
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.assessment_attempts (
              user_id, unit_id, assessment_id, assessment_version_id, content_version,
              attempt_number, earned_points, max_points, score_percent, pass_threshold_percent,
              passed, raw_responses, item_results
            )
            values (
              $1::uuid, 'A1-U99', 'A1-U01-ASSESS', $2::uuid, 1,
              1, 8, 10, 80, 80, true, '{}'::jsonb, '[]'::jsonb
            )
          `,
          [LEARNER_A_ID, ASSESS_VERSION_V1_ID],
        ),
      '23503',
    );
  });

  it('5. aplica bloqueo secuencial ASSESSMENT_LOCKED (0/5, 4/5 y unidad con 0 lecciones), desbloquea al completar L05 y mantiene invariante de repetición tras aprobar', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Learner A');

    // 0/5 lecciones completadas -> ASSESSMENT_LOCKED incluso con payload inválido (verifica orden de validación)
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_unit_assessment($1::uuid, $2::jsonb)',
            [ASSESS_VERSION_V1_ID, '{}'],
          ),
        ),
      'P0001',
      'ASSESSMENT_LOCKED',
    );

    // 4/5 lecciones completadas (L01..L04) -> sigue bloqueado
    await markLessonsCompletedAsOwner(db, LEARNER_A_ID, 4);
    await expectPgError(
      () =>
        submitAssessmentAsLearner(
          db,
          LEARNER_A_ID,
          ASSESS_VERSION_V1_ID,
          PERFECT_RESPONSES,
        ),
      'P0001',
      'ASSESSMENT_LOCKED',
    );

    // Unidad con 0 lecciones publicadas -> private.is_unit_assessment_unlocked devuelve false
    await db.query(
      `insert into public.units (id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status)
       values ('A1-EMPTY', 'A1', 9, 'Empty', 'Vacía', 'Resumen', '[]'::jsonb, '[]'::jsonb, 'published')`,
    );
    const emptyUnlockRes = await db.query<{ unlocked: boolean }>(
      `select private.is_unit_assessment_unlocked($1::uuid, 'A1-EMPTY') as unlocked`,
      [LEARNER_A_ID],
    );
    expect(emptyUnlockRes.rows[0]?.unlocked).toBe(false);

    // Completar L05 -> desbloquea y aprueba con 10/10
    await markLessonsCompletedAsOwner(db, LEARNER_A_ID, 5);
    const passedAttempt = await submitAssessmentAsLearner(
      db,
      LEARNER_A_ID,
      ASSESS_VERSION_V1_ID,
      PERFECT_RESPONSES,
    );
    expect(passedAttempt.passed).toBe(true);
    expect(passedAttempt.score_percent).toBe(100);

    // Añadir futura lección L06 publicada sin completar -> invariante de repetición mantiene desbloqueada la evaluación porque ya aprobó
    await db.query(
      `insert into public.lessons (id, unit_id, sort_order, status) values ('A1-U01-L06', 'A1-U01', 6, 'published')`,
    );
    const retakeAfterNewLesson = await submitAssessmentAsLearner(
      db,
      LEARNER_A_ID,
      ASSESS_VERSION_V1_ID,
      PERFECT_RESPONSES,
    );
    expect(retakeAfterNewLesson.attempt_number).toBe(2);
    expect(retakeAfterNewLesson.passed).toBe(true);
  });

  it('6. ejecuta flujo completo de submit_unit_assessment: 42501, 22023, reprobado (7/10 sin fuga de respuestas), reintento aprobado (8/10 y 10/10) y aislamiento A vs B', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Learner A');
    await createAuthUser(db, LEARNER_B_ID, 'Learner B');
    await markLessonsCompletedAsOwner(db, LEARNER_A_ID, 5);

    // anon y auth.uid() NULL -> 42501
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            'select public.submit_unit_assessment($1::uuid, $2::jsonb)',
            [ASSESS_VERSION_V1_ID, JSON.stringify(PERFECT_RESPONSES)],
          ),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query(
            'select public.submit_unit_assessment($1::uuid, $2::jsonb)',
            [ASSESS_VERSION_V1_ID, JSON.stringify(PERFECT_RESPONSES)],
          ),
        ),
      '42501',
      'UNAUTHENTICATED',
    );

    // Versión inexistente -> P0002
    await expectPgError(
      () =>
        submitAssessmentAsLearner(
          db,
          LEARNER_A_ID,
          '99999999-9999-4999-8999-999999999999',
          PERFECT_RESPONSES,
        ),
      'P0002',
    );

    // Manipulaciones de p_responses -> 22023 y 0 filas insertadas
    const missingItem = { ...PERFECT_RESPONSES };
    delete missingItem['A1-U01-ASSESS-Q10'];

    const badPayloads: unknown[] = [
      missingItem,
      { ...PERFECT_RESPONSES, 'A1-U01-ASSESS-EXTRA': { selected_option_id: 'a' } },
      { ...PERFECT_RESPONSES, 'A1-U01-ASSESS-Q01': null },
      { ...PERFECT_RESPONSES, 'A1-U01-ASSESS-Q04': { text: '\u00A0   \u00A0' } },
      {
        ...PERFECT_RESPONSES,
        'A1-U01-ASSESS-Q07': { ordered_tokens: [123, 'is', 'your', 'name?'] },
      },
      {
        ...PERFECT_RESPONSES,
        'A1-U01-ASSESS-Q07': {
          ordered_tokens: ['What', 'is', 'your', 'hacked?'],
        },
      },
    ];

    for (const badPayload of badPayloads) {
      await expectPgError(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(
              'select public.submit_unit_assessment($1::uuid, $2::jsonb)',
              [ASSESS_VERSION_V1_ID, JSON.stringify(badPayload)],
            ),
          ),
        '22023',
      );
    }

    const zeroAttempts = await db.query<{ c: number }>(
      'select count(*)::int as c from public.assessment_attempts',
    );
    expect(zeroAttempts.rows[0]?.c).toBe(0);

    // Intento 1: reprobado 7/10 = 70 % (< 80 %), verifica distractor feedback, common_error_feedback y 0 fuga de claves/evidencia
    const fail7of10 = {
      ...PERFECT_RESPONSES,
      'A1-U01-ASSESS-Q01': { selected_option_id: 'a' }, // distractor 'a'
      'A1-U01-ASSESS-Q04': { text: 'its' }, // common_error_feedback 'its'
      'A1-U01-ASSESS-Q09': { selected_option_id: 'a' }, // reading incorrect
    };
    const attempt1 = await submitAssessmentAsLearner(
      db,
      LEARNER_A_ID,
      ASSESS_VERSION_V1_ID,
      fail7of10,
    );
    expect(attempt1.attempt_number).toBe(1);
    expect(attempt1.earned_points).toBe(7);
    expect(attempt1.max_points).toBe(10);
    expect(attempt1.score_percent).toBe(70);
    expect(attempt1.passed).toBe(false);

    const q01Res = attempt1.item_results.find(
      (r) => r.item_id === 'A1-U01-ASSESS-Q01',
    )!;
    expect(q01Res.is_correct).toBe(false);
    expect(q01Res.correct_answer_display).toBeNull();
    expect(q01Res.evidence_span_display).toBeNull();
    expect(q01Res.feedback_es).toContain('Good evening');

    const q04Res = attempt1.item_results.find(
      (r) => r.item_id === 'A1-U01-ASSESS-Q04',
    )!;
    expect(q04Res.is_correct).toBe(false);
    expect(q04Res.correct_answer_display).toBeNull();
    expect(q04Res.feedback_es).toContain('apóstrofo');

    const q09FailRes = attempt1.item_results.find(
      (r) => r.item_id === 'A1-U01-ASSESS-Q09',
    )!;
    expect(q09FailRes.is_correct).toBe(false);
    expect(q09FailRes.correct_answer_display).toBeNull();
    expect(q09FailRes.evidence_span_display).toBeNull();

    // Intento 2: aprobado exacto 8/10 = 80 % (umbral exacto)
    const pass8of10 = {
      ...PERFECT_RESPONSES,
      'A1-U01-ASSESS-Q01': { selected_option_id: 'a' },
      'A1-U01-ASSESS-Q02': { selected_option_id: 'a' },
    };
    const attempt2 = await submitAssessmentAsLearner(
      db,
      LEARNER_A_ID,
      ASSESS_VERSION_V1_ID,
      pass8of10,
    );
    expect(attempt2.attempt_number).toBe(2);
    expect(attempt2.earned_points).toBe(8);
    expect(attempt2.score_percent).toBe(80);
    expect(attempt2.passed).toBe(true);

    // Intento 3: 10/10 = 100 % probando "it’s" en Q04 y "'re not" en Q05 + evidence_span en Q09 y Q10
    const attempt3 = await submitAssessmentAsLearner(
      db,
      LEARNER_A_ID,
      ASSESS_VERSION_V1_ID,
      PERFECT_RESPONSES,
    );
    expect(attempt3.attempt_number).toBe(3);
    expect(attempt3.earned_points).toBe(10);
    expect(attempt3.score_percent).toBe(100);
    expect(attempt3.passed).toBe(true);

    const q09Pass = attempt3.item_results.find(
      (r) => r.item_id === 'A1-U01-ASSESS-Q09',
    )!;
    const q10Pass = attempt3.item_results.find(
      (r) => r.item_id === 'A1-U01-ASSESS-Q10',
    )!;
    expect(q09Pass.evidence_span_display).toContain("he's an engineer");
    expect(q10Pass.evidence_span_display).toContain("I'm not a student");

    // Historial intacto (3 filas para A) y aislamiento total (B ve 0)
    const learnerAAttempts = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ attempt_number: number }>(
        'select attempt_number from public.assessment_attempts order by attempt_number',
      ),
    );
    expect(learnerAAttempts.rows.map((r) => r.attempt_number)).toEqual([
      1, 2, 3,
    ]);

    const learnerBAttempts = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
      tx.query('select id from public.assessment_attempts'),
    );
    expect(learnerBAttempts.rows).toHaveLength(0);

    // Escritura directa INSERT/UPDATE/DELETE en assessment_attempts falla con 42501
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            `update public.assessment_attempts set score_percent = 100 where id = $1::uuid`,
            [attempt1.attempt_id],
          ),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(`delete from public.assessment_attempts where id = $1::uuid`, [
            attempt1.attempt_id,
          ]),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            `
              insert into public.assessment_attempts (
                user_id, unit_id, assessment_id, assessment_version_id, content_version,
                attempt_number, earned_points, max_points, score_percent, pass_threshold_percent,
                passed, raw_responses, item_results
              )
              values (
                $1::uuid, 'A1-U01', 'A1-U01-ASSESS', $2::uuid, 1,
                99, 10, 10, 100, 80, true, '{}'::jsonb, '[]'::jsonb
              )
            `,
            [LEARNER_A_ID, ASSESS_VERSION_V1_ID],
          ),
        ),
      '42501',
    );
  });
});
