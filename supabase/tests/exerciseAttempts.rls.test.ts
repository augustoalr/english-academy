import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { normalizeExerciseText } from '../../src/domain/answerNormalization.ts';
import {
  findForbiddenPublicCurriculumKeys,
  type NormalizationRules,
} from '../../src/domain/curriculumSchema.ts';
import {
  SubmitAttemptResponseSchema,
  type SubmitAttemptResponse,
} from '../../src/domain/exerciseAttempt.ts';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const LEARNER_A_ID = '11111111-1111-4111-8111-111111111111';
const LEARNER_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

const EX01_VERSION_ID = '20000000-0000-4000-8000-000000000101';
const EX02_VERSION_ID = '20000000-0000-4000-8000-000000000102';
const EX03_VERSION_ID = '20000000-0000-4000-8000-000000000103';
const EX04_VERSION_ID = '20000000-0000-4000-8000-000000000104';
const EX05_VERSION_ID = '20000000-0000-4000-8000-000000000105';
const EX06_VERSION_ID = '20000000-0000-4000-8000-000000000106';
const LESSON_V1_ID = '10000000-0000-4000-8000-000000000101';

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

  -- Replica de pg_default_acl de Supabase real: toda tabla, secuencia y funcion nueva
  -- en public recibe GRANT ALL automatico a anon y authenticated si la migracion no lo revoca.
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

async function countAttemptsAsOwner(db: PGlite): Promise<number> {
  const res = await db.query<{ count: string }>(
    'select count(*)::text as count from public.exercise_attempts',
  );
  return Number(res.rows[0]?.count ?? '0');
}

