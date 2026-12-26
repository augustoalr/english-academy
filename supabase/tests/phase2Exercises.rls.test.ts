import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PublicExercisePromptSchema,
  ServerAnswerKeySchema,
  findForbiddenPublicCurriculumKeys,
} from '../../src/domain/curriculumSchema.ts';
import {
  SubmitAttemptResponseSchema,
  type SubmitAttemptResponse,
} from '../../src/domain/exerciseAttempt.ts';
import {
  SubmitReviewAttemptResponseSchema,
  type SubmitReviewAttemptResponse,
} from '../../src/domain/smartReview.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

// Versiones sembradas de A1-U01-L01 (para prueba de no-regresión)
const L01_EX01_VERSION_ID = '20000000-0000-4000-8000-000000000101';
const L01_EX02_VERSION_ID = '20000000-0000-4000-8000-000000000102';
const L01_EX03_VERSION_ID = '20000000-0000-4000-8000-000000000103';
const L01_EX04_VERSION_ID = '20000000-0000-4000-8000-000000000104';
const L01_EX05_VERSION_ID = '20000000-0000-4000-8000-000000000105';
const L01_EX06_VERSION_ID = '20000000-0000-4000-8000-000000000106';

// Fixtures de prueba aislados (lección temporal publicada A1-U01-L99)
const TEST_LESSON_ID = 'A1-U01-L99';
const TEST_LESSON_VERSION_ID = '10000000-0000-4000-8000-000000009901';
const MATCHING_PLAIN_EV_ID = '20000000-0000-4000-8000-000000009901';
const MATCHING_EVIDENCE_EV_ID = '20000000-0000-4000-8000-000000009902';
const SENTENCE_TRANSFORM_EV_ID = '20000000-0000-4000-8000-000000009903';
const SHORT_ANSWER_EV_ID = '20000000-0000-4000-8000-000000009904';
const SHORT_ANSWER_CASE_EV_ID = '20000000-0000-4000-8000-000000009905';
const READING_COMP_EV_ID = '20000000-0000-4000-8000-000000009906';
const TRUE_FALSE_EV_ID = '20000000-0000-4000-8000-000000009907';
const FITB_EVIDENCE_EV_ID = '20000000-0000-4000-8000-000000009908';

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

async function countAttemptsAsOwner(db: PGlite): Promise<number> {
  const res = await db.query<{ count: string }>(
    'select count(*)::text as count from public.exercise_attempts',
  );
  return Number(res.rows[0]?.count ?? '0');
}

interface Phase2ExerciseFixture {
  readonly exerciseId: string;
  readonly sortOrder: number;
  readonly exerciseVersionId: string;
  readonly exerciseType:
    | 'matching'
    | 'sentence_transformation'
    | 'short_answer'
    | 'reading_comprehension'
    | 'true_false'
    | 'fill_in_the_blank';
  readonly points: number;
  readonly promptPayload: Record<string, unknown>;
  readonly answerSpec: Record<string, unknown>;
}

