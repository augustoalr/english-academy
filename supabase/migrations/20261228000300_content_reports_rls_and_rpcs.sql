-- T-21: Reportes de errores de contenido (public.content_reports, RLS y RPCs de envío y triaje)
-- Depende de T-02 (private.is_admin(), private.set_updated_at()), T-04 (catálogo curricular publicado)
-- y T-17 (public.unit_assessments con unique (id, unit_id) y public.assessment_versions).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
-- Nota: esta migración es 100 % idempotente (re-ejecutable sin errores) y no modifica public.audit_logs.
--
-- Plan de vuelta atrás (rollback seguro sin afectar tablas de T-02/T-04/T-05/T-08/T-09/T-10/T-14/T-15/T-17/T-18):
--   ADVERTENCIA: si ya existen reportes enviados por estudiantes reales en public.content_reports,
--   realizar un backup/export previo antes de eliminar la tabla.
--   Para revertir completamente en orden inverso de dependencias:
--   1. Revocar y eliminar las RPCs públicas:
--      drop function if exists public.resolve_content_report(uuid, text, text);
--      drop function if exists public.submit_content_report(text, text, text, text);
--   2. Eliminar el trigger y la tabla de reportes:
--      drop trigger if exists set_content_reports_updated_at on public.content_reports;
--      drop table if exists public.content_reports;

-- 1. Tabla idempotente de reportes de errores de contenido
create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('lesson', 'assessment')),
  target_id text not null check (
    char_length(target_id) between 1 and 120
    and char_length(btrim(target_id, E' \t\n\r\f\u000B\u00A0')) >= 1
  ),
  unit_id text not null references public.units(id) on delete restrict,
  lesson_id text null references public.lessons(id) on delete restrict,
  assessment_id text null,
  category text not null check (
    category in (
      'typo',
      'translation',
      'answer_key',
      'audio_or_media',
      'ui_bug',
      'other'
    )
  ),
  description_es text not null check (
    char_length(description_es) between 10 and 1000
    and char_length(btrim(description_es, E' \t\n\r\f\u000B\u00A0')) >= 10
  ),
  status text not null default 'open' check (
    status in ('open', 'in_review', 'resolved', 'dismissed')
  ),
  resolution_note_es text check (
    resolution_note_es is null
    or (
      char_length(resolution_note_es) between 1 and 1000
      and char_length(btrim(resolution_note_es, E' \t\n\r\f\u000B\u00A0')) >= 1
    )
  ),
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_reports_assessment_unit_fkey
    foreign key (assessment_id, unit_id)
    references public.unit_assessments (id, unit_id)
    on delete restrict,
  constraint content_reports_target_coherence_check check (
    (
      target_type = 'lesson'
      and lesson_id is not null
      and assessment_id is null
      and target_id = lesson_id
    )
    or (
      target_type = 'assessment'
      and lesson_id is null
      and assessment_id is not null
      and target_id = assessment_id
    )
  ),
  constraint content_reports_resolution_coherence_check check (
    (
      status in ('open', 'in_review')
      and resolved_at is null
      and resolved_by is null
    )
    or (
      status in ('resolved', 'dismissed')
      and resolved_at is not null
    )
  )
);

-- 2. Índices de consulta y claves foráneas (100 % idempotentes)
create index if not exists idx_content_reports_reporter_created
  on public.content_reports (reporter_user_id, created_at desc);

create index if not exists idx_content_reports_status_created
  on public.content_reports (status, created_at desc);

create index if not exists idx_content_reports_unit_id
  on public.content_reports (unit_id);

create index if not exists idx_content_reports_lesson_id
  on public.content_reports (lesson_id)
  where lesson_id is not null;

create index if not exists idx_content_reports_assessment_id
  on public.content_reports (assessment_id)
  where assessment_id is not null;

create index if not exists idx_content_reports_resolved_by
  on public.content_reports (resolved_by)
  where resolved_by is not null;

-- 3. Trigger updated_at (idempotente)
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'set_content_reports_updated_at'
      and tgrelid = 'public.content_reports'::regclass
      and not tgisinternal
  ) then
    create trigger set_content_reports_updated_at
      before update on public.content_reports
      for each row
      execute function private.set_updated_at();
  end if;
end;
$$;

