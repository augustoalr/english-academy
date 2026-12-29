-- T-24: Exigir acierto mínimo (>= 80 % de ejercicios obligatorios distintos acertados) en public.complete_lesson(uuid)
-- Depende de T-08 (public.lesson_progress y public.complete_lesson) y T-15 (private.is_lesson_unlocked).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
-- Nota de compatibilidad e idempotencia:
--   - Esta migración es 100 % idempotente (CREATE OR REPLACE FUNCTION + REVOKE/GRANT).
--   - No añade restricción CHECK sobre public.lesson_progress para preservar filas históricas ya completadas
--     pre-T-24 con < 80 %; el paso 5b se ejecuta DESPUÉS de la rama de idempotencia (paso 3).
--
-- Plan de vuelta atrás (rollback seguro sin pérdida de datos):
--   1. Restaurar public.complete_lesson(uuid) a la definición exacta de
--      supabase/migrations/20261226000200_seed_a1_u01_l02_to_l05_and_prerequisites.sql
--      (eliminando únicamente el paso 5b de umbral mínimo de precisión).
--   2. Reaplicar explícitamente el mínimo privilegio:
--      revoke all on function public.complete_lesson(uuid) from public, anon, authenticated;
--      grant execute on function public.complete_lesson(uuid) to authenticated;
--   3. No se alteran tablas, columnas, índices ni filas existentes en public.lesson_progress.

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

  -- 2b. Verificar desbloqueo secuencial de la lección (invariante: completadas siempre desbloqueadas)
  if not private.is_lesson_unlocked(v_user_id, v_lesson_id) then
    raise exception 'Lesson prerequisites not completed'
      using errcode = 'P0001',
            hint = 'LESSON_LOCKED';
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

  -- 5b. Exigir umbral mínimo de precisión (>= 80 % de ejercicios distintos acertados)
  if coalesce(v_correct_count, 0)::integer * 100 < v_required_count::integer * 80 then
    raise exception 'Minimum accuracy threshold not met'
      using errcode = 'P0001',
            hint = 'INSUFFICIENT_CORRECT_EXERCISES';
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
