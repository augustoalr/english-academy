-- T-17: Evaluación de unidad A1-U01-ASSESS, intentos inmutables, RLS y calificación atómica en servidor
-- Depende de T-02 (private.is_admin(), private.set_updated_at()), T-04 (catálogo curricular),
-- T-05 (private.normalize_exercise_text()), T-08 (public.lesson_progress) y T-15 (lecciones L01–L05).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
-- Nota: esta migración es 100 % idempotente (re-ejecutable sin errores P0001 ni duplicados) y no altera tablas previas.
--
-- Plan de vuelta atrás (rollback seguro):
--   ADVERTENCIA: si ya existen registros en public.assessment_attempts de estudiantes reales,
--   hacer backup previo o retirar la evaluación marcando assessment_versions.status = 'retired' y
--   unit_assessments.status = 'retired' sin borrar el historial de intentos.
--   Para revertir completamente antes de tráfico de usuarios (en orden inverso de dependencias):
--   1. Revocar y eliminar la RPC pública y la función privada de desbloqueo:
--      drop function if exists public.submit_unit_assessment(uuid, jsonb);
--      drop function if exists private.is_unit_assessment_unlocked(uuid, text);
--   2. Romper el puntero circular y eliminar las 5 tablas nuevas:
--      alter table if exists public.unit_assessments
--        drop constraint if exists unit_assessments_current_published_version_fkey;
--      drop table if exists public.assessment_attempts;
--      drop table if exists public.assessment_answer_keys;
--      drop table if exists public.assessment_items;
--      drop table if exists public.assessment_versions;
--      drop table if exists public.unit_assessments;
--   3. Eliminar las funciones trigger de inmutabilidad en esquema privado:
--      drop function if exists private.enforce_assessment_answer_key_immutability();
--      drop function if exists private.enforce_assessment_item_immutability();
--      drop function if exists private.enforce_assessment_version_immutability();

-- 1. Tablas normalizadas de evaluación de unidad e historial de intentos

create table if not exists public.unit_assessments (
  id text primary key,
  unit_id text not null unique references public.units(id) on delete restrict,
  current_published_version_id uuid null,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, unit_id)
);

create table if not exists public.assessment_versions (
  id uuid primary key default gen_random_uuid(),
  assessment_id text not null references public.unit_assessments(id) on delete restrict,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  title_en text not null,
  title_es text not null,
  pass_threshold_percent smallint not null default 80 check (pass_threshold_percent between 1 and 100),
  estimated_minutes smallint not null check (estimated_minutes > 0),
  blueprint_json jsonb not null,
  reading_stimulus_json jsonb,
  guided_productive_task_json jsonb,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  retired_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assessment_id, version_number),
  unique (assessment_id, id),
  constraint assessment_versions_blueprint_json_object_check
    check (jsonb_typeof(blueprint_json) = 'object'),
  constraint assessment_versions_blueprint_json_no_answer_keys
    check (
      not jsonb_path_exists(
        blueprint_json,
        '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
      )
    ),
  constraint assessment_versions_reading_stimulus_json_object_check
    check (reading_stimulus_json is null or jsonb_typeof(reading_stimulus_json) = 'object'),
  constraint assessment_versions_reading_stimulus_json_no_answer_keys
    check (
      reading_stimulus_json is null
      or not jsonb_path_exists(
        reading_stimulus_json,
        '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
      )
    ),
  constraint assessment_versions_guided_productive_task_json_check
    check (
      guided_productive_task_json is null
      or (
        jsonb_typeof(guided_productive_task_json) = 'object'
        and (guided_productive_task_json -> 'scored_automatically') = 'false'::jsonb
      )
    ),
  constraint assessment_versions_guided_productive_task_json_no_answer_keys
    check (
      guided_productive_task_json is null
      or not jsonb_path_exists(
        guided_productive_task_json,
        '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
      )
    )
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'unit_assessments_current_published_version_fkey'
      and conrelid = 'public.unit_assessments'::regclass
  ) then
    alter table public.unit_assessments
      add constraint unit_assessments_current_published_version_fkey
      foreign key (id, current_published_version_id)
      references public.assessment_versions (assessment_id, id)
      on delete restrict;
  end if;
end;
$$;

create table if not exists public.assessment_items (
  id uuid primary key default gen_random_uuid(),
  assessment_version_id uuid not null references public.assessment_versions(id) on delete restrict,
  item_id text not null,
  sort_order smallint not null check (sort_order > 0),
  exercise_type text not null check (
    exercise_type in (
      'multiple_choice',
      'fill_in_the_blank',
      'word_ordering',
      'matching',
      'sentence_transformation',
      'short_answer',
      'reading_comprehension',
      'true_false'
    )
  ),
  outcome_ref text not null,
  points smallint not null default 1 check (points > 0),
  prompt_payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assessment_version_id, item_id),
  unique (assessment_version_id, sort_order),
  constraint assessment_items_prompt_payload_object_check
    check (jsonb_typeof(prompt_payload) = 'object'),
  constraint assessment_items_prompt_payload_no_answer_keys
    check (
      not jsonb_path_exists(
        prompt_payload,
        '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
      )
    ),
  constraint assessment_items_prompt_payload_coherence_check
    check (
      prompt_payload ->> 'type' = exercise_type
      and prompt_payload ->> 'exercise_id' = item_id
    )
);

