import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findForbiddenPublicCurriculumKeys } from '../../src/domain/curriculumSchema.ts';
import {
  CompleteLessonResponseSchema,
  type CompleteLessonResponse,
} from '../../src/domain/lessonProgress.ts';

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

  -- Réplica de pg_default_acl de Supabase real: tablas, secuencias y funciones en public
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
    tx.query(
      'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
      [exerciseVersionId, JSON.stringify(responsePayload)],
    ),
  );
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

async function submitAllSixSeededExercises(
  db: PGlite,
  userId: string,
  options: { readonly includeIncorrect?: boolean } = {},
): Promise<void> {
  await submitAttemptAsLearner(db, userId, EX01_VERSION_ID, {
    selected_option_id: 'b',
  });
  await submitAttemptAsLearner(db, userId, EX02_VERSION_ID, {
    selected_option_id: options.includeIncorrect ? 'a' : 'c',
  });
  await submitAttemptAsLearner(db, userId, EX03_VERSION_ID, {
    text: "I'm",
  });
  await submitAttemptAsLearner(db, userId, EX04_VERSION_ID, {
    text: options.includeIncorrect ? 'of' : 'from',
  });
  await submitAttemptAsLearner(db, userId, EX05_VERSION_ID, {
    ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
  });
  await submitAttemptAsLearner(db, userId, EX06_VERSION_ID, {
    ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'],
  });
}