-- 4. Privilegios mínimos y RLS (revocar GRANT ALL heredados de pg_default_acl)
-- Escritura permitida únicamente vía RPCs SECURITY DEFINER (submit_content_report / resolve_content_report).
revoke all on public.content_reports from public, anon, authenticated;
grant select on public.content_reports to authenticated;

alter table public.content_reports enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'content_reports'
      and policyname = 'content_reports_select_own_or_admin'
  ) then
    create policy content_reports_select_own_or_admin
      on public.content_reports
      for select
      to authenticated
      using (
        reporter_user_id = (select auth.uid())
        or (select private.is_admin())
      );
  end if;
end;
$$;

-- 5. RPC para envío de reportes por estudiantes autenticados (con anti-spam atómico)
create or replace function public.submit_content_report(
  p_target_type text,
  p_target_id text,
  p_category text,
  p_description_es text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_target_id text;
  v_description_es text;
  v_unit_id text;
  v_lesson_id text;
  v_assessment_id text;
  v_open_count integer;
  v_row public.content_reports%rowtype;
begin
  -- 1. Verificación estricta de autenticación
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501',
            hint = 'UNAUTHENTICATED';
  end if;

  -- 2. Validación de parámetros de entrada (misma clase de espacios con NBSP)
  if p_target_type is null or p_target_type not in ('lesson', 'assessment') then
    raise exception 'Invalid target_type parameter'
      using errcode = '22023';
  end if;

  if p_category is null or p_category not in (
    'typo',
    'translation',
    'answer_key',
    'audio_or_media',
    'ui_bug',
    'other'
  ) then
    raise exception 'Invalid category parameter'
      using errcode = '22023';
  end if;

  if p_target_id is null then
    raise exception 'Invalid target_id parameter'
      using errcode = '22023';
  end if;
  v_target_id := pg_catalog.btrim(p_target_id, E' \t\n\r\f\u000B\u00A0');
  if pg_catalog.char_length(v_target_id) < 1 or pg_catalog.char_length(v_target_id) > 120 then
    raise exception 'Invalid target_id length'
      using errcode = '22023';
  end if;

  if p_description_es is null then
    raise exception 'Invalid description_es parameter'
      using errcode = '22023';
  end if;
  v_description_es := pg_catalog.btrim(p_description_es, E' \t\n\r\f\u000B\u00A0');
  if pg_catalog.char_length(v_description_es) < 10 or pg_catalog.char_length(v_description_es) > 1000 then
    raise exception 'Invalid description_es length'
      using errcode = '22023';
  end if;

  -- 3. Verificación de cadena publicada completa y derivación de FKs en servidor
  if p_target_type = 'lesson' then
    select l.unit_id, l.id
    into v_unit_id, v_lesson_id
    from public.lessons as l
    join public.lesson_versions as lv
      on lv.id = l.current_published_version_id
      and lv.lesson_id = l.id
      and lv.status = 'published'
    join public.units as u
      on u.id = l.unit_id
      and u.status = 'published'
    join public.levels as lvl
      on lvl.id = u.level_id
      and lvl.status = 'published'
    join public.programs as p
      on p.id = lvl.program_id
      and p.status = 'published'
    where l.id = v_target_id
      and l.status = 'published';

    if not found then
      raise exception 'Target lesson % is not available', v_target_id
        using errcode = 'P0002',
              hint = 'TARGET_NOT_AVAILABLE';
    end if;
  else
    select ua.unit_id, ua.id
    into v_unit_id, v_assessment_id
    from public.unit_assessments as ua
    join public.assessment_versions as av
      on av.id = ua.current_published_version_id
      and av.assessment_id = ua.id
      and av.status = 'published'
    join public.units as u
      on u.id = ua.unit_id
      and u.status = 'published'
    join public.levels as lvl
      on lvl.id = u.level_id
      and lvl.status = 'published'
    join public.programs as p
      on p.id = lvl.program_id
      and p.status = 'published'
    where ua.id = v_target_id
      and ua.status = 'published';

    if not found then
      raise exception 'Target assessment % is not available', v_target_id
        using errcode = 'P0002',
              hint = 'TARGET_NOT_AVAILABLE';
    end if;
  end if;

  -- 4. Control anti-spam atómico por usuario (máximo 20 reportes en open / in_review)
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('content_report:' || v_user_id::text, 0)
  );

  select count(*)::integer
  into v_open_count
  from public.content_reports as cr
  where cr.reporter_user_id = v_user_id
    and cr.status in ('open', 'in_review');

  if v_open_count >= 20 then
    raise exception 'Too many open content reports for user'
      using errcode = 'P0001',
            hint = 'TOO_MANY_OPEN_REPORTS';
  end if;

  -- 5. Inserción con columnas derivadas en servidor y retorno unificado (15 campos)
  insert into public.content_reports (
    reporter_user_id,
    target_type,
    target_id,
    unit_id,
    lesson_id,
    assessment_id,
    category,
    description_es,
    status
  )
  values (
    v_user_id,
    p_target_type,
    v_target_id,
    v_unit_id,
    v_lesson_id,
    v_assessment_id,
    p_category,
    v_description_es,
    'open'
  )
  returning *
  into v_row;

  return pg_catalog.jsonb_build_object(
    'id', v_row.id,
    'reporter_user_id', v_row.reporter_user_id,
    'target_type', v_row.target_type,
    'target_id', v_row.target_id,
    'unit_id', v_row.unit_id,
    'lesson_id', v_row.lesson_id,
    'assessment_id', v_row.assessment_id,
    'category', v_row.category,
    'description_es', v_row.description_es,
    'status', v_row.status,
    'resolution_note_es', v_row.resolution_note_es,
    'resolved_by', v_row.resolved_by,
    'resolved_at', v_row.resolved_at,
    'created_at', v_row.created_at,
    'updated_at', v_row.updated_at
  );