create table if not exists public.assessment_answer_keys (
  assessment_item_id uuid primary key references public.assessment_items(id) on delete restrict,
  answer_spec jsonb not null check (jsonb_typeof(answer_spec) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id text not null references public.units(id) on delete restrict,
  assessment_id text not null references public.unit_assessments(id) on delete restrict,
  assessment_version_id uuid not null,
  content_version integer not null check (content_version > 0),
  attempt_number integer not null check (attempt_number > 0),
  earned_points smallint not null check (earned_points >= 0),
  max_points smallint not null check (max_points > 0 and earned_points <= max_points),
  score_percent smallint not null check (score_percent between 0 and 100),
  pass_threshold_percent smallint not null check (pass_threshold_percent between 1 and 100),
  passed boolean not null,
  raw_responses jsonb not null check (jsonb_typeof(raw_responses) = 'object'),
  item_results jsonb not null,
  submitted_at timestamptz not null default now(),
  constraint assessment_attempts_assessment_unit_fkey
    foreign key (assessment_id, unit_id)
    references public.unit_assessments (id, unit_id)
    on delete restrict,
  constraint assessment_attempts_assessment_version_fkey
    foreign key (assessment_id, assessment_version_id)
    references public.assessment_versions (assessment_id, id)
    on delete restrict,
  unique (user_id, assessment_id, attempt_number),
  constraint assessment_attempts_passed_coherence_check
    check (passed = (score_percent >= pass_threshold_percent)),
  constraint assessment_attempts_item_results_array_check
    check (jsonb_typeof(item_results) = 'array'),
  constraint assessment_attempts_item_results_no_answer_keys
    check (
      not jsonb_path_exists(
        item_results,
        '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
      )
    )
);

-- 2. Índices en todas las FKs y patrones de consulta
create index if not exists idx_unit_assessments_current_published_version_id
  on public.unit_assessments (id, current_published_version_id)
  where current_published_version_id is not null;

create unique index if not exists idx_assessment_versions_one_published
  on public.assessment_versions (assessment_id)
  where status = 'published';

create index if not exists idx_assessment_versions_assessment_id
  on public.assessment_versions (assessment_id);

create index if not exists idx_assessment_versions_published_by
  on public.assessment_versions (published_by)
  where published_by is not null;

create index if not exists idx_assessment_items_assessment_version_id
  on public.assessment_items (assessment_version_id);

create index if not exists idx_assessment_attempts_user_submitted
  on public.assessment_attempts (user_id, submitted_at desc);

create index if not exists idx_assessment_attempts_user_assessment_submitted
  on public.assessment_attempts (user_id, assessment_id, submitted_at desc);

create index if not exists idx_assessment_attempts_user_unit_passed
  on public.assessment_attempts (user_id, unit_id)
  where passed = true;

create index if not exists idx_assessment_attempts_unit_id
  on public.assessment_attempts (unit_id);

create index if not exists idx_assessment_attempts_assessment_version
  on public.assessment_attempts (assessment_id, assessment_version_id);

-- 3. Triggers de inmutabilidad (esquema privado) y updated_at
create or replace function private.enforce_assessment_version_immutability()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.status in ('published', 'retired') then
      raise exception 'Cannot delete % assessment_version %', old.status, old.id
        using errcode = 'P0001';
    end if;
    return old;
  end if;

  if old.status = 'retired' then
    raise exception 'Cannot modify retired assessment_version %', old.id
      using errcode = 'P0001';
  end if;

  if old.status = 'published' then
    if new.status <> 'retired'
      or new.id is distinct from old.id
      or new.assessment_id is distinct from old.assessment_id
      or new.version_number is distinct from old.version_number
      or new.title_en is distinct from old.title_en
      or new.title_es is distinct from old.title_es
      or new.pass_threshold_percent is distinct from old.pass_threshold_percent
      or new.estimated_minutes is distinct from old.estimated_minutes
      or new.blueprint_json is distinct from old.blueprint_json
      or new.reading_stimulus_json is distinct from old.reading_stimulus_json
      or new.guided_productive_task_json is distinct from old.guided_productive_task_json
      or new.published_at is distinct from old.published_at
      or new.published_by is distinct from old.published_by
      or new.created_at is distinct from old.created_at then
      raise exception 'Published assessment_version % is immutable; only transition to retired without altering id or content is allowed', old.id
        using errcode = 'P0001';
    end if;

    if new.retired_at is null then
      new.retired_at := now();
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_assessment_version_immutability()
  from public, anon, authenticated;

create or replace function private.enforce_assessment_item_immutability()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_status text;
begin
  if tg_op in ('INSERT', 'UPDATE') then
    select av.status
    into v_status
    from public.assessment_versions as av
    where av.id = new.assessment_version_id;

    if v_status in ('published', 'retired') then
      raise exception 'Cannot % assessment_items for % assessment_version %', tg_op, v_status, new.assessment_version_id
        using errcode = 'P0001';
    end if;
  end if;

  if tg_op in ('UPDATE', 'DELETE') then
    select av.status
    into v_status
    from public.assessment_versions as av
    where av.id = old.assessment_version_id;

    if v_status in ('published', 'retired') then
      raise exception 'Cannot % assessment_items for % assessment_version %', tg_op, v_status, old.assessment_version_id
        using errcode = 'P0001';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_assessment_item_immutability()
  from public, anon, authenticated;

create or replace function private.enforce_assessment_answer_key_immutability()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_status text;
begin
  if tg_op in ('INSERT', 'UPDATE') then
    select av.status
    into v_status
    from public.assessment_items as ai
    join public.assessment_versions as av
      on av.id = ai.assessment_version_id
    where ai.id = new.assessment_item_id;

    if v_status in ('published', 'retired') then
      raise exception 'Cannot % assessment_answer_keys for % assessment_item %', tg_op, v_status, new.assessment_item_id
        using errcode = 'P0001';
    end if;
  end if;

  if tg_op in ('UPDATE', 'DELETE') then
    select av.status
    into v_status
    from public.assessment_items as ai
    join public.assessment_versions as av
      on av.id = ai.assessment_version_id
    where ai.id = old.assessment_item_id;

    if v_status in ('published', 'retired') then
      raise exception 'Cannot % assessment_answer_keys for % assessment_item %', tg_op, v_status, old.assessment_item_id
        using errcode = 'P0001';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_assessment_answer_key_immutability()
  from public, anon, authenticated;

-- Registro idempotente de triggers (enforce_* corre antes que set_*_updated_at por orden alfabético)
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'enforce_assessment_version_immutability'
      and tgrelid = 'public.assessment_versions'::regclass
      and not tgisinternal
  ) then
    create trigger enforce_assessment_version_immutability
      before update or delete on public.assessment_versions
      for each row
      execute function private.enforce_assessment_version_immutability();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'enforce_assessment_item_immutability'
      and tgrelid = 'public.assessment_items'::regclass
      and not tgisinternal
  ) then
    create trigger enforce_assessment_item_immutability
      before insert or update or delete on public.assessment_items
      for each row
      execute function private.enforce_assessment_item_immutability();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'enforce_assessment_answer_key_immutability'
      and tgrelid = 'public.assessment_answer_keys'::regclass
      and not tgisinternal
  ) then
    create trigger enforce_assessment_answer_key_immutability
      before insert or update or delete on public.assessment_answer_keys
      for each row
      execute function private.enforce_assessment_answer_key_immutability();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_unit_assessments_updated_at'
      and tgrelid = 'public.unit_assessments'::regclass
      and not tgisinternal
  ) then
    create trigger set_unit_assessments_updated_at
      before update on public.unit_assessments
      for each row
      execute function private.set_updated_at();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_assessment_versions_updated_at'
      and tgrelid = 'public.assessment_versions'::regclass
      and not tgisinternal
  ) then
    create trigger set_assessment_versions_updated_at
      before update on public.assessment_versions
      for each row
      execute function private.set_updated_at();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_assessment_items_updated_at'
      and tgrelid = 'public.assessment_items'::regclass
      and not tgisinternal
  ) then
    create trigger set_assessment_items_updated_at
      before update on public.assessment_items
      for each row
      execute function private.set_updated_at();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_assessment_answer_keys_updated_at'
      and tgrelid = 'public.assessment_answer_keys'::regclass
      and not tgisinternal
  ) then
    create trigger set_assessment_answer_keys_updated_at
      before update on public.assessment_answer_keys
      for each row
      execute function private.set_updated_at();
  end if;
end;
$$;

-- 4. Privilegios mínimos y RLS (revocar GRANT ALL heredados de pg_default_acl)
revoke all on
  public.unit_assessments,
  public.assessment_versions,
  public.assessment_items,
  public.assessment_answer_keys,
  public.assessment_attempts
from public, anon, authenticated;

grant select on
  public.unit_assessments,
  public.assessment_versions,
  public.assessment_items,
  public.assessment_attempts
to authenticated;

alter table public.unit_assessments enable row level security;
alter table public.assessment_versions enable row level security;
alter table public.assessment_items enable row level security;
alter table public.assessment_answer_keys enable row level security;
alter table public.assessment_attempts enable row level security;

