import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findForbiddenPublicCurriculumKeys } from '../../src/domain/curriculumSchema.ts';
import {
  computeNextSmartReviewSchedule,
  MAX_CONSECUTIVE_SUCCESSES,
  SubmitReviewAttemptResponseSchema,
  type SubmitReviewAttemptResponse,
} from '../../src/domain/smartReview.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

const LESSON_V1_ID = '10000000-0000-4000-8000-000000000101';
const EX01_VERSION_ID = '20000000-0000-4000-8000-000000000101';
const EX02_VERSION_ID = '20000000-0000-4000-8000-000000000102';
const EX03_VERSION_ID = '20000000-0000-4000-8000-000000000103';
const EX04_VERSION_ID = '20000000-0000-4000-8000-000000000104';
const EX05_VERSION_ID = '20000000-0000-4000-8000-000000000105';
const EX06_VERSION_ID = '20000000-0000-4000-8000-000000000106';

const REV_ITEM_01_ID = 'REV-A1-U01-L01-01';
const REV_ITEM_02_ID = 'REV-A1-U01-L01-02';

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

async function submitAttemptAsLearner(
  db: PGlite,
  userId: string,
  exerciseVersionId: string,
  responsePayload: unknown,
): Promise<void> {
  await asAuthenticated(db, userId, (tx) =>
    tx.query('select public.submit_exercise_attempt($1::uuid, $2::jsonb)', [
      exerciseVersionId,
      JSON.stringify(responsePayload),
    ]),
  );
}