end;
$$;

revoke all on function public.submit_content_report(text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_content_report(text, text, text, text)
  to authenticated;

-- 6. RPC administrativo para triaje y resolución de reportes
create or replace function public.resolve_content_report(
  p_report_id uuid,
  p_status text,
  p_resolution_note_es text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_note text;
  v_row public.content_reports%rowtype;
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
  if p_report_id is null then
    raise exception 'Report id is required'
      using errcode = '22023';
  end if;

  if p_status is null or p_status not in ('in_review', 'resolved', 'dismissed') then
    raise exception 'Invalid status parameter'
      using errcode = '22023';
  end if;

  if p_resolution_note_es is not null then
    v_note := pg_catalog.btrim(p_resolution_note_es, E' \t\n\r\f\u000B\u00A0');
    if pg_catalog.char_length(v_note) = 0 then
      v_note := null;
    elsif pg_catalog.char_length(v_note) > 1000 then
      raise exception 'Invalid resolution_note_es length'
        using errcode = '22023';
    end if;
  end if;

  -- 3. Bloqueo FOR UPDATE sobre el reporte
  select *
  into v_row
  from public.content_reports as cr
  where cr.id = p_report_id
  for update;

  if not found then
    raise exception 'Content report % not found', p_report_id
      using errcode = 'P0002',
            hint = 'REPORT_NOT_FOUND';
  end if;

  -- 4. Actualización atómica respetando la coherencia de resolución y retorno unificado (15 campos)
  update public.content_reports
  set
    status = p_status,
    resolution_note_es = v_note,
    resolved_by = case
      when p_status in ('resolved', 'dismissed') then v_user_id
      else null
    end,
    resolved_at = case
      when p_status in ('resolved', 'dismissed') then now()
      else null
    end
  where id = p_report_id
  returning *
  into v_row;

  return pg_catalog.jsonb_build_object(
    'id', v_row.id,
    'reporter_user_id', v_row.reporter_user_id,
    'target_type', v_row.target_type,
    'target_id', v_row.target_id,
    'unit_id', v_row.unit_id,
    'lesson_id', v_row.lesson_id,
    'assessment_id', v_row.assessment_id,
    'category', v_row.category,
    'description_es', v_row.description_es,
    'status', v_row.status,
    'resolution_note_es', v_row.resolution_note_es,
    'resolved_by', v_row.resolved_by,
    'resolved_at', v_row.resolved_at,
    'created_at', v_row.created_at,
    'updated_at', v_row.updated_at
  );
end;
$$;

revoke all on function public.resolve_content_report(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.resolve_content_report(uuid, text, text)
  to authenticated;
