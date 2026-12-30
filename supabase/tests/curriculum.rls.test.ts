import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  FORBIDDEN_PUBLIC_CURRICULUM_KEYS,
  PublicExercisePromptSchema,
  PublicLessonVersionSchema,
  PublicUnitSchema,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
} from '../../src/domain/curriculumSchema.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const LEARNER_USER_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

const CURRICULUM_TABLES = [
  'programs',
  'levels',
  'units',
  'lessons',
  'lesson_versions',
  'exercises',
  'exercise_versions',
  'exercise_answer_keys',
] as const;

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

  -- Replica de pg_default_acl de Supabase real: toda tabla y secuencia nueva en public
  -- recibe GRANT ALL automatico a anon y authenticated si la migracion no lo revoca.
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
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
  userId: string,
  callback: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [
      userId,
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

function extractPgErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }
  if ('code' in error && typeof error.code === 'string') {
    return error.code;
  }
  return undefined;
}

async function expectPgErrorCode(
  operation: () => Promise<unknown>,
  expectedCode: string,
): Promise<void> {
  try {
    await operation();
  } catch (error: unknown) {
    expect(extractPgErrorCode(error)).toBe(expectedCode);
    return;
  }
  expect.fail(
    `Expected PostgreSQL error code ${expectedCode}, but query succeeded`,
  );
}

