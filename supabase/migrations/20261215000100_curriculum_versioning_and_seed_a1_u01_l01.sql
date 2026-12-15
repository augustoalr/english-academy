-- T-04: Esquema de currículo, versiones inmutables, aislamiento de claves y semilla de A1-U01 / A1-U01-L01
-- Depende de T-02 (private.is_admin() y private.set_updated_at()).
-- Mínimo privilegio: revocar/conceder privilegios explícitamente usando únicamente public, anon y authenticated.

-- 1. Tablas del catálogo curricular

create table public.programs (
  id text primary key,
  title_en text not null,
  title_es text not null,
  description_es text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.levels (
  id text primary key,
  program_id text not null references public.programs(id) on delete restrict,
  sort_order smallint not null check (sort_order > 0),
  title_en text not null,
  title_es text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (program_id, sort_order)
);

create table public.units (
  id text primary key,
  level_id text not null references public.levels(id) on delete restrict,
  sort_order smallint not null check (sort_order > 0),
  title_en text not null,
  title_es text not null,
  summary_es text not null,
  learning_outcomes jsonb not null default '[]'::jsonb check (jsonb_typeof(learning_outcomes) = 'array'),
  vocabulary_bank jsonb not null default '[]'::jsonb check (jsonb_typeof(vocabulary_bank) = 'array'),
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, sort_order)
);

create table public.lessons (
  id text primary key,
  unit_id text not null references public.units(id) on delete restrict,
  sort_order smallint not null check (sort_order > 0),
  current_published_version_id uuid null,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (unit_id, sort_order)
);

create table public.lesson_versions (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references public.lessons(id) on delete restrict,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  title_en text not null,
  title_es text not null,
  summary_es text not null,
  estimated_minutes smallint not null check (estimated_minutes > 0),
  content_json jsonb not null,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  retired_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lesson_id, version_number),
  unique (lesson_id, id),
  constraint lesson_versions_content_json_no_answer_keys check (
    not jsonb_path_exists(
      content_json,
      '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es))'
    )
  )
);

-- FK compuesta (MATCH SIMPLE por defecto permite NULL en borradores y garantiza que el puntero pertenece a la misma lección)
alter table public.lessons
  add constraint lessons_current_published_version_fkey
  foreign key (id, current_published_version_id)
  references public.lesson_versions (lesson_id, id)
  on delete restrict;

create unique index idx_lesson_versions_one_published
  on public.lesson_versions (lesson_id)
  where status = 'published';

create table public.exercises (
  id text primary key,
  lesson_id text not null references public.lessons(id) on delete restrict,
  sort_order smallint not null check (sort_order > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lesson_id, sort_order)
);

create table public.exercise_versions (
  id uuid primary key default gen_random_uuid(),
  exercise_id text not null references public.exercises(id) on delete restrict,
  lesson_version_id uuid not null references public.lesson_versions(id) on delete restrict,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  exercise_type text not null check (exercise_type in ('multiple_choice', 'fill_in_the_blank', 'word_ordering')),
  prompt_payload jsonb not null,
  points smallint not null default 1 check (points > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exercise_id, version_number),
  unique (lesson_version_id, exercise_id),
  constraint exercise_versions_prompt_payload_no_answer_keys check (
    not jsonb_path_exists(
      prompt_payload,
      '$.** ? (exists(@.correct_option_id) || exists(@.expected_answer) || exists(@.accepted_answers) || exists(@.expected_pairs) || exists(@.expected_token_order) || exists(@.server_only_answer_keys) || exists(@.answer_spec) || exists(@.feedback_by_distractor) || exists(@.common_error_feedback) || exists(@.feedback_correct_es))'
    )
  )
);

create unique index idx_exercise_versions_one_published
  on public.exercise_versions (exercise_id)
  where status = 'published';

