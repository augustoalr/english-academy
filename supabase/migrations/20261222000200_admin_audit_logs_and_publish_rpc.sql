-- T-10: Flujo mínimo de publicación administrativa (audit_logs append-only y RPCs de versionado inmutable)
-- Depende de T-02 (private.is_admin()), T-04 (catálogo curricular, versiones e inmutabilidad) y T-09 (review_items).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
--
-- Plan de vuelta atrás (rollback seguro sin afectar tablas de T-02/T-04/T-05/T-08/T-09):
--   drop function if exists public.publish_lesson_version(uuid, text);
--   drop function if exists public.create_lesson_draft_from_published(text, text, text, text);
--   drop trigger if exists enforce_audit_logs_append_only on public.audit_logs;
--   drop function if exists private.enforce_audit_logs_append_only();
--   drop table if exists public.audit_logs;

-- 1. Tabla append-only de auditoría administrativa
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (action in ('create_lesson_draft', 'publish_lesson_version')),
  entity_type text not null check (entity_type in ('lesson_version')),
  entity_id text not null check (char_length(btrim(entity_id)) > 0),
  lesson_id text not null references public.lessons(id) on delete restrict,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint audit_logs_metadata_is_object_check check (
    jsonb_typeof(metadata) = 'object'
  ),
  constraint audit_logs_metadata_no_answer_keys check (
    not jsonb_path_exists(
      metadata,
      '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es))'
    )
  )
);

-- Índices para lectura de auditoría y claves foráneas
create index idx_audit_logs_created_at
  on public.audit_logs (created_at desc);

create index idx_audit_logs_lesson_created_at
  on public.audit_logs (lesson_id, created_at desc);

create index idx_audit_logs_actor_user_id
  on public.audit_logs (actor_user_id);

-- Trigger append-only (impide UPDATE y DELETE incluso como owner)
create or replace function private.enforce_audit_logs_append_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'public.audit_logs is append-only; % is not allowed', tg_op
    using errcode = 'P0001';
end;
$$;

revoke all on function private.enforce_audit_logs_append_only()
  from public, anon, authenticated;

create trigger enforce_audit_logs_append_only
  before update or delete on public.audit_logs
  for each row
  execute function private.enforce_audit_logs_append_only();

-- Principio de mínimo privilegio y RLS en public.audit_logs
-- Escritura permitida únicamente vía RPCs administrativos SECURITY DEFINER.
revoke all on public.audit_logs from public, anon, authenticated;
grant select on public.audit_logs to authenticated;

alter table public.audit_logs enable row level security;

create policy audit_logs_select_admin_only
  on public.audit_logs
  for select
  to authenticated
  using ((select private.is_admin()));

