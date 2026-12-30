import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findForbiddenPublicCurriculumKeys } from '../../src/domain/curriculumSchema.ts';
import { SubmitAttemptResponseSchema } from '../../src/domain/exerciseAttempt.ts';
import { SubmitUnitAssessmentResponseSchema } from '../../src/domain/unitAssessment.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');
const T27_MIGRATION_FILE =
  '20261229000200_level_prerequisites_and_placement_rpc.sql';

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_HISTORICAL_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_ID = '33333333-3333-4333-8333-333333333333';

const A1_U01_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000000101';
const A1_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000130101';
const A2_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000230101';
const B1_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000030101';

const A2_L01_VERSION_ID = '10000000-0000-4000-8000-000000020101';
const B1_L01_VERSION_ID = '10000000-0000-4000-8000-000000030101';

const A1_U01_ASSESS_PERFECT_RESPONSES: Record<string, unknown> = {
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

const A1_ASSESS_PERFECT_RESPONSES: Record<string, unknown> = {
  'A1-U03-ASSESS-Q01': { selected_option_id: 'b' },
  'A1-U03-ASSESS-Q02': { selected_option_id: 'c' },
  'A1-U03-ASSESS-Q03': { selected_option_id: 'c' },
  'A1-U03-ASSESS-Q04': { text: "parents'" },
  'A1-U03-ASSESS-Q05': { text: 'aunt' },
  'A1-U03-ASSESS-Q06': { text: 'This' },
  'A1-U03-ASSESS-Q07': {
    ordered_tokens: ['Do', 'you', 'have', 'a', 'big', 'family?'],
  },
  'A1-U03-ASSESS-Q08': {
    ordered_tokens: ['My', "mom's", 'sister', 'is', 'very', 'friendly.'],
  },
  'A1-U03-ASSESS-Q09': { selected_option_id: 'c' },
  'A1-U03-ASSESS-Q10': { selected_option_id: 'false' },
};

const A1_ASSESS_FAIL_70_RESPONSES: Record<string, unknown> = {
  ...A1_ASSESS_PERFECT_RESPONSES,
  'A1-U03-ASSESS-Q01': { selected_option_id: 'a' },
  'A1-U03-ASSESS-Q09': { selected_option_id: 'a' },
  'A1-U03-ASSESS-Q10': { selected_option_id: 'true' },
};

const A2_ASSESS_PASS_90_RESPONSES: Record<string, unknown> = {
  'A2-U03-ASSESS-Q01': { selected_option_id: 'b' },
  'A2-U03-ASSESS-Q02': { selected_option_id: 'b' },
  'A2-U03-ASSESS-Q03': { selected_option_id: 'b' },
  'A2-U03-ASSESS-Q04': { text: 'should' },
  'A2-U03-ASSESS-Q05': { text: "don't have to" },
  'A2-U03-ASSESS-Q06': { text: 'pharmacy' },
  'A2-U03-ASSESS-Q07': {
    ordered_tokens: ['Should', 'I', 'see', 'a', 'doctor?'],
  },
  'A2-U03-ASSESS-Q08': {
    ordered_tokens: [
      'I',
      'have',
      'to',
      'take',
      'this',
      'medicine',
      'twice',
      'a',
      'day.',
    ],
  },
  'A2-U03-ASSESS-Q09': { selected_option_id: 'b' },
  'A2-U03-ASSESS-Q10': { selected_option_id: 'true' },
};

const B1_ASSESS_PERFECT_RESPONSES: Record<string, unknown> = {
  'B1-U01-ASSESS-Q01': { selected_option_id: 'b' },
  'B1-U01-ASSESS-Q02': { selected_option_id: 'c' },
  'B1-U01-ASSESS-Q03': { selected_option_id: 'b' },
  'B1-U01-ASSESS-Q04': { text: 'for' },
  'B1-U01-ASSESS-Q05': { text: 'graduated' },
  'B1-U01-ASSESS-Q06': { text: 'been' },
  'B1-U01-ASSESS-Q07': {
    ordered_tokens: ['How', 'long', 'have', 'you', 'worked', 'here?'],
  },
  'B1-U01-ASSESS-Q08': {
    ordered_tokens: ["She's", 'gone', 'to', 'a', 'conference.'],
  },
  'B1-U01-ASSESS-Q09': { selected_option_id: 'c' },
  'B1-U01-ASSESS-Q10': { selected_option_id: 'false' },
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
  roleCode: 'learner' | 'admin',
): Promise<void> {
  await db.query(
    `
      insert into public.user_roles (user_id, role_id)
      select $1, r.id
      from public.roles as r
      where r.code = $2
      on conflict (user_id, role_id) do nothing
    `,
    [userId, roleCode],
  );
}

async function asAnon<T>(
  db: PGlite,
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec('set local role anon');
    await tx.query("select set_config('request.jwt.claim.sub', '', true)");
    return fn(tx);
  });
}