create table public.exercise_answer_keys (
  exercise_version_id uuid primary key references public.exercise_versions(id) on delete restrict,
  answer_spec jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Índices en todas las claves foráneas
create index idx_levels_program_id
  on public.levels (program_id);

create index idx_units_level_id
  on public.units (level_id);

create index idx_lessons_unit_id
  on public.lessons (unit_id);

create index idx_lessons_current_published_version_id
  on public.lessons (id, current_published_version_id)
  where current_published_version_id is not null;

create index idx_lesson_versions_lesson_id
  on public.lesson_versions (lesson_id);

create index idx_lesson_versions_published_by
  on public.lesson_versions (published_by)
  where published_by is not null;

create index idx_exercises_lesson_id
  on public.exercises (lesson_id);

create index idx_exercise_versions_exercise_id
  on public.exercise_versions (exercise_id);

create index idx_exercise_versions_lesson_version_id
  on public.exercise_versions (lesson_version_id);

-- 3. Funciones trigger de inmutabilidad en esquema privado
create or replace function private.enforce_lesson_version_immutability()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.status in ('published', 'retired') then
      raise exception 'Cannot delete % lesson_version %', old.status, old.id
        using errcode = 'P0001';
    end if;
    return old;
  end if;

  if old.status = 'retired' then
    raise exception 'Cannot modify retired lesson_version %', old.id
      using errcode = 'P0001';
  end if;

  if old.status = 'published' then
    if new.status <> 'retired'
      or new.id is distinct from old.id
      or new.lesson_id is distinct from old.lesson_id
      or new.version_number is distinct from old.version_number
      or new.title_en is distinct from old.title_en
      or new.title_es is distinct from old.title_es
      or new.summary_es is distinct from old.summary_es
      or new.estimated_minutes is distinct from old.estimated_minutes
      or new.content_json is distinct from old.content_json
      or new.published_at is distinct from old.published_at
      or new.published_by is distinct from old.published_by
      or new.created_at is distinct from old.created_at then
      raise exception 'Published lesson_version % is immutable; only transition to retired without altering id or content is allowed', old.id
        using errcode = 'P0001';
    end if;

    if new.retired_at is null then
      new.retired_at := now();
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_lesson_version_immutability() from public, anon, authenticated;

create or replace function private.enforce_exercise_version_immutability()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.status in ('published', 'retired') then
      raise exception 'Cannot delete % exercise_version %', old.status, old.id
        using errcode = 'P0001';
    end if;
    return old;
  end if;

  if old.status = 'retired' then
    raise exception 'Cannot modify retired exercise_version %', old.id
      using errcode = 'P0001';
  end if;

  if old.status = 'published' then
    if new.status <> 'retired'
      or new.id is distinct from old.id
      or new.exercise_id is distinct from old.exercise_id
      or new.lesson_version_id is distinct from old.lesson_version_id
      or new.version_number is distinct from old.version_number
      or new.exercise_type is distinct from old.exercise_type
      or new.prompt_payload is distinct from old.prompt_payload
      or new.points is distinct from old.points
      or new.created_at is distinct from old.created_at then
      raise exception 'Published exercise_version % is immutable; only transition to retired without altering id or content is allowed', old.id
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_exercise_version_immutability() from public, anon, authenticated;

create or replace function private.enforce_answer_key_immutability()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_old_status text;
  v_new_status text;
begin
  select ev.status
  into v_old_status
  from public.exercise_versions as ev
  where ev.id = old.exercise_version_id;

  if v_old_status in ('published', 'retired') then
    raise exception 'Cannot % exercise_answer_keys for % exercise_version %', tg_op, v_old_status, old.exercise_version_id
      using errcode = 'P0001';
  end if;

  if tg_op = 'UPDATE' and new.exercise_version_id is distinct from old.exercise_version_id then
    select ev.status
    into v_new_status
    from public.exercise_versions as ev
    where ev.id = new.exercise_version_id;

    if v_new_status in ('published', 'retired') then
      raise exception 'Cannot reassign exercise_answer_keys to % exercise_version %', v_new_status, new.exercise_version_id
        using errcode = 'P0001';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_answer_key_immutability() from public, anon, authenticated;

-- Triggers de inmutabilidad (se ejecutan antes de set_*_updated_at por orden alfabético)
create trigger enforce_lesson_version_immutability
  before update or delete on public.lesson_versions
  for each row
  execute function private.enforce_lesson_version_immutability();

create trigger enforce_exercise_version_immutability
  before update or delete on public.exercise_versions
  for each row
  execute function private.enforce_exercise_version_immutability();

create trigger enforce_answer_key_immutability
  before update or delete on public.exercise_answer_keys
  for each row
  execute function private.enforce_answer_key_immutability();

-- Triggers de updated_at reutilizando private.set_updated_at() de T-02
create trigger set_programs_updated_at
  before update on public.programs
  for each row
  execute function private.set_updated_at();

create trigger set_levels_updated_at
  before update on public.levels
  for each row
  execute function private.set_updated_at();

create trigger set_units_updated_at
  before update on public.units
  for each row
  execute function private.set_updated_at();

create trigger set_lessons_updated_at
  before update on public.lessons
  for each row
  execute function private.set_updated_at();

create trigger set_lesson_versions_updated_at
  before update on public.lesson_versions
  for each row
  execute function private.set_updated_at();

create trigger set_exercises_updated_at
  before update on public.exercises
  for each row
  execute function private.set_updated_at();

create trigger set_exercise_versions_updated_at
  before update on public.exercise_versions
  for each row
  execute function private.set_updated_at();

create trigger set_exercise_answer_keys_updated_at
  before update on public.exercise_answer_keys
  for each row
  execute function private.set_updated_at();

-- 4. Principio de mínimo privilegio (revocar GRANT ALL heredados de pg_default_acl)
revoke all on
  public.programs,
  public.levels,
  public.units,
  public.lessons,
  public.lesson_versions,
  public.exercises,
  public.exercise_versions,
  public.exercise_answer_keys
from public, anon, authenticated;

grant select on
  public.programs,
  public.levels,
  public.units,
  public.lessons,
  public.lesson_versions,
  public.exercises,
  public.exercise_versions
to authenticated;

-- 5. Row Level Security (RLS) activo en las 8 tablas
alter table public.programs enable row level security;
alter table public.levels enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_versions enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_versions enable row level security;
alter table public.exercise_answer_keys enable row level security;

create policy programs_select_published_or_admin
  on public.programs
  for select
  to authenticated
  using (
    status = 'published'
    or (select private.is_admin())
  );

create policy levels_select_published_or_admin
  on public.levels
  for select
  to authenticated
  using (
    status = 'published'
    or (select private.is_admin())
  );

create policy units_select_published_or_admin
  on public.units
  for select
  to authenticated
  using (
    status = 'published'
    or (select private.is_admin())
  );

create policy lessons_select_published_or_admin
  on public.lessons
  for select
  to authenticated
  using (
    status = 'published'
    or (select private.is_admin())
  );

create policy lesson_versions_select_published_or_admin
  on public.lesson_versions
  for select
  to authenticated
  using (
    (
      status = 'published'
      and exists (
        select 1
        from public.lessons as l
        where l.id = lesson_versions.lesson_id
          and l.status = 'published'
      )
    )
    or (select private.is_admin())
  );

create policy exercises_select_published_or_admin
  on public.exercises
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.exercise_versions as ev
      join public.lesson_versions as lv on lv.id = ev.lesson_version_id
      join public.lessons as l on l.id = lv.lesson_id
      where ev.exercise_id = exercises.id
        and ev.status = 'published'
        and lv.status = 'published'
        and l.status = 'published'
    )
    or (select private.is_admin())
  );

create policy exercise_versions_select_published_or_admin
  on public.exercise_versions
  for select
  to authenticated
  using (
    (
      status = 'published'
      and exists (
        select 1
        from public.lesson_versions as lv
        join public.lessons as l on l.id = lv.lesson_id
        where lv.id = exercise_versions.lesson_version_id
          and lv.status = 'published'
          and l.status = 'published'
      )
    )
    or (select private.is_admin())
  );

-- public.exercise_answer_keys tiene 0 políticas y 0 GRANT para anon/authenticated.

