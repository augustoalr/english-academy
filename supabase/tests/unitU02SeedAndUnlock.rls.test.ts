import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PublicExercisePromptSchema,
  PublicLessonVersionSchema,
  PublicUnitSchema,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
} from '../../src/domain/curriculumSchema.ts';
import { SubmitAttemptResponseSchema } from '../../src/domain/exerciseAttempt.ts';
import {
  PublicAssessmentItemSchema,
  SubmitUnitAssessmentResponseSchema,
  UnitAssessmentBlueprintSchema,
  UnitAssessmentGuidedProductiveTaskSchema,
  UnitAssessmentReadingStimulusSchema,
} from '../../src/domain/unitAssessment.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');
const T36_MIGRATION_FILES = [
  '20261230000100_seed_a1_u02_full.sql',
  '20261230000200_seed_a2_u02_full.sql',
  '20261230000300_seed_b1_u02_full.sql',
  '20261230000400_unit_prerequisites_and_unlock.sql',
] as const;

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_ID = '33333333-3333-4333-8333-333333333333';

const A1_U01_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000000101';
const A1_U02_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000120101';
const A1_U03_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000130101';
const A2_U02_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000220101';
const B1_U02_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000320101';

const A1_U02_L01_VERSION_ID = '10000000-0000-4000-8000-000000120101';
const A2_U01_L01_VERSION_ID = '10000000-0000-4000-8000-000000020101';

const A1_U01_LESSON_VERSIONS = [
  { lessonId: 'A1-U01-L01', versionId: '10000000-0000-4000-8000-000000000101' },
  { lessonId: 'A1-U01-L02', versionId: '10000000-0000-4000-8000-000000000201' },
  { lessonId: 'A1-U01-L03', versionId: '10000000-0000-4000-8000-000000000301' },
  { lessonId: 'A1-U01-L04', versionId: '10000000-0000-4000-8000-000000000401' },
  { lessonId: 'A1-U01-L05', versionId: '10000000-0000-4000-8000-000000000501' },
] as const;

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

const A1_U02_ASSESS_PERFECT_RESPONSES: Record<string, unknown> = {
  'A1-U02-ASSESS-Q01': { selected_option_id: 'b' },
  'A1-U02-ASSESS-Q02': { selected_option_id: 'c' },
  'A1-U02-ASSESS-Q03': { selected_option_id: 'b' },
  'A1-U02-ASSESS-Q04': { text: 'Japanese' },
  'A1-U02-ASSESS-Q05': { text: 'fifty' },
  'A1-U02-ASSESS-Q06': { text: 'Their' },
  'A1-U02-ASSESS-Q07': { ordered_tokens: ['How', 'old', 'are', 'you?'] },
  'A1-U02-ASSESS-Q08': {
    ordered_tokens: ['What', 'is', 'your', 'email', 'address?'],
  },
  'A1-U02-ASSESS-Q09': { selected_option_id: 'b' },
  'A1-U02-ASSESS-Q10': { selected_option_id: 'false' },
};

