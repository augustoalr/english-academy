-- T-27: Prerrequisitos entre niveles (public.level_prerequisites), bloqueo estricto
-- de nivel en servidor y examen de salto de nivel (public.submit_level_placement_assessment).
-- Depende de T-02 (private.is_admin()), T-04 (catálogo), T-15 (private.is_lesson_unlocked),
-- T-17 (unit_assessments, assessment_attempts, private.is_unit_assessment_unlocked y
-- public.submit_unit_assessment) y T-18 (semillas A2 y B1).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public,
-- anon y authenticated (sin referenciar service_role).
-- Idempotencia: 100 % idempotente (CREATE TABLE/INDEX IF NOT EXISTS, política registrada vía
-- pg_policies sin DROP POLICY IF EXISTS, INSERT ... ON CONFLICT DO NOTHING, CREATE OR REPLACE).
--
-- Plan de vuelta atrás (rollback seguro sin afectar intentos ni progreso históricos):
--   1. Revocar y eliminar el RPC de examen de salto de nivel:
--      revoke all on function public.submit_level_placement_assessment(uuid, jsonb)
--        from public, anon, authenticated;
--      drop function if exists public.submit_level_placement_assessment(uuid, jsonb);
--   2. Restaurar las definiciones previas (T-15 y T-17) de:
--      - private.is_lesson_unlocked(uuid, text) (sin chequeo de nivel)
--      - private.is_unit_assessment_unlocked(uuid, text) (sin chequeo de nivel)
--      - public.submit_unit_assessment(uuid, jsonb) (autocontenida, conservando
--        REVOKE ALL FROM public, anon, authenticated y GRANT EXECUTE TO authenticated)
--   3. Eliminar los helpers privados nuevos y la tabla de prerrequisitos de nivel:
--      drop function if exists private.grade_and_record_unit_assessment(
--        uuid, uuid, text, text, integer, smallint, jsonb
--      );
--      drop function if exists private.is_level_unlocked(uuid, text);
--      drop table if exists public.level_prerequisites;
--   4. Los registros en public.assessment_attempts y public.lesson_progress permanecen
--      íntegros y no requieren borrado ni mutación.

-- 1. Tabla de prerrequisitos entre niveles (public.level_prerequisites)
create table if not exists public.level_prerequisites (
  level_id text not null references public.levels(id) on delete restrict,
  prerequisite_level_id text not null references public.levels(id) on delete restrict,
  required_assessment_id text not null references public.unit_assessments(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (level_id, prerequisite_level_id),
  constraint level_prerequisites_no_self_check check (level_id <> prerequisite_level_id)
);

create index if not exists idx_level_prerequisites_prerequisite_level_id
  on public.level_prerequisites (prerequisite_level_id);

create index if not exists idx_level_prerequisites_required_assessment_id
  on public.level_prerequisites (required_assessment_id);

revoke all on public.level_prerequisites from public, anon, authenticated;
grant select on public.level_prerequisites to authenticated;

alter table public.level_prerequisites enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'level_prerequisites'
      and policyname = 'level_prerequisites_select_published_or_admin'
  ) then
    create policy level_prerequisites_select_published_or_admin
      on public.level_prerequisites
      for select
      to authenticated
      using (
        (
          exists (
            select 1
            from public.levels as target_lvl
            join public.programs as target_prog
              on target_prog.id = target_lvl.program_id
             and target_prog.status = 'published'
            where target_lvl.id = level_prerequisites.level_id
              and target_lvl.status = 'published'
          )
          and exists (
            select 1
            from public.levels as prereq_lvl
            join public.programs as prereq_prog
              on prereq_prog.id = prereq_lvl.program_id
             and prereq_prog.status = 'published'
            where prereq_lvl.id = level_prerequisites.prerequisite_level_id
              and prereq_lvl.status = 'published'
          )
          and exists (
            select 1
            from public.unit_assessments as ua
            join public.units as u
              on u.id = ua.unit_id
             and u.status = 'published'
            join public.levels as ua_lvl
              on ua_lvl.id = u.level_id
             and ua_lvl.status = 'published'
            join public.programs as ua_prog
              on ua_prog.id = ua_lvl.program_id
             and ua_prog.status = 'published'
            where ua.id = level_prerequisites.required_assessment_id
              and ua.status = 'published'
          )
        )
        or (select private.is_admin())
      );
  end if;
end;
$$;

-- Semilla idempotente de progresión de niveles: A2 <- A1-U01-ASSESS, B1 <- A2-U01-ASSESS
insert into public.level_prerequisites (
  level_id,
  prerequisite_level_id,
  required_assessment_id
)
values
  ('A2', 'A1', 'A1-U01-ASSESS'),
  ('B1', 'A2', 'A2-U01-ASSESS')
on conflict (level_id, prerequisite_level_id) do nothing;

-- 2. Función privada de desbloqueo de nivel (con invariante histórico)
create or replace function private.is_level_unlocked(
  p_user_id uuid,
  p_level_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_user_id is null or p_level_id is null then false
    when exists (
      select 1
      from public.lesson_progress as lp
      join public.lessons as l
        on l.id = lp.lesson_id
      join public.units as u
        on u.id = l.unit_id
      where lp.user_id = p_user_id
        and lp.status = 'completed'
        and u.level_id = p_level_id
    ) then true
    when exists (
      select 1
      from public.assessment_attempts as aa
      join public.units as u
        on u.id = aa.unit_id
      where aa.user_id = p_user_id
        and aa.passed = true
        and u.level_id = p_level_id
    ) then true
    else not exists (
      select 1
      from public.level_prerequisites as req
      where req.level_id = p_level_id
        and not exists (
          select 1
          from public.assessment_attempts as aa
          where aa.user_id = p_user_id
            and aa.assessment_id = req.required_assessment_id
            and aa.passed = true
        )
    )
  end;
$$;

revoke all on function private.is_level_unlocked(uuid, text)
  from public, anon, authenticated;

-- 3. Actualizar private.is_lesson_unlocked con candado de nivel + invariante de repaso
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
        join public.units as u
          on u.id = l.unit_id
        where l.id = p_lesson_id
          and private.is_level_unlocked(p_user_id, u.level_id)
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

-- 4. Actualizar private.is_unit_assessment_unlocked exigiendo también nivel desbloqueado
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
        from public.units as u
        where u.id = p_unit_id
          and private.is_level_unlocked(p_user_id, u.level_id)
      )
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

