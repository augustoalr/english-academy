-- T-09: Smart Review determinista (review_items, user_review_schedule, triggers y RPC submit_review_attempt)
-- Depende de T-02 (private.is_admin(), private.set_updated_at()), T-04 (catálogo y versiones),
-- T-05 (exercise_attempts y public.submit_exercise_attempt) y T-08 (lesson_progress).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
--
-- Plan de vuelta atrás (rollback seguro sin afectar tablas de T-02/T-04/T-05/T-08):
--   drop trigger if exists seed_review_schedule_on_lesson_completed on public.lesson_progress;
--   drop trigger if exists sync_review_schedule_on_attempt on public.exercise_attempts;
--   drop function if exists public.submit_review_attempt(text, jsonb);
--   drop function if exists private.seed_review_schedule_on_lesson_completed();
--   drop function if exists private.sync_review_schedule_on_attempt();
--   drop function if exists private.compute_smart_review_schedule(boolean, smallint, boolean, timestamptz);
--   drop table if exists public.user_review_schedule;
--   drop table if exists public.review_items;
--   alter table public.exercises drop constraint if exists exercises_lesson_id_id_unique;

-- 1. Integridad referencial compuesta en public.exercises para FK desde public.review_items
alter table public.exercises
  add constraint exercises_lesson_id_id_unique unique (lesson_id, id);

-- 2. Catálogo de ítems de Smart Review
create table public.review_items (
  id text primary key,
  unit_id text not null references public.units(id) on delete restrict,
  lesson_id text not null references public.lessons(id) on delete restrict,
  target_type text not null check (
    target_type in (
      'vocabulary_item',
      'grammar_concept',
      'functional_phrase',
      'exercise_template',
      'lesson_objective'
    )
  ),
  target_ref text not null,
  linked_exercise_id text not null,
  title_es text not null,
  rationale_es text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint review_items_lesson_exercise_fkey
    foreign key (lesson_id, linked_exercise_id)
    references public.exercises (lesson_id, id)
    on delete restrict
);

create index idx_review_items_unit_id
  on public.review_items (unit_id);

create index idx_review_items_lesson_status
  on public.review_items (lesson_id, status);

create index idx_review_items_linked_exercise_id
  on public.review_items (linked_exercise_id);

create trigger set_review_items_updated_at
  before update on public.review_items
  for each row
  execute function private.set_updated_at();

revoke all on public.review_items from public, anon, authenticated;
grant select on public.review_items to authenticated;

alter table public.review_items enable row level security;

create policy review_items_select_published_or_admin
  on public.review_items
  for select
  to authenticated
  using (
    (
      status = 'published'
      and exists (
        select 1
        from public.lessons as l
        where l.id = review_items.lesson_id
          and l.status = 'published'
      )
    )
    or (select private.is_admin())
  );

-- 3. Semilla idempotente de los 2 ítems reales de A1-U01-L01
insert into public.review_items (
  id,
  unit_id,
  lesson_id,
  target_type,
  target_ref,
  linked_exercise_id,
  title_es,
  rationale_es,
  status
)
values
  (
    'REV-A1-U01-L01-01',
    'A1-U01',
    'A1-U01-L01',
    'functional_phrase',
    'VOC-A1-01-02',
    'A1-U01-L01-EX01',
    'Saludo nocturno: Good evening vs. Good night',
    'Distinción crítica Good evening vs Good night para hispanohablantes.',
    'published'
  ),
  (
    'REV-A1-U01-L01-02',
    'A1-U01',
    'A1-U01-L01',
    'grammar_concept',
    'GRM-A1-02',
    'A1-U01-L01-EX03',
    'Sujeto obligatorio con el verbo be (I''m / I am)',
    'Uso obligatorio del pronombre sujeto ''I'' con ''be'' (I''m / I am).',
    'published'
  )
on conflict (id) do nothing;

-- 4. Programación individual de Smart Review por estudiante
create table public.user_review_schedule (
  user_id uuid not null references auth.users(id) on delete cascade,
  review_item_id text not null references public.review_items(id) on delete restrict,
  last_result text not null check (last_result in ('scheduled', 'correct', 'incorrect')),
  consecutive_successes smallint not null default 0 check (consecutive_successes >= 0),
  had_recent_error boolean not null default false,
  interval_days smallint not null default 0 check (interval_days in (0, 1, 3, 7, 14, 30)),
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz null,
  last_attempt_id uuid null references public.exercise_attempts(id) on delete set null,
  review_count integer not null default 0 check (review_count >= 0),
  error_count integer not null default 0 check (
    error_count >= 0
    and error_count <= review_count
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, review_item_id),
  constraint user_review_schedule_coherence_check check (
    (
      last_result = 'scheduled'
      and consecutive_successes = 0
      and had_recent_error = false
      and interval_days = 0
      and review_count = 0
      and error_count = 0
      and last_reviewed_at is null
      and last_attempt_id is null
    )
    or (
      last_result = 'incorrect'
      and consecutive_successes = 0
      and had_recent_error = true
      and interval_days = 0
      and review_count >= 1
      and error_count >= 1
      and last_reviewed_at is not null
    )
    or (
      last_result = 'correct'
      and consecutive_successes >= 1
      and had_recent_error = false
      and interval_days in (1, 3, 7, 14, 30)
      and review_count >= 1
      and last_reviewed_at is not null
    )
  )
);