-- 2. RPC administrativo para crear una nueva versión borrador a partir de la versión publicada vigente
create or replace function public.create_lesson_draft_from_published(
  p_lesson_id text,
  p_title_es text default null,
  p_summary_es text default null,
  p_change_note_es text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_lesson_id text;
  v_title_es text;
  v_summary_es text;
  v_change_note_es text;
  v_lesson public.lessons%rowtype;
  v_source_version public.lesson_versions%rowtype;
  v_source_exercises_count integer;
  v_invalid_source_exercises_count integer;
  v_next_lesson_version_number integer;
  v_final_title_es text;
  v_final_summary_es text;
  v_cloned_content_json jsonb;
  v_draft_version_id uuid;
  v_created_at timestamptz;
  v_ev record;
  v_next_ev_version_number integer;
  v_cloned_prompt_payload jsonb;
  v_new_ev_id uuid;
  v_cloned_exercises_count integer := 0;
  v_audit_log_id uuid;
begin
  -- 1. Verificación estricta de autenticación y rol admin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501',
            hint = 'UNAUTHENTICATED';
  end if;

  if not (select private.is_admin()) then
    raise exception 'Admin role required'
      using errcode = '42501',
            hint = 'ADMIN_ROLE_REQUIRED';
  end if;

  -- 2. Validación de parámetros de entrada
  if p_lesson_id is null or char_length(btrim(p_lesson_id)) = 0 then
    raise exception 'Lesson id is required'
      using errcode = '22023';
  end if;
  v_lesson_id := btrim(p_lesson_id);

  if p_title_es is not null then
    if char_length(p_title_es) > 200 or char_length(btrim(p_title_es)) = 0 then
      raise exception 'Invalid title_es parameter'
        using errcode = '22023';
    end if;
    v_title_es := btrim(p_title_es);
  end if;

  if p_summary_es is not null then
    if char_length(p_summary_es) > 1000 or char_length(btrim(p_summary_es)) = 0 then
      raise exception 'Invalid summary_es parameter'
        using errcode = '22023';
    end if;
    v_summary_es := btrim(p_summary_es);
  end if;

  if p_change_note_es is not null then
    if char_length(p_change_note_es) > 500 then
      raise exception 'Invalid change_note_es parameter'
        using errcode = '22023';
    end if;
    v_change_note_es := nullif(btrim(p_change_note_es), '');
  end if;

  -- 3. Bloqueo acotado sobre la lección y lectura de versión publicada vigente
  select *
  into v_lesson
  from public.lessons as l
  where l.id = v_lesson_id
  for update;

  if not found or v_lesson.current_published_version_id is null then
    raise exception 'Published lesson % not found', v_lesson_id
      using errcode = 'P0002';
  end if;

  select *
  into v_source_version
  from public.lesson_versions as lv
  where lv.id = v_lesson.current_published_version_id
    and lv.lesson_id = v_lesson.id
    and lv.status = 'published';

  if not found then
    raise exception 'Current published lesson version for % not found', v_lesson_id
      using errcode = 'P0002';
  end if;

  -- 4. Evitar borradores abiertos duplicados para la misma lección
  if exists (
    select 1
    from public.lesson_versions as lv
    where lv.lesson_id = v_lesson.id
      and lv.status = 'draft'
  ) then
    raise exception 'A draft already exists for lesson %', v_lesson.id
      using errcode = 'P0001',
            hint = 'DRAFT_ALREADY_EXISTS';
  end if;

  -- 5. Validar que la versión publicada fuente tenga ejercicios publicados de esa lección y claves válidas
  select
    count(*),
    count(*) filter (
      where ev.status <> 'published'
        or e.lesson_id <> v_lesson.id
        or eak.exercise_version_id is null
        or jsonb_typeof(eak.answer_spec) <> 'object'
    )
  into
    v_source_exercises_count,
    v_invalid_source_exercises_count
  from public.exercise_versions as ev
  join public.exercises as e
    on e.id = ev.exercise_id
  left join public.exercise_answer_keys as eak
    on eak.exercise_version_id = ev.id
  where ev.lesson_version_id = v_source_version.id;

  if v_source_exercises_count = 0 or v_invalid_source_exercises_count > 0 then
    raise exception 'Source published version for lesson % has incomplete exercises or answer keys', v_lesson.id
      using errcode = 'P0001',
            hint = 'INCOMPLETE_DRAFT_EXERCISES';
  end if;

  -- 6. Clonar versión de lección, content_json coherente, exercise_versions y exercise_answer_keys
  select coalesce(max(lv.version_number), 0) + 1
  into v_next_lesson_version_number
  from public.lesson_versions as lv
  where lv.lesson_id = v_lesson.id;

  v_final_title_es := coalesce(v_title_es, v_source_version.title_es);
  v_final_summary_es := coalesce(v_summary_es, v_source_version.summary_es);

  if jsonb_typeof(v_source_version.content_json -> 'sections') = 'array' then
    select jsonb_set(
      v_source_version.content_json,
      '{sections}',
      coalesce(
        (
          select jsonb_agg(
            case
              when jsonb_typeof(sec) = 'object'
                and sec ->> 'type' = 'practice'
                and jsonb_typeof(sec -> 'exercises') = 'array'
              then jsonb_set(
                sec,
                '{exercises}',
                coalesce(
                  (
                    select jsonb_agg(
                      case
                        when jsonb_typeof(ex) = 'object'
                        then jsonb_set(
                          ex,
                          '{content_version}',
                          to_jsonb(v_next_lesson_version_number),
                          true
                        )
                        else ex
                      end
                      order by ex_ord
                    )
                    from jsonb_array_elements(sec -> 'exercises') with ordinality as ex_t(ex, ex_ord)
                  ),
                  '[]'::jsonb
                ),
                true
              )
              else sec
            end
            order by sec_ord
          )
          from jsonb_array_elements(v_source_version.content_json -> 'sections') with ordinality as sec_t(sec, sec_ord)
        ),
        '[]'::jsonb
      ),
      true
    )
    into v_cloned_content_json;
  else
    v_cloned_content_json := v_source_version.content_json;
  end if;

  insert into public.lesson_versions (
    lesson_id,
    version_number,
    status,
    title_en,
    title_es,
    summary_es,
    estimated_minutes,
    content_json,
    published_at,
    published_by,
    retired_at
  )
  values (
    v_lesson.id,
    v_next_lesson_version_number,
    'draft',
    v_source_version.title_en,
    v_final_title_es,
    v_final_summary_es,
    v_source_version.estimated_minutes,
    v_cloned_content_json,
    null,
    null,
    null
  )
  returning id, created_at
  into v_draft_version_id, v_created_at;

  for v_ev in
    select
      ev.exercise_id,
      ev.exercise_type,
      ev.prompt_payload,
      ev.points,
      eak.answer_spec
    from public.exercise_versions as ev
    join public.exercises as e
      on e.id = ev.exercise_id
      and e.lesson_id = v_lesson.id
    join public.exercise_answer_keys as eak
      on eak.exercise_version_id = ev.id
    where ev.lesson_version_id = v_source_version.id
      and ev.status = 'published'
    order by e.sort_order asc, ev.exercise_id asc
  loop
    select coalesce(max(ev2.version_number), 0) + 1
    into v_next_ev_version_number
    from public.exercise_versions as ev2
    where ev2.exercise_id = v_ev.exercise_id;

    v_cloned_prompt_payload := jsonb_set(
      v_ev.prompt_payload,
      '{content_version}',
      to_jsonb(v_next_lesson_version_number),
      true
    );

    insert into public.exercise_versions (
      exercise_id,
      lesson_version_id,
      version_number,
      status,
      exercise_type,
      prompt_payload,
      points
    )
    values (
      v_ev.exercise_id,
      v_draft_version_id,
      v_next_ev_version_number,
      'draft',
      v_ev.exercise_type,
      v_cloned_prompt_payload,
      v_ev.points
    )
    returning id into v_new_ev_id;

    insert into public.exercise_answer_keys (
      exercise_version_id,
      answer_spec
    )
    values (
      v_new_ev_id,
      v_ev.answer_spec
    );

    v_cloned_exercises_count := v_cloned_exercises_count + 1;
  end loop;

  -- 7. Registrar trazabilidad en audit_logs y devolver respuesta pública
  insert into public.audit_logs (
    actor_user_id,
    action,
    entity_type,
    entity_id,
    lesson_id,
    metadata
  )
  values (
    v_user_id,
    'create_lesson_draft',
    'lesson_version',
    v_draft_version_id::text,
    v_lesson.id,
    jsonb_build_object(
      'draft_version_id', v_draft_version_id,
      'version_number', v_next_lesson_version_number,
      'source_version_id', v_source_version.id,
      'source_version_number', v_source_version.version_number,
      'title_es', v_final_title_es,
      'cloned_exercises_count', v_cloned_exercises_count,
      'change_note_es', v_change_note_es
    )
  )
  returning id into v_audit_log_id;

  return jsonb_build_object(
    'lesson_id', v_lesson.id,
    'draft_version_id', v_draft_version_id,
    'version_number', v_next_lesson_version_number,
    'source_version_id', v_source_version.id,
    'source_version_number', v_source_version.version_number,
    'title_es', v_final_title_es,
    'summary_es', v_final_summary_es,
    'cloned_exercises_count', v_cloned_exercises_count,
    'audit_log_id', v_audit_log_id,
    'created_at', v_created_at
  );
end;
$$;

revoke all on function public.create_lesson_draft_from_published(text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.create_lesson_draft_from_published(text, text, text, text)
  to authenticated;

-- 3. RPC administrativo para publicar atómicamente una versión borrador como versión inmutable
create or replace function public.publish_lesson_version(
  p_lesson_version_id uuid,
  p_reason_es text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_reason_es text;
  v_lesson_id text;
  v_lesson public.lessons%rowtype;
  v_draft public.lesson_versions%rowtype;
  v_draft_exercises_count integer;
  v_non_draft_ev_count integer;
  v_foreign_lesson_ev_count integer;
  v_missing_keys_ev_count integer;
  v_previous_version_id uuid;
  v_previous_version_number integer;
  v_now timestamptz := now();
  v_audit_log_id uuid;
begin
  -- 1. Verificación estricta de autenticación y rol admin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501',
            hint = 'UNAUTHENTICATED';
  end if;

  if not (select private.is_admin()) then
    raise exception 'Admin role required'
      using errcode = '42501',
            hint = 'ADMIN_ROLE_REQUIRED';
  end if;

  -- 2. Validación de parámetros de entrada
  if p_lesson_version_id is null then
    raise exception 'Lesson version id is required'
      using errcode = '22023';
  end if;

  if p_reason_es is not null then
    if char_length(p_reason_es) > 500 then
      raise exception 'Invalid reason_es parameter'
        using errcode = '22023';
    end if;
    v_reason_es := nullif(btrim(p_reason_es), '');
  end if;

  -- 3. Localizar versión borrador y adquirir bloqueos acotados (lessons -> lesson_versions)
  select lv.lesson_id
  into v_lesson_id
  from public.lesson_versions as lv
  where lv.id = p_lesson_version_id;

  if not found then
    raise exception 'Lesson version % not found', p_lesson_version_id
      using errcode = 'P0002';
  end if;

  select *
  into v_lesson
  from public.lessons as l
  where l.id = v_lesson_id
  for update;

  if not found then
    raise exception 'Lesson % not found', v_lesson_id
      using errcode = 'P0002';
  end if;

  select *
  into v_draft
  from public.lesson_versions as lv
  where lv.id = p_lesson_version_id
  for update;

  if not found then
    raise exception 'Lesson version % not found', p_lesson_version_id
      using errcode = 'P0002';
  end if;

  if v_draft.status <> 'draft' then
    raise exception 'Lesson version % is not in draft status', p_lesson_version_id
      using errcode = 'P0001',
            hint = 'LESSON_VERSION_NOT_DRAFT';
  end if;

  -- 4. Validar integridad completa de ejercicios, claves y vínculos de Smart Review
  select
    count(*),
    count(*) filter (where ev.status <> 'draft'),
    count(*) filter (where e.lesson_id <> v_draft.lesson_id),
    count(*) filter (
      where eak.exercise_version_id is null
        or jsonb_typeof(eak.answer_spec) <> 'object'
    )
  into
    v_draft_exercises_count,
    v_non_draft_ev_count,
    v_foreign_lesson_ev_count,
    v_missing_keys_ev_count
  from public.exercise_versions as ev
  join public.exercises as e
    on e.id = ev.exercise_id
  left join public.exercise_answer_keys as eak
    on eak.exercise_version_id = ev.id
  where ev.lesson_version_id = p_lesson_version_id;

  if v_draft_exercises_count = 0
    or v_non_draft_ev_count > 0
    or v_foreign_lesson_ev_count > 0
    or v_missing_keys_ev_count > 0 then
    raise exception 'Draft lesson version % has incomplete or invalid exercises', p_lesson_version_id
      using errcode = 'P0001',
            hint = 'INCOMPLETE_DRAFT_EXERCISES';
  end if;

  if exists (
    select 1
    from public.review_items as ri
    where ri.lesson_id = v_draft.lesson_id
      and ri.status = 'published'
      and not exists (
        select 1
        from public.exercise_versions as ev
        where ev.lesson_version_id = p_lesson_version_id
          and ev.exercise_id = ri.linked_exercise_id
          and ev.status = 'draft'
      )
  ) then
    raise exception 'Draft lesson version % omits exercises linked by published review_items', p_lesson_version_id
      using errcode = 'P0001',
            hint = 'MISSING_REVIEW_LINKED_EXERCISES';
  end if;

  -- 5. Transición atómica en orden estricto para respetar los índices únicos parciales
  select lv.id, lv.version_number
  into v_previous_version_id, v_previous_version_number
  from public.lesson_versions as lv
  where lv.lesson_id = v_draft.lesson_id
    and lv.status = 'published';

  -- (a) Retirar exercise_versions publicados estrictamente de esta misma lección
  update public.exercise_versions as ev
  set status = 'retired'
  from public.exercises as e
  where e.id = ev.exercise_id
    and e.lesson_id = v_draft.lesson_id
    and ev.status = 'published';

  -- (b) Retirar la lesson_version publicada previa (si existe)
  if v_previous_version_id is not null then
    update public.lesson_versions
    set
      status = 'retired',
      retired_at = v_now
    where id = v_previous_version_id
      and lesson_id = v_draft.lesson_id
      and status = 'published';
  end if;

  -- (c) Promover la versión borrador a publicada inmutable
  update public.lesson_versions
  set
    status = 'published',
    published_at = v_now,
    published_by = v_user_id
  where id = p_lesson_version_id
    and lesson_id = v_draft.lesson_id
    and status = 'draft';

  -- (d) Promover los exercise_versions del borrador a publicados inmutables
  update public.exercise_versions
  set status = 'published'
  where lesson_version_id = p_lesson_version_id
    and status = 'draft';

  -- (e) Actualizar puntero vigente de la lección sin alterar intentos ni progreso previo
  update public.lessons
  set
    current_published_version_id = p_lesson_version_id,
    status = 'published'
  where id = v_draft.lesson_id;

  -- 6. Registrar auditoría append-only y devolver respuesta pública
  insert into public.audit_logs (
    actor_user_id,
    action,
    entity_type,
    entity_id,
    lesson_id,
    metadata
  )
  values (
    v_user_id,
    'publish_lesson_version',
    'lesson_version',
    p_lesson_version_id::text,
    v_draft.lesson_id,
    jsonb_build_object(
      'published_version_id', p_lesson_version_id,
      'published_version_number', v_draft.version_number,
      'retired_version_id', v_previous_version_id,
      'retired_version_number', v_previous_version_number,
      'published_exercises_count', v_draft_exercises_count,
      'reason_es', v_reason_es
    )
  )
  returning id into v_audit_log_id;

  return jsonb_build_object(
    'lesson_id', v_draft.lesson_id,
    'published_version_id', p_lesson_version_id,
    'published_version_number', v_draft.version_number,
    'retired_version_id', v_previous_version_id,
    'retired_version_number', v_previous_version_number,
    'published_exercises_count', v_draft_exercises_count,
    'published_at', v_now,
    'published_by', v_user_id,
    'audit_log_id', v_audit_log_id
  );
end;
$$;

revoke all on function public.publish_lesson_version(uuid, text)
  from public, anon, authenticated;
grant execute on function public.publish_lesson_version(uuid, text)
  to authenticated;