-- public.assessment_answer_keys tiene 0 GRANT y 0 políticas RLS para anon/authenticated.
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'unit_assessments'
      and policyname = 'unit_assessments_select_published_or_admin'
  ) then
    create policy unit_assessments_select_published_or_admin
      on public.unit_assessments
      for select
      to authenticated
      using (
        (
          status = 'published'
          and exists (
            select 1
            from public.units as u
            join public.levels as lvl on lvl.id = u.level_id
            join public.programs as p on p.id = lvl.program_id
            where u.id = unit_assessments.unit_id
              and u.status = 'published'
              and lvl.status = 'published'
              and p.status = 'published'
          )
        )
        or (select private.is_admin())
      );
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'assessment_versions'
      and policyname = 'assessment_versions_select_published_or_admin'
  ) then
    create policy assessment_versions_select_published_or_admin
      on public.assessment_versions
      for select
      to authenticated
      using (
        (
          status = 'published'
          and exists (
            select 1
            from public.unit_assessments as ua
            join public.units as u on u.id = ua.unit_id
            join public.levels as lvl on lvl.id = u.level_id
            join public.programs as p on p.id = lvl.program_id
            where ua.id = assessment_versions.assessment_id
              and ua.status = 'published'
              and u.status = 'published'
              and lvl.status = 'published'
              and p.status = 'published'
          )
        )
        or (select private.is_admin())
      );
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'assessment_items'
      and policyname = 'assessment_items_select_published_or_admin'
  ) then
    create policy assessment_items_select_published_or_admin
      on public.assessment_items
      for select
      to authenticated
      using (
        exists (
          select 1
          from public.assessment_versions as av
          join public.unit_assessments as ua on ua.id = av.assessment_id
          join public.units as u on u.id = ua.unit_id
          join public.levels as lvl on lvl.id = u.level_id
          join public.programs as p on p.id = lvl.program_id
          where av.id = assessment_items.assessment_version_id
            and av.status = 'published'
            and ua.status = 'published'
            and u.status = 'published'
            and lvl.status = 'published'
            and p.status = 'published'
        )
        or (select private.is_admin())
      );
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'assessment_attempts'
      and policyname = 'assessment_attempts_select_own_or_admin'
  ) then
    create policy assessment_attempts_select_own_or_admin
      on public.assessment_attempts
      for select
      to authenticated
      using (
        user_id = (select auth.uid())
        or (select private.is_admin())
      );
  end if;
end;
$$;