const A1_U03_ASSESS_PERFECT_RESPONSES: Record<string, unknown> = {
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

  -- Réplica fiel de pg_default_acl de Supabase real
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
  entries: readonly { readonly lessonId: string; readonly versionId: string }[],
): Promise<void> {
  for (const entry of entries) {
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
        on conflict (user_id, lesson_id) do update
        set
          status = 'completed',
          required_exercises_count = 6,
          submitted_exercises_count = 6,
          correct_exercises_count = 6,
          completed_at = coalesce(public.lesson_progress.completed_at, now()),
          completed_lesson_version_id = excluded.completed_lesson_version_id,
          completed_content_version = 1
      `,
      [userId, entry.lessonId, entry.versionId],
    );
  }
}

async function asAnon<T>(
  db: PGlite,
  callback: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec('set local role anon');
    await tx.query("select set_config('request.jwt.claim.sub', '', true)");
    return callback(tx);
  });
}

async function asAuthenticated<T>(
  db: PGlite,
  userId: string,
  callback: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [
      userId,
    ]);
    return callback(tx);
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
  const pgError = caught as { code?: string; hint?: string };
  expect(pgError.code).toBe(expectedCode);
  if (expectedHint !== undefined) {
    expect(pgError.hint).toBe(expectedHint);
  }
}

describe('T-36 — Semilla BD A1/A2/B1-U02, public.unit_prerequisites y desbloqueo de unidades (RLS + RPC)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. valida con Zod las 3 unidades U02 (15 lecciones, 90 ejercicios, 90 claves, 27 review_items, 3 evaluaciones), idempotencia 100 % y conteos globales exactos', async () => {
    const unitsRes = await db.query<{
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
      where id in ('A1-U02', 'A2-U02', 'B1-U02')
      order by id
    `);
    expect(unitsRes.rows).toHaveLength(3);
    for (const unitRow of unitsRes.rows) {
      expect(unitRow.sort_order).toBe(2);
      expect(unitRow.status).toBe('published');
      expect(findForbiddenPublicCurriculumKeys(unitRow)).toEqual([]);
      const parsed = PublicUnitSchema.parse(unitRow);
      expect(parsed.learning_outcomes.length).toBeGreaterThanOrEqual(4);
      expect(parsed.vocabulary_bank.length).toBeGreaterThanOrEqual(15);
    }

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
      current_published_version_id: string | null;
    }>(`
      select lv.id, lv.lesson_id, lv.version_number, lv.status, lv.title_en, lv.title_es,
             lv.summary_es, lv.estimated_minutes, lv.content_json, l.current_published_version_id
      from public.lesson_versions as lv
      join public.lessons as l on l.id = lv.lesson_id
      where l.unit_id in ('A1-U02', 'A2-U02', 'B1-U02')
      order by lv.lesson_id
    `);
    expect(lvRes.rows).toHaveLength(15);
    for (const row of lvRes.rows) {
      expect(row.current_published_version_id).toBe(row.id);
      expect(findForbiddenPublicCurriculumKeys(row.content_json)).toEqual([]);
      const { current_published_version_id: _ptr, ...publicLv } = row;
      void _ptr;
      const parsed = PublicLessonVersionSchema.parse(publicLv);
      expect(parsed.status).toBe('published');
      if (row.lesson_id.endsWith('-L01')) {
        expect(parsed.content_json.prerequisites).toEqual([]);
      } else {
        expect(parsed.content_json.prerequisites).toHaveLength(1);
      }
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
      where l.unit_id in ('A1-U02', 'A2-U02', 'B1-U02')
      order by ev.exercise_id
    `);
    expect(evRes.rows).toHaveLength(90);
    for (const row of evRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.prompt_payload)).toEqual([]);
      const parsed = PublicExercisePromptSchema.parse(row.prompt_payload);
      expect(parsed.exercise_id).toBe(row.exercise_id);
      expect(parsed.type).toBe(row.exercise_type);
      expect(row.points).toBe(row.exercise_type === 'matching' ? 2 : 1);
      expect(parsed.points).toBe(row.points);
    }

    const exKeysRes = await db.query<{
      exercise_id: string;
      exercise_type: string;
      answer_spec: unknown;
    }>(`
      select ev.exercise_id, ev.exercise_type, ak.answer_spec
      from public.exercise_answer_keys as ak
      join public.exercise_versions as ev on ev.id = ak.exercise_version_id
      join public.exercises as e on e.id = ev.exercise_id
      join public.lessons as l on l.id = e.lesson_id
      where l.unit_id in ('A1-U02', 'A2-U02', 'B1-U02')
      order by ev.exercise_id
    `);
    expect(exKeysRes.rows).toHaveLength(90);
    for (const row of exKeysRes.rows) {
      const parsed = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsed.exercise_type).toBe(row.exercise_type);
    }

    const revRes = await db.query<{
      id: string;
      title_es: string;
      rationale_es: string;
      status: string;
    }>(`
      select id, title_es, rationale_es, status
      from public.review_items
      where unit_id in ('A1-U02', 'A2-U02', 'B1-U02')
      order by id
    `);
    expect(revRes.rows).toHaveLength(27);
    for (const row of revRes.rows) {
      expect(row.status).toBe('published');
      expect(row.title_es.trim().length).toBeGreaterThan(5);
      expect(row.title_es).not.toBe(row.rationale_es);
    }

    const avRes = await db.query<{
      id: string;
      assessment_id: string;
      status: string;
      pass_threshold_percent: number;
      blueprint_json: unknown;
      reading_stimulus_json: unknown;
      guided_productive_task_json: unknown;
      current_published_version_id: string | null;
    }>(`
      select av.id, av.assessment_id, av.status, av.pass_threshold_percent,
             av.blueprint_json, av.reading_stimulus_json, av.guided_productive_task_json,
             ua.current_published_version_id
      from public.assessment_versions as av
      join public.unit_assessments as ua on ua.id = av.assessment_id
      where av.assessment_id in ('A1-U02-ASSESS', 'A2-U02-ASSESS', 'B1-U02-ASSESS')
      order by av.assessment_id
    `);
    expect(avRes.rows).toHaveLength(3);
    expect(avRes.rows.map((r) => r.id)).toEqual([
      A1_U02_ASSESS_VERSION_ID,
      A2_U02_ASSESS_VERSION_ID,
      B1_U02_ASSESS_VERSION_ID,
    ]);
    for (const av of avRes.rows) {
      expect(av.current_published_version_id).toBe(av.id);
      expect(av.status).toBe('published');
      expect(av.pass_threshold_percent).toBe(80);
      expect(findForbiddenPublicCurriculumKeys(av.blueprint_json)).toEqual([]);
      expect(
        findForbiddenPublicCurriculumKeys(av.reading_stimulus_json),
      ).toEqual([]);
      expect(
        findForbiddenPublicCurriculumKeys(av.guided_productive_task_json),
      ).toEqual([]);
      UnitAssessmentBlueprintSchema.parse(av.blueprint_json);
      UnitAssessmentReadingStimulusSchema.parse(av.reading_stimulus_json);
      UnitAssessmentGuidedProductiveTaskSchema.parse(
        av.guided_productive_task_json,
      );
    }

    const aiRes = await db.query<{
      item_id: string;
      exercise_type: string;
      outcome_ref: string;
      points: number;
      prompt_payload: unknown;
    }>(
      `
        select item_id, exercise_type, outcome_ref, points, prompt_payload
        from public.assessment_items
        where assessment_version_id = any($1::uuid[])
        order by item_id
      `,
      [
        [
          A1_U02_ASSESS_VERSION_ID,
          A2_U02_ASSESS_VERSION_ID,
          B1_U02_ASSESS_VERSION_ID,
        ],
      ],
    );
    expect(aiRes.rows).toHaveLength(30);
    for (const row of aiRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.prompt_payload)).toEqual([]);
      const parsed = PublicAssessmentItemSchema.parse(row.prompt_payload);
      expect(parsed.exercise_id).toBe(row.item_id);
      expect(parsed.type).toBe(row.exercise_type);
      expect(parsed.outcome_ref).toBe(row.outcome_ref);
      expect(parsed.points).toBe(row.points);
    }

    const aakRes = await db.query<{
      exercise_type: string;
      answer_spec: unknown;
    }>(
      `
        select ai.exercise_type, aak.answer_spec
        from public.assessment_answer_keys as aak
        join public.assessment_items as ai on ai.id = aak.assessment_item_id
        where ai.assessment_version_id = any($1::uuid[])
      `,
      [
        [
          A1_U02_ASSESS_VERSION_ID,
          A2_U02_ASSESS_VERSION_ID,
          B1_U02_ASSESS_VERSION_ID,
        ],
      ],
    );
    expect(aakRes.rows).toHaveLength(30);
    for (const row of aakRes.rows) {
      const parsed = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsed.exercise_type).toBe(row.exercise_type);
    }

    // Re-ejecutar las 4 migraciones de T-36 de forma 100 % idempotente
    for (const filename of T36_MIGRATION_FILES) {
      await db.exec(readFileSync(path.join(MIGRATIONS_DIR, filename), 'utf8'));
    }

    const globalCounts = await db.query<{
      levels: number;
      units: number;
      lessons: number;
      exercises: number;
      exercise_answer_keys: number;
      lesson_prerequisites: number;
      review_items: number;
      unit_assessments: number;
      assessment_items: number;
      assessment_answer_keys: number;
      unit_prerequisites: number;
      level_prerequisites: number;
    }>(`
      select
        (select count(*)::int from public.levels) as levels,
        (select count(*)::int from public.units) as units,
        (select count(*)::int from public.lessons) as lessons,
        (select count(*)::int from public.exercises) as exercises,
        (select count(*)::int from public.exercise_answer_keys) as exercise_answer_keys,
        (select count(*)::int from public.lesson_prerequisites) as lesson_prerequisites,
        (select count(*)::int from public.review_items) as review_items,
        (select count(*)::int from public.unit_assessments) as unit_assessments,
        (select count(*)::int from public.assessment_items) as assessment_items,
        (select count(*)::int from public.assessment_answer_keys) as assessment_answer_keys,
        (select count(*)::int from public.unit_prerequisites) as unit_prerequisites,
        (select count(*)::int from public.level_prerequisites) as level_prerequisites
    `);
    expect(globalCounts.rows[0]).toEqual({
      levels: 3,
      units: 9,
      lessons: 45,
      exercises: 270,
      exercise_answer_keys: 270,
      lesson_prerequisites: 36,
      review_items: 81,
      unit_assessments: 9,
      assessment_items: 90,
      assessment_answer_keys: 90,
      unit_prerequisites: 6,
      level_prerequisites: 2,
    });
  });

  it('2. Vectores 1 y 2: salto indebido a A1-U02 bloqueado; aprobar A1-U01-ASSESS desbloquea A1-U02-L01 (no L02 ni A2)', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // Vector 1: sin aprobar A1-U01-ASSESS -> A1-U02-L01 LESSON_LOCKED y A1-U02-ASSESS ASSESSMENT_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000120101',
              JSON.stringify({ selected_option_id: 'c' }),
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
            A1_U02_L01_VERSION_ID,
          ]),
        ),
      'P0001',
      'LESSON_LOCKED',
    );
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select public.submit_unit_assessment($1::uuid, $2::jsonb)', [
            A1_U02_ASSESS_VERSION_ID,
            JSON.stringify(A1_U02_ASSESS_PERFECT_RESPONSES),
          ]),
        ),
      'P0001',
      'ASSESSMENT_LOCKED',
    );

    // Vector 2: completar A1-U01 L01..L05 y aprobar A1-U01-ASSESS (>= 80 %)
    await markLessonsCompletedAsOwner(db, LEARNER_A_ID, A1_U01_LESSON_VERSIONS);
    const passA1U01Raw = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_unit_assessment($1::uuid, $2::jsonb) as res',
        [
          A1_U01_ASSESS_VERSION_ID,
          JSON.stringify(A1_U01_ASSESS_PERFECT_RESPONSES),
        ],
      ),
    );
    expect(
      SubmitUnitAssessmentResponseSchema.parse(passA1U01Raw.rows[0]?.res)
        .passed,
    ).toBe(true);

    // A1-U02-L01 ahora está desbloqueada (incluyendo matching de 2 puntos)
    const ex1Res = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000120101',
          JSON.stringify({ selected_option_id: 'c' }),
        ],
      ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(ex1Res.rows[0]?.res).is_correct,
    ).toBe(true);

    const ex6MatchRes = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000120106',
          JSON.stringify({
            pairs: { L1: 'R3', L2: 'R1', L3: 'R4', L4: 'R2' },
          }),
        ],
      ),
    );
    const parsedMatch = SubmitAttemptResponseSchema.parse(
      ex6MatchRes.rows[0]?.res,
    );
    expect(parsedMatch.is_correct).toBe(true);
    expect(parsedMatch.score).toBe(2);
    expect(parsedMatch.max_score).toBe(2);

    // A1-U02-L02 sigue bloqueada por lesson_prerequisites -> LESSON_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000120201',
              JSON.stringify({ selected_option_id: 'c' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // A2-U01-L01 sigue bloqueada hasta aprobar A1-U02-ASSESS -> LESSON_LOCKED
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
  });

  it('3. Vector 3: placement de A1-U03-ASSESS funciona desde día 1 (0 lecciones) y desbloquea A2-U01 y A1-U03, manteniendo A2-U02 y B1 bloqueados', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante Placement');

    const placementRaw = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [
          A1_U03_ASSESS_VERSION_ID,
          JSON.stringify(A1_U03_ASSESS_PERFECT_RESPONSES),
        ],
      ),
    );
    const parsedPlacement = SubmitUnitAssessmentResponseSchema.parse(
      placementRaw.rows[0]?.res,
    );
    expect(parsedPlacement.passed).toBe(true);
    expect(parsedPlacement.score_percent).toBe(100);

    // A1-U03-L01 queda desbloqueada (passed=true en A1-U03) y A2-U01-L01 queda desbloqueada
    const a1U03Res = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000130101',
          JSON.stringify({ selected_option_id: 'b' }),
        ],
      ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(a1U03Res.rows[0]?.res).is_correct,
    ).toBe(true);

    const a2U01Res = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000020101',
          JSON.stringify({ selected_option_id: 'b' }),
        ],
      ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(a2U01Res.rows[0]?.res).is_correct,
    ).toBe(true);

    // A2-U02-L01 sigue bloqueada hasta aprobar A2-U01-ASSESS -> LESSON_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '20000000-0000-4000-8000-000000220101',
              JSON.stringify({ selected_option_id: 'b' }),
            ],
          ),
        ),
      'P0001',
      'LESSON_LOCKED',
    );

    // B1-U01-L01 sigue bloqueada hasta aprobar A2-U02-ASSESS -> LESSON_LOCKED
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
  });

  it('4. Vectores 4 y 6: FK compuesta, RLS borrador/publicado y mínimo privilegio en unit_prerequisites + aislamiento de las 120 claves nuevas', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Learner');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

    // RLS activo + índices + EXECUTE revocado en private.is_unit_unlocked
    const rlsRes = await db.query<{ relrowsecurity: boolean }>(`
      select c.relrowsecurity
      from pg_class as c
      join pg_namespace as n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = 'unit_prerequisites'
    `);
    expect(rlsRes.rows[0]?.relrowsecurity).toBe(true);

    const fnPrivs = await db.query<{
      anon_ok: boolean;
      auth_ok: boolean;
    }>(`
      select
        has_function_privilege('anon', 'private.is_unit_unlocked(uuid, text)', 'EXECUTE') as anon_ok,
        has_function_privilege('authenticated', 'private.is_unit_unlocked(uuid, text)', 'EXECUTE') as auth_ok
    `);
    expect(fnPrivs.rows[0]).toEqual({ anon_ok: false, auth_ok: false });

    // anon: 42501 en unit_prerequisites
    await expectPgError(
      () =>
        asAnon(db, (tx) => tx.query('select * from public.unit_prerequisites')),
      '42501',
    );

    // authenticated lee las 6 reglas publicadas pero 42501 en INSERT/UPDATE/DELETE
    const learnerRules = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{
        unit_id: string;
        prerequisite_unit_id: string;
        required_assessment_id: string;
      }>(
        'select unit_id, prerequisite_unit_id, required_assessment_id from public.unit_prerequisites order by unit_id',
      ),
    );
    expect(learnerRules.rows).toEqual([
      {
        unit_id: 'A1-U02',
        prerequisite_unit_id: 'A1-U01',
        required_assessment_id: 'A1-U01-ASSESS',
      },
      {
        unit_id: 'A1-U03',
        prerequisite_unit_id: 'A1-U02',
        required_assessment_id: 'A1-U02-ASSESS',
      },
      {
        unit_id: 'A2-U02',
        prerequisite_unit_id: 'A2-U01',
        required_assessment_id: 'A2-U01-ASSESS',
      },
      {
        unit_id: 'A2-U03',
        prerequisite_unit_id: 'A2-U02',
        required_assessment_id: 'A2-U02-ASSESS',
      },
      {
        unit_id: 'B1-U02',
        prerequisite_unit_id: 'B1-U01',
        required_assessment_id: 'B1-U01-ASSESS',
      },
      {
        unit_id: 'B1-U03',
        prerequisite_unit_id: 'B1-U02',
        required_assessment_id: 'B1-U02-ASSESS',
      },
    ]);

    for (const userId of [LEARNER_A_ID, ADMIN_ID]) {
      await expectPgError(
        () =>
          asAuthenticated(db, userId, (tx) =>
            tx.query(
              `insert into public.unit_prerequisites (unit_id, prerequisite_unit_id, required_assessment_id)
               values ('A1-U01', 'A1-U02', 'A1-U02-ASSESS')`,
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, userId, (tx) =>
            tx.query(
              `update public.unit_prerequisites set required_assessment_id = 'A1-U02-ASSESS' where unit_id = 'A1-U02'`,
            ),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, userId, (tx) =>
            tx.query(
              `delete from public.unit_prerequisites where unit_id = 'A1-U02'`,
            ),
          ),
        '42501',
      );
    }

    // FK compuesta (required_assessment_id, prerequisite_unit_id) rechaza evaluación de otra unidad -> 23503
    await expectPgError(
      () =>
        db.query(
          `insert into public.unit_prerequisites (unit_id, prerequisite_unit_id, required_assessment_id)
           values ('B1-U02', 'A1-U01', 'A2-U01-ASSESS')`,
        ),
      '23503',
    );

    // Visibilidad borrador: pasar A1-U02 a draft oculta tanto A1-U02 como A1-U03 a learner pero admin sigue viendo las 6 filas
    await db.query("update public.units set status = 'draft' where id = 'A1-U02'");

    const learnerAfterDraft = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ unit_id: string }>(
        'select unit_id from public.unit_prerequisites order by unit_id',
      ),
    );
    expect(learnerAfterDraft.rows.map((r) => r.unit_id)).toEqual([
      'A2-U02',
      'A2-U03',
      'B1-U02',
      'B1-U03',
    ]);

    const adminAfterDraft = await asAuthenticated(db, ADMIN_ID, (tx) =>
      tx.query<{ unit_id: string }>(
        'select unit_id from public.unit_prerequisites order by unit_id',
      ),
    );
    expect(adminAfterDraft.rows.map((r) => r.unit_id)).toEqual([
      'A1-U02',
      'A1-U03',
      'A2-U02',
      'A2-U03',
      'B1-U02',
      'B1-U03',
    ]);

    // Vector 6: aislamiento de las 120 claves nuevas en exercise_answer_keys y assessment_answer_keys
    for (const table of [
      'public.exercise_answer_keys',
      'public.assessment_answer_keys',
    ]) {
      await expectPgError(
        () => asAnon(db, (tx) => tx.query(`select * from ${table}`)),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(`select * from ${table}`),
          ),
        '42501',
      );
      await expectPgError(
        () =>
          asAuthenticated(db, ADMIN_ID, (tx) =>
            tx.query(`select * from ${table}`),
          ),
        '42501',
      );
    }
  });

  it('5. Vector 5: invariante histórico en A1-U02 y en A2-U01 conserva acceso sin bloqueo retroactivo', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Histórico U02');
    await createAuthUser(db, LEARNER_B_ID, 'Histórico A2-U01');

    // Usuario A tiene A1-U02-L01 completada sin haber aprobado A1-U01-ASSESS
    await markLessonsCompletedAsOwner(db, LEARNER_A_ID, [
      { lessonId: 'A1-U02-L01', versionId: A1_U02_L01_VERSION_ID },
    ]);

    const unlockedU02 = await db.query<{ unlocked: boolean }>(
      "select private.is_unit_unlocked($1::uuid, 'A1-U02') as unlocked",
      [LEARNER_A_ID],
    );
    expect(unlockedU02.rows[0]?.unlocked).toBe(true);

    // Puede avanzar en A1-U02-L02 sin bloqueo retroactivo
    const a1U02L02Res = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000120201',
          JSON.stringify({ selected_option_id: 'c' }),
        ],
      ),
    );
    expect(
      SubmitAttemptResponseSchema.parse(a1U02L02Res.rows[0]?.res).is_correct,
    ).toBe(true);

    // Usuario B tiene A2-U01-L01 completada sin haber aprobado A1-U02-ASSESS
    await markLessonsCompletedAsOwner(db, LEARNER_B_ID, [
      { lessonId: 'A2-U01-L01', versionId: A2_U01_L01_VERSION_ID },
    ]);

    const unlockedA2 = await db.query<{
      level_ok: boolean;
      unit_ok: boolean;
    }>(
      `select
        private.is_level_unlocked($1::uuid, 'A2') as level_ok,
        private.is_unit_unlocked($1::uuid, 'A2-U01') as unit_ok`,
      [LEARNER_B_ID],
    );
    expect(unlockedA2.rows[0]).toEqual({ level_ok: true, unit_ok: true });

    const a2U01L02Res = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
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
      SubmitAttemptResponseSchema.parse(a2U01L02Res.rows[0]?.res).is_correct,
    ).toBe(true);
  });
});
