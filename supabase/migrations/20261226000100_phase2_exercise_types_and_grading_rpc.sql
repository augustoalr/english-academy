-- T-14: Motor de servidor para los 5 nuevos tipos de ejercicio de A1-U01 (Fase 2)
-- Depende de T-04 (catálogo curricular, versiones e inmutabilidad), T-05 (exercise_attempts,
-- private.normalize_exercise_text y public.submit_exercise_attempt) y T-10 (audit_logs).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.
-- Nota: esta migración NO siembra L02–L05 (eso corresponde a T-15) ni altera filas publicadas existentes.
--
-- Plan de vuelta atrás (rollback seguro):
--   ADVERTENCIA: restaurar el CHECK original de 3 tipos en public.exercise_versions exige que NO existan
--   filas en public.exercise_versions con exercise_type en ('matching', 'sentence_transformation',
--   'short_answer', 'reading_comprehension', 'true_false') — válido en T-14 antes de sembrar L02–L05 (T-15).
--   1. Restaurar la definición T-05 de public.submit_exercise_attempt(uuid, jsonb) y sus permisos:
--      revoke all on function public.submit_exercise_attempt(uuid, jsonb) from public, anon, authenticated;
--      grant execute on function public.submit_exercise_attempt(uuid, jsonb) to authenticated;
--   2. Restaurar las 3 restricciones recursivas anti-fuga a sus 10 claves originales (sin evidence_span):
--      alter table public.audit_logs drop constraint if exists audit_logs_metadata_no_answer_keys;
--      alter table public.audit_logs add constraint audit_logs_metadata_no_answer_keys check (... 10 claves ...);
--      alter table public.exercise_versions drop constraint if exists exercise_versions_prompt_payload_no_answer_keys;
--      alter table public.exercise_versions add constraint exercise_versions_prompt_payload_no_answer_keys check (... 10 claves ...);
--      alter table public.lesson_versions drop constraint if exists lesson_versions_content_json_no_answer_keys;
--      alter table public.lesson_versions add constraint lesson_versions_content_json_no_answer_keys check (... 10 claves ...);
--   3. Restaurar exercise_versions_exercise_type_check a los 3 tipos originales (solo si count(*) = 0 para los 5 tipos nuevos):
--      alter table public.exercise_versions drop constraint if exists exercise_versions_exercise_type_check;
--      alter table public.exercise_versions add constraint exercise_versions_exercise_type_check
--        check (exercise_type in ('multiple_choice', 'fill_in_the_blank', 'word_ordering'));

-- 1. Ampliar public.exercise_versions.exercise_type a los 8 tipos evaluables en servidor
alter table public.exercise_versions
  drop constraint if exists exercise_versions_exercise_type_check;

alter table public.exercise_versions
  add constraint exercise_versions_exercise_type_check check (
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
  );

-- 2. Añadir evidence_span (clave privada #11) a las 3 restricciones CHECK recursivas anti-fuga
alter table public.lesson_versions
  drop constraint if exists lesson_versions_content_json_no_answer_keys;

alter table public.lesson_versions
  add constraint lesson_versions_content_json_no_answer_keys check (
    not jsonb_path_exists(
      content_json,
      '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
    )
  );

alter table public.exercise_versions
  drop constraint if exists exercise_versions_prompt_payload_no_answer_keys;

alter table public.exercise_versions
  add constraint exercise_versions_prompt_payload_no_answer_keys check (
    not jsonb_path_exists(
      prompt_payload,
      '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
    )
  );

alter table public.audit_logs
  drop constraint if exists audit_logs_metadata_no_answer_keys;

alter table public.audit_logs
  add constraint audit_logs_metadata_no_answer_keys check (
    not jsonb_path_exists(
      metadata,
      '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es) || exists(@.evidence_span))'
    )
  );

-- 3. Actualizar RPC de servidor para evaluar los 8 tipos de ejercicio sin exponer answer_keys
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
