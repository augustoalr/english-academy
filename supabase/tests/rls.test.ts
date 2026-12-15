import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const STUDENT_A_ID = '11111111-1111-4111-8111-111111111111';
const STUDENT_B_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_USER_ID = '33333333-3333-4333-8333-333333333333';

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
  metadata: unknown = {},
): Promise<void> {
  if (metadata === null) {
    await db.query(
      'insert into auth.users (id, raw_user_meta_data) values ($1, null)',
      [userId],
    );
    return;
  }

  await db.query(
    'insert into auth.users (id, raw_user_meta_data) values ($1, $2::jsonb)',
    [userId, JSON.stringify(metadata)],
  );
}

async function grantRoleAsAdminOwner(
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
  expect.fail(`Expected PostgreSQL error code ${expectedCode}, but query succeeded`);
}

describe('T-02 Esquema inicial, triggers, mínimo privilegio y RLS', () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createMigratedDb();
  });

  afterEach(async () => {
    await db.close();
  });

  it('1. activa RLS en profiles, roles y user_roles, crea índices en FKs y omite columnas prohibidas en profiles', async () => {
    const rlsResult = await db.query<{
      relname: string;
      relrowsecurity: boolean;
    }>(`
      select c.relname, c.relrowsecurity
      from pg_class as c
      join pg_namespace as n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relname in ('profiles', 'roles', 'user_roles')
      order by c.relname
    `);

    expect(rlsResult.rows).toEqual([
      { relname: 'profiles', relrowsecurity: true },
      { relname: 'roles', relrowsecurity: true },
      { relname: 'user_roles', relrowsecurity: true },
    ]);

    const columnsResult = await db.query<{ column_name: string }>(`
      select column_name
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'profiles'
      order by column_name
    `);

    const columnNames = columnsResult.rows.map((row) => row.column_name);
    expect(columnNames).not.toContain('birth_date');
    expect(columnNames).not.toContain('date_of_birth');
    expect(columnNames).not.toContain('is_admin');
    expect(columnNames).toEqual([
      'created_at',
      'display_name',
      'id',
      'is_adult_confirmed',
      'preferred_locale',
      'updated_at',
    ]);

    const rolesResult = await db.query<{ code: string }>(
      'select code from public.roles order by code',
    );
    expect(rolesResult.rows.map((row) => row.code)).toEqual([
      'admin',
      'editor',
      'learner',
      'reviewer',
    ]);

    const indexesResult = await db.query<{ indexname: string }>(`
      select indexname
      from pg_indexes
      where schemaname = 'public'
        and tablename = 'user_roles'
      order by indexname
    `);
    const indexNames = indexesResult.rows.map((row) => row.indexname);
    expect(indexNames).toContain('idx_user_roles_role_id');
    expect(indexNames).toContain('idx_user_roles_assigned_by');
  });

  it('2. trigger en auth.users crea profiles y asigna learner incluso con raw_user_meta_data vacío o malformado', async () => {
    const validUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
    const emptyMetaUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
    const nullMetaUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3';
    const malformedTypesUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4';
    const blankAndLongNameUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5';
    const whitespaceNameUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6';
    const nonObjectMetaUserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7';

    await createAuthUser(db, validUserId, {
      display_name: '  Ana García  ',
      is_adult_confirmed: true,
    });
    await createAuthUser(db, emptyMetaUserId, {});
    await createAuthUser(db, nullMetaUserId, null);
    await createAuthUser(db, malformedTypesUserId, {
      display_name: { nested: true },
      is_adult_confirmed: 'not-a-boolean',
    });
    await createAuthUser(db, blankAndLongNameUserId, {
      display_name: 'x'.repeat(150),
      is_adult_confirmed: 'true',
    });
    await createAuthUser(db, whitespaceNameUserId, {
      display_name: '   ',
      is_adult_confirmed: false,
    });
    await createAuthUser(db, nonObjectMetaUserId, ['unexpected-array']);

    const profilesResult = await db.query<{
      id: string;
      display_name: string | null;
      is_adult_confirmed: boolean;
      preferred_locale: string;
    }>(`
      select id, display_name, is_adult_confirmed, preferred_locale
      from public.profiles
      order by id
    `);

    expect(profilesResult.rows).toEqual([
      {
        id: validUserId,
        display_name: 'Ana García',
        is_adult_confirmed: true,
        preferred_locale: 'es',
      },
      {
        id: emptyMetaUserId,
        display_name: null,
        is_adult_confirmed: false,
        preferred_locale: 'es',
      },
      {
        id: nullMetaUserId,
        display_name: null,
        is_adult_confirmed: false,
        preferred_locale: 'es',
      },
      {
        id: malformedTypesUserId,
        display_name: null,
        is_adult_confirmed: false,
        preferred_locale: 'es',
      },
      {
        id: blankAndLongNameUserId,
        display_name: null,
        is_adult_confirmed: true,
        preferred_locale: 'es',
      },
      {
        id: whitespaceNameUserId,
        display_name: null,
        is_adult_confirmed: false,
        preferred_locale: 'es',
      },
      {
        id: nonObjectMetaUserId,
        display_name: null,
        is_adult_confirmed: false,
        preferred_locale: 'es',
      },
    ]);

    const rolesResult = await db.query<{ user_id: string; code: string }>(`
      select ur.user_id, r.code
      from public.user_roles as ur
      join public.roles as r on r.id = ur.role_id
      order by ur.user_id
    `);

    expect(rolesResult.rows).toEqual([
      { user_id: validUserId, code: 'learner' },
      { user_id: emptyMetaUserId, code: 'learner' },
      { user_id: nullMetaUserId, code: 'learner' },
      { user_id: malformedTypesUserId, code: 'learner' },
      { user_id: blankAndLongNameUserId, code: 'learner' },
      { user_id: whitespaceNameUserId, code: 'learner' },
      { user_id: nonObjectMetaUserId, code: 'learner' },
    ]);
  });

  it('3. estudiante A lee y actualiza su propio display_name (avanzando updated_at), pero NO ve ni actualiza el perfil de estudiante B', async () => {
    await createAuthUser(db, STUDENT_A_ID, {
      display_name: 'Estudiante A',
      is_adult_confirmed: true,
    });
    await createAuthUser(db, STUDENT_B_ID, {
      display_name: 'Estudiante B',
      is_adult_confirmed: true,
    });

    // Fija updated_at en el pasado como dueño para verificar determinísticamente el avance del trigger.
    await db.query(
      `
        update public.profiles
        set updated_at = now() - interval '10 minutes'
        where id = $1
      `,
      [STUDENT_A_ID],
    );

    const beforeResult = await db.query<{ updated_at: Date }>(
      'select updated_at from public.profiles where id = $1',
      [STUDENT_A_ID],
    );
    const beforeUpdatedAt = beforeResult.rows[0]?.updated_at;
    expect(beforeUpdatedAt).toBeInstanceOf(Date);

    // Lectura: solo ve su propio perfil.
    const visibleProfiles = await asAuthenticated(db, STUDENT_A_ID, async (tx) => {
      const result = await tx.query<{ id: string; display_name: string | null }>(
        'select id, display_name from public.profiles order by id',
      );
      return result.rows;
    });
    expect(visibleProfiles).toEqual([
      { id: STUDENT_A_ID, display_name: 'Estudiante A' },
    ]);

    // Actualización propia: permitida y el trigger actualiza updated_at.
    const updatedOwn = await asAuthenticated(db, STUDENT_A_ID, async (tx) => {
      const result = await tx.query<{
        id: string;
        display_name: string | null;
        updated_at: Date;
      }>(
        `
          update public.profiles
          set display_name = 'Estudiante A Actualizado'
          where id = $1
          returning id, display_name, updated_at
        `,
        [STUDENT_A_ID],
      );
      return result.rows;
    });

    expect(updatedOwn).toHaveLength(1);
    expect(updatedOwn[0]?.display_name).toBe('Estudiante A Actualizado');
    expect(updatedOwn[0]?.updated_at.getTime()).toBeGreaterThan(
      (beforeUpdatedAt as Date).getTime(),
    );

    // Intento de actualizar perfil de estudiante B: 0 filas afectadas y perfil de B intacto.
    const updatedOther = await asAuthenticated(db, STUDENT_A_ID, async (tx) => {
      const result = await tx.query<{ id: string }>(
        `
          update public.profiles
          set display_name = 'Hackeado'
          where id = $1
          returning id
        `,
        [STUDENT_B_ID],
      );
      return result.rows;
    });
    expect(updatedOther).toEqual([]);

    const studentBProfile = await db.query<{ display_name: string | null }>(
      'select display_name from public.profiles where id = $1',
      [STUDENT_B_ID],
    );
    expect(studentBProfile.rows[0]?.display_name).toBe('Estudiante B');
  });

  it('4. estudiante A NO puede insertar ni borrar en profiles, ni actualizar id, created_at o updated_at (42501)', async () => {
    await createAuthUser(db, STUDENT_A_ID, {
      display_name: 'Estudiante A',
      is_adult_confirmed: true,
    });

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(
            `insert into public.profiles (id, display_name) values ($1, 'Fake')`,
            ['44444444-4444-4444-8444-444444444444'],
          ),
        ),
      '42501',
    );

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query('delete from public.profiles where id = $1', [STUDENT_A_ID]),
        ),
      '42501',
    );

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query('update public.profiles set id = $1 where id = $1', [
            STUDENT_A_ID,
          ]),
        ),
      '42501',
    );

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(
            `update public.profiles set created_at = '2020-01-01T00:00:00Z' where id = $1`,
            [STUDENT_A_ID],
          ),
        ),
      '42501',
    );

    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(
            `update public.profiles set updated_at = '2020-01-01T00:00:00Z' where id = $1`,
            [STUDENT_A_ID],
          ),
        ),
      '42501',
    );
  });

  it('5. estudiante A lee solo su propio user_roles, NO ve los de estudiante B y no puede escribir en user_roles ni roles (42501)', async () => {
    await createAuthUser(db, STUDENT_A_ID, { display_name: 'Estudiante A' });
    await createAuthUser(db, STUDENT_B_ID, { display_name: 'Estudiante B' });

    const adminRoleRes = await db.query<{ id: number }>(
      `select id from public.roles where code = 'admin'`,
    );
    const adminRoleId = adminRoleRes.rows[0]?.id;
    expect(adminRoleId).toBeDefined();

    const visibleRoles = await asAuthenticated(db, STUDENT_A_ID, async (tx) => {
      const result = await tx.query<{ code: string }>(
        'select code from public.roles order by code',
      );
      return result.rows.map((row) => row.code);
    });
    expect(visibleRoles).toEqual(['admin', 'editor', 'learner', 'reviewer']);

    const visibleUserRoles = await asAuthenticated(
      db,
      STUDENT_A_ID,
      async (tx) => {
        const result = await tx.query<{ user_id: string; code: string }>(`
          select ur.user_id, r.code
          from public.user_roles as ur
          join public.roles as r on r.id = ur.role_id
          order by ur.user_id
        `);
        return result.rows;
      },
    );
    expect(visibleUserRoles).toEqual([
      { user_id: STUDENT_A_ID, code: 'learner' },
    ]);

    // Auto-asignarse admin -> 42501
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(
            'insert into public.user_roles (user_id, role_id) values ($1, $2)',
            [STUDENT_A_ID, adminRoleId],
          ),
        ),
      '42501',
    );

    // Actualizar su role_id -> 42501
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(
            'update public.user_roles set role_id = $1 where user_id = $2',
            [adminRoleId, STUDENT_A_ID],
          ),
        ),
      '42501',
    );

    // Borrar su rol -> 42501
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query('delete from public.user_roles where user_id = $1', [
            STUDENT_A_ID,
          ]),
        ),
      '42501',
    );

    // Escribir en catálogo roles -> 42501
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(
            `insert into public.roles (code, description) values ('admin', 'Dup')`,
          ),
        ),
      '42501',
    );
  });

  it('6. usuario admin (vía authenticated) lee profiles y user_roles de otros sin recursión (42P17), pero NO puede actualizar perfiles ajenos ni escribir en user_roles', async () => {
    await createAuthUser(db, STUDENT_A_ID, { display_name: 'Estudiante A' });
    await createAuthUser(db, STUDENT_B_ID, { display_name: 'Estudiante B' });
    await createAuthUser(db, ADMIN_USER_ID, { display_name: 'Admin' });
    await grantRoleAsAdminOwner(db, ADMIN_USER_ID, 'admin');

    const adminRoleRes = await db.query<{ id: number }>(
      `select id from public.roles where code = 'admin'`,
    );
    const adminRoleId = adminRoleRes.rows[0]?.id;

    // Lee todos los profiles sin recursión infinita
    const allProfiles = await asAuthenticated(db, ADMIN_USER_ID, async (tx) => {
      const result = await tx.query<{ id: string }>(
        'select id from public.profiles order by id',
      );
      return result.rows.map((row) => row.id);
    });
    expect(allProfiles).toEqual([STUDENT_A_ID, STUDENT_B_ID, ADMIN_USER_ID]);

    // Lee todos los user_roles sin recursión infinita (42P17)
    const allUserRoles = await asAuthenticated(db, ADMIN_USER_ID, async (tx) => {
      const result = await tx.query<{ user_id: string; code: string }>(`
        select ur.user_id, r.code
        from public.user_roles as ur
        join public.roles as r on r.id = ur.role_id
        order by ur.user_id, r.code
      `);
      return result.rows;
    });
    expect(allUserRoles).toEqual([
      { user_id: STUDENT_A_ID, code: 'learner' },
      { user_id: STUDENT_B_ID, code: 'learner' },
      { user_id: ADMIN_USER_ID, code: 'admin' },
      { user_id: ADMIN_USER_ID, code: 'learner' },
    ]);

    // Admin NO puede actualizar perfil de otro estudiante (0 filas)
    const updateOtherResult = await asAuthenticated(
      db,
      ADMIN_USER_ID,
      async (tx) => {
        const result = await tx.query<{ id: string }>(
          `
            update public.profiles
            set display_name = 'Editado por admin'
            where id = $1
            returning id
          `,
          [STUDENT_A_ID],
        );
        return result.rows;
      },
    );
    expect(updateOtherResult).toEqual([]);

    // Admin SÍ puede actualizar su propio perfil
    const updateSelfResult = await asAuthenticated(
      db,
      ADMIN_USER_ID,
      async (tx) => {
        const result = await tx.query<{ display_name: string | null }>(
          `
            update public.profiles
            set display_name = 'Admin Principal'
            where id = $1
            returning display_name
          `,
          [ADMIN_USER_ID],
        );
        return result.rows;
      },
    );
    expect(updateSelfResult).toEqual([{ display_name: 'Admin Principal' }]);

    // Admin vía cliente authenticated NO puede escribir directamente en user_roles (42501)
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query(
            'insert into public.user_roles (user_id, role_id) values ($1, $2)',
            [STUDENT_A_ID, adminRoleId],
          ),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, ADMIN_USER_ID, (tx) =>
          tx.query('delete from public.user_roles where user_id = $1', [
            STUDENT_A_ID,
          ]),
        ),
      '42501',
    );
  });

  it('7. rol anon tiene acceso 0 en profiles, roles y user_roles (42501), y ni anon ni authenticated tienen privilegios en roles_id_seq', async () => {
    await createAuthUser(db, STUDENT_A_ID, { display_name: 'Estudiante A' });

    await expectPgErrorCode(
      () => asAnon(db, (tx) => tx.query('select * from public.profiles')),
      '42501',
    );
    await expectPgErrorCode(
      () => asAnon(db, (tx) => tx.query('select * from public.roles')),
      '42501',
    );
    await expectPgErrorCode(
      () => asAnon(db, (tx) => tx.query('select * from public.user_roles')),
      '42501',
    );
    await expectPgErrorCode(
      () => asAnon(db, (tx) => tx.query('select private.is_admin()')),
      '42501',
    );

    // Ningún cliente tiene privilegios sobre la secuencia public.roles_id_seq
    const seqPrivs = await db.query<{
      anon_usage: boolean;
      anon_select: boolean;
      anon_update: boolean;
      auth_usage: boolean;
      auth_select: boolean;
      auth_update: boolean;
    }>(`
      select
        has_sequence_privilege('anon', 'public.roles_id_seq', 'USAGE') as anon_usage,
        has_sequence_privilege('anon', 'public.roles_id_seq', 'SELECT') as anon_select,
        has_sequence_privilege('anon', 'public.roles_id_seq', 'UPDATE') as anon_update,
        has_sequence_privilege('authenticated', 'public.roles_id_seq', 'USAGE') as auth_usage,
        has_sequence_privilege('authenticated', 'public.roles_id_seq', 'SELECT') as auth_select,
        has_sequence_privilege('authenticated', 'public.roles_id_seq', 'UPDATE') as auth_update
    `);

    expect(seqPrivs.rows).toEqual([
      {
        anon_usage: false,
        anon_select: false,
        anon_update: false,
        auth_usage: false,
        auth_select: false,
        auth_update: false,
      },
    ]);

    await expectPgErrorCode(
      () =>
        asAnon(db, (tx) =>
          tx.query(`select nextval('public.roles_id_seq')`),
        ),
      '42501',
    );
    await expectPgErrorCode(
      () =>
        asAuthenticated(db, STUDENT_A_ID, (tx) =>
          tx.query(`select nextval('public.roles_id_seq')`),
        ),
      '42501',
    );

    // Las funciones trigger privadas no son invocables por anon ni authenticated
    const triggerFnPrivs = await db.query<{
      anon_handle: boolean;
      auth_handle: boolean;
      anon_updated: boolean;
      auth_updated: boolean;
    }>(`
      select
        has_function_privilege('anon', 'private.handle_new_user()', 'EXECUTE') as anon_handle,
        has_function_privilege('authenticated', 'private.handle_new_user()', 'EXECUTE') as auth_handle,
        has_function_privilege('anon', 'private.set_updated_at()', 'EXECUTE') as anon_updated,
        has_function_privilege('authenticated', 'private.set_updated_at()', 'EXECUTE') as auth_updated
    `);

    expect(triggerFnPrivs.rows).toEqual([
      {
        anon_handle: false,
        auth_handle: false,
        anon_updated: false,
        auth_updated: false,
      },
    ]);
  });
});
