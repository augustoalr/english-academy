-- T-08: Persistencia de progreso (lesson_progress) y finalización validada de lección (complete_lesson)
-- Depende de T-02 (private.is_admin(), private.set_updated_at()), T-04 (catálogo y versiones) y T-05 (exercise_attempts).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
--
-- Plan de vuelta atrás (rollback seguro sin afectar tablas de T-02/T-04/T-05):
--   drop trigger if exists sync_lesson_progress_on_attempt on public.exercise_attempts;
--   drop function if exists public.complete_lesson(uuid);
--   drop function if exists private.sync_lesson_progress_on_attempt();
--   drop table if exists public.lesson_progress;

-- 1. Tabla de progreso por estudiante y lección
create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete restrict,
  lesson_version_id uuid not null,
  content_version integer not null check (content_version > 0),
  status text not null check (status in ('in_progress', 'completed')),
  required_exercises_count smallint not null check (required_exercises_count > 0),
  submitted_exercises_count smallint not null default 0 check (submitted_exercises_count >= 0),
  correct_exercises_count smallint not null default 0 check (
    correct_exercises_count >= 0
    and correct_exercises_count <= submitted_exercises_count
  ),
  started_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  completed_at timestamptz null,
  completed_lesson_version_id uuid null,
  completed_content_version integer null check (
    completed_content_version is null
    or completed_content_version > 0
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id),
  constraint lesson_progress_lesson_version_fkey
    foreign key (lesson_id, lesson_version_id)
    references public.lesson_versions (lesson_id, id)
    on delete restrict,
  constraint lesson_progress_completed_lesson_version_fkey
    foreign key (lesson_id, completed_lesson_version_id)
    references public.lesson_versions (lesson_id, id)
    on delete restrict,
  constraint lesson_progress_completion_coherence_check check (
    (
      status = 'completed'
      and completed_at is not null
      and completed_lesson_version_id is not null
      and completed_content_version is not null
      and submitted_exercises_count >= required_exercises_count
    )
    or (
      status = 'in_progress'
      and completed_at is null
      and completed_lesson_version_id is null
      and completed_content_version is null
    )
  )
);

-- Índices en claves foráneas y patrones de lectura
create index idx_lesson_progress_user_status
  on public.lesson_progress (user_id, status);

create index idx_lesson_progress_lesson_id
  on public.lesson_progress (lesson_id);

create index idx_lesson_progress_lesson_version
  on public.lesson_progress (lesson_id, lesson_version_id);

create index idx_lesson_progress_completed_lesson_version
  on public.lesson_progress (lesson_id, completed_lesson_version_id)
  where completed_lesson_version_id is not null;

create trigger set_lesson_progress_updated_at
  before update on public.lesson_progress
  for each row
  execute function private.set_updated_at();

-- Principio de mínimo privilegio y RLS en public.lesson_progress
-- Escritura permitida únicamente vía trigger/RPC de servidor (0 políticas de escritura directa).
revoke all on public.lesson_progress from public, anon, authenticated;
grant select on public.lesson_progress to authenticated;

alter table public.lesson_progress enable row level security;

create policy lesson_progress_select_own_or_admin
  on public.lesson_progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );

-- 2. Trigger para sincronizar lesson_progress en estado 'in_progress' tras cada intento
-- Protege cualquier fila ya completada contra regresiones de estado o sobrescritura de metadata de cierre.
create or replace function private.sync_lesson_progress_on_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_required_count smallint;
  v_submitted_count smallint;
  v_correct_count smallint;