-- 5. Helper privado compartido de calificación atómica y registro de evaluación de unidad
create or replace function private.grade_and_record_unit_assessment(
  p_user_id uuid,
  p_assessment_version_id uuid,
  p_assessment_id text,
  p_unit_id text,
  p_content_version integer,
  p_pass_threshold_percent smallint,
  p_responses jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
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
  -- 1. Verificar integridad de ítems y claves de la versión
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
  where ai.assessment_version_id = p_assessment_version_id;

  if v_items_count < 1 or v_keys_count <> v_items_count then
    raise exception 'Assessment version has incomplete items or answer keys'
      using errcode = 'P0001';
  end if;

  -- 2. Validar estructura global de p_responses (sin ítems faltantes ni claves extra)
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

  -- 3. Evaluar cada ítem en orden (sort_order asc) con validación estricta sin coerción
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
    where ai.assessment_version_id = p_assessment_version_id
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

  -- 4. Calcular puntaje porcentual y aprobación
  v_score_percent := round((v_earned_points::numeric * 100) / v_max_points)::smallint;
  v_passed := (v_score_percent >= p_pass_threshold_percent);

  -- 5. Serializar attempt_number por (user_id, assessment_id) sin bloquear el catálogo
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text || ':' || p_assessment_id, 0)
  );

  select coalesce(max(aa.attempt_number), 0) + 1
  into v_attempt_number
  from public.assessment_attempts as aa
  where aa.user_id = p_user_id
    and aa.assessment_id = p_assessment_id;

  -- 6. Insertar intento append-only y devolver respuesta pública (13 campos top-level)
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
    p_user_id,
    p_unit_id,
    p_assessment_id,
    p_assessment_version_id,
    p_content_version,
    v_attempt_number,
    v_earned_points::smallint,
    v_max_points::smallint,
    v_score_percent,
    p_pass_threshold_percent,
    v_passed,
    p_responses,
    v_item_results
  )
  returning id, submitted_at into v_attempt_id, v_submitted_at;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'assessment_id', p_assessment_id,
    'assessment_version_id', p_assessment_version_id,
    'unit_id', p_unit_id,
    'content_version', p_content_version,
    'attempt_number', v_attempt_number,
    'earned_points', v_earned_points,
    'max_points', v_max_points,
    'score_percent', v_score_percent,
    'pass_threshold_percent', p_pass_threshold_percent,
    'passed', v_passed,
    'submitted_at', v_submitted_at,
    'item_results', v_item_results
  );
end;
$$;

revoke all on function private.grade_and_record_unit_assessment(
  uuid, uuid, text, text, integer, smallint, jsonb
) from public, anon, authenticated;

-- 6. RPC estándar de evaluación de unidad (delega en helper compartido)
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

  -- 4. Calificar y registrar el intento mediante el helper privado compartido
  return private.grade_and_record_unit_assessment(
    v_user_id,
    v_assessment_version_id,
    v_assessment_id,
    v_unit_id,
    v_content_version,
    v_pass_threshold_percent,
    p_responses
  );
end;
$$;

revoke all on function public.submit_unit_assessment(uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.submit_unit_assessment(uuid, jsonb)
  to authenticated;

-- 7. RPC de examen de salto de nivel (placement) validado en servidor
create or replace function public.submit_level_placement_assessment(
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
  v_level_id text;
  v_content_version integer;
  v_pass_threshold_percent smallint;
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
    u.level_id,
    av.version_number,
    av.pass_threshold_percent
  into
    v_assessment_version_id,
    v_assessment_id,
    v_unit_id,
    v_level_id,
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

  -- 3. Comprobar que esta evaluación habilita un salto de nivel publicado
  if not exists (
    select 1
    from public.level_prerequisites as lp
    join public.levels as target_lvl
      on target_lvl.id = lp.level_id
     and target_lvl.status = 'published'
    join public.programs as target_prog
      on target_prog.id = target_lvl.program_id
     and target_prog.status = 'published'
    where lp.required_assessment_id = v_assessment_id
      and lp.prerequisite_level_id = v_level_id
  ) then
    raise exception 'Placement assessment is not available for this assessment'
      using errcode = 'P0001',
            hint = 'PLACEMENT_NOT_AVAILABLE';
  end if;

  -- 4. Exigir que el nivel origen de la evaluación de salto ya esté desbloqueado
  if not private.is_level_unlocked(v_user_id, v_level_id) then
    raise exception 'Prerequisite level is locked'
      using errcode = 'P0001',
            hint = 'LEVEL_LOCKED';
  end if;

  -- 5. Calificar y registrar el intento mediante el helper privado compartido
  return private.grade_and_record_unit_assessment(
    v_user_id,
    v_assessment_version_id,
    v_assessment_id,
    v_unit_id,
    v_content_version,
    v_pass_threshold_percent,
    p_responses
  );
end;
$$;

revoke all on function public.submit_level_placement_assessment(uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.submit_level_placement_assessment(uuid, jsonb)
  to authenticated;