async function completeLessonAsLearner(
  db: PGlite,
  userId: string,
  lessonVersionId: string,
): Promise<void> {
  await asAuthenticated(db, userId, (tx) =>
    tx.query('select public.complete_lesson($1::uuid)', [lessonVersionId]),
  );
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

async function submitAllSixSeededExercises(
  db: PGlite,
  userId: string,
  options: { readonly failEx01?: boolean } = {},
): Promise<void> {
  await submitAttemptAsLearner(db, userId, EX01_VERSION_ID, {
    selected_option_id: options.failEx01 ? 'a' : 'b',
  });
  await submitAttemptAsLearner(db, userId, EX02_VERSION_ID, {
    selected_option_id: 'c',
  });
  await submitAttemptAsLearner(db, userId, EX03_VERSION_ID, {
    text: "I'm",
  });
  await submitAttemptAsLearner(db, userId, EX04_VERSION_ID, {
    text: 'from',
  });
  await submitAttemptAsLearner(db, userId, EX05_VERSION_ID, {
    ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
  });
  await submitAttemptAsLearner(db, userId, EX06_VERSION_ID, {
    ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'],
  });
}

describe('T-09 Smart Review determinista (review_items, user_review_schedule y submit_review_attempt)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS, índices, privilegios mínimos, CHECK de coherencia y bloquea escritura directa', async () => {
    const rlsRes = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `
        select c.relname, c.relrowsecurity
        from pg_class as c
        join pg_namespace as n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relname in ('review_items', 'user_review_schedule')
        order by c.relname
      `,
    );
    expect(rlsRes.rows).toEqual([
      { relname: 'review_items', relrowsecurity: true },
      { relname: 'user_review_schedule', relrowsecurity: true },
    ]);

    const indexesRes = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename in ('review_items', 'user_review_schedule')
    `);
    const indexNames = indexesRes.rows.map((row) => row.indexname);
    for (const expectedIndex of [
      'idx_review_items_unit_id',
      'idx_review_items_lesson_status',
      'idx_review_items_linked_exercise_id',
      'idx_user_review_schedule_user_due',
      'idx_user_review_schedule_review_item_id',
      'idx_user_review_schedule_last_attempt_id',
    ]) {
      expect(indexNames).toContain(expectedIndex);
    }

    const tablePrivs = await db.query<{
      ri_anon_sel: boolean;
      ri_auth_sel: boolean;
      ri_auth_ins: boolean;
      ri_auth_upd: boolean;
      ri_auth_del: boolean;
      urs_anon_sel: boolean;
      urs_auth_sel: boolean;
      urs_auth_ins: boolean;
      urs_auth_upd: boolean;
      urs_auth_del: boolean;
    }>(`
      select
        has_table_privilege('anon', 'public.review_items', 'SELECT') as ri_anon_sel,
        has_table_privilege('authenticated', 'public.review_items', 'SELECT') as ri_auth_sel,
        has_table_privilege('authenticated', 'public.review_items', 'INSERT') as ri_auth_ins,
        has_table_privilege('authenticated', 'public.review_items', 'UPDATE') as ri_auth_upd,
        has_table_privilege('authenticated', 'public.review_items', 'DELETE') as ri_auth_del,
        has_table_privilege('anon', 'public.user_review_schedule', 'SELECT') as urs_anon_sel,
        has_table_privilege('authenticated', 'public.user_review_schedule', 'SELECT') as urs_auth_sel,
        has_table_privilege('authenticated', 'public.user_review_schedule', 'INSERT') as urs_auth_ins,
        has_table_privilege('authenticated', 'public.user_review_schedule', 'UPDATE') as urs_auth_upd,
        has_table_privilege('authenticated', 'public.user_review_schedule', 'DELETE') as urs_auth_del
    `);
    expect(tablePrivs.rows).toEqual([
      {
        ri_anon_sel: false,
        ri_auth_sel: true,
        ri_auth_ins: false,
        ri_auth_upd: false,
        ri_auth_del: false,
        urs_anon_sel: false,
        urs_auth_sel: true,
        urs_auth_ins: false,
        urs_auth_upd: false,
        urs_auth_del: false,
      },
    ]);

    const fnPrivs = await db.query<{
      anon_rpc: boolean;
      auth_rpc: boolean;
      anon_compute: boolean;
      auth_compute: boolean;
      anon_sync: boolean;
      auth_sync: boolean;
      anon_seed: boolean;
      auth_seed: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.submit_review_attempt(text, jsonb)', 'EXECUTE') as anon_rpc,
        has_function_privilege('authenticated', 'public.submit_review_attempt(text, jsonb)', 'EXECUTE') as auth_rpc,
        has_function_privilege('anon', 'private.compute_smart_review_schedule(boolean, smallint, boolean, timestamptz)', 'EXECUTE') as anon_compute,
        has_function_privilege('authenticated', 'private.compute_smart_review_schedule(boolean, smallint, boolean, timestamptz)', 'EXECUTE') as auth_compute,
        has_function_privilege('anon', 'private.sync_review_schedule_on_attempt()', 'EXECUTE') as anon_sync,
        has_function_privilege('authenticated', 'private.sync_review_schedule_on_attempt()', 'EXECUTE') as auth_sync,
        has_function_privilege('anon', 'private.seed_review_schedule_on_lesson_completed()', 'EXECUTE') as anon_seed,
        has_function_privilege('authenticated', 'private.seed_review_schedule_on_lesson_completed()', 'EXECUTE') as auth_seed
    `);
    expect(fnPrivs.rows).toEqual([
      {
        anon_rpc: false,
        auth_rpc: true,
        anon_compute: false,
        auth_compute: false,
        anon_sync: false,
        auth_sync: false,
        anon_seed: false,
        auth_seed: false,
      },
    ]);

    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // CHECK de coherencia: scheduled con had_recent_error = true -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.user_review_schedule (
              user_id, review_item_id, last_result, consecutive_successes,
              had_recent_error, interval_days, review_count, error_count
            )
            values ($1, $2, 'scheduled', 0, true, 0, 0, 0)
          `,
          [LEARNER_A_ID, REV_ITEM_01_ID],
        ),
      '23514',
    );

    // CHECK de coherencia: correct con interval_days = 0 -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.user_review_schedule (
              user_id, review_item_id, last_result, consecutive_successes,
              had_recent_error, interval_days, last_reviewed_at, review_count, error_count
            )
            values ($1, $2, 'correct', 1, false, 0, now(), 1, 0)
          `,
          [LEARNER_A_ID, REV_ITEM_01_ID],
        ),
      '23514',
    );

    // CHECK de coherencia: incorrect sin had_recent_error = true -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.user_review_schedule (
              user_id, review_item_id, last_result, consecutive_successes,
              had_recent_error, interval_days, last_reviewed_at, review_count, error_count
            )
            values ($1, $2, 'incorrect', 0, false, 0, now(), 1, 1)
          `,
          [LEARNER_A_ID, REV_ITEM_01_ID],
        ),
      '23514',
    );

    // anon y authenticated sin uid bloqueados en RPC y tablas -> 42501
    await expectPgError(
      () => asAnon(db, (tx) => tx.query('select * from public.review_items')),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query('select * from public.user_review_schedule'),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query('select public.submit_review_attempt($1, $2::jsonb)', [
            REV_ITEM_01_ID,
            JSON.stringify({ selected_option_id: 'b' }),
          ]),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query('select public.submit_review_attempt($1, $2::jsonb)', [
            REV_ITEM_01_ID,
            JSON.stringify({ selected_option_id: 'b' }),
          ]),
        ),
      '42501',
    );

    // Escritura directa bloqueada con 42501 para learner y admin en ambas tablas
    for (const actorId of [LEARNER_A_ID, ADMIN_USER_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              `
                insert into public.user_review_schedule (
                  user_id, review_item_id, last_result
                )
                values ($1, $2, 'scheduled')
              `,
              [actorId, REV_ITEM_01_ID],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              "update public.user_review_schedule set interval_days = 30 where user_id = $1",
              [actorId],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              'delete from public.user_review_schedule where user_id = $1',
              [actorId],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              "update public.review_items set status = 'retired' where id = $1",
              [REV_ITEM_01_ID],
            ),
          ),
        '42501',
      );
    }
  });

  it('2. mantiene paridad determinista 1:1 entre SQL private.compute_smart_review_schedule y TypeScript', async () => {
    const baseNow = new Date('2026-12-22T12:00:00.000Z');
    const cases: ReadonlyArray<{
      readonly isCorrect: boolean;
      readonly prevSuccesses: number;
      readonly prevRecentError: boolean;
    }> = [
      { isCorrect: false, prevSuccesses: 0, prevRecentError: false },
      { isCorrect: false, prevSuccesses: 5, prevRecentError: false },
      { isCorrect: true, prevSuccesses: 0, prevRecentError: false },
      { isCorrect: true, prevSuccesses: 0, prevRecentError: true },
      { isCorrect: true, prevSuccesses: 3, prevRecentError: true },
      { isCorrect: true, prevSuccesses: 1, prevRecentError: false },
      { isCorrect: true, prevSuccesses: 2, prevRecentError: false },
      { isCorrect: true, prevSuccesses: 3, prevRecentError: false },
      { isCorrect: true, prevSuccesses: 4, prevRecentError: false },
      { isCorrect: true, prevSuccesses: 10, prevRecentError: false },
      {
        isCorrect: true,
        prevSuccesses: MAX_CONSECUTIVE_SUCCESSES,
        prevRecentError: false,
      },
    ];

    for (const testCase of cases) {
      const sqlResult = await db.query<{
        last_result: string;
        consecutive_successes: number;
        had_recent_error: boolean;
        interval_days: number;
        due_at: Date;
      }>(
        `
          select
            last_result,
            consecutive_successes,
            had_recent_error,
            interval_days,
            due_at
          from private.compute_smart_review_schedule(
            $1::boolean,
            $2::smallint,
            $3::boolean,
            $4::timestamptz
          )
        `,
        [
          testCase.isCorrect,
          testCase.prevSuccesses,
          testCase.prevRecentError,
          baseNow.toISOString(),
        ],
      );

      expect(sqlResult.rows).toHaveLength(1);
      const sqlRow = sqlResult.rows[0]!;
      const tsRow = computeNextSmartReviewSchedule({
        isCorrect: testCase.isCorrect,
        previousConsecutiveSuccesses: testCase.prevSuccesses,
        previousHadRecentError: testCase.prevRecentError,
        now: baseNow,
      });

      expect(sqlRow.last_result).toBe(tsRow.lastResult);
      expect(sqlRow.consecutive_successes).toBe(tsRow.consecutiveSuccesses);
      expect(sqlRow.had_recent_error).toBe(tsRow.hadRecentError);
      expect(sqlRow.interval_days).toBe(tsRow.intervalDays);
      expect(sqlRow.due_at.toISOString()).toBe(tsRow.dueAt.toISOString());
    }
  });

  it('3. programa automáticamente al fallar EX01 y conserva el error previo al completar A1-U01-L01', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // Fallar EX01 programa REV-A1-U01-L01-01 inmediatamente con error_count = 1
    await submitAllSixSeededExercises(db, LEARNER_A_ID, { failEx01: true });

    const beforeComplete = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        review_item_id: string;
        last_result: string;
        had_recent_error: boolean;
        interval_days: number;
        review_count: number;
        error_count: number;
      }>(
        `
          select review_item_id, last_result, had_recent_error, interval_days, review_count, error_count
          from public.user_review_schedule
          order by review_item_id
        `,
      ),
    );
    expect(beforeComplete.rows).toEqual([
      {
        review_item_id: REV_ITEM_01_ID,
        last_result: 'incorrect',
        had_recent_error: true,
        interval_days: 0,
        review_count: 1,
        error_count: 1,
      },
    ]);

    // Completar A1-U01-L01 conserva el error en REV-01 y siembra REV-02 en 'scheduled'
    await completeLessonAsLearner(db, LEARNER_A_ID, LESSON_V1_ID);

    const afterComplete = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        review_item_id: string;
        last_result: string;
        consecutive_successes: number;
        had_recent_error: boolean;
        interval_days: number;
        review_count: number;
        error_count: number;
      }>(
        `
          select
            review_item_id,
            last_result,
            consecutive_successes,
            had_recent_error,
            interval_days,
            review_count,
            error_count
          from public.user_review_schedule
          order by review_item_id
        `,
      ),
    );
    expect(afterComplete.rows).toEqual([
      {
        review_item_id: REV_ITEM_01_ID,
        last_result: 'incorrect',
        consecutive_successes: 0,
        had_recent_error: true,
        interval_days: 0,
        review_count: 1,
        error_count: 1,
      },
      {
        review_item_id: REV_ITEM_02_ID,
        last_result: 'scheduled',
        consecutive_successes: 0,
        had_recent_error: false,
        interval_days: 0,
        review_count: 0,
        error_count: 0,
      },
    ]);
  });

  it('4. bloquea repaso anticipado (P0001), recorre la escalera 0->1->3->7->14->30, recae sin doble conteo', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await submitAllSixSeededExercises(db, LEARNER_A_ID);
    await completeLessonAsLearner(db, LEARNER_A_ID, LESSON_V1_ID);

    const expectedLadder: ReadonlyArray<{
      readonly expectedSuccesses: number;
      readonly expectedInterval: number;
    }> = [
      { expectedSuccesses: 1, expectedInterval: 1 },
      { expectedSuccesses: 2, expectedInterval: 3 },
      { expectedSuccesses: 3, expectedInterval: 7 },
      { expectedSuccesses: 4, expectedInterval: 14 },
      { expectedSuccesses: 5, expectedInterval: 30 },
      { expectedSuccesses: 6, expectedInterval: 30 },
    ];

    for (let index = 0; index < expectedLadder.length; index += 1) {
      const step = expectedLadder[index]!;
      if (index > 0) {
        // Avanzar due_at al pasado como owner para simular que llegó el día del repaso
        await db.query(
          `
            update public.user_review_schedule
            set due_at = now() - interval '1 minute'
            where user_id = $1 and review_item_id = $2
          `,
          [LEARNER_A_ID, REV_ITEM_01_ID],
        );
      }

      const res = await submitReviewAsLearner(
        db,
        LEARNER_A_ID,
        REV_ITEM_01_ID,
        { selected_option_id: 'b' },
      );

      expect(res.review_item_id).toBe(REV_ITEM_01_ID);
      expect(res.attempt.is_correct).toBe(true);
      expect(res.schedule.last_result).toBe('correct');
      expect(res.schedule.consecutive_successes).toBe(step.expectedSuccesses);
      expect(res.schedule.had_recent_error).toBe(false);
      expect(res.schedule.interval_days).toBe(step.expectedInterval);
      expect(res.schedule.review_count).toBe(index + 1);
      expect(res.schedule.error_count).toBe(0);

      // Re-envío inmediato mientras due_at > now() debe ser rechazado con P0001 / REVIEW_ITEM_NOT_DUE
      await expectPgError(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query('select public.submit_review_attempt($1, $2::jsonb)', [
              REV_ITEM_01_ID,
              JSON.stringify({ selected_option_id: 'b' }),
            ]),
          ),
        'P0001',
        'REVIEW_ITEM_NOT_DUE',
      );
    }

    // Verificar que el rechazo no alteró el estado guardado
    const beforeRelapse = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        consecutive_successes: number;
        interval_days: number;
        review_count: number;
        error_count: number;
      }>(
        `
          select consecutive_successes, interval_days, review_count, error_count
          from public.user_review_schedule
          where review_item_id = $1
        `,
        [REV_ITEM_01_ID],
      ),
    );
    expect(beforeRelapse.rows).toEqual([
      {
        consecutive_successes: 6,
        interval_days: 30,
        review_count: 6,
        error_count: 0,
      },
    ]);

    // Simular vencimiento y fallo dentro de submit_review_attempt -> recaída 30 -> 0 sin doble conteo (+1, nunca +2)
    await db.query(
      `
        update public.user_review_schedule
        set due_at = now() - interval '1 minute'
        where user_id = $1 and review_item_id = $2
      `,
      [LEARNER_A_ID, REV_ITEM_01_ID],
    );

    const relapseRes = await submitReviewAsLearner(
      db,
      LEARNER_A_ID,
      REV_ITEM_01_ID,
      { selected_option_id: 'a' },
    );
    expect(relapseRes.attempt.is_correct).toBe(false);
    expect(relapseRes.schedule.last_result).toBe('incorrect');
    expect(relapseRes.schedule.consecutive_successes).toBe(0);
    expect(relapseRes.schedule.had_recent_error).toBe(true);
    expect(relapseRes.schedule.interval_days).toBe(0);
    expect(relapseRes.schedule.review_count).toBe(7);
    expect(relapseRes.schedule.error_count).toBe(1);

    // Acierto tras recaída vuelve a +1 día (no salta a 30)
    const recoverRes = await submitReviewAsLearner(
      db,
      LEARNER_A_ID,
      REV_ITEM_01_ID,
      { selected_option_id: 'b' },
    );
    expect(recoverRes.attempt.is_correct).toBe(true);
    expect(recoverRes.schedule.last_result).toBe('correct');
    expect(recoverRes.schedule.consecutive_successes).toBe(1);
    expect(recoverRes.schedule.had_recent_error).toBe(false);
    expect(recoverRes.schedule.interval_days).toBe(1);
    expect(recoverRes.schedule.review_count).toBe(8);
    expect(recoverRes.schedule.error_count).toBe(1);
  });

  it('5. aplica aislamiento A vs B vs admin y rechaza ítems no programados o borradores con P0002', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, LEARNER_B_ID, 'Estudiante B');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // Insertar un review_item borrador para verificar que RLS lo oculta a estudiantes y RPC lo rechaza
    await db.query(`
      insert into public.review_items (
        id, unit_id, lesson_id, target_type, target_ref,
        linked_exercise_id, title_es, rationale_es, status
      )
      values (
        'REV-A1-U01-L01-DRAFT',
        'A1-U01',
        'A1-U01-L01',
        'vocabulary_item',
        'VOC-A1-01-01',
        'A1-U01-L01-EX02',
        'Borrador interno',
        'No visible para estudiantes.',
        'draft'
      )
    `);

    const itemsForLearner = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ id: string }>(
        'select id from public.review_items order by id',
      ),
    );
    expect(itemsForLearner.rows).toHaveLength(27);
    expect(itemsForLearner.rows.map((r) => r.id)).not.toContain(
      'REV-A1-U01-L01-DRAFT',
    );
    expect(
      itemsForLearner.rows
        .map((r) => r.id)
        .filter((id) => id.startsWith('REV-A1-U01-')),
    ).toEqual([
      REV_ITEM_01_ID,
      REV_ITEM_02_ID,
      'REV-A1-U01-L02-01',
      'REV-A1-U01-L02-02',
      'REV-A1-U01-L03-01',
      'REV-A1-U01-L03-02',
      'REV-A1-U01-L04-01',
      'REV-A1-U01-L05-01',
      'REV-A1-U01-L05-02',
    ]);

    const itemsForAdmin = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ id: string }>(
        'select id from public.review_items order by id',
      ),
    );
    expect(itemsForAdmin.rows).toHaveLength(28);
    expect(
      itemsForAdmin.rows
        .map((r) => r.id)
        .filter((id) => id.startsWith('REV-A1-U01-')),
    ).toEqual([
      REV_ITEM_01_ID,
      REV_ITEM_02_ID,
      'REV-A1-U01-L01-DRAFT',
      'REV-A1-U01-L02-01',
      'REV-A1-U01-L02-02',
      'REV-A1-U01-L03-01',
      'REV-A1-U01-L03-02',
      'REV-A1-U01-L04-01',
      'REV-A1-U01-L05-01',
      'REV-A1-U01-L05-02',
    ]);

    // A completa la lección -> A tiene 2 ítems; B tiene 0 ítems y no puede ver ni enviar los de A
    await submitAllSixSeededExercises(db, LEARNER_A_ID);
    await completeLessonAsLearner(db, LEARNER_A_ID, LESSON_V1_ID);

    const scheduleForB = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
      tx.query('select * from public.user_review_schedule'),
    );
    expect(scheduleForB.rows).toEqual([]);

    const scheduleForAdmin = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ user_id: string; review_item_id: string }>(
        'select user_id, review_item_id from public.user_review_schedule order by review_item_id',
      ),
    );
    expect(scheduleForAdmin.rows).toEqual([
      { user_id: LEARNER_A_ID, review_item_id: REV_ITEM_01_ID },
      { user_id: LEARNER_A_ID, review_item_id: REV_ITEM_02_ID },
    ]);

    // B intenta evaluar un ítem no programado para B -> P0002
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_B_ID, (tx) =>
          tx.query('select public.submit_review_attempt($1, $2::jsonb)', [
            REV_ITEM_01_ID,
            JSON.stringify({ selected_option_id: 'b' }),
          ]),
        ),
      'P0002',
    );

    // Ítem en estado draft incluso si existiera fila en schedule -> P0002
    await db.query(
      `
        insert into public.user_review_schedule (
          user_id, review_item_id, last_result
        )
        values ($1, 'REV-A1-U01-L01-DRAFT', 'scheduled')
      `,
      [LEARNER_A_ID],
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.submit_review_attempt($1, $2::jsonb)', [
            'REV-A1-U01-L01-DRAFT',
            JSON.stringify({ selected_option_id: 'c' }),
          ]),
        ),
      'P0002',
    );
  });
});