begin
  select count(*)::smallint
  into v_required_count
  from public.exercise_versions as ev
  join public.exercises as e
    on e.id = ev.exercise_id
    and e.lesson_id = new.lesson_id
  where ev.lesson_version_id = new.lesson_version_id
    and ev.status = 'published';

  if coalesce(v_required_count, 0) = 0 then
    return new;
  end if;

  select
    count(distinct ea.exercise_version_id)::smallint,
    count(distinct ea.exercise_version_id) filter (where ea.is_correct)::smallint
  into
    v_submitted_count,
    v_correct_count
  from public.exercise_attempts as ea
  join public.exercise_versions as ev
    on ev.id = ea.exercise_version_id
    and ev.lesson_version_id = new.lesson_version_id
    and ev.status = 'published'
  join public.exercises as e
    on e.id = ev.exercise_id
    and e.lesson_id = new.lesson_id
  where ea.user_id = new.user_id
    and ea.lesson_version_id = new.lesson_version_id;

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
    last_activity_at
  )
  values (
    new.user_id,
    new.lesson_id,
    new.lesson_version_id,
    new.content_version,
    'in_progress',
    v_required_count,
    coalesce(v_submitted_count, 0),
    coalesce(v_correct_count, 0),
    new.submitted_at,
    new.submitted_at
  )
  on conflict (user_id, lesson_id) do update
  set
    lesson_version_id = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.lesson_version_id
      else excluded.lesson_version_id
    end,
    content_version = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.content_version
      else excluded.content_version
    end,
    required_exercises_count = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.required_exercises_count
      else excluded.required_exercises_count
    end,
    submitted_exercises_count = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.submitted_exercises_count
      else excluded.submitted_exercises_count
    end,
    correct_exercises_count = case
      when public.lesson_progress.status = 'completed' then
        case
          when excluded.lesson_version_id = public.lesson_progress.completed_lesson_version_id
            then least(
              public.lesson_progress.submitted_exercises_count,
              greatest(
                public.lesson_progress.correct_exercises_count,
                excluded.correct_exercises_count
              )
            )
          else public.lesson_progress.correct_exercises_count
        end
      else excluded.correct_exercises_count
    end,
    last_activity_at = greatest(
      public.lesson_progress.last_activity_at,
      excluded.last_activity_at
    );

  return new;
end;
$$;

revoke all on function private.sync_lesson_progress_on_attempt() from public, anon, authenticated;

create trigger sync_lesson_progress_on_attempt
  after insert on public.exercise_attempts
  for each row
  execute function private.sync_lesson_progress_on_attempt();