describe('T-04 Esquema de currículo, versiones inmutables, RLS y semilla A1-U01-L01', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS en las 8 tablas nuevas, revoca EXECUTE en los 3 triggers privados y crea todos los índices de FK y unicidad', async () => {
    const rlsResult = await db.query<{
      relname: string;
      relrowsecurity: boolean;
    }>(`
      select c.relname, c.relrowsecurity
      from pg_class as c
      join pg_namespace as n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relname = any($1::text[])
      order by c.relname
    `, [Array.from(CURRICULUM_TABLES)]);

    expect(rlsResult.rows).toEqual(
      [...CURRICULUM_TABLES]
        .sort((a, b) => a.localeCompare(b))
        .map((relname) => ({ relname, relrowsecurity: true })),
    );

    const triggerPrivs = await db.query<{
      anon_lv: boolean;
      auth_lv: boolean;
      anon_ev: boolean;
      auth_ev: boolean;
      anon_ak: boolean;
      auth_ak: boolean;
    }>(`
      select
        has_function_privilege('anon', 'private.enforce_lesson_version_immutability()', 'EXECUTE') as anon_lv,
        has_function_privilege('authenticated', 'private.enforce_lesson_version_immutability()', 'EXECUTE') as auth_lv,
        has_function_privilege('anon', 'private.enforce_exercise_version_immutability()', 'EXECUTE') as anon_ev,
        has_function_privilege('authenticated', 'private.enforce_exercise_version_immutability()', 'EXECUTE') as auth_ev,
        has_function_privilege('anon', 'private.enforce_answer_key_immutability()', 'EXECUTE') as anon_ak,
        has_function_privilege('authenticated', 'private.enforce_answer_key_immutability()', 'EXECUTE') as auth_ak
    `);

    expect(triggerPrivs.rows).toEqual([
      {
        anon_lv: false,
        auth_lv: false,
        anon_ev: false,
        auth_ev: false,
        anon_ak: false,
        auth_ak: false,
      },
    ]);

    const indexesResult = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename = any($1::text[])
    `, [Array.from(CURRICULUM_TABLES)]);

    const indexNames = indexesResult.rows.map((row) => row.indexname);
    for (const expectedIndex of [
      'idx_levels_program_id',
      'idx_units_level_id',
      'idx_lessons_unit_id',
      'idx_lessons_current_published_version_id',
      'idx_lesson_versions_lesson_id',
      'idx_lesson_versions_published_by',
      'idx_lesson_versions_one_published',
      'idx_exercises_lesson_id',
      'idx_exercise_versions_exercise_id',
      'idx_exercise_versions_lesson_version_id',
      'idx_exercise_versions_one_published',
    ]) {
      expect(indexNames).toContain(expectedIndex);
    }
  });

  it('2. la semilla de A1-U01 y A1-U01-L01 pasa los esquemas Zod reales, enlaza current_published_version_id y es idempotente', async () => {
    // Unidad A1-U01
    const unitRes = await db.query<{
      id: string;
      level_id: string;
      sort_order: number;
      title_en: string;
      title_es: string;
      summary_es: string;
      learning_outcomes: unknown;
      vocabulary_bank: unknown;
      status: string;
    }>(`
      select id, level_id, sort_order, title_en, title_es, summary_es, learning_outcomes, vocabulary_bank, status
      from public.units
      where id = 'A1-U01'
    `);
    expect(unitRes.rows).toHaveLength(1);
    const parsedUnit = PublicUnitSchema.parse(unitRes.rows[0]);
    expect(parsedUnit.learning_outcomes).toHaveLength(4);
    expect(parsedUnit.vocabulary_bank).toHaveLength(15);
    expect(findForbiddenPublicCurriculumKeys(parsedUnit)).toEqual([]);

    // Lección A1-U01-L01 + puntero current_published_version_id
    const lessonRes = await db.query<{
      id: string;
      status: string;
      current_published_version_id: string | null;
    }>(`
      select id, status, current_published_version_id
      from public.lessons
      where id = 'A1-U01-L01'
    `);
    expect(lessonRes.rows).toHaveLength(1);
    const lessonRow = lessonRes.rows[0]!;
    expect(lessonRow.status).toBe('published');
    expect(lessonRow.current_published_version_id).not.toBeNull();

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
      select id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
      from public.lesson_versions
      where lesson_id = 'A1-U01-L01'
        and version_number = 1
    `);
    expect(lvRes.rows).toHaveLength(1);
    const parsedLv = PublicLessonVersionSchema.parse(lvRes.rows[0]);
    expect(parsedLv.id).toBe(lessonRow.current_published_version_id);
    expect(parsedLv.content_json.sections).toHaveLength(9);
    expect(findForbiddenPublicCurriculumKeys(parsedLv)).toEqual([]);

    // 6 ejercicios publicados y sus prompt_payload
    const evRes = await db.query<{
      id: string;
      exercise_id: string;
      exercise_type: string;
      prompt_payload: unknown;
    }>(`
      select id, exercise_id, exercise_type, prompt_payload
      from public.exercise_versions
      where lesson_version_id = $1
      order by exercise_id
    `, [parsedLv.id]);
    expect(evRes.rows).toHaveLength(6);

    const typesCount: Record<
      | 'multiple_choice'
      | 'fill_in_the_blank'
      | 'word_ordering'
      | 'matching'
      | 'sentence_transformation'
      | 'short_answer'
      | 'reading_comprehension'
      | 'true_false',
      number
    > = {
      multiple_choice: 0,
      fill_in_the_blank: 0,
      word_ordering: 0,
      matching: 0,
      sentence_transformation: 0,
      short_answer: 0,
      reading_comprehension: 0,
      true_false: 0,
    };
    for (const row of evRes.rows) {
      const parsedPrompt = PublicExercisePromptSchema.parse(row.prompt_payload);
      expect(parsedPrompt.type).toBe(row.exercise_type);
      expect(parsedPrompt.exercise_id).toBe(row.exercise_id);
      expect(findForbiddenPublicCurriculumKeys(parsedPrompt)).toEqual([]);
      typesCount[parsedPrompt.type] += 1;
    }
    expect(typesCount).toEqual({
      multiple_choice: 2,
      fill_in_the_blank: 2,
      word_ordering: 2,
      matching: 0,
      sentence_transformation: 0,
      short_answer: 0,
      reading_comprehension: 0,
      true_false: 0,
    });

    // 270 claves aisladas en public.exercise_answer_keys (A1/A2/B1-U01..U03)
    const akRes = await db.query<{
      exercise_version_id: string;
      exercise_type: string;
      answer_spec: unknown;
    }>(`
      select ak.exercise_version_id, ev.exercise_type, ak.answer_spec
      from public.exercise_answer_keys as ak
      join public.exercise_versions as ev on ev.id = ak.exercise_version_id
      order by ev.exercise_id
    `);
    expect(akRes.rows).toHaveLength(270);
    for (const row of akRes.rows) {
      const parsedKey = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsedKey.exercise_type).toBe(row.exercise_type);
    }

    // Re-ejecutar las sentencias de semilla es idempotente y no dispara triggers de inmutabilidad
    const seedMigration = readFileSync(
      path.join(
        MIGRATIONS_DIR,
        '20261215000100_curriculum_versioning_and_seed_a1_u01_l01.sql',
      ),
      'utf8',
    );
    const seedMarker = '-- 6. Semilla idempotente';
    const seedStart = seedMigration.indexOf(seedMarker);
    expect(seedStart).toBeGreaterThan(-1);
    await db.exec(seedMigration.slice(seedStart));

    const countAfterReseed = await db.query<{ count: string }>(
      'select count(*)::text as count from public.exercise_answer_keys',
    );
    expect(countAfterReseed.rows[0]?.count).toBe('270');
  });

  it('3. estudiante (learner) lee solo contenido publicado sin claves ni borradores, no ve EX07 de v2 draft ni versiones publicadas de lección draft, y recibe 42501 en escrituras y answer_keys', async () => {
    await createAuthUser(db, LEARNER_USER_ID, 'Estudiante Piloto');

    // Escenario adicional creado como dueño de BD para probar fugas de borradores:
    // (a) v2 draft de A1-U01-L01 con un ejercicio nuevo A1-U01-L01-EX07 solo en v2 draft
    const v2DraftId = '10000000-0000-4000-8000-000000000102';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L01', 2, 'draft', 'Greetings v2 Draft', 'Borrador v2', 'Resumen borrador', 15, '{"sections": []}'::jsonb
        )
      `,
      [v2DraftId],
    );

    await db.query(`
      insert into public.exercises (id, lesson_id, sort_order)
      values ('A1-U01-L01-EX07', 'A1-U01-L01', 7)
    `);

    await db.query(
      `
        insert into public.exercise_versions (
          exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          'A1-U01-L01-EX07', $1, 1, 'draft', 'multiple_choice', '{"prompt": "Solo borrador"}'::jsonb, 1
        )
      `,
      [v2DraftId],
    );

    // (b) Lección padre en draft (A1-U01-L99) con una lesson_version marcada published y un ejercicio published
    await db.query(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L99', 'A1-U01', 99, 'draft')
    `);

    const hiddenPublishedLvId = '10000000-0000-4000-8000-000000009901';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json, published_at
        )
        values (
          $1, 'A1-U01-L99', 1, 'published', 'Hidden Draft Parent', 'Oculta', 'No debe verse', 15, '{"sections": []}'::jsonb, now()
        )
      `,
      [hiddenPublishedLvId],
    );

    await db.query(`
      insert into public.exercises (id, lesson_id, sort_order)
      values ('A1-U01-L99-EX01', 'A1-U01-L99', 1)
    `);

    await db.query(
      `
        insert into public.exercise_versions (
          exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          'A1-U01-L99-EX01', $1, 1, 'published', 'multiple_choice', '{"prompt": "No debe verse"}'::jsonb, 1
        )
      `,
      [hiddenPublishedLvId],
    );

    // Lecturas como estudiante autenticado
    const learnerView = await asAuthenticated(db, LEARNER_USER_ID, async (tx) => {
      const units = await tx.query<{ id: string }>(
        'select id from public.units order by id',
      );
      const lessons = await tx.query<{ id: string }>(
        'select id from public.lessons order by id',
      );
      const lessonVersions = await tx.query<{
        lesson_id: string;
        version_number: number;
        status: string;
        content_json: unknown;
      }>(
        'select lesson_id, version_number, status, content_json from public.lesson_versions order by lesson_id, version_number',
      );
      const exercises = await tx.query<{ id: string }>(
        'select id from public.exercises order by id',
      );
      const exerciseVersions = await tx.query<{
        exercise_id: string;
        status: string;
        prompt_payload: unknown;
      }>(
        'select exercise_id, status, prompt_payload from public.exercise_versions order by exercise_id',
      );

      return {
        unitIds: units.rows.map((r) => r.id),
        lessonIds: lessons.rows.map((r) => r.id),
        lessonVersions: lessonVersions.rows,
        exerciseIds: exercises.rows.map((r) => r.id),
        exerciseVersions: exerciseVersions.rows,
      };
    });

    expect(learnerView.unitIds).toEqual([
      'A1-U01',
      'A1-U02',
      'A1-U03',
      'A2-U01',
      'A2-U02',
      'A2-U03',
      'B1-U01',
      'B1-U02',
      'B1-U03',
    ]);
    expect(learnerView.lessonIds).toEqual([
      'A1-U01-L01',
      'A1-U01-L02',
      'A1-U01-L03',
      'A1-U01-L04',
      'A1-U01-L05',
      'A1-U02-L01',
      'A1-U02-L02',
      'A1-U02-L03',
      'A1-U02-L04',
      'A1-U02-L05',
      'A1-U03-L01',
      'A1-U03-L02',
      'A1-U03-L03',
      'A1-U03-L04',
      'A1-U03-L05',
      'A2-U01-L01',
      'A2-U01-L02',
      'A2-U01-L03',
      'A2-U01-L04',
      'A2-U01-L05',
      'A2-U02-L01',
      'A2-U02-L02',
      'A2-U02-L03',
      'A2-U02-L04',
      'A2-U02-L05',
      'A2-U03-L01',
      'A2-U03-L02',
      'A2-U03-L03',
      'A2-U03-L04',
      'A2-U03-L05',
      'B1-U01-L01',
      'B1-U01-L02',
      'B1-U01-L03',
      'B1-U01-L04',
      'B1-U01-L05',
      'B1-U02-L01',
      'B1-U02-L02',
      'B1-U02-L03',
      'B1-U02-L04',
      'B1-U02-L05',
      'B1-U03-L01',
      'B1-U03-L02',
      'B1-U03-L03',
      'B1-U03-L04',
      'B1-U03-L05',
    ]);
    expect(
      learnerView.lessonVersions.map((lv) => ({
        lesson_id: lv.lesson_id,
        version_number: lv.version_number,
        status: lv.status,
      })),
    ).toEqual([
      { lesson_id: 'A1-U01-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L05', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L01', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L02', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L03', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L04', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L05', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L01', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L02', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L03', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L04', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L05', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L01', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L02', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L03', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L04', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L05', version_number: 1, status: 'published' },
    ]);
    for (const lv of learnerView.lessonVersions) {
      expect(findForbiddenPublicCurriculumKeys(lv.content_json)).toEqual([]);
    }

    expect(learnerView.exerciseIds).toHaveLength(270);
    expect(learnerView.exerciseIds).not.toContain('A1-U01-L01-EX07');
    expect(learnerView.exerciseIds).not.toContain('A1-U01-L99-EX01');
    expect(learnerView.exerciseVersions).toHaveLength(270);
    for (const ev of learnerView.exerciseVersions) {
      expect(ev.status).toBe('published');
      expect(findForbiddenPublicCurriculumKeys(ev.prompt_payload)).toEqual([]);
    }

    // 0 privilegios sobre public.exercise_answer_keys para anon y authenticated
    const akPrivs = await db.query<{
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
        has_table_privilege('anon', 'public.exercise_answer_keys', 'SELECT') as anon_sel,
        has_table_privilege('anon', 'public.exercise_answer_keys', 'INSERT') as anon_ins,
        has_table_privilege('anon', 'public.exercise_answer_keys', 'UPDATE') as anon_upd,
        has_table_privilege('anon', 'public.exercise_answer_keys', 'DELETE') as anon_del,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'SELECT') as auth_sel,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'INSERT') as auth_ins,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'UPDATE') as auth_upd,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'DELETE') as auth_del
    `);
    expect(akPrivs.rows).toEqual([
      {
        anon_sel: false,
        anon_ins: false,
        anon_upd: false,
        anon_del: false,
        auth_sel: false,
        auth_ins: false,
        auth_upd: false,
        auth_del: false,
      },
    ]);

    // Lectura de exercise_answer_keys por learner -> 42501
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query('select * from public.exercise_answer_keys'),
        ),
      '42501',
    );

    // Escrituras de learner bloqueadas con 42501 en las 8 tablas
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(
            `insert into public.programs (id, title_en, title_es, description_es) values ('p2', 'x', 'x', 'x')`,
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(`update public.levels set title_es = 'Hack' where id = 'A1'`),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(`delete from public.units where id = 'A1-U01'`),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(
            `update public.lessons set status = 'draft' where id = 'A1-U01-L01'`,
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(
            `update public.lesson_versions set title_es = 'Hack' where lesson_id = 'A1-U01-L01'`,
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(
            `insert into public.exercises (id, lesson_id, sort_order) values ('A1-U01-L01-EX99', 'A1-U01-L01', 99)`,
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(
            `update public.exercise_versions set points = 99 where exercise_id = 'A1-U01-L01-EX01'`,
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_USER_ID, (tx) =>
          tx.query(`delete from public.exercise_answer_keys`),
        ),
      '42501',
    );
  });

  it('4. rol anon recibe 42501 en las 8 tablas nuevas', async () => {
    for (const table of CURRICULUM_TABLES) {
      await expectPgErrorCode(
        () => asAnon(db, (tx) => tx.query(`select * from public.${table}`)),
        '42501',
      );
    }
  });

  it('5. rol admin (vía authenticated) lee borradores y publicados del catálogo, pero recibe 42501 en exercise_answer_keys y en escrituras directas sin RPC', async () => {
    await createAuthUser(db, ADMIN_USER_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // Añadir borrador v2 + ejercicio draft + lección draft
    const v2DraftId = '10000000-0000-4000-8000-000000000102';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L01', 2, 'draft', 'Greetings v2', 'Saludos v2', 'Resumen', 15, '{"sections": []}'::jsonb
        )
      `,
      [v2DraftId],
    );
    await db.query(`
      insert into public.exercises (id, lesson_id, sort_order)
      values ('A1-U01-L01-EX07', 'A1-U01-L01', 7)
    `);
    await db.query(
      `
        insert into public.exercise_versions (
          exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          'A1-U01-L01-EX07', $1, 1, 'draft', 'word_ordering', '{"tokens": ["a", "b"]}'::jsonb, 1
        )
      `,
      [v2DraftId],
    );
    await db.query(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L99', 'A1-U01', 99, 'draft')
    `);

    const adminView = await asAuthenticated(db, ADMIN_USER_ID, async (tx) => {
      const lessons = await tx.query<{ id: string; status: string }>(
        'select id, status from public.lessons order by id',
      );
      const lessonVersions = await tx.query<{
        lesson_id: string;
        version_number: number;
        status: string;
      }>(
        'select lesson_id, version_number, status from public.lesson_versions order by lesson_id, version_number',
      );
      const exercises = await tx.query<{ id: string }>(
        'select id from public.exercises order by id',
      );
      const exerciseVersions = await tx.query<{
        exercise_id: string;
        status: string;
      }>(
        'select exercise_id, status from public.exercise_versions order by exercise_id',
      );
      return {
        lessons: lessons.rows,
        lessonVersions: lessonVersions.rows,
        exerciseIds: exercises.rows.map((r) => r.id),
        exerciseVersions: exerciseVersions.rows,
      };
    });

    expect(adminView.lessons).toEqual([
      { id: 'A1-U01-L01', status: 'published' },
      { id: 'A1-U01-L02', status: 'published' },
      { id: 'A1-U01-L03', status: 'published' },
      { id: 'A1-U01-L04', status: 'published' },
      { id: 'A1-U01-L05', status: 'published' },
      { id: 'A1-U01-L99', status: 'draft' },
      { id: 'A1-U02-L01', status: 'published' },
      { id: 'A1-U02-L02', status: 'published' },
      { id: 'A1-U02-L03', status: 'published' },
      { id: 'A1-U02-L04', status: 'published' },
      { id: 'A1-U02-L05', status: 'published' },
      { id: 'A1-U03-L01', status: 'published' },
      { id: 'A1-U03-L02', status: 'published' },
      { id: 'A1-U03-L03', status: 'published' },
      { id: 'A1-U03-L04', status: 'published' },
      { id: 'A1-U03-L05', status: 'published' },
      { id: 'A2-U01-L01', status: 'published' },
      { id: 'A2-U01-L02', status: 'published' },
      { id: 'A2-U01-L03', status: 'published' },
      { id: 'A2-U01-L04', status: 'published' },
      { id: 'A2-U01-L05', status: 'published' },
      { id: 'A2-U02-L01', status: 'published' },
      { id: 'A2-U02-L02', status: 'published' },
      { id: 'A2-U02-L03', status: 'published' },
      { id: 'A2-U02-L04', status: 'published' },
      { id: 'A2-U02-L05', status: 'published' },
      { id: 'A2-U03-L01', status: 'published' },
      { id: 'A2-U03-L02', status: 'published' },
      { id: 'A2-U03-L03', status: 'published' },
      { id: 'A2-U03-L04', status: 'published' },
      { id: 'A2-U03-L05', status: 'published' },
      { id: 'B1-U01-L01', status: 'published' },
      { id: 'B1-U01-L02', status: 'published' },
      { id: 'B1-U01-L03', status: 'published' },
      { id: 'B1-U01-L04', status: 'published' },
      { id: 'B1-U01-L05', status: 'published' },
      { id: 'B1-U02-L01', status: 'published' },
      { id: 'B1-U02-L02', status: 'published' },
      { id: 'B1-U02-L03', status: 'published' },
      { id: 'B1-U02-L04', status: 'published' },
      { id: 'B1-U02-L05', status: 'published' },
      { id: 'B1-U03-L01', status: 'published' },
      { id: 'B1-U03-L02', status: 'published' },
      { id: 'B1-U03-L03', status: 'published' },
      { id: 'B1-U03-L04', status: 'published' },
      { id: 'B1-U03-L05', status: 'published' },
    ]);
    expect(adminView.lessonVersions).toEqual([
      { lesson_id: 'A1-U01-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L01', version_number: 2, status: 'draft' },
      { lesson_id: 'A1-U01-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U01-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U02-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A1-U03-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U01-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U02-L05', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L01', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L02', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L03', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L04', version_number: 1, status: 'published' },
      { lesson_id: 'A2-U03-L05', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L01', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L02', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L03', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L04', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U01-L05', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L01', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L02', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L03', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L04', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U02-L05', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L01', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L02', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L03', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L04', version_number: 1, status: 'published' },
      { lesson_id: 'B1-U03-L05', version_number: 1, status: 'published' },
    ]);
    expect(adminView.exerciseIds).toContain('A1-U01-L01-EX07');
    expect(adminView.exerciseVersions).toHaveLength(271);

    // Admin vía cliente NO puede leer exercise_answer_keys (42501)
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query('select * from public.exercise_answer_keys'),
        ),
      '42501',
    );

    // Admin vía cliente NO puede escribir directamente sin RPC (42501)
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query(
            `update public.lessons set status = 'published' where id = 'A1-U01-L99'`,
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query(
            `update public.lesson_versions set status = 'retired' where lesson_id = 'A1-U01-L01' and version_number = 1`,
          ),
        ),
      '42501',
    );
  });

  it('6. inmutabilidad de versiones publicadas/retiradas, transición published -> retired e integridad de FK compuesta', async () => {
    const lvV1Res = await db.query<{ id: string }>(
      `select id from public.lesson_versions where lesson_id = 'A1-U01-L01' and version_number = 1`,
    );
    const lvV1Id = lvV1Res.rows[0]!.id;

    const evV1Res = await db.query<{ id: string }>(
      `select id from public.exercise_versions where exercise_id = 'A1-U01-L01-EX01' and version_number = 1`,
    );
    const evV1Id = evV1Res.rows[0]!.id;

    // (a) Bloquea UPDATE de contenido o id y DELETE sobre lesson_versions published
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.lesson_versions set title_es = 'Editado' where id = $1`,
          [lvV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.lesson_versions set id = '99999999-9999-4999-8999-999999999999', status = 'retired' where id = $1`,
          [lvV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.lesson_versions set status = 'retired', title_es = 'Alterado al retirar' where id = $1`,
          [lvV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(`delete from public.lesson_versions where id = $1`, [lvV1Id]),
      'P0001',
    );

    // (b) Bloquea UPDATE de contenido o id y DELETE sobre exercise_versions published
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.exercise_versions set points = 5 where id = $1`,
          [evV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.exercise_versions set id = '88888888-8888-4888-8888-888888888888', status = 'retired' where id = $1`,
          [evV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(`delete from public.exercise_versions where id = $1`, [
          evV1Id,
        ]),
      'P0001',
    );

    // (c) Bloquea UPDATE y DELETE sobre exercise_answer_keys de un ejercicio published
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.exercise_answer_keys set answer_spec = '{}'::jsonb where exercise_version_id = $1`,
          [evV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `delete from public.exercise_answer_keys where exercise_version_id = $1`,
          [evV1Id],
        ),
      'P0001',
    );

    // (d) Índices únicos parciales impiden dos versiones published simultáneas
    await expectPgErrorCode(
      () =>
        db.query(`
          insert into public.lesson_versions (
            lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
          )
          values (
            'A1-U01-L01', 99, 'published', 'Dup', 'Dup', 'Dup', 10, '{}'::jsonb
          )
        `),
      '23505',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `
            insert into public.exercise_versions (
              exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
            )
            values (
              'A1-U01-L01-EX01', $1, 99, 'published', 'multiple_choice', '{"prompt": "Dup"}'::jsonb, 1
            )
          `,
          [lvV1Id],
        ),
      '23505',
    );

    // (e) Permite crear v2 draft, editarlo, retirar v1 (published -> retired) y promover v2
    const lvV2Id = '10000000-0000-4000-8000-000000000102';
    const evV2Id = '20000000-0000-4000-8000-000000000191';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L01', 2, 'draft', 'Greetings v2', 'Saludos v2', 'Resumen v2', 15, '{"sections": []}'::jsonb
        )
      `,
      [lvV2Id],
    );
    await db.query(
      `update public.lesson_versions set title_es = 'Saludos v2 editado' where id = $1`,
      [lvV2Id],
    );

    await db.query(
      `
        insert into public.exercise_versions (
          id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          $1, 'A1-U01-L01-EX01', $2, 2, 'draft', 'multiple_choice', '{"prompt": "v2 draft"}'::jsonb, 1
        )
      `,
      [evV2Id, lvV2Id],
    );
    await db.query(
      `
        insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
        values ($1, '{"correct_option_id": "a"}'::jsonb)
      `,
      [evV2Id],
    );
    // En draft sí se puede editar answer_spec
    await db.query(
      `update public.exercise_answer_keys set answer_spec = '{"correct_option_id": "b"}'::jsonb where exercise_version_id = $1`,
      [evV2Id],
    );

    // Retirar v1 (sin alterar id ni contenido)
    const retiredLvRes = await db.query<{ status: string; retired_at: Date | null }>(
      `update public.lesson_versions set status = 'retired' where id = $1 returning status, retired_at`,
      [lvV1Id],
    );
    expect(retiredLvRes.rows[0]?.status).toBe('retired');
    expect(retiredLvRes.rows[0]?.retired_at).toBeInstanceOf(Date);

    await db.query(
      `update public.exercise_versions set status = 'retired' where id = $1`,
      [evV1Id],
    );

    // Una vez retired, cualquier UPDATE o DELETE está bloqueado
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.lesson_versions set status = 'published' where id = $1`,
          [lvV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(`delete from public.lesson_versions where id = $1`, [lvV1Id]),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.exercise_versions set status = 'published' where id = $1`,
          [evV1Id],
        ),
      'P0001',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `update public.exercise_answer_keys set answer_spec = '{}'::jsonb where exercise_version_id = $1`,
          [evV1Id],
        ),
      'P0001',
    );

    // (f) FK compuesta rechaza apuntar lessons.current_published_version_id a una versión de otra lección
    await db.query(`
      insert into public.lessons (id, unit_id, sort_order, status)
      values ('A1-U01-L99', 'A1-U01', 99, 'draft')
    `);
    const otherLessonLvId = '10000000-0000-4000-8000-000000009901';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L99', 1, 'draft', 'L99', 'L99', 'Resumen', 15, '{}'::jsonb
        )
      `,
      [otherLessonLvId],
    );

    await expectPgErrorCode(
      () =>
        db.query(
          `update public.lessons set current_published_version_id = $1 where id = 'A1-U01-L01'`,
          [otherLessonLvId],
        ),
      '23503',
    );
  });

  it('7. restricción CHECK recursiva rechaza las 10 claves prohibidas en primer nivel y anidadas en content_json y prompt_payload (23514)', async () => {
    const draftLvId = '10000000-0000-4000-8000-000000000901';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L01', 50, 'draft', 'Clean Draft', 'Borrador limpio', 'Resumen', 15, '{"sections": []}'::jsonb
        )
      `,
      [draftLvId],
    );

    let versionCounter = 100;
    for (const forbiddenKey of FORBIDDEN_PUBLIC_CURRICULUM_KEYS) {
      versionCounter += 1;

      // Primer nivel en lesson_versions.content_json
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.lesson_versions (
                lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
              )
              values (
                'A1-U01-L01', $1, 'draft', 'Leak Root', 'Fuga', 'Fuga', 15, $2::jsonb
              )
            `,
            [versionCounter, JSON.stringify({ [forbiddenKey]: 'secret' })],
          ),
        '23514',
      );

      // Anidado dentro de sections[].exercises[] en lesson_versions.content_json
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.lesson_versions (
                lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
              )
              values (
                'A1-U01-L01', $1, 'draft', 'Leak Nested', 'Fuga', 'Fuga', 15, $2::jsonb
              )
            `,
            [
              versionCounter + 100,
              JSON.stringify({
                sections: [
                  {
                    type: 'practice',
                    exercises: [
                      {
                        exercise_id: 'A1-U01-L01-EX01',
                        [forbiddenKey]: 'secret',
                      },
                    ],
                  },
                ],
              }),
            ],
          ),
        '23514',
      );

      // Primer nivel en exercise_versions.prompt_payload
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.exercise_versions (
                exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
              )
              values (
                'A1-U01-L01-EX01', $1, $2, 'draft', 'multiple_choice', $3::jsonb, 1
              )
            `,
            [draftLvId, versionCounter, JSON.stringify({ [forbiddenKey]: 'secret' })],
          ),
        '23514',
      );

      // Anidado en exercise_versions.prompt_payload
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.exercise_versions (
                exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
              )
              values (
                'A1-U01-L01-EX01', $1, $2, 'draft', 'multiple_choice', $3::jsonb, 1
              )
            `,
            [
              draftLvId,
              versionCounter + 100,
              JSON.stringify({
                options: [{ id: 'a', text: 'Hi', [forbiddenKey]: 'secret' }],
              }),
            ],
          ),
        '23514',
      );
    }
  });
});