-- 6. Semilla idempotente de A1-U01 y A1-U01-L01 (v1 published)
-- Compatible con triggers de inmutabilidad: solo ON CONFLICT DO NOTHING (nunca DO UPDATE).

insert into public.programs (id, title_en, title_es, description_es, status)
values (
  'english-academy-a1-b1',
  'English Academy A1–B1',
  'English Academy A1–B1',
  'Programa estructurado de inglés internacional (A1–B1) para adultos hispanohablantes, con base estadounidense (US) y notas de variantes británicas (UK).',
  'published'
)
on conflict (id) do nothing;

insert into public.levels (id, program_id, sort_order, title_en, title_es, status)
values (
  'A1',
  'english-academy-a1-b1',
  1,
  'A1 — Beginner',
  'A1 — Principiante',
  'published'
)
on conflict (id) do nothing;

insert into public.units (
  id,
  level_id,
  sort_order,
  title_en,
  title_es,
  summary_es,
  learning_outcomes,
  vocabulary_bank,
  status
)
values (
  'A1-U01',
  'A1',
  1,
  'Introductions',
  'Presentaciones y saludos',
  'Aprende a saludar, despedirte, presentarte indicando tu nombre, país y ocupación, hacer preguntas básicas con el verbo be y presentar a otra persona en contextos internacionales cotidianos.',
  $json$[
    {
      "id": "A1-U01-OUT-01",
      "statement_en": "Greet people and say goodbye appropriately according to the time of day and level of formality.",
      "statement_es": "Saludar y despedirse adecuadamente según el momento del día y el grado de cercanía."
    },
    {
      "id": "A1-U01-OUT-02",
      "statement_en": "Introduce oneself with name, country of origin, and basic job using affirmative and negative forms of be with a/an.",
      "statement_es": "Presentarse indicando nombre, país de origen y ocupación básica usando oraciones afirmativas y negativas con be y a/an."
    },
    {
      "id": "A1-U01-OUT-03",
      "statement_en": "Ask and answer simple yes/no and what/where questions with be about identity, origin, and occupation.",
      "statement_es": "Formular y responder preguntas simples de sí/no y con what/where usando be sobre identidad, origen y ocupación."
    },
    {
      "id": "A1-U01-OUT-04",
      "statement_en": "Briefly introduce a third person and comprehend short written self-introductions in an international context.",
      "statement_es": "Presentar brevemente a una tercera persona y comprender presentaciones escritas cortas en un contexto internacional."
    }
  ]$json$::jsonb,
  $json$[
    {
      "vocab_id": "VOC-A1-01-01",
      "lemma": "hello / hi",
      "part_of_speech": "interjection",
      "meaning_es": "hola (hello es neutro/cortés; hi es más cercano o informal)",
      "example_en": "Hello, I'm Elena. Hi, Kenji!",
      "example_translation_es": "Hola, soy Elena. ¡Hola, Kenji!",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["greetings"],
      "register": "neutral_to_informal",
      "us_form": "hello / hi",
      "uk_form": null,
      "pronunciation_hint": "/həˈloʊ/ · /haɪ/ — aspira la 'h' suavemente como un suspiro.",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-02",
      "lemma": "good morning / good afternoon / good evening",
      "part_of_speech": "phrase",
      "meaning_es": "buenos días / buenas tardes / buenas noches (solo saludo al llegar)",
      "example_en": "Good evening, everyone. Welcome to the session.",
      "example_translation_es": "Buenas noches a todos. Bienvenidos a la sesión.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["greetings"],
      "register": "neutral_to_formal",
      "us_form": "good morning / afternoon / evening",
      "uk_form": null,
      "pronunciation_hint": "'evening' tiene 2 sílabas: /ˈiːvnɪŋ/ (EV-ning).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-03",
      "lemma": "good night / goodbye / see you later",
      "part_of_speech": "phrase",
      "meaning_es": "buenas noches (solo despedida) / adiós / hasta luego",
      "example_en": "Goodbye, Carlos. See you later!",
      "example_translation_es": "Adiós, Carlos. ¡Hasta luego!",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["farewells"],
      "register": "neutral_to_informal",
      "us_form": "good night / goodbye / see you later",
      "uk_form": null,
      "pronunciation_hint": "'night' se pronuncia /naɪt/ ('gh' muda).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-04",
      "lemma": "nice to meet you",
      "part_of_speech": "phrase",
      "meaning_es": "mucho gusto / encantado(a) de conocerte (solo la primera vez que conoces a alguien)",
      "example_en": "Nice to meet you, Sofia. — Nice to meet you, too.",
      "example_translation_es": "Mucho gusto, Sofía. — Igualmente.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["introductions", "politeness"],
      "register": "neutral",
      "us_form": "Nice to meet you.",
      "uk_form": "Pleased to meet you. (variante cortés común en UK)",
      "pronunciation_hint": "/naɪs tə miːt juː/ — 'meet' lleva /iː/ larga.",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-05",
      "lemma": "name",
      "part_of_speech": "noun",
      "meaning_es": "nombre",
      "example_en": "My name is Daniel.",
      "example_translation_es": "Mi nombre es Daniel.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["introductions"],
      "register": "neutral",
      "us_form": "name",
      "uk_form": null,
      "pronunciation_hint": "/neɪm/ ('e' final muda).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-06",
      "lemma": "country / city",
      "part_of_speech": "noun",
      "meaning_es": "país / ciudad",
      "example_en": "Peru is a country, and Lima is a city.",
      "example_translation_es": "Perú es un país y Lima es una ciudad.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["origin"],
      "register": "neutral",
      "us_form": "country / city",
      "uk_form": null,
      "pronunciation_hint": "'country' /ˈkʌntri/ (sin sonido /u/); 'city' /ˈsɪti/.",
      "audio_asset_id": null,
      "review_priority": "medium"
    },
    {
      "vocab_id": "VOC-A1-01-07",
      "lemma": "from",
      "part_of_speech": "preposition",
      "meaning_es": "de (procedencia u origen)",
      "example_en": "I'm from Mexico.",
      "example_translation_es": "Soy de México.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L01",
      "topic_tags": ["origin"],
      "register": "neutral",
      "us_form": "from",
      "uk_form": null,
      "pronunciation_hint": "/frəm/ en medio de frase; /frɑːm/ al final de pregunta ('Where are you FROM?').",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-08",
      "lemma": "student",
      "part_of_speech": "noun",
      "meaning_es": "estudiante",
      "example_en": "I'm a student in this course.",
      "example_translation_es": "Soy estudiante en este curso.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "student",
      "uk_form": null,
      "pronunciation_hint": "/ˈstuːdənt/ — evita decir '*es-tudent' (sin 'e' inicial).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-09",
      "lemma": "teacher",
      "part_of_speech": "noun",
      "meaning_es": "profesor(a) / maestro(a)",
      "example_en": "Laura is a teacher in Madrid.",
      "example_translation_es": "Laura es profesora en Madrid.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "teacher",
      "uk_form": null,
      "pronunciation_hint": "/ˈtiːtʃər/ — 'ea' suena /iː/ larga.",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-10",
      "lemma": "doctor",
      "part_of_speech": "noun",
      "meaning_es": "médico(a) / doctor(a)",
      "example_en": "He's a doctor at a clinic.",
      "example_translation_es": "Él es médico en una clínica.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "doctor",
      "uk_form": null,
      "pronunciation_hint": "/ˈdɑːktər/ — acento en la primera sílaba (DOC-tor).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-11",
      "lemma": "engineer",
      "part_of_speech": "noun",
      "meaning_es": "ingeniero(a)",
      "example_en": "Kenji is an engineer from Japan.",
      "example_translation_es": "Kenji es ingeniero de Japón.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "engineer",
      "uk_form": null,
      "pronunciation_hint": "/ˌendʒɪˈnɪr/ — empieza con sonido vocal, por eso lleva 'an' (an engineer).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-12",
      "lemma": "nurse",
      "part_of_speech": "noun",
      "meaning_es": "enfermero(a)",
      "example_en": "David is a nurse in Lima.",
      "example_translation_es": "David es enfermero en Lima.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "nurse",
      "uk_form": null,
      "pronunciation_hint": "/nɜːrs/ — una sola sílaba.",
      "audio_asset_id": null,
      "review_priority": "medium"
    },
    {
      "vocab_id": "VOC-A1-01-13",
      "lemma": "designer",
      "part_of_speech": "noun",
      "meaning_es": "diseñador(a)",
      "example_en": "She isn't a doctor; she's a designer.",
      "example_translation_es": "Ella no es médica; es diseñadora.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "designer",
      "uk_form": null,
      "pronunciation_hint": "/dɪˈzaɪnər/ — la 'g' es muda.",
      "audio_asset_id": null,
      "review_priority": "medium"
    },
    {
      "vocab_id": "VOC-A1-01-14",
      "lemma": "architect",
      "part_of_speech": "noun",
      "meaning_es": "arquitecto(a)",
      "example_en": "Marta is an architect.",
      "example_translation_es": "Marta es arquitecta.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L02",
      "topic_tags": ["jobs"],
      "register": "neutral",
      "us_form": "architect",
      "uk_form": null,
      "pronunciation_hint": "/ˈɑːrkɪtekt/ — 'ch' suena /k/; lleva 'an' (an architect).",
      "audio_asset_id": null,
      "review_priority": "high"
    },
    {
      "vocab_id": "VOC-A1-01-15",
      "lemma": "colleague / friend",
      "part_of_speech": "noun",
      "meaning_es": "colega de trabajo / amigo(a)",
      "example_en": "This is Lucas. He's my colleague.",
      "example_translation_es": "Este es Lucas. Es mi colega.",
      "level": "A1",
      "unit_id": "A1-U01",
      "introduced_at": "A1-U01-L05",
      "topic_tags": ["introductions", "relationships"],
      "register": "neutral",
      "us_form": "colleague / coworker / friend",
      "uk_form": "colleague / friend ('coworker' es más propio de US)",
      "pronunciation_hint": "'colleague' /ˈkɑːliːɡ/ (2 sílabas); 'friend' /frend/.",
      "audio_asset_id": null,
      "review_priority": "medium"
    }
  ]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values (
  'A1-U01-L01',
  'A1-U01',
  1,
  null,
  'published'
)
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
values (
  '10000000-0000-4000-8000-000000000101'::uuid,
  'A1-U01-L01',
  1,
  'published',
  'Greetings & Basic Introductions',
  'Saludos y presentaciones básicas',
  'Aprende a saludar según el momento del día, despedirte con naturalidad y presentarte diciendo tu nombre y país de origen en inglés.',
  15,
  $json${
    "prerequisites": [],
    "learning_objectives": [
      "Saludar y despedirse adecuadamente en inglés diferenciando Good evening (saludo) de Good night (despedida).",
      "Presentarse diciendo nombre y país de origen con I'm / My name is / I'm from.",
      "Responder cortésmente en un primer encuentro usando Nice to meet you y How are you?."
    ],
    "success_criteria": [
      "Resuelve correctamente al menos 5 de 6 ejercicios objetivos de saludos y autopresentación.",
      "Redacta una presentación personal de 3 a 4 oraciones sin omitir el pronombre sujeto 'I'."
    ],
    "skill_tags": ["vocabulary", "grammar", "reading", "writing", "spoken_interaction_guided"],
    "grammar_tags": ["GRM-A1-01", "GRM-A1-02"],
    "vocabulary_tags": ["VOC-A1-01"],
    "function_tags": ["FUN-A1-01"],
    "pronunciation_tags": ["PRO-A1-01"],
    "sections": [
      {
        "section_id": "A1-U01-L01-S01",
        "cycle_stage": "understand",
        "type": "objectives",
        "title_es": "Lo que vas a lograr hoy",
        "items_es": [
          "Saludar y despedirte según el momento del día.",
          "Decir tu nombre y de qué país vienes con naturalidad.",
          "Responder con cortesía cuando conoces a alguien por primera vez."
        ]
      },
      {
        "section_id": "A1-U01-L01-S02",
        "cycle_stage": "understand",
        "type": "context",
        "title_es": "Situación real: primer día en un curso internacional",
        "body_es": "Imagina que te conectas a la primera sesión de un curso internacional para adultos. En la sala hay personas de Colombia, Japón, España y Canadá. Antes de empezar, todos se saludan y dicen su nombre y su país. En esta lección vas a dominar exactamente las frases que necesitas para ese primer encuentro."
      },
      {
        "section_id": "A1-U01-L01-S03",
        "cycle_stage": "understand",
        "type": "vocabulary",
        "title_es": "Expresiones y vocabulario esencial",
        "vocab_refs": [
          "VOC-A1-01-01",
          "VOC-A1-01-02",
          "VOC-A1-01-03",
          "VOC-A1-01-04",
          "VOC-A1-01-05",
          "VOC-A1-01-06",
          "VOC-A1-01-07"
        ],
        "pronunciation_tip_es": "Foco de inteligibilidad (PRO-A1-01): En inglés, la 'h' de hello y hi SÍ suena, como un suspiro suave (no muda como en español, ni fuerte como 'j'). Además, en el habla cotidiana casi siempre usamos la contracción I'm (/aɪm/) en lugar de separar I am."
      },
      {
        "section_id": "A1-U01-L01-S04",
        "cycle_stage": "understand",
        "type": "explanation",
        "title_es": "Cómo saludar y presentarte en inglés",
        "blocks": [
          {
            "subtitle_es": "1. Saludar y despedirse según la hora",
            "body_es": "Usa Hello (neutro y válido en casi cualquier situación) o Hi (más cercano). Según la hora del día: Good morning (mañana), Good afternoon (tarde) y Good evening (al llegar por la tarde-noche). Atención: Good night se usa SOLO para despedirse por la noche o antes de dormir, nunca para saludar al llegar."
          },
          {
            "subtitle_es": "2. Decir tu nombre y país con 'I am / I'm'",
            "body_es": "Para presentarte puedes decir 'My name is Elena' o, más natural al hablar, 'I'm Elena'. Para indicar tu origen usa 'I'm from + país o ciudad' ('I'm from Colombia'). Regla de oro desde el día 1: en inglés SIEMPRE debes escribir el sujeto ('I'). Nunca digas '*Am from Colombia' ni '*Is nice to meet you'."
          },
          {
            "subtitle_es": "3. Primer encuentro cortés (nota US / UK)",
            "body_es": "Cuando conoces a alguien por primera vez, di 'Nice to meet you.' (Mucho gusto) y responde 'Nice to meet you, too.' (Igualmente). En Reino Unido también escucharás 'Pleased to meet you.' Para preguntar cómo está alguien, usa 'How are you?' y responde 'I'm fine, thanks. And you?' o 'I'm good, thanks.' (muy común en inglés estadounidense)."
          }
        ]
      },
      {
        "section_id": "A1-U01-L01-S05",
        "cycle_stage": "observe",
        "type": "examples",
        "title_es": "Ejemplos naturales en contexto",
        "items": [
          {
            "en": "Good morning! My name is Elena.",
            "es": "¡Buenos días! Mi nombre es Elena.",
            "note_es": "Saludo claro y profesional por la mañana."
          },
          {
            "en": "Hi, I'm Kenji. I'm from Japan.",
            "es": "Hola, soy Kenji. Soy de Japón.",
            "note_es": "Contracción natural I'm + from para origen."
          },
          {
            "en": "Nice to meet you, Elena. — Nice to meet you, too.",
            "es": "Mucho gusto, Elena. — Igualmente.",
            "note_es": "'too' al final significa 'también'."
          },
          {
            "en": "Good evening, everyone! How are you?",
            "es": "¡Buenas noches a todos! ¿Cómo están?",
            "note_es": "Saludo al iniciar una reunión o clase nocturna."
          },
          {
            "en": "Goodbye, Sofia. See you later! Good night!",
            "es": "Adiós, Sofía. ¡Hasta luego! ¡Buenas noches!",
            "note_es": "Good night usado correctamente al despedirse."
          }
        ]
      },
      {
        "section_id": "A1-U01-L01-S06",
        "cycle_stage": "observe",
        "type": "dialogue",
        "title_es": "Diálogo modelo: bienvenida al curso (19:00 h)",
        "context_es": "Elena y Kenji se conocen por primera vez en una clase en línea a las 7:00 p. m.",
        "audio_status": "deferred_in_vertical_slice",
        "turns": [
          {
            "speaker": "Elena",
            "en": "Good evening! I'm Elena. I'm from Colombia.",
            "es": "¡Buenas noches! Soy Elena. Soy de Colombia."
          },
          {
            "speaker": "Kenji",
            "en": "Hi, Elena! My name is Kenji. I'm from Japan.",
            "es": "¡Hola, Elena! Mi nombre es Kenji. Soy de Japón."
          },
          {
            "speaker": "Elena",
            "en": "Nice to meet you, Kenji. How are you?",
            "es": "Mucho gusto, Kenji. ¿Cómo estás?"
          },
          {
            "speaker": "Kenji",
            "en": "I'm good, thanks. Nice to meet you, too!",
            "es": "Estoy bien, gracias. ¡Mucho gusto también!"
          }
        ],
        "guided_observation_es": "Observa tres detalles en el diálogo: (1) Elena dice 'Good evening' porque están empezando a las 7:00 p. m., no 'Good night'. (2) Ambos usan el sujeto 'I' ('I'm Elena', 'I'm from Japan'). (3) Kenji responde con 'too' al final: 'Nice to meet you, too.'"
      },
      {
        "section_id": "A1-U01-L01-S07",
        "cycle_stage": "practice",
        "type": "practice",
        "title_es": "Práctica interactiva (Vertical Slice: 3 formatos)",
        "exercises": [
          {
            "exercise_id": "A1-U01-L01-EX01",
            "type": "multiple_choice",
            "mvp_slice_compatible": true,
            "instruction_es": "Elige la opción más adecuada para la situación.",
            "prompt": "Llegas a una reunión internacional en línea a las 8:00 p. m. ¿Qué saludo dices al entrar?",
            "options": [
              { "id": "a", "text": "Good night, everyone!" },
              { "id": "b", "text": "Good evening, everyone!" },
              { "id": "c", "text": "Goodbye, everyone!" },
              { "id": "d", "text": "Good morning, everyone!" }
            ],
            "skill_tags": ["vocabulary", "pragmatics"],
            "grammar_tags": [],
            "vocabulary_tags": ["VOC-A1-01"],
            "difficulty": "easy",
            "points": 1,
            "content_version": 1
          },
          {
            "exercise_id": "A1-U01-L01-EX02",
            "type": "multiple_choice",
            "mvp_slice_compatible": true,
            "instruction_es": "Selecciona la respuesta más natural.",
            "prompt": "Sofia te dice al conocerte por primera vez: \"Hello, I'm Sofia. Nice to meet you.\" ¿Cómo respondes?",
            "options": [
              { "id": "a", "text": "See you later, Sofia." },
              { "id": "b", "text": "I'm from Sofia." },
              { "id": "c", "text": "Nice to meet you, too, Sofia." },
              { "id": "d", "text": "Good night, Sofia." }
            ],
            "skill_tags": ["spoken_interaction_guided", "vocabulary"],
            "grammar_tags": [],
            "vocabulary_tags": ["VOC-A1-01"],
            "difficulty": "easy",
            "points": 1,
            "content_version": 1
          },
          {
            "exercise_id": "A1-U01-L01-EX03",
            "type": "fill_in_the_blank",
            "mvp_slice_compatible": true,
            "instruction_es": "Completa la oración con el sujeto y verbo correctos (puedes usar contracción o forma completa).",
            "prompt": "Completa la presentación diciendo 'Soy Elena':",
            "stimulus": "Hello! ___ Elena.",
            "input_hint_es": "Escribe 1 o 2 palabras en inglés (ej. forma contraída o completa de 'yo soy').",
            "skill_tags": ["grammar"],
            "grammar_tags": ["GRM-A1-01", "GRM-A1-02"],
            "vocabulary_tags": ["VOC-A1-01"],
            "difficulty": "easy",
            "points": 1,
            "content_version": 1
          },
          {
            "exercise_id": "A1-U01-L01-EX04",
            "type": "fill_in_the_blank",
            "mvp_slice_compatible": true,
            "instruction_es": "Completa la preposición de origen.",
            "prompt": "Completa con la preposición correcta para indicar tu país:",
            "stimulus": "Hi! My name is Mateo. I'm ___ Peru.",
            "input_hint_es": "Escribe 1 palabra en inglés.",
            "skill_tags": ["vocabulary", "grammar"],
            "grammar_tags": ["GRM-A1-02"],
            "vocabulary_tags": ["VOC-A1-01"],
            "difficulty": "easy",
            "points": 1,
            "content_version": 1
          },
          {
            "exercise_id": "A1-U01-L01-EX05",
            "type": "word_ordering",
            "mvp_slice_compatible": true,
            "instruction_es": "Ordena las palabras para formar una oración natural de presentación.",
            "prompt": "Construye una presentación completa con tu nombre y saludo inicial:",
            "tokens": ["name", "Hello,", "Daniel.", "my", "is"],
            "skill_tags": ["grammar", "writing"],
            "grammar_tags": ["GRM-A1-02"],
            "vocabulary_tags": ["VOC-A1-01"],
            "difficulty": "medium",
            "points": 1,
            "content_version": 1
          },
          {
            "exercise_id": "A1-U01-L01-EX06",
            "type": "word_ordering",
            "mvp_slice_compatible": true,
            "instruction_es": "Ordena las palabras para responder con cortesía al conocer a alguien.",
            "prompt": "Forma la expresión de cortesía para decir 'Mucho gusto también':",
            "tokens": ["meet", "Nice", "you,", "to", "too."],
            "skill_tags": ["vocabulary", "spoken_interaction_guided"],
            "grammar_tags": [],
            "vocabulary_tags": ["VOC-A1-01"],
            "difficulty": "medium",
            "points": 1,
            "content_version": 1
          }
        ]
      },
      {
        "section_id": "A1-U01-L01-S08",
        "cycle_stage": "apply",
        "type": "production",
        "title_es": "Aplicación guiada: tu primera presentación",
        "grading_mode": "self_assessed_no_automated_ai_scoring",
        "task_es": "Escribe un mensaje breve de 3 a 4 oraciones para presentarte en el foro del curso (usa tu nombre real o uno inventado). Luego léelo en voz alta dos veces cuidando el sonido suave de la 'h' en Hello/Hi y la contracción I'm.",
        "required_elements_es": [
          "Un saludo apropiado (Hello / Hi / Good morning / Good evening).",
          "Tu nombre con 'I'm…' o 'My name is…'.",
          "Tu país o ciudad con 'I'm from…'.",
          "Una frase de cierre cortés ('Nice to meet you!')."
        ],
        "model_response_en": "Hello, everyone! My name is Carla. I'm from Mexico. Nice to meet you!",
        "model_response_es": "¡Hola a todos! Mi nombre es Carla. Soy de México. ¡Mucho gusto!",
        "self_assessment_checklist_es": [
          "¿Incluí siempre 'I' (en mayúscula) antes del verbo?",
          "¿Usé 'from' antes de mi país o ciudad?",
          "¿Evité usar 'Good night' como saludo de entrada?",
          "¿Practiqué leer mis oraciones en voz alta con ritmo natural?"
        ]
      },
      {
        "section_id": "A1-U01-L01-S09",
        "cycle_stage": "reflect",
        "type": "lesson_review",
        "title_es": "Resumen y repaso inteligente",
        "summary_points_es": [
          "Good evening saluda al llegar por la noche; Good night solo despide.",
          "En inglés el sujeto es obligatorio: I'm Ana (nunca *Am Ana).",
          "Usa I'm from + país/ciudad y responde Nice to meet you, too."
        ],
        "reflection_prompt_es": "¿Qué expresión te resultó más natural y cuál quieres repasar mañana en el Centro de Repaso?",
        "smart_review_seed_items": [
          {
            "review_item_id": "REV-A1-U01-L01-01",
            "target_type": "functional_phrase",
            "target_ref": "VOC-A1-01-02",
            "linked_exercise_id": "A1-U01-L01-EX01",
            "rationale_es": "Distinción crítica Good evening vs Good night para hispanohablantes."
          },
          {
            "review_item_id": "REV-A1-U01-L01-02",
            "target_type": "grammar_concept",
            "target_ref": "GRM-A1-02",
            "linked_exercise_id": "A1-U01-L01-EX03",
            "rationale_es": "Uso obligatorio del pronombre sujeto 'I' con 'be' (I'm / I am)."
          }
        ]
      }
    ]
  }$json$::jsonb,
  now(),
  null
)
on conflict (lesson_id, version_number) do nothing;

update public.lessons
set current_published_version_id = (
  select lv.id
  from public.lesson_versions as lv
  where lv.lesson_id = 'A1-U01-L01'
    and lv.version_number = 1
)
where id = 'A1-U01-L01'
  and current_published_version_id is null;

insert into public.exercises (id, lesson_id, sort_order)
values
  ('A1-U01-L01-EX01', 'A1-U01-L01', 1),
  ('A1-U01-L01-EX02', 'A1-U01-L01', 2),
  ('A1-U01-L01-EX03', 'A1-U01-L01', 3),
  ('A1-U01-L01-EX04', 'A1-U01-L01', 4),
  ('A1-U01-L01-EX05', 'A1-U01-L01', 5),
  ('A1-U01-L01-EX06', 'A1-U01-L01', 6)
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
    '20000000-0000-4000-8000-000000000101'::uuid,
    'A1-U01-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
      "exercise_id": "A1-U01-L01-EX01",
      "type": "multiple_choice",
      "mvp_slice_compatible": true,
      "instruction_es": "Elige la opción más adecuada para la situación.",
      "prompt": "Llegas a una reunión internacional en línea a las 8:00 p. m. ¿Qué saludo dices al entrar?",
      "options": [
        { "id": "a", "text": "Good night, everyone!" },
        { "id": "b", "text": "Good evening, everyone!" },
        { "id": "c", "text": "Goodbye, everyone!" },
        { "id": "d", "text": "Good morning, everyone!" }
      ],
      "skill_tags": ["vocabulary", "pragmatics"],
      "grammar_tags": [],
      "vocabulary_tags": ["VOC-A1-01"],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000102'::uuid,
    'A1-U01-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
      "exercise_id": "A1-U01-L01-EX02",
      "type": "multiple_choice",
      "mvp_slice_compatible": true,
      "instruction_es": "Selecciona la respuesta más natural.",
      "prompt": "Sofia te dice al conocerte por primera vez: \"Hello, I'm Sofia. Nice to meet you.\" ¿Cómo respondes?",
      "options": [
        { "id": "a", "text": "See you later, Sofia." },
        { "id": "b", "text": "I'm from Sofia." },
        { "id": "c", "text": "Nice to meet you, too, Sofia." },
        { "id": "d", "text": "Good night, Sofia." }
      ],
      "skill_tags": ["spoken_interaction_guided", "vocabulary"],
      "grammar_tags": [],
      "vocabulary_tags": ["VOC-A1-01"],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000103'::uuid,
    'A1-U01-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L01-EX03",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa la oración con el sujeto y verbo correctos (puedes usar contracción o forma completa).",
      "prompt": "Completa la presentación diciendo 'Soy Elena':",
      "stimulus": "Hello! ___ Elena.",
      "input_hint_es": "Escribe 1 o 2 palabras en inglés (ej. forma contraída o completa de 'yo soy').",
      "skill_tags": ["grammar"],
      "grammar_tags": ["GRM-A1-01", "GRM-A1-02"],
      "vocabulary_tags": ["VOC-A1-01"],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000104'::uuid,
    'A1-U01-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
      "exercise_id": "A1-U01-L01-EX04",
      "type": "fill_in_the_blank",
      "mvp_slice_compatible": true,
      "instruction_es": "Completa la preposición de origen.",
      "prompt": "Completa con la preposición correcta para indicar tu país:",
      "stimulus": "Hi! My name is Mateo. I'm ___ Peru.",
      "input_hint_es": "Escribe 1 palabra en inglés.",
      "skill_tags": ["vocabulary", "grammar"],
      "grammar_tags": ["GRM-A1-02"],
      "vocabulary_tags": ["VOC-A1-01"],
      "difficulty": "easy",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000105'::uuid,
    'A1-U01-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
      "exercise_id": "A1-U01-L01-EX05",
      "type": "word_ordering",
      "mvp_slice_compatible": true,
      "instruction_es": "Ordena las palabras para formar una oración natural de presentación.",
      "prompt": "Construye una presentación completa con tu nombre y saludo inicial:",
      "tokens": ["name", "Hello,", "Daniel.", "my", "is"],
      "skill_tags": ["grammar", "writing"],
      "grammar_tags": ["GRM-A1-02"],
      "vocabulary_tags": ["VOC-A1-01"],
      "difficulty": "medium",
      "points": 1,
      "content_version": 1
    }$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000106'::uuid,
    'A1-U01-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
      "exercise_id": "A1-U01-L01-EX06",
      "type": "word_ordering",
      "mvp_slice_compatible": true,
      "instruction_es": "Ordena las palabras para responder con cortesía al conocer a alguien.",
      "prompt": "Forma la expresión de cortesía para decir 'Mucho gusto también':",
      "tokens": ["meet", "Nice", "you,", "to", "too."],
      "skill_tags": ["vocabulary", "spoken_interaction_guided"],
      "grammar_tags": [],
      "vocabulary_tags": ["VOC-A1-01"],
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L01-EX01' and ev.version_number = 1),
    $json${
      "exercise_type": "multiple_choice",
      "correct_option_id": "b",
      "expected_answer": "Good evening, everyone!",
      "accepted_answers": ["b"],
      "feedback_correct_es": "¡Exacto! 'Good evening' es el saludo correcto al llegar a una reunión o clase por la noche.",
      "feedback_incorrect_es": "Recuerda: al llegar por la noche saludamos con 'Good evening'. 'Good night' se usa solo para despedirse.",
      "feedback_by_distractor": {
        "a": "'Good night' es una despedida (al irse o antes de dormir), no un saludo de entrada.",
        "c": "'Goodbye' significa adiós; sirve para despedirse, no para saludar al llegar.",
        "d": "'Good morning' se usa por la mañana, no a las 8:00 p. m."
      },
      "explanation_es": "En inglés existe una diferencia clara que en español no hacemos: 'Good evening' saluda al llegar por la tarde-noche; 'Good night' solo despide.",
      "example_en": "Good evening, everyone! Welcome to our class.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L01-EX02' and ev.version_number = 1),
    $json${
      "exercise_type": "multiple_choice",
      "correct_option_id": "c",
      "expected_answer": "Nice to meet you, too, Sofia.",
      "accepted_answers": ["c"],
      "feedback_correct_es": "¡Muy bien! 'Nice to meet you, too.' es la respuesta natural para decir 'Mucho gusto también / Igualmente'.",
      "feedback_incorrect_es": "Cuando alguien te dice 'Nice to meet you' al conocerte, respondemos con 'Nice to meet you, too.'",
      "feedback_by_distractor": {
        "a": "'See you later' es una despedida ('Hasta luego'), no una respuesta al presentarte.",
        "b": "'I'm from…' indica tu país o ciudad, no el nombre de la persona con la que hablas.",
        "d": "'Good night' es una despedida nocturna."
      },
      "explanation_es": "Al añadir 'too' al final ('Nice to meet you, too.'), devuelves la cortesía en un primer encuentro.",
      "example_en": "Nice to meet you, Kenji. — Nice to meet you, too.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L01-EX03' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "I'm",
      "accepted_answers": ["I'm", "I am", "My name is", "My name's"],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Correcto! Incluiste el sujeto y el verbo completos ('I'm' / 'I am' / 'My name is').",
      "feedback_incorrect_es": "Recuerda que en inglés el sujeto es obligatorio: escribe 'I'm' o 'I am' (también es válido 'My name is').",
      "common_error_feedback": {
        "am": "Falta el pronombre sujeto 'I'. En inglés nunca se omite: escribe 'I'm' o 'I am'.",
        "im": "Falta el apóstrofo en la contracción: se escribe \"I'm\" (o la forma completa 'I am').",
        "i is": "Con 'I' siempre usamos 'am', nunca 'is': 'I am' o 'I'm'."
      },
      "explanation_es": "Para presentarte usas 'I'm + nombre' (o 'I am + nombre' / 'My name is + nombre'). Nunca omitas el pronombre 'I'.",
      "example_en": "Hello! I'm Elena. I'm from Colombia.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L01-EX04' and ev.version_number = 1),
    $json${
      "exercise_type": "fill_in_the_blank",
      "expected_answer": "from",
      "accepted_answers": ["from"],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": true,
        "normalize_typographic_apostrophe": false,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Exacto! Usamos 'from' para indicar país o ciudad de origen.",
      "feedback_incorrect_es": "Para indicar de qué país vienes, la preposición en inglés es 'from' ('I'm from Peru').",
      "common_error_feedback": {
        "of": "Aunque 'de' a veces se traduce como 'of', para procedencia u origen siempre usamos 'from'.",
        "in": "'in' indica ubicación actual ('I'm in Peru'), pero para origen usamos 'from'."
      },
      "explanation_es": "La estructura fija para procedencia es 'be + from + país/ciudad'.",
      "example_en": "I'm from Mexico, and she's from Spain.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L01-EX05' and ev.version_number = 1),
    $json${
      "exercise_type": "word_ordering",
      "expected_answer": "Hello, my name is Daniel.",
      "expected_token_order": ["Hello,", "my", "name", "is", "Daniel."],
      "accepted_answers": ["Hello, my name is Daniel."],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": false,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Perfecto! El orden natural es: saludo ('Hello,') + sujeto ('my name') + verbo ('is') + nombre ('Daniel.').",
      "feedback_incorrect_es": "Revisa el orden: primero va el saludo ('Hello,'), luego 'my name', después el verbo 'is' y al final 'Daniel.'.",
      "explanation_es": "Las oraciones afirmativas con be siguen siempre el orden Sujeto + be + complemento.",
      "example_en": "Hello, my name is Elena.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U01-L01-EX06' and ev.version_number = 1),
    $json${
      "exercise_type": "word_ordering",
      "expected_answer": "Nice to meet you, too.",
      "expected_token_order": ["Nice", "to", "meet", "you,", "too."],
      "accepted_answers": ["Nice to meet you, too."],
      "normalization_rules": {
        "unicode_nfc": true,
        "trim_whitespace": true,
        "collapse_internal_whitespace": true,
        "case_insensitive": false,
        "normalize_typographic_apostrophe": true,
        "strip_terminal_punctuation": false
      },
      "feedback_correct_es": "¡Excelente! 'Nice to meet you, too.' es el bloque fijo exacto.",
      "feedback_incorrect_es": "Recuerda la frase fija: 'Nice to meet you,' y al final 'too.' ('también').",
      "explanation_es": "'too' con significado de 'también' se coloca al final de la expresión, normalmente precedido de coma.",
      "example_en": "Nice to meet you, too.",
      "review_status": "verified_independently_draft"
    }$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;