-- 3. RPC idempotente de servidor para finalizar una lección validando ejercicios obligatorios enviados
create or replace function public.complete_lesson(
  p_lesson_version_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_lesson_version_id uuid;
  v_lesson_id text;
  v_content_version integer;
  v_existing public.lesson_progress%rowtype;
  v_saved public.lesson_progress%rowtype;
  v_required_count smallint;
  v_submitted_count smallint;
  v_correct_count smallint;
  v_now timestamptz := now();
  v_already_completed boolean := false;
begin
  -- 1. Identidad obligatoria desde auth.uid()
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  -- 2. Verificar cadena publicada completa y puntero vigente
  select
    lv.id,
    lv.lesson_id,
    lv.version_number
  into
    v_lesson_version_id,
    v_lesson_id,
    v_content_version
  from public.lesson_versions as lv
  join public.lessons as l
    on l.id = lv.lesson_id
    and l.status = 'published'
    and l.current_published_version_id = lv.id
  join public.units as u
    on u.id = l.unit_id
    and u.status = 'published'
  join public.levels as lvl
    on lvl.id = u.level_id
    and lvl.status = 'published'
  join public.programs as p
    on p.id = lvl.program_id
    and p.status = 'published'
  where lv.id = p_lesson_version_id
    and lv.status = 'published';

  if not found then
    raise exception 'Lesson version not available'
      using errcode = 'P0002';
  end if;

  -- 3. Idempotencia: si ya está completada, devolver estado persistido sin mutar completed_at
  select *
  into v_existing
  from public.lesson_progress as lp
  where lp.user_id = v_user_id
    and lp.lesson_id = v_lesson_id
  for update;

  if found and v_existing.status = 'completed' then
    return jsonb_build_object(
      'lesson_id', v_existing.lesson_id,
      'lesson_version_id', v_existing.lesson_version_id,
      'content_version', v_existing.content_version,
      'status', v_existing.status,
      'required_exercises_count', v_existing.required_exercises_count,
      'submitted_exercises_count', v_existing.submitted_exercises_count,
      'correct_exercises_count', v_existing.correct_exercises_count,
      'started_at', v_existing.started_at,
      'completed_at', v_existing.completed_at,
      'completed_lesson_version_id', v_existing.completed_lesson_version_id,
      'completed_content_version', v_existing.completed_content_version,
      'already_completed', true
    );
  end if;

  -- 4. Calcular ejercicios obligatorios publicados y ejercicios distintos enviados por este usuario
  select count(*)::smallint
  into v_required_count
  from public.exercise_versions as ev
  join public.exercises as e
    on e.id = ev.exercise_id
    and e.lesson_id = v_lesson_id
  where ev.lesson_version_id = v_lesson_version_id
    and ev.status = 'published';

  if coalesce(v_required_count, 0) = 0 then
    raise exception 'Lesson version has no published exercises'
      using errcode = 'P0002';
  end if;

  select
    count(distinct ea.exercise_version_id)::smallint,
    count(distinct ea.exercise_version_id) filter (where ea.is_correct)::smallint
  into
    v_submitted_count,
    v_correct_count
  from public.exercise_attempts as ea
  join public.exercise_versions as ev
    on ev.id = ea.exercise_version_id
    and ev.lesson_version_id = v_lesson_version_id
    and ev.status = 'published'
  join public.exercises as e
    on e.id = ev.exercise_id
    and e.lesson_id = v_lesson_id
  where ea.user_id = v_user_id
    and ea.lesson_version_id = v_lesson_version_id;

  -- 5. Exigir envío real de todos los ejercicios obligatorios (nunca solo scroll pasivo)
  if coalesce(v_submitted_count, 0) < v_required_count then
    raise exception 'Required exercises not submitted'
      using errcode = 'P0001',
            hint = 'INCOMPLETE_REQUIRED_EXERCISES';
  end if;

  -- 6. Upsert idempotente seguro ante concurrencia (preserva started_at y metadata previa si existiera)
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
    v_user_id,
    v_lesson_id,
    v_lesson_version_id,
    v_content_version,
    'completed',
    v_required_count,
    v_submitted_count,
    coalesce(v_correct_count, 0),
    v_now,
    v_now,
    v_now,
    v_lesson_version_id,
    v_content_version
  )
  on conflict (user_id, lesson_id) do update
  set
    lesson_version_id = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.lesson_version_id
      else excluded.lesson_version_id
    end,
    content_version = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.content_version
      else excluded.content_version
    end,
    status = 'completed',
    required_exercises_count = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.required_exercises_count
      else excluded.required_exercises_count
    end,
    submitted_exercises_count = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.submitted_exercises_count
      else excluded.submitted_exercises_count
    end,
    correct_exercises_count = case
      when public.lesson_progress.status = 'completed'
        then public.lesson_progress.correct_exercises_count
      else excluded.correct_exercises_count
    end,
    last_activity_at = greatest(
      public.lesson_progress.last_activity_at,
      excluded.last_activity_at
    ),
    completed_at = coalesce(
      public.lesson_progress.completed_at,
      excluded.completed_at
    ),
    completed_lesson_version_id = coalesce(
      public.lesson_progress.completed_lesson_version_id,
      excluded.completed_lesson_version_id
    ),
    completed_content_version = coalesce(
      public.lesson_progress.completed_content_version,
      excluded.completed_content_version
    )
  returning * into v_saved;

  v_already_completed := (v_saved.completed_at is distinct from v_now);

  -- 7. Devolver respuesta pública sin claves prohibidas
  return jsonb_build_object(
    'lesson_id', v_saved.lesson_id,
    'lesson_version_id', v_saved.lesson_version_id,
    'content_version', v_saved.content_version,
    'status', v_saved.status,
    'required_exercises_count', v_saved.required_exercises_count,
    'submitted_exercises_count', v_saved.submitted_exercises_count,
    'correct_exercises_count', v_saved.correct_exercises_count,
    'started_at', v_saved.started_at,
    'completed_at', v_saved.completed_at,
    'completed_lesson_version_id', v_saved.completed_lesson_version_id,
    'completed_content_version', v_saved.completed_content_version,
    'already_completed', v_already_completed
  );
end;
$$;

revoke all on function public.complete_lesson(uuid) from public, anon, authenticated;
grant execute on function public.complete_lesson(uuid) to authenticated;