describe('T-08 Persistencia de progreso (lesson_progress) y finalización validada (complete_lesson)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS, índices, CHECKs, privilegios mínimos y bloquea escritura directa en lesson_progress', async () => {
    const rlsRes = await db.query<{ relrowsecurity: boolean }>(`
      select c.relrowsecurity
      from pg_class as c
      join pg_namespace as n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relname = 'lesson_progress'
    `);
    expect(rlsRes.rows).toEqual([{ relrowsecurity: true }]);

    const indexesRes = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename = 'lesson_progress'
    `);
    const indexNames = indexesRes.rows.map((row) => row.indexname);
    for (const expectedIndex of [
      'idx_lesson_progress_user_status',
      'idx_lesson_progress_lesson_id',
      'idx_lesson_progress_lesson_version',
      'idx_lesson_progress_completed_lesson_version',
    ]) {
      expect(indexNames).toContain(expectedIndex);
    }

    const tablePrivs = await db.query<{
      anon_sel: boolean;
      anon_ins: boolean;
      anon_upd: boolean;
      anon_del: boolean;
      auth_sel: boolean;
      auth_ins: boolean;
      auth_upd: boolean;
      auth_del: boolean;
    }>(`
      select
        has_table_privilege('anon', 'public.lesson_progress', 'SELECT') as anon_sel,
        has_table_privilege('anon', 'public.lesson_progress', 'INSERT') as anon_ins,
        has_table_privilege('anon', 'public.lesson_progress', 'UPDATE') as anon_upd,
        has_table_privilege('anon', 'public.lesson_progress', 'DELETE') as anon_del,
        has_table_privilege('authenticated', 'public.lesson_progress', 'SELECT') as auth_sel,
        has_table_privilege('authenticated', 'public.lesson_progress', 'INSERT') as auth_ins,
        has_table_privilege('authenticated', 'public.lesson_progress', 'UPDATE') as auth_upd,
        has_table_privilege('authenticated', 'public.lesson_progress', 'DELETE') as auth_del
    `);
    expect(tablePrivs.rows).toEqual([
      {
        anon_sel: false,
        anon_ins: false,
        anon_upd: false,
        anon_del: false,
        auth_sel: true,
        auth_ins: false,
        auth_upd: false,
        auth_del: false,
      },
    ]);

    const fnPrivs = await db.query<{
      anon_complete: boolean;
      auth_complete: boolean;
      anon_trigger: boolean;
      auth_trigger: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.complete_lesson(uuid)', 'EXECUTE') as anon_complete,
        has_function_privilege('authenticated', 'public.complete_lesson(uuid)', 'EXECUTE') as auth_complete,
        has_function_privilege('anon', 'private.sync_lesson_progress_on_attempt()', 'EXECUTE') as anon_trigger,
        has_function_privilege('authenticated', 'private.sync_lesson_progress_on_attempt()', 'EXECUTE') as auth_trigger
    `);
    expect(fnPrivs.rows).toEqual([
      {
        anon_complete: false,
        auth_complete: true,
        anon_trigger: false,
        auth_trigger: false,
      },
    ]);

    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // CHECK de coherencia: completed sin completed_at o con submitted < required -> 23514
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.lesson_progress (
              user_id, lesson_id, lesson_version_id, content_version, status,
              required_exercises_count, submitted_exercises_count, correct_exercises_count
            )
            values ($1, 'A1-U01-L01', $2, 1, 'completed', 6, 6, 6)
          `,
          [LEARNER_A_ID, LESSON_V1_ID],
        ),
      '23514',
    );
    await expectPgError(
      () =>
        db.query(
          `
            insert into public.lesson_progress (
              user_id, lesson_id, lesson_version_id, content_version, status,
              required_exercises_count, submitted_exercises_count, correct_exercises_count,
              completed_at, completed_lesson_version_id, completed_content_version
            )
            values ($1, 'A1-U01-L01', $2, 1, 'completed', 6, 5, 5, now(), $2, 1)
          `,
          [LEARNER_A_ID, LESSON_V1_ID],
        ),
      '23514',
    );

    // Escritura directa bloqueada con 42501 para anon, learner y admin
    await expectPgError(
      () => asAnon(db, (tx) => tx.query('select * from public.lesson_progress')),
      '42501',
    );
    for (const actorId of [LEARNER_A_ID, ADMIN_USER_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              `
                insert into public.lesson_progress (
                  user_id, lesson_id, lesson_version_id, content_version, status,
                  required_exercises_count, submitted_exercises_count, correct_exercises_count
                )
                values ($1, 'A1-U01-L01', $2, 1, 'in_progress', 6, 1, 1)
              `,
              [actorId, LESSON_V1_ID],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              "update public.lesson_progress set status = 'completed' where user_id = $1",
              [actorId],
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query('delete from public.lesson_progress where user_id = $1', [
              actorId,
            ]),
          ),
        '42501',
      );
    }
  });

  it('2. crea in_progress tras 1 intento y rechaza finalización prematura (0, 5 de 6 y 6 repetidos en EX01) con P0001', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // 0 ejercicios enviados -> P0001
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      'P0001',
      'INCOMPLETE_REQUIRED_EXERCISES',
    );

    // 1 ejercicio enviado -> trigger crea fila in_progress
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX01_VERSION_ID, {
      selected_option_id: 'b',
    });

    const afterOne = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        status: string;
        required_exercises_count: number;
        submitted_exercises_count: number;
        correct_exercises_count: number;
        completed_at: string | null;
      }>(
        `
          select status, required_exercises_count, submitted_exercises_count, correct_exercises_count, completed_at
          from public.lesson_progress
          where lesson_id = 'A1-U01-L01'
        `,
      ),
    );
    expect(afterOne.rows).toEqual([
      {
        status: 'in_progress',
        required_exercises_count: 6,
        submitted_exercises_count: 1,
        correct_exercises_count: 1,
        completed_at: null,
      },
    ]);

    // Trampa: 5 intentos adicionales todos sobre EX01 (total 6 intentos, pero solo 1 ejercicio distinto)
    for (let i = 0; i < 5; i += 1) {
      await submitAttemptAsLearner(db, LEARNER_A_ID, EX01_VERSION_ID, {
        selected_option_id: 'b',
      });
    }
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      'P0001',
      'INCOMPLETE_REQUIRED_EXERCISES',
    );

    // Enviar EX02..EX05 (5 de 6 ejercicios distintos) -> sigue rechazando P0001
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX02_VERSION_ID, {
      selected_option_id: 'c',
    });
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX03_VERSION_ID, {
      text: "I'm",
    });
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX04_VERSION_ID, {
      text: 'from',
    });
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX05_VERSION_ID, {
      ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
    });

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      'P0001',
      'INCOMPLETE_REQUIRED_EXERCISES',
    );

    const stillInProgress = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ status: string; submitted_exercises_count: number }>(
        "select status, submitted_exercises_count from public.lesson_progress where lesson_id = 'A1-U01-L01'",
      ),
    );
    expect(stillInProgress.rows).toEqual([
      { status: 'in_progress', submitted_exercises_count: 5 },
    ]);
  });

  it('3. exige >= 80 % de aciertos (rechaza 4/6 y completa con 5/6), es idempotente y no regresa tras fallo posterior', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // 4/6 aciertos (66.7 % < 80 %) -> rechazado con INSUFFICIENT_CORRECT_EXERCISES y sigue in_progress
    await submitAllSixSeededExercises(db, LEARNER_A_ID, {
      includeIncorrect: true,
    });

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      'P0001',
      'INSUFFICIENT_CORRECT_EXERCISES',
    );

    const beforeCorrection = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        status: string;
        submitted_exercises_count: number;
        correct_exercises_count: number;
        completed_at: Date | null;
      }>(
        `
          select status, submitted_exercises_count, correct_exercises_count, completed_at
          from public.lesson_progress
          where lesson_id = 'A1-U01-L01'
        `,
      ),
    );
    expect(beforeCorrection.rows).toEqual([
      {
        status: 'in_progress',
        submitted_exercises_count: 6,
        correct_exercises_count: 4,
        completed_at: null,
      },
    ]);

    // Corregir EX02 para llegar a 5/6 aciertos (83.3 % >= 80 %) -> completa con éxito
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX02_VERSION_ID, {
      selected_option_id: 'c',
    });

    const firstComplete = await completeLessonAsLearner(
      db,
      LEARNER_A_ID,
      LESSON_V1_ID,
    );
    expect(firstComplete.lesson_id).toBe('A1-U01-L01');
    expect(firstComplete.lesson_version_id).toBe(LESSON_V1_ID);
    expect(firstComplete.content_version).toBe(1);
    expect(firstComplete.status).toBe('completed');
    expect(firstComplete.required_exercises_count).toBe(6);
    expect(firstComplete.submitted_exercises_count).toBe(6);
    expect(firstComplete.correct_exercises_count).toBe(5);
    expect(firstComplete.completed_lesson_version_id).toBe(LESSON_V1_ID);
    expect(firstComplete.completed_content_version).toBe(1);
    expect(firstComplete.already_completed).toBe(false);

    // Segunda llamada idempotente: conserva intacto completed_at y devuelve already_completed = true
    const secondComplete = await completeLessonAsLearner(
      db,
      LEARNER_A_ID,
      LESSON_V1_ID,
    );
    expect(secondComplete.already_completed).toBe(true);
    expect(secondComplete.completed_at).toBe(firstComplete.completed_at);
    expect(secondComplete.completed_lesson_version_id).toBe(LESSON_V1_ID);
    expect(secondComplete.completed_content_version).toBe(1);

    // Intento incorrecto posterior de repaso NO degrada estado ni altera completed_at
    await submitAttemptAsLearner(db, LEARNER_A_ID, EX01_VERSION_ID, {
      selected_option_id: 'a',
    });

    const afterReviewMistake = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        status: string;
        required_exercises_count: number;
        submitted_exercises_count: number;
        correct_exercises_count: number;
        completed_at: Date;
        completed_lesson_version_id: string;
        completed_content_version: number;
      }>(
        `
          select
            status,
            required_exercises_count,
            submitted_exercises_count,
            correct_exercises_count,
            completed_at,
            completed_lesson_version_id,
            completed_content_version
          from public.lesson_progress
          where lesson_id = 'A1-U01-L01'
        `,
      ),
    );
    expect(afterReviewMistake.rows).toHaveLength(1);
    const saved = afterReviewMistake.rows[0]!;
    expect(saved.status).toBe('completed');
    expect(saved.required_exercises_count).toBe(6);
    expect(saved.submitted_exercises_count).toBe(6);
    expect(saved.correct_exercises_count).toBe(5);
    expect(saved.completed_at.toISOString()).toBe(
      new Date(firstComplete.completed_at).toISOString(),
    );
    expect(saved.completed_lesson_version_id).toBe(LESSON_V1_ID);
    expect(saved.completed_content_version).toBe(1);
  });

  it('4. no degrada ni rompe CHECK de coherencia al practicar una futura versión v2 con distinto número de ejercicios', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await submitAllSixSeededExercises(db, LEARNER_A_ID);

    const completedV1 = await completeLessonAsLearner(
      db,
      LEARNER_A_ID,
      LESSON_V1_ID,
    );
    expect(completedV1.status).toBe('completed');

    // Simular publicación futura de v2 (T-10) con solo 1 ejercicio publicado
    const lessonV2Id = '10000000-0000-4000-8000-000000000192';
    const ex01V2Id = '20000000-0000-4000-8000-000000000191';

    await db.query(
      "update public.lesson_versions set status = 'retired' where id = $1",
      [LESSON_V1_ID],
    );
    await db.query(
      "update public.exercise_versions set status = 'retired' where lesson_version_id = $1",
      [LESSON_V1_ID],
    );
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        select
          $1, lesson_id, 2, 'published', title_en, title_es, summary_es, estimated_minutes, content_json
        from public.lesson_versions
        where id = $2
      `,
      [lessonV2Id, LESSON_V1_ID],
    );
    await db.query(
      'update public.lessons set current_published_version_id = $1 where id = $2',
      [lessonV2Id, 'A1-U01-L01'],
    );
    await db.query(
      `
        insert into public.exercise_versions (
          id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        select
          $1, exercise_id, $2, 2, 'published', exercise_type, prompt_payload, points
        from public.exercise_versions
        where id = $3
      `,
      [ex01V2Id, lessonV2Id, EX01_VERSION_ID],
    );
    await db.query(
      `
        insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
        select $1, answer_spec
        from public.exercise_answer_keys
        where exercise_version_id = $2
      `,
      [ex01V2Id, EX01_VERSION_ID],
    );

    // Intento del estudiante sobre v2: el trigger NO debe degradar ni romper lesson_progress
    await submitAttemptAsLearner(db, LEARNER_A_ID, ex01V2Id, {
      selected_option_id: 'a',
    });

    const afterV2Attempt = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        status: string;
        lesson_version_id: string;
        content_version: number;
        required_exercises_count: number;
        submitted_exercises_count: number;
        completed_lesson_version_id: string;
        completed_content_version: number;
      }>(
        `
          select
            status,
            lesson_version_id,
            content_version,
            required_exercises_count,
            submitted_exercises_count,
            completed_lesson_version_id,
            completed_content_version
          from public.lesson_progress
          where lesson_id = 'A1-U01-L01'
        `,
      ),
    );
    expect(afterV2Attempt.rows).toEqual([
      {
        status: 'completed',
        lesson_version_id: LESSON_V1_ID,
        content_version: 1,
        required_exercises_count: 6,
        submitted_exercises_count: 6,
        completed_lesson_version_id: LESSON_V1_ID,
        completed_content_version: 1,
      },
    ]);
  });

  it('5. aplica seguridad, aislamiento A vs B vs admin y rechaza versiones borrador/retiradas/inexistentes con P0002', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, LEARNER_B_ID, 'Estudiante B');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // (a) anon y authenticated sin uid -> 42501
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      '42501',
    );

    // (b) Estudiante B envía los 6 ejercicios y completa; Estudiante A NO puede completar usando los intentos de B
    await submitAllSixSeededExercises(db, LEARNER_B_ID);
    await completeLessonAsLearner(db, LEARNER_B_ID, LESSON_V1_ID);

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      'P0001',
      'INCOMPLETE_REQUIRED_EXERCISES',
    );

    // (c) Aislamiento horizontal: A ve 0 filas, B ve su fila, Admin ve las filas de B
    const rowsForA = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query('select user_id, lesson_id from public.lesson_progress'),
    );
    expect(rowsForA.rows).toEqual([]);

    const rowsForB = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
      tx.query<{ user_id: string; lesson_id: string }>(
        'select user_id, lesson_id from public.lesson_progress',
      ),
    );
    expect(rowsForB.rows).toEqual([
      { user_id: LEARNER_B_ID, lesson_id: 'A1-U01-L01' },
    ]);

    const rowsForAdmin = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ user_id: string; lesson_id: string }>(
        'select user_id, lesson_id from public.lesson_progress',
      ),
    );
    expect(rowsForAdmin.rows).toEqual([
      { user_id: LEARNER_B_ID, lesson_id: 'A1-U01-L01' },
    ]);

    // (d) Versiones inexistente, draft o retired -> P0002
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [
            '99999999-9999-4999-8999-999999999999',
          ]),
        ),
      'P0002',
    );

    const draftVersionId = '10000000-0000-4000-8000-000000000303';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        select
          $1, lesson_id, 99, 'draft', title_en, title_es, summary_es, estimated_minutes, content_json
        from public.lesson_versions
        where id = $2
      `,
      [draftVersionId, LESSON_V1_ID],
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [draftVersionId]),
        ),
      'P0002',
    );

    // Versión retired -> P0002
    await db.query(
      "update public.lesson_versions set status = 'retired' where id = $1",
      [LESSON_V1_ID],
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [LESSON_V1_ID]),
        ),
      'P0002',
    );
  });
});
