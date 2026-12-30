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
const A2_MIGRATION_FILE = '20261228000100_seed_a2_u01_full.sql';
const B1_MIGRATION_FILE = '20261228000200_seed_b1_u01_full.sql';

const LEARNER_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_ID = '33333333-3333-4333-8333-333333333333';

const A1_U03_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000130101';
const A2_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000020101';
const A2_U03_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000230101';
const B1_ASSESS_VERSION_ID = '30000000-0000-4000-8000-000000030101';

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

const A2_U03_ASSESS_PERFECT_RESPONSES: Record<string, unknown> = {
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
  'A2-U03-ASSESS-Q10': { selected_option_id: 'false' },
};

const A2_LESSON_VERSIONS = [
  { lessonId: 'A2-U01-L01', versionId: '10000000-0000-4000-8000-000000020101' },
  { lessonId: 'A2-U01-L02', versionId: '10000000-0000-4000-8000-000000020201' },
  { lessonId: 'A2-U01-L03', versionId: '10000000-0000-4000-8000-000000020301' },
  { lessonId: 'A2-U01-L04', versionId: '10000000-0000-4000-8000-000000020401' },
  { lessonId: 'A2-U01-L05', versionId: '10000000-0000-4000-8000-000000020501' },
] as const;

const B1_LESSON_VERSIONS = [
  { lessonId: 'B1-U01-L01', versionId: '10000000-0000-4000-8000-000000030101' },
  { lessonId: 'B1-U01-L02', versionId: '10000000-0000-4000-8000-000000030201' },
  { lessonId: 'B1-U01-L03', versionId: '10000000-0000-4000-8000-000000030301' },
  { lessonId: 'B1-U01-L04', versionId: '10000000-0000-4000-8000-000000030401' },
  { lessonId: 'B1-U01-L05', versionId: '10000000-0000-4000-8000-000000030501' },
] as const;

const A2_ASSESS_RESPONSES_WITH_ONE_ERROR: Record<string, unknown> = {
  'A2-U01-ASSESS-Q01': { selected_option_id: 'c' },
  'A2-U01-ASSESS-Q02': { selected_option_id: 'b' },
  'A2-U01-ASSESS-Q03': { selected_option_id: 'b' },
  'A2-U01-ASSESS-Q04': { text: "There weren't" },
  'A2-U01-ASSESS-Q05': { text: 'took' },
  'A2-U01-ASSESS-Q06': { text: 'meet' },
  'A2-U01-ASSESS-Q07': {
    ordered_tokens: ['Did', 'you', 'enjoy', 'the', 'exhibition?'],
  },
  'A2-U01-ASSESS-Q08': {
    ordered_tokens: ['The', 'museum', "wasn't", 'very', 'crowded.'],
  },
  'A2-U01-ASSESS-Q09': { selected_option_id: 'b' },
  // Fallo intencional en Q10 (la correcta es 'false') para verificar 0 fugas en fallos
  'A2-U01-ASSESS-Q10': { selected_option_id: 'true' },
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

async function asAuthenticated<T>(
  db: PGlite,
  userId: string | null,
  callback: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec('set local role authenticated');
    if (userId !== null) {
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [
        userId,
      ]);
    } else {
      await tx.query("select set_config('request.jwt.claim.sub', '', true)");
    }
    return callback(tx);
  });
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

