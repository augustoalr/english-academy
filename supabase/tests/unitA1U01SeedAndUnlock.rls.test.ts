import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PublicExercisePromptSchema,
  PublicLessonVersionSchema,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
} from '../../src/domain/curriculumSchema.ts';
import {
  SubmitAttemptResponseSchema,
  type SubmitAttemptResponse,
} from '../../src/domain/exerciseAttempt.ts';
import {
  CompleteLessonResponseSchema,
  type CompleteLessonResponse,
} from '../../src/domain/lessonProgress.ts';
import {
  SubmitReviewAttemptResponseSchema,
  type SubmitReviewAttemptResponse,
} from '../../src/domain/smartReview.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

const L01_VERSION_ID = '10000000-0000-4000-8000-000000000101';
const L02_VERSION_ID = '10000000-0000-4000-8000-000000000201';
const L03_VERSION_ID = '10000000-0000-4000-8000-000000000301';
const L04_VERSION_ID = '10000000-0000-4000-8000-000000000401';
const L05_VERSION_ID = '10000000-0000-4000-8000-000000000501';

const L01_EX_IDS = [
  '20000000-0000-4000-8000-000000000101',
  '20000000-0000-4000-8000-000000000102',
  '20000000-0000-4000-8000-000000000103',
  '20000000-0000-4000-8000-000000000104',
  '20000000-0000-4000-8000-000000000105',
  '20000000-0000-4000-8000-000000000106',
] as const;

const L02_EX_IDS = [
  '20000000-0000-4000-8000-000000000201',
  '20000000-0000-4000-8000-000000000202',
  '20000000-0000-4000-8000-000000000203',
  '20000000-0000-4000-8000-000000000204',
  '20000000-0000-4000-8000-000000000205',
  '20000000-0000-4000-8000-000000000206',
] as const;

const L03_EX01_ID = '20000000-0000-4000-8000-000000000301';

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

async function submitAsLearner(
  db: PGlite,
  userId: string,
  exerciseVersionId: string,
  responsePayload: unknown,
): Promise<SubmitAttemptResponse> {
  const result = await asAuthenticated(db, userId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as payload',
      [exerciseVersionId, JSON.stringify(responsePayload)],
    ),
  );
  const rawPayload = result.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return SubmitAttemptResponseSchema.parse(rawPayload);
}

async function completeLessonAsLearner(
  db: PGlite,
  userId: string,
  lessonVersionId: string,
): Promise<CompleteLessonResponse> {
  const result = await asAuthenticated(db, userId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.complete_lesson($1::uuid) as payload',
      [lessonVersionId],
    ),
  );
  const rawPayload = result.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return CompleteLessonResponseSchema.parse(rawPayload);
}

async function submitReviewAsLearner(
  db: PGlite,
  userId: string,
  reviewItemId: string,
  responsePayload: unknown,
): Promise<SubmitReviewAttemptResponse> {
  const result = await asAuthenticated(db, userId, (tx) =>
    tx.query<{ payload: unknown }>(
      'select public.submit_review_attempt($1::text, $2::jsonb) as payload',
      [reviewItemId, JSON.stringify(responsePayload)],
    ),
  );
  const rawPayload = result.rows[0]?.payload;
  expect(findForbiddenPublicCurriculumKeys(rawPayload)).toEqual([]);
  return SubmitReviewAttemptResponseSchema.parse(rawPayload);
}

async function completeL01ForUser(db: PGlite, userId: string): Promise<void> {
  await submitAsLearner(db, userId, L01_EX_IDS[0], { selected_option_id: 'b' });
  await submitAsLearner(db, userId, L01_EX_IDS[1], { selected_option_id: 'c' });
  await submitAsLearner(db, userId, L01_EX_IDS[2], { text: "I'm" });
  await submitAsLearner(db, userId, L01_EX_IDS[3], { text: 'from' });
  await submitAsLearner(db, userId, L01_EX_IDS[4], {
    ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
  });
  await submitAsLearner(db, userId, L01_EX_IDS[5], {
    ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'],
  });
  const completed = await completeLessonAsLearner(db, userId, L01_VERSION_ID);
  expect(completed.status).toBe('completed');
}