const PHASE2_FIXTURES: readonly Phase2ExerciseFixture[] = [
  {
    exerciseId: 'A1-U01-L99-EX01',
    sortOrder: 1,
    exerciseVersionId: MATCHING_PLAIN_EV_ID,
    exerciseType: 'matching',
    points: 2,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX01',
      type: 'matching',
      mvp_slice_compatible: false,
      instruction_es: 'Une cada sujeto con el complemento correcto.',
      prompt: 'Empareja sujeto + verbo be + ocupación:',
      left_items: [
        { id: 'L1', text: 'I' },
        { id: 'L2', text: 'She' },
        { id: 'L3', text: 'We' },
        { id: 'L4', text: 'It' },
      ],
      right_items: [
        { id: 'R1', text: "'s an engineer." },
        { id: 'R2', text: "'m a student." },
        { id: 'R3', text: "'s a small country." },
        { id: 'R4', text: "'re teachers." },
      ],
      skill_tags: ['grammar'],
      grammar_tags: ['GRM-A1-01', 'GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium',
      points: 2,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'matching',
      expected_pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' },
      feedback_correct_es: '¡Excelente! Emparejamiento perfecto.',
      feedback_incorrect_es: 'Revisa cada pareja sujeto + verbo be.',
      explanation_es: "Recuerda: I + 'm, he/she/it + 's, we/you/they + 're.",
      example_en: "I'm a student. She's an engineer.",
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX02',
    sortOrder: 2,
    exerciseVersionId: MATCHING_EVIDENCE_EV_ID,
    exerciseType: 'matching',
    points: 2,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX02',
      type: 'matching',
      mvp_slice_compatible: false,
      instruction_es: 'Empareja a cada persona con su profesión.',
      prompt: 'Relaciona persona y ocupación según la lectura:',
      left_items: [
        { id: 'L1', text: 'Mateo' },
        { id: 'L2', text: 'Mei' },
        { id: 'L3', text: 'Leo' },
        { id: 'L4', text: 'Lucas' },
      ],
      right_items: [
        { id: 'R1', text: 'designer' },
        { id: 'R2', text: 'engineer' },
        { id: 'R3', text: 'architect' },
        { id: 'R4', text: 'nurse' },
      ],
      skill_tags: ['reading', 'vocabulary'],
      grammar_tags: [],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium',
      points: 2,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'matching',
      expected_pairs: { L1: 'R3', L2: 'R4', L3: 'R1', L4: 'R2' },
      evidence_span:
        'Post 1: Mateo = architect; Post 2: Mei = nurse, Leo = designer; Post 3: Lucas = engineer.',
      feedback_correct_es: '¡Perfecto! Relacionaste las 4 personas.',
      feedback_incorrect_es: 'Revisa el texto para cada persona.',
      explanation_es: 'Cruza nombres propios con sustantivos tras a/an.',
      example_en: 'Mateo is an architect and Mei is a nurse.',
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX03',
    sortOrder: 3,
    exerciseVersionId: SENTENCE_TRANSFORM_EV_ID,
    exerciseType: 'sentence_transformation',
    points: 1,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX03',
      type: 'sentence_transformation',
      mvp_slice_compatible: false,
      instruction_es: 'Reescribe la oración en forma NEGATIVA.',
      prompt: 'Transforma a negativa:',
      stimulus: 'She is a designer.',
      input_hint_es: 'Escribe la oración completa en negativo.',
      skill_tags: ['grammar', 'writing'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium',
      points: 1,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'sentence_transformation',
      expected_answer: "She isn't a designer.",
      accepted_answers: [
        "She isn't a designer.",
        'She is not a designer.',
        "She's not a designer.",
      ],
      normalization_rules: {
        unicode_nfc: true,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
        case_insensitive: true,
        normalize_typographic_apostrophe: true,
        strip_terminal_punctuation: true,
      },
      feedback_correct_es: '¡Perfecto! Forma negativa natural.',
      feedback_incorrect_es: "Agrega 'not' después de 'is'.",
      common_error_feedback: {
        'she no is a designer': "En inglés nunca usamos 'no is'.",
      },
      explanation_es: "El verbo 'be' se niega directamente con 'not'.",
      example_en: "She isn't a designer; she's an architect.",
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX04',
    sortOrder: 4,
    exerciseVersionId: SHORT_ANSWER_EV_ID,
    exerciseType: 'short_answer',
    points: 1,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX04',
      type: 'short_answer',
      mvp_slice_compatible: false,
      instruction_es: 'Escribe la respuesta corta NEGATIVA.',
      prompt: 'Responde que NO con pronombre y be:',
      stimulus: 'Is Maria a doctor? — ___ (No)',
      input_hint_es: "Ejemplo: 'No, he isn't.'",
      skill_tags: ['grammar', 'writing'],
      grammar_tags: ['GRM-A1-01', 'GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium',
      points: 1,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'short_answer',
      expected_answer: "No, she isn't.",
      accepted_answers: [
        "No, she isn't.",
        'No, she is not.',
        "No, she's not.",
      ],
      normalization_rules: {
        unicode_nfc: true,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
        case_insensitive: true,
        normalize_typographic_apostrophe: true,
        strip_terminal_punctuation: true,
      },
      feedback_correct_es: "¡Correcto! Usaste 'she' para Maria.",
      feedback_incorrect_es: "Sustituye 'Maria' por 'she'.",
      common_error_feedback: {
        "no, maria isn't": 'Usa el pronombre en lugar del nombre propio.',
      },
      explanation_es: 'Las respuestas cortas siempre llevan pronombre sujeto.',
      example_en: "Is Maria a doctor? — No, she isn't.",
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX05',
    sortOrder: 5,
    exerciseVersionId: SHORT_ANSWER_CASE_EV_ID,
    exerciseType: 'short_answer',
    points: 1,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX05',
      type: 'short_answer',
      mvp_slice_compatible: false,
      instruction_es: 'Escribe la respuesta respetando la mayúscula de I.',
      prompt: 'Responde que SÍ en primera persona:',
      stimulus: 'Are you a student? — ___',
      input_hint_es: "Escribe 'Yes, I am.' respetando mayúsculas.",
      skill_tags: ['grammar', 'writing'],
      grammar_tags: ['GRM-A1-01'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'medium',
      points: 1,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'short_answer',
      expected_answer: 'Yes, I am.',
      accepted_answers: ['Yes, I am.'],
      normalization_rules: {
        unicode_nfc: true,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
        case_insensitive: false,
        normalize_typographic_apostrophe: true,
        strip_terminal_punctuation: true,
      },
      feedback_correct_es: '¡Correcto! Respetaste la mayúscula de I.',
      feedback_incorrect_es: "Recuerda escribir 'Yes, I am.' con mayúsculas.",
      common_error_feedback: {
        'yes, i am': "El pronombre 'I' siempre va en mayúscula.",
      },
      explanation_es: 'El pronombre I siempre se escribe en mayúscula.',
      example_en: 'Are you a student? — Yes, I am.',
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX06',
    sortOrder: 6,
    exerciseVersionId: READING_COMP_EV_ID,
    exerciseType: 'reading_comprehension',
    points: 1,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX06',
      type: 'reading_comprehension',
      mvp_slice_compatible: true,
      instruction_es: 'Responde según la lectura del foro.',
      prompt: '¿Cuál es la profesión de Mateo según el Post 1?',
      options: [
        { id: 'a', text: 'He is an engineer.' },
        { id: 'b', text: 'He is an architect.' },
        { id: 'c', text: 'He is a teacher.' },
        { id: 'd', text: 'He is a designer.' },
      ],
      skill_tags: ['reading'],
      grammar_tags: ['GRM-A1-02', 'GRM-A1-04'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'easy',
      points: 1,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'reading_comprehension',
      correct_option_id: 'b',
      expected_answer: 'He is an architect.',
      accepted_answers: ['b'],
      evidence_span:
        'Post 1 — Mateo: "I\'m an architect, and I\'m a new student here."',
      feedback_correct_es: '¡Exacto! Mateo es arquitecto.',
      feedback_incorrect_es: 'Vuelve a revisar el Post 1.',
      feedback_by_distractor: {
        a: 'Lucas (Post 3) es ingeniero, no Mateo.',
        c: 'Nadie en el foro es profesor.',
      },
      explanation_es: "Busca el sustantivo después de 'I'm an…'.",
      example_en: 'Mateo is an architect from Colombia.',
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX07',
    sortOrder: 7,
    exerciseVersionId: TRUE_FALSE_EV_ID,
    exerciseType: 'true_false',
    points: 1,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX07',
      type: 'true_false',
      mvp_slice_compatible: false,
      instruction_es: 'Indica si la afirmación es Verdadera o Falsa.',
      prompt: 'Mei is a teacher.',
      options: [
        { id: 'true', text: 'True (Verdadero)' },
        { id: 'false', text: 'False (Falso)' },
      ],
      skill_tags: ['reading'],
      grammar_tags: ['GRM-A1-02'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'easy',
      points: 1,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'true_false',
      correct_option_id: 'false',
      expected_answer: 'False',
      accepted_answers: ['false'],
      evidence_span: 'Post 2 — Mei: "I\'m not a teacher; I\'m a nurse."',
      feedback_correct_es: '¡Bien detectado! Es Falso.',
      feedback_incorrect_es: 'Fíjate en la negación del Post 2.',
      explanation_es: 'Detecta negaciones (not/isn\'t) en lectura.',
      example_en: "Mei isn't a teacher; she's a nurse.",
      review_status: 'verified_independently_draft',
    },
  },
  {
    exerciseId: 'A1-U01-L99-EX08',
    sortOrder: 8,
    exerciseVersionId: FITB_EVIDENCE_EV_ID,
    exerciseType: 'fill_in_the_blank',
    points: 1,
    promptPayload: {
      exercise_id: 'A1-U01-L99-EX08',
      type: 'fill_in_the_blank',
      mvp_slice_compatible: true,
      instruction_es: 'Completa con la profesión de Bruno según el guion.',
      prompt: 'Profesión de Bruno (1 palabra):',
      stimulus: 'Bruno is from Brazil. He is a ___ and a student in Level A1.',
      input_hint_es: 'Escribe 1 palabra en inglés.',
      skill_tags: ['reading', 'vocabulary'],
      grammar_tags: ['GRM-A1-04'],
      vocabulary_tags: ['VOC-A1-01'],
      difficulty: 'easy',
      points: 1,
      content_version: 1,
    },
    answerSpec: {
      exercise_type: 'fill_in_the_blank',
      expected_answer: 'doctor',
      accepted_answers: ['doctor'],
      evidence_span:
        'Guion de bienvenida: "Bruno: I\'m a doctor, and I\'m a student in Level A1."',
      normalization_rules: {
        unicode_nfc: true,
        trim_whitespace: true,
        collapse_internal_whitespace: true,
        case_insensitive: true,
        normalize_typographic_apostrophe: false,
        strip_terminal_punctuation: false,
      },
      feedback_correct_es: '¡Exacto! Bruno dice "I\'m a doctor".',
      feedback_incorrect_es: "Su profesión en el guion es 'doctor'.",
      common_error_feedback: {
        'a doctor': "El artículo 'a' ya está escrito; escribe solo 'doctor'.",
      },
      explanation_es: 'No repitas el artículo cuando ya aparece en la frase.',
      example_en: 'Bruno is a doctor from Brazil.',
      review_status: 'verified_independently_draft',
    },
  },
];

async function seedPhase2TestLessonAsOwner(db: PGlite): Promise<void> {
  await db.query(
    `
      insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
      values ($1, 'A1-U01', 99, null, 'published')
    `,
    [TEST_LESSON_ID],
  );

  await db.query(
    `
      insert into public.lesson_versions (
        id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json, published_at
      )
      values (
        $1, $2, 1, 'published', 'Phase 2 Grading Fixture', 'Lección de prueba Fase 2', 'Fixture temporal', 15, '{"sections":[]}'::jsonb, now()
      )
    `,
    [TEST_LESSON_VERSION_ID, TEST_LESSON_ID],
  );

  await db.query(
    `
      update public.lessons
      set current_published_version_id = $1
      where id = $2
    `,
    [TEST_LESSON_VERSION_ID, TEST_LESSON_ID],
  );

  for (const fixture of PHASE2_FIXTURES) {
    // Validar con Zod del dominio antes de insertar en BD
    PublicExercisePromptSchema.parse(fixture.promptPayload);
    ServerAnswerKeySchema.parse(fixture.answerSpec);

    await db.query(
      `
        insert into public.exercises (id, lesson_id, sort_order)
        values ($1, $2, $3)
      `,
      [fixture.exerciseId, TEST_LESSON_ID, fixture.sortOrder],
    );

    await db.query(
      `
        insert into public.exercise_versions (
          id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values ($1, $2, $3, 1, 'published', $4, $5::jsonb, $6)
      `,
      [
        fixture.exerciseVersionId,
        fixture.exerciseId,
        TEST_LESSON_VERSION_ID,
        fixture.exerciseType,
        JSON.stringify(fixture.promptPayload),
        fixture.points,
      ],
    );

    await db.query(
      `
        insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
        values ($1, $2::jsonb)
      `,
      [fixture.exerciseVersionId, JSON.stringify(fixture.answerSpec)],
    );
  }
}

describe('T-14 Motor de servidor para los 5 nuevos tipos de ejercicio de A1-U01', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. conserva privilegios mínimos (0 sobre answer_keys, EXECUTE solo authenticated) y bloquea evidence_span con CHECK 23514 en lesson_versions, exercise_versions y audit_logs', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin A');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    const fnPrivs = await db.query<{
      anon_submit: boolean;
      auth_submit: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.submit_exercise_attempt(uuid, jsonb)', 'EXECUTE') as anon_submit,
        has_function_privilege('authenticated', 'public.submit_exercise_attempt(uuid, jsonb)', 'EXECUTE') as auth_submit
    `);
    expect(fnPrivs.rows).toEqual([{ anon_submit: false, auth_submit: true }]);

    const akPrivs = await db.query<{
      anon_sel: boolean;
      auth_sel: boolean;
      auth_ins: boolean;
      auth_upd: boolean;
      auth_del: boolean;
    }>(`
      select
        has_table_privilege('anon', 'public.exercise_answer_keys', 'SELECT') as anon_sel,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'SELECT') as auth_sel,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'INSERT') as auth_ins,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'UPDATE') as auth_upd,
        has_table_privilege('authenticated', 'public.exercise_answer_keys', 'DELETE') as auth_del
    `);
    expect(akPrivs.rows).toEqual([
      {
        anon_sel: false,
        auth_sel: false,
        auth_ins: false,
        auth_upd: false,
        auth_del: false,
      },
    ]);

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query('select * from public.exercise_answer_keys'),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query('select * from public.exercise_answer_keys'),
        ),
      '42501',
    );

    // CHECK 23514: evidence_span en raíz y anidado en lesson_versions.content_json
    for (const badContent of [
      { evidence_span: 'fuga raíz', sections: [] },
      { sections: [{ nested: { evidence_span: 'fuga anidada' } }] },
    ]) {
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.lesson_versions (
                lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
              )
              values (
                'A1-U01-L01', 99, 'draft', 'Leak', 'Fuga', 'Resumen', 10, $1::jsonb
              )
            `,
            [JSON.stringify(badContent)],
          ),
        '23514',
      );
    }

    // CHECK 23514: evidence_span en raíz y anidado en exercise_versions.prompt_payload
    const draftLvId = '10000000-0000-4000-8000-000000008801';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L01', 98, 'draft', 'Clean Draft', 'Borrador limpio', 'Resumen', 10, '{"sections":[]}'::jsonb
        )
      `,
      [draftLvId],
    );

    for (const badPrompt of [
      { evidence_span: 'fuga raíz' },
      { options: [{ id: 'a', text: 'A', evidence_span: 'fuga anidada' }] },
    ]) {
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.exercise_versions (
                exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
              )
              values (
                'A1-U01-L01-EX01', $1, 98, 'draft', 'reading_comprehension', $2::jsonb, 1
              )
            `,
            [draftLvId, JSON.stringify(badPrompt)],
          ),
        '23514',
      );
    }

    // CHECK 23514: tipo de ejercicio no soportado
    await expectPgErrorCode(
      () =>
        db.query(
          `
            insert into public.exercise_versions (
              exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
            )
            values (
              'A1-U01-L01-EX01', $1, 97, 'draft', 'free_speaking_ai', '{}'::jsonb, 1
            )
          `,
          [draftLvId],
        ),
      '23514',
    );

    // CHECK 23514: evidence_span en raíz y anidado en audit_logs.metadata
    for (const badMetadata of [
      { evidence_span: 'fuga raíz' },
      { detail: { evidence_span: 'fuga anidada' } },
    ]) {
      await expectPgErrorCode(
        () =>
          db.query(
            `
              insert into public.audit_logs (
                actor_user_id, action, entity_type, entity_id, lesson_id, metadata
              )
              values (
                $1, 'create_lesson_draft', 'lesson_version', $2, 'A1-U01-L01', $3::jsonb
              )
            `,
            [ADMIN_USER_ID, draftLvId, JSON.stringify(badMetadata)],
          ),
        '23514',
      );
    }
  });

  it('2. evalúa los 5 nuevos tipos y fill_in_the_blank con evidence_span (aciertos, fallos, feedback específico, normalización NBSP/apóstrofos y evidence_span_display)', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await seedPhase2TestLessonAsOwner(db);

    // --- (a) matching sin evidence_span: orden de claves arbitrario produce normalized_response canónico ---
    const matchPlainOk = await submitAsLearner(
      db,
      LEARNER_A_ID,
      MATCHING_PLAIN_EV_ID,
      { pairs: { L4: 'R3', L2: 'R1', L1: 'R2', L3: 'R4' } },
    );
    expect(matchPlainOk.is_correct).toBe(true);
    expect(matchPlainOk.outcome).toBe('correct');
    expect(matchPlainOk.score).toBe(2);
    expect(matchPlainOk.max_score).toBe(2);
    expect(matchPlainOk.normalized_response).toBe('L1=R2;L2=R1;L3=R4;L4=R3');
    expect(matchPlainOk.correct_answer_display).toBeNull();
    expect(matchPlainOk.evidence_span_display).toBeNull();
    expect(matchPlainOk.feedback_es).toContain('Emparejamiento perfecto');

    const matchPlainWrong = await submitAsLearner(
      db,
      LEARNER_A_ID,
      MATCHING_PLAIN_EV_ID,
      { pairs: { L1: 'R1', L2: 'R2', L3: 'R3', L4: 'R4' } },
    );
    expect(matchPlainWrong.is_correct).toBe(false);
    expect(matchPlainWrong.outcome).toBe('incorrect');
    expect(matchPlainWrong.score).toBe(0);
    expect(matchPlainWrong.normalized_response).toBe('L1=R1;L2=R2;L3=R3;L4=R4');
    expect(matchPlainWrong.correct_answer_display).toBeNull();
    expect(matchPlainWrong.evidence_span_display).toBeNull();

    // --- (b) matching con evidence_span: null al fallar, visible al acertar ---
    const matchEvWrong = await submitAsLearner(
      db,
      LEARNER_A_ID,
      MATCHING_EVIDENCE_EV_ID,
      { pairs: { L1: 'R1', L2: 'R2', L3: 'R3', L4: 'R4' } },
    );
    expect(matchEvWrong.is_correct).toBe(false);
    expect(matchEvWrong.evidence_span_display).toBeNull();

    const matchEvOk = await submitAsLearner(
      db,
      LEARNER_A_ID,
      MATCHING_EVIDENCE_EV_ID,
      { pairs: { L3: 'R1', L1: 'R3', L4: 'R2', L2: 'R4' } },
    );
    expect(matchEvOk.is_correct).toBe(true);
    expect(matchEvOk.normalized_response).toBe('L1=R3;L2=R4;L3=R1;L4=R2');
    expect(matchEvOk.correct_answer_display).toBeNull();
    expect(matchEvOk.evidence_span_display).toContain('Mateo = architect');

    // --- (c) sentence_transformation: NBSP, apóstrofo tipográfico, puntuación terminal y common_error_feedback ---
    const stOk = await submitAsLearner(
      db,
      LEARNER_A_ID,
      SENTENCE_TRANSFORM_EV_ID,
      { text: '\u00A0She\u00A0\u00A0isn\u2019t   a designer!!!\u00A0' },
    );
    expect(stOk.is_correct).toBe(true);
    expect(stOk.normalized_response).toBe("she isn't a designer");
    expect(stOk.correct_answer_display).toBe("She isn't a designer.");
    expect(stOk.evidence_span_display).toBeNull();

    const stCommonErr = await submitAsLearner(
      db,
      LEARNER_A_ID,
      SENTENCE_TRANSFORM_EV_ID,
      { text: '  She   no is a designer. ' },
    );
    expect(stCommonErr.is_correct).toBe(false);
    expect(stCommonErr.feedback_es).toContain("nunca usamos 'no is'");
    expect(stCommonErr.correct_answer_display).toBeNull();

    // --- (d) short_answer: variantes, common_error_feedback y fallback lower() con case_insensitive = false ---
    const saOk = await submitAsLearner(db, LEARNER_A_ID, SHORT_ANSWER_EV_ID, {
      text: '\u00A0No,\u00A0she\u00A0isn\u2019t.\u00A0',
    });
    expect(saOk.is_correct).toBe(true);
    expect(saOk.correct_answer_display).toBe("No, she isn't.");

    const saCommonErr = await submitAsLearner(
      db,
      LEARNER_A_ID,
      SHORT_ANSWER_EV_ID,
      { text: "No, Maria isn't." },
    );
    expect(saCommonErr.is_correct).toBe(false);
    expect(saCommonErr.feedback_es).toContain('pronombre');

    const saCaseErr = await submitAsLearner(
      db,
      LEARNER_A_ID,
      SHORT_ANSWER_CASE_EV_ID,
      { text: 'Yes, i am.' },
    );
    expect(saCaseErr.is_correct).toBe(false);
    expect(saCaseErr.normalized_response).toBe('Yes, i am');
    expect(saCaseErr.feedback_es).toContain("siempre va en mayúscula");

    // --- (e) reading_comprehension: distractor y evidence_span_display ---
    const rcWrong = await submitAsLearner(
      db,
      LEARNER_A_ID,
      READING_COMP_EV_ID,
      { selected_option_id: 'a' },
    );
    expect(rcWrong.is_correct).toBe(false);
    expect(rcWrong.feedback_es).toContain('Lucas (Post 3)');
    expect(rcWrong.correct_answer_display).toBeNull();
    expect(rcWrong.evidence_span_display).toBeNull();

    const rcOk = await submitAsLearner(db, LEARNER_A_ID, READING_COMP_EV_ID, {
      selected_option_id: 'b',
    });
    expect(rcOk.is_correct).toBe(true);
    expect(rcOk.correct_answer_display).toBe('He is an architect.');
    expect(rcOk.evidence_span_display).toContain("I'm an architect");

    // --- (f) true_false: sin feedback_by_distractor + evidence_span_display ---
    const tfWrong = await submitAsLearner(db, LEARNER_A_ID, TRUE_FALSE_EV_ID, {
      selected_option_id: 'true',
    });
    expect(tfWrong.is_correct).toBe(false);
    expect(tfWrong.feedback_es).toContain('negación del Post 2');
    expect(tfWrong.correct_answer_display).toBeNull();
    expect(tfWrong.evidence_span_display).toBeNull();

    const tfOk = await submitAsLearner(db, LEARNER_A_ID, TRUE_FALSE_EV_ID, {
      selected_option_id: 'false',
    });
    expect(tfOk.is_correct).toBe(true);
    expect(tfOk.correct_answer_display).toBe('False');
    expect(tfOk.evidence_span_display).toContain("I'm not a teacher");

    // --- (g) fill_in_the_blank con evidence_span (como A1-U01-L04-EX06) ---
    const fitbEvWrong = await submitAsLearner(
      db,
      LEARNER_A_ID,
      FITB_EVIDENCE_EV_ID,
      { text: 'a doctor' },
    );
    expect(fitbEvWrong.is_correct).toBe(false);
    expect(fitbEvWrong.feedback_es).toContain("El artículo 'a' ya está escrito");
    expect(fitbEvWrong.evidence_span_display).toBeNull();

    const fitbEvOk = await submitAsLearner(
      db,
      LEARNER_A_ID,
      FITB_EVIDENCE_EV_ID,
      { text: '\u00A0DOCTOR\u00A0' },
    );
    expect(fitbEvOk.is_correct).toBe(true);
    expect(fitbEvOk.correct_answer_display).toBe('doctor');
    expect(fitbEvOk.evidence_span_display).toContain("I'm a doctor");
  });

  it('3. delega submit_review_attempt sobre un ítem vinculado a matching sin doble conteo', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await seedPhase2TestLessonAsOwner(db);

    const reviewItemId = 'REV-A1-U01-L99-MATCH';
    await db.query(
      `
        insert into public.review_items (
          id, unit_id, lesson_id, target_type, target_ref, linked_exercise_id, title_es, rationale_es, status
        )
        values (
          $1, 'A1-U01', $2, 'vocabulary_item', 'VOC-A1-01', 'A1-U01-L99-EX02',
          'Emparejar personas y profesiones', 'Repaso de lectura con matching.', 'published'
        )
      `,
      [reviewItemId, TEST_LESSON_ID],
    );

    await db.query(
      `
        insert into public.user_review_schedule (
          user_id, review_item_id, last_result, consecutive_successes, had_recent_error,
          interval_days, due_at, last_reviewed_at, last_attempt_id, review_count, error_count
        )
        values (
          $1, $2, 'scheduled', 0, false, 0, now() - interval '5 minutes', null, null, 0, 0
        )
      `,
      [LEARNER_A_ID, reviewItemId],
    );

    // 1. Fallo en repaso de matching: review_count = 1, error_count = 1 (sin doble conteo por trigger)
    const wrongReview = await submitReviewAsLearner(
      db,
      LEARNER_A_ID,
      reviewItemId,
      { pairs: { L1: 'R1', L2: 'R2', L3: 'R3', L4: 'R4' } },
    );
    expect(wrongReview.attempt.is_correct).toBe(false);
    expect(wrongReview.attempt.evidence_span_display).toBeNull();
    expect(wrongReview.schedule.last_result).toBe('incorrect');
    expect(wrongReview.schedule.review_count).toBe(1);
    expect(wrongReview.schedule.error_count).toBe(1);
    expect(wrongReview.schedule.interval_days).toBe(0);

    // 2. Acierto posterior: review_count = 2, error_count = 1, interval_days = 1, evidence_span_display visible
    const okReview = await submitReviewAsLearner(
      db,
      LEARNER_A_ID,
      reviewItemId,
      { pairs: { L4: 'R2', L2: 'R4', L1: 'R3', L3: 'R1' } },
    );
    expect(okReview.attempt.is_correct).toBe(true);
    expect(okReview.attempt.normalized_response).toBe('L1=R3;L2=R4;L3=R1;L4=R2');
    expect(okReview.attempt.correct_answer_display).toBeNull();
    expect(okReview.attempt.evidence_span_display).toContain('Mateo = architect');
    expect(okReview.schedule.last_result).toBe('correct');
    expect(okReview.schedule.consecutive_successes).toBe(1);
    expect(okReview.schedule.had_recent_error).toBe(false);
    expect(okReview.schedule.interval_days).toBe(1);
    expect(okReview.schedule.review_count).toBe(2);
    expect(okReview.schedule.error_count).toBe(1);
  });

  it('4. bloquea todos los vectores de abuso (matching, coerción booleana, NBSP, expected_pairs corrupto -> P0001 y auth -> 42501) con 0 filas insertadas', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await seedPhase2TestLessonAsOwner(db);

    const initialAttempts = await countAttemptsAsOwner(db);

    // (a) Vectores de abuso en matching -> 22023
    const badMatchingPayloads: unknown[] = [
      { pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' }, padding: 'x' },
      { pairs: { L1: 123, L2: 'R1', L3: 'R4', L4: 'R3' } },
      { pairs: { L1: true, L2: 'R1', L3: 'R4', L4: 'R3' } },
      { pairs: { L1: null, L2: 'R1', L3: 'R4', L4: 'R3' } },
      { pairs: {} },
      { pairs: { L1: 'R2', L2: 'R1', L3: 'R4' } }, // left_id faltante
      { pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L9: 'R3' } }, // left_id desconocido
      { pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R9' } }, // right_id desconocido
      { pairs: { L1: 'R1', L2: 'R1', L3: 'R1', L4: 'R1' } }, // right_id duplicado
      { pairs: { '': 'R2', L2: 'R1', L3: 'R4', L4: 'R3' } }, // clave vacía
      { pairs: { L1: '', L2: 'R1', L3: 'R4', L4: 'R3' } }, // valor vacío
      { pairs: { ['L'.repeat(101)]: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' } }, // clave > 100
      { pairs: { L1: 'R'.repeat(101), L2: 'R1', L3: 'R4', L4: 'R3' } }, // valor > 100
      { pairs: ['L1', 'R2'] }, // array en vez de object
    ];

    for (const payload of badMatchingPayloads) {
      await expectPgErrorCode(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(
              'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
              [MATCHING_PLAIN_EV_ID, JSON.stringify(payload)],
            ),
          ),
        '22023',
      );
    }

    // (b) Coerción booleana en true_false -> 22023
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [TRUE_FALSE_EV_ID, JSON.stringify({ selected_option_id: true })],
          ),
        ),
      '22023',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              TRUE_FALSE_EV_ID,
              JSON.stringify({ selected_option_id: 'false', extra: 'x' }),
            ],
          ),
        ),
      '22023',
    );

    // (c) Texto solo NBSP, >500 chars o clave extra en sentence_transformation y short_answer -> 22023
    for (const evId of [SENTENCE_TRANSFORM_EV_ID, SHORT_ANSWER_EV_ID]) {
      for (const badTextPayload of [
        { text: '\u00A0  \u00A0' },
        { text: 'a'.repeat(501) },
        { text: 'valid', extra: true },
        { text: 123 },
      ]) {
        await expectPgErrorCode(
          () =>
            asAuthenticated(db, LEARNER_A_ID, (tx) =>
              tx.query(
                'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
                [evId, JSON.stringify(badTextPayload)],
              ),
            ),
          '22023',
        );
      }
    }

    // (d) expected_pairs corrupto en servidor -> P0001 (nunca 22023 ni v_is_correct NULL)
    const corruptCases: Array<{ id: string; sortOrder: number; spec: unknown }> = [
      {
        id: '20000000-0000-4000-8000-000000009991',
        sortOrder: 91,
        spec: {
          exercise_type: 'matching',
          expected_pairs: null,
          feedback_correct_es: 'ok',
          feedback_incorrect_es: 'no',
          explanation_es: 'exp',
          example_en: 'ex',
        },
      },
      {
        id: '20000000-0000-4000-8000-000000009992',
        sortOrder: 92,
        spec: {
          exercise_type: 'matching',
          expected_pairs: ['L1', 'R1'],
          feedback_correct_es: 'ok',
          feedback_incorrect_es: 'no',
          explanation_es: 'exp',
          example_en: 'ex',
        },
      },
      {
        id: '20000000-0000-4000-8000-000000009993',
        sortOrder: 93,
        spec: {
          exercise_type: 'matching',
          feedback_correct_es: 'ok',
          feedback_incorrect_es: 'no',
          explanation_es: 'exp',
          example_en: 'ex',
        },
      },
    ];

    for (const c of corruptCases) {
      const exId = `A1-U01-L99-EX${c.sortOrder}`;
      await db.query(
        'insert into public.exercises (id, lesson_id, sort_order) values ($1, $2, $3)',
        [exId, TEST_LESSON_ID, c.sortOrder],
      );
      await db.query(
        `
          insert into public.exercise_versions (
            id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
          )
          values (
            $1, $2, $3, 1, 'published', 'matching',
            '{"left_items":[{"id":"L1","text":"I"},{"id":"L2","text":"She"}],"right_items":[{"id":"R1","text":"a"},{"id":"R2","text":"b"}]}'::jsonb,
            1
          )
        `,
        [c.id, exId, TEST_LESSON_VERSION_ID],
      );
      await db.query(
        'insert into public.exercise_answer_keys (exercise_version_id, answer_spec) values ($1, $2::jsonb)',
        [c.id, JSON.stringify(c.spec)],
      );

      await expectPgErrorCode(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(
              'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
              [c.id, JSON.stringify({ pairs: { L1: 'R1', L2: 'R2' } })],
            ),
          ),
        'P0001',
      );
    }

    // (e) anon y authenticated con auth.uid() IS NULL -> 42501
    await expectPgErrorCode(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              MATCHING_PLAIN_EV_ID,
              JSON.stringify({
                pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' },
              }),
            ],
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              MATCHING_PLAIN_EV_ID,
              JSON.stringify({
                pairs: { L1: 'R2', L2: 'R1', L3: 'R4', L4: 'R3' },
              }),
            ],
          ),
        ),
      '42501',
    );

    expect(await countAttemptsAsOwner(db)).toBe(initialAttempts);
  });

  it('5. mantiene sin regresiones los 6 ejercicios sembrados de A1-U01-L01', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    const seededSubmissions: ReadonlyArray<{
      readonly id: string;
      readonly payload: unknown;
    }> = [
      { id: L01_EX01_VERSION_ID, payload: { selected_option_id: 'b' } },
      { id: L01_EX02_VERSION_ID, payload: { selected_option_id: 'c' } },
      { id: L01_EX03_VERSION_ID, payload: { text: "I'm" } },
      { id: L01_EX04_VERSION_ID, payload: { text: 'from' } },
      {
        id: L01_EX05_VERSION_ID,
        payload: { ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'] },
      },
      {
        id: L01_EX06_VERSION_ID,
        payload: { ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'] },
      },
    ];

    for (const item of seededSubmissions) {
      const res = await submitAsLearner(db, LEARNER_A_ID, item.id, item.payload);
      expect(res.is_correct).toBe(true);
      expect(res.evidence_span_display).toBeNull();
      expect(res.correct_answer_display).not.toBeNull();
    }
  });
});
