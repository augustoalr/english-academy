-- T-36: Prerrequisitos entre unidades (public.unit_prerequisites), desbloqueo estricto
-- de unidad en servidor (private.is_unit_unlocked) y actualización de level_prerequisites
-- a la última evaluación publicada del nivel anterior (A1-U02-ASSESS y A2-U02-ASSESS).
-- Depende de T-02 (private.is_admin()), T-04 (catálogo), T-15 (lesson_prerequisites),
-- T-17 (unit_assessments con UNIQUE (id, unit_id), assessment_attempts),
-- T-27 (level_prerequisites, private.is_level_unlocked, submit_level_placement_assessment)
-- y las semillas U02 de T-36 (20261230000100..20261230000300).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public,
-- anon y authenticated.
-- Idempotencia: 100 % idempotente (CREATE TABLE/INDEX IF NOT EXISTS, política registrada vía
-- pg_policies, INSERT ... ON CONFLICT DO NOTHING, CREATE OR REPLACE, UPDATE acotado).
--
-- Plan de vuelta atrás (rollback seguro sin afectar intentos ni progreso históricos):
--   1. Restaurar public.level_prerequisites a las evaluaciones de U01:
--      update public.level_prerequisites
--      set required_assessment_id = 'A1-U01-ASSESS'
--      where level_id = 'A2'
--        and prerequisite_level_id = 'A1'
--        and required_assessment_id = 'A1-U02-ASSESS';
--      update public.level_prerequisites
--      set required_assessment_id = 'A2-U01-ASSESS'
--      where level_id = 'B1'
--        and prerequisite_level_id = 'A2'
--        and required_assessment_id = 'A2-U02-ASSESS';
--   2. Restaurar las definiciones previas (T-27) de:
--      - private.is_lesson_unlocked(uuid, text) (chequeo de private.is_level_unlocked sin unit_prerequisites)
--      - private.is_unit_assessment_unlocked(uuid, text) (chequeo de private.is_level_unlocked sin unit_prerequisites)
--      conservando REVOKE ALL FROM public, anon, authenticated.
--   3. Eliminar el helper privado nuevo y la tabla de prerrequisitos entre unidades:
--      revoke all on function private.is_unit_unlocked(uuid, text)
--        from public, anon, authenticated;
--      drop function if exists private.is_unit_unlocked(uuid, text);
--      drop table if exists public.unit_prerequisites;
--   4. Los registros en public.assessment_attempts y public.lesson_progress permanecen
--      íntegros y no requieren borrado ni mutación.

-- 1. Tabla de prerrequisitos entre unidades (public.unit_prerequisites)
create table if not exists public.unit_prerequisites (
  unit_id text not null references public.units(id) on delete restrict,
  prerequisite_unit_id text not null references public.units(id) on delete restrict,
  required_assessment_id text not null,
  created_at timestamptz not null default now(),
  primary key (unit_id, prerequisite_unit_id),
  constraint unit_prerequisites_no_self_check check (unit_id <> prerequisite_unit_id),
  constraint unit_prerequisites_required_assessment_fkey
    foreign key (required_assessment_id, prerequisite_unit_id)
    references public.unit_assessments (id, unit_id)
    on delete restrict
);

create index if not exists idx_unit_prerequisites_prerequisite_unit_id
  on public.unit_prerequisites (prerequisite_unit_id);

create index if not exists idx_unit_prerequisites_required_assessment_id
  on public.unit_prerequisites (required_assessment_id);

revoke all on public.unit_prerequisites from public, anon, authenticated;
grant select on public.unit_prerequisites to authenticated;