async function completeL02ForUser(db: PGlite, userId: string): Promise<void> {
  const ex1 = await submitAsLearner(db, userId, L02_EX_IDS[0], {
    selected_option_id: 'c',
  });
  expect(ex1.is_correct).toBe(true);

  const ex2 = await submitAsLearner(db, userId, L02_EX_IDS[1], {
    text: "It's",
  });
  expect(ex2.is_correct).toBe(true);

  const ex3 = await submitAsLearner(db, userId, L02_EX_IDS[2], {
    text: "isn't",
  });
  expect(ex3.is_correct).toBe(true);

  const ex4 = await submitAsLearner(db, userId, L02_EX_IDS[3], {
    pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' },
  });
  expect(ex4.is_correct).toBe(true);

  const ex5 = await submitAsLearner(db, userId, L02_EX_IDS[4], {
    ordered_tokens: ['They', "aren't", 'from', 'Canada.'],
  });
  expect(ex5.is_correct).toBe(true);

  const ex6 = await submitAsLearner(db, userId, L02_EX_IDS[5], {
    text: "She isn't a designer.",
  });
  expect(ex6.is_correct).toBe(true);

  const completed = await completeLessonAsLearner(db, userId, L02_VERSION_ID);
  expect(completed.status).toBe('completed');
  expect(completed.lesson_id).toBe('A1-U01-L02');
}

