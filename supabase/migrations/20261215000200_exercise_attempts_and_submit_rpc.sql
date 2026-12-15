-- T-05: Motor de normalización conservadora y validación de respuestas en servidor (3 tipos)
-- Depende de T-02 (private.is_admin()) y T-04 (catálogo curricular, versiones y exercise_answer_keys).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.

-- 1. Tabla append-only de intentos de ejercicios
create table public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete restrict,
  lesson_version_id uuid not null references public.lesson_versions(id) on delete restrict,
  exercise_id text not null references public.exercises(id) on delete restrict,
  exercise_version_id uuid not null references public.exercise_versions(id) on delete restrict,
  content_version integer not null check (content_version > 0),
  raw_response jsonb not null,
  normalized_response text not null,
  is_correct boolean not null,
  outcome text not null check (outcome in ('correct', 'incorrect')),
  score smallint not null check (score >= 0),
  max_score smallint not null check (max_score > 0 and score <= max_score),
  feedback_es text not null,
  submitted_at timestamptz not null default now(),
  constraint exercise_attempts_is_correct_outcome_check check (
    (is_correct and outcome = 'correct')
    or (not is_correct and outcome = 'incorrect')
  )
);

-- Índices en todas las FKs y patrones de consulta
create index idx_exercise_attempts_user_submitted
  on public.exercise_attempts (user_id, submitted_at desc);

create index idx_exercise_attempts_user_lesson_version
  on public.exercise_attempts (user_id, lesson_version_id);

create index idx_exercise_attempts_lesson_id
  on public.exercise_attempts (lesson_id);

create index idx_exercise_attempts_lesson_version_id
  on public.exercise_attempts (lesson_version_id);

create index idx_exercise_attempts_exercise_id
  on public.exercise_attempts (exercise_id);

create index idx_exercise_attempts_exercise_version_id
  on public.exercise_attempts (exercise_version_id);

-- Principio de mínimo privilegio y RLS en public.exercise_attempts
-- Escritura permitida únicamente vía RPC public.submit_exercise_attempt.
revoke all on public.exercise_attempts from public, anon, authenticated;
grant select on public.exercise_attempts to authenticated;

alter table public.exercise_attempts enable row level security;

create policy exercise_attempts_select_own_or_admin
  on public.exercise_attempts
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );

-- 2. Función interna de normalización conservadora (sin fuzzy matching)
-- Nota sobre clase de espacios: usamos \u000B en E'...' (tabulación vertical, equivalente a \v en regex)
-- porque PostgreSQL interpreta \v en literales E'...' como la letra 'v'.
-- La clase [ \t\n\r\f\u000B\u00A0] garantiza paridad exacta con TypeScript incluyendo NBSP (U+00A0).
create or replace function private.normalize_exercise_text(
  p_input text,
  p_rules jsonb
)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_text text;
  v_trim boolean := coalesce(p_rules -> 'trim_whitespace' = 'true'::jsonb, false);
begin
  if p_input is null then
    return null;
  end if;

  v_text := p_input;

  -- 1. Unicode NFC
  if coalesce(p_rules -> 'unicode_nfc' = 'true'::jsonb, false) then
    v_text := normalize(v_text, NFC);
  end if;

  -- 2. Recorte de espacios al inicio y al final
  if v_trim then
    v_text := regexp_replace(
      v_text,
      E'^[ \t\n\r\f\u000B\u00A0]+|[ \t\n\r\f\u000B\u00A0]+$',
      '',
      'g'
    );
  end if;

  -- 3. Colapso de espacios internos repetidos
  if coalesce(p_rules -> 'collapse_internal_whitespace' = 'true'::jsonb, false) then
    v_text := regexp_replace(
      v_text,
      E'[ \t\n\r\f\u000B\u00A0]+',
      ' ',
      'g'
    );
  end if;

  -- 4. Normalización de apóstrofos tipográficos (’ U+2019, ‘ U+2018, ` U+0060 -> ' U+0027)
  if coalesce(p_rules -> 'normalize_typographic_apostrophe' = 'true'::jsonb, false) then
    v_text := translate(
      v_text,
      E'\u2019\u2018\u0060',
      E'\u0027\u0027\u0027'
    );
  end if;

  -- 5. Eliminación de puntuación terminal (. ! ?) y re-recorte si trim_whitespace = true
  if coalesce(p_rules -> 'strip_terminal_punctuation' = 'true'::jsonb, false) then
    v_text := regexp_replace(v_text, '[.!?]+$', '');
    if v_trim then
      v_text := regexp_replace(
        v_text,
        E'^[ \t\n\r\f\u000B\u00A0]+|[ \t\n\r\f\u000B\u00A0]+$',
        '',
        'g'
      );
    end if;
  end if;

  -- 6. Conversión a minúsculas solo cuando no se evalúan mayúsculas
  if coalesce(p_rules -> 'case_insensitive' = 'true'::jsonb, false) then
    v_text := lower(v_text);
  end if;

  return v_text;
end;
$$;

revoke all on function private.normalize_exercise_text(text, jsonb) from public, anon, authenticated;

-- 3. RPC de servidor para evaluar y registrar un intento de ejercicio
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

  if v_exercise_type = 'multiple_choice' then
    if not (p_response ? 'selected_option_id')
      or (p_response - 'selected_option_id') <> '{}'::jsonb
      or jsonb_typeof(p_response -> 'selected_option_id') <> 'string' then
      raise exception 'Invalid multiple_choice response format'
        using errcode = '22023';
    end if;

    v_selected_option_id := p_response ->> 'selected_option_id';

    if char_length(v_selected_option_id) = 0
      or not exists (
        select 1
        from jsonb_array_elements(coalesce(v_prompt_payload -> 'options', '[]'::jsonb)) as opt
        where jsonb_typeof(opt) = 'object'
          and jsonb_typeof(opt -> 'id') = 'string'
          and opt ->> 'id' = v_selected_option_id
      ) then
      raise exception 'Invalid multiple_choice option'
        using errcode = '22023';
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

  elsif v_exercise_type = 'fill_in_the_blank' then
    if not (p_response ? 'text')
      or (p_response - 'text') <> '{}'::jsonb
      or jsonb_typeof(p_response -> 'text') <> 'string' then
      raise exception 'Invalid fill_in_the_blank response format'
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
      raise exception 'Invalid fill_in_the_blank text'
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

  -- 5. Devolver respuesta pública sin filtrar claves ni datos de otros ejercicios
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
      when v_is_correct then v_answer_spec ->> 'expected_answer'
      else null
    end
  );
end;
$$;

revoke all on function public.submit_exercise_attempt(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_exercise_attempt(uuid, jsonb) to authenticated;
