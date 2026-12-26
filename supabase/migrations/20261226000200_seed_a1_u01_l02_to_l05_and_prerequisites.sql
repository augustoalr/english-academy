-- T-15: Semilla completa de A1-U01 (L02–L05 + banco de Smart Review) y desbloqueo secuencial en servidor
-- Depende de T-02 (private.is_admin()), T-04 (catálogo, versiones e inmutabilidad), T-05/T-14 (submit_exercise_attempt),
-- T-08 (lesson_progress y complete_lesson) y T-09 (review_items y Smart Review).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
-- Nota: esta migración es 100 % idempotente (ON CONFLICT DO NOTHING) y no altera L01 ni progreso/intentos existentes.
--
-- Plan de vuelta atrás (rollback seguro sin afectar L01 ni progreso previo):
--   1. Restaurar public.submit_exercise_attempt(uuid, jsonb) (definición T-14) y public.complete_lesson(uuid) (definición T-08)
--      conservando REVOKE ALL FROM public, anon, authenticated y GRANT EXECUTE TO authenticated.
--   2. Eliminar la función de desbloqueo y la tabla de prerrequisitos:
--      drop function if exists private.is_lesson_unlocked(uuid, text);
--      drop table if exists public.lesson_prerequisites;
--   3. Contenido sembrado de L02–L05 (A1-U01-L02..L05 y REV-A1-U01-L02..L05):
--      - Si ya existen intentos/progreso/programaciones sobre L02–L05, NO borrar (FK ON DELETE RESTRICT y triggers de inmutabilidad);
--        en ese caso retirar versiones vía transición published -> retired y marcar lecciones/review_items como 'retired'.
--      - Si NO existen filas dependientes y se revierte antes de tráfico real, retirar o restaurar desde backup previo a la migración.