describe('T-15: Semilla completa A1-U01 (L02–L05), Smart Review y desbloqueo secuencial en servidor', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. valida con Zod las 5 lecciones, 30 ejercicios, 30 claves, 4 prerrequisitos, 9 review_items, 0 claves prohibidas e idempotencia', async () => {
    const lessonsRes = await db.query<{
      id: string;
      sort_order: number;
      current_published_version_id: string | null;
      status: string;
    }>(
      `select id, sort_order, current_published_version_id, status from public.lessons where unit_id = 'A1-U01' order by sort_order`,
    );
    expect(lessonsRes.rows).toEqual([
      {
        id: 'A1-U01-L01',
        sort_order: 1,
        current_published_version_id: L01_VERSION_ID,
        status: 'published',
      },
      {
        id: 'A1-U01-L02',
        sort_order: 2,
        current_published_version_id: L02_VERSION_ID,
        status: 'published',
      },
      {
        id: 'A1-U01-L03',
        sort_order: 3,
        current_published_version_id: L03_VERSION_ID,
        status: 'published',
      },
      {
        id: 'A1-U01-L04',
        sort_order: 4,
        current_published_version_id: L04_VERSION_ID,
        status: 'published',
      },
      {
        id: 'A1-U01-L05',
        sort_order: 5,
        current_published_version_id: L05_VERSION_ID,
        status: 'published',
      },
    ]);

    const lvRes = await db.query<{
      id: string;
      lesson_id: string;
      version_number: number;
      status: string;
      title_en: string;
      title_es: string;
      summary_es: string;
      estimated_minutes: number;
      content_json: unknown;
    }>(`
      select lv.id, lv.lesson_id, lv.version_number, lv.status, lv.title_en, lv.title_es, lv.summary_es, lv.estimated_minutes, lv.content_json
      from public.lesson_versions as lv
      join public.lessons as l on l.id = lv.lesson_id
      where l.unit_id = 'A1-U01'
      order by lv.lesson_id
    `);
    expect(lvRes.rows).toHaveLength(5);
    for (const row of lvRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.content_json)).toEqual([]);
      const parsed = PublicLessonVersionSchema.parse(row);
      expect(parsed.status).toBe('published');
    }

    const evRes = await db.query<{
      id: string;
      exercise_id: string;
      exercise_type: string;
      prompt_payload: unknown;
      points: number;
    }>(`
      select ev.id, ev.exercise_id, ev.exercise_type, ev.prompt_payload, ev.points
      from public.exercise_versions as ev
      join public.exercises as e on e.id = ev.exercise_id
      join public.lessons as l on l.id = e.lesson_id
      where l.unit_id = 'A1-U01'
      order by ev.exercise_id
    `);
    expect(evRes.rows).toHaveLength(30);
    for (const row of evRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.prompt_payload)).toEqual([]);
      const parsed = PublicExercisePromptSchema.parse(row.prompt_payload);
      expect(parsed.type).toBe(row.exercise_type);
      expect(parsed.exercise_id).toBe(row.exercise_id);
      expect(parsed.points).toBe(row.points);
    }

    const akRes = await db.query<{
      exercise_version_id: string;
      exercise_type: string;
      answer_spec: unknown;
    }>(`
      select ak.exercise_version_id, ev.exercise_type, ak.answer_spec
      from public.exercise_answer_keys as ak
      join public.exercise_versions as ev on ev.id = ak.exercise_version_id
      join public.exercises as e on e.id = ev.exercise_id
      join public.lessons as l on l.id = e.lesson_id
      where l.unit_id = 'A1-U01'
      order by ev.exercise_id
    `);
    expect(akRes.rows).toHaveLength(30);
    for (const row of akRes.rows) {
      const parsed = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsed.exercise_type).toBe(row.exercise_type);
    }

    const prereqRes = await db.query<{
      lesson_id: string;
      prerequisite_lesson_id: string;
    }>(
      `select lesson_id, prerequisite_lesson_id from public.lesson_prerequisites where lesson_id like 'A1-U01-%' order by lesson_id`,
    );
    expect(prereqRes.rows).toEqual([
      { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
      { lesson_id: 'A1-U01-L03', prerequisite_lesson_id: 'A1-U01-L02' },
      { lesson_id: 'A1-U01-L04', prerequisite_lesson_id: 'A1-U01-L03' },
      { lesson_id: 'A1-U01-L05', prerequisite_lesson_id: 'A1-U01-L04' },
    ]);

    const revRes = await db.query<{ id: string; status: string }>(
      `select id, status from public.review_items where unit_id = 'A1-U01' order by id`,
    );
    expect(revRes.rows).toEqual([
      { id: 'REV-A1-U01-L01-01', status: 'published' },
      { id: 'REV-A1-U01-L01-02', status: 'published' },
      { id: 'REV-A1-U01-L02-01', status: 'published' },
      { id: 'REV-A1-U01-L02-02', status: 'published' },
      { id: 'REV-A1-U01-L03-01', status: 'published' },
      { id: 'REV-A1-U01-L03-02', status: 'published' },
      { id: 'REV-A1-U01-L04-01', status: 'published' },
      { id: 'REV-A1-U01-L05-01', status: 'published' },
      { id: 'REV-A1-U01-L05-02', status: 'published' },
    ]);

    // Idempotencia real: re-ejecutar el bloque de semilla sin errores ni duplicados
    const t15Sql = readFileSync(
      path.join(
        MIGRATIONS_DIR,
        '20261226000200_seed_a1_u01_l02_to_l05_and_prerequisites.sql',
      ),
      'utf8',
    );
    const seedMarker = '-- 5. Semilla idempotente';
    const seedStart = t15Sql.indexOf(seedMarker);
    expect(seedStart).toBeGreaterThan(-1);
    await db.exec(t15Sql.slice(seedStart));

    const counts = await db.query<{
      lessons: number;
      lvs: number;
      exs: number;
      evs: number;
      aks: number;
      prereqs: number;
      revs: number;
    }>(`
      select
        (select count(*)::int from public.lessons where unit_id = 'A1-U01') as lessons,
        (select count(*)::int from public.lesson_versions as lv join public.lessons as l on l.id = lv.lesson_id where l.unit_id = 'A1-U01') as lvs,
        (select count(*)::int from public.exercises as e join public.lessons as l on l.id = e.lesson_id where l.unit_id = 'A1-U01') as exs,
        (select count(*)::int from public.exercise_versions as ev join public.exercises as e on e.id = ev.exercise_id join public.lessons as l on l.id = e.lesson_id where l.unit_id = 'A1-U01') as evs,
        (select count(*)::int from public.exercise_answer_keys as ak join public.exercise_versions as ev on ev.id = ak.exercise_version_id join public.exercises as e on e.id = ev.exercise_id join public.lessons as l on l.id = e.lesson_id where l.unit_id = 'A1-U01') as aks,
        (select count(*)::int from public.lesson_prerequisites where lesson_id like 'A1-U01-%') as prereqs,
        (select count(*)::int from public.review_items where unit_id = 'A1-U01') as revs
    `);
    expect(counts.rows[0]).toEqual({
      lessons: 5,
      lvs: 5,
      exs: 30,
      evs: 30,
      aks: 30,
      prereqs: 4,
      revs: 9,
    });
  });

  it('2. bloquea bypass vía RPC directa (LESSON_LOCKED antes de 22023 e INCOMPLETE_REQUIRED_EXERCISES) con 0 filas insertadas', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // Intento con payload válido sobre L02 antes de completar L01 -> P0001 LESSON_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [L02_EX_IDS[0], JSON.stringify({ selected_option_id: 'c' })],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Intento con payload INVÁLIDO sobre L02 -> DEBE devolver LESSON_LOCKED (antes de 22023)
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [L02_EX_IDS[0], JSON.stringify({ invalid_field: true })],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // complete_lesson sobre L02 antes de completar L01 -> LESSON_LOCKED (antes de INCOMPLETE_REQUIRED_EXERCISES)
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L02_VERSION_ID]),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Versión inexistente sigue devolviendo P0002 (el check de bloqueo corre después de P0002)
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [
            '99999999-9999-4999-8999-999999999999',
          ]),
        ),
      'P0002',
    );

    // 0 filas insertadas en exercise_attempts y lesson_progress
    const counts = await db.query<{ attempts: number; progress: number }>(`
      select
        (select count(*)::int from public.exercise_attempts) as attempts,
        (select count(*)::int from public.lesson_progress) as progress
    `);
    expect(counts.rows[0]).toEqual({ attempts: 0, progress: 0 });
  });

  it('3. desbloqueo progresivo L01 -> L02 aislado por estudiante, siembra REV-A1-U01-L02-01/02 e invariante de repaso permanente', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, LEARNER_B_ID, 'Estudiante B');

    // Estudiante A completa L01 -> L02 se desbloquea solo para A
    await completeL01ForUser(db, LEARNER_A_ID);

    // Estudiante B sigue bloqueado en L02
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_B_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [L02_EX_IDS[0], JSON.stringify({ selected_option_id: 'c' })],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_B_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L02_VERSION_ID]),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Estudiante A sigue bloqueado en L03 hasta completar L02
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [L03_EX01_ID, JSON.stringify({ selected_option_id: 'a' })],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // Estudiante A completa L02 (incluye matching y sentence_transformation)
    await completeL02ForUser(db, LEARNER_A_ID);

    // Al completar L02 se siembran REV-A1-U01-L02-01 y REV-A1-U01-L02-02 para A (y 0 para B)
    const scheduleA = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ review_item_id: string }>(
        'select review_item_id from public.user_review_schedule order by review_item_id',
      ),
    );
    expect(scheduleA.rows.map((r) => r.review_item_id)).toEqual([
      'REV-A1-U01-L01-01',
      'REV-A1-U01-L01-02',
      'REV-A1-U01-L02-01',
      'REV-A1-U01-L02-02',
    ]);

    const scheduleB = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
      tx.query('select * from public.user_review_schedule'),
    );
    expect(scheduleB.rows).toHaveLength(0);

    // Ahora L03 está desbloqueada para A
    const l03Ex01 = await submitAsLearner(db, LEARNER_A_ID, L03_EX01_ID, {
      selected_option_id: 'b',
    });
    expect(l03Ex01.exercise_id).toBe('A1-U01-L03-EX01');

    // Invariante de repaso permanente: incluso si se añade un prerrequisito no completado a L02,
    // A (que ya completó L02) mantiene acceso a practicar, completar idempotentemente y repasar L02
    await db.exec(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L98', 'A1-U01', 98, 'published');
      insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
      values ('A1-U01-L02', 'A1-U01-L98');
    `);

    const unlockedCheck = await db.query<{ unlocked: boolean }>(
      'select private.is_lesson_unlocked($1::uuid, $2::text) as unlocked',
      [LEARNER_A_ID, 'A1-U01-L02'],
    );
    expect(unlockedCheck.rows[0]?.unlocked).toBe(true);

    const replayAttempt = await submitAsLearner(
      db,
      LEARNER_A_ID,
      L02_EX_IDS[0],
      { selected_option_id: 'c' },
    );
    expect(replayAttempt.is_correct).toBe(true);

    const idempotentComplete = await completeLessonAsLearner(
      db,
      LEARNER_A_ID,
      L02_VERSION_ID,
    );
    expect(idempotentComplete.already_completed).toBe(true);

    const reviewResult = await submitReviewAsLearner(
      db,
      LEARNER_A_ID,
      'REV-A1-U01-L02-01',
      { selected_option_id: 'c' },
    );
    expect(reviewResult.attempt.is_correct).toBe(true);
    expect(reviewResult.schedule.interval_days).toBe(1);
  });

  it('4. RLS, permisos mínimos y CHECK en lesson_prerequisites (ambos extremos publicados, anon 42501, escritura 42501, self-check 23514)', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // Auto-prerrequisito rechazado por CHECK (23514)
    await expectPgError(
      () =>
        db.query(
          `insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id) values ('A1-U01-L02', 'A1-U01-L02')`,
        ),
      '23514',
    );

    // Crear lección borrador y añadir enlaces en AMBOS extremos
    await db.exec(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L99', 'A1-U01', 99, 'draft');
      insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
      values
        ('A1-U01-L99', 'A1-U01-L01'),
        ('A1-U01-L05', 'A1-U01-L99');
    `);

    // anon NO puede leer ni escribir lesson_prerequisites (42501)
    await expectPgError(
      () =>
        asAnon(db, (tx) => tx.query('select * from public.lesson_prerequisites')),
      '42501',
    );

    // private.is_lesson_unlocked tiene EXECUTE revocado para anon y authenticated (42501)
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query('select private.is_lesson_unlocked($1::uuid, $2::text)', [
            LEARNER_A_ID,
            'A1-U01-L01',
          ]),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select private.is_lesson_unlocked($1::uuid, $2::text)', [
            LEARNER_A_ID,
            'A1-U01-L01',
          ]),
        ),
      '42501',
    );

    // Estudiante solo ve enlaces donde AMBOS extremos (lesson_id y prerequisite_lesson_id) están published
    const learnerRows = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ lesson_id: string; prerequisite_lesson_id: string }>(
        'select lesson_id, prerequisite_lesson_id from public.lesson_prerequisites order by lesson_id, prerequisite_lesson_id',
      ),
    );
    expect(learnerRows.rows).toEqual([
      { lesson_id: 'A1-U01-L02', prerequisite_lesson_id: 'A1-U01-L01' },
      { lesson_id: 'A1-U01-L03', prerequisite_lesson_id: 'A1-U01-L02' },
      { lesson_id: 'A1-U01-L04', prerequisite_lesson_id: 'A1-U01-L03' },
      { lesson_id: 'A1-U01-L05', prerequisite_lesson_id: 'A1-U01-L04' },
      { lesson_id: 'A1-U02-L02', prerequisite_lesson_id: 'A1-U02-L01' },
      { lesson_id: 'A1-U02-L03', prerequisite_lesson_id: 'A1-U02-L02' },
      { lesson_id: 'A1-U02-L04', prerequisite_lesson_id: 'A1-U02-L03' },
      { lesson_id: 'A1-U02-L05', prerequisite_lesson_id: 'A1-U02-L04' },
      { lesson_id: 'A1-U03-L02', prerequisite_lesson_id: 'A1-U03-L01' },
      { lesson_id: 'A1-U03-L03', prerequisite_lesson_id: 'A1-U03-L02' },
      { lesson_id: 'A1-U03-L04', prerequisite_lesson_id: 'A1-U03-L03' },
      { lesson_id: 'A1-U03-L05', prerequisite_lesson_id: 'A1-U03-L04' },
      { lesson_id: 'A2-U01-L02', prerequisite_lesson_id: 'A2-U01-L01' },
      { lesson_id: 'A2-U01-L03', prerequisite_lesson_id: 'A2-U01-L02' },
      { lesson_id: 'A2-U01-L04', prerequisite_lesson_id: 'A2-U01-L03' },
      { lesson_id: 'A2-U01-L05', prerequisite_lesson_id: 'A2-U01-L04' },
      { lesson_id: 'A2-U02-L02', prerequisite_lesson_id: 'A2-U02-L01' },
      { lesson_id: 'A2-U02-L03', prerequisite_lesson_id: 'A2-U02-L02' },
      { lesson_id: 'A2-U02-L04', prerequisite_lesson_id: 'A2-U02-L03' },
      { lesson_id: 'A2-U02-L05', prerequisite_lesson_id: 'A2-U02-L04' },
      { lesson_id: 'A2-U03-L02', prerequisite_lesson_id: 'A2-U03-L01' },
      { lesson_id: 'A2-U03-L03', prerequisite_lesson_id: 'A2-U03-L02' },
      { lesson_id: 'A2-U03-L04', prerequisite_lesson_id: 'A2-U03-L03' },
      { lesson_id: 'A2-U03-L05', prerequisite_lesson_id: 'A2-U03-L04' },
      { lesson_id: 'B1-U01-L02', prerequisite_lesson_id: 'B1-U01-L01' },
      { lesson_id: 'B1-U01-L03', prerequisite_lesson_id: 'B1-U01-L02' },
      { lesson_id: 'B1-U01-L04', prerequisite_lesson_id: 'B1-U01-L03' },
      { lesson_id: 'B1-U01-L05', prerequisite_lesson_id: 'B1-U01-L04' },
      { lesson_id: 'B1-U02-L02', prerequisite_lesson_id: 'B1-U02-L01' },
      { lesson_id: 'B1-U02-L03', prerequisite_lesson_id: 'B1-U02-L02' },
      { lesson_id: 'B1-U02-L04', prerequisite_lesson_id: 'B1-U02-L03' },
      { lesson_id: 'B1-U02-L05', prerequisite_lesson_id: 'B1-U02-L04' },
      { lesson_id: 'B1-U03-L02', prerequisite_lesson_id: 'B1-U03-L01' },
      { lesson_id: 'B1-U03-L03', prerequisite_lesson_id: 'B1-U03-L02' },
      { lesson_id: 'B1-U03-L04', prerequisite_lesson_id: 'B1-U03-L03' },
      { lesson_id: 'B1-U03-L05', prerequisite_lesson_id: 'B1-U03-L04' },
    ]);

    // Admin sí ve los 38 enlaces (36 publicados + 2 con extremo borrador)
    const adminRows = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ lesson_id: string; prerequisite_lesson_id: string }>(
        'select lesson_id, prerequisite_lesson_id from public.lesson_prerequisites order by lesson_id, prerequisite_lesson_id',
      ),
    );
    expect(adminRows.rows).toHaveLength(38);

    // Ni estudiante ni admin pueden hacer INSERT/UPDATE/DELETE directo en lesson_prerequisites (42501)
    for (const userId of [LEARNER_A_ID, ADMIN_USER_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, userId, (tx) =>
            tx.query(
              `insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id) values ('A1-U01-L03', 'A1-U01-L01')`,
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, userId, (tx) =>
            tx.query(
              `update public.lesson_prerequisites set prerequisite_lesson_id = 'A1-U01-L01' where lesson_id = 'A1-U01-L03'`,
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, userId, (tx) =>
            tx.query(
              `delete from public.lesson_prerequisites where lesson_id = 'A1-U01-L02'`,
            ),
          ),
        '42501',
      );
    }
  });
});