async function asAuthenticated<T>(
  db: PGlite,
  userId: string,
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [
      userId,
    ]);
    return fn(tx);
  });
}

async function expectPgError(
  operation: () => Promise<unknown>,
  expectedCode: string,
  expectedHint?: string,
): Promise<void> {
  let caught: unknown;
  try {
    await operation();
  } catch (error) {
    caught = error;
  }

  expect(caught).toBeDefined();
  const pgError = caught as { code?: string; hint?: string; message?: string };
  expect(pgError.code).toBe(expectedCode);
  if (expectedHint !== undefined) {
    expect(pgError.hint).toBe(expectedHint);
  }
}

describe('T-27 — Bloqueo estricto por nivel y examen de salto de nivel en servidor (RLS + RPC)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. migración 100 % idempotente y semilla de public.level_prerequisites (A2 <- A1-U03-ASSESS, B1 <- A2-U03-ASSESS)', async () => {
    const t27Sql = readFileSync(
      path.join(MIGRATIONS_DIR, T27_MIGRATION_FILE),
      'utf8',
    );
    await db.exec(t27Sql);

    const rows = await db.query<{
      level_id: string;
      prerequisite_level_id: string;
      required_assessment_id: string;
    }>(
      `
        select level_id, prerequisite_level_id, required_assessment_id
        from public.level_prerequisites
        order by level_id asc
      `,
    );

    expect(rows.rows).toEqual([
      {
        level_id: 'A2',
        prerequisite_level_id: 'A1',
        required_assessment_id: 'A1-U03-ASSESS',
      },
      {
        level_id: 'B1',
        prerequisite_level_id: 'A2',
        required_assessment_id: 'A2-U03-ASSESS',
      },
    ]);
  });

  it('2. mínimo privilegio y RLS: anon 0 acceso, authenticated solo SELECT en level_prerequisites, 0 privilegios en helpers private.*', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // anon: 0 privilegios sobre level_prerequisites y submit_level_placement_assessment
    await expectPgError(
      () =>
        asAnon(db, (tx) => tx.query('select * from public.level_prerequisites')),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            'select public.submit_level_placement_assessment($1::uuid, $2::jsonb)',
            [A1_ASSESS_VERSION_ID, JSON.stringify(A1_ASSESS_PERFECT_RESPONSES)],
          ),
        ),
      '42501',
    );

    // authenticated: puede leer level_prerequisites publicados pero 0 escritura
    const visibleToLearner = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ level_id: string }>(
        'select level_id from public.level_prerequisites order by level_id asc',
      ),
    );
    expect(visibleToLearner.rows.map((r) => r.level_id)).toEqual(['A2', 'B1']);

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            `insert into public.level_prerequisites (level_id, prerequisite_level_id, required_assessment_id)
             values ('A1', 'B1', 'B1-U01-ASSESS')`,
          ),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query("delete from public.level_prerequisites where level_id = 'B1'"),
        ),
      '42501',
    );

    // Helpers privados: 0 privilegios EXECUTE para public, anon y authenticated
    const privateFuncPrivs = await db.query<{
      can_anon_level: boolean;
      can_auth_level: boolean;
      can_anon_grade: boolean;
      can_auth_grade: boolean;
    }>(`
      select
        has_function_privilege('anon', 'private.is_level_unlocked(uuid, text)', 'EXECUTE') as can_anon_level,
        has_function_privilege('authenticated', 'private.is_level_unlocked(uuid, text)', 'EXECUTE') as can_auth_level,
        has_function_privilege('anon', 'private.grade_and_record_unit_assessment(uuid, uuid, text, text, integer, smallint, jsonb)', 'EXECUTE') as can_anon_grade,
        has_function_privilege('authenticated', 'private.grade_and_record_unit_assessment(uuid, uuid, text, text, integer, smallint, jsonb)', 'EXECUTE') as can_auth_grade
    `);
    expect(privateFuncPrivs.rows[0]).toEqual({
      can_anon_level: false,
      can_auth_level: false,
      can_anon_grade: false,
      can_auth_grade: false,
    });

    // RLS de cadena publicada completa: si B1 pasa a draft, learner deja de ver la regla B1 pero admin sí la ve
    await db.query("update public.levels set status = 'draft' where id = 'B1'");

    const learnerAfterDraft = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ level_id: string }>(
        'select level_id from public.level_prerequisites order by level_id asc',
      ),
    );
    expect(learnerAfterDraft.rows.map((r) => r.level_id)).toEqual(['A2']);

    const adminAfterDraft = await asAuthenticated(db, ADMIN_ID, (tx) =>
      tx.query<{ level_id: string }>(
        'select level_id from public.level_prerequisites order by level_id asc',
      ),
    );
    expect(adminAfterDraft.rows.map((r) => r.level_id)).toEqual(['A2', 'B1']);
  });

  it('3. Vectores 1, 2 y 3: bypass en A2/B1 bloqueado (LESSON_LOCKED), salto directo A1->B1 bloqueado (LEVEL_LOCKED), B1-ASSESS no elegible (PLACEMENT_NOT_AVAILABLE), fallo 70 % sin fugas y estándar bloqueado (ASSESSMENT_LOCKED)', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante Nuevo');

    // Vector 1: submit_exercise_attempt y complete_lesson sobre A2-U01-L01 y B1-U01-L01 -> LESSON_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000020101',
              JSON.stringify({ selected_option_id: 'b' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [
            A2_L01_VERSION_ID,
          ]),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000030101',
              JSON.stringify({ selected_option_id: 'b' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [
            B1_L01_VERSION_ID,
          ]),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Vector 2: salto directo A1 -> B1 llamando placement sobre A2-U01-ASSESS sin desbloquear A2 -> LEVEL_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_level_placement_assessment($1::uuid, $2::jsonb)',
            [A2_ASSESS_VERSION_ID, JSON.stringify(A2_ASSESS_PASS_90_RESPONSES)],
          ),
        ),
      'P0001',
      'LEVEL_LOCKED',
    );

    // Vector 3a: placement sobre B1-U01-ASSESS y A1-U01-ASSESS (ya no desbloquean nivel) -> PLACEMENT_NOT_AVAILABLE
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_level_placement_assessment($1::uuid, $2::jsonb)',
            [B1_ASSESS_VERSION_ID, JSON.stringify(B1_ASSESS_PERFECT_RESPONSES)],
          ),
        ),
      'P0001',
      'PLACEMENT_NOT_AVAILABLE',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_level_placement_assessment($1::uuid, $2::jsonb)',
            [
              A1_U01_ASSESS_VERSION_ID,
              JSON.stringify(A1_U01_ASSESS_PERFECT_RESPONSES),
            ],
          ),
        ),
      'P0001',
      'PLACEMENT_NOT_AVAILABLE',
    );

    // Vector 3b: submit_unit_assessment estándar sobre A1-U02-ASSESS con 0/5 lecciones sigue en ASSESSMENT_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.submit_unit_assessment($1::uuid, $2::jsonb)', [
            A1_ASSESS_VERSION_ID,
            JSON.stringify(A1_ASSESS_PERFECT_RESPONSES),
          ]),
        ),
      'P0001',
      'ASSESSMENT_LOCKED',
    );

    // Vector 3c: reprobar A1-U02-ASSESS en placement (7/10 = 70 %) guarda intento passed=false, 0 fugas y mantiene A2 bloqueado
    const failRaw = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [A1_ASSESS_VERSION_ID, JSON.stringify(A1_ASSESS_FAIL_70_RESPONSES)],
      ),
    );
    expect(findForbiddenPublicCurriculumKeys(failRaw.rows[0]?.res)).toEqual([]);
    const parsedFail = SubmitUnitAssessmentResponseSchema.parse(
      failRaw.rows[0]?.res,
    );
    expect(parsedFail.score_percent).toBe(70);
    expect(parsedFail.passed).toBe(false);
    expect(parsedFail.attempt_number).toBe(1);

    for (const failedId of [
      'A1-U03-ASSESS-Q01',
      'A1-U03-ASSESS-Q09',
      'A1-U03-ASSESS-Q10',
    ]) {
      const failedItem = parsedFail.item_results.find(
        (item) => item.item_id === failedId,
      );
      expect(failedItem?.is_correct).toBe(false);
      expect(failedItem?.correct_answer_display).toBeNull();
      expect(failedItem?.evidence_span_display).toBeNull();
    }

    // A2-U01-L01 sigue en LESSON_LOCKED y placement A2-U01-ASSESS sigue en LEVEL_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000020101',
              JSON.stringify({ selected_option_id: 'b' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_level_placement_assessment($1::uuid, $2::jsonb)',
            [A2_ASSESS_VERSION_ID, JSON.stringify(A2_ASSESS_PASS_90_RESPONSES)],
          ),
        ),
      'P0001',
      'LEVEL_LOCKED',
    );
  });

  it('4. Vector 4: progresión encadenada A1 -> A2 -> B1 vía placement e invariante histórico para usuarios previos a T-27', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante Progresión');
    await createAuthUser(db, LEARNER_HISTORICAL_ID, 'Estudiante Histórico');

    // Aprobar A1-U01-ASSESS vía placement -> desbloquea A2-L01 y habilita placement A2-ASSESS
    const passA1Raw = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [A1_ASSESS_VERSION_ID, JSON.stringify(A1_ASSESS_PERFECT_RESPONSES)],
      ),
    );
    const passA1 = SubmitUnitAssessmentResponseSchema.parse(
      passA1Raw.rows[0]?.res,
    );
    expect(passA1.score_percent).toBe(100);
    expect(passA1.passed).toBe(true);

    // A2-U01-L01 ahora abierta; A2-U01-L02 y B1-U01-L01 siguen en LESSON_LOCKED
    const a2L01Attempt = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000020101',
          JSON.stringify({ selected_option_id: 'b' }),
        ],
      ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(a2L01Attempt.rows[0]?.res).is_correct,
    ).toBe(true);

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000020201',
              JSON.stringify({ selected_option_id: 'a' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000030101',
              JSON.stringify({ selected_option_id: 'b' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Aprobar A2-U01-ASSESS vía placement -> desbloquea B1-U01-L01 manteniendo B1-U01-L02 en LESSON_LOCKED
    const passA2Raw = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [A2_ASSESS_VERSION_ID, JSON.stringify(A2_ASSESS_PASS_90_RESPONSES)],
      ),
    );
    const passA2 = SubmitUnitAssessmentResponseSchema.parse(
      passA2Raw.rows[0]?.res,
    );
    expect(passA2.score_percent).toBe(90);
    expect(passA2.passed).toBe(true);

    const b1L01Attempt = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000030101',
          JSON.stringify({ selected_option_id: 'b' }),
        ],
      ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(b1L01Attempt.rows[0]?.res).is_correct,
    ).toBe(true);

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000030201',
              JSON.stringify({ selected_option_id: 'a' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Invariante histórico: usuario con A2-U01-L01 completada antes de T-27 (sin aprobar A1-U01-ASSESS)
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
          started_at,
          last_activity_at,
          completed_at,
          completed_lesson_version_id,
          completed_content_version
        )
        values (
          $1,
          'A2-U01-L01',
          $2::uuid,
          1,
          'completed',
          6,
          6,
          6,
          now(),
          now(),
          now(),
          $2::uuid,
          1
        )
      `,
      [LEARNER_HISTORICAL_ID, A2_L01_VERSION_ID],
    );

    const unlockedHistorical = await db.query<{ unlocked: boolean }>(
      "select private.is_level_unlocked($1::uuid, 'A2') as unlocked",
      [LEARNER_HISTORICAL_ID],
    );
    expect(unlockedHistorical.rows[0]?.unlocked).toBe(true);

    // Puede seguir avanzando en A2-U01-L02 sin haber aprobado A1-U01-ASSESS
    const historicalA2L02 = await asAuthenticated(
      db,
      LEARNER_HISTORICAL_ID,
      (tx) =>
        tx.query<{ res: unknown }>(
          'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
          [
            '20000000-0000-4000-8000-000000020204',
            JSON.stringify({
              pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' },
            }),
          ],
        ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(historicalA2L02.rows[0]?.res)
        .is_correct,
    ).toBe(true);
  });
});