alter table public.unit_prerequisites enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'unit_prerequisites'
      and policyname = 'unit_prerequisites_select_published_or_admin'
  ) then
    create policy unit_prerequisites_select_published_or_admin
      on public.unit_prerequisites
      for select
      to authenticated
      using (
        (
          exists (
            select 1
            from public.units as target_u
            join public.levels as target_lvl
              on target_lvl.id = target_u.level_id
             and target_lvl.status = 'published'
            join public.programs as target_prog
              on target_prog.id = target_lvl.program_id
             and target_prog.status = 'published'
            where target_u.id = unit_prerequisites.unit_id
              and target_u.status = 'published'
          )
          and exists (
            select 1
            from public.units as prereq_u
            join public.levels as prereq_lvl
              on prereq_lvl.id = prereq_u.level_id
             and prereq_lvl.status = 'published'
            join public.programs as prereq_prog
              on prereq_prog.id = prereq_lvl.program_id
             and prereq_prog.status = 'published'
            where prereq_u.id = unit_prerequisites.prerequisite_unit_id
              and prereq_u.status = 'published'
          )
          and exists (
            select 1
            from public.unit_assessments as ua
            where ua.id = unit_prerequisites.required_assessment_id
              and ua.unit_id = unit_prerequisites.prerequisite_unit_id
              and ua.status = 'published'
          )
        )
        or (select private.is_admin())
      );
  end if;
end;
$$;

-- 2. Semilla idempotente de progresión entre unidades: U02 <- U01-ASSESS
insert into public.unit_prerequisites (
  unit_id,
  prerequisite_unit_id,
  required_assessment_id
)
values
  ('A1-U02', 'A1-U01', 'A1-U01-ASSESS'),
  ('A2-U02', 'A2-U01', 'A2-U01-ASSESS'),
  ('B1-U02', 'B1-U01', 'B1-U01-ASSESS')
on conflict (unit_id, prerequisite_unit_id) do nothing;

-- 3. Función privada de desbloqueo de unidad (con invariante histórico y candado de nivel)
create or replace function private.is_unit_unlocked(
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
      from public.lesson_progress as lp
      join public.lessons as l
        on l.id = lp.lesson_id
      where lp.user_id = p_user_id
        and lp.status = 'completed'
        and l.unit_id = p_unit_id
    ) then true
    when exists (
      select 1
      from public.assessment_attempts as aa
      where aa.user_id = p_user_id
        and aa.passed = true
        and aa.unit_id = p_unit_id
    ) then true
    else (
      exists (
        select 1
        from public.units as u
        where u.id = p_unit_id
          and private.is_level_unlocked(p_user_id, u.level_id)
      )
      and not exists (
        select 1
        from public.unit_prerequisites as req
        where req.unit_id = p_unit_id
          and not exists (
            select 1
            from public.assessment_attempts as aa
            where aa.user_id = p_user_id
              and aa.assessment_id = req.required_assessment_id
              and aa.passed = true
          )
      )
    )
  end;
$$;

revoke all on function private.is_unit_unlocked(uuid, text)
  from public, anon, authenticated;

-- 4. Actualizar private.is_lesson_unlocked exigiendo unidad desbloqueada + invariante de repaso
create or replace function private.is_lesson_unlocked(
  p_user_id uuid,
  p_lesson_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_user_id is null or p_lesson_id is null then false
    when exists (
      select 1
      from public.lesson_progress as own_progress
      where own_progress.user_id = p_user_id
        and own_progress.lesson_id = p_lesson_id
        and own_progress.status = 'completed'
    ) then true
    else (
      exists (
        select 1
        from public.lessons as l
        where l.id = p_lesson_id
          and private.is_unit_unlocked(p_user_id, l.unit_id)
      )
      and not exists (
        select 1
        from public.lesson_prerequisites as req
        where req.lesson_id = p_lesson_id
          and not exists (
            select 1
            from public.lesson_progress as req_progress
            where req_progress.user_id = p_user_id
              and req_progress.lesson_id = req.prerequisite_lesson_id
              and req_progress.status = 'completed'
          )
      )
    )
  end;
$$;

revoke all on function private.is_lesson_unlocked(uuid, text)
  from public, anon, authenticated;

-- 5. Actualizar private.is_unit_assessment_unlocked exigiendo unidad desbloqueada + invariante de repetición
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
      private.is_unit_unlocked(p_user_id, p_unit_id)
      and exists (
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

-- 6. Actualizar idempotentemente public.level_prerequisites hacia las evaluaciones U02
update public.level_prerequisites
set required_assessment_id = 'A1-U02-ASSESS'
where level_id = 'A2'
  and prerequisite_level_id = 'A1'
  and required_assessment_id = 'A1-U01-ASSESS';

update public.level_prerequisites
set required_assessment_id = 'A2-U02-ASSESS'
where level_id = 'B1'
  and prerequisite_level_id = 'A2'
  and required_assessment_id = 'A2-U01-ASSESS';