describe('T-05 Motor de normalización y validación de respuestas en servidor (3 tipos)', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS, índices, CHECK de coherencia y privilegios mínimos en exercise_attempts y funciones', async () => {
    const rlsRes = await db.query<{ relrowsecurity: boolean }>(`
      select c.relrowsecurity
      from pg_class as c
      join pg_namespace as n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relname = 'exercise_attempts'
    `);
    expect(rlsRes.rows).toEqual([{ relrowsecurity: true }]);

    const indexesRes = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename = 'exercise_attempts'
    `);
    const indexNames = indexesRes.rows.map((r) => r.indexname);
    for (const expectedIndex of [
      'idx_exercise_attempts_user_submitted',
      'idx_exercise_attempts_user_lesson_version',
      'idx_exercise_attempts_lesson_id',
      'idx_exercise_attempts_lesson_version_id',
      'idx_exercise_attempts_exercise_id',
      'idx_exercise_attempts_exercise_version_id',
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
        has_table_privilege('anon', 'public.exercise_attempts', 'SELECT') as anon_sel,
        has_table_privilege('anon', 'public.exercise_attempts', 'INSERT') as anon_ins,
        has_table_privilege('anon', 'public.exercise_attempts', 'UPDATE') as anon_upd,
        has_table_privilege('anon', 'public.exercise_attempts', 'DELETE') as anon_del,
        has_table_privilege('authenticated', 'public.exercise_attempts', 'SELECT') as auth_sel,
        has_table_privilege('authenticated', 'public.exercise_attempts', 'INSERT') as auth_ins,
        has_table_privilege('authenticated', 'public.exercise_attempts', 'UPDATE') as auth_upd,
        has_table_privilege('authenticated', 'public.exercise_attempts', 'DELETE') as auth_del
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
      anon_submit: boolean;
      auth_submit: boolean;
      anon_norm: boolean;
      auth_norm: boolean;
    }>(`
      select
        has_function_privilege('anon', 'public.submit_exercise_attempt(uuid, jsonb)', 'EXECUTE') as anon_submit,
        has_function_privilege('authenticated', 'public.submit_exercise_attempt(uuid, jsonb)', 'EXECUTE') as auth_submit,
        has_function_privilege('anon', 'private.normalize_exercise_text(text, jsonb)', 'EXECUTE') as anon_norm,
        has_function_privilege('authenticated', 'private.normalize_exercise_text(text, jsonb)', 'EXECUTE') as auth_norm
    `);
    expect(fnPrivs.rows).toEqual([
      {
        anon_submit: false,
        auth_submit: true,
        anon_norm: false,
        auth_norm: false,
      },
    ]);

    // CHECK coherencia is_correct / outcome y score <= max_score
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await expectPgErrorCode(
      () =>
        db.query(
          `
            insert into public.exercise_attempts (
              user_id, lesson_id, lesson_version_id, exercise_id, exercise_version_id,
              content_version, raw_response, normalized_response, is_correct, outcome,
              score, max_score, feedback_es
            )
            values (
              $1, 'A1-U01-L01', $2, 'A1-U01-L01-EX01', $3,
              1, '{"selected_option_id":"b"}'::jsonb, 'b', true, 'incorrect',
              1, 1, 'Inconsistente'
            )
          `,
          [LEARNER_A_ID, LESSON_V1_ID, EX01_VERSION_ID],
        ),
      '23514',
    );
    await expectPgErrorCode(
      () =>
        db.query(
          `
            insert into public.exercise_attempts (
              user_id, lesson_id, lesson_version_id, exercise_id, exercise_version_id,
              content_version, raw_response, normalized_response, is_correct, outcome,
              score, max_score, feedback_es
            )
            values (
              $1, 'A1-U01-L01', $2, 'A1-U01-L01-EX01', $3,
              1, '{"selected_option_id":"b"}'::jsonb, 'b', true, 'correct',
              2, 1, 'Puntaje inválido'
            )
          `,
          [LEARNER_A_ID, LESSON_V1_ID, EX01_VERSION_ID],
        ),
      '23514',
    );
  });

  it('2. paridad exacta SQL <-> TS en private.normalize_exercise_text cubriendo los 6 booleanos', async () => {
    const cases: ReadonlyArray<{
      readonly label: string;
      readonly input: string;
      readonly rules: NormalizationRules;
    }> = [
      {
        label: 'NFC con e + acento combinado (true)',
        input: 'cafe\u0301',
        rules: {
          unicode_nfc: true,
          trim_whitespace: false,
          collapse_internal_whitespace: false,
          case_insensitive: false,
          normalize_typographic_apostrophe: false,
          strip_terminal_punctuation: false,
        },
      },
      {
        label: 'NFC desactivado preserva forma descompuesta',
        input: 'cafe\u0301',
        rules: {
          unicode_nfc: false,
          trim_whitespace: false,
          collapse_internal_whitespace: false,
          case_insensitive: false,
          normalize_typographic_apostrophe: false,
          strip_terminal_punctuation: false,
        },
      },
      {
        label: 'NBSP, tab, newline, cr, ff, vt y preservación de letra v',
        input: '\u00A0\t\nGood\u00A0\u00A0\t\r\f\v evening,\u00A0very   well\u00A0',
        rules: {
          unicode_nfc: true,
          trim_whitespace: true,
          collapse_internal_whitespace: true,
          case_insensitive: false,
          normalize_typographic_apostrophe: true,
          strip_terminal_punctuation: false,
        },
      },
      {
        label: 'apóstrofos tipográficos U+2019, U+2018 y backtick',
        input: '\u00A0I\u2019m\u00A0\u2018Elena\u2019\tI`m\n',
        rules: {
          unicode_nfc: true,
          trim_whitespace: true,
          collapse_internal_whitespace: true,
          case_insensitive: true,
          normalize_typographic_apostrophe: true,
          strip_terminal_punctuation: false,
        },
      },
      {
        label: 'strip_terminal_punctuation con re-trim y caso extremo solo puntuación',
        input: '\u00A0Hello   world\u00A0!!!\u00A0',
        rules: {
          unicode_nfc: true,
          trim_whitespace: true,
          collapse_internal_whitespace: true,
          case_insensitive: true,
          normalize_typographic_apostrophe: true,
          strip_terminal_punctuation: true,
        },
      },
      {
        label: 'strip_terminal_punctuation deja cadena vacía en "..."',
        input: '\u00A0...\u00A0',
        rules: {
          unicode_nfc: true,
          trim_whitespace: true,
          collapse_internal_whitespace: true,
          case_insensitive: true,
          normalize_typographic_apostrophe: true,
          strip_terminal_punctuation: true,
        },
      },
      {
        label: 'case_insensitive false preserva mayúsculas',
        input: 'Hello, my name is Daniel.',
        rules: {
          unicode_nfc: true,
          trim_whitespace: true,
          collapse_internal_whitespace: true,
          case_insensitive: false,
          normalize_typographic_apostrophe: true,
          strip_terminal_punctuation: false,
        },
      },
    ];

    for (const testCase of cases) {
      const sqlRes = await db.query<{ normalized: string }>(
        'select private.normalize_exercise_text($1::text, $2::jsonb) as normalized',
        [testCase.input, JSON.stringify(testCase.rules)],
      );
      const expectedTs = normalizeExerciseText(testCase.input, testCase.rules);
      expect(sqlRes.rows[0]?.normalized, testCase.label).toBe(expectedTs);
    }
  });

  it('3. evalúa los 6 ejercicios sembrados (aciertos, variantes, errores comunes y rechazos 22023) y un fill_in_the_blank case-sensitive', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    // --- EX01 & EX02 (multiple_choice) ---
    const ex01Correct = await submitAsLearner(db, LEARNER_A_ID, EX01_VERSION_ID, {
      selected_option_id: 'b',
    });
    expect(ex01Correct.is_correct).toBe(true);
    expect(ex01Correct.outcome).toBe('correct');
    expect(ex01Correct.score).toBe(1);
    expect(ex01Correct.max_score).toBe(1);
    expect(ex01Correct.normalized_response).toBe('b');
    expect(ex01Correct.correct_answer_display).toBe('Good evening, everyone!');

    const ex01Distractor = await submitAsLearner(
      db,
      LEARNER_A_ID,
      EX01_VERSION_ID,
      { selected_option_id: 'a' },
    );
    expect(ex01Distractor.is_correct).toBe(false);
    expect(ex01Distractor.outcome).toBe('incorrect');
    expect(ex01Distractor.score).toBe(0);
    expect(ex01Distractor.feedback_es).toContain("'Good night' es una despedida");
    expect(ex01Distractor.correct_answer_display).toBeNull();

    const ex02Correct = await submitAsLearner(db, LEARNER_A_ID, EX02_VERSION_ID, {
      selected_option_id: 'c',
    });
    expect(ex02Correct.is_correct).toBe(true);
    expect(ex02Correct.normalized_response).toBe('c');

    const countBeforeMcInvalid = await countAttemptsAsOwner(db);
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [EX01_VERSION_ID, JSON.stringify({ selected_option_id: 'z' })],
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
              EX01_VERSION_ID,
              JSON.stringify({ selected_option_id: 'b', padding: 'x' }),
            ],
          ),
        ),
      '22023',
    );
    expect(await countAttemptsAsOwner(db)).toBe(countBeforeMcInvalid);

    // --- EX03 & EX04 (fill_in_the_blank) ---
    for (const variant of ['\u00A0I\u2019m\u00A0', 'i am', "my\u00A0\u00A0name's"]) {
      const res = await submitAsLearner(db, LEARNER_A_ID, EX03_VERSION_ID, {
        text: variant,
      });
      expect(res.is_correct, `EX03 variant: ${variant}`).toBe(true);
      expect(res.correct_answer_display).toBe("I'm");
    }

    const ex03ErrAm = await submitAsLearner(db, LEARNER_A_ID, EX03_VERSION_ID, {
      text: '  AM  ',
    });
    expect(ex03ErrAm.is_correct).toBe(false);
    expect(ex03ErrAm.feedback_es).toContain("Falta el pronombre sujeto 'I'");
    expect(ex03ErrAm.correct_answer_display).toBeNull();

    const ex03ErrIm = await submitAsLearner(db, LEARNER_A_ID, EX03_VERSION_ID, {
      text: 'im',
    });
    expect(ex03ErrIm.is_correct).toBe(false);
    expect(ex03ErrIm.feedback_es).toContain('Falta el apóstrofo');

    const ex03ErrIIs = await submitAsLearner(db, LEARNER_A_ID, EX03_VERSION_ID, {
      text: 'I   is',
    });
    expect(ex03ErrIIs.is_correct).toBe(false);
    expect(ex03ErrIIs.feedback_es).toContain("siempre usamos 'am'");

    const ex04Correct = await submitAsLearner(db, LEARNER_A_ID, EX04_VERSION_ID, {
      text: '\u00A0FROM\u00A0',
    });
    expect(ex04Correct.is_correct).toBe(true);
    expect(ex04Correct.normalized_response).toBe('from');

    const ex04ErrOf = await submitAsLearner(db, LEARNER_A_ID, EX04_VERSION_ID, {
      text: 'of',
    });
    expect(ex04ErrOf.is_correct).toBe(false);
    expect(ex04ErrOf.feedback_es).toContain("siempre usamos 'from'");

    const ex04ErrIn = await submitAsLearner(db, LEARNER_A_ID, EX04_VERSION_ID, {
      text: 'in',
    });
    expect(ex04ErrIn.is_correct).toBe(false);
    expect(ex04ErrIn.feedback_es).toContain("'in' indica ubicación actual");

    const countBeforeFillInvalid = await countAttemptsAsOwner(db);
    for (const badPayload of [
      { text: '   \u00A0\t\n  ' },
      { text: 'a'.repeat(501) },
      { text: "I'm", extra: 'nope' },
    ]) {
      await expectPgErrorCode(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(
              'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
              [EX03_VERSION_ID, JSON.stringify(badPayload)],
            ),
          ),
        '22023',
      );
    }
    expect(await countAttemptsAsOwner(db)).toBe(countBeforeFillInvalid);

    // Ejercicio temporal fill_in_the_blank publicado con case_insensitive: false
    const tempCaseExerciseVersionId = '20000000-0000-4000-8000-000000000199';
    await db.query(`
      insert into public.exercises (id, lesson_id, sort_order)
      values ('A1-U01-L01-EX99', 'A1-U01-L01', 99)
    `);
    await db.query(
      `
        insert into public.exercise_versions (
          id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          $1, 'A1-U01-L01-EX99', $2, 1, 'published', 'fill_in_the_blank',
          $3::jsonb, 1
        )
      `,
      [
        tempCaseExerciseVersionId,
        LESSON_V1_ID,
        JSON.stringify({
          exercise_id: 'A1-U01-L01-EX99',
          type: 'fill_in_the_blank',
          mvp_slice_compatible: true,
          instruction_es: 'Escribe el pronombre sujeto en mayúscula.',
          prompt: 'Completa con el pronombre correcto:',
          stimulus: '___ am Elena.',
          input_hint_es: 'Respeta la mayúscula.',
          skill_tags: ['grammar'],
          grammar_tags: ['GRM-A1-01'],
          vocabulary_tags: ['VOC-A1-01'],
          difficulty: 'easy',
          points: 1,
          content_version: 1,
        }),
      ],
    );
    await db.query(
      `
        insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
        values ($1, $2::jsonb)
      `,
      [
        tempCaseExerciseVersionId,
        JSON.stringify({
          exercise_type: 'fill_in_the_blank',
          expected_answer: 'I',
          accepted_answers: ['I'],
          normalization_rules: {
            unicode_nfc: true,
            trim_whitespace: true,
            collapse_internal_whitespace: true,
            case_insensitive: false,
            normalize_typographic_apostrophe: false,
            strip_terminal_punctuation: false,
          },
          feedback_correct_es: '¡Correcto! I siempre va en mayúscula.',
          feedback_incorrect_es: "Recuerda escribir 'I' siempre en mayúscula.",
          common_error_feedback: {
            i: "El pronombre 'I' siempre se escribe con mayúscula en inglés.",
          },
          explanation_es: "En inglés, el pronombre personal 'I' siempre lleva mayúscula.",
          example_en: 'I am from Mexico.',
          review_status: 'verified_independently_draft',
        }),
      ],
    );

    const caseSensitiveWrong = await submitAsLearner(
      db,
      LEARNER_A_ID,
      tempCaseExerciseVersionId,
      { text: 'i' },
    );
    expect(caseSensitiveWrong.is_correct).toBe(false);
    expect(caseSensitiveWrong.outcome).toBe('incorrect');
    expect(caseSensitiveWrong.normalized_response).toBe('i');
    expect(caseSensitiveWrong.feedback_es).toContain('siempre se escribe con mayúscula');
    expect(caseSensitiveWrong.correct_answer_display).toBeNull();

    // --- EX05 & EX06 (word_ordering) ---
    const ex05Correct = await submitAsLearner(db, LEARNER_A_ID, EX05_VERSION_ID, {
      ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
    });
    expect(ex05Correct.is_correct).toBe(true);
    expect(ex05Correct.normalized_response).toBe('Hello, my name is Daniel.');
    expect(ex05Correct.correct_answer_display).toBe('Hello, my name is Daniel.');

    const ex05WrongOrder = await submitAsLearner(
      db,
      LEARNER_A_ID,
      EX05_VERSION_ID,
      { ordered_tokens: ['my', 'Hello,', 'name', 'is', 'Daniel.'] },
    );
    expect(ex05WrongOrder.is_correct).toBe(false);
    expect(ex05WrongOrder.outcome).toBe('incorrect');
    expect(ex05WrongOrder.feedback_es).toContain('Revisa el orden');
    expect(ex05WrongOrder.correct_answer_display).toBeNull();

    const ex06Correct = await submitAsLearner(db, LEARNER_A_ID, EX06_VERSION_ID, {
      ordered_tokens: ['Nice', 'to', 'meet', 'you,', 'too.'],
    });
    expect(ex06Correct.is_correct).toBe(true);
    expect(ex06Correct.normalized_response).toBe('Nice to meet you, too.');

    const countBeforeOrderInvalid = await countAttemptsAsOwner(db);
    for (const badOrderPayload of [
      { ordered_tokens: ['hello,', 'my', 'name', 'is', 'Daniel.'] },
      { ordered_tokens: ['Hello,', 'Hello,', 'my', 'name', 'is'] },
      { ordered_tokens: ['Hello,', 'my', 'name', 'is'] },
      { ordered_tokens: ['Hello, my', 'name', 'is', 'Daniel.'] },
      { ordered_tokens: [123, 'my', 'name', 'is', 'Daniel.'] },
      { ordered_tokens: [null, 'my', 'name', 'is', 'Daniel.'] },
      {
        ordered_tokens: ['Hello,', 'my', 'name', 'is', 'Daniel.'],
        extra: true,
      },
    ]) {
      await expectPgErrorCode(
        () =>
          asAuthenticated(db, LEARNER_A_ID, (tx) =>
            tx.query(
              'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
              [EX05_VERSION_ID, JSON.stringify(badOrderPayload)],
            ),
          ),
        '22023',
      );
    }
    expect(await countAttemptsAsOwner(db)).toBe(countBeforeOrderInvalid);
  });

  it('4. persiste raw_response, normalized_response, score, content_version y user_id = auth.uid() sin filtrar claves', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');

    const response = await submitAsLearner(db, LEARNER_A_ID, EX03_VERSION_ID, {
      text: '\u00A0I\u2019m\u00A0',
    });

    const rows = await db.query<{
      id: string;
      user_id: string;
      lesson_id: string;
      lesson_version_id: string;
      exercise_id: string;
      exercise_version_id: string;
      content_version: number;
      raw_response: unknown;
      normalized_response: string;
      is_correct: boolean;
      outcome: string;
      score: number;
      max_score: number;
      feedback_es: string;
    }>(
      `
        select
          id, user_id, lesson_id, lesson_version_id, exercise_id, exercise_version_id,
          content_version, raw_response, normalized_response, is_correct, outcome,
          score, max_score, feedback_es
        from public.exercise_attempts
        where id = $1
      `,
      [response.attempt_id],
    );

    expect(rows.rows).toHaveLength(1);
    const saved = rows.rows[0]!;
    expect(saved.user_id).toBe(LEARNER_A_ID);
    expect(saved.lesson_id).toBe('A1-U01-L01');
    expect(saved.lesson_version_id).toBe(LESSON_V1_ID);
    expect(saved.exercise_id).toBe('A1-U01-L01-EX03');
    expect(saved.exercise_version_id).toBe(EX03_VERSION_ID);
    expect(saved.content_version).toBe(1);
    expect(saved.raw_response).toEqual({ text: '\u00A0I\u2019m\u00A0' });
    expect(saved.normalized_response).toBe("i'm");
    expect(saved.is_correct).toBe(true);
    expect(saved.outcome).toBe('correct');
    expect(saved.score).toBe(1);
    expect(saved.max_score).toBe(1);
    expect(saved.feedback_es).toBe(response.feedback_es);
  });

  it('5. aplica seguridad y aislamiento: anon/sin uid -> 42501, aislamiento A vs B, admin solo lectura, sin escritura directa y versiones no disponibles -> P0002', async () => {
    await createAuthUser(db, LEARNER_A_ID, 'Estudiante A');
    await createAuthUser(db, LEARNER_B_ID, 'Estudiante B');
    await createAuthUser(db, ADMIN_USER_ID, 'Admin Académico');
    await grantRoleAsOwner(db, ADMIN_USER_ID, 'admin');

    // (a) anon recibe 42501 en submit_exercise_attempt y en SELECT de exercise_attempts
    await expectPgErrorCode(
      () =>
        asAnon(db, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [EX01_VERSION_ID, JSON.stringify({ selected_option_id: 'b' })],
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () => asAnon(db, (tx) => tx.query('select * from public.exercise_attempts')),
      '42501',
    );

    // (b) authenticated con auth.uid() IS NULL recibe 42501 y 0 filas insertadas
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, null, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [EX01_VERSION_ID, JSON.stringify({ selected_option_id: 'b' })],
          ),
        ),
      '42501',
    );
    expect(await countAttemptsAsOwner(db)).toBe(0);

    // (c) Aislamiento entre Estudiante A y Estudiante B
    const attemptA = await submitAsLearner(db, LEARNER_A_ID, EX01_VERSION_ID, {
      selected_option_id: 'b',
    });
    const attemptB = await submitAsLearner(db, LEARNER_B_ID, EX01_VERSION_ID, {
      selected_option_id: 'a',
    });

    const aRows = await asAuthenticated(db, LEARNER_A_ID, (tx) =>
      tx.query<{ id: string; user_id: string }>(
        'select id, user_id from public.exercise_attempts',
      ),
    );
    expect(aRows.rows).toEqual([
      { id: attemptA.attempt_id, user_id: LEARNER_A_ID },
    ]);

    const bRows = await asAuthenticated(db, LEARNER_B_ID, (tx) =>
      tx.query<{ id: string; user_id: string }>(
        'select id, user_id from public.exercise_attempts',
      ),
    );
    expect(bRows.rows).toEqual([
      { id: attemptB.attempt_id, user_id: LEARNER_B_ID },
    ]);

    // (d) Escritura directa (INSERT/UPDATE/DELETE) bloqueada con 42501 para learner y admin
    for (const actorId of [LEARNER_A_ID, ADMIN_USER_ID]) {
      await expectPgErrorCode(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              `
                insert into public.exercise_attempts (
                  user_id, lesson_id, lesson_version_id, exercise_id, exercise_version_id,
                  content_version, raw_response, normalized_response, is_correct, outcome,
                  score, max_score, feedback_es
                )
                values (
                  $1, 'A1-U01-L01', $2, 'A1-U01-L01-EX01', $3,
                  1, '{"selected_option_id":"b"}'::jsonb, 'b', true, 'correct',
                  1, 1, 'Falsificado'
                )
              `,
              [actorId, LESSON_V1_ID, EX01_VERSION_ID],
            ),
          ),
        '42501',
      );
      await expectPgErrorCode(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query(
              'update public.exercise_attempts set score = 99 where id = $1',
              [attemptA.attempt_id],
            ),
          ),
        '42501',
      );
      await expectPgErrorCode(
        () =>
          asAuthenticated(db, actorId, (tx) =>
            tx.query('delete from public.exercise_attempts where id = $1', [
              attemptA.attempt_id,
            ]),
          ),
        '42501',
      );
    }

    // (e) Admin lee intentos de ambos estudiantes
    const adminRows = await asAuthenticated(db, ADMIN_USER_ID, (tx) =>
      tx.query<{ id: string }>(
        'select id from public.exercise_attempts order by user_id',
      ),
    );
    expect(adminRows.rows.map((r) => r.id)).toEqual([
      attemptA.attempt_id,
      attemptB.attempt_id,
    ]);

    // (f) Versiones inexistentes, draft, retired o desincronizadas -> P0002 sin filtrar claves
    // Inexistente
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [
              '99999999-9999-4999-8999-999999999999',
              JSON.stringify({ selected_option_id: 'b' }),
            ],
          ),
        ),
      'P0002',
    );

    // Draft (v2 de A1-U01-L01)
    const draftLvId = '10000000-0000-4000-8000-000000000102';
    const draftEvId = '20000000-0000-4000-8000-000000000191';
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json
        )
        values (
          $1, 'A1-U01-L01', 2, 'draft', 'Draft v2', 'Borrador v2', 'Resumen', 15, '{"sections":[]}'::jsonb
        )
      `,
      [draftLvId],
    );
    await db.query(
      `
        insert into public.exercise_versions (
          id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          $1, 'A1-U01-L01-EX01', $2, 2, 'draft', 'multiple_choice',
          '{"options":[{"id":"a","text":"A"},{"id":"b","text":"B"}]}'::jsonb, 1
        )
      `,
      [draftEvId, draftLvId],
    );
    await db.query(
      `
        insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
        values ($1, '{"exercise_type":"multiple_choice","correct_option_id":"b","expected_answer":"B","accepted_answers":["b"],"feedback_correct_es":"ok","feedback_incorrect_es":"no","explanation_es":"exp","example_en":"ex"}'::jsonb)
      `,
      [draftEvId],
    );

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [draftEvId, JSON.stringify({ selected_option_id: 'b' })],
          ),
        ),
      'P0002',
    );

    // Desincronizada: lección L99 published pero current_published_version_id = null
    const desyncLvId = '10000000-0000-4000-8000-000000009901';
    const desyncEvId = '20000000-0000-4000-8000-000000009901';
    await db.query(`
      insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
      values ('A1-U01-L99', 'A1-U01', 99, null, 'published')
    `);
    await db.query(
      `
        insert into public.lesson_versions (
          id, lesson_id, version_number, status, title_en, title_es, summary_es, estimated_minutes, content_json, published_at
        )
        values (
          $1, 'A1-U01-L99', 1, 'published', 'Desync', 'Desincronizada', 'Resumen', 15, '{"sections":[]}'::jsonb, now()
        )
      `,
      [desyncLvId],
    );
    await db.query(`
      insert into public.exercises (id, lesson_id, sort_order)
      values ('A1-U01-L99-EX01', 'A1-U01-L99', 1)
    `);
    await db.query(
      `
        insert into public.exercise_versions (
          id, exercise_id, lesson_version_id, version_number, status, exercise_type, prompt_payload, points
        )
        values (
          $1, 'A1-U01-L99-EX01', $2, 1, 'published', 'multiple_choice',
          '{"options":[{"id":"a","text":"A"},{"id":"b","text":"B"}]}'::jsonb, 1
        )
      `,
      [desyncEvId, desyncLvId],
    );
    await db.query(
      `
        insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
        values ($1, '{"exercise_type":"multiple_choice","correct_option_id":"b","expected_answer":"B","accepted_answers":["b"],"feedback_correct_es":"ok","feedback_incorrect_es":"no","explanation_es":"exp","example_en":"ex"}'::jsonb)
      `,
      [desyncEvId],
    );

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [desyncEvId, JSON.stringify({ selected_option_id: 'b' })],
          ),
        ),
      'P0002',
    );

    // Retired (retirar EX02 v1 como dueño de BD)
    await db.query(
      `update public.exercise_versions set status = 'retired' where id = $1`,
      [EX02_VERSION_ID],
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, LEARNER_A_ID, (tx) =>
          tx.query(
            'select public.submit_exercise_attempt($1::uuid, $2::jsonb)',
            [EX02_VERSION_ID, JSON.stringify({ selected_option_id: 'c' })],
          ),
        ),
      'P0002',
    );
  });
});