describe('T-18: Semilla completa de A2-U01 y B1-U01, idempotencia, aislamiento RLS y calificación real', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. valida con Zod TODAS las filas sembradas de A2-U01 y B1-U01, coherencia L01 prerequisites=[], y re-ejecución idempotente de ambas migraciones', async () => {
    // Niveles A1, A2 y B1
    const levelsRes = await db.query<{
      id: string;
      sort_order: number;
      title_en: string;
      title_es: string;
      status: string;
    }>('select id, sort_order, title_en, title_es, status from public.levels order by sort_order');
    expect(levelsRes.rows).toEqual([
      {
        id: 'A1',
        sort_order: 1,
        title_en: 'A1 — Beginner',
        title_es: 'A1 — Principiante',
        status: 'published',
      },
      {
        id: 'A2',
        sort_order: 2,
        title_en: 'A2 — Elementary',
        title_es: 'A2 — Elemental',
        status: 'published',
      },
      {
        id: 'B1',
        sort_order: 3,
        title_en: 'B1 — Intermediate',
        title_es: 'B1 — Intermedio',
        status: 'published',
      },
    ]);

    // Unidades A2-U01 y B1-U01 (PublicUnitSchema + 0 claves prohibidas)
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
      where id in ('A2-U01', 'B1-U01')
      order by id
    `);
    expect(unitsRes.rows).toHaveLength(2);
    for (const unitRow of unitsRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(unitRow)).toEqual([]);
      const parsedUnit = PublicUnitSchema.parse(unitRow);
      expect(parsedUnit.learning_outcomes).toHaveLength(4);
      expect(parsedUnit.vocabulary_bank).toHaveLength(16);
      expect(parsedUnit.status).toBe('published');
    }

    // 10 lecciones (5 A2 + 5 B1) y sus lesson_versions (incluyendo rubric_self_assessment string[] en L05)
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
      where l.unit_id in ('A2-U01', 'B1-U01')
      order by lv.lesson_id
    `);
    expect(lvRes.rows).toHaveLength(10);

    for (const row of lvRes.rows) {
      expect(row.current_published_version_id).toBe(row.id);
      expect(findForbiddenPublicCurriculumKeys(row.content_json)).toEqual([]);
      const { current_published_version_id: _ptr, ...publicLv } = row;
      void _ptr;
      const parsedLv = PublicLessonVersionSchema.parse(publicLv);
      expect(parsedLv.status).toBe('published');

      // L01 de cada unidad debe tener prerequisites = [] (coherencia 1:1 con lesson_prerequisites)
      if (row.lesson_id === 'A2-U01-L01' || row.lesson_id === 'B1-U01-L01') {
        expect(parsedLv.content_json.prerequisites).toEqual([]);
      } else {
        expect(parsedLv.content_json.prerequisites).toHaveLength(1);
      }

      // L05 de A2 y B1 usan rubric_self_assessment en formato string[] (5 ítems)
      if (row.lesson_id === 'A2-U01-L05' || row.lesson_id === 'B1-U01-L05') {
        const prodSection = parsedLv.content_json.sections.find(
          (s) => s.type === 'production',
        );
        expect(prodSection?.type).toBe('production');
        if (prodSection && prodSection.type === 'production') {
          expect(prodSection.rubric_self_assessment).toHaveLength(5);
          expect(
            prodSection.rubric_self_assessment?.every(
              (entry) => typeof entry === 'string',
            ),
          ).toBe(true);
        }
      }
    }

    // 60 ejercicios (30 A2 + 30 B1) y 60 claves aisladas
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
      where l.unit_id in ('A2-U01', 'B1-U01')
      order by ev.exercise_id
    `);
    expect(evRes.rows).toHaveLength(60);

    const matchingTwoPointsIds = new Set([
      'A2-U01-L02-EX04',
      'A2-U01-L04-EX05',
      'A2-U01-L05-EX05',
      'B1-U01-L02-EX04',
      'B1-U01-L04-EX05',
      'B1-U01-L05-EX05',
    ]);
    for (const row of evRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.prompt_payload)).toEqual([]);
      const parsedPrompt = PublicExercisePromptSchema.parse(row.prompt_payload);
      expect(parsedPrompt.exercise_id).toBe(row.exercise_id);
      expect(parsedPrompt.type).toBe(row.exercise_type);
      expect(parsedPrompt.points).toBe(row.points);
      expect(row.points).toBe(matchingTwoPointsIds.has(row.exercise_id) ? 2 : 1);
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
      where l.unit_id in ('A2-U01', 'B1-U01')
      order by ev.exercise_id
    `);
    expect(exKeysRes.rows).toHaveLength(60);
    for (const row of exKeysRes.rows) {
      const parsedKey = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsedKey.exercise_type).toBe(row.exercise_type);
    }

    // 8 prerrequisitos intra-unidad (0 filas para A2-U01-L01 y B1-U01-L01)
    const prereqRes = await db.query<{
      lesson_id: string;
      prerequisite_lesson_id: string;
    }>(`
      select lesson_id, prerequisite_lesson_id
      from public.lesson_prerequisites
      where lesson_id like 'A2-U01-%' or lesson_id like 'B1-U01-%'
      order by lesson_id
    `);
    expect(prereqRes.rows).toEqual([
      { lesson_id: 'A2-U01-L02', prerequisite_lesson_id: 'A2-U01-L01' },
      { lesson_id: 'A2-U01-L03', prerequisite_lesson_id: 'A2-U01-L02' },
      { lesson_id: 'A2-U01-L04', prerequisite_lesson_id: 'A2-U01-L03' },
      { lesson_id: 'A2-U01-L05', prerequisite_lesson_id: 'A2-U01-L04' },
      { lesson_id: 'B1-U01-L02', prerequisite_lesson_id: 'B1-U01-L01' },
      { lesson_id: 'B1-U01-L03', prerequisite_lesson_id: 'B1-U01-L02' },
      { lesson_id: 'B1-U01-L04', prerequisite_lesson_id: 'B1-U01-L03' },
      { lesson_id: 'B1-U01-L05', prerequisite_lesson_id: 'B1-U01-L04' },
    ]);

    // 18 review_items (9 A2 + 9 B1) con title_es pedagógico distinto de rationale_es
    const revRes = await db.query<{
      id: string;
      title_es: string;
      rationale_es: string;
      status: string;
    }>(`
      select id, title_es, rationale_es, status
      from public.review_items
      where unit_id in ('A2-U01', 'B1-U01')
      order by id
    `);
    expect(revRes.rows).toHaveLength(18);
    for (const row of revRes.rows) {
      expect(row.status).toBe('published');
      expect(row.title_es.trim().length).toBeGreaterThan(5);
      expect(row.title_es).not.toBe(row.rationale_es);
    }

    // 2 evaluaciones (A2-U01-ASSESS, B1-U01-ASSESS), 20 ítems y 20 claves aisladas
    const avRes = await db.query<{
      id: string;
      assessment_id: string;
      status: string;
      pass_threshold_percent: number;
      estimated_minutes: number;
      blueprint_json: unknown;
      reading_stimulus_json: unknown;
      guided_productive_task_json: unknown;
      current_published_version_id: string | null;
    }>(`
      select av.id, av.assessment_id, av.status, av.pass_threshold_percent, av.estimated_minutes,
             av.blueprint_json, av.reading_stimulus_json, av.guided_productive_task_json,
             ua.current_published_version_id
      from public.assessment_versions as av
      join public.unit_assessments as ua on ua.id = av.assessment_id
      where av.assessment_id in ('A2-U01-ASSESS', 'B1-U01-ASSESS')
      order by av.assessment_id
    `);
    expect(avRes.rows).toHaveLength(2);
    expect(avRes.rows[0]?.id).toBe(A2_ASSESS_VERSION_ID);
    expect(avRes.rows[0]?.estimated_minutes).toBe(12);
    expect(avRes.rows[1]?.id).toBe(B1_ASSESS_VERSION_ID);
    expect(avRes.rows[1]?.estimated_minutes).toBe(15);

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
      id: string;
      item_id: string;
      exercise_type: string;
      outcome_ref: string;
      points: number;
      prompt_payload: unknown;
    }>(`
      select id, item_id, exercise_type, outcome_ref, points, prompt_payload
      from public.assessment_items
      where assessment_version_id in ($1::uuid, $2::uuid)
      order by item_id
    `, [A2_ASSESS_VERSION_ID, B1_ASSESS_VERSION_ID]);
    expect(aiRes.rows).toHaveLength(20);
    for (const row of aiRes.rows) {
      expect(findForbiddenPublicCurriculumKeys(row.prompt_payload)).toEqual([]);
      const parsed = PublicAssessmentItemSchema.parse(row.prompt_payload);
      expect(parsed.exercise_id).toBe(row.item_id);
      expect(parsed.type).toBe(row.exercise_type);
      expect(parsed.outcome_ref).toBe(row.outcome_ref);
      expect(parsed.points).toBe(row.points);
    }

    const aakRes = await db.query<{
      item_id: string;
      exercise_type: string;
      answer_spec: unknown;
    }>(`
      select ai.item_id, ai.exercise_type, aak.answer_spec
      from public.assessment_answer_keys as aak
      join public.assessment_items as ai on ai.id = aak.assessment_item_id
      where ai.assessment_version_id in ($1::uuid, $2::uuid)
      order by ai.item_id
    `, [A2_ASSESS_VERSION_ID, B1_ASSESS_VERSION_ID]);
    expect(aakRes.rows).toHaveLength(20);
    for (const row of aakRes.rows) {
      const parsed = ServerAnswerKeySchema.parse(row.answer_spec);
      expect(parsed.exercise_type).toBe(row.exercise_type);
    }

    // Re-ejecución idempotente completa de ambas migraciones (0 errores P0001/23505)
    await db.exec(
      readFileSync(path.join(MIGRATIONS_DIR, A2_MIGRATION_FILE), 'utf8'),
    );
    await db.exec(
      readFileSync(path.join(MIGRATIONS_DIR, B1_MIGRATION_FILE), 'utf8'),
    );

    const globalCounts = await db.query<{
      levels: number;
      units: number;
      lessons: number;
      lesson_versions: number;
      exercises: number;
      exercise_versions: number;
      exercise_answer_keys: number;
      lesson_prerequisites: number;
      review_items: number;
      unit_assessments: number;
      assessment_versions: number;
      assessment_items: number;
      assessment_answer_keys: number;
    }>(`
      select
        (select count(*)::int from public.levels) as levels,
        (select count(*)::int from public.units) as units,
        (select count(*)::int from public.lessons) as lessons,
        (select count(*)::int from public.lesson_versions) as lesson_versions,
        (select count(*)::int from public.exercises) as exercises,
        (select count(*)::int from public.exercise_versions) as exercise_versions,
        (select count(*)::int from public.exercise_answer_keys) as exercise_answer_keys,
        (select count(*)::int from public.lesson_prerequisites) as lesson_prerequisites,
        (select count(*)::int from public.review_items) as review_items,
        (select count(*)::int from public.unit_assessments) as unit_assessments,
        (select count(*)::int from public.assessment_versions) as assessment_versions,
        (select count(*)::int from public.assessment_items) as assessment_items,
        (select count(*)::int from public.assessment_answer_keys) as assessment_answer_keys
    `);
    expect(globalCounts.rows[0]).toEqual({
      levels: 3,
      units: 9,
      lessons: 45,
      lesson_versions: 45,
      exercises: 270,
      exercise_versions: 270,
      exercise_answer_keys: 270,
      lesson_prerequisites: 36,
      review_items: 81,
      unit_assessments: 9,
      assessment_versions: 9,
      assessment_items: 90,
      assessment_answer_keys: 90,
    });
  });

  it('2. bloqueo estricto por nivel (T-27: A2-L01 y B1-L01 bloqueadas sin examen de nivel) y bloqueo intra-unidad (L02 LESSON_LOCKED y ASSESS ASSESSMENT_LOCKED)', async () => {
    await createAuthUser(db, LEARNER_ID, 'Estudiante Multi-Nivel');

    // Sin aprobar A1-U01-ASSESS, A2-U01-L01 y B1-U01-L01 están bloqueadas -> LESSON_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_ID, (tx) =>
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
        asAuthenticated(db, LEARNER_ID, (tx) =>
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

    // Desbloquear A2 vía examen de salto (A1-U03-ASSESS >= 80 %)
    const placementA1Res = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [
          A1_U03_ASSESS_VERSION_ID,
          JSON.stringify(A1_U03_ASSESS_PERFECT_RESPONSES),
        ],
      ),
    );
    expect(
      SubmitUnitAssessmentResponseSchema.parse(placementA1Res.rows[0]?.res)
        .passed,
    ).toBe(true);

    // Ahora A2-U01-L01-EX01 está abierta, pero A2-L02 y B1-L01 siguen bloqueadas
    const a2L01Res = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000020101',
          JSON.stringify({ selected_option_id: 'b' }),
        ],
      ),
    );
    const parsedA2 = SubmitAttemptResponseSchema.parse(a2L01Res.rows[0]?.res);
    expect(parsedA2.is_correct).toBe(true);
    expect(parsedA2.exercise_id).toBe('A2-U01-L01-EX01');

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_ID, (tx) =>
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
        asAuthenticated(db, LEARNER_ID, (tx) =>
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

    // A2-U01-ASSESS estándar sigue bloqueada hasta completar sus 5 lecciones -> ASSESSMENT_LOCKED
    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_ID, (tx) =>
          tx.query(
            'select public.submit_unit_assessment($1::uuid, $2::jsonb)',
            [
              A2_ASSESS_VERSION_ID,
              JSON.stringify(A2_ASSESS_RESPONSES_WITH_ONE_ERROR),
            ],
          ),
        ),
      'P0001',
      'ASSESSMENT_LOCKED',
    );

    // Desbloquear B1 vía examen de salto (A2-U03-ASSESS >= 80 %)
    const placementA2Res = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [
          A2_U03_ASSESS_VERSION_ID,
          JSON.stringify(A2_U03_ASSESS_PERFECT_RESPONSES),
        ],
      ),
    );
    expect(
      SubmitUnitAssessmentResponseSchema.parse(placementA2Res.rows[0]?.res)
        .passed,
    ).toBe(true);

    // Ahora B1-U01-L01-EX01 está abierta, pero B1-L02 sigue en LESSON_LOCKED y B1-ASSESS en ASSESSMENT_LOCKED
    const b1L01Res = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000030101',
          JSON.stringify({ selected_option_id: 'b' }),
        ],
      ),
    );
    const parsedB1 = SubmitAttemptResponseSchema.parse(b1L01Res.rows[0]?.res);
    expect(parsedB1.is_correct).toBe(true);
    expect(parsedB1.exercise_id).toBe('B1-U01-L01-EX01');

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_ID, (tx) =>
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

    await expectPgError(
      () =>
        asAuthenticated(db, LEARNER_ID, (tx) =>
          tx.query(
            'select public.submit_unit_assessment($1::uuid, $2::jsonb)',
            [
              B1_ASSESS_VERSION_ID,
              JSON.stringify(B1_ASSESS_PERFECT_RESPONSES),
            ],
          ),
        ),
      'P0001',
      'ASSESSMENT_LOCKED',
    );
  });

  it('3. aislamiento total de las 80 claves nuevas: anon, learner y admin reciben 42501 al consultar answer_keys', async () => {
    await createAuthUser(db, LEARNER_ID, 'Learner');
    await createAuthUser(db, ADMIN_ID, 'Admin');
    await grantRoleAsOwner(db, ADMIN_ID, 'admin');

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
          asAuthenticated(db, LEARNER_ID, (tx) =>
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

    // anon tampoco puede leer catálogo publicado
    await expectPgError(
      () => asAnon(db, (tx) => tx.query('select * from public.levels')),
      '42501',
    );
    await expectPgError(
      () =>
        asAnon(db, (tx) => tx.query('select * from public.unit_assessments')),
      '42501',
    );
  });

  it('4. calificación real end-to-end en A2 y B1: matching de 2 puntos tras desbloquear L02 y aprobación de A2-U01-ASSESS y B1-U01-ASSESS sin fugas', async () => {
    await createAuthUser(db, LEARNER_ID, 'Estudiante Avanzado');

    // Desbloquear A2 aprobando A1-U03-ASSESS vía examen de salto antes de enviar A2-U01-L01-EX03
    const unlockA2 = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_level_placement_assessment($1::uuid, $2::jsonb) as res',
        [
          A1_U03_ASSESS_VERSION_ID,
          JSON.stringify(A1_U03_ASSESS_PERFECT_RESPONSES),
        ],
      ),
    );
    expect(
      SubmitUnitAssessmentResponseSchema.parse(unlockA2.rows[0]?.res).passed,
    ).toBe(true);

    // Fallo intencional en A2-U01-L01-EX03 (fill_in_the_blank): no debe revelar correct_answer_display
    const a2WrongRes = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000020103',
          JSON.stringify({ text: 'There was' }),
        ],
      ),
    );
    const parsedA2Wrong = SubmitAttemptResponseSchema.parse(
      a2WrongRes.rows[0]?.res,
    );
    expect(parsedA2Wrong.is_correct).toBe(false);
    expect(parsedA2Wrong.score).toBe(0);
    expect(parsedA2Wrong.correct_answer_display).toBeNull();

    // Desbloquear L02 completando L01 en A2 y B1, y calificar los matching de 2 puntos (L02-EX04)
    await markLessonsCompletedAsOwner(db, LEARNER_ID, [
      A2_LESSON_VERSIONS[0],
      B1_LESSON_VERSIONS[0],
    ]);

    const a2MatchRes = await asAuthenticated(db, LEARNER_ID, (tx) =>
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
    const parsedA2Match = SubmitAttemptResponseSchema.parse(
      a2MatchRes.rows[0]?.res,
    );
    expect(parsedA2Match.is_correct).toBe(true);
    expect(parsedA2Match.score).toBe(2);
    expect(parsedA2Match.max_score).toBe(2);

    const b1MatchRes = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_exercise_attempt($1::uuid, $2::jsonb) as res',
        [
          '20000000-0000-4000-8000-000000030204',
          JSON.stringify({
            pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' },
          }),
        ],
      ),
    );
    const parsedB1Match = SubmitAttemptResponseSchema.parse(
      b1MatchRes.rows[0]?.res,
    );
    expect(parsedB1Match.is_correct).toBe(true);
    expect(parsedB1Match.score).toBe(2);
    expect(parsedB1Match.max_score).toBe(2);

    // Completar las 5 lecciones de A2-U01 y B1-U01 y enviar ambas evaluaciones de unidad
    await markLessonsCompletedAsOwner(db, LEARNER_ID, A2_LESSON_VERSIONS);
    await markLessonsCompletedAsOwner(db, LEARNER_ID, B1_LESSON_VERSIONS);

    const a2AssessRaw = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_unit_assessment($1::uuid, $2::jsonb) as res',
        [
          A2_ASSESS_VERSION_ID,
          JSON.stringify(A2_ASSESS_RESPONSES_WITH_ONE_ERROR),
        ],
      ),
    );
    expect(
      findForbiddenPublicCurriculumKeys(a2AssessRaw.rows[0]?.res),
    ).toEqual([]);
    const a2Assess = SubmitUnitAssessmentResponseSchema.parse(
      a2AssessRaw.rows[0]?.res,
    );
    expect(a2Assess.assessment_id).toBe('A2-U01-ASSESS');
    expect(a2Assess.earned_points).toBe(9);
    expect(a2Assess.max_points).toBe(10);
    expect(a2Assess.score_percent).toBe(90);
    expect(a2Assess.passed).toBe(true);

    // Verificar 0 fugas en el ítem fallado (Q10) y evidencia presente en el acertado de lectura (Q09)
    const a2Q09 = a2Assess.item_results.find(
      (r) => r.item_id === 'A2-U01-ASSESS-Q09',
    );
    const a2Q10 = a2Assess.item_results.find(
      (r) => r.item_id === 'A2-U01-ASSESS-Q10',
    );
    expect(a2Q09?.is_correct).toBe(true);
    expect(a2Q09?.evidence_span_display).not.toBeNull();
    expect(a2Q10?.is_correct).toBe(false);
    expect(a2Q10?.correct_answer_display).toBeNull();
    expect(a2Q10?.evidence_span_display).toBeNull();

    const b1AssessRaw = await asAuthenticated(db, LEARNER_ID, (tx) =>
      tx.query<{ res: unknown }>(
        'select public.submit_unit_assessment($1::uuid, $2::jsonb) as res',
        [B1_ASSESS_VERSION_ID, JSON.stringify(B1_ASSESS_PERFECT_RESPONSES)],
      ),
    );
    expect(
      findForbiddenPublicCurriculumKeys(b1AssessRaw.rows[0]?.res),
    ).toEqual([]);
    const b1Assess = SubmitUnitAssessmentResponseSchema.parse(
      b1AssessRaw.rows[0]?.res,
    );
    expect(b1Assess.assessment_id).toBe('B1-U01-ASSESS');
    expect(b1Assess.earned_points).toBe(10);
    expect(b1Assess.max_points).toBe(10);
    expect(b1Assess.score_percent).toBe(100);
    expect(b1Assess.passed).toBe(true);
  });
});
