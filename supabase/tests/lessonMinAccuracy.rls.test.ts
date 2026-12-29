import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CreateLessonDraftResponseSchema } from '../../src/domain/adminPublishing.ts';
import { findForbiddenPublicCurriculumKeys } from '../../src/domain/curriculumSchema.ts';
import {
  CompleteLessonResponseSchema,
  type CompleteLessonResponse,
} from '../../src/domain/lessonProgress.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');
const T24_MIGRATION_FILE = '20261229000100_complete_lesson_min_accuracy_80.sql';

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

const L01_VERSION_ID = '10000000-0000-4000-8000-000000000101';
const L02_VERSION_ID = '10000000-0000-4000-8000-000000000201';

const L01_EX01_ID = '20000000-0000-4000-8000-000000000101';
const L01_EX02_ID = '20000000-0000-4000-8000-000000000102';
const L01_EX03_ID = '20000000-0000-4000-8000-000000000103';
const L01_EX04_ID = '20000000-0000-4000-8000-000000000104';
const L01_EX05_ID = '20000000-0000-4000-8000-000000000105';
const L01_EX06_ID = '20000000-0000-4000-8000-000000000106';

const L02_EX01_ID = '20000000-0000-4000-8000-000000000201';

const L01_CORRECT_PAYLOADS: Readonly<Record<string, unknown>> = {
  'A1-U01-L01-EX01': { selected_option_id: 'b' },
  'A1-U01-L01-EX02': { selected_option_id: 'c' },
  'A1-U01-L01-EX03': { text: "I'm" },
  'A1-U01-L01-EX04': { text: 'from' },
  'A1-U01-L01-EX05': { ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'] },
  'A1-U01-L01-EX06': { ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'] },
};

const L01_INCORRECT_PAYLOADS: Readonly<Record<string, unknown>> = {
  'A1-U01-L01-EX01': { selected_option_id: 'a' },
  'A1-U01-L01-EX02': { selected_option_id: 'a' },
  'A1-U01-L01-EX03': { text: 'he is' },
  'A1-U01-L01-EX04': { text: 'of' },
  'A1-U01-L01-EX05': { ordered_tokens: ['Daniel.', 'is', 'name', 'my', 'Hello,'] },
  'A1-U01-L01-EX06': { ordered_tokens: ['too.', 'you,', 'meet', 'to', 'Nice'] },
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
): Promise<{ is_correct: boolean }> {
  const res = await asAuthenticated(db, userId, (tx) =>
    tx.query<{ payload: { is_correct: boolean } }>(
      'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as payload',
      [exerciseVersionId, JSON.stringify(responsePayload)],
    ),
  );
  return res.rows[0]!.payload;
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

describe('T-24 Acierto mínimo (>= 80 %) en servidor para completar lecciones', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. es idempotente al re-ejecutar la migración y conserva privilegios mínimos (anon=false, authenticated=true)', async () => {
    const t24Sql = readFileSync(
      path.join(MIGRATIONS_DIR, T24_MIGRATION_FILE),
      'utf8',
    );
    expect(t24Sql.toLowerCase()).not.toContain('service_role');
    expect(t24Sql.toLowerCase()).not.toContain('drop policy');

    // Re-ejecutar la migración completa debe ser 100 % idempotente
    await db.exec(t24Sql);

    const fnPrivs = await db.query<{
      anon_exec: boolean;
      auth_exec: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.complete_lesson(uuid)', 'EXECUTE') as anon_exec,
        has_function_privilege('authenticated', 'public.complete_lesson(uuid)', 'EXECUTE') as auth_exec
    `);
    expect(fnPrivs.rows).toEqual([{ anon_exec: false, auth_exec: true }]);

    // anon y authenticated sin uid -> 42501
    await expectPgError(
      () =>
        asAnon(db, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L01_VERSION_ID]),
        ),
      '42501',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L01_VERSION_ID]),
        ),
      '42501',
    );
  });

  it('2. rechaza 0/6 y 4/6 aciertos con INSUFFICIENT_CORRECT_EXERCISES manteniendo in_progress y L02 bloqueada', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // 0/6 aciertos (los 6 ejercicios enviados, todos incorrectos)
    const allWrong: ReadonlyArray<readonly [string, unknown]> = [
      [L01_EX01_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX01']],
      [L01_EX02_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX02']],
      [L01_EX03_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX03']],
      [L01_EX04_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX04']],
      [L01_EX05_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX05']],
      [L01_EX06_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX06']],
    ];
    for (const [exId, payload] of allWrong) {
      const res = await submitAttemptAsLearner(db, LEARNER_A_ID, exId, payload);
      expect(res.is_correct).toBe(false);
    }

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L01_VERSION_ID]),
        ),
      'P0001',
      'INSUFFICIENT_CORRECT_EXERCISES',
    );

    // Subir a 4/6 aciertos (66.7 % < 80 %) -> sigue rechazando
    for (const [exId, payload] of [
      [L01_EX01_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX01']],
      [L01_EX02_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX02']],
      [L01_EX03_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX03']],
      [L01_EX04_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX04']],
    ] as const) {
      const res = await submitAttemptAsLearner(db, LEARNER_A_ID, exId, payload);
      expect(res.is_correct).toBe(true);
    }

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L01_VERSION_ID]),
        ),
      'P0001',
      'INSUFFICIENT_CORRECT_EXERCISES',
    );

    // Verificar que L01 sigue en in_progress y L02 permanece bloqueada (LESSON_LOCKED)
    const progressRes = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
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
    expect(progressRes.rows).toEqual([
      {
        status: 'in_progress',
        submitted_exercises_count: 6,
        correct_exercises_count: 4,
        completed_at: null,
      },
    ]);

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L02_VERSION_ID]),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        submitAttemptAsLearner(db, LEARNER_A_ID, L02_EX01_ID, {
          selected_option_id: 'a',
        }),
      'P0001',
      'LESSON_LOCKED',
    );
  });

  it('3. rechaza repetir 5 veces el mismo ejercicio acertado (EX01) junto con EX02–EX06 fallados', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // Acertar EX01 5 veces seguidas
    for (let i = 0; i < 5; i += 1) {
      const res = await submitAttemptAsLearner(
        db,
        LEARNER_A_ID,
        L01_EX01_ID,
        L01_CORRECT_PAYLOADS['A1-U01-L01-EX01'],
      );
      expect(res.is_correct).toBe(true);
    }

    // Enviar EX02..EX06 todos incorrectos
    for (const [exId, payload] of [
      [L01_EX02_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX02']],
      [L01_EX03_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX03']],
      [L01_EX04_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX04']],
      [L01_EX05_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX05']],
      [L01_EX06_ID, L01_INCORRECT_PAYLOADS['A1-U01-L01-EX06']],
    ] as const) {
      const res = await submitAttemptAsLearner(db, LEARNER_A_ID, exId, payload);
      expect(res.is_correct).toBe(false);
    }

    // count(distinct exercise_version_id) filter (where is_correct) = 1 (< 5) -> INSUFFICIENT_CORRECT_EXERCISES
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L01_VERSION_ID]),
        ),
      'P0001',
      'INSUFFICIENT_CORRECT_EXERCISES',
    );
  });

  it('4. respeta precedencia: 5/6 enviados todos acertados falla por INCOMPLETE_REQUIRED_EXERCISES antes que precisión', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // 5 de 6 ejercicios enviados, los 5 acertados (83.3 % pero falta EX06)
    for (const [exId, payload] of [
      [L01_EX01_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX01']],
      [L01_EX02_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX02']],
      [L01_EX03_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX03']],
      [L01_EX04_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX04']],
      [L01_EX05_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX05']],
    ] as const) {
      const res = await submitAttemptAsLearner(db, LEARNER_A_ID, exId, payload);
      expect(res.is_correct).toBe(true);
    }

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L01_VERSION_ID]),
        ),
      'P0001',
      'INCOMPLETE_REQUIRED_EXERCISES',
    );
  });

  it('5. cuenta acierto seguido de fallo en el mismo ejercicio (5/6 distintos con >= 1 acierto), completa L01 y desbloquea L02', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // EX01 acertado primero y luego fallado en un segundo intento
    expect(
      (
        await submitAttemptAsLearner(
          db,
          LEARNER_A_ID,
          L01_EX01_ID,
          L01_CORRECT_PAYLOADS['A1-U01-L01-EX01'],
        )
      ).is_correct,
    ).toBe(true);
    expect(
      (
        await submitAttemptAsLearner(
          db,
          LEARNER_A_ID,
          L01_EX01_ID,
          L01_INCORRECT_PAYLOADS['A1-U01-L01-EX01'],
        )
      ).is_correct,
    ).toBe(false);

    // EX02..EX05 acertados, EX06 fallado -> 6 enviados, 5 distintos con al menos 1 acierto
    for (const [exId, payload] of [
      [L01_EX02_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX02']],
      [L01_EX03_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX03']],
      [L01_EX04_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX04']],
      [L01_EX05_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX05']],
    ] as const) {
      expect(
        (await submitAttemptAsLearner(db, LEARNER_A_ID, exId, payload))
          .is_correct,
      ).toBe(true);
    }
    expect(
      (
        await submitAttemptAsLearner(
          db,
          LEARNER_A_ID,
          L01_EX06_ID,
          L01_INCORRECT_PAYLOADS['A1-U01-L01-EX06'],
        )
      ).is_correct,
    ).toBe(false);

    const completed = await completeLessonAsLearner(
      db,
      LEARNER_A_ID,
      L01_VERSION_ID,
    );
    expect(completed.status).toBe('completed');
    expect(completed.submitted_exercises_count).toBe(6);
    expect(completed.correct_exercises_count).toBe(5);
    expect(completed.already_completed).toBe(false);

    // L02 queda desbloqueada: ya no lanza LESSON_LOCKED, sino INCOMPLETE_REQUIRED_EXERCISES
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [L02_VERSION_ID]),
        ),
      'P0001',
      'INCOMPLETE_REQUIRED_EXERCISES',
    );
  });

  it('6. preserva idempotencia para filas históricas ya completadas pre-T-24 con 3/6 aciertos', async () => {
    await createAuthUser(db, LEARNER_B_ID, 'Estudiante Histórico');

    // Simular fila histórica pre-T-24 ya completada con 3/6 aciertos (50 %)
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
          $1::uuid,
          'A1-U01-L01',
          $2::uuid,
          1,
          'completed',
          6,
          6,
          3,
          '2026-12-20T10:00:00Z',
          '2026-12-20T10:15:00Z',
          '2026-12-20T10:15:00Z',
          $2::uuid,
          1
        )
      `,
      [LEARNER_B_ID, L01_VERSION_ID],
    );

    const res = await completeLessonAsLearner(db, LEARNER_B_ID, L01_VERSION_ID);
    expect(res.status).toBe('completed');
    expect(res.already_completed).toBe(true);
    expect(res.correct_exercises_count).toBe(3);
    expect(res.submitted_exercises_count).toBe(6);
    expect(res.required_exercises_count).toBe(6);
    expect(new Date(res.completed_at).toISOString()).toBe(
      '2026-12-20T10:15:00.000Z',
    );
  });

  it('7. los intentos acertados en versión v1 retirada no cuentan para el umbral de v2', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // Estudiante acierta los 6 ejercicios en v1, pero NO llama a complete_lesson(v1)
    for (const [exId, payload] of [
      [L01_EX01_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX01']],
      [L01_EX02_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX02']],
      [L01_EX03_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX03']],
      [L01_EX04_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX04']],
      [L01_EX05_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX05']],
      [L01_EX06_ID, L01_CORRECT_PAYLOADS['A1-U01-L01-EX06']],
    ] as const) {
      expect(
        (await submitAttemptAsLearner(db, LEARNER_A_ID, exId, payload))
          .is_correct,
      ).toBe(true);
    }

    // Admin crea y publica v2 inmutable (retira v1)
    const draftRes = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ payload: unknown }>(
        "select public.create_lesson_draft_from_published('A1-U01-L01', null, null, 'Revisión v2') as payload",
      ),
    );
    const v2Id = CreateLessonDraftResponseSchema.parse(
      draftRes.rows[0]?.payload,
    ).draft_version_id;

    await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query(
        "select public.publish_lesson_version($1::uuid, 'Publicar v2')",
        [v2Id],
      ),
    );

    const v2ExercisesRes = await db.query<{
      id: string;
      exercise_id: string;
    }>(
      `
        select id, exercise_id
        from public.exercise_versions
        where lesson_version_id = $1::uuid
          and status = 'published'
        order by exercise_id asc
      `,
      [v2Id],
    );
    expect(v2ExercisesRes.rows).toHaveLength(6);

    // Enviar los 6 ejercicios en v2 TODOS incorrectos: los 6 aciertos previos en v1 NO deben contar para v2
    for (const ex of v2ExercisesRes.rows) {
      const res = await submitAttemptAsLearner(
        db,
        LEARNER_A_ID,
        ex.id,
        L01_INCORRECT_PAYLOADS[ex.exercise_id],
      );
      expect(res.is_correct).toBe(false);
    }

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.complete_lesson($1::uuid)', [v2Id]),
        ),
      'P0001',
      'INSUFFICIENT_CORRECT_EXERCISES',
    );

    // Acertar 5 de 6 ejercicios en v2 -> ahora sí completa v2
    for (const ex of v2ExercisesRes.rows.slice(0, 5)) {
      const res = await submitAttemptAsLearner(
        db,
        LEARNER_A_ID,
        ex.id,
        L01_CORRECT_PAYLOADS[ex.exercise_id],
      );
      expect(res.is_correct).toBe(true);
    }

    const completedV2 = await completeLessonAsLearner(db, LEARNER_A_ID, v2Id);
    expect(completedV2.status).toBe('completed');
    expect(completedV2.lesson_version_id).toBe(v2Id);
    expect(completedV2.content_version).toBe(2);
    expect(completedV2.correct_exercises_count).toBe(5);
    expect(completedV2.already_completed).toBe(false);
  });
});