-- 1. Tabla de prerrequisitos entre lecciones (public.lesson_prerequisites)
create table if not exists public.lesson_prerequisites (
  lesson_id text not null references public.lessons(id) on delete restrict,
  prerequisite_lesson_id text not null references public.lessons(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (lesson_id, prerequisite_lesson_id),
  constraint lesson_prerequisites_no_self_check check (lesson_id <> prerequisite_lesson_id)
);

create index if not exists idx_lesson_prerequisites_prerequisite_lesson_id
  on public.lesson_prerequisites (prerequisite_lesson_id);

revoke all on public.lesson_prerequisites from public, anon, authenticated;
grant select on public.lesson_prerequisites to authenticated;

alter table public.lesson_prerequisites enable row level security;

drop policy if exists lesson_prerequisites_select_published_or_admin on public.lesson_prerequisites;
create policy lesson_prerequisites_select_published_or_admin
  on public.lesson_prerequisites
  for select
  to authenticated
  using (
    (
      exists (
        select 1
        from public.lessons as l
        where l.id = lesson_prerequisites.lesson_id
          and l.status = 'published'
      )
      and exists (
        select 1
        from public.lessons as pl
        where pl.id = lesson_prerequisites.prerequisite_lesson_id
          and pl.status = 'published'
      )
    )
    or (select private.is_admin())
  );

-- 2. Función de servidor para evaluar desbloqueo secuencial con invariante de repaso permanente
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
    else not exists (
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
  end;
$$;

revoke all on function private.is_lesson_unlocked(uuid, text)
  from public, anon, authenticated;

-- 3. Actualizar RPC public.submit_exercise_attempt con chequeo de desbloqueo secuencial
create or replace function public.submit_exercise_attempt(
  p_exercise_version_id uuid,
  p_response jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_exercise_version_id uuid;
  v_exercise_id text;
  v_lesson_version_id uuid;
  v_lesson_id text;
  v_content_version integer;
  v_exercise_type text;
  v_prompt_payload jsonb;
  v_points smallint;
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
  v_is_correct boolean := false;
  v_outcome text;
  v_score smallint;
  v_common_error text;
  v_feedback_es text;
  v_attempt_id uuid;
begin
  -- 1. Identidad obligatoria desde auth.uid() (nunca aceptar user_id del cliente)
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  -- 2. Verificar existencia e integridad completa de la cadena publicada
  select
    ev.id,
    ev.exercise_id,
    ev.lesson_version_id,
    lv.lesson_id,
    lv.version_number,
    ev.exercise_type,
    ev.prompt_payload,
    ev.points,
    eak.answer_spec
  into
    v_exercise_version_id,
    v_exercise_id,
    v_lesson_version_id,
    v_lesson_id,
    v_content_version,
    v_exercise_type,
    v_prompt_payload,
    v_points,
    v_answer_spec
  from public.exercise_versions as ev
  join public.lesson_versions as lv
    on lv.id = ev.lesson_version_id
    and lv.status = 'published'
  join public.exercises as e
    on e.id = ev.exercise_id
    and e.lesson_id = lv.lesson_id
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
  join public.exercise_answer_keys as eak
    on eak.exercise_version_id = ev.id
  where ev.id = p_exercise_version_id
    and ev.status = 'published';

  if not found then
    raise exception 'Exercise version not available'
      using errcode = 'P0002';
  end if;

  -- 2b. Verificar desbloqueo secuencial de la lección antes de validar payload
  if not private.is_lesson_unlocked(v_user_id, v_lesson_id) then
    raise exception 'Lesson prerequisites not completed'
      using errcode = 'P0001',
            hint = 'LESSON_LOCKED';
  end if;

  -- 3. Validación estricta del payload de respuesta según tipo de ejercicio
  if p_response is null or jsonb_typeof(p_response) <> 'object' then
    raise exception 'Invalid exercise response payload'
      using errcode = '22023';
  end if;

  -- Familia de selección: multiple_choice, reading_comprehension, true_false
  if v_exercise_type in ('multiple_choice', 'reading_comprehension', 'true_false') then
    if not (p_response ? 'selected_option_id')
      or (p_response - 'selected_option_id') <> '{}'::jsonb
      or jsonb_typeof(p_response -> 'selected_option_id') <> 'string' then
      raise exception 'Invalid % response format', v_exercise_type
        using errcode = '22023';
    end if;

    if jsonb_typeof(v_prompt_payload -> 'options') <> 'array' then
      raise exception 'Invalid % prompt configuration', v_exercise_type
        using errcode = 'P0001';
    end if;

    v_selected_option_id := p_response ->> 'selected_option_id';

    if char_length(v_selected_option_id) = 0
      or not exists (
        select 1
        from jsonb_array_elements(v_prompt_payload -> 'options') as opt
        where jsonb_typeof(opt) = 'object'
          and jsonb_typeof(opt -> 'id') = 'string'
          and opt ->> 'id' = v_selected_option_id
      ) then
      raise exception 'Invalid % option', v_exercise_type
        using errcode = '22023';
    end if;

    if jsonb_typeof(v_answer_spec -> 'correct_option_id') <> 'string' then
      raise exception 'Invalid % answer_spec correct_option_id', v_exercise_type
        using errcode = 'P0001';
    end if;

    v_normalized := v_selected_option_id;
    v_is_correct := (v_selected_option_id = (v_answer_spec ->> 'correct_option_id'));

    if v_is_correct then
      v_feedback_es := v_answer_spec ->> 'feedback_correct_es';
    else
      v_feedback_es := coalesce(
        v_answer_spec -> 'feedback_by_distractor' ->> v_selected_option_id,
        v_answer_spec ->> 'feedback_incorrect_es'
      );
    end if;

  -- Familia de texto normalizado: fill_in_the_blank, sentence_transformation, short_answer
  elsif v_exercise_type in ('fill_in_the_blank', 'sentence_transformation', 'short_answer') then
    if not (p_response ? 'text')
      or (p_response - 'text') <> '{}'::jsonb
      or jsonb_typeof(p_response -> 'text') <> 'string' then
      raise exception 'Invalid % response format', v_exercise_type
        using errcode = '22023';
    end if;

    v_raw_text := p_response ->> 'text';

    if char_length(v_raw_text) > 500
      or char_length(
        regexp_replace(
          v_raw_text,
          E'^[ \t\n\r\f\u000B\u00A0]+|[ \t\n\r\f\u000B\u00A0]+$',
          '',
          'g'
        )
      ) = 0 then
      raise exception 'Invalid % text', v_exercise_type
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
      v_common_error := v_answer_spec -> 'common_error_feedback' ->> v_normalized;
      if v_common_error is null
        and not coalesce(v_rules -> 'case_insensitive' = 'true'::jsonb, false) then
        v_common_error := v_answer_spec -> 'common_error_feedback' ->> lower(v_normalized);
      end if;
      v_feedback_es := coalesce(v_common_error, v_answer_spec ->> 'feedback_incorrect_es');
    end if;

  -- Ordenamiento de palabras: word_ordering (sin cambios frente a T-05)
  elsif v_exercise_type = 'word_ordering' then
    if not (p_response ? 'ordered_tokens')
      or (p_response - 'ordered_tokens') <> '{}'::jsonb
      or jsonb_typeof(p_response -> 'ordered_tokens') <> 'array' then
      raise exception 'Invalid word_ordering response format'
        using errcode = '22023';
    end if;

    -- Comprobar explícitamente que todos los elementos son string (jsonb_array_elements_text coercionaría números/null)
    if exists (
      select 1
      from jsonb_array_elements(p_response -> 'ordered_tokens') as elem
      where jsonb_typeof(elem) <> 'string'
        or char_length(elem #>> '{}') > 100
    ) then
      raise exception 'Invalid word_ordering token element'
        using errcode = '22023';
    end if;

    select array_agg(elem #>> '{}' order by (elem #>> '{}') collate "C")
    into v_submitted_sorted_tokens
    from jsonb_array_elements(p_response -> 'ordered_tokens') as elem;

    select array_agg(elem #>> '{}' order by (elem #>> '{}') collate "C")
    into v_expected_sorted_tokens
    from jsonb_array_elements(coalesce(v_prompt_payload -> 'tokens', '[]'::jsonb)) as elem
    where jsonb_typeof(elem) = 'string';

    if v_expected_sorted_tokens is null
      or v_submitted_sorted_tokens is null
      or v_submitted_sorted_tokens <> v_expected_sorted_tokens then
      raise exception 'Submitted tokens do not match exercise tokens'
        using errcode = '22023';
    end if;

    select string_agg(elem #>> '{}', ' ' order by ord)
    into v_joined_tokens
    from jsonb_array_elements(p_response -> 'ordered_tokens') with ordinality as t(elem, ord);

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
        v_answer_spec -> 'common_error_feedback' ->> v_normalized,
        v_answer_spec ->> 'feedback_incorrect_es'
      );
    end if;

  -- Emparejamiento 1-a-1: matching
  elsif v_exercise_type = 'matching' then
    if not (p_response ? 'pairs')
      or (p_response - 'pairs') <> '{}'::jsonb
      or jsonb_typeof(p_response -> 'pairs') <> 'object' then
      raise exception 'Invalid matching response format'
        using errcode = '22023';
    end if;

    if jsonb_typeof(v_prompt_payload -> 'left_items') <> 'array'
      or jsonb_typeof(v_prompt_payload -> 'right_items') <> 'array' then
      raise exception 'Invalid matching prompt configuration'
        using errcode = 'P0001';
    end if;

    -- Validar usando jsonb_each() (nunca jsonb_each_text(), que coercionaría números/booleanos/null)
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
    from jsonb_each(p_response -> 'pairs') as p(key, value);

    if v_submitted_pairs_count < 1 or v_invalid_pairs_count > 0 then
      raise exception 'Invalid matching pair entry'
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
      raise exception 'Invalid matching left_items configuration'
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
      raise exception 'Invalid matching right_items configuration'
        using errcode = 'P0001';
    end if;

    select array_agg(p.key order by p.key collate "C")
    into v_submitted_left_ids
    from jsonb_each(p_response -> 'pairs') as p(key, value);

    if v_submitted_left_ids is null
      or v_submitted_left_ids <> v_expected_left_ids then
      raise exception 'Submitted matching keys do not match left_items'
        using errcode = '22023';
    end if;

    if exists (
      select 1
      from jsonb_each(p_response -> 'pairs') as p(key, value)
      where not ((p.value #>> '{}') = any(v_allowed_right_ids))
    ) then
      raise exception 'Submitted matching value is not a valid right_item'
        using errcode = '22023';
    end if;

    select count(distinct (p.value #>> '{}'))
    into v_distinct_right_count
    from jsonb_each(p_response -> 'pairs') as p(key, value);

    if v_distinct_right_count <> v_submitted_pairs_count then
      raise exception 'Duplicate right_item values in matching response'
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
      raise exception 'Invalid matching answer_spec expected_pairs'
        using errcode = 'P0001';
    end if;

    select string_agg(p.key || '=' || (p.value #>> '{}'), ';' order by p.key collate "C")
    into v_normalized
    from jsonb_each(p_response -> 'pairs') as p(key, value);

    v_is_correct := ((p_response -> 'pairs') = (v_answer_spec -> 'expected_pairs'));

    if v_is_correct then
      v_feedback_es := v_answer_spec ->> 'feedback_correct_es';
    else
      v_feedback_es := v_answer_spec ->> 'feedback_incorrect_es';
    end if;

  else
    raise exception 'Unsupported exercise type'
      using errcode = '22023';
  end if;

  v_outcome := case when v_is_correct then 'correct' else 'incorrect' end;
  v_score := case when v_is_correct then v_points else 0 end;

  -- 4. Registrar intento append-only
  insert into public.exercise_attempts (
    user_id,
    lesson_id,
    lesson_version_id,
    exercise_id,
    exercise_version_id,
    content_version,
    raw_response,
    normalized_response,
    is_correct,
    outcome,
    score,
    max_score,
    feedback_es
  )
  values (
    v_user_id,
    v_lesson_id,
    v_lesson_version_id,
    v_exercise_id,
    v_exercise_version_id,
    v_content_version,
    p_response,
    v_normalized,
    v_is_correct,
    v_outcome,
    v_score,
    v_points,
    v_feedback_es
  )
  returning id into v_attempt_id;

  -- 5. Devolver respuesta pública (15 claves, 0 claves prohibidas)
  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'exercise_version_id', v_exercise_version_id,
    'exercise_id', v_exercise_id,
    'content_version', v_content_version,
    'is_correct', v_is_correct,
    'outcome', v_outcome,
    'score', v_score,
    'max_score', v_points,
    'normalized_response', v_normalized,
    'feedback_es', v_feedback_es,
    'explanation_es', v_answer_spec ->> 'explanation_es',
    'example_en', v_answer_spec ->> 'example_en',
    'review_tags', jsonb_build_object(
      'skill_tags', coalesce(v_prompt_payload -> 'skill_tags', '[]'::jsonb),
      'grammar_tags', coalesce(v_prompt_payload -> 'grammar_tags', '[]'::jsonb),
      'vocabulary_tags', coalesce(v_prompt_payload -> 'vocabulary_tags', '[]'::jsonb)
    ),
    'correct_answer_display', case
      when v_is_correct then nullif(btrim(v_answer_spec ->> 'expected_answer'), '')
      else null
    end,
    'evidence_span_display', case
      when v_is_correct then nullif(btrim(v_answer_spec ->> 'evidence_span'), '')
      else null
    end
  );
end;
$$;

revoke all on function public.submit_exercise_attempt(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_exercise_attempt(uuid, jsonb) to authenticated;

-- 4. Actualizar RPC public.complete_lesson con chequeo de desbloqueo secuencial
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

-- 5. Semilla idempotente exacta de A1-U01-L02..L05 desde docs/curriculum/pilot_A1_U01.json
-- Compatible con triggers de inmutabilidad: solo ON CONFLICT DO NOTHING y UPDATE WHERE current_published_version_id IS NULL.

insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('A1-U01-L02', 'A1-U01', 2, null, 'published'),
  ('A1-U01-L03', 'A1-U01', 3, null, 'published'),
  ('A1-U01-L04', 'A1-U01', 4, null, 'published'),
  ('A1-U01-L05', 'A1-U01', 5, null, 'published')
on conflict (id) do nothing;

insert into public.lesson_versions (
  id,
  lesson_id,
  version_number,
  status,
  title_en,
  title_es,
  summary_es,
  estimated_minutes,
  content_json,
  published_at,
  published_by
)
values
  (
    '10000000-0000-4000-8000-000000000201'::uuid,
    'A1-U01-L02',
    1,
    'published',
    'Subject Pronouns, the Verb be & Jobs (a / an)',
    'Pronombres sujeto, el verbo be y profesiones (a / an)',
    'Domina todos los pronombres sujeto, las formas afirmativa y negativa de be con contracciones y el uso obligatorio de a / an para hablar de ocupaciones.',
    18,
    $json${
      "prerequisites": [
        "A1-U01-L01"
      ],
      "learning_objectives": [
        "Seleccionar el pronombre sujeto adecuado (I, you, he, she, it, we, they) para personas, grupos y cosas.",
        "Formar oraciones afirmativas y negativas con be (am/is/are, am not/isn't/aren't).",
        "Indicar profesiones en singular usando correctamente a o an según el sonido inicial."
      ],
      "success_criteria": [
        "Resuelve correctamente al menos 5 de 6 ejercicios de pronombres, be (+/-) y a/an.",
        "Redacta 4 oraciones describiendo su profesión y la de dos personas más sin omitir a/an."
      ],
      "skill_tags": [
        "grammar",
        "vocabulary",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "function_tags": [
        "FUN-A1-01"
      ],
      "pronunciation_tags": [
        "PRO-A1-01"
      ],
      "sections": [
        {
          "section_id": "A1-U01-L02-S01",
          "cycle_stage": "understand",
          "type": "objectives",
          "title_es": "Lo que vas a lograr hoy",
          "items_es": [
            "Usar los 7 pronombres sujeto del inglés sin omitirlos.",
            "Afirmar y negar datos sobre ti y sobre otras personas con be.",
            "Decir tu profesión y la de otras personas usando a o an correctamente."
          ]
        },
        {
          "section_id": "A1-U01-L02-S02",
          "cycle_stage": "understand",
          "type": "context",
          "title_es": "Situación real: conocer a tus compañeros del grupo",
          "body_es": "En el grupo internacional ya sabes decir tu nombre y país. Ahora quieres hablar de tus compañeros: qué hacen, de dónde son y corregir datos equivocados ('No, ella no es médica; es diseñadora')."
        },
        {
          "section_id": "A1-U01-L02-S03",
          "cycle_stage": "understand",
          "type": "vocabulary",
          "title_es": "Ocupaciones cotidianas",
          "vocab_refs": [
            "VOC-A1-01-08",
            "VOC-A1-01-09",
            "VOC-A1-01-10",
            "VOC-A1-01-11",
            "VOC-A1-01-12",
            "VOC-A1-01-13",
            "VOC-A1-01-14"
          ],
          "pronunciation_tip_es": "Atención a 'student': empieza directo con /s/ (STOO-dent), sin agregar una 'e' antes. En 'architect', la 'ch' suena /k/ (AR-ki-tekt)."
        },
        {
          "section_id": "A1-U01-L02-S04",
          "cycle_stage": "understand",
          "type": "explanation",
          "title_es": "Pronombres sujeto, be (+/-) y la regla de a / an",
          "blocks": [
            {
              "subtitle_es": "1. Los 7 pronombres sujeto y el verbo be",
              "body_es": "I am (I'm) · You are (You're — sirve para 'tú', 'usted' y 'ustedes') · He is (He's — él) · She is (She's — ella) · It is (It's — una cosa, ciudad o país) · We are (We're — nosotros/as) · They are (They're — ellos/as y también cosas en plural). En negativo añade 'not': I'm not · you aren't (o you're not) · he/she/it isn't (o 's not) · we/they aren't (o 're not)."
            },
            {
              "subtitle_es": "2. Profesiones en singular: 'a' o 'an' es obligatorio",
              "body_es": "En español decimos 'Soy doctora' sin artículo, pero en inglés SIEMPRE lleva a o an antes de una profesión en singular: 'I'm a doctor.' Usa 'a' antes de sonido de consonante (a teacher, a nurse, a student) y 'an' antes de sonido de vocal (an engineer, an architect). En plural NO se usa a/an: 'They are engineers.'"
            },
            {
              "subtitle_es": "3. Errores frecuentes que vas a evitar",
              "body_es": "Evita (1) '*She is architect' → 'She is an architect', (2) '*Is a big city' → 'It's a big city' (nunca omitas 'it'), y (3) '*They is from Spain' → 'They are from Spain'."
            }
          ]
        },
        {
          "section_id": "A1-U01-L02-S05",
          "cycle_stage": "observe",
          "type": "examples",
          "title_es": "Ejemplos en contexto",
          "items": [
            {
              "en": "I'm a nurse, and I'm not a student anymore.",
              "es": "Soy enfermero/a y ya no soy estudiante.",
              "note_es": "Afirmativo y negativo con I'm / I'm not."
            },
            {
              "en": "Kenji is an engineer. He isn't a teacher.",
              "es": "Kenji es ingeniero. No es profesor.",
              "note_es": "'an' antes de sonido vocálico /e/ en engineer."
            },
            {
              "en": "Marta is an architect. She's from Chile.",
              "es": "Marta es arquitecta. Ella es de Chile.",
              "note_es": "'She's' = She is."
            },
            {
              "en": "Lima is in Peru. It's a big city.",
              "es": "Lima está en Perú. Es una ciudad grande.",
              "note_es": "Usa 'It' para ciudades, países y objetos singulares."
            },
            {
              "en": "We're designers. We aren't doctors.",
              "es": "Somos diseñadores. No somos médicos.",
              "note_es": "En plural ('designers', 'doctors') no se usa a/an."
            }
          ]
        },
        {
          "section_id": "A1-U01-L02-S06",
          "cycle_stage": "observe",
          "type": "dialogue",
          "title_es": "Diálogo modelo: aclarando quién es quién",
          "context_es": "Elena le cuenta a su amigo Luis quiénes están en su grupo de estudio.",
          "audio_status": "deferred_in_vertical_slice",
          "turns": [
            {
              "speaker": "Elena",
              "en": "Look, that's Sofia. She's from Spain, and she's an architect.",
              "es": "Mira, esa es Sofía. Es de España y es arquitecta."
            },
            {
              "speaker": "Luis",
              "en": "And Kenji? He's a teacher, right?",
              "es": "¿Y Kenji? Es profesor, ¿verdad?"
            },
            {
              "speaker": "Elena",
              "en": "No, he isn't a teacher. He's an engineer. And Marco and Ana are nurses. They're from Argentina.",
              "es": "No, no es profesor. Es ingeniero. Y Marco y Ana son enfermeros. Son de Argentina."
            }
          ],
          "guided_observation_es": "Fíjate en cómo 'Marco and Ana' se sustituye por 'They' ('They're from Argentina') y en que 'nurses' en plural ya NO lleva 'a'."
        },
        {
          "section_id": "A1-U01-L02-S07",
          "cycle_stage": "practice",
          "type": "practice",
          "title_es": "Práctica controlada y semicontrolada",
          "exercises": [
            {
              "exercise_id": "A1-U01-L02-EX01",
              "type": "multiple_choice",
              "mvp_slice_compatible": true,
              "instruction_es": "Elige la oración gramaticalmente correcta.",
              "prompt": "¿Cuál de las siguientes oraciones está escrita correctamente en inglés?",
              "options": [
                {
                  "id": "a",
                  "text": "Marta is architect."
                },
                {
                  "id": "b",
                  "text": "Marta is a architect."
                },
                {
                  "id": "c",
                  "text": "Marta is an architect."
                },
                {
                  "id": "d",
                  "text": "Marta are an architect."
                }
              ],
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L02-EX02",
              "type": "fill_in_the_blank",
              "mvp_slice_compatible": true,
              "instruction_es": "Completa con el pronombre sujeto y la forma correcta de be (afirmativa).",
              "prompt": "Sustituye 'Madrid' por el pronombre sujeto correcto + be:",
              "stimulus": "Madrid is in Spain. ___ a big city.",
              "input_hint_es": "Escribe 1 o 2 palabras (ej. contracción o forma completa).",
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L02-EX03",
              "type": "fill_in_the_blank",
              "mvp_slice_compatible": true,
              "instruction_es": "Completa con la forma NEGATIVA correcta de be.",
              "prompt": "Niega la profesión de Kenji:",
              "stimulus": "Kenji is an engineer. He ___ a doctor.",
              "input_hint_es": "Usa la forma negativa de 'is' (contraída o completa).",
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L02-EX04",
              "type": "matching",
              "mvp_slice_compatible": false,
              "instruction_es": "Une cada sujeto de la izquierda con el complemento que concuerda correctamente.",
              "prompt": "Empareja sujeto + verbo be + ocupación:",
              "left_items": [
                {
                  "id": "L1",
                  "text": "I"
                },
                {
                  "id": "L2",
                  "text": "She"
                },
                {
                  "id": "L3",
                  "text": "We"
                },
                {
                  "id": "L4",
                  "text": "It"
                }
              ],
              "right_items": [
                {
                  "id": "R1",
                  "text": "'s an engineer."
                },
                {
                  "id": "R2",
                  "text": "'m a student."
                },
                {
                  "id": "R3",
                  "text": "'s a small country."
                },
                {
                  "id": "R4",
                  "text": "'re teachers."
                }
              ],
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02",
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 2,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L02-EX05",
              "type": "word_ordering",
              "mvp_slice_compatible": true,
              "instruction_es": "Ordena las palabras para formar una oración negativa correcta.",
              "prompt": "Indica que ellos no son de Canadá:",
              "tokens": [
                "aren't",
                "Canada.",
                "They",
                "from"
              ],
              "skill_tags": [
                "grammar",
                "writing"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L02-EX06",
              "type": "sentence_transformation",
              "mvp_slice_compatible": false,
              "instruction_es": "Reescribe la oración en forma NEGATIVA manteniendo el mismo sujeto y profesión.",
              "prompt": "Transforma a negativa:",
              "stimulus": "She is a designer.",
              "input_hint_es": "Escribe la oración completa en negativo (con o sin contracción).",
              "skill_tags": [
                "grammar",
                "writing"
              ],
              "grammar_tags": [
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            }
          ]
        },
        {
          "section_id": "A1-U01-L02-S08",
          "cycle_stage": "apply",
          "type": "production",
          "title_es": "Aplicación guiada: presenta tu profesión y la de dos personas",
          "grading_mode": "self_assessed_no_automated_ai_scoring",
          "task_es": "Escribe 4 oraciones: (1) tu profesión o la de un personaje con a/an, (2) una oración negativa diciendo qué NO eres, (3) una oración sobre un hombre ('He's…') y (4) una sobre una mujer ('She's…').",
          "required_elements_es": [
            "Uso correcto de a o an en profesiones singulares.",
            "Al menos una oración negativa con 'm not / isn't / aren't.",
            "Uso correcto de He y She sin omitir el sujeto."
          ],
          "model_response_en": "I'm a designer. I'm not a doctor. Carlos is an engineer. He's from Chile. Ana is a nurse. She's from Peru.",
          "model_response_es": "Soy diseñador(a). No soy médico(a). Carlos es ingeniero. Es de Chile. Ana es enfermera. Es de Perú.",
          "self_assessment_checklist_es": [
            "¿Puse 'a' antes de consonante y 'an' antes de sonido vocal (an engineer, an architect)?",
            "¿Evité poner a/an si usé una profesión en plural?",
            "¿Concordé bien I + am, he/she/it + is y we/they + are?"
          ]
        },
        {
          "section_id": "A1-U01-L02-S09",
          "cycle_stage": "reflect",
          "type": "lesson_review",
          "title_es": "Resumen y repaso inteligente",
          "summary_points_es": [
            "be en presente: I am ('m), you/we/they are ('re), he/she/it is ('s).",
            "Usa It para países, ciudades y objetos en singular; nunca omitas el sujeto.",
            "Profesiones en singular siempre llevan a (sonido consonante) o an (sonido vocal)."
          ],
          "reflection_prompt_es": "¿Cometiste algún error al elegir entre a y an o al conjugar is/are? Anótalo para reforzarlo.",
          "smart_review_seed_items": [
            {
              "review_item_id": "REV-A1-U01-L02-01",
              "target_type": "grammar_concept",
              "target_ref": "GRM-A1-04",
              "linked_exercise_id": "A1-U01-L02-EX01",
              "rationale_es": "Uso obligatorio de a/an antes de profesiones en singular."
            },
            {
              "review_item_id": "REV-A1-U01-L02-02",
              "target_type": "grammar_concept",
              "target_ref": "GRM-A1-01",
              "linked_exercise_id": "A1-U01-L02-EX02",
              "rationale_es": "Uso obligatorio de 'It' para ciudades/países/cosas."
            }
          ]
        }
      ]
    }$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000000301'::uuid,
    'A1-U01-L03',
    1,
    'published',
    'Asking Basic Questions & Short Answers with be',
    'Preguntas básicas y respuestas cortas con be',
    'Aprende a formular preguntas cerradas (Sí/No) y preguntas abiertas con What y Where usando el verbo be, y a responder de forma natural con respuestas cortas.',
    18,
    $json${
      "prerequisites": [
        "A1-U01-L02"
      ],
      "learning_objectives": [
        "Formular preguntas de Sí/No con be invirtiendo correctamente el verbo y el sujeto (Are you…?, Is she…?).",
        "Responder con respuestas cortas correctas (Yes, I am — nunca *Yes, I'm — y No, I'm not / No, he isn't).",
        "Hacer y responder preguntas abiertas con What y Where (What's your name?, Where are you from?)."
      ],
      "success_criteria": [
        "Resuelve correctamente al menos 5 de 6 ejercicios de preguntas y respuestas cortas con be.",
        "Completa un diálogo breve de presentación haciendo 3 preguntas correctas sin omitir ni desordenar el verbo be."
      ],
      "skill_tags": [
        "grammar",
        "spoken_interaction_guided",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-03"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "function_tags": [
        "FUN-A1-01"
      ],
      "pronunciation_tags": [
        "PRO-A1-01"
      ],
      "sections": [
        {
          "section_id": "A1-U01-L03-S01",
          "cycle_stage": "understand",
          "type": "objectives",
          "title_es": "Lo que vas a lograr hoy",
          "items_es": [
            "Hacer preguntas de Sí/No con be invirtiendo el orden de las palabras.",
            "Responder con respuestas cortas naturales sin caer en la trampa de *Yes, I'm.",
            "Preguntar el nombre y el país de origen con What y Where."
          ]
        },
        {
          "section_id": "A1-U01-L03-S02",
          "cycle_stage": "understand",
          "type": "context",
          "title_es": "Situación real: romper el hielo en un encuentro internacional",
          "body_es": "En un evento profesional o en una clase en línea no basta con hablar de ti: también necesitas preguntar a los demás cómo se llaman, de dónde son y si son estudiantes o profesionales. En inglés, hacer una pregunta con be solo requiere cambiar el orden de dos piezas."
        },
        {
          "section_id": "A1-U01-L03-S03",
          "cycle_stage": "understand",
          "type": "explanation",
          "title_es": "Cómo preguntar y responder con be",
          "blocks": [
            {
              "subtitle_es": "1. Preguntas de Sí/No: invierte be y el sujeto",
              "body_es": "En afirmativo decimos 'You are from Mexico.' Para preguntar, pasamos 'Are' delante del sujeto: 'Are you from Mexico?' Lo mismo con he/she/it: 'She is a doctor.' → 'Is she a doctor?' Recuerda: en inglés SOLO se escribe signo de interrogación al final (?)."
            },
            {
              "subtitle_es": "2. Respuestas cortas: regla crítica sin contracción afirmativa",
              "body_es": "Cuando respondes 'Sí' de forma corta, NUNCA contraigas el verbo be: di 'Yes, I am.' (NUNCA '*Yes, I'm.'), 'Yes, she is.' (NUNCA '*Yes, she's.'), 'Yes, they are.' En negativo SÍ usamos contracciones naturales: 'No, I'm not.', 'No, she isn't.', 'No, they aren't.'"
            },
            {
              "subtitle_es": "3. Preguntas abiertas con What y Where",
              "body_es": "Coloca What o Where al inicio y mantén el orden invertido (be + sujeto): 'What's your name?' (¿Cómo te llamas? / ¿Cuál es tu nombre?), 'Where are you from?' (¿De dónde eres?), 'Where is he from?' Atención al orden: en inglés cotidiano 'from' va al FINAL de la pregunta ('Where are you from?', no '*From where are you?')."
            }
          ]
        },
        {
          "section_id": "A1-U01-L03-S04",
          "cycle_stage": "observe",
          "type": "examples",
          "title_es": "Ejemplos con entonación recomendada",
          "items": [
            {
              "en": "Are you a student? [↗] — Yes, I am. / No, I'm not.",
              "es": "¿Eres estudiante? — Sí, lo soy. / No, no lo soy.",
              "note_es": "Entonación ascendente [↗] al final de preguntas de Sí/No."
            },
            {
              "en": "Is Daniel from Brazil? [↗] — No, he isn't. He's from Peru.",
              "es": "¿Daniel es de Brasil? — No, no lo es. Es de Perú.",
              "note_es": "Respuesta corta negativa + dato correcto."
            },
            {
              "en": "What's your name? [↘] — My name's Sofia.",
              "es": "¿Cuál es tu nombre? — Me llamo Sofía.",
              "note_es": "Entonación descendente [↘] en preguntas con What/Where."
            },
            {
              "en": "Where are you from? [↘] — I'm from Costa Rica.",
              "es": "¿De dónde eres? — Soy de Costa Rica.",
              "note_es": "'from' siempre al final de la pregunta."
            },
            {
              "en": "Where are Lucas and Ana from? [↘] — They're from Portugal.",
              "es": "¿De dónde son Lucas y Ana? — Son de Portugal.",
              "note_es": "Sujeto plural ('Lucas and Ana') usa 'are'."
            }
          ]
        },
        {
          "section_id": "A1-U01-L03-S05",
          "cycle_stage": "observe",
          "type": "dialogue",
          "title_es": "Diálogo modelo: conversación en la sala de bienvenida",
          "context_es": "Sofia conversa con un nuevo participante llamado Omar antes de que comience la clase.",
          "audio_status": "deferred_in_vertical_slice",
          "turns": [
            {
              "speaker": "Sofia",
              "en": "Hello! What's your name?",
              "es": "¡Hola! ¿Cuál es tu nombre?"
            },
            {
              "speaker": "Omar",
              "en": "Hi! I'm Omar. Nice to meet you.",
              "es": "¡Hola! Soy Omar. Mucho gusto."
            },
            {
              "speaker": "Sofia",
              "en": "Nice to meet you, too. Where are you from, Omar?",
              "es": "Igualmente. ¿De dónde eres, Omar?"
            },
            {
              "speaker": "Omar",
              "en": "I'm from Morocco. And you? Are you from Mexico?",
              "es": "Soy de Marruecos. ¿Y tú? ¿Eres de México?"
            },
            {
              "speaker": "Sofia",
              "en": "No, I'm not. I'm from Spain. Are you a student?",
              "es": "No, no lo soy. Soy de España. ¿Eres estudiante?"
            },
            {
              "speaker": "Omar",
              "en": "Yes, I am! And I'm a designer, too.",
              "es": "¡Sí, lo soy! Y también soy diseñador."
            }
          ],
          "guided_observation_es": "Observa que Omar responde 'Yes, I am!' (sin contracción) y Sofia responde 'No, I'm not.' (con contracción). También nota que nadie dice '*Where you are from?': siempre va 'are' antes de 'you'."
        },
        {
          "section_id": "A1-U01-L03-S06",
          "cycle_stage": "practice",
          "type": "practice",
          "title_es": "Práctica de preguntas y respuestas cortas",
          "exercises": [
            {
              "exercise_id": "A1-U01-L03-EX01",
              "type": "multiple_choice",
              "mvp_slice_compatible": true,
              "instruction_es": "Elige la respuesta corta gramaticalmente correcta.",
              "prompt": "Alguien te pregunta: \"Are you from Ecuador?\" (y sí eres de Ecuador). ¿Cuál es la respuesta corta correcta?",
              "options": [
                {
                  "id": "a",
                  "text": "Yes, I'm."
                },
                {
                  "id": "b",
                  "text": "Yes, I am."
                },
                {
                  "id": "c",
                  "text": "Yes, am."
                },
                {
                  "id": "d",
                  "text": "Yes, I are."
                }
              ],
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L03-EX02",
              "type": "word_ordering",
              "mvp_slice_compatible": true,
              "instruction_es": "Ordena las palabras para preguntar de dónde es alguien.",
              "prompt": "Forma la pregunta correcta para '¿De dónde eres?':",
              "tokens": [
                "from?",
                "you",
                "Where",
                "are"
              ],
              "skill_tags": [
                "grammar",
                "spoken_interaction_guided"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-03"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L03-EX03",
              "type": "fill_in_the_blank",
              "mvp_slice_compatible": true,
              "instruction_es": "Completa la pregunta con la palabra interrogativa correcta (What o Where).",
              "prompt": "Completa la pregunta para saber el nombre de otra persona:",
              "stimulus": "___ is your name?",
              "input_hint_es": "Escribe 1 palabra en inglés.",
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-03"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L03-EX04",
              "type": "short_answer",
              "mvp_slice_compatible": false,
              "instruction_es": "Escribe la respuesta corta NEGATIVA correcta para la pregunta.",
              "prompt": "Responde que NO (respuesta corta completa con pronombre y be):",
              "stimulus": "Is Maria a doctor? — ___ (No)",
              "input_hint_es": "Ejemplo de formato: 'No, he isn't.' (usa 'she' para Maria).",
              "skill_tags": [
                "grammar",
                "writing"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L03-EX05",
              "type": "sentence_transformation",
              "mvp_slice_compatible": false,
              "instruction_es": "Convierte la oración afirmativa en una pregunta de Sí/No.",
              "prompt": "Transforma en pregunta:",
              "stimulus": "They are engineers.",
              "input_hint_es": "Invierte el orden y termina con signo de interrogación (?)",
              "skill_tags": [
                "grammar",
                "writing"
              ],
              "grammar_tags": [
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L03-EX06",
              "type": "multiple_choice",
              "mvp_slice_compatible": true,
              "instruction_es": "Elige la pregunta correctamente estructurada.",
              "prompt": "Quieres saber de dónde es Kenji. ¿Cuál es la pregunta correcta?",
              "options": [
                {
                  "id": "a",
                  "text": "Where Kenji is from?"
                },
                {
                  "id": "b",
                  "text": "From where is Kenji?"
                },
                {
                  "id": "c",
                  "text": "Where is Kenji from?"
                },
                {
                  "id": "d",
                  "text": "Where are Kenji from?"
                }
              ],
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-03"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            }
          ]
        },
        {
          "section_id": "A1-U01-L03-S07",
          "cycle_stage": "apply",
          "type": "production",
          "title_es": "Aplicación guiada: mini-entrevista de primer contacto",
          "grading_mode": "self_assessed_no_automated_ai_scoring",
          "task_es": "Imagina que conoces a un nuevo compañero llamado Diego en un evento internacional. Escribe un diálogo corto de 6 líneas donde le haces 3 preguntas (nombre, país y si es estudiante o profesional) y él responde usando respuestas cortas.",
          "required_elements_es": [
            "Una pregunta con 'What's your name?' o 'What is your name?'.",
            "Una pregunta con 'Where are you from?'.",
            "Una pregunta de Sí/No con 'Are you a(n)…?' y su respuesta corta correcta."
          ],
          "model_response_en": "A: Hi! What's your name?\nB: Hello! I'm Diego. Nice to meet you.\nA: Nice to meet you, too. Where are you from?\nB: I'm from Uruguay.\nA: Are you a teacher?\nB: No, I'm not. I'm an engineer.",
          "model_response_es": "A: ¡Hola! ¿Cómo te llamas?\nB: ¡Hola! Soy Diego. Mucho gusto.\nA: Igualmente. ¿De dónde eres?\nB: Soy de Uruguay.\nA: ¿Eres profesor?\nB: No, no lo soy. Soy ingeniero.",
          "self_assessment_checklist_es": [
            "¿Invertí el verbo be antes del sujeto en todas las preguntas ('Are you…?', 'Where are you…?')?",
            "¿Puse 'from' al final en 'Where are you from?'?",
            "¿Evité contraer las respuestas cortas afirmativas ('Yes, I am', nunca '*Yes, I'm')?"
          ]
        },
        {
          "section_id": "A1-U01-L03-S08",
          "cycle_stage": "reflect",
          "type": "lesson_review",
          "title_es": "Resumen y repaso inteligente",
          "summary_points_es": [
            "Preguntas Sí/No con be: Am/Is/Are + sujeto + …? (entonación ascendente ↗).",
            "Respuestas cortas afirmativas NUNCA llevan contracción: Yes, I am. / Yes, she is.",
            "Preguntas abiertas: What's your name? / Where are you from? (entonación descendente ↘)."
          ],
          "reflection_prompt_es": "¿Recuerdas sin dudar cuándo NO se contrae la respuesta corta? Practica responder 3 preguntas en voz alta.",
          "smart_review_seed_items": [
            {
              "review_item_id": "REV-A1-U01-L03-01",
              "target_type": "grammar_concept",
              "target_ref": "GRM-A1-02",
              "linked_exercise_id": "A1-U01-L03-EX01",
              "rationale_es": "Evitar la contracción en respuestas cortas afirmativas (Yes, I am)."
            },
            {
              "review_item_id": "REV-A1-U01-L03-02",
              "target_type": "grammar_concept",
              "target_ref": "GRM-A1-03",
              "linked_exercise_id": "A1-U01-L03-EX02",
              "rationale_es": "Orden exacto de 'Where are you from?' con 'from' al final."
            }
          ]
        }
      ]
    }$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000000401'::uuid,
    'A1-U01-L04',
    1,
    'published',
    'Reading & Understanding International Introductions',
    'Leer y comprender presentaciones internacionales',
    'Lee perfiles reales de estudiantes adultos de distintos países, extrae datos clave con precisión y prepárate para la comprensión auditiva de presentaciones.',
    18,
    $json${
      "prerequisites": [
        "A1-U01-L03"
      ],
      "learning_objectives": [
        "Comprender perfiles cortos de presentación (70–95 palabras totales) extrayendo nombre, ciudad, país y ocupación.",
        "Verificar si una afirmación es verdadera o falsa usando exclusivamente la evidencia del texto.",
        "Reconocer presentaciones de terceras personas y preguntas frecuentes en un foro y un guion de bienvenida."
      ],
      "success_criteria": [
        "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión lectora y verificación de datos.",
        "Formula 3 preguntas coherentes dirigidas a uno de los participantes del texto leído."
      ],
      "skill_tags": [
        "reading",
        "listening_script_prepared",
        "vocabulary",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02",
        "GRM-A1-03",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "function_tags": [
        "FUN-A1-01"
      ],
      "pronunciation_tags": [
        "PRO-A1-01"
      ],
      "sections": [
        {
          "section_id": "A1-U01-L04-S01",
          "cycle_stage": "understand",
          "type": "objectives",
          "title_es": "Lo que vas a lograr hoy",
          "items_es": [
            "Leer presentaciones reales de un foro internacional sin traducir palabra por palabra.",
            "Localizar datos específicos (ciudad, país, ocupación) para responder preguntas y verdadero/falso.",
            "Distinguir qué dice exactamente el texto y qué NO dice."
          ]
        },
        {
          "section_id": "A1-U01-L04-S02",
          "cycle_stage": "understand",
          "type": "context",
          "title_es": "Estrategia de lectura A1: busca las palabras clave",
          "body_es": "Cuando lees en inglés en nivel A1, no necesitas entender todas las palabras a la primera. Busca nombres propios (llevan mayúscula), la palabra 'from' (para encontrar países y ciudades) y 'a / an' (para detectar ocupaciones)."
        },
        {
          "section_id": "A1-U01-L04-S03",
          "cycle_stage": "observe",
          "type": "reading",
          "title_es": "Lectura: Foro de bienvenida del curso internacional",
          "reading_metadata": {
            "source_marker": "original_content",
            "rights_status": "original_academy_material",
            "target_level": "A1",
            "level_rationale": "Oraciones cortas con be en presente, pronombres sujeto, a/an y léxico de VOC-A1-01; vocabulario desconocido mínimo y transparente (online, group, welcome).",
            "word_count": 84,
            "new_vocabulary_count": 3,
            "comprehension_objectives": [
              "Identificar el país, la ciudad y la profesión de 3 participantes.",
              "Comprobar afirmaciones verdaderas y falsas con evidencia literal del texto."
            ]
          },
          "passage_title_en": "Welcome to Our International Study Group!",
          "passage_en": "Post 1 — Mateo:\nHello, everyone! My name is Mateo. I'm from Medellín, in Colombia. I'm an architect, and I'm a new student here. Nice to meet you all!\n\nPost 2 — Mei:\nGood evening! I'm Mei. I'm from Taipei. I'm not a teacher; I'm a nurse. My friend Leo is in this group, too. He's a designer from Canada.\n\nPost 3 — Lucas:\nHi! I'm Lucas, and I'm from Lisbon, Portugal. I'm an engineer. Lisbon is a beautiful city. Nice to meet you!",
          "glossary_es": [
            {
              "en": "everyone / you all",
              "es": "todos / ustedes"
            },
            {
              "en": "here",
              "es": "aquí"
            },
            {
              "en": "beautiful",
              "es": "hermosa / bonita"
            }
          ]
        },
        {
          "section_id": "A1-U01-L04-S04",
          "cycle_stage": "observe",
          "type": "listening",
          "title_es": "Guion de bienvenida (preparado para fase de audio)",
          "asset_status": "deferred_in_vertical_slice",
          "fallback_note_es": "En el Vertical Slice actual (solo texto), lee este guion en voz alta siguiendo las marcas de acento. En la siguiente fase se añadirá el audio grabado en inglés estadounidense claro (~100 palabras/minuto).",
          "audio_metadata": {
            "audio_asset_id": null,
            "planned_variety": "US_international_clear",
            "planned_speech_rate_wpm": 100,
            "speakers": [
              "Host (female, US)",
              "Guest (male, international clear)"
            ]
          },
          "transcript_en": "Host: Good morning! Welcome to English Academy. I'm Rachel. I'm from Chicago, and I'm a teacher.\nGuest: Hello, Rachel! My name is Bruno. I'm from Brazil. I'm a doctor, and I'm a student in Level A1.\nHost: Nice to meet you, Bruno!\nGuest: Nice to meet you, too!",
          "pronunciation_reading_cue_es": "Al leerlo en voz alta, destaca las contracciones: I'm RAchel, I'm from ChiCAgo, I'm a TEACHer, I'm a DOCtor."
        },
        {
          "section_id": "A1-U01-L04-S05",
          "cycle_stage": "practice",
          "type": "practice",
          "title_es": "Práctica de comprensión lectora",
          "exercises": [
            {
              "exercise_id": "A1-U01-L04-EX01",
              "type": "reading_comprehension",
              "mvp_slice_compatible": true,
              "instruction_es": "Responde según la lectura del foro de bienvenida.",
              "prompt": "¿Cuál es la profesión de Mateo según el Post 1?",
              "options": [
                {
                  "id": "a",
                  "text": "He is an engineer."
                },
                {
                  "id": "b",
                  "text": "He is an architect."
                },
                {
                  "id": "c",
                  "text": "He is a teacher."
                },
                {
                  "id": "d",
                  "text": "He is a designer."
                }
              ],
              "skill_tags": [
                "reading"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L04-EX02",
              "type": "reading_comprehension",
              "mvp_slice_compatible": true,
              "instruction_es": "Responde según la lectura del foro de bienvenida.",
              "prompt": "¿De qué país es Leo, el amigo de Mei (Post 2)?",
              "options": [
                {
                  "id": "a",
                  "text": "Colombia"
                },
                {
                  "id": "b",
                  "text": "Portugal"
                },
                {
                  "id": "c",
                  "text": "Canada"
                },
                {
                  "id": "d",
                  "text": "Japan"
                }
              ],
              "skill_tags": [
                "reading"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L04-EX03",
              "type": "true_false",
              "mvp_slice_compatible": false,
              "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el foro.",
              "prompt": "Mei is a teacher.",
              "options": [
                {
                  "id": "true",
                  "text": "True (Verdadero)"
                },
                {
                  "id": "false",
                  "text": "False (Falso)"
                }
              ],
              "skill_tags": [
                "reading"
              ],
              "grammar_tags": [
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L04-EX04",
              "type": "true_false",
              "mvp_slice_compatible": false,
              "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el foro.",
              "prompt": "Lucas is an engineer from Lisbon, Portugal.",
              "options": [
                {
                  "id": "true",
                  "text": "True (Verdadero)"
                },
                {
                  "id": "false",
                  "text": "False (Falso)"
                }
              ],
              "skill_tags": [
                "reading"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L04-EX05",
              "type": "matching",
              "mvp_slice_compatible": false,
              "instruction_es": "Empareja a cada persona del foro con su profesión exacta.",
              "prompt": "Relaciona persona y ocupación según la lectura:",
              "left_items": [
                {
                  "id": "L1",
                  "text": "Mateo"
                },
                {
                  "id": "L2",
                  "text": "Mei"
                },
                {
                  "id": "L3",
                  "text": "Leo"
                },
                {
                  "id": "L4",
                  "text": "Lucas"
                }
              ],
              "right_items": [
                {
                  "id": "R1",
                  "text": "designer"
                },
                {
                  "id": "R2",
                  "text": "engineer"
                },
                {
                  "id": "R3",
                  "text": "architect"
                },
                {
                  "id": "R4",
                  "text": "nurse"
                }
              ],
              "skill_tags": [
                "reading",
                "vocabulary"
              ],
              "grammar_tags": [],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 2,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L04-EX06",
              "type": "fill_in_the_blank",
              "mvp_slice_compatible": true,
              "instruction_es": "Completa la oración sobre Bruno usando la información del guion de bienvenida.",
              "prompt": "Completa con la profesión de Bruno según el guion de bienvenida (1 palabra):",
              "stimulus": "Bruno is from Brazil. He is a ___ and a student in Level A1.",
              "input_hint_es": "Escribe 1 palabra del guion de bienvenida.",
              "skill_tags": [
                "reading",
                "vocabulary"
              ],
              "grammar_tags": [
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            }
          ]
        },
        {
          "section_id": "A1-U01-L04-S06",
          "cycle_stage": "apply",
          "type": "production",
          "title_es": "Aplicación guiada: responde a un compañero del foro",
          "grading_mode": "self_assessed_no_automated_ai_scoring",
          "task_es": "Elige a Mateo, Mei o Lucas del foro y escríbele una respuesta breve (3–4 oraciones): salúdalo, di tu nombre y país, menciona si tienes o no la misma profesión y despídete con cortesía.",
          "required_elements_es": [
            "Saludo dirigido al nombre del compañero ('Hi, Lucas!').",
            "Tu presentación con 'I'm…' y 'I'm from…'.",
            "Una oración afirmativa o negativa sobre ocupación ('I'm not an engineer; I'm a…').",
            "Cierre cortés ('Nice to meet you!')."
          ],
          "model_response_en": "Hi, Lucas! I'm Elena. I'm from Colombia. I'm not an engineer; I'm a teacher. Nice to meet you!",
          "model_response_es": "¡Hola, Lucas! Soy Elena. Soy de Colombia. No soy ingeniera; soy profesora. ¡Mucho gusto!",
          "self_assessment_checklist_es": [
            "¿Usé correctamente a / an antes de la profesión?",
            "¿Incluí el sujeto 'I' en cada oración?",
            "¿Revisé que mi respuesta corresponda de verdad al post que elegí?"
          ]
        },
        {
          "section_id": "A1-U01-L04-S07",
          "cycle_stage": "reflect",
          "type": "lesson_review",
          "title_es": "Resumen y repaso inteligente",
          "summary_points_es": [
            "Puedes comprender textos cortos reales buscando palabras ancla: nombres, 'from' y 'a/an'.",
            "Las oraciones negativas ('I'm not a teacher') cambian por completo el sentido en preguntas de Verdadero/Falso.",
            "En la siguiente lección integrarás todo para presentarte y presentar a una tercera persona."
          ],
          "reflection_prompt_es": "¿Pudiste entender la idea principal de los 3 perfiles sin traducir cada palabra?",
          "smart_review_seed_items": [
            {
              "review_item_id": "REV-A1-U01-L04-01",
              "target_type": "vocabulary_item",
              "target_ref": "VOC-A1-01-14",
              "linked_exercise_id": "A1-U01-L04-EX01",
              "rationale_es": "Reforzar 'an architect' en comprensión lectora."
            }
          ]
        }
      ]
    }$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000000501'::uuid,
    'A1-U01-L05',
    1,
    'published',
    'Introduce Yourself & Others — Application & Unit Review',
    'Preséntate y presenta a otra persona (Aplicación y cierre)',
    'Integra todo lo aprendido en A1-U01 para presentarte, presentar a un colega o amigo usando This is… y prepararte para la evaluación de unidad.',
    20,
    $json${
      "prerequisites": [
        "A1-U01-L04"
      ],
      "learning_objectives": [
        "Presentar brevemente a una tercera persona con 'This is [name]. He's/She's from… He's/She's a(n)…'.",
        "Combinar saludos, be (+/-/?), a/an y preguntas What/Where en un intercambio realista de tres personas.",
        "Redactar y ensayar en voz alta una presentación personal completa (40–55 palabras) verificada con criterios claros."
      ],
      "success_criteria": [
        "Resuelve correctamente al menos 5 de 6 ejercicios integradores de cierre de unidad.",
        "Completa la tarea escrita y oral de presentación propia y de un tercero cumpliendo los 5 puntos de la rúbrica."
      ],
      "skill_tags": [
        "grammar",
        "vocabulary",
        "writing",
        "spoken_production_guided",
        "spoken_interaction_guided"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02",
        "GRM-A1-03",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "function_tags": [
        "FUN-A1-01"
      ],
      "pronunciation_tags": [
        "PRO-A1-01"
      ],
      "sections": [
        {
          "section_id": "A1-U01-L05-S01",
          "cycle_stage": "understand",
          "type": "objectives",
          "title_es": "Lo que vas a lograr hoy",
          "items_es": [
            "Presentar a un amigo o colega usando 'This is…'.",
            "Repasar y evitar los 5 errores más comunes de hispanohablantes en la Unidad 1.",
            "Producir tu presentación completa (escrita y oral) lista para la vida real."
          ]
        },
        {
          "section_id": "A1-U01-L05-S02",
          "cycle_stage": "understand",
          "type": "vocabulary",
          "title_es": "Vocabulario final de la unidad",
          "vocab_refs": [
            "VOC-A1-01-15"
          ],
          "pronunciation_tip_es": "En 'This is Daniel', une naturalmente las dos palabras: This_is (/ðɪs‿ɪz/)."
        },
        {
          "section_id": "A1-U01-L05-S03",
          "cycle_stage": "understand",
          "type": "explanation",
          "title_es": "Presentar a alguien más + lista de errores a evitar en A1-U01",
          "blocks": [
            {
              "subtitle_es": "1. Presentar a una tercera persona: 'This is…'",
              "body_es": "Cuando presentas a un amigo o colega a otra persona, usa 'This is + nombre': 'Kenji, this is David. He's my colleague. He's from Peru, and he's a nurse.' No digas '*He is David' para señalarlo al presentarlo por primera vez; 'This is…' es la fórmula natural en inglés."
            },
            {
              "subtitle_es": "2. Los 5 errores clave que ya sabes evitar",
              "body_es": "(1) Nunca omitas el sujeto: 'I'm from Chile' / 'It's a big city'. (2) Profesiones en singular siempre llevan a/an: 'an engineer', 'a doctor'. (3) 'Good evening' saluda; 'Good night' despide. (4) Respuestas cortas afirmativas sin contracción: 'Yes, I am.' (5) Orden en preguntas: 'Where are you from?' ('are' antes de 'you', 'from' al final)."
            }
          ]
        },
        {
          "section_id": "A1-U01-L05-S04",
          "cycle_stage": "observe",
          "type": "dialogue",
          "title_es": "Diálogo integrador: presentando a un colega",
          "context_es": "En un descanso de una conferencia en línea, Elena presenta a su colega David a Kenji.",
          "audio_status": "deferred_in_vertical_slice",
          "turns": [
            {
              "speaker": "Elena",
              "en": "Hi, Kenji! How are you?",
              "es": "¡Hola, Kenji! ¿Cómo estás?"
            },
            {
              "speaker": "Kenji",
              "en": "I'm fine, thanks, Elena. And you?",
              "es": "Estoy bien, gracias, Elena. ¿Y tú?"
            },
            {
              "speaker": "Elena",
              "en": "I'm good, thanks. Kenji, this is David. He's my colleague.",
              "es": "Estoy bien, gracias. Kenji, este es David. Es mi colega."
            },
            {
              "speaker": "Kenji",
              "en": "Hello, David! Nice to meet you. Where are you from?",
              "es": "¡Hola, David! Mucho gusto. ¿De dónde eres?"
            },
            {
              "speaker": "David",
              "en": "Nice to meet you, too, Kenji! I'm from Peru. Are you an architect?",
              "es": "¡Igualmente, Kenji! Soy de Perú. ¿Eres arquitecto?"
            },
            {
              "speaker": "Kenji",
              "en": "No, I'm not. I'm an engineer from Japan. And you?",
              "es": "No, no lo soy. Soy ingeniero de Japón. ¿Y tú?"
            },
            {
              "speaker": "David",
              "en": "I'm a nurse in Lima.",
              "es": "Soy enfermero en Lima."
            }
          ],
          "guided_observation_es": "Este diálogo integra los 4 objetivos de toda la Unidad 1: saludo, presentación de un tercero con 'This is…', pregunta abierta 'Where are you from?', pregunta cerrada 'Are you an architect?', respuesta corta 'No, I'm not' y uso correcto de 'an/a'."
        },
        {
          "section_id": "A1-U01-L05-S05",
          "cycle_stage": "practice",
          "type": "practice",
          "title_es": "Práctica integradora de toda la Unidad 1",
          "exercises": [
            {
              "exercise_id": "A1-U01-L05-EX01",
              "type": "multiple_choice",
              "mvp_slice_compatible": true,
              "instruction_es": "Elige la forma más natural de presentar a tu colega Ana a un compañero.",
              "prompt": "Estás con tu colega Ana y quieres presentársela a Kenji. ¿Qué dices?",
              "options": [
                {
                  "id": "a",
                  "text": "Kenji, it is Ana."
                },
                {
                  "id": "b",
                  "text": "Kenji, this is Ana. She's my colleague."
                },
                {
                  "id": "c",
                  "text": "Kenji, are Ana my colleague."
                },
                {
                  "id": "d",
                  "text": "Kenji, from Ana my colleague."
                }
              ],
              "skill_tags": [
                "spoken_interaction_guided",
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L05-EX02",
              "type": "fill_in_the_blank",
              "mvp_slice_compatible": true,
              "instruction_es": "Completa con 'a' o 'an'.",
              "prompt": "Elige el artículo indefinido correcto para la profesión:",
              "stimulus": "This is Kenji. He's ___ engineer from Japan.",
              "input_hint_es": "Escribe 1 palabra: 'a' o 'an'.",
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "easy",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L05-EX03",
              "type": "word_ordering",
              "mvp_slice_compatible": true,
              "instruction_es": "Ordena las palabras para preguntar si ella es enfermera.",
              "prompt": "Forma la pregunta de Sí/No correcta:",
              "tokens": [
                "a",
                "nurse?",
                "she",
                "Is"
              ],
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-04"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L05-EX04",
              "type": "sentence_transformation",
              "mvp_slice_compatible": false,
              "instruction_es": "Corrige el error en la oración reescribiéndola correctamente.",
              "prompt": "Corrige la oración (falta un elemento obligatorio del inglés):",
              "stimulus": "Am from Argentina.",
              "input_hint_es": "Escribe la oración completa corregida (con o sin contracción).",
              "skill_tags": [
                "grammar",
                "writing"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L05-EX05",
              "type": "matching",
              "mvp_slice_compatible": false,
              "instruction_es": "Empareja cada frase o pregunta con la respuesta más natural.",
              "prompt": "Conecta pregunta/saludo con su respuesta:",
              "left_items": [
                {
                  "id": "L1",
                  "text": "What's your name?"
                },
                {
                  "id": "L2",
                  "text": "Where are you from?"
                },
                {
                  "id": "L3",
                  "text": "Nice to meet you."
                },
                {
                  "id": "L4",
                  "text": "Are you a doctor?"
                }
              ],
              "right_items": [
                {
                  "id": "R1",
                  "text": "No, I'm not. I'm a nurse."
                },
                {
                  "id": "R2",
                  "text": "Nice to meet you, too."
                },
                {
                  "id": "R3",
                  "text": "I'm from Mexico."
                },
                {
                  "id": "R4",
                  "text": "My name is Sara."
                }
              ],
              "skill_tags": [
                "spoken_interaction_guided",
                "vocabulary"
              ],
              "grammar_tags": [
                "GRM-A1-02",
                "GRM-A1-03"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 2,
              "content_version": 1
            },
            {
              "exercise_id": "A1-U01-L05-EX06",
              "type": "short_answer",
              "mvp_slice_compatible": false,
              "instruction_es": "Responde con una respuesta corta AFIRMATIVA correcta (recuerda la regla sobre contracciones).",
              "prompt": "Responde que SÍ a la pregunta sobre Lucas:",
              "stimulus": "Is Lucas from Portugal? — ___ (Yes)",
              "input_hint_es": "Formato: 'Yes, [pronombre] [verbo be].'",
              "skill_tags": [
                "grammar"
              ],
              "grammar_tags": [
                "GRM-A1-01",
                "GRM-A1-02"
              ],
              "vocabulary_tags": [
                "VOC-A1-01"
              ],
              "difficulty": "medium",
              "points": 1,
              "content_version": 1
            }
          ]
        },
        {
          "section_id": "A1-U01-L05-S06",
          "cycle_stage": "apply",
          "type": "production",
          "title_es": "Proyecto final de unidad: preséntate y presenta a alguien cercano",
          "grading_mode": "self_assessed_no_automated_ai_scoring",
          "task_es": "Parte A (Escritura guiada, 40–55 palabras): Escribe un párrafo corto presentándote (saludo, nombre, país, profesión y una profesión que NO tienes) y presentando a un amigo o colega ('This is…').\nParte B (Producción oral autoguiada, 30 segundos): Lee tu texto dos veces en voz alta, luego intenta decirlo mirando solo palabras clave.",
          "required_elements_es": [
            "Saludo adecuado y cierre cortés ('Nice to meet you!').",
            "Tu nombre, país ('I'm from…') y ocupación con a/an.",
            "Al menos una oración negativa con be ('I'm not…' o 'He/She isn't…').",
            "Presentación de una tercera persona con 'This is…' + 'He's/She's…'."
          ],
          "model_response_en": "Good morning! My name is Elena, and I'm from Colombia. I'm a designer. I'm not a teacher. This is my colleague, David. He's from Peru, and he's a nurse. Nice to meet you!",
          "model_response_es": "¡Buenos días! Mi nombre es Elena y soy de Colombia. Soy diseñadora. No soy profesora. Este es mi colega, David. Es de Perú y es enfermero. ¡Mucho gusto!",
          "rubric_self_assessment": [
            {
              "criterion_es": "Sujetos obligatorios",
              "check_es": "Todas mis oraciones incluyen sujeto (I, he, she, it, we, they) y nunca omití 'I' ni 'It'."
            },
            {
              "criterion_es": "Concordancia de be",
              "check_es": "Usé correctamente am con I, is con he/she/it y are con you/we/they (también en negativo)."
            },
            {
              "criterion_es": "Artículo a / an en profesiones",
              "check_es": "Puse 'a' antes de sonido consonante y 'an' antes de sonido vocal (an engineer, an architect)."
            },
            {
              "criterion_es": "Fórmula 'This is…' y cortesía",
              "check_es": "Usé 'This is…' para presentar a la otra persona y saludé/cerré con naturalidad."
            },
            {
              "criterion_es": "Práctica oral en voz alta",
              "check_es": "Leí en voz alta cuidando la 'h' suave en Hello/Hi y el ritmo fluido de las contracciones."
            }
          ]
        },
        {
          "section_id": "A1-U01-L05-S07",
          "cycle_stage": "reflect",
          "type": "lesson_review",
          "title_es": "Cierre de la Unidad A1-U01 y siguiente paso",
          "summary_points_es": [
            "Ya puedes saludar, despedirte, presentarte, hacer preguntas básicas con be y presentar a otra persona.",
            "Antes de pasar a A1-U02 (Información personal: edad, nacionalidades, números y deletreo), realiza la Evaluación de Unidad A1-U01.",
            "Cualquier ejercicio fallado quedará programado automáticamente en tu Centro de Repaso determinista."
          ],
          "reflection_prompt_es": "¿Cuál de los 4 objetivos de la Unidad 1 dominas con seguridad y cuál prefieres repasar antes del examen de unidad?",
          "smart_review_seed_items": [
            {
              "review_item_id": "REV-A1-U01-L05-01",
              "target_type": "functional_phrase",
              "target_ref": "VOC-A1-01-15",
              "linked_exercise_id": "A1-U01-L05-EX01",
              "rationale_es": "Uso de 'This is…' para presentar a una tercera persona."
            },
            {
              "review_item_id": "REV-A1-U01-L05-02",
              "target_type": "grammar_concept",
              "target_ref": "GRM-A1-02",
              "linked_exercise_id": "A1-U01-L05-EX06",
              "rationale_es": "Consolidación de respuestas cortas afirmativas sin contracción."
            }
          ]
        }
      ]
    }$json$::jsonb,
    now(),
    null
  )
on conflict (lesson_id, version_number) do nothing;

update public.lessons as l
set current_published_version_id = lv.id
from public.lesson_versions as lv
where lv.lesson_id = l.id
  and lv.version_number = 1
  and l.id in ('A1-U01-L02', 'A1-U01-L03', 'A1-U01-L04', 'A1-U01-L05')
  and l.current_published_version_id is null;

insert into public.exercises (id, lesson_id, sort_order)
values
  ('A1-U01-L02-EX01', 'A1-U01-L02', 1),
  ('A1-U01-L02-EX02', 'A1-U01-L02', 2),
  ('A1-U01-L02-EX03', 'A1-U01-L02', 3),
  ('A1-U01-L02-EX04', 'A1-U01-L02', 4),
  ('A1-U01-L02-EX05', 'A1-U01-L02', 5),
  ('A1-U01-L02-EX06', 'A1-U01-L02', 6),
  ('A1-U01-L03-EX01', 'A1-U01-L03', 1),
  ('A1-U01-L03-EX02', 'A1-U01-L03', 2),
  ('A1-U01-L03-EX03', 'A1-U01-L03', 3),
  ('A1-U01-L03-EX04', 'A1-U01-L03', 4),
  ('A1-U01-L03-EX05', 'A1-U01-L03', 5),
  ('A1-U01-L03-EX06', 'A1-U01-L03', 6),
  ('A1-U01-L04-EX01', 'A1-U01-L04', 1),
  ('A1-U01-L04-EX02', 'A1-U01-L04', 2),
  ('A1-U01-L04-EX03', 'A1-U01-L04', 3),
  ('A1-U01-L04-EX04', 'A1-U01-L04', 4),
  ('A1-U01-L04-EX05', 'A1-U01-L04', 5),
  ('A1-U01-L04-EX06', 'A1-U01-L04', 6),
  ('A1-U01-L05-EX01', 'A1-U01-L05', 1),
  ('A1-U01-L05-EX02', 'A1-U01-L05', 2),
  ('A1-U01-L05-EX03', 'A1-U01-L05', 3),
  ('A1-U01-L05-EX04', 'A1-U01-L05', 4),
  ('A1-U01-L05-EX05', 'A1-U01-L05', 5),
  ('A1-U01-L05-EX06', 'A1-U01-L05', 6)
on conflict (id) do nothing;

insert into public.exercise_versions (
  id,
  exercise_id,
  lesson_version_id,
  version_number,
  status,
  exercise_type,
  prompt_payload,
  points
)
values
  (
    '20000000-0000-4000-8000-000000000201'::uuid,
    'A1-U01-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
      "exercise_id": "A1-U01-L02-EX01",
      "type": "multiple_choice",
      "mvp_slice_compatible": true,
      "instruction_es": "Elige la oración gramaticalmente correcta.",
      "prompt": "¿Cuál de las siguientes oraciones está escrita correctamente en inglés?",
      "options": [
        {
          "id": "a",
          "text": "Marta is architect."
        },
        {
          "id": "b",
          "text": "Marta is a architect."
        },
        {
          "id": "c",
          "text": "Marta is an architect."
        },
        {
          "id": "d",
          "text": "Marta are an architect."
        }
      ],
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000202'::uuid,
    'A1-U01-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L02-EX02",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa con el pronombre sujeto y la forma correcta de be (afirmativa).",
      "prompt": "Sustituye 'Madrid' por el pronombre sujeto correcto + be:",
      "stimulus": "Madrid is in Spain. ___ a big city.",
      "input_hint_es": "Escribe 1 o 2 palabras (ej. contracción o forma completa).",
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000203'::uuid,
    'A1-U01-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L02-EX03",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa con la forma NEGATIVA correcta de be.",
      "prompt": "Niega la profesión de Kenji:",
      "stimulus": "Kenji is an engineer. He ___ a doctor.",
      "input_hint_es": "Usa la forma negativa de 'is' (contraída o completa).",
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000204'::uuid,
    'A1-U01-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
      "exercise_id": "A1-U01-L02-EX04",
      "type": "matching",
      "mvp_slice_compatible": false,
      "instruction_es": "Une cada sujeto de la izquierda con el complemento que concuerda correctamente.",
      "prompt": "Empareja sujeto + verbo be + ocupación:",
      "left_items": [
        {
          "id": "L1",
          "text": "I"
        },
        {
          "id": "L2",
          "text": "She"
        },
        {
          "id": "L3",
          "text": "We"
        },
        {
          "id": "L4",
          "text": "It"
        }
      ],
      "right_items": [
        {
          "id": "R1",
          "text": "'s an engineer."
        },
        {
          "id": "R2",
          "text": "'m a student."
        },
        {
          "id": "R3",
          "text": "'s a small country."
        },
        {
          "id": "R4",
          "text": "'re teachers."
        }
      ],
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 2,
      "content_version": 1
    }$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000000205'::uuid,
    'A1-U01-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
      "exercise_id": "A1-U01-L02-EX05",
      "type": "word_ordering",
      "mvp_slice_compatible": true,
      "instruction_es": "Ordena las palabras para formar una oración negativa correcta.",
      "prompt": "Indica que ellos no son de Canadá:",
      "tokens": [
        "aren't",
        "Canada.",
        "They",
        "from"
      ],
      "skill_tags": [
        "grammar",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000206'::uuid,
    'A1-U01-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
      "exercise_id": "A1-U01-L02-EX06",
      "type": "sentence_transformation",
      "mvp_slice_compatible": false,
      "instruction_es": "Reescribe la oración en forma NEGATIVA manteniendo el mismo sujeto y profesión.",
      "prompt": "Transforma a negativa:",
      "stimulus": "She is a designer.",
      "input_hint_es": "Escribe la oración completa en negativo (con o sin contracción).",
      "skill_tags": [
        "grammar",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000301'::uuid,
    'A1-U01-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
      "exercise_id": "A1-U01-L03-EX01",
      "type": "multiple_choice",
      "mvp_slice_compatible": true,
      "instruction_es": "Elige la respuesta corta gramaticalmente correcta.",
      "prompt": "Alguien te pregunta: \"Are you from Ecuador?\" (y sí eres de Ecuador). ¿Cuál es la respuesta corta correcta?",
      "options": [
        {
          "id": "a",
          "text": "Yes, I'm."
        },
        {
          "id": "b",
          "text": "Yes, I am."
        },
        {
          "id": "c",
          "text": "Yes, am."
        },
        {
          "id": "d",
          "text": "Yes, I are."
        }
      ],
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000302'::uuid,
    'A1-U01-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
      "exercise_id": "A1-U01-L03-EX02",
      "type": "word_ordering",
      "mvp_slice_compatible": true,
      "instruction_es": "Ordena las palabras para preguntar de dónde es alguien.",
      "prompt": "Forma la pregunta correcta para '¿De dónde eres?':",
      "tokens": [
        "from?",
        "you",
        "Where",
        "are"
      ],
      "skill_tags": [
        "grammar",
        "spoken_interaction_guided"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-03"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000303'::uuid,
    'A1-U01-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L03-EX03",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa la pregunta con la palabra interrogativa correcta (What o Where).",
      "prompt": "Completa la pregunta para saber el nombre de otra persona:",
      "stimulus": "___ is your name?",
      "input_hint_es": "Escribe 1 palabra en inglés.",
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-03"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000304'::uuid,
    'A1-U01-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
      "exercise_id": "A1-U01-L03-EX04",
      "type": "short_answer",
      "mvp_slice_compatible": false,
      "instruction_es": "Escribe la respuesta corta NEGATIVA correcta para la pregunta.",
      "prompt": "Responde que NO (respuesta corta completa con pronombre y be):",
      "stimulus": "Is Maria a doctor? — ___ (No)",
      "input_hint_es": "Ejemplo de formato: 'No, he isn't.' (usa 'she' para Maria).",
      "skill_tags": [
        "grammar",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000305'::uuid,
    'A1-U01-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
      "exercise_id": "A1-U01-L03-EX05",
      "type": "sentence_transformation",
      "mvp_slice_compatible": false,
      "instruction_es": "Convierte la oración afirmativa en una pregunta de Sí/No.",
      "prompt": "Transforma en pregunta:",
      "stimulus": "They are engineers.",
      "input_hint_es": "Invierte el orden y termina con signo de interrogación (?)",
      "skill_tags": [
        "grammar",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000306'::uuid,
    'A1-U01-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
      "exercise_id": "A1-U01-L03-EX06",
      "type": "multiple_choice",
      "mvp_slice_compatible": true,
      "instruction_es": "Elige la pregunta correctamente estructurada.",
      "prompt": "Quieres saber de dónde es Kenji. ¿Cuál es la pregunta correcta?",
      "options": [
        {
          "id": "a",
          "text": "Where Kenji is from?"
        },
        {
          "id": "b",
          "text": "From where is Kenji?"
        },
        {
          "id": "c",
          "text": "Where is Kenji from?"
        },
        {
          "id": "d",
          "text": "Where are Kenji from?"
        }
      ],
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-03"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000401'::uuid,
    'A1-U01-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
      "exercise_id": "A1-U01-L04-EX01",
      "type": "reading_comprehension",
      "mvp_slice_compatible": true,
      "instruction_es": "Responde según la lectura del foro de bienvenida.",
      "prompt": "¿Cuál es la profesión de Mateo según el Post 1?",
      "options": [
        {
          "id": "a",
          "text": "He is an engineer."
        },
        {
          "id": "b",
          "text": "He is an architect."
        },
        {
          "id": "c",
          "text": "He is a teacher."
        },
        {
          "id": "d",
          "text": "He is a designer."
        }
      ],
      "skill_tags": [
        "reading"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000402'::uuid,
    'A1-U01-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
      "exercise_id": "A1-U01-L04-EX02",
      "type": "reading_comprehension",
      "mvp_slice_compatible": true,
      "instruction_es": "Responde según la lectura del foro de bienvenida.",
      "prompt": "¿De qué país es Leo, el amigo de Mei (Post 2)?",
      "options": [
        {
          "id": "a",
          "text": "Colombia"
        },
        {
          "id": "b",
          "text": "Portugal"
        },
        {
          "id": "c",
          "text": "Canada"
        },
        {
          "id": "d",
          "text": "Japan"
        }
      ],
      "skill_tags": [
        "reading"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000403'::uuid,
    'A1-U01-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
      "exercise_id": "A1-U01-L04-EX03",
      "type": "true_false",
      "mvp_slice_compatible": false,
      "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el foro.",
      "prompt": "Mei is a teacher.",
      "options": [
        {
          "id": "true",
          "text": "True (Verdadero)"
        },
        {
          "id": "false",
          "text": "False (Falso)"
        }
      ],
      "skill_tags": [
        "reading"
      ],
      "grammar_tags": [
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000404'::uuid,
    'A1-U01-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
      "exercise_id": "A1-U01-L04-EX04",
      "type": "true_false",
      "mvp_slice_compatible": false,
      "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el foro.",
      "prompt": "Lucas is an engineer from Lisbon, Portugal.",
      "options": [
        {
          "id": "true",
          "text": "True (Verdadero)"
        },
        {
          "id": "false",
          "text": "False (Falso)"
        }
      ],
      "skill_tags": [
        "reading"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000405'::uuid,
    'A1-U01-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
      "exercise_id": "A1-U01-L04-EX05",
      "type": "matching",
      "mvp_slice_compatible": false,
      "instruction_es": "Empareja a cada persona del foro con su profesión exacta.",
      "prompt": "Relaciona persona y ocupación según la lectura:",
      "left_items": [
        {
          "id": "L1",
          "text": "Mateo"
        },
        {
          "id": "L2",
          "text": "Mei"
        },
        {
          "id": "L3",
          "text": "Leo"
        },
        {
          "id": "L4",
          "text": "Lucas"
        }
      ],
      "right_items": [
        {
          "id": "R1",
          "text": "designer"
        },
        {
          "id": "R2",
          "text": "engineer"
        },
        {
          "id": "R3",
          "text": "architect"
        },
        {
          "id": "R4",
          "text": "nurse"
        }
      ],
      "skill_tags": [
        "reading",
        "vocabulary"
      ],
      "grammar_tags": [],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 2,
      "content_version": 1
    }$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000000406'::uuid,
    'A1-U01-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L04-EX06",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa la oración sobre Bruno usando la información del guion de bienvenida.",
      "prompt": "Completa con la profesión de Bruno según el guion de bienvenida (1 palabra):",
      "stimulus": "Bruno is from Brazil. He is a ___ and a student in Level A1.",
      "input_hint_es": "Escribe 1 palabra del guion de bienvenida.",
      "skill_tags": [
        "reading",
        "vocabulary"
      ],
      "grammar_tags": [
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000501'::uuid,
    'A1-U01-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
      "exercise_id": "A1-U01-L05-EX01",
      "type": "multiple_choice",
      "mvp_slice_compatible": true,
      "instruction_es": "Elige la forma más natural de presentar a tu colega Ana a un compañero.",
      "prompt": "Estás con tu colega Ana y quieres presentársela a Kenji. ¿Qué dices?",
      "options": [
        {
          "id": "a",
          "text": "Kenji, it is Ana."
        },
        {
          "id": "b",
          "text": "Kenji, this is Ana. She's my colleague."
        },
        {
          "id": "c",
          "text": "Kenji, are Ana my colleague."
        },
        {
          "id": "d",
          "text": "Kenji, from Ana my colleague."
        }
      ],
      "skill_tags": [
        "spoken_interaction_guided",
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000502'::uuid,
    'A1-U01-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L05-EX02",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa con 'a' o 'an'.",
      "prompt": "Elige el artículo indefinido correcto para la profesión:",
      "stimulus": "This is Kenji. He's ___ engineer from Japan.",
      "input_hint_es": "Escribe 1 palabra: 'a' o 'an'.",
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000503'::uuid,
    'A1-U01-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
      "exercise_id": "A1-U01-L05-EX03",
      "type": "word_ordering",
      "mvp_slice_compatible": true,
      "instruction_es": "Ordena las palabras para preguntar si ella es enfermera.",
      "prompt": "Forma la pregunta de Sí/No correcta:",
      "tokens": [
        "a",
        "nurse?",
        "she",
        "Is"
      ],
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-04"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000504'::uuid,
    'A1-U01-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
      "exercise_id": "A1-U01-L05-EX04",
      "type": "sentence_transformation",
      "mvp_slice_compatible": false,
      "instruction_es": "Corrige el error en la oración reescribiéndola correctamente.",
      "prompt": "Corrige la oración (falta un elemento obligatorio del inglés):",
      "stimulus": "Am from Argentina.",
      "input_hint_es": "Escribe la oración completa corregida (con o sin contracción).",
      "skill_tags": [
        "grammar",
        "writing"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000505'::uuid,
    'A1-U01-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
      "exercise_id": "A1-U01-L05-EX05",
      "type": "matching",
      "mvp_slice_compatible": false,
      "instruction_es": "Empareja cada frase o pregunta con la respuesta más natural.",
      "prompt": "Conecta pregunta/saludo con su respuesta:",
      "left_items": [
        {
          "id": "L1",
          "text": "What's your name?"
        },
        {
          "id": "L2",
          "text": "Where are you from?"
        },
        {
          "id": "L3",
          "text": "Nice to meet you."
        },
        {
          "id": "L4",
          "text": "Are you a doctor?"
        }
      ],
      "right_items": [
        {
          "id": "R1",
          "text": "No, I'm not. I'm a nurse."
        },
        {
          "id": "R2",
          "text": "Nice to meet you, too."
        },
        {
          "id": "R3",
          "text": "I'm from Mexico."
        },
        {
          "id": "R4",
          "text": "My name is Sara."
        }
      ],
      "skill_tags": [
        "spoken_interaction_guided",
        "vocabulary"
      ],
      "grammar_tags": [
        "GRM-A1-02",
        "GRM-A1-03"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 2,
      "content_version": 1
    }$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000000506'::uuid,
    'A1-U01-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
      "exercise_id": "A1-U01-L05-EX06",
      "type": "short_answer",
      "mvp_slice_compatible": false,
      "instruction_es": "Responde con una respuesta corta AFIRMATIVA correcta (recuerda la regla sobre contracciones).",
      "prompt": "Responde que SÍ a la pregunta sobre Lucas:",
      "stimulus": "Is Lucas from Portugal? — ___ (Yes)",
      "input_hint_es": "Formato: 'Yes, [pronombre] [verbo be].'",
      "skill_tags": [
        "grammar"
      ],
      "grammar_tags": [
        "GRM-A1-01",
        "GRM-A1-02"
      ],
      "vocabulary_tags": [
        "VOC-A1-01"
      ],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  )
on conflict (exercise_id, version_number) do nothing;

insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
values
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L02-EX01' and ev.version_number = 1),
    $json${
      "exercise_type": "multiple_choice",
      "correct_option_id": "c",
      "expected_answer": "Marta is an architect.",
      "accepted_answers": [
        "c"
      ],
      "feedback_correct_es": "¡Correcto! 'Marta' usa 'is' y 'architect' empieza con sonido vocálico (/ɑː/), por eso lleva 'an'.",
      "feedback_incorrect_es": "Revisa dos reglas: con 'Marta' (she) se usa 'is', y las profesiones en singular llevan 'a/an' según el sonido inicial.",
      "feedback_by_distractor": {
        "a": "En inglés no puedes omitir el artículo antes de una profesión en singular ('*is architect' es incorrecto).",
        "b": "'architect' empieza con sonido vocal (/ɑː/), así que lleva 'an', no 'a'.",
        "d": "'Marta' es tercera persona singular (she), por eso usa 'is', no 'are'."
      },
      "explanation_es": "Antes de una profesión en singular siempre usamos 'a' (sonido consonante) o 'an' (sonido vocal: an architect, an engineer).",
      "example_en": "Kenji is an engineer, and Marta is an architect.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L02-EX02' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "It's",
      "accepted_answers": [
        "It's",
        "It is"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Muy bien! Para ciudades, países y objetos en singular usamos 'It's' o 'It is'.",
      "feedback_incorrect_es": "Como 'Madrid' es una ciudad (un lugar singular, no una persona), el pronombre sujeto es 'It' + 'is' → 'It's' o 'It is'.",
      "common_error_feedback": {
        "is": "Falta el sujeto 'It'. En inglés no podemos empezar con 'Is' en una afirmación.",
        "she is": "'Madrid' no es una persona; usa 'It' para ciudades y países.",
        "she's": "'Madrid' no es una persona; usa 'It's' para ciudades y países.",
        "its": "'Its' sin apóstrofo es posesivo; aquí necesitas la contracción de 'It is' → \"It's\"."
      },
      "explanation_es": "Usamos 'It' (nunca he/she ni sujeto vacío) para referirnos a ciudades, países, lugares y objetos en singular.",
      "example_en": "Lima is in Peru. It's a big city.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L02-EX03' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "isn't",
      "accepted_answers": [
        "isn't",
        "is not",
        "'s not"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Correcto! La forma negativa con 'He' es 'isn't' (o 'is not').",
      "feedback_incorrect_es": "Para negar con 'He', usa 'isn't' o 'is not'.",
      "common_error_feedback": {
        "not": "Falta el verbo be ('is'): escribe 'isn't' o 'is not'.",
        "no is": "En inglés el negativo de 'is' se forma poniendo 'not' DESPUÉS de 'is': 'is not' / 'isn't'.",
        "aren't": "'aren't' se usa con you/we/they; con 'He' usamos 'isn't'."
      },
      "explanation_es": "El negativo de 'be' coloca 'not' después del verbo: 'is not' → contracción 'isn't'.",
      "example_en": "He isn't a doctor; he's an engineer.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L02-EX04' and ev.version_number = 1),
    $json${
      "exercise_type": "matching",
      "expected_pairs": {
        "L1": "R2",
        "L2": "R1",
        "L3": "R4",
        "L4": "R3"
      },
      "feedback_correct_es": "¡Excelente! Concordaste cada pronombre con su forma de be y su significado (persona vs país).",
      "feedback_incorrect_es": "Verifica cada pareja: I → 'm a student; She → 's an engineer; We → 're teachers (plural); It → 's a small country.",
      "explanation_es": "Recuerda: I + 'm, he/she/it + 's, we/you/they + 're; y 'It' se usa para lugares/países, no para personas.",
      "example_en": "I'm a student. She's an engineer. We're teachers. It's a small country.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L02-EX05' and ev.version_number = 1),
    $json${
      "exercise_type": "word_ordering",
      "expected_answer": "They aren't from Canada.",
      "expected_token_order": [
        "They",
        "aren't",
        "from",
        "Canada."
      ],
      "accepted_answers": [
        "They aren't from Canada."
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": false,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Muy bien! Orden exacto: sujeto ('They') + verbo negativo ('aren't') + 'from Canada.'.",
      "feedback_incorrect_es": "En una oración negativa el orden es Sujeto + aren't + complemento: 'They aren't from Canada.'.",
      "explanation_es": "Con 'They' (ellos/ellas) usamos 'are' en afirmativo y 'aren't' (are not) en negativo.",
      "example_en": "They aren't from Canada; they're from Peru.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L02-EX06' and ev.version_number = 1),
    $json${
      "exercise_type": "sentence_transformation",
      "expected_answer": "She isn't a designer.",
      "accepted_answers": [
        "She isn't a designer.",
        "She is not a designer.",
        "She's not a designer."
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": true
      },
      "feedback_correct_es": "¡Perfecto! Las tres formas ('She isn't…', 'She is not…', 'She's not…') son correctas y naturales.",
      "feedback_incorrect_es": "Para transformar 'She is a designer.' en negativa, agrega 'not' después de 'is': 'She isn't a designer.' o 'She is not a designer.'.",
      "common_error_feedback": {
        "she no is a designer": "En inglés nunca usamos 'no is'; pon 'not' después de 'is': 'She isn't a designer.'",
        "she doesn't is a designer": "Con el verbo 'be' NO se usa 'doesn't'; basta con 'isn't' / 'is not'."
      },
      "explanation_es": "El verbo 'be' se niega directamente con 'not' sin necesitar ningún otro auxiliar.",
      "example_en": "She isn't a designer; she's an architect.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L03-EX01' and ev.version_number = 1),
    $json${
      "exercise_type": "multiple_choice",
      "correct_option_id": "b",
      "expected_answer": "Yes, I am.",
      "accepted_answers": [
        "b"
      ],
      "feedback_correct_es": "¡Correcto! En respuestas cortas afirmativas NUNCA contraemos el verbo be: siempre 'Yes, I am.'.",
      "feedback_incorrect_es": "Recuerda la regla clave: en respuestas cortas afirmativas NO se usa contracción; la forma correcta es 'Yes, I am.'.",
      "feedback_by_distractor": {
        "a": "'*Yes, I'm.' es incorrecto: en respuestas cortas afirmativas nunca se contrae el verbo be.",
        "c": "Falta el pronombre sujeto 'I'.",
        "d": "'I' siempre va con 'am', nunca con 'are'."
      },
      "explanation_es": "Puedes decir 'Yes, I'm from Ecuador' (oración larga), pero si respondes corto debe ser 'Yes, I am.' sin contracción.",
      "example_en": "Are you from Ecuador? — Yes, I am.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L03-EX02' and ev.version_number = 1),
    $json${
      "exercise_type": "word_ordering",
      "expected_answer": "Where are you from?",
      "expected_token_order": [
        "Where",
        "are",
        "you",
        "from?"
      ],
      "accepted_answers": [
        "Where are you from?"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": false,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Exacto! 'Where are you from?' coloca 'are' antes de 'you' y 'from' al final.",
      "feedback_incorrect_es": "En inglés el orden de pregunta es: palabra Wh- ('Where') + verbo be ('are') + sujeto ('you') + 'from?'.",
      "explanation_es": "A diferencia del español ('¿De dónde eres?'), en inglés cotidiano 'from' va al final de la pregunta.",
      "example_en": "Where are you from? — I'm from Colombia.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L03-EX03' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "What",
      "accepted_answers": [
        "What"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": false,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Muy bien! Para preguntar el nombre usamos 'What' ('What is your name?' / 'What's your name?').",
      "feedback_incorrect_es": "Para preguntar el nombre usamos 'What' (¿Cuál es tu nombre?). 'Where' se usa solo para lugares.",
      "common_error_feedback": {
        "where": "'Where' pregunta por un lugar ('¿Dónde?'), no por un nombre.",
        "how": "Aunque en español decimos '¿Cómo te llamas?', en inglés siempre decimos 'What is your name?', nunca '*How is your name?'."
      },
      "explanation_es": "'What is your name?' literalmente pregunta '¿Cuál es tu nombre?'; es la fórmula estándar en inglés.",
      "example_en": "What is your name? — My name is Sofia.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L03-EX04' and ev.version_number = 1),
    $json${
      "exercise_type": "short_answer",
      "expected_answer": "No, she isn't.",
      "accepted_answers": [
        "No, she isn't.",
        "No, she is not.",
        "No, she's not."
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": true
      },
      "feedback_correct_es": "¡Correcto! Usaste 'she' para Maria y la forma negativa de be ('No, she isn't.').",
      "feedback_incorrect_es": "En respuestas cortas sustituimos 'Maria' por el pronombre 'she': 'No, she isn't.' (o 'No, she's not.' / 'No, she is not.').",
      "common_error_feedback": {
        "no, maria isn't": "En respuestas cortas siempre sustituimos el nombre por un pronombre: usa 'she' en vez de 'Maria'.",
        "no, he isn't": "Cuidado con el pronombre: para Maria usamos 'she', no 'he'."
      },
      "explanation_es": "Las respuestas cortas siempre llevan pronombre sujeto (nunca el nombre propio) + verbo be.",
      "example_en": "Is Maria a doctor? — No, she isn't. She's a designer.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L03-EX05' and ev.version_number = 1),
    $json${
      "exercise_type": "sentence_transformation",
      "expected_answer": "Are they engineers?",
      "accepted_answers": [
        "Are they engineers?"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": false,
        "strip_terminal_punctuation": true
      },
      "feedback_correct_es": "¡Excelente! Pasaste 'Are' al principio delante de 'they' para formar la pregunta.",
      "feedback_incorrect_es": "Para hacer una pregunta con be, invierte sujeto y verbo: 'They are engineers.' → 'Are they engineers?'.",
      "common_error_feedback": {
        "do they are engineers": "Con el verbo 'be' nunca añadimos 'do'; solo invertimos 'Are' y 'they'.",
        "are they an engineers": "En plural ('engineers') nunca se usa 'a/an'."
      },
      "explanation_es": "En preguntas de Sí/No con be, el verbo siempre va primero: 'Are they…?'",
      "example_en": "Are they engineers? — Yes, they are.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L03-EX06' and ev.version_number = 1),
    $json${
      "exercise_type": "multiple_choice",
      "correct_option_id": "c",
      "expected_answer": "Where is Kenji from?",
      "accepted_answers": [
        "c"
      ],
      "feedback_correct_es": "¡Correcto! 'Where' + 'is' (singular para Kenji) + sujeto ('Kenji') + 'from?'.",
      "feedback_incorrect_es": "Recuerda el orden de preguntas abiertas con be: Where + is/are + sujeto + from?",
      "feedback_by_distractor": {
        "a": "Falta invertir el verbo 'is' antes de 'Kenji'.",
        "b": "En inglés cotidiano 'from' va al final ('Where is Kenji from?'), no al principio.",
        "d": "'Kenji' es una persona (he), por eso necesita 'is', no 'are'."
      },
      "explanation_es": "Toda pregunta con Where y el verbo be sigue la estructura: Where + am/is/are + sujeto (+ from)?",
      "example_en": "Where is Kenji from? — He's from Japan.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L04-EX01' and ev.version_number = 1),
    $json${
      "exercise_type": "reading_comprehension",
      "correct_option_id": "b",
      "expected_answer": "He is an architect.",
      "accepted_answers": [
        "b"
      ],
      "evidence_span": "Post 1 — Mateo: \"I'm an architect, and I'm a new student here.\"",
      "feedback_correct_es": "¡Exacto! En el Post 1, Mateo dice directamente: \"I'm an architect\".",
      "feedback_incorrect_es": "Vuelve a revisar el Post 1 (Mateo): ahí indica exactamente su profesión después de 'I'm an…'.",
      "feedback_by_distractor": {
        "a": "Lucas (Post 3) es ingeniero, no Mateo.",
        "c": "Nadie en el foro es profesor; Mei dice específicamente \"I'm not a teacher\".",
        "d": "Leo (amigo de Mei, Post 2) es diseñador, no Mateo."
      },
      "explanation_es": "Localizar el nombre propio y las palabras tras 'I'm a/an' te permite confirmar ocupaciones rápidamente.",
      "example_en": "Mateo is an architect from Colombia.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L04-EX02' and ev.version_number = 1),
    $json${
      "exercise_type": "reading_comprehension",
      "correct_option_id": "c",
      "expected_answer": "Canada",
      "accepted_answers": [
        "c"
      ],
      "evidence_span": "Post 2 — Mei: \"My friend Leo is in this group, too. He's a designer from Canada.\"",
      "feedback_correct_es": "¡Correcto! En el Post 2, Mei menciona: \"He's a designer from Canada.\"",
      "feedback_incorrect_es": "Revisa el final del Post 2 (Mei): ahí habla de su amigo Leo y dice de qué país viene.",
      "feedback_by_distractor": {
        "a": "Colombia es el país de Mateo (Post 1).",
        "b": "Portugal es el país de Lucas (Post 3).",
        "d": "Japón no se menciona en el foro de lectura."
      },
      "explanation_es": "El pronombre 'He' en la última oración del Post 2 se refiere a 'Leo'.",
      "example_en": "Leo is from Canada.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L04-EX03' and ev.version_number = 1),
    $json${
      "exercise_type": "true_false",
      "correct_option_id": "false",
      "expected_answer": "False",
      "accepted_answers": [
        "false"
      ],
      "evidence_span": "Post 2 — Mei: \"I'm not a teacher; I'm a nurse.\"",
      "feedback_correct_es": "¡Bien detectado! Es Falso: Mei aclara explícitamente \"I'm not a teacher; I'm a nurse.\"",
      "feedback_incorrect_es": "Fíjate en la negación del Post 2: Mei dice \"I'm NOT a teacher; I'm a nurse.\"",
      "explanation_es": "En comprensión lectora es clave fijarse en las negaciones ('not / isn't / aren't') para no caer en trampas de palabra suelta.",
      "example_en": "Mei isn't a teacher; she's a nurse.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L04-EX04' and ev.version_number = 1),
    $json${
      "exercise_type": "true_false",
      "correct_option_id": "true",
      "expected_answer": "True",
      "accepted_answers": [
        "true"
      ],
      "evidence_span": "Post 3 — Lucas: \"I'm from Lisbon, Portugal. I'm an engineer.\"",
      "feedback_correct_es": "¡Correcto! Es Verdadero: Lucas confirma tanto su ciudad/país (Lisbon, Portugal) como su profesión (engineer).",
      "feedback_incorrect_es": "Vuelve al Post 3: Lucas escribe \"I'm from Lisbon, Portugal. I'm an engineer.\", así que la afirmación es Verdadera.",
      "explanation_es": "Todos los datos de la oración coinciden exactamente con la evidencia del Post 3.",
      "example_en": "Lucas is an engineer from Lisbon, Portugal.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L04-EX05' and ev.version_number = 1),
    $json${
      "exercise_type": "matching",
      "expected_pairs": {
        "L1": "R3",
        "L2": "R4",
        "L3": "R1",
        "L4": "R2"
      },
      "evidence_span": "Post 1: Mateo = architect; Post 2: Mei = nurse, Leo = designer; Post 3: Lucas = engineer.",
      "feedback_correct_es": "¡Perfecto! Relacionaste correctamente las 4 personas del foro con sus ocupaciones.",
      "feedback_incorrect_es": "Revisa el texto: Mateo = architect, Mei = nurse, Leo = designer, Lucas = engineer.",
      "explanation_es": "Cruzar nombres propios con sustantivos tras 'a/an' permite sintetizar varios perfiles cortos sin confusión.",
      "example_en": "Mateo is an architect, Mei is a nurse, Leo is a designer, and Lucas is an engineer.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L04-EX06' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "doctor",
      "accepted_answers": [
        "doctor"
      ],
      "evidence_span": "Guion de bienvenida: \"Bruno: I'm a doctor, and I'm a student in Level A1.\"",
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": false,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Exacto! En el guion de bienvenida Bruno dice \"I'm a doctor, and I'm a student in Level A1.\"",
      "feedback_incorrect_es": "Revisa lo que dice Bruno en el guion de bienvenida: su profesión es 'doctor'.",
      "common_error_feedback": {
        "a doctor": "El artículo 'a' ya está escrito en la frase ('He is a ___'); escribe solo 'doctor'.",
        "teacher": "Rachel (la anfitriona) es la profesora ('teacher'); Bruno es 'doctor'."
      },
      "explanation_es": "Presta atención al artículo que ya viene antes del espacio para no repetirlo.",
      "example_en": "Bruno is a doctor from Brazil.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L05-EX01' and ev.version_number = 1),
    $json${
      "exercise_type": "multiple_choice",
      "correct_option_id": "b",
      "expected_answer": "Kenji, this is Ana. She's my colleague.",
      "accepted_answers": [
        "b"
      ],
      "feedback_correct_es": "¡Muy bien! 'This is + nombre' es la forma natural y cortés de presentar a una tercera persona.",
      "feedback_incorrect_es": "Para presentar a una persona a otra, usamos 'This is [nombre]' seguido de 'She's / He's…'.",
      "feedback_by_distractor": {
        "a": "No usamos 'It is' para señalar y presentar a una persona que está a nuestro lado; usamos 'This is'.",
        "c": "Orden y verbo incorrectos ('are' no concuerda con Ana y falta sujeto/estructura de presentación).",
        "d": "Falta el verbo be y 'from' no sirve para presentar a alguien."
      },
      "explanation_es": "En presentaciones cara a cara o en videollamada, la fórmula natural es 'This is [nombre]. He's/She's…'",
      "example_en": "Kenji, this is David. He's my colleague.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L05-EX02' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "an",
      "accepted_answers": [
        "an"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": false,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Correcto! 'engineer' empieza con sonido vocálico (/e/), así que lleva 'an'.",
      "feedback_incorrect_es": "Como 'engineer' comienza con sonido de vocal, el artículo correcto es 'an' ('an engineer').",
      "common_error_feedback": {
        "a": "'a' va antes de sonido de consonante; antes de sonido de vocal ('engineer') siempre usamos 'an'."
      },
      "explanation_es": "Regla de a / an: 'a' + sonido consonante (a nurse, a doctor); 'an' + sonido vocal (an engineer, an architect).",
      "example_en": "He's an engineer from Japan.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L05-EX03' and ev.version_number = 1),
    $json${
      "exercise_type": "word_ordering",
      "expected_answer": "Is she a nurse?",
      "expected_token_order": [
        "Is",
        "she",
        "a",
        "nurse?"
      ],
      "accepted_answers": [
        "Is she a nurse?"
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": false,
        "normalize_typographic_apostrophe": false,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Excelente! Pregunta de Sí/No con orden invertido y artículo obligatorio: 'Is she a nurse?'.",
      "feedback_incorrect_es": "Recuerda: en pregunta de Sí/No el verbo be va primero ('Is') + sujeto ('she') + artículo ('a') + profesión ('nurse?').",
      "explanation_es": "Las preguntas con be invierten sujeto y verbo y mantienen 'a/an' antes de profesiones en singular.",
      "example_en": "Is she a nurse? — Yes, she is.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L05-EX04' and ev.version_number = 1),
    $json${
      "exercise_type": "sentence_transformation",
      "expected_answer": "I'm from Argentina.",
      "accepted_answers": [
        "I'm from Argentina.",
        "I am from Argentina."
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": true
      },
      "feedback_correct_es": "¡Muy bien! Corregiste la omisión del sujeto añadiendo 'I' ('I'm from Argentina.' / 'I am from Argentina.').",
      "feedback_incorrect_es": "El error en '*Am from Argentina.' es que falta el pronombre sujeto 'I'. Escribe 'I'm from Argentina.' o 'I am from Argentina.'.",
      "explanation_es": "A diferencia del español ('Soy de Argentina'), en inglés el pronombre sujeto 'I' nunca puede omitirse.",
      "example_en": "I'm from Argentina, and my colleague is from Chile.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L05-EX05' and ev.version_number = 1),
    $json${
      "exercise_type": "matching",
      "expected_pairs": {
        "L1": "R4",
        "L2": "R3",
        "L3": "R2",
        "L4": "R1"
      },
      "feedback_correct_es": "¡Perfecto! Emparejaste las cuatro interacciones clave de toda la Unidad 1.",
      "feedback_incorrect_es": "Revisa cada par: What's your name? → My name is Sara; Where are you from? → I'm from Mexico; Nice to meet you → Nice to meet you, too; Are you a doctor? → No, I'm not. I'm a nurse.",
      "explanation_es": "Reconocer rápido el tipo de pregunta (What / Where / Are you / cortesía) te ayuda a responder sin bloquearte.",
      "example_en": "Where are you from? — I'm from Mexico.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L05-EX06' and ev.version_number = 1),
    $json${
      "exercise_type": "short_answer",
      "expected_answer": "Yes, he is.",
      "accepted_answers": [
        "Yes, he is."
      ],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": true
      },
      "feedback_correct_es": "¡Excelente! Usaste el pronombre 'he' y no contrajiste el verbo ('Yes, he is.').",
      "feedback_incorrect_es": "Para responder que sí sobre Lucas usa el pronombre 'he' y la forma completa sin contracción: 'Yes, he is.'.",
      "common_error_feedback": {
        "yes, he's": "En respuestas cortas afirmativas NUNCA se contrae el verbo be: escribe 'Yes, he is.'.",
        "yes, lucas is": "En respuestas cortas sustituimos el nombre por el pronombre sujeto: 'Yes, he is.'."
      },
      "explanation_es": "Regla universal de respuestas cortas afirmativas con be: Yes, + pronombre + am/is/are (sin contracción).",
      "example_en": "Is Lucas from Portugal? — Yes, he is.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 6. Prerrequisitos encadenados de A1-U01 (L01 -> L02 -> L03 -> L04 -> L05)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('A1-U01-L02', 'A1-U01-L01'),
  ('A1-U01-L03', 'A1-U01-L02'),
  ('A1-U01-L04', 'A1-U01-L03'),
  ('A1-U01-L05', 'A1-U01-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 7. Banco de Smart Review de A1-U01-L02..L05 (7 nuevos ítems publicados)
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
    'REV-A1-U01-L02-01',
    'A1-U01',
    'A1-U01-L02',
    'grammar_concept',
    'GRM-A1-04',
    'A1-U01-L02-EX01',
    'Artículo indefinido a / an con profesiones',
    'Uso obligatorio de a/an antes de profesiones en singular.',
    'published'
  ),
  (
    'REV-A1-U01-L02-02',
    'A1-U01',
    'A1-U01-L02',
    'grammar_concept',
    'GRM-A1-01',
    'A1-U01-L02-EX02',
    'Pronombre sujeto It para ciudades y cosas',
    'Uso obligatorio de ''It'' para ciudades/países/cosas.',
    'published'
  ),
  (
    'REV-A1-U01-L03-01',
    'A1-U01',
    'A1-U01-L03',
    'grammar_concept',
    'GRM-A1-02',
    'A1-U01-L03-EX01',
    'Respuestas cortas afirmativas con be (Yes, I am)',
    'Evitar la contracción en respuestas cortas afirmativas (Yes, I am).',
    'published'
  ),
  (
    'REV-A1-U01-L03-02',
    'A1-U01',
    'A1-U01-L03',
    'grammar_concept',
    'GRM-A1-03',
    'A1-U01-L03-EX02',
    'Orden de la pregunta Where are you from?',
    'Orden exacto de ''Where are you from?'' con ''from'' al final.',
    'published'
  ),
  (
    'REV-A1-U01-L04-01',
    'A1-U01',
    'A1-U01-L04',
    'vocabulary_item',
    'VOC-A1-01-14',
    'A1-U01-L04-EX01',
    'Comprensión lectora: an architect',
    'Reforzar ''an architect'' en comprensión lectora.',
    'published'
  ),
  (
    'REV-A1-U01-L05-01',
    'A1-U01',
    'A1-U01-L05',
    'functional_phrase',
    'VOC-A1-01-15',
    'A1-U01-L05-EX01',
    'Presentar a otra persona con This is…',
    'Uso de ''This is…'' para presentar a una tercera persona.',
    'published'
  ),
  (
    'REV-A1-U01-L05-02',
    'A1-U01',
    'A1-U01-L05',
    'grammar_concept',
    'GRM-A1-02',
    'A1-U01-L05-EX06',
    'Consolidación: respuestas cortas afirmativas sin contracción',
    'Consolidación de respuestas cortas afirmativas sin contracción.',
    'published'
  )
on conflict (id) do nothing;