-- 5. Función privada de desbloqueo de evaluación de unidad (con invariante de repetición)
create or replace function private.is_unit_assessment_unlocked(
  p_user_id uuid,
  p_unit_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_user_id is null or p_unit_id is null then false
    when exists (
      select 1
      from public.assessment_attempts as aa
      where aa.user_id = p_user_id
        and aa.unit_id = p_unit_id
        and aa.passed = true
    ) then true
    else (
      exists (
        select 1
        from public.lessons as l
        where l.unit_id = p_unit_id
          and l.status = 'published'
      )
      and not exists (
        select 1
        from public.lessons as l
        where l.unit_id = p_unit_id
          and l.status = 'published'
          and not exists (
            select 1
            from public.lesson_progress as lp
            where lp.user_id = p_user_id
              and lp.lesson_id = l.id
              and lp.status = 'completed'
          )
      )
    )
  end;
$$;

revoke all on function private.is_unit_assessment_unlocked(uuid, text)
  from public, anon, authenticated;

-- 6. RPC de calificación atómica de evaluación de unidad en servidor
create or replace function public.submit_unit_assessment(
  p_assessment_version_id uuid,
  p_responses jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_assessment_version_id uuid;
  v_assessment_id text;
  v_unit_id text;
  v_content_version integer;
  v_pass_threshold_percent smallint;
  v_items_count integer;
  v_keys_count integer;
  v_expected_item_ids text[];
  v_submitted_item_ids text[];
  v_item record;
  v_item_response jsonb;
  v_prompt_payload jsonb;
  v_answer_spec jsonb;
  v_rules jsonb;
  v_selected_option_id text;
  v_raw_text text;
  v_submitted_sorted_tokens text[];
  v_expected_sorted_tokens text[];
  v_joined_tokens text;
  v_submitted_pairs_count integer;
  v_invalid_pairs_count integer;
  v_submitted_left_ids text[];
  v_expected_left_ids text[];
  v_expected_left_distinct_count integer;
  v_allowed_right_ids text[];
  v_distinct_right_count integer;
  v_normalized text;
  v_is_correct boolean;
  v_outcome text;
  v_points_earned smallint;
  v_common_error text;
  v_feedback_es text;
  v_earned_points integer := 0;
  v_max_points integer := 0;
  v_score_percent smallint;
  v_passed boolean;
  v_attempt_number integer;
  v_item_results jsonb := '[]'::jsonb;
  v_attempt_id uuid;
  v_submitted_at timestamptz;
begin
  -- 1. Identidad obligatoria desde auth.uid()
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501',
            hint = 'UNAUTHENTICATED';
  end if;

  -- 2. Verificar cadena publicada completa y puntero vigente
  if p_assessment_version_id is null then
    raise exception 'Assessment version not available'
      using errcode = 'P0002';
  end if;

  select
    av.id,
    av.assessment_id,
    ua.unit_id,
    av.version_number,
    av.pass_threshold_percent
  into
    v_assessment_version_id,
    v_assessment_id,
    v_unit_id,
    v_content_version,
    v_pass_threshold_percent
  from public.assessment_versions as av
  join public.unit_assessments as ua
    on ua.id = av.assessment_id
    and ua.status = 'published'
    and ua.current_published_version_id = av.id
  join public.units as u
    on u.id = ua.unit_id
    and u.status = 'published'
  join public.levels as lvl
    on lvl.id = u.level_id
    and lvl.status = 'published'
  join public.programs as p
    on p.id = lvl.program_id
    and p.status = 'published'
  where av.id = p_assessment_version_id
    and av.status = 'published';

  if not found then
    raise exception 'Assessment version not available'
      using errcode = 'P0002';
  end if;

  -- 3. Verificar desbloqueo secuencial de la unidad antes de validar respuestas
  if not private.is_unit_assessment_unlocked(v_user_id, v_unit_id) then
    raise exception 'Unit assessment prerequisites not completed'
      using errcode = 'P0001',
            hint = 'ASSESSMENT_LOCKED';
  end if;

  -- 4. Verificar integridad de ítems y claves de la versión
  select
    count(*),
    count(aak.assessment_item_id),
    array_agg(ai.item_id order by ai.item_id collate "C")
  into
    v_items_count,
    v_keys_count,
    v_expected_item_ids
  from public.assessment_items as ai
  left join public.assessment_answer_keys as aak
    on aak.assessment_item_id = ai.id
  where ai.assessment_version_id = v_assessment_version_id;

  if v_items_count < 1 or v_keys_count <> v_items_count then
    raise exception 'Assessment version has incomplete items or answer keys'
      using errcode = 'P0001';
  end if;

  -- 5. Validar estructura global de p_responses (sin ítems faltantes ni claves extra)
  if p_responses is null or jsonb_typeof(p_responses) <> 'object' then
    raise exception 'Invalid assessment responses payload'
      using errcode = '22023';
  end if;

  select array_agg(k order by k collate "C")
  into v_submitted_item_ids
  from jsonb_object_keys(p_responses) as k;

  if v_submitted_item_ids is null
    or v_submitted_item_ids <> v_expected_item_ids then
    raise exception 'Submitted response keys do not match assessment items'
      using errcode = '22023';
  end if;

  -- 6. Evaluar cada ítem en orden (sort_order asc) con validación estricta sin coerción
  for v_item in
    select
      ai.id,
      ai.item_id,
      ai.sort_order,
      ai.exercise_type,
      ai.outcome_ref,
      ai.points,
      ai.prompt_payload,
      aak.answer_spec
    from public.assessment_items as ai
    join public.assessment_answer_keys as aak
      on aak.assessment_item_id = ai.id
    where ai.assessment_version_id = v_assessment_version_id
    order by ai.sort_order asc
  loop
    v_prompt_payload := v_item.prompt_payload;
    v_answer_spec := v_item.answer_spec;
    v_item_response := p_responses -> v_item.item_id;
    v_is_correct := false;
    v_normalized := '';
    v_feedback_es := '';

    if v_item_response is null or jsonb_typeof(v_item_response) <> 'object' then
      raise exception 'Invalid response object for item %', v_item.item_id
        using errcode = '22023';
    end if;

    if jsonb_typeof(v_answer_spec -> 'feedback_correct_es') <> 'string'
      or char_length(btrim(v_answer_spec ->> 'feedback_correct_es')) = 0
      or jsonb_typeof(v_answer_spec -> 'feedback_incorrect_es') <> 'string'
      or char_length(btrim(v_answer_spec ->> 'feedback_incorrect_es')) = 0
      or jsonb_typeof(v_answer_spec -> 'explanation_es') <> 'string'
      or char_length(btrim(v_answer_spec ->> 'explanation_es')) = 0
      or jsonb_typeof(v_answer_spec -> 'example_en') <> 'string'
      or char_length(btrim(v_answer_spec ->> 'example_en')) = 0 then
      raise exception 'Invalid answer_spec required texts for item %', v_item.item_id
        using errcode = 'P0001';
    end if;

    -- Familia de selección: multiple_choice, reading_comprehension, true_false
    if v_item.exercise_type in ('multiple_choice', 'reading_comprehension', 'true_false') then
      if not (v_item_response ? 'selected_option_id')
        or (v_item_response - 'selected_option_id') <> '{}'::jsonb
        or jsonb_typeof(v_item_response -> 'selected_option_id') <> 'string' then
        raise exception 'Invalid % response format for item %', v_item.exercise_type, v_item.item_id
          using errcode = '22023';
      end if;

      if jsonb_typeof(v_prompt_payload -> 'options') <> 'array' then
        raise exception 'Invalid % prompt configuration for item %', v_item.exercise_type, v_item.item_id
          using errcode = 'P0001';
      end if;

      v_selected_option_id := v_item_response ->> 'selected_option_id';

      if char_length(v_selected_option_id) = 0
        or not exists (
          select 1
          from jsonb_array_elements(v_prompt_payload -> 'options') as opt
          where jsonb_typeof(opt) = 'object'
            and jsonb_typeof(opt -> 'id') = 'string'
            and opt ->> 'id' = v_selected_option_id
        ) then
        raise exception 'Invalid % option for item %', v_item.exercise_type, v_item.item_id
          using errcode = '22023';
      end if;

      if jsonb_typeof(v_answer_spec -> 'correct_option_id') <> 'string' then
        raise exception 'Invalid % answer_spec correct_option_id for item %', v_item.exercise_type, v_item.item_id
          using errcode = 'P0001';
      end if;

      v_normalized := v_selected_option_id;
      v_is_correct := (v_selected_option_id = (v_answer_spec ->> 'correct_option_id'));

      if v_is_correct then
        v_feedback_es := v_answer_spec ->> 'feedback_correct_es';
      else
        v_feedback_es := coalesce(
          nullif(btrim(v_answer_spec -> 'feedback_by_distractor' ->> v_selected_option_id), ''),
          v_answer_spec ->> 'feedback_incorrect_es'
        );
      end if;

    -- Familia de texto normalizado: fill_in_the_blank, sentence_transformation, short_answer
    elsif v_item.exercise_type in ('fill_in_the_blank', 'sentence_transformation', 'short_answer') then
      if not (v_item_response ? 'text')
        or (v_item_response - 'text') <> '{}'::jsonb
        or jsonb_typeof(v_item_response -> 'text') <> 'string' then
        raise exception 'Invalid % response format for item %', v_item.exercise_type, v_item.item_id
          using errcode = '22023';
      end if;

      v_raw_text := v_item_response ->> 'text';

      if char_length(v_raw_text) > 500
        or char_length(
          regexp_replace(
            v_raw_text,
            E'^[ \t\n\r\f\u000B\u00A0]+|[ \t\n\r\f\u000B\u00A0]+$',
            '',
            'g'
          )
        ) = 0 then
        raise exception 'Invalid % text for item %', v_item.exercise_type, v_item.item_id
          using errcode = '22023';
      end if;

      v_rules := coalesce(v_answer_spec -> 'normalization_rules', '{}'::jsonb);
      v_normalized := private.normalize_exercise_text(v_raw_text, v_rules);

      select exists (
        select 1
        from jsonb_array_elements(coalesce(v_answer_spec -> 'accepted_answers', '[]'::jsonb)) as ans
        where jsonb_typeof(ans) = 'string'
          and private.normalize_exercise_text(ans #>> '{}', v_rules) = v_normalized
      )
      into v_is_correct;

      if v_is_correct then
        v_feedback_es := v_answer_spec ->> 'feedback_correct_es';
      else
        v_common_error := nullif(btrim(v_answer_spec -> 'common_error_feedback' ->> v_normalized), '');
        if v_common_error is null
          and not coalesce(v_rules -> 'case_insensitive' = 'true'::jsonb, false) then
          v_common_error := nullif(btrim(v_answer_spec -> 'common_error_feedback' ->> lower(v_normalized)), '');
        end if;
        v_feedback_es := coalesce(v_common_error, v_answer_spec ->> 'feedback_incorrect_es');
      end if;

    -- Ordenamiento de palabras: word_ordering
    elsif v_item.exercise_type = 'word_ordering' then
      if not (v_item_response ? 'ordered_tokens')
        or (v_item_response - 'ordered_tokens') <> '{}'::jsonb
        or jsonb_typeof(v_item_response -> 'ordered_tokens') <> 'array' then
        raise exception 'Invalid word_ordering response format for item %', v_item.item_id
          using errcode = '22023';
      end if;

      if exists (
        select 1
        from jsonb_array_elements(v_item_response -> 'ordered_tokens') as elem
        where jsonb_typeof(elem) <> 'string'
          or char_length(elem #>> '{}') > 100
      ) then
        raise exception 'Invalid word_ordering token element for item %', v_item.item_id
          using errcode = '22023';
      end if;

      select array_agg(elem #>> '{}' order by (elem #>> '{}') collate "C")
      into v_submitted_sorted_tokens
      from jsonb_array_elements(v_item_response -> 'ordered_tokens') as elem;

      select array_agg(elem #>> '{}' order by (elem #>> '{}') collate "C")
      into v_expected_sorted_tokens
      from jsonb_array_elements(coalesce(v_prompt_payload -> 'tokens', '[]'::jsonb)) as elem
      where jsonb_typeof(elem) = 'string';

      if v_expected_sorted_tokens is null
        or v_submitted_sorted_tokens is null
        or v_submitted_sorted_tokens <> v_expected_sorted_tokens then
        raise exception 'Submitted tokens do not match exercise tokens for item %', v_item.item_id
          using errcode = '22023';
      end if;

      select string_agg(elem #>> '{}', ' ' order by ord)
      into v_joined_tokens
      from jsonb_array_elements(v_item_response -> 'ordered_tokens') with ordinality as t(elem, ord);

      v_rules := coalesce(v_answer_spec -> 'normalization_rules', '{}'::jsonb);
      v_normalized := private.normalize_exercise_text(v_joined_tokens, v_rules);

      select exists (
        select 1
        from jsonb_array_elements(coalesce(v_answer_spec -> 'accepted_answers', '[]'::jsonb)) as ans
        where jsonb_typeof(ans) = 'string'
          and private.normalize_exercise_text(ans #>> '{}', v_rules) = v_normalized
      )
      into v_is_correct;

      if v_is_correct then
        v_feedback_es := v_answer_spec ->> 'feedback_correct_es';
      else
        v_feedback_es := coalesce(
          nullif(btrim(v_answer_spec -> 'common_error_feedback' ->> v_normalized), ''),
          v_answer_spec ->> 'feedback_incorrect_es'
        );
      end if;

    -- Emparejamiento 1-a-1: matching
    elsif v_item.exercise_type = 'matching' then
      if not (v_item_response ? 'pairs')
        or (v_item_response - 'pairs') <> '{}'::jsonb
        or jsonb_typeof(v_item_response -> 'pairs') <> 'object' then
        raise exception 'Invalid matching response format for item %', v_item.item_id
          using errcode = '22023';
      end if;

      if jsonb_typeof(v_prompt_payload -> 'left_items') <> 'array'
        or jsonb_typeof(v_prompt_payload -> 'right_items') <> 'array' then
        raise exception 'Invalid matching prompt configuration for item %', v_item.item_id
          using errcode = 'P0001';
      end if;

      select
        count(*),
        count(*) filter (
          where char_length(p.key) not between 1 and 100
            or (
              case
                when jsonb_typeof(p.value) <> 'string' then true
                else char_length(p.value #>> '{}') not between 1 and 100
              end
            )
        )
      into
        v_submitted_pairs_count,
        v_invalid_pairs_count
      from jsonb_each(v_item_response -> 'pairs') as p(key, value);

      if v_submitted_pairs_count < 1 or v_invalid_pairs_count > 0 then
        raise exception 'Invalid matching pair entry for item %', v_item.item_id
          using errcode = '22023';
      end if;

      select
        array_agg(item ->> 'id' order by (item ->> 'id') collate "C"),
        count(distinct (item ->> 'id'))
      into
        v_expected_left_ids,
        v_expected_left_distinct_count
      from jsonb_array_elements(v_prompt_payload -> 'left_items') as item
      where jsonb_typeof(item) = 'object'
        and jsonb_typeof(item -> 'id') = 'string'
        and char_length(item ->> 'id') between 1 and 100;

      if v_expected_left_ids is null
        or array_length(v_expected_left_ids, 1) <> jsonb_array_length(v_prompt_payload -> 'left_items')
        or v_expected_left_distinct_count <> array_length(v_expected_left_ids, 1) then
        raise exception 'Invalid matching left_items configuration for item %', v_item.item_id
          using errcode = 'P0001';
      end if;

      select array_agg(item ->> 'id' order by (item ->> 'id') collate "C")
      into v_allowed_right_ids
      from jsonb_array_elements(v_prompt_payload -> 'right_items') as item
      where jsonb_typeof(item) = 'object'
        and jsonb_typeof(item -> 'id') = 'string'
        and char_length(item ->> 'id') between 1 and 100;

      if v_allowed_right_ids is null
        or array_length(v_allowed_right_ids, 1) <> jsonb_array_length(v_prompt_payload -> 'right_items') then
        raise exception 'Invalid matching right_items configuration for item %', v_item.item_id
          using errcode = 'P0001';
      end if;

      select array_agg(p.key order by p.key collate "C")
      into v_submitted_left_ids
      from jsonb_each(v_item_response -> 'pairs') as p(key, value);

      if v_submitted_left_ids is null
        or v_submitted_left_ids <> v_expected_left_ids then
        raise exception 'Submitted matching keys do not match left_items for item %', v_item.item_id
          using errcode = '22023';
      end if;

      if exists (
        select 1
        from jsonb_each(v_item_response -> 'pairs') as p(key, value)
        where not ((p.value #>> '{}') = any(v_allowed_right_ids))
      ) then
        raise exception 'Submitted matching value is not a valid right_item for item %', v_item.item_id
          using errcode = '22023';
      end if;

      select count(distinct (p.value #>> '{}'))
      into v_distinct_right_count
      from jsonb_each(v_item_response -> 'pairs') as p(key, value);

      if v_distinct_right_count <> v_submitted_pairs_count then
        raise exception 'Duplicate right_item values in matching response for item %', v_item.item_id
          using errcode = '22023';
      end if;

      if v_answer_spec -> 'expected_pairs' is null
        or jsonb_typeof(v_answer_spec -> 'expected_pairs') <> 'object'
        or v_answer_spec -> 'expected_pairs' = '{}'::jsonb
        or exists (
          select 1
          from jsonb_each(v_answer_spec -> 'expected_pairs') as ep(key, value)
          where jsonb_typeof(ep.value) <> 'string'
        ) then
        raise exception 'Invalid matching answer_spec expected_pairs for item %', v_item.item_id
          using errcode = 'P0001';
      end if;

      select string_agg(p.key || '=' || (p.value #>> '{}'), ';' order by p.key collate "C")
      into v_normalized
      from jsonb_each(v_item_response -> 'pairs') as p(key, value);

      v_is_correct := ((v_item_response -> 'pairs') = (v_answer_spec -> 'expected_pairs'));

      if v_is_correct then
        v_feedback_es := v_answer_spec ->> 'feedback_correct_es';
      else
        v_feedback_es := v_answer_spec ->> 'feedback_incorrect_es';
      end if;

    else
      raise exception 'Unsupported exercise type % for item %', v_item.exercise_type, v_item.item_id
        using errcode = '22023';
    end if;

    v_outcome := case when v_is_correct then 'correct' else 'incorrect' end;
    v_points_earned := case when v_is_correct then v_item.points else 0 end;
    v_earned_points := v_earned_points + v_points_earned;
    v_max_points := v_max_points + v_item.points;

    -- 13 claves exactas por ítem, 0 claves privadas
    v_item_results := v_item_results || jsonb_build_array(
      jsonb_build_object(
        'item_id', v_item.item_id,
        'exercise_type', v_item.exercise_type,
        'outcome_ref', v_item.outcome_ref,
        'is_correct', v_is_correct,
        'outcome', v_outcome,
        'points_earned', v_points_earned,
        'max_points', v_item.points,
        'normalized_response', v_normalized,
        'feedback_es', v_feedback_es,
        'explanation_es', v_answer_spec ->> 'explanation_es',
        'example_en', v_answer_spec ->> 'example_en',
        'correct_answer_display', case
          when v_is_correct then nullif(btrim(v_answer_spec ->> 'expected_answer'), '')
          else null
        end,
        'evidence_span_display', case
          when v_is_correct then nullif(btrim(v_answer_spec ->> 'evidence_span'), '')
          else null
        end
      )
    );
  end loop;

  -- 7. Calcular puntaje porcentual y aprobación
  v_score_percent := round((v_earned_points::numeric * 100) / v_max_points)::smallint;
  v_passed := (v_score_percent >= v_pass_threshold_percent);

  -- 8. Serializar attempt_number por (user_id, assessment_id) sin bloquear el catálogo
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text || ':' || v_assessment_id, 0)
  );

  select coalesce(max(aa.attempt_number), 0) + 1
  into v_attempt_number
  from public.assessment_attempts as aa
  where aa.user_id = v_user_id
    and aa.assessment_id = v_assessment_id;

  -- 9. Insertar intento append-only y devolver respuesta pública
  insert into public.assessment_attempts (
    user_id,
    unit_id,
    assessment_id,
    assessment_version_id,
    content_version,
    attempt_number,
    earned_points,
    max_points,
    score_percent,
    pass_threshold_percent,
    passed,
    raw_responses,
    item_results
  )
  values (
    v_user_id,
    v_unit_id,
    v_assessment_id,
    v_assessment_version_id,
    v_content_version,
    v_attempt_number,
    v_earned_points::smallint,
    v_max_points::smallint,
    v_score_percent,
    v_pass_threshold_percent,
    v_passed,
    p_responses,
    v_item_results
  )
  returning id, submitted_at into v_attempt_id, v_submitted_at;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'assessment_id', v_assessment_id,
    'assessment_version_id', v_assessment_version_id,
    'unit_id', v_unit_id,
    'content_version', v_content_version,
    'attempt_number', v_attempt_number,
    'earned_points', v_earned_points,
    'max_points', v_max_points,
    'score_percent', v_score_percent,
    'pass_threshold_percent', v_pass_threshold_percent,
    'passed', v_passed,
    'submitted_at', v_submitted_at,
    'item_results', v_item_results
  );
end;
$$;

revoke all on function public.submit_unit_assessment(uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.submit_unit_assessment(uuid, jsonb)
  to authenticated;

-- 7. Semilla 100 % idempotente de A1-U01-ASSESS (v1 published) desde docs/curriculum/pilot_A1_U01.json
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'A1-U01-ASSESS',
  'A1-U01',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000000101'::uuid
  ) then
    -- Insertar versión v1 en 'draft' para que los triggers BEFORE INSERT permitan poblar ítems y claves
    insert into public.assessment_versions (
      id,
      assessment_id,
      version_number,
      status,
      title_en,
      title_es,
      pass_threshold_percent,
      estimated_minutes,
      blueprint_json,
      reading_stimulus_json,
      guided_productive_task_json
    )
    values (
      '30000000-0000-4000-8000-000000000101'::uuid,
      'A1-U01-ASSESS',
      1,
      'draft',
      'Unit Assessment A1-U01 — Introductions',
      'Evaluación de Unidad A1-U01 — Presentaciones y saludos',
      80,
      10,
      $json${
        "outcomes_assessed": [
          "A1-U01-OUT-01",
          "A1-U01-OUT-02",
          "A1-U01-OUT-03",
          "A1-U01-OUT-04"
        ],
        "skills_assessed": [
          "grammar_in_context",
          "vocabulary_and_pragmatics",
          "sentence_building",
          "reading_comprehension",
          "guided_writing_self_assessed"
        ],
        "objective_item_count": 10,
        "total_objective_points": 10,
        "pass_threshold_percent": 80,
        "pass_threshold_note": "HIPÓTESIS CONFIGURABLE DEL PRODUCTO (8/10 = 80 %): no constituye un estándar oficial CEFR y debe calibrarse con datos del piloto.",
        "estimated_minutes": 10,
        "time_limit_enforced": false,
        "retry_policy": "Ilimitado; se conserva el historial completo de intentos con marca temporal y versión de contenido.",
        "security_policy": "Claves aisladas exclusivamente en 'server_only_answer_keys'; validación y puntaje calculados únicamente en servidor/RPC.",
        "limitations_disclosure_es": "Esta evaluación mide comprensión lectora y precisión gramatical/léxica de A1-U01 mediante ítems objetivos. La tarea de escritura/expresión oral incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
        "weighting": {
          "multiple_choice": 3,
          "fill_in_the_blank": 3,
          "word_ordering": 2,
          "reading_comprehension_and_tf": 2
        }
      }$json$::jsonb,
      $json${
        "source_marker": "original_content",
        "title_en": "Conference Name Badges & Bio",
        "passage_en": "Good afternoon! My name is Clara. I'm from Quito, Ecuador. I'm a doctor, and I'm not a student. This is my colleague, Samir. He's from Jordan, and he's an engineer. We're in the international workshop together.",
        "word_count": 36
      }$json$::jsonb,
      $json${
        "task_id": "A1-U01-ASSESS-PROD",
        "scored_automatically": false,
        "outcome_refs": ["A1-U01-OUT-01", "A1-U01-OUT-02", "A1-U01-OUT-04"],
        "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Escribe una presentación de 45–55 palabras para un taller internacional en línea incluyéndote a ti y a un colega ficticio o real. Luego léela en voz alta.",
        "model_answer_en": "Good evening, everyone! I'm Carlos, and I'm from Mexico. I'm an engineer. I'm not a designer. This is my friend, Laura. She's from Spain, and she's a doctor. Nice to meet you!",
        "self_assessment_rubric_es": [
          "Saludo y despedida/cortesía adecuados al momento del día.",
          "Nombre, país y profesión propia usando 'I' y a/an correctamente.",
          "Una oración negativa correcta con be ('m not / isn't / aren't).",
          "Presentación de una tercera persona con 'This is…' + 'He's / She's…'."
        ]
      }$json$::jsonb
    );

    -- Insertar los 10 ítems objetivos de A1-U01-ASSESS (0 claves privadas)
    insert into public.assessment_items (
      id,
      assessment_version_id,
      item_id,
      sort_order,
      exercise_type,
      outcome_ref,
      points,
      prompt_payload
    )
    values
      (
        '40000000-0000-4000-8000-000000000101'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q01',
        1,
        'multiple_choice',
        'A1-U01-OUT-01',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q01",
          "type": "multiple_choice",
          "outcome_ref": "A1-U01-OUT-01",
          "instruction_es": "Elige la despedida correcta.",
          "prompt": "Son las 10:30 p. m. y terminas una videollamada con tu grupo de estudio. ¿Qué dices al despedirte?",
          "options": [
            { "id": "a", "text": "Good evening!" },
            { "id": "b", "text": "Good night! See you later!" },
            { "id": "c", "text": "Nice to meet you!" },
            { "id": "d", "text": "Good afternoon!" }
          ],
          "skill_tags": ["vocabulary", "pragmatics"],
          "grammar_tags": [],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000102'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q02',
        2,
        'multiple_choice',
        'A1-U01-OUT-02',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q02",
          "type": "multiple_choice",
          "outcome_ref": "A1-U01-OUT-02",
          "instruction_es": "Selecciona la oración completamente correcta.",
          "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
          "options": [
            { "id": "a", "text": "He is engineer from Chile." },
            { "id": "b", "text": "He is a engineer from Chile." },
            { "id": "c", "text": "He is an engineer from Chile." },
            { "id": "d", "text": "He are an engineer from Chile." }
          ],
          "skill_tags": ["grammar"],
          "grammar_tags": ["GRM-A1-02", "GRM-A1-04"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000103'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q03',
        3,
        'multiple_choice',
        'A1-U01-OUT-03',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q03",
          "type": "multiple_choice",
          "outcome_ref": "A1-U01-OUT-03",
          "instruction_es": "Elige la respuesta corta correcta.",
          "prompt": "\"Is Sofia an architect?\" (Sí, lo es).",
          "options": [
            { "id": "a", "text": "Yes, she's." },
            { "id": "b", "text": "Yes, she is." },
            { "id": "c", "text": "Yes, is she." },
            { "id": "d", "text": "Yes, her is." }
          ],
          "skill_tags": ["grammar"],
          "grammar_tags": ["GRM-A1-01", "GRM-A1-02"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "medium",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000104'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'A1-U01-OUT-02',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q04",
          "type": "fill_in_the_blank",
          "outcome_ref": "A1-U01-OUT-02",
          "instruction_es": "Completa con el pronombre sujeto + be (afirmativo) referido a la ciudad.",
          "prompt": "Completa el espacio usando el pronombre para 'Bogotá' + be:",
          "stimulus": "Bogotá is in Colombia. ___ a big city.",
          "input_hint_es": "1 o 2 palabras (contraída o completa).",
          "skill_tags": ["grammar"],
          "grammar_tags": ["GRM-A1-01", "GRM-A1-02"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000105'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'A1-U01-OUT-02',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q05",
          "type": "fill_in_the_blank",
          "outcome_ref": "A1-U01-OUT-02",
          "instruction_es": "Completa con la forma NEGATIVA de be para 'we'.",
          "prompt": "Indica que nosotros NO somos estudiantes:",
          "stimulus": "We ___ students. We are teachers.",
          "input_hint_es": "Forma negativa de 'are' (contraída o completa).",
          "skill_tags": ["grammar"],
          "grammar_tags": ["GRM-A1-02"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000106'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'A1-U01-OUT-03',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q06",
          "type": "fill_in_the_blank",
          "outcome_ref": "A1-U01-OUT-03",
          "instruction_es": "Completa la pregunta abierta de origen con la palabra que falta al final.",
          "prompt": "Completa con la preposición que falta:",
          "stimulus": "Where are Ana and Marco ___?",
          "input_hint_es": "Escribe 1 palabra.",
          "skill_tags": ["grammar", "vocabulary"],
          "grammar_tags": ["GRM-A1-03"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000107'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q07',
        7,
        'word_ordering',
        'A1-U01-OUT-03',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q07",
          "type": "word_ordering",
          "outcome_ref": "A1-U01-OUT-03",
          "instruction_es": "Ordena las palabras para preguntar el nombre de alguien.",
          "prompt": "Construye la pregunta correctamente:",
          "tokens": ["name?", "is", "your", "What"],
          "skill_tags": ["grammar"],
          "grammar_tags": ["GRM-A1-02", "GRM-A1-03"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000108'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q08',
        8,
        'word_ordering',
        'A1-U01-OUT-04',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q08",
          "type": "word_ordering",
          "outcome_ref": "A1-U01-OUT-04",
          "instruction_es": "Ordena las palabras para presentar a tu colega David.",
          "prompt": "Construye la presentación de una tercera persona:",
          "tokens": ["colleague,", "is", "David.", "my", "This"],
          "skill_tags": ["grammar", "spoken_interaction_guided"],
          "grammar_tags": ["GRM-A1-02"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "medium",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000109'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q09',
        9,
        'reading_comprehension',
        'A1-U01-OUT-04',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q09",
          "type": "reading_comprehension",
          "outcome_ref": "A1-U01-OUT-04",
          "instruction_es": "Responde según el texto 'Conference Name Badges & Bio'.",
          "prompt": "¿Cuál es la profesión de Samir según la lectura?",
          "options": [
            { "id": "a", "text": "He is a doctor." },
            { "id": "b", "text": "He is an engineer." },
            { "id": "c", "text": "He is a student." },
            { "id": "d", "text": "He is a teacher." }
          ],
          "skill_tags": ["reading"],
          "grammar_tags": ["GRM-A1-02", "GRM-A1-04"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "easy",
          "points": 1
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000110'::uuid,
        '30000000-0000-4000-8000-000000000101'::uuid,
        'A1-U01-ASSESS-Q10',
        10,
        'true_false',
        'A1-U01-OUT-04',
        1,
        $json${
          "exercise_id": "A1-U01-ASSESS-Q10",
          "type": "true_false",
          "outcome_ref": "A1-U01-OUT-04",
          "instruction_es": "Responde Verdadero o Falso según el texto 'Conference Name Badges & Bio'.",
          "prompt": "Clara is a student from Ecuador.",
          "options": [
            { "id": "true", "text": "True (Verdadero)" },
            { "id": "false", "text": "False (Falso)" }
          ],
          "skill_tags": ["reading"],
          "grammar_tags": ["GRM-A1-02"],
          "vocabulary_tags": ["VOC-A1-01"],
          "difficulty": "medium",
          "points": 1
        }$json$::jsonb
      );

    -- Insertar las 10 claves de respuesta aisladas en servidor
    insert into public.assessment_answer_keys (
      assessment_item_id,
      answer_spec
    )
    values
      (
        '40000000-0000-4000-8000-000000000101'::uuid,
        $json${
          "exercise_type": "multiple_choice",
          "correct_option_id": "b",
          "expected_answer": "Good night! See you later!",
          "accepted_answers": ["b"],
          "feedback_correct_es": "¡Correcto! Al despedirte por la noche se usa 'Good night' (y 'See you later').",
          "feedback_incorrect_es": "Para despedirte por la noche la expresión correcta es 'Good night! See you later!'.",
          "feedback_by_distractor": {
            "a": "'Good evening' se usa para saludar al llegar, no para despedirse.",
            "c": "'Nice to meet you' se usa al conocer a alguien por primera vez.",
            "d": "'Good afternoon' es un saludo de la tarde."
          },
          "explanation_es": "Recuerda la distinción: Good evening = saludo al llegar de noche; Good night = despedida nocturna.",
          "example_en": "Good night! See you later!",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000102'::uuid,
        $json${
          "exercise_type": "multiple_choice",
          "correct_option_id": "c",
          "expected_answer": "He is an engineer from Chile.",
          "accepted_answers": ["c"],
          "feedback_correct_es": "¡Exacto! Concordancia correcta ('He is') + artículo correcto antes de sonido vocal ('an engineer').",
          "feedback_incorrect_es": "Verifica sujeto+verbo ('He is') y artículo obligatorio antes de sonido vocálico ('an engineer').",
          "feedback_by_distractor": {
            "a": "Falta el artículo 'an' antes de la profesión en singular.",
            "b": "'engineer' empieza con sonido vocal, por lo que requiere 'an', no 'a'.",
            "d": "'He' va con 'is', nunca con 'are'."
          },
          "explanation_es": "Con profesiones en singular siempre incluimos a/an según el sonido inicial de la palabra.",
          "example_en": "He is an engineer from Chile.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000103'::uuid,
        $json${
          "exercise_type": "multiple_choice",
          "correct_option_id": "b",
          "expected_answer": "Yes, she is.",
          "accepted_answers": ["b"],
          "feedback_correct_es": "¡Correcto! Pronombre sujeto 'she' + 'is' sin contracción.",
          "feedback_incorrect_es": "La respuesta corta afirmativa correcta para Sofia es 'Yes, she is.' (sin contracción y con pronombre sujeto).",
          "feedback_by_distractor": {
            "a": "Las respuestas cortas afirmativas con be nunca se contraen ('*Yes, she's' es incorrecto).",
            "c": "En respuestas afirmativas el sujeto va antes del verbo ('she is', no 'is she').",
            "d": "'her' no es pronombre sujeto; el sujeto femenino es 'she'."
          },
          "explanation_es": "Orden de respuesta corta afirmativa: Yes, + pronombre sujeto + am/is/are.",
          "example_en": "Is Sofia an architect? — Yes, she is.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000104'::uuid,
        $json${
          "exercise_type": "fill_in_the_blank",
          "expected_answer": "It's",
          "accepted_answers": ["It's", "It is"],
          "normalization_rules": {
            "unicode_nfc": true,
            "trim_whitespace": true,
            "collapse_internal_whitespace": true,
            "case_insensitive": true,
            "normalize_typographic_apostrophe": true,
            "strip_terminal_punctuation": false
          },
          "feedback_correct_es": "¡Muy bien! Para referirte a Bogotá (una ciudad) usas 'It's' o 'It is'.",
          "feedback_incorrect_es": "Una ciudad usa el pronombre sujeto 'It' seguido de 'is': 'It's' o 'It is'.",
          "common_error_feedback": {
            "is": "Falta el sujeto obligatorio 'It': escribe 'It's' o 'It is'.",
            "its": "Recuerda el apóstrofo para la contracción de 'It is': \"It's\"."
          },
          "explanation_es": "En inglés nunca se omite el sujeto; para ciudades y lugares en singular se usa 'It'.",
          "example_en": "Bogotá is in Colombia. It's a big city.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000105'::uuid,
        $json${
          "exercise_type": "fill_in_the_blank",
          "expected_answer": "aren't",
          "accepted_answers": ["aren't", "are not", "'re not"],
          "normalization_rules": {
            "unicode_nfc": true,
            "trim_whitespace": true,
            "collapse_internal_whitespace": true,
            "case_insensitive": true,
            "normalize_typographic_apostrophe": true,
            "strip_terminal_punctuation": false
          },
          "feedback_correct_es": "¡Correcto! Con 'We' la negación de be es 'aren't' o 'are not'.",
          "feedback_incorrect_es": "Con 'We' usamos la forma plural negativa de be: 'aren't' o 'are not'.",
          "common_error_feedback": {
            "isn't": "'isn't' es singular (he/she/it); con 'We' usamos 'aren't'.",
            "not": "Falta el verbo 'are': escribe 'aren't' o 'are not'."
          },
          "explanation_es": "Negativo de 'we are': 'we aren't' / 'we are not' / 'we're not'.",
          "example_en": "We aren't students. We are teachers.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000106'::uuid,
        $json${
          "exercise_type": "fill_in_the_blank",
          "expected_answer": "from",
          "accepted_answers": ["from"],
          "normalization_rules": {
            "unicode_nfc": true,
            "trim_whitespace": true,
            "collapse_internal_whitespace": true,
            "case_insensitive": true,
            "normalize_typographic_apostrophe": false,
            "strip_terminal_punctuation": false
          },
          "feedback_correct_es": "¡Exacto! 'Where are Ana and Marco from?' coloca 'from' al final.",
          "feedback_incorrect_es": "Para preguntar el origen de alguien falta la preposición 'from' al final de la pregunta.",
          "explanation_es": "La estructura fija de pregunta de origen es 'Where + am/is/are + sujeto + from?'.",
          "example_en": "Where are Ana and Marco from? — They're from Argentina.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000107'::uuid,
        $json${
          "exercise_type": "word_ordering",
          "expected_answer": "What is your name?",
          "expected_token_order": ["What", "is", "your", "name?"],
          "accepted_answers": ["What is your name?"],
          "normalization_rules": {
            "unicode_nfc": true,
            "trim_whitespace": true,
            "collapse_internal_whitespace": true,
            "case_insensitive": false,
            "normalize_typographic_apostrophe": false,
            "strip_terminal_punctuation": false
          },
          "feedback_correct_es": "¡Perfecto! 'What is your name?' tiene el orden exacto de pregunta abierta con be.",
          "feedback_incorrect_es": "El orden correcto es: 'What' + 'is' + 'your' + 'name?'.",
          "explanation_es": "Las preguntas con What colocan el verbo 'is' antes de 'your name'.",
          "example_en": "What is your name? — My name is Clara.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000108'::uuid,
        $json${
          "exercise_type": "word_ordering",
          "expected_answer": "This is my colleague, David.",
          "expected_token_order": ["This", "is", "my", "colleague,", "David."],
          "accepted_answers": ["This is my colleague, David."],
          "normalization_rules": {
            "unicode_nfc": true,
            "trim_whitespace": true,
            "collapse_internal_whitespace": true,
            "case_insensitive": false,
            "normalize_typographic_apostrophe": false,
            "strip_terminal_punctuation": false
          },
          "feedback_correct_es": "¡Excelente! 'This is my colleague, David.' es la fórmula natural para presentar a un colega.",
          "feedback_incorrect_es": "El orden correcto para presentar a alguien es: 'This' + 'is' + 'my' + 'colleague,' + 'David.'.",
          "explanation_es": "Usa siempre 'This is…' al presentar a una tercera persona.",
          "example_en": "This is my colleague, David. He's from Peru.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000109'::uuid,
        $json${
          "exercise_type": "reading_comprehension",
          "correct_option_id": "b",
          "expected_answer": "He is an engineer.",
          "accepted_answers": ["b"],
          "evidence_span": "Conference Name Badges & Bio: \"This is my colleague, Samir. He's from Jordan, and he's an engineer.\"",
          "feedback_correct_es": "¡Correcto! El texto indica claramente que Samir es ingeniero ('he's an engineer').",
          "feedback_incorrect_es": "Vuelve a leer la oración sobre Samir: \"He's from Jordan, and he's an engineer.\"",
          "feedback_by_distractor": {
            "a": "Clara es la médica ('I'm a doctor'), no Samir.",
            "c": "Clara aclara que no es estudiante y el texto no dice que Samir sea estudiante.",
            "d": "No se menciona la palabra 'teacher' en el texto."
          },
          "explanation_es": "Conectar el pronombre 'he' con el nombre previo ('Samir') permite ubicar su profesión exacta.",
          "example_en": "Samir is an engineer from Jordan.",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000000110'::uuid,
        $json${
          "exercise_type": "true_false",
          "correct_option_id": "false",
          "expected_answer": "False",
          "accepted_answers": ["false"],
          "evidence_span": "Conference Name Badges & Bio: \"I'm from Quito, Ecuador. I'm a doctor, and I'm not a student.\"",
          "feedback_correct_es": "¡Bien visto! Es Falso: aunque Clara sí es de Ecuador, aclara expresamente \"I'm not a student\" (es médica).",
          "feedback_incorrect_es": "Cuidado con el detalle negativo: Clara sí es de Ecuador, pero dice \"I'm a doctor, and I'm NOT a student.\"",
          "explanation_es": "Para que una afirmación sea Verdadera, TODAS sus partes deben coincidir con el texto.",
          "example_en": "Clara is from Ecuador, and she's a doctor (not a student).",
          "review_status": "verified_independently_draft"
        }$json$::jsonb
      );

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000000101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000000101'::uuid
where id = 'A1-U01-ASSESS'
  and current_published_version_id is null;