create index idx_user_review_schedule_user_due
  on public.user_review_schedule (user_id, due_at asc);

create index idx_user_review_schedule_review_item_id
  on public.user_review_schedule (review_item_id);

create index idx_user_review_schedule_last_attempt_id
  on public.user_review_schedule (last_attempt_id)
  where last_attempt_id is not null;

create trigger set_user_review_schedule_updated_at
  before update on public.user_review_schedule
  for each row
  execute function private.set_updated_at();

revoke all on public.user_review_schedule from public, anon, authenticated;
grant select on public.user_review_schedule to authenticated;

alter table public.user_review_schedule enable row level security;

create policy user_review_schedule_select_own_or_admin
  on public.user_review_schedule
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );

-- 5. Planificador puro determinista (espejo 1:1 de computeNextSmartReviewSchedule en TS)
create or replace function private.compute_smart_review_schedule(
  p_is_correct boolean,
  p_prev_consecutive_successes smallint,
  p_prev_had_recent_error boolean,
  p_now timestamptz
)
returns table (
  last_result text,
  consecutive_successes smallint,
  had_recent_error boolean,
  interval_days smallint,
  due_at timestamptz
)
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_prev_successes smallint := greatest(coalesce(p_prev_consecutive_successes, 0), 0)::smallint;
  v_prev_recent_error boolean := coalesce(p_prev_had_recent_error, false);
begin
  if not coalesce(p_is_correct, false) then
    return query
    select
      'incorrect'::text,
      0::smallint,
      true,
      0::smallint,
      p_now;
    return;
  end if;

  if v_prev_recent_error or v_prev_successes <= 0 then
    return query
    select
      'correct'::text,
      1::smallint,
      false,
      1::smallint,
      p_now + interval '1 day';
    return;
  end if;

  if v_prev_successes = 1 then
    return query
    select
      'correct'::text,
      2::smallint,
      false,
      3::smallint,
      p_now + interval '3 days';
    return;
  end if;

  if v_prev_successes = 2 then
    return query
    select
      'correct'::text,
      3::smallint,
      false,
      7::smallint,
      p_now + interval '7 days';
    return;
  end if;

  if v_prev_successes = 3 then
    return query
    select
      'correct'::text,
      4::smallint,
      false,
      14::smallint,
      p_now + interval '14 days';
    return;
  end if;

  return query
  select
    'correct'::text,
    least(v_prev_successes::integer + 1, 32767)::smallint,
    false,
    30::smallint,
    p_now + interval '30 days';
end;
$$;

revoke all on function private.compute_smart_review_schedule(boolean, smallint, boolean, timestamptz)
  from public, anon, authenticated;

-- 6. Triggers automáticos de programación
create or replace function private.sync_review_schedule_on_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_correct then
    return new;
  end if;

  insert into public.user_review_schedule (
    user_id,
    review_item_id,
    last_result,
    consecutive_successes,
    had_recent_error,
    interval_days,
    due_at,
    last_reviewed_at,
    last_attempt_id,
    review_count,
    error_count
  )
  select
    new.user_id,
    ri.id,
    'incorrect',
    0,
    true,
    0,
    new.submitted_at,
    new.submitted_at,
    new.id,
    1,
    1
  from public.review_items as ri
  where ri.linked_exercise_id = new.exercise_id
    and ri.status = 'published'
  on conflict (user_id, review_item_id) do update
  set
    last_result = 'incorrect',
    consecutive_successes = 0,
    had_recent_error = true,
    interval_days = 0,
    due_at = excluded.due_at,
    last_reviewed_at = excluded.last_reviewed_at,
    last_attempt_id = excluded.last_attempt_id,
    review_count = public.user_review_schedule.review_count + 1,
    error_count = public.user_review_schedule.error_count + 1;

  return new;
end;
$$;

revoke all on function private.sync_review_schedule_on_attempt()
  from public, anon, authenticated;

create trigger sync_review_schedule_on_attempt
  after insert on public.exercise_attempts
  for each row
  execute function private.sync_review_schedule_on_attempt();

create or replace function private.seed_review_schedule_on_lesson_completed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'completed'
    and (tg_op = 'INSERT' or old.status is distinct from 'completed') then
    insert into public.user_review_schedule (
      user_id,
      review_item_id,
      last_result,
      consecutive_successes,
      had_recent_error,
      interval_days,
      due_at,
      last_reviewed_at,
      last_attempt_id,
      review_count,
      error_count
    )
    select
      new.user_id,
      ri.id,
      'scheduled',
      0,
      false,
      0,
      coalesce(new.completed_at, now()),
      null,
      null,
      0,
      0
    from public.review_items as ri
    where ri.lesson_id = new.lesson_id
      and ri.status = 'published'
    on conflict (user_id, review_item_id) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function private.seed_review_schedule_on_lesson_completed()
  from public, anon, authenticated;

create trigger seed_review_schedule_on_lesson_completed
  after insert or update on public.lesson_progress
  for each row
  execute function private.seed_review_schedule_on_lesson_completed();

-- 7. RPC de servidor para evaluar y reprogramar un ítem vencido en Smart Review
create or replace function public.submit_review_attempt(
  p_review_item_id text,
  p_response jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_now timestamptz := now();
  v_schedule public.user_review_schedule%rowtype;
  v_exercise_version_id uuid;
  v_attempt_result jsonb;
  v_is_correct boolean;
  v_attempt_id uuid;
  v_next_last_result text;
  v_next_consecutive_successes smallint;
  v_next_had_recent_error boolean;
  v_next_interval_days smallint;
  v_next_due_at timestamptz;
  v_saved public.user_review_schedule%rowtype;
begin
  -- 1. Identidad obligatoria desde auth.uid()
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  -- 2. Bloquear exclusivamente la fila del estudiante en user_review_schedule
  select *
  into v_schedule
  from public.user_review_schedule as urs
  where urs.user_id = v_user_id
    and urs.review_item_id = p_review_item_id
  for update;

  if not found then
    raise exception 'Review item not scheduled for user'
      using errcode = 'P0002';
  end if;

  -- 3. Validar cadena publicada vigente en consulta separada (sin FOR UPDATE sobre catálogo compartido)
  select ev.id
  into v_exercise_version_id
  from public.review_items as ri
  join public.exercises as e
    on e.id = ri.linked_exercise_id
    and e.lesson_id = ri.lesson_id
  join public.lessons as l
    on l.id = ri.lesson_id
    and l.status = 'published'
  join public.lesson_versions as lv
    on lv.id = l.current_published_version_id
    and lv.lesson_id = l.id
    and lv.status = 'published'
  join public.exercise_versions as ev
    on ev.exercise_id = e.id
    and ev.lesson_version_id = lv.id
    and ev.status = 'published'
  join public.units as u
    on u.id = l.unit_id
    and u.status = 'published'
  join public.levels as lvl
    on lvl.id = u.level_id
    and lvl.status = 'published'
  join public.programs as p
    on p.id = lvl.program_id
    and p.status = 'published'
  where ri.id = p_review_item_id
    and ri.status = 'published';

  if not found then
    raise exception 'Review item not available'
      using errcode = 'P0002';
  end if;

  -- 4. Rechazar repasos anticipados (solo se puede evaluar cuando due_at <= now())
  if v_schedule.due_at > v_now then
    raise exception 'Review item is not due yet'
      using errcode = 'P0001',
            hint = 'REVIEW_ITEM_NOT_DUE';
  end if;

  -- 5. Delegar la evaluación real en submit_exercise_attempt (0 exposición de answer_keys)
  v_attempt_result := public.submit_exercise_attempt(
    v_exercise_version_id,
    p_response
  );
  v_is_correct := (v_attempt_result ->> 'is_correct')::boolean;
  v_attempt_id := (v_attempt_result ->> 'attempt_id')::uuid;

  -- 6. Calcular y persistir nueva programación a partir de v_schedule capturado (sin doble conteo)
  select
    calc.last_result,
    calc.consecutive_successes,
    calc.had_recent_error,
    calc.interval_days,
    calc.due_at
  into
    v_next_last_result,
    v_next_consecutive_successes,
    v_next_had_recent_error,
    v_next_interval_days,
    v_next_due_at
  from private.compute_smart_review_schedule(
    v_is_correct,
    v_schedule.consecutive_successes,
    v_schedule.had_recent_error,
    v_now
  ) as calc;

  update public.user_review_schedule
  set
    last_result = v_next_last_result,
    consecutive_successes = v_next_consecutive_successes,
    had_recent_error = v_next_had_recent_error,
    interval_days = v_next_interval_days,
    due_at = v_next_due_at,
    last_reviewed_at = v_now,
    last_attempt_id = v_attempt_id,
    review_count = v_schedule.review_count + 1,
    error_count = v_schedule.error_count + (case when v_is_correct then 0 else 1 end)
  where user_id = v_user_id
    and review_item_id = p_review_item_id
  returning * into v_saved;

  -- 7. Devolver respuesta pública validable (0 claves prohibidas)
  return jsonb_build_object(
    'review_item_id', v_saved.review_item_id,
    'attempt', v_attempt_result,
    'schedule', jsonb_build_object(
      'review_item_id', v_saved.review_item_id,
      'last_result', v_saved.last_result,
      'consecutive_successes', v_saved.consecutive_successes,
      'had_recent_error', v_saved.had_recent_error,
      'interval_days', v_saved.interval_days,
      'due_at', v_saved.due_at,
      'last_reviewed_at', v_saved.last_reviewed_at,
      'last_attempt_id', v_saved.last_attempt_id,
      'review_count', v_saved.review_count,
      'error_count', v_saved.error_count
    )
  );
end;
$$;

revoke all on function public.submit_review_attempt(text, jsonb)
  from public, anon, authenticated;
grant execute on function public.submit_review_attempt(text, jsonb)
  to authenticated;
