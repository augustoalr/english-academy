-- T-36: Semilla completa e idempotente de A1-U02 (nivel A1, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y A1-U02-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_A1_U02.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites), T-17 (unit_assessments) y T-18 (niveles A2/B1).
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para A1-U02):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre A1-U02 o A1-U02-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons y public.units.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Unidad A1-U02 (4 objetivos, 16 ítems de vocabulario)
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
  'A1-U02',
  'A1',
  2,
  'Personal Information',
  'Información personal',
  'Aprende a pedir y dar información personal esencial: países, nacionalidades, idiomas, edad con el verbo be, números del 0 al 100, adjetivos posesivos, deletreo de nombres y datos de contacto en formularios internacionales.',
  $json$[
 {
  "id": "A1-U02-OUT-01",
  "statement_en": "Ask for and give basic personal information about age, nationality, city, languages, and contact details.",
  "statement_es": "Pedir y dar información personal básica sobre edad, nacionalidad, ciudad, idiomas y datos de contacto."
 },
 {
  "id": "A1-U02-OUT-02",
  "statement_en": "Spell one's first name, last name, and email address clearly using the English alphabet.",
  "statement_es": "Deletrear su nombre, apellido y dirección de correo electrónico usando el alfabeto en inglés."
 },
 {
  "id": "A1-U02-OUT-03",
  "statement_en": "Understand and write numbers from 0 to 100 in contexts of age, phone numbers, and addresses.",
  "statement_es": "Comprender y escribir números del 0 al 100 en contextos de edad, teléfono y direcciones."
 },
 {
  "id": "A1-U02-OUT-04",
  "statement_en": "Distinguish countries from nationalities and use possessive adjectives (my, your, his, her, our, their) when talking about oneself and others.",
  "statement_es": "Distinguir entre países y nacionalidades y usar adjetivos posesivos (my, your, his, her, our, their) al hablar de datos propios y de terceros."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-A1-02-01",
  "lemma": "nationality",
  "part_of_speech": "noun",
  "meaning_es": "nacionalidad",
  "example_en": "What is your nationality? — I'm Mexican.",
  "example_translation_es": "¿Cuál es tu nacionalidad? — Soy mexicano/a.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L01",
  "topic_tags": [
   "personal_details",
   "nationalities"
  ],
  "register": "neutral",
  "us_form": "nationality",
  "uk_form": null,
  "pronunciation_hint": "/ˌnæʃəˈnæləti/ — acento principal en NAL (na-shə-NAL-i-ty).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-02",
  "lemma": "language",
  "part_of_speech": "noun",
  "meaning_es": "idioma / lengua",
  "example_en": "Spanish is my first language.",
  "example_translation_es": "El español es mi idioma materno.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L01",
  "topic_tags": [
   "languages"
  ],
  "register": "neutral",
  "us_form": "language",
  "uk_form": null,
  "pronunciation_hint": "/ˈlæŋɡwɪdʒ/ — dos sílabas (LANG-gwidj).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-03",
  "lemma": "Mexican / Spanish / Colombian",
  "part_of_speech": "adjective",
  "meaning_es": "mexicano(a) / español(a) / colombiano(a) (siempre con mayúscula en inglés)",
  "example_en": "Elena is Colombian, and Carlos is Mexican.",
  "example_translation_es": "Elena es colombiana y Carlos es mexicano.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L01",
  "topic_tags": [
   "nationalities"
  ],
  "register": "neutral",
  "us_form": "Mexican / Spanish / Colombian",
  "uk_form": null,
  "pronunciation_hint": "'Spanish' /ˈspænɪʃ/ — evita agregar una 'e' antes de la 's' inicial.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-04",
  "lemma": "Brazilian / Canadian / Japanese",
  "part_of_speech": "adjective",
  "meaning_es": "brasileño(a) / canadiense / japonés(a)",
  "example_en": "Kenji is Japanese, and Leo is Canadian.",
  "example_translation_es": "Kenji es japonés y Leo es canadiense.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L01",
  "topic_tags": [
   "nationalities"
  ],
  "register": "neutral",
  "us_form": "Brazilian / Canadian / Japanese",
  "uk_form": null,
  "pronunciation_hint": "'Japanese' /ˌdʒæpəˈniːz/ — acento en la última sílaba (-NESE).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-05",
  "lemma": "French / Italian / German",
  "part_of_speech": "adjective",
  "meaning_es": "francés(a) / italiano(a) / alemán(a) (también nombres de idioma)",
  "example_en": "Claire is French, and Marco is Italian.",
  "example_translation_es": "Claire es francesa y Marco es italiano.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L01",
  "topic_tags": [
   "nationalities",
   "languages"
  ],
  "register": "neutral",
  "us_form": "French / Italian / German",
  "uk_form": null,
  "pronunciation_hint": "'German' /ˈdʒɜːrmən/ — empieza con sonido /dʒ/, no como la 'j' española.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A1-02-06",
  "lemma": "speak",
  "part_of_speech": "verb",
  "meaning_es": "hablar (un idioma)",
  "example_en": "I speak Spanish and English.",
  "example_translation_es": "Hablo español e inglés.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L01",
  "topic_tags": [
   "languages"
  ],
  "register": "neutral",
  "us_form": "speak Spanish / English",
  "uk_form": null,
  "pronunciation_hint": "/spiːk/ — comienza directo con /s/ (sin 'e' inicial) y vocal /iː/ larga.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-07",
  "lemma": "age",
  "part_of_speech": "noun",
  "meaning_es": "edad",
  "example_en": "Please write your name and age on the form.",
  "example_translation_es": "Por favor escribe tu nombre y edad en el formulario.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L02",
  "topic_tags": [
   "personal_details",
   "age"
  ],
  "register": "neutral",
  "us_form": "age",
  "uk_form": null,
  "pronunciation_hint": "/eɪdʒ/ — una sílaba; la 'e' final es muda.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-08",
  "lemma": "years old",
  "part_of_speech": "phrase",
  "meaning_es": "años (de edad, siempre con el verbo be)",
  "example_en": "I'm 28 years old.",
  "example_translation_es": "Tengo 28 años.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L02",
  "topic_tags": [
   "age"
  ],
  "register": "neutral",
  "us_form": "years old",
  "uk_form": null,
  "pronunciation_hint": "/jɪrz oʊld/ — puedes omitir 'years old' ('I'm 28'), pero nunca digas solo 'years'.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-09",
  "lemma": "zero / oh",
  "part_of_speech": "number",
  "meaning_es": "cero (en números de teléfono suele decirse 'oh')",
  "example_en": "My room number is three-oh-five (305).",
  "example_translation_es": "Mi número de habitación es tres-cero-cinco (305).",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L02",
  "topic_tags": [
   "numbers",
   "contact_details"
  ],
  "register": "neutral",
  "us_form": "zero / oh",
  "uk_form": "zero / oh / nought (en contexto matemático en UK)",
  "pronunciation_hint": "'zero' /ˈzɪroʊ/ con /z/ vibrante; 'oh' /oʊ/ en teléfonos y códigos.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-10",
  "lemma": "thirteen / thirty (numbers 0–100)",
  "part_of_speech": "number",
  "meaning_es": "trece / treinta (contraste clave entre terminación -teen y -ty hasta cien)",
  "example_en": "She is thirty, not thirteen, and the class has forty students.",
  "example_translation_es": "Ella tiene treinta, no trece, y la clase tiene cuarenta estudiantes.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L02",
  "topic_tags": [
   "numbers",
   "age"
  ],
  "register": "neutral",
  "us_form": "thirteen / thirty / forty / fifty / one hundred",
  "uk_form": null,
  "pronunciation_hint": "Acento fuerte al final en -TEEN (thirTEEN, fifTEEN) y al principio en -TY (THIRty, FIFty).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-11",
  "lemma": "cell phone number",
  "part_of_speech": "noun_phrase",
  "meaning_es": "número de teléfono celular / móvil",
  "example_en": "What is your cell phone number?",
  "example_translation_es": "¿Cuál es tu número de teléfono celular?",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L02",
  "topic_tags": [
   "contact_details",
   "numbers"
  ],
  "register": "neutral",
  "us_form": "cell phone number",
  "uk_form": "mobile phone number / mobile number",
  "pronunciation_hint": "'phone' /foʊn/ — 'ph' suena siempre como /f/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-12",
  "lemma": "first name",
  "part_of_speech": "noun_phrase",
  "meaning_es": "nombre de pila",
  "example_en": "My first name is Daniela.",
  "example_translation_es": "Mi nombre de pila es Daniela.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L05",
  "topic_tags": [
   "forms",
   "personal_details"
  ],
  "register": "neutral",
  "us_form": "first name",
  "uk_form": "first name / forename (frecuente en formularios UK)",
  "pronunciation_hint": "'first' /fɜːrst/ — vocal central sin pronunciar una 'i' española.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-13",
  "lemma": "last name",
  "part_of_speech": "noun_phrase",
  "meaning_es": "apellido",
  "example_en": "How do you spell your last name?",
  "example_translation_es": "¿Cómo se deletrea tu apellido?",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L05",
  "topic_tags": [
   "forms",
   "personal_details"
  ],
  "register": "neutral",
  "us_form": "last name",
  "uk_form": "surname",
  "pronunciation_hint": "'last' /læst/ (US); en UK 'surname' /ˈsɜːrneɪm/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-14",
  "lemma": "email address",
  "part_of_speech": "noun_phrase",
  "meaning_es": "dirección de correo electrónico ('at' = @, 'dot' = .)",
  "example_en": "My email address is mateo.ruiz at workmail dot com.",
  "example_translation_es": "Mi dirección de correo electrónico es mateo.ruiz arroba workmail punto com.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L05",
  "topic_tags": [
   "contact_details",
   "forms"
  ],
  "register": "neutral",
  "us_form": "email address (at / dot)",
  "uk_form": null,
  "pronunciation_hint": "'address' se acentúa /ˈædres/ o /əˈdres/ en US; recuerda decir 'at' (@) y 'dot' (.).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-02-15",
  "lemma": "address / zip code",
  "part_of_speech": "noun_phrase",
  "meaning_es": "dirección postal / código postal",
  "example_en": "Write your street address and zip code on the registration form.",
  "example_translation_es": "Escribe tu dirección postal y código postal en el formulario de registro.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L05",
  "topic_tags": [
   "contact_details",
   "forms"
  ],
  "register": "neutral",
  "us_form": "address / zip code",
  "uk_form": "address / postcode",
  "pronunciation_hint": "'zip' /zɪp/ empieza con /z/ vibrante; 'code' /koʊd/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A1-02-16",
  "lemma": "spell",
  "part_of_speech": "verb",
  "meaning_es": "deletrear",
  "example_en": "How do you spell Ruiz? — R-U-I-Z.",
  "example_translation_es": "¿Cómo se deletrea Ruiz? — R-U-I-Z.",
  "level": "A1",
  "unit_id": "A1-U02",
  "introduced_at": "A1-U02-L05",
  "topic_tags": [
   "alphabet",
   "forms"
  ],
  "register": "neutral",
  "us_form": "spell (letter Z = zee)",
  "uk_form": "spell (letter Z = zed)",
  "pronunciation_hint": "/spel/ (sin 'e' inicial). En el alfabeto: A /eɪ/, E /iː/, I /aɪ/, G /dʒiː/, J /dʒeɪ/, Z = zee (US) / zed (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 2. Lecciones A1-U02-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('A1-U02-L01', 'A1-U02', 1, null, 'published'),
  ('A1-U02-L02', 'A1-U02', 2, null, 'published'),
  ('A1-U02-L03', 'A1-U02', 3, null, 'published'),
  ('A1-U02-L04', 'A1-U02', 4, null, 'published'),
  ('A1-U02-L05', 'A1-U02', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000120101'::uuid,
    'A1-U02-L01',
    1,
    'published',
    'Countries, Nationalities & Languages',
    'Países, nacionalidades e idiomas',
    'Aprende a distinguir países y nacionalidades con el verbo be, hablar de los idiomas que dominas con speak y aplicar la regla de mayúscula obligatoria en inglés.',
    16,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Diferenciar correctamente el país de origen ('from + país') de la nacionalidad ('be + nacionalidad').",
  "Indicar qué idiomas hablas usando 'I speak… / We speak…' con mayúscula inicial obligatoria.",
  "Reconocer y usar los gentilicios e idiomas internacionales de mayor frecuencia en nivel A1."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios objetivos sobre países, nacionalidades e idiomas.",
  "Redacta un perfil breve de 3 a 4 oraciones indicando país, nacionalidad e idiomas con mayúsculas correctas."
 ],
 "skill_tags": [
  "vocabulary",
  "grammar",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "function_tags": [
  "FUN-A1-02"
 ],
 "pronunciation_tags": [
  "PRO-A1-02"
 ],
 "sections": [
  {
   "section_id": "A1-U02-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Decir tu país de origen y tu nacionalidad sin mezclar las dos estructuras.",
    "Hablar de los idiomas que hablas usando 'speak' correctamente.",
    "Aplicar la regla de mayúscula obligatoria en países, nacionalidades e idiomas."
   ]
  },
  {
   "section_id": "A1-U02-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: perfil de participante en un programa internacional",
   "body_es": "En la Unidad 1 aprendiste a decir tu nombre, país y profesión. Ahora necesitas completar tu ficha de participante en un seminario internacional para adultos: además del país donde naciste, te piden indicar tu nacionalidad y qué idiomas hablas."
  },
  {
   "section_id": "A1-U02-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Países, nacionalidades e idiomas esenciales",
   "vocab_refs": [
    "VOC-A1-02-01",
    "VOC-A1-02-02",
    "VOC-A1-02-03",
    "VOC-A1-02-04",
    "VOC-A1-02-05",
    "VOC-A1-02-06"
   ],
   "pronunciation_tip_es": "Foco de inteligibilidad (PRO-A1-02): En 'Spanish' (/ˈspænɪʃ/) y 'speak' (/spiːk/), empieza directo con el sonido /s/ sin añadir una 'e' antes (evita '*es-panish' o '*es-peak'). En 'Japanese' y 'Portuguese', el acento cae al final (-NESE / -GUESE)."
  },
  {
   "section_id": "A1-U02-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "País vs. nacionalidad, idiomas y regla de mayúsculas",
   "blocks": [
    {
     "subtitle_es": "1. País ('from + país') vs. nacionalidad ('be + nacionalidad')",
     "body_es": "Para el país SIEMPRE usa 'from': 'I'm from Mexico.' / 'Kenji is from Japan.' Para la nacionalidad NO se usa 'from' ni 'a/an': 'I'm Mexican.' / 'Kenji is Japanese.' Además, los adjetivos de nacionalidad en inglés son invariables: nunca llevan género ni plural ('They are Colombian', nunca '*Colombians' como adjetivo)."
    },
    {
     "subtitle_es": "2. Idiomas con 'speak' (sin artículo 'the')",
     "body_es": "Para indicar los idiomas que hablas usa 'I speak…' o 'We speak…' directamente antes del idioma, sin el artículo 'the': 'I speak Spanish and English.' Nunca digas '*I am speak Spanish' ni '*I speak the English'."
    },
    {
     "subtitle_es": "3. Mayúscula obligatoria (diferencia clave con el español)",
     "body_es": "En español escribimos 'mexicano' y 'español' en minúscula, pero en inglés TODOS los países, nacionalidades e idiomas llevan mayúscula inicial siempre: 'Mexico / Mexican', 'Spain / Spanish', 'Brazil / Brazilian', 'Canada / Canadian', 'Japan / Japanese', 'France / French', 'English'."
    }
   ]
  },
  {
   "section_id": "A1-U02-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos naturales en contexto",
   "items": [
    {
     "en": "I'm from Colombia. I'm Colombian.",
     "es": "Soy de Colombia. Soy colombiano/a.",
     "note_es": "'from' va solo con el país; la nacionalidad va directa tras 'be'."
    },
    {
     "en": "Kenji is from Japan. He is Japanese.",
     "es": "Kenji es de Japón. Él es japonés.",
     "note_es": "Observa la mayúscula obligatoria en 'Japan' y 'Japanese'."
    },
    {
     "en": "I speak Spanish and a little English.",
     "es": "Hablo español y un poco de inglés.",
     "note_es": "'speak' va directo al idioma sin usar 'am' ni 'the'."
    },
    {
     "en": "Clara and Mateo are Mexican. They are from Guadalajara.",
     "es": "Clara y Mateo son mexicanos. Son de Guadalajara.",
     "note_es": "En plural el adjetivo 'Mexican' no lleva '-s'."
    },
    {
     "en": "Claire is French, and Marco is Italian.",
     "es": "Claire es francesa y Marco es italiano.",
     "note_es": "'French' e 'Italian' nombran tanto la nacionalidad como el idioma."
    }
   ]
  },
  {
   "section_id": "A1-U02-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: nacionalidades e idiomas en el seminario",
   "context_es": "Laura y Lucas conversan durante el descanso de una capacitación internacional en línea.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Laura",
     "en": "Hi, Lucas! You're from Brazil, right?",
     "es": "¡Hola, Lucas! Eres de Brasil, ¿verdad?"
    },
    {
     "speaker": "Lucas",
     "en": "Yes, I am. I'm Brazilian. I'm from Curitiba.",
     "es": "Sí, así es. Soy brasileño. Soy de Curitiba."
    },
    {
     "speaker": "Laura",
     "en": "Great! What languages do you speak?",
     "es": "¡Genial! ¿Qué idiomas hablas?"
    },
    {
     "speaker": "Lucas",
     "en": "I speak Portuguese, Spanish, and English. What is your nationality, Laura?",
     "es": "Hablo portugués, español e inglés. ¿Cuál es tu nacionalidad, Laura?"
    },
    {
     "speaker": "Laura",
     "en": "I'm Spanish. I'm from Valencia, and I speak Spanish and English.",
     "es": "Soy española. Soy de Valencia y hablo español e inglés."
    }
   ],
   "guided_observation_es": "Fíjate en tres contrastes del diálogo: (1) 'from Brazil' (país) frente a 'I'm Brazilian' (nacionalidad sin 'from'). (2) Todos los idiomas llevan mayúscula: Portuguese, Spanish, English. (3) 'I speak…' no lleva 'am' ni artículo 'the'."
  },
  {
   "section_id": "A1-U02-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: países, nacionalidades e idiomas",
   "exercises": [
    {
     "exercise_id": "A1-U02-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la opción correcta para indicar la nacionalidad de Kenji.",
     "prompt": "Kenji is from Japan. He is ___.",
     "options": [
      {
       "id": "a",
       "text": "Japan"
      },
      {
       "id": "b",
       "text": "from Japanese"
      },
      {
       "id": "c",
       "text": "Japanese"
      },
      {
       "id": "d",
       "text": "a Japanese"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Selecciona la oración escrita sin ningún error.",
     "prompt": "¿Cuál de las siguientes oraciones sobre idiomas es completamente correcta?",
     "options": [
      {
       "id": "a",
       "text": "I am speak Spanish and English."
      },
      {
       "id": "b",
       "text": "I speak Spain and England."
      },
      {
       "id": "c",
       "text": "I speak Spanish and English."
      },
      {
       "id": "d",
       "text": "I speak the Spanish and the English."
      }
     ],
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la nacionalidad correspondiente al país indicado.",
     "prompt": "Completa con la nacionalidad de Ana (1 palabra):",
     "stimulus": "Ana is from Mexico. She is ___.",
     "input_hint_es": "Escribe 1 palabra (recuerda usar mayúscula inicial).",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el nombre del país después de 'from'.",
     "prompt": "Completa con el país de origen de Lucas (1 palabra en inglés):",
     "stimulus": "Lucas is Brazilian. He is from ___.",
     "input_hint_es": "Escribe el nombre del país en inglés (1 palabra).",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para decir qué idiomas hablas.",
     "prompt": "Construye la oración correcta sobre idiomas:",
     "tokens": [
      "English.",
      "speak",
      "and",
      "I",
      "Spanish"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L01-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada país con su nacionalidad exacta en inglés.",
     "prompt": "Relaciona país y nacionalidad:",
     "left_items": [
      {
       "id": "L1",
       "text": "Mexico"
      },
      {
       "id": "L2",
       "text": "Spain"
      },
      {
       "id": "L3",
       "text": "Brazil"
      },
      {
       "id": "L4",
       "text": "Canada"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Spanish"
      },
      {
       "id": "R2",
       "text": "Canadian"
      },
      {
       "id": "R3",
       "text": "Mexican"
      },
      {
       "id": "R4",
       "text": "Brazilian"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U02-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: tu ficha de nacionalidad e idiomas",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 3 a 4 oraciones sobre tu origen, tu nacionalidad y los idiomas que hablas (puedes usar tus datos reales o ficticios). Luego léelas en voz alta evitando añadir una 'e' antes de 'Spanish' y 'speak'.",
   "required_elements_es": [
    "Tu país y ciudad con 'I'm from…'.",
    "Tu nacionalidad directa con 'I'm…' (sin 'from').",
    "Los idiomas que hablas con 'I speak…'.",
    "Mayúscula inicial en todos los países, nacionalidades e idiomas."
   ],
   "model_response_en": "Hello! My name is Diana. I'm from Bogotá, Colombia. I'm Colombian, and I speak Spanish and English.",
   "model_response_es": "¡Hola! Mi nombre es Diana. Soy de Bogotá, Colombia. Soy colombiana y hablo español e inglés.",
   "self_assessment_checklist_es": [
    "¿Usé 'from' antes del país y lo omití antes de la nacionalidad?",
    "¿Escribí en mayúscula todos los países, nacionalidades e idiomas?",
    "¿Evité escribir '*I am speak' y '*the English'?"
   ]
  },
  {
   "section_id": "A1-U02-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "País lleva 'from' ('I'm from Japan'); nacionalidad va directa tras 'be' ('I'm Japanese').",
    "Los idiomas se usan con 'speak' sin 'be' ni artículo 'the' ('I speak Spanish and English.').",
    "En inglés los países, nacionalidades e idiomas siempre empiezan con mayúscula."
   ],
   "reflection_prompt_es": "¿Qué par país-nacionalidad te costó recordar más hoy? Repásalo en voz alta dos veces.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U02-L01-01",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A1-02-01",
     "linked_exercise_id": "A1-U02-L01-EX01",
     "rationale_es": "Diferenciar país de origen con 'from' y adjetivo de nacionalidad sin 'from'."
    },
    {
     "review_item_id": "REV-A1-U02-L01-02",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A1-02-02",
     "linked_exercise_id": "A1-U02-L01-EX02",
     "rationale_es": "Uso correcto de 'speak' con idiomas y regla de mayúscula obligatoria."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000120201'::uuid,
    'A1-U02-L02',
    1,
    'published',
    'Age & Numbers 0–100 with be',
    'Edad y números del 0 al 100 con be',
    'Domina cómo preguntar y decir la edad usando el verbo be (nunca have), escribe y pronuncia los números del 0 al 100 diferenciando -teen de -ty, y dicta números de teléfono con claridad.',
    18,
    $json${
 "prerequisites": [
  "A1-U02-L01"
 ],
 "learning_objectives": [
  "Preguntar y responder la edad en todas las personas usando 'How old + be + sujeto?' y 'sujeto + be + número (+ years old)'.",
  "Comprender y escribir números del 0 al 100 prestando atención a formas irregulares (forty, fifty, eighty) y al contraste -teen vs. -ty.",
  "Leer números telefónicos dígito por dígito usando 'oh' o 'zero' para el 0."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios objetivos sobre edad con be y números 0–100.",
  "Redacta 4 oraciones indicando su edad y la de dos adultos más sin usar el verbo 'have'."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-02",
  "GRM-A1-03"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "function_tags": [
  "FUN-A1-02"
 ],
 "pronunciation_tags": [
  "PRO-A1-02"
 ],
 "sections": [
  {
   "section_id": "A1-U02-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Decir y preguntar edades usando el verbo 'be' (evitando el error '*I have 28 years').",
    "Distinguir con precisión números en '-teen' (13–19) y decenas en '-ty' (20–90) hasta 100.",
    "Dictar y comprender números telefónicos en inglés (nota US 'cell phone' / UK 'mobile phone')."
   ]
  },
  {
   "section_id": "A1-U02-L02-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: confirmar edad y número de teléfono en un registro",
   "body_es": "Al inscribirte en un curso o en una clínica internacional, te preguntan tu edad, tu número de teléfono celular y el número de tu apartamento o habitación. Dominar el verbo 'be' para la edad y diferenciar 'thirteen' de 'thirty' evita malentendidos inmediatos."
  },
  {
   "section_id": "A1-U02-L02-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Edad, números 0–100 y teléfono",
   "vocab_refs": [
    "VOC-A1-02-07",
    "VOC-A1-02-08",
    "VOC-A1-02-09",
    "VOC-A1-02-10",
    "VOC-A1-02-11"
   ],
   "pronunciation_tip_es": "Foco crítico (PRO-A1-02): Para que nadie confunda 13 con 30 o 15 con 50, carga el acento al FINAL en los '-teen' (thirTEEN, fourTEEN, fifTEEN) y al PRINCIPIO en los '-ty' (THIRty, FORty, FIFty). En teléfonos, el 0 suele decirse 'oh' (/oʊ/)."
  },
  {
   "section_id": "A1-U02-L02-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "La edad con be, números 0–100 y teléfonos",
   "blocks": [
    {
     "subtitle_es": "1. La edad en inglés siempre usa el verbo 'be' (nunca 'have')",
     "body_es": "En español decimos 'Tengo 28 años', pero en inglés la edad se expresa SIEMPRE con 'be': 'I'm 28.' o 'I'm 28 years old.' Para preguntar usa 'How old + am/is/are + sujeto?': 'How old are you?' / 'How old is Sofia?'. Atención: puedes decir 'I'm 28' (corto) o 'I'm 28 years old' (completo), pero NUNCA '*I'm 28 years' ni '*I have 28 years'."
    },
    {
     "subtitle_es": "2. Números del 0 al 100 y ortografía clave",
     "body_es": "0–12: zero (oh), one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve. 13–19 (-teen): thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen. Decenas (-ty): twenty (20), thirty (30), forty (40 — sin 'u'), fifty (50), sixty (60), seventy (70), eighty (80), ninety (90), one hundred (100). Los números compuestos llevan guion al escribirlos con letra: twenty-four (24), thirty-seven (37)."
    },
    {
     "subtitle_es": "3. Números de teléfono (nota US / UK)",
     "body_es": "En inglés los números de teléfono se leen dígito por dígito (por ejemplo, 555-0148 → 'five-five-five, oh-one-four-eight'). En EE. UU. decimos 'cell phone number' y en Reino Unido 'mobile phone number' o 'mobile number'."
    }
   ]
  },
  {
   "section_id": "A1-U02-L02-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contexto",
   "items": [
    {
     "en": "How old are you? — I'm 28 years old.",
     "es": "¿Cuántos años tienes? — Tengo 28 años.",
     "note_es": "Pregunta con 'How old + be' y respuesta con 'be'."
    },
    {
     "en": "Sofia is 29, and her brother is 34.",
     "es": "Sofía tiene 29 y su hermano tiene 34.",
     "note_es": "Forma corta muy natural al hablar (sin repetir 'years old')."
    },
    {
     "en": "My manager is forty years old, not fourteen.",
     "es": "Mi gerente tiene cuarenta años, no catorce.",
     "note_es": "'forty' se escribe sin 'u'; acento en FOR-ty vs. four-TEEN."
    },
    {
     "en": "We are 25 students in this online group.",
     "es": "Somos 25 estudiantes en este grupo en línea.",
     "note_es": "25 escrito con letras: 'twenty-five'."
    },
    {
     "en": "My cell phone number is 555-0192 (five-five-five, oh-one-nine-two).",
     "es": "Mi número de celular es 555-0192.",
     "note_es": "En teléfonos, 0 se lee comúnmente 'oh' o 'zero'."
    }
   ]
  },
  {
   "section_id": "A1-U02-L02-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: verificando edad y teléfono",
   "context_es": "Paula confirma los datos de inscripción de su nuevo compañero Martín por teléfono.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Paula",
     "en": "Thanks, Martín. Now, how old are you?",
     "es": "Gracias, Martín. Ahora, ¿cuántos años tienes?"
    },
    {
     "speaker": "Martín",
     "en": "I'm 31 years old.",
     "es": "Tengo 31 años."
    },
    {
     "speaker": "Paula",
     "en": "Great. And what is your cell phone number?",
     "es": "Genial. ¿Y cuál es tu número de celular?"
    },
    {
     "speaker": "Martín",
     "en": "It's 555-0146. That's five-five-five, oh-one-four-six.",
     "es": "Es 555-0146. Cinco-cinco-cinco, cero-uno-cuatro-seis."
    },
    {
     "speaker": "Paula",
     "en": "Got it, 555-0146. Is your roommate in the class, too? How old is he?",
     "es": "Anotado, 555-0146. ¿Tu compañero de piso también está en la clase? ¿Cuántos años tiene?"
    },
    {
     "speaker": "Martín",
     "en": "Yes, he is. He's 40.",
     "es": "Sí, lo está. Tiene 40."
    }
   ],
   "guided_observation_es": "Observa que tanto Paula ('How old are you?', 'How old is he?') como Martín ('I'm 31 years old', 'He's 40') usan exclusivamente el verbo 'be', jamás 'have'. Además, Martín dice 'oh' para el cero en el número telefónico."
  },
  {
   "section_id": "A1-U02-L02-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: edad con be y números 0–100",
   "exercises": [
    {
     "exercise_id": "A1-U02-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma gramaticalmente correcta para decir tu edad.",
     "prompt": "Quieres decir en inglés que tienes 28 años. ¿Qué oración es correcta?",
     "options": [
      {
       "id": "a",
       "text": "I have 28 years."
      },
      {
       "id": "b",
       "text": "I am 28 years."
      },
      {
       "id": "c",
       "text": "I'm 28 years old."
      },
      {
       "id": "d",
       "text": "I have 28 years old."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la pregunta de edad con la palabra que falta.",
     "prompt": "Completa la pregunta para saber la edad de alguien (1 palabra):",
     "stimulus": "___ old are you? — I'm 34.",
     "input_hint_es": "Escribe 1 palabra interrogativa en inglés.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-03"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Escribe el número 40 con letras en inglés (cuida la ortografía).",
     "prompt": "Completa escribiendo el número 40 en palabras:",
     "stimulus": "Clara is ___ (40) years old.",
     "input_hint_es": "Escribe 1 palabra en inglés para el número 40.",
     "skill_tags": [
      "vocabulary",
      "writing"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L02-EX04",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar la edad de una tercera persona.",
     "prompt": "Forma la pregunta '¿Cuántos años tiene tu hermano?':",
     "tokens": [
      "brother?",
      "old",
      "your",
      "How",
      "is"
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-02",
      "GRM-A1-03"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L02-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error típico del español reescribiendo la oración con el verbo correcto.",
     "prompt": "Corrige esta oración sobre la edad (usa 'be' en lugar de 'have'):",
     "stimulus": "I have 32 years.",
     "input_hint_es": "Escribe la oración completa corregida (puedes usar forma corta o 'years old').",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L02-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde con una oración completa usando el pronombre sujeto 'She' y la edad indicada.",
     "prompt": "Responde sobre Sofia usando el número 29:",
     "stimulus": "How old is Sofia? (29) — ___",
     "input_hint_es": "Formato: 'She's 29.' o 'She is 29 years old.'",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U02-L02-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: edades y teléfono de contacto",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones usando datos ficticios o reales: tu edad, la edad de dos amigos o colegas adultos (escribiendo al menos un número entre 20 y 99 con letras) y un número de teléfono celular ficticio. Luego lee tus números en voz alta cuidando el acento en -ty.",
   "required_elements_es": [
    "Tu edad usando 'I'm…' (nunca 'have').",
    "La edad de dos personas más con 'He's…' / 'She's…'.",
    "Al menos un número escrito en letras (por ejemplo, thirty-five o forty-two).",
    "Un número de contacto con 'My cell phone number is…'."
   ],
   "model_response_en": "I'm 29 years old. My colleague Ana is thirty-four, and my friend Luis is forty-two. My cell phone number is 555-0183.",
   "model_response_es": "Tengo 29 años. Mi colega Ana tiene treinta y cuatro y mi amigo Luis tiene cuarenta y dos. Mi número de celular es 555-0183.",
   "self_assessment_checklist_es": [
    "¿Usé el verbo 'be' (am/is/are) en todas las edades y evité 'have'?",
    "¿Escribí 'years old' completo o lo omití por completo (sin dejar '*years' solo)?",
    "¿Revisé la ortografía del número escrito en palabras (forty sin 'u', guion en compuestos)?"
   ]
  },
  {
   "section_id": "A1-U02-L02-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Para la edad usa SIEMPRE el verbo be: 'How old are you?' → 'I'm 28 (years old).'",
    "Diferencia el acento de -TEEN (thirTEEN, fifTEEN) frente a -TY (THIRty, FIFty) y recuerda 'forty' sin 'u'.",
    "Los números de teléfono se leen dígito por dígito; el 0 suele pronunciarse 'oh'."
   ],
   "reflection_prompt_es": "¿Puedes decir en voz alta sin dudar tu edad y las decenas 20, 30, 40, 50, 60, 70, 80, 90 y 100?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U02-L02-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-02",
     "linked_exercise_id": "A1-U02-L02-EX01",
     "rationale_es": "Expresar la edad con el verbo 'be' evitando el calco del español con 'have'."
    },
    {
     "review_item_id": "REV-A1-U02-L02-02",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A1-02-10",
     "linked_exercise_id": "A1-U02-L02-EX03",
     "rationale_es": "Ortografía correcta de las decenas (-ty) y distinción frente a los números -teen."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000120301'::uuid,
    'A1-U02-L03',
    1,
    'published',
    'Possessive Adjectives & Third-Party Details',
    'Adjetivos posesivos y datos de terceros (my, your, his, her, our, their)',
    'Aprende a usar my, your, his, her, its, our y their para hablar de tus datos y los de otras personas sin confundir el género del poseedor ni pluralizar el posesivo.',
    18,
    $json${
 "prerequisites": [
  "A1-U02-L02"
 ],
 "learning_objectives": [
  "Seleccionar correctamente my, your, his, her, its, our y their según el poseedor.",
  "Evitar la confusión entre 'his' (de él) y 'her' (de ella) cuando el sustantivo en español tiene género distinto.",
  "Formular preguntas sobre datos personales de otras personas usando 'What's his/her/their…?'."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios objetivos sobre adjetivos posesivos.",
  "Redacta un párrafo de 4 a 5 oraciones presentando los datos personales de dos compañeros usando his, her, our y their."
 ],
 "skill_tags": [
  "grammar",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-02",
  "GRM-A1-03",
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "function_tags": [
  "FUN-A1-02"
 ],
 "pronunciation_tags": [
  "PRO-A1-02"
 ],
 "sections": [
  {
   "section_id": "A1-U02-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Usar los adjetivos posesivos (my, your, his, her, its, our, their) antes de cualquier sustantivo.",
    "Elegir 'his' o 'her' según quién posee el dato, nunca según el género de la palabra en español.",
    "Recordar que los adjetivos posesivos en inglés nunca llevan '-s' en plural."
   ]
  },
  {
   "section_id": "A1-U02-L03-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: compartir un directorio de equipo internacional",
   "body_es": "En un grupo de estudio o proyecto internacional no solo das tus propios datos ('my email'), también compartes la información de tus compañeros ('his phone number', 'her last name', 'their city', 'our group'). En español usamos 'su' para casi todo; en inglés debes distinguir siempre quién es el poseedor."
  },
  {
   "section_id": "A1-U02-L03-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Cómo funcionan los adjetivos posesivos en inglés",
   "blocks": [
    {
     "subtitle_es": "1. Tabla de correspondencia sujeto → adjetivo posesivo",
     "body_es": "I → my (mi/mis) · you → your (tu/tus/su de usted o ustedes) · he → his (su/sus de él) · she → her (su/sus de ella) · it → its (su/sus de una cosa, país o empresa — sin apóstrofo) · we → our (nuestro/a/os/as) · they → their (su/sus de ellos o ellas). Siempre van ANTES del sustantivo: 'my email', 'her age', 'their address'."
    },
    {
     "subtitle_es": "2. Regla de oro para 'his' vs. 'her'",
     "body_es": "El posesivo concuerda con la PERSONA que posee, NO con la cosa poseída. Aunque 'dirección' es femenino en español, si el dueño es Carlos (hombre) decimos 'his address' ('su dirección de él'). Y aunque 'teléfono' es masculino en español, si la dueña es Marta (mujer) decimos 'her phone number' ('su teléfono de ella')."
    },
    {
     "subtitle_es": "3. Sin plural '-s' y sin confundir 'its' con 'it's'",
     "body_es": "Los adjetivos posesivos en inglés son invariables: 'our classes' (nunca '*ours classes'), 'my friends' (nunca '*mys friends'). Además, distingue 'its' (posesivo: 'The academy is online; its classes are flexible') de 'it's' (= 'it is': 'It's a great course')."
    }
   ]
  },
  {
   "section_id": "A1-U02-L03-S04",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contexto",
   "items": [
    {
     "en": "My first name is Elena, and my email is elena@mail.com.",
     "es": "Mi nombre es Elena y mi correo es elena@mail.com.",
     "note_es": "I → my (para singular y plural por igual)."
    },
    {
     "en": "This is Carlos. His nationality is Mexican, and his address is in Monterrey.",
     "es": "Este es Carlos. Su nacionalidad es mexicana y su dirección está en Monterrey.",
     "note_es": "'his' porque el poseedor es Carlos (he), aunque 'dirección' sea femenino en español."
    },
    {
     "en": "This is Marta. Her phone number is 555-0142.",
     "es": "Esta es Marta. Su número de teléfono es 555-0142.",
     "note_es": "'her' porque la poseedora es Marta (she)."
    },
    {
     "en": "We are in Group B. Our classes are online.",
     "es": "Estamos en el Grupo B. Nuestras clases son en línea.",
     "note_es": "'our' no lleva '-s' aunque 'classes' sea plural."
    },
    {
     "en": "Kenji and Yuki are Japanese. Their city is Osaka.",
     "es": "Kenji y Yuki son japoneses. Su ciudad es Osaka.",
     "note_es": "'they' → 'their' para dos o más personas."
    }
   ]
  },
  {
   "section_id": "A1-U02-L03-S05",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: actualizando la lista de contactos del grupo",
   "context_es": "Elena y David revisan la lista de participantes de su grupo de estudio internacional.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Elena",
     "en": "David, do you have Sofia's contact info? What is her email address?",
     "es": "David, ¿tienes los datos de contacto de Sofía? ¿Cuál es su dirección de correo?"
    },
    {
     "speaker": "David",
     "en": "Yes. Her email address is sofia.lopez@mail.com, and her cell phone is 555-0129.",
     "es": "Sí. Su correo es sofia.lopez@mail.com y su celular es 555-0129."
    },
    {
     "speaker": "Elena",
     "en": "Thanks! And what about Carlos? What is his nationality?",
     "es": "¡Gracias! ¿Y Carlos? ¿Cuál es su nacionalidad?"
    },
    {
     "speaker": "David",
     "en": "He's Chilean. His city is Valparaíso.",
     "es": "Es chileno. Su ciudad es Valparaíso."
    },
    {
     "speaker": "Elena",
     "en": "Great. And Kenji and Yuki? Are their emails on the list?",
     "es": "Genial. ¿Y Kenji y Yuki? ¿Están sus correos en la lista?"
    },
    {
     "speaker": "David",
     "en": "Yes, they are! Our group list is complete now.",
     "es": "¡Sí, lo están! Nuestra lista de grupo ya está completa."
    }
   ],
   "guided_observation_es": "Fíjate cómo cambia el posesivo según de quién hablan: 'her email' (Sofía), 'his nationality / his city' (Carlos), 'their emails' (Kenji y Yuki) y 'Our group list' (Elena y David juntos)."
  },
  {
   "section_id": "A1-U02-L03-S06",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: adjetivos posesivos",
   "exercises": [
    {
     "exercise_id": "A1-U02-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige el adjetivo posesivo correcto referido a Carlos.",
     "prompt": "This is Carlos. ___ email address is carlos.ruiz@mail.com.",
     "options": [
      {
       "id": "a",
       "text": "Her"
      },
      {
       "id": "b",
       "text": "He"
      },
      {
       "id": "c",
       "text": "His"
      },
      {
       "id": "d",
       "text": "Their"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L03-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta del posesivo para 'Elena and I' con un sustantivo plural.",
     "prompt": "Elena and I are in Group B. ___ classes are on Tuesday and Thursday.",
     "options": [
      {
       "id": "a",
       "text": "Ours"
      },
      {
       "id": "b",
       "text": "Our"
      },
      {
       "id": "c",
       "text": "We"
      },
      {
       "id": "d",
       "text": "Your"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el adjetivo posesivo adecuado para Marta.",
     "prompt": "Completa con el posesivo correspondiente a 'Marta' (1 palabra):",
     "stimulus": "Marta is from Chile. ___ phone number is 555-0142.",
     "input_hint_es": "Escribe 1 palabra en inglés.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L03-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el adjetivo posesivo para dos personas (Kenji and Yuki).",
     "prompt": "Completa con el posesivo correspondiente a 'Kenji and Yuki' (1 palabra):",
     "stimulus": "Kenji and Yuki are Japanese. ___ city is Osaka.",
     "input_hint_es": "Escribe 1 palabra en inglés.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L03-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar el correo electrónico de ella.",
     "prompt": "Forma la pregunta correctamente:",
     "tokens": [
      "address?",
      "is",
      "What",
      "email",
      "her"
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-03",
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L03-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada pronombre sujeto con su adjetivo posesivo correspondiente.",
     "prompt": "Relaciona pronombre sujeto y posesivo:",
     "left_items": [
      {
       "id": "L1",
       "text": "I"
      },
      {
       "id": "L2",
       "text": "he"
      },
      {
       "id": "L3",
       "text": "she"
      },
      {
       "id": "L4",
       "text": "they"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "his"
      },
      {
       "id": "R2",
       "text": "their"
      },
      {
       "id": "R3",
       "text": "my"
      },
      {
       "id": "R4",
       "text": "her"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U02-L03-S07",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: presenta los datos de tu equipo de estudio",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 a 5 oraciones presentando a un compañero (hombre), una compañera (mujer) y al grupo completo usando my, his, her, our y their (usa datos ficticios de ciudad, edad, nacionalidad o correo).",
   "required_elements_es": [
    "Al menos una frase con 'his' referida a un hombre.",
    "Al menos una frase con 'her' referida a una mujer.",
    "Al menos una frase con 'our' o 'their' (sin añadir '-s').",
    "Uso correcto del verbo 'be' para la edad o la nacionalidad."
   ],
   "model_response_en": "My study group is international. This is Bruno; he is 32, and his city is São Paulo. This is Claire; she is French, and her email is claire@campus.org. Our classes are on Monday, and their notes are very clear.",
   "model_response_es": "Mi grupo de estudio es internacional. Este es Bruno; tiene 32 años y su ciudad es São Paulo. Esta es Claire; es francesa y su correo es claire@campus.org. Nuestras clases son los lunes y sus apuntes son muy claros.",
   "self_assessment_checklist_es": [
    "¿Elegí 'his' para el hombre y 'her' para la mujer sin guiarme por el género de la palabra en español?",
    "¿Evité pluralizar los posesivos (escribí 'our classes', no '*ours classes')?",
    "¿Puse cada posesivo justo antes del sustantivo correspondiente?"
   ]
  },
  {
   "section_id": "A1-U02-L03-S08",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "my, your, his, her, its, our, their concuerdan con el POSEEDOR, nunca con el objeto poseído.",
    "Nunca llevan '-s' en plural ('our emails', 'their phone numbers').",
    "No confundas 'its' (posesivo) con 'it's' (it is)."
   ],
   "reflection_prompt_es": "¿Cuándo dudas todavía entre 'his' y 'her'? Crea mentalmente dos ejemplos con colegas tuyos.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U02-L03-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-05",
     "linked_exercise_id": "A1-U02-L03-EX01",
     "rationale_es": "Concordancia de los posesivos de tercera persona con el poseedor y no con el sustantivo."
    },
    {
     "review_item_id": "REV-A1-U02-L03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-05",
     "linked_exercise_id": "A1-U02-L03-EX02",
     "rationale_es": "Invariabilidad en plural de los adjetivos posesivos en inglés."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000120401'::uuid,
    'A1-U02-L04',
    1,
    'published',
    'Registration Forms, Spelling & Contact Details',
    'Formularios de registro, deletreo y datos de contacto',
    'Lee una tarjeta real de inscripción en inglés, extrae datos exactos (apellido, edad, nacionalidad, correo, código postal) y practica un guion de recepción con deletreo.',
    18,
    $json${
 "prerequisites": [
  "A1-U02-L03"
 ],
 "learning_objectives": [
  "Localizar datos específicos en un formulario de inscripción en inglés (60–85 palabras) reconociendo equivalentes US/UK.",
  "Verificar afirmaciones verdaderas y falsas contrastando la evidencia exacta del texto.",
  "Seguir un guion de registro en recepción con deletreo de apellido, lectura de correo ('at' / 'dot') y número de teléfono."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión de formulario y guion de recepción.",
  "Completa una ficha de registro propia en inglés y ensaya el deletreo en voz alta de su apellido."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-02",
  "GRM-A1-03",
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "function_tags": [
  "FUN-A1-02"
 ],
 "pronunciation_tags": [
  "PRO-A1-02"
 ],
 "sections": [
  {
   "section_id": "A1-U02-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer formularios y fichas de contacto en inglés localizando cada dato sin perderte.",
    "Reconocer etiquetas equivalentes de EE. UU. y Reino Unido (last name / surname, zip code / postcode, cell phone / mobile).",
    "Seguir un intercambio de recepción con deletreo letra por letra y lectura de correo electrónico."
   ]
  },
  {
   "section_id": "A1-U02-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura de formularios: busca las etiquetas de campo",
   "body_es": "En un formulario internacional no necesitas leer todo de corrido para encontrar un dato. Primero ubica la etiqueta ('Last name / Surname', 'Age', 'Nationality', 'Email address', 'Zip code / Postcode') y luego verifica cuidadosamente los números y negaciones ('is not')."
  },
  {
   "section_id": "A1-U02-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Ficha de inscripción al curso internacional",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "A1",
    "level_rationale": "Formulario estructurado y perfil breve con vocabulario de VOC-A1-02, verbo be, posesivos (her/his) y negación simple; vocabulario nuevo controlado en glosario.",
    "word_count": 73,
    "new_vocabulary_count": 3,
    "comprehension_objectives": [
     "Extraer apellido, edad, nacionalidad, idiomas, correo, celular y código postal de una ficha de registro.",
     "Distinguir la información del participante frente a la de su contacto de emergencia."
    ]
   },
   "passage_title_en": "International English Course — Registration Card",
   "passage_en": "Participant Details:\nFirst name: Sofia | Last name (UK: surname): Vargas\nAge: 31 | Nationality: Colombian | City: Bogotá\nLanguages: Spanish and English\nEmail address: sofia.vargas@campus.org\nCell phone (UK: mobile): 555-0194 | Zip code (UK: postcode): 110111\n\nProfile Note:\nSofia is 31 years old. She is Colombian, and her city is Bogotá. She speaks Spanish and English. Her emergency contact is her brother, Diego Vargas. He is 35 years old. Diego is not a student in this course.",
   "glossary_es": [
    {
     "en": "registration card",
     "es": "ficha / tarjeta de inscripción"
    },
    {
     "en": "emergency contact",
     "es": "contacto de emergencia"
    },
    {
     "en": "fill out a form (UK: fill in a form)",
     "es": "llenar / completar un formulario"
    }
   ]
  },
  {
   "section_id": "A1-U02-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de recepción: deletreo y confirmación de contacto (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la vista de texto, lee este guion en voz alta pronunciando cada letra del apellido con claridad. En la fase de audio se añadirá la grabación en inglés estadounidense claro (~95 palabras/minuto).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 95,
    "speakers": [
     "Receptionist (female, US)",
     "Guest (male, international clear)"
    ]
   },
   "transcript_en": "Receptionist: Good afternoon! Welcome to Westbridge Hotel. What is your full name, please?\nGuest: Hello! My name is Marco Silva.\nReceptionist: How do you spell your last name?\nGuest: S-I-L-V-A.\nReceptionist: Thank you, Mr. Silva. How old are you, and what is your nationality?\nGuest: I'm 27 years old, and I'm Brazilian.\nReceptionist: Great. What is your email address and cell phone number?\nGuest: My email is marco.silva at mail dot com, and my cell phone is 555-0138.",
   "pronunciation_reading_cue_es": "Al practicar en voz alta, cuida la 'I' en S-I-L-V-A (/aɪ/, nunca /i/), la 'V' con roce suave labio-diente (/viː/) y lee 555-0138 como 'five-five-five, oh-one-three-eight'."
  },
  {
   "section_id": "A1-U02-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de comprensión de formulario y recepción",
   "exercises": [
    {
     "exercise_id": "A1-U02-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la ficha de inscripción de Sofia Vargas.",
     "prompt": "¿Cuál es la nacionalidad de Sofia y qué idiomas habla?",
     "options": [
      {
       "id": "a",
       "text": "She is Mexican, and she speaks Spanish."
      },
      {
       "id": "b",
       "text": "She is Colombian, and she speaks Spanish and English."
      },
      {
       "id": "c",
       "text": "She is Brazilian, and she speaks Portuguese and English."
      },
      {
       "id": "d",
       "text": "She is Spanish, and she speaks Spanish and French."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la ficha de inscripción de Sofia Vargas.",
     "prompt": "¿Cuántos años tiene Sofia?",
     "options": [
      {
       "id": "a",
       "text": "She is 27 years old."
      },
      {
       "id": "b",
       "text": "She is 35 years old."
      },
      {
       "id": "c",
       "text": "She is 31 years old."
      },
      {
       "id": "d",
       "text": "She is 38 years old."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según la ficha de inscripción.",
     "prompt": "Diego Vargas is a student in this course.",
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
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según la ficha de inscripción.",
     "prompt": "Sofia's email address is sofia.vargas@campus.org.",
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
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada campo del formulario con el dato exacto de Sofia.",
     "prompt": "Relaciona etiqueta de formulario y valor según la lectura:",
     "left_items": [
      {
       "id": "L1",
       "text": "Last name (surname)"
      },
      {
       "id": "L2",
       "text": "Nationality"
      },
      {
       "id": "L3",
       "text": "Cell phone (mobile)"
      },
      {
       "id": "L4",
       "text": "Zip code (postcode)"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Colombian"
      },
      {
       "id": "R2",
       "text": "110111"
      },
      {
       "id": "R3",
       "text": "Vargas"
      },
      {
       "id": "R4",
       "text": "555-0194"
      }
     ],
     "skill_tags": [
      "reading",
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L04-EX06",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la edad de Marco según el guion de recepción del hotel.",
     "prompt": "Escribe la edad de Marco según el guion de recepción (en cifras o en palabras):",
     "stimulus": "Marco Silva is from Brazil, and he is ___ years old.",
     "input_hint_es": "Escribe el número que menciona Marco en el guion.",
     "skill_tags": [
      "reading",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-02"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U02-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: completa tu propia tarjeta de registro",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Redacta una ficha de registro ficticia o real con 6 campos en inglés (First name, Last name, Age, Nationality, Email address, Cell phone) y escribe debajo 2 oraciones completas presentándote. Luego deletrea tu apellido en voz alta letra por letra.",
   "required_elements_es": [
    "Campos etiquetados correctamente en inglés (First name, Last name, Age, Nationality, Email address, Cell phone).",
    "Al menos 2 oraciones completas usando 'be' para edad y nacionalidad.",
    "Práctica en voz alta leyendo el correo con 'at' y 'dot' y deletreando el apellido."
   ],
   "model_response_en": "First name: Gabriel | Last name: Mendoza | Age: 33 | Nationality: Peruvian | Email address: gabriel.mendoza@mail.com | Cell phone: 555-0157.\nMy name is Gabriel Mendoza. I'm 33 years old, and I'm Peruvian.",
   "model_response_es": "Nombre: Gabriel | Apellido: Mendoza | Edad: 33 | Nacionalidad: Peruano | Correo: gabriel.mendoza@mail.com | Celular: 555-0157.\nMi nombre es Gabriel Mendoza. Tengo 33 años y soy peruano.",
   "self_assessment_checklist_es": [
    "¿Escribí mi nacionalidad con mayúscula inicial?",
    "¿Usé 'I'm… years old' (sin 'have') en la nota de perfil?",
    "¿Practiqué decir 'at' (@), 'dot' (.) y deletrear mi apellido en voz alta?"
   ]
  },
  {
   "section_id": "A1-U02-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Conocer los campos US y sus equivalentes UK (last name/surname, cell phone/mobile, zip code/postcode) te permite completar cualquier formulario internacional.",
    "En comprensión lectora verifica siempre a quién pertenece cada dato (por ejemplo, Sofia 31 vs. su hermano Diego 35).",
    "En el deletreo de correos recuerda siempre 'at' (@) y 'dot' (.)."
   ],
   "reflection_prompt_es": "¿Qué letras de tu propio nombre o apellido te resultan más difíciles de pronunciar al deletrear en inglés?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U02-L04-01",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A1-02-13",
     "linked_exercise_id": "A1-U02-L04-EX05",
     "rationale_es": "Identificar campos estándar de formularios de registro y sus equivalentes US/UK."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000120501'::uuid,
    'A1-U02-L05',
    1,
    'published',
    'Integration: International Course Registration',
    'Integración: registro en un curso internacional',
    'Integra todo lo aprendido en A1-U02: deletreo de nombres con pares conflictivos del alfabeto, lectura de correos, variantes US/UK de contacto y redacción de un perfil personal completo.',
    20,
    $json${
 "prerequisites": [
  "A1-U02-L04"
 ],
 "learning_objectives": [
  "Pedir y dar deletreo de nombres y apellidos con 'How do you spell…?' controlando los pares A/E/I, G/J, B/V y Z (zee/zed).",
  "Dictar direcciones de correo electrónico y números telefónicos con claridad usando 'at', 'dot' y 'oh'.",
  "Combinar nacionalidades, idiomas, edades con be y adjetivos posesivos en un registro completo y un perfil escrito guiado."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de cierre de unidad.",
  "Redacta un perfil personal y de contacto (45–55 palabras) cumpliendo los 5 criterios de la rúbrica de autoevaluación."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-02",
  "GRM-A1-03",
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "function_tags": [
  "FUN-A1-02"
 ],
 "pronunciation_tags": [
  "PRO-A1-02"
 ],
 "sections": [
  {
   "section_id": "A1-U02-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Dominar el vocabulario completo de formularios y contacto en inglés US con sus variantes UK.",
    "Deletrear apellidos y leer correos electrónicos sin tropezar con las letras conflictivas del alfabeto.",
    "Integrar todos los contenidos de A1-U02 en un perfil adulto listo para la Evaluación de Unidad."
   ]
  },
  {
   "section_id": "A1-U02-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Vocabulario esencial de registro y deletreo",
   "vocab_refs": [
    "VOC-A1-02-12",
    "VOC-A1-02-13",
    "VOC-A1-02-14",
    "VOC-A1-02-15",
    "VOC-A1-02-16"
   ],
   "pronunciation_tip_es": "Pares conflictivos del alfabeto (PRO-A1-02): A (/eɪ/) · E (/iː/) · I (/aɪ/) · G (/dʒiː/) · J (/dʒeɪ/) · B (/biː/) · V (/viː/) · C (/siː/) · Z (/ziː/ 'zee' en US; /zed/ 'zed' en UK)."
  },
  {
   "section_id": "A1-U02-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Deletreo, correos, equivalentes US/UK y errores a evitar en A1-U02",
   "blocks": [
    {
     "subtitle_es": "1. Pedir deletreo y dictar correos electrónicos",
     "body_es": "Usa la pregunta fija 'How do you spell your last name?' (o 'How do you spell that?'). Para correos electrónicos lee '@' como 'at' y '.' como 'dot': 'mateo.ruiz@workmail.com' → 'mateo dot ruiz at workmail dot com'. Si hay dos letras o números iguales seguidos, puedes decir 'double' ('double L' en 'Valle')."
    },
    {
     "subtitle_es": "2. Equivalentes US (base del curso) vs. UK que verás en formularios",
     "body_es": "last name (US) = surname (UK) · cell phone (US) = mobile phone (UK) · zip code (US) = postcode (UK) · fill out a form (US) = fill in a form (UK) · letra Z: 'zee' (US) = 'zed' (UK). Todos son totalmente válidos y comprensibles a nivel internacional."
    },
    {
     "subtitle_es": "3. Los 5 errores clave que ya sabes evitar en A1-U02",
     "body_es": "(1) Edad con 'be', jamás 'have' ('I'm 36', no '*I have 36 years'). (2) País con 'from' vs. nacionalidad directa ('from Peru' / 'Peruvian'). (3) Mayúscula obligatoria en nacionalidades e idiomas ('Spanish, English'). (4) 'his' (de él) y 'her' (de ella) según el poseedor, y sin '-s' en plural ('our emails'). (5) Orden en preguntas: 'How old are you?', 'What is your phone number?', 'How do you spell your last name?'."
    }
   ]
  },
  {
   "section_id": "A1-U02-L05-S04",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: inscripción en la recepción del curso",
   "context_es": "Rachel registra a Mateo Ruiz en un programa internacional para adultos.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Rachel",
     "en": "Good morning! Let's complete your registration form. What is your first name and last name?",
     "es": "¡Buenos días! Completemos tu formulario de registro. ¿Cuál es tu nombre y apellido?"
    },
    {
     "speaker": "Mateo",
     "en": "My first name is Mateo, and my last name is Ruiz.",
     "es": "Mi nombre es Mateo y mi apellido es Ruiz."
    },
    {
     "speaker": "Rachel",
     "en": "How do you spell your last name?",
     "es": "¿Cómo se deletrea tu apellido?"
    },
    {
     "speaker": "Mateo",
     "en": "R-U-I-Z. That's Z as in 'zee' — or 'zed' in British English.",
     "es": "R-U-I-Z. Con Z ('zee', o 'zed' en inglés británico)."
    },
    {
     "speaker": "Rachel",
     "en": "Great! How old are you, Mateo, and what is your nationality?",
     "es": "¡Genial! ¿Cuántos años tienes, Mateo, y cuál es tu nacionalidad?"
    },
    {
     "speaker": "Mateo",
     "en": "I'm 36 years old. I'm Colombian, and I speak Spanish and English.",
     "es": "Tengo 36 años. Soy colombiano y hablo español e inglés."
    },
    {
     "speaker": "Rachel",
     "en": "And what is your email address and cell phone number?",
     "es": "¿Y cuál es tu dirección de correo y tu número de celular?"
    },
    {
     "speaker": "Mateo",
     "en": "My email is mateo.ruiz at workmail dot com, and my cell phone is 555-0170.",
     "es": "Mi correo es mateo.ruiz arroba workmail punto com, y mi celular es 555-0170."
    }
   ],
   "guided_observation_es": "Este diálogo integra los 4 objetivos de A1-U02: campos de formulario (first name, last name, email address, cell phone), deletreo con nota US/UK (zee/zed), edad con be, nacionalidad e idiomas, y preguntas abiertas."
  },
  {
   "section_id": "A1-U02-L05-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de toda la Unidad A1-U02",
   "exercises": [
    {
     "exercise_id": "A1-U02-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la pregunta correcta para pedir que alguien deletree su apellido.",
     "prompt": "Necesitas anotar el apellido de un colega sin errores. ¿Qué preguntas?",
     "options": [
      {
       "id": "a",
       "text": "What do you spell your last name?"
      },
      {
       "id": "b",
       "text": "How do you spell your last name?"
      },
      {
       "id": "c",
       "text": "How are you spell your last name?"
      },
      {
       "id": "d",
       "text": "Where do you spell your last name?"
      }
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-03"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la palabra en inglés usada para leer el símbolo '@' en un correo.",
     "prompt": "Escribe cómo se dice '@' al dictar esta dirección de correo (1 palabra):",
     "stimulus": "My email address is ana.gomez ___ mail dot com.",
     "input_hint_es": "Escribe 1 palabra en inglés para '@'.",
     "skill_tags": [
      "vocabulary",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar el número de teléfono de alguien.",
     "prompt": "Construye la pregunta correctamente:",
     "tokens": [
      "number?",
      "What",
      "phone",
      "your",
      "is"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A1-03",
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el adjetivo posesivo equivocado en la oración sobre Carlos.",
     "prompt": "Estamos hablando de Carlos (hombre). Reescribe la oración corrigiendo el posesivo:",
     "stimulus": "Her phone number is 555-0120.",
     "input_hint_es": "Reescribe la oración completa cambiando solo el posesivo incorrecto.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-05"
     ],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada expresión en inglés estadounidense (US) con su equivalente británico (UK).",
     "prompt": "Relaciona la variante US con su equivalente UK:",
     "left_items": [
      {
       "id": "L1",
       "text": "last name (US)"
      },
      {
       "id": "L2",
       "text": "cell phone (US)"
      },
      {
       "id": "L3",
       "text": "zip code (US)"
      },
      {
       "id": "L4",
       "text": "letter Z = zee (US)"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "mobile phone (UK)"
      },
      {
       "id": "R2",
       "text": "letter Z = zed (UK)"
      },
      {
       "id": "R3",
       "text": "surname (UK)"
      },
      {
       "id": "R4",
       "text": "postcode (UK)"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U02-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde con la palabra exacta en inglés que se usa para el punto ('.') en un correo electrónico.",
     "prompt": "¿Qué palabra en inglés se dice para el símbolo '.' en 'ana.gomez@mail.com'?",
     "stimulus": "Symbol '.' in an email address = ___",
     "input_hint_es": "Escribe 1 palabra en inglés.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U02-L05-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: perfil personal y contacto internacional",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 45–55 palabras): Redacta un perfil de registro para un curso internacional incluyendo tu nombre y apellido, edad, país y nacionalidad, idiomas, correo y teléfono ficticio, más 2 datos de un compañero usando 'his' o 'her'.\nParte B (Práctica oral autoguiada): Lee tu perfil en voz alta, deletrea tu apellido letra por letra y dicta tu correo usando 'at' y 'dot'.",
   "required_elements_es": [
    "Nombre y apellido ('My first name is… / My last name is…').",
    "Edad con verbo 'be' ('I'm… years old').",
    "País ('from…'), nacionalidad e idiomas con mayúscula inicial.",
    "Correo electrónico y número de teléfono celular (ficticios).",
    "Al menos 2 datos de una tercera persona usando 'his' o 'her'."
   ],
   "model_response_en": "My first name is Elena, and my last name is Morales. I'm 30 years old. I'm from Mexico, so I'm Mexican, and I speak Spanish and English. My email address is elena.morales@mail.com, and my cell phone is 555-0149. My colleague is Kenji; he is Japanese, and his email is kenji@mail.com.",
   "model_response_es": "Mi nombre es Elena y mi apellido es Morales. Tengo 30 años. Soy de México, así que soy mexicana, y hablo español e inglés. Mi correo es elena.morales@mail.com y mi celular es 555-0149. Mi colega es Kenji; es japonés y su correo es kenji@mail.com.",
   "rubric_self_assessment": [
    {
     "criterion_es": "Edad con verbo 'be'",
     "check_es": "Expresé la edad usando 'am / is / are' (nunca 'have') y sin dejar 'years' sin 'old'."
    },
    {
     "criterion_es": "País, nacionalidad e idiomas",
     "check_es": "Usé 'from' solo antes del país y escribí países, nacionalidades e idiomas con mayúscula."
    },
    {
     "criterion_es": "Adjetivos posesivos precisos",
     "check_es": "Usé 'my', 'his' o 'her' concordando con el poseedor y sin añadir '-s' en plural."
    },
    {
     "criterion_es": "Datos de contacto completos",
     "check_es": "Incluí correo electrónico y teléfono con etiquetas correctas en inglés."
    },
    {
     "criterion_es": "Práctica oral de deletreo y números",
     "check_es": "Deletreé mi apellido en voz alta y dicté mi correo usando 'at' y 'dot' y los números dígito a dígito."
    }
   ]
  },
  {
   "section_id": "A1-U02-L05-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de la Unidad A1-U02 y siguiente paso",
   "summary_points_es": [
    "Ya puedes intercambiar edad, nacionalidad, idiomas, datos de contacto y deletrear nombres en contextos internacionales.",
    "Antes de avanzar a la siguiente unidad, realiza la Evaluación de Unidad A1-U02 (10 ítems objetivos + tarea productiva autoevaluada).",
    "Los puntos clave y cualquier ejercicio fallado quedan programados en tu Centro de Repaso determinista."
   ],
   "reflection_prompt_es": "¿Cuál de los 4 objetivos de A1-U02 dominas con mayor soltura y cuál prefieres repasar antes de la evaluación?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U02-L05-01",
     "target_type": "functional_phrase",
     "target_ref": "VOC-A1-02-16",
     "linked_exercise_id": "A1-U02-L05-EX01",
     "rationale_es": "Formular correctamente la pregunta para pedir que deletreen un nombre o apellido."
    },
    {
     "review_item_id": "REV-A1-U02-L05-02",
     "target_type": "functional_phrase",
     "target_ref": "VOC-A1-02-14",
     "linked_exercise_id": "A1-U02-L05-EX02",
     "rationale_es": "Lectura en voz alta de símbolos de correo electrónico en inglés."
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
  and lv.status = 'published'
  and l.unit_id = 'A1-U02'
  and l.current_published_version_id is null;

-- 3. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('A1-U02-L01-EX01', 'A1-U02-L01', 1),
  ('A1-U02-L01-EX02', 'A1-U02-L01', 2),
  ('A1-U02-L01-EX03', 'A1-U02-L01', 3),
  ('A1-U02-L01-EX04', 'A1-U02-L01', 4),
  ('A1-U02-L01-EX05', 'A1-U02-L01', 5),
  ('A1-U02-L01-EX06', 'A1-U02-L01', 6),
  ('A1-U02-L02-EX01', 'A1-U02-L02', 1),
  ('A1-U02-L02-EX02', 'A1-U02-L02', 2),
  ('A1-U02-L02-EX03', 'A1-U02-L02', 3),
  ('A1-U02-L02-EX04', 'A1-U02-L02', 4),
  ('A1-U02-L02-EX05', 'A1-U02-L02', 5),
  ('A1-U02-L02-EX06', 'A1-U02-L02', 6),
  ('A1-U02-L03-EX01', 'A1-U02-L03', 1),
  ('A1-U02-L03-EX02', 'A1-U02-L03', 2),
  ('A1-U02-L03-EX03', 'A1-U02-L03', 3),
  ('A1-U02-L03-EX04', 'A1-U02-L03', 4),
  ('A1-U02-L03-EX05', 'A1-U02-L03', 5),
  ('A1-U02-L03-EX06', 'A1-U02-L03', 6),
  ('A1-U02-L04-EX01', 'A1-U02-L04', 1),
  ('A1-U02-L04-EX02', 'A1-U02-L04', 2),
  ('A1-U02-L04-EX03', 'A1-U02-L04', 3),
  ('A1-U02-L04-EX04', 'A1-U02-L04', 4),
  ('A1-U02-L04-EX05', 'A1-U02-L04', 5),
  ('A1-U02-L04-EX06', 'A1-U02-L04', 6),
  ('A1-U02-L05-EX01', 'A1-U02-L05', 1),
  ('A1-U02-L05-EX02', 'A1-U02-L05', 2),
  ('A1-U02-L05-EX03', 'A1-U02-L05', 3),
  ('A1-U02-L05-EX04', 'A1-U02-L05', 4),
  ('A1-U02-L05-EX05', 'A1-U02-L05', 5),
  ('A1-U02-L05-EX06', 'A1-U02-L05', 6)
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
    '20000000-0000-4000-8000-000000120101'::uuid,
    'A1-U02-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U02-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la opción correcta para indicar la nacionalidad de Kenji.",
 "prompt": "Kenji is from Japan. He is ___.",
 "options": [
  {
   "id": "a",
   "text": "Japan"
  },
  {
   "id": "b",
   "text": "from Japanese"
  },
  {
   "id": "c",
   "text": "Japanese"
  },
  {
   "id": "d",
   "text": "a Japanese"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120102'::uuid,
    'A1-U02-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U02-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Selecciona la oración escrita sin ningún error.",
 "prompt": "¿Cuál de las siguientes oraciones sobre idiomas es completamente correcta?",
 "options": [
  {
   "id": "a",
   "text": "I am speak Spanish and English."
  },
  {
   "id": "b",
   "text": "I speak Spain and England."
  },
  {
   "id": "c",
   "text": "I speak Spanish and English."
  },
  {
   "id": "d",
   "text": "I speak the Spanish and the English."
  }
 ],
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120103'::uuid,
    'A1-U02-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la nacionalidad correspondiente al país indicado.",
 "prompt": "Completa con la nacionalidad de Ana (1 palabra):",
 "stimulus": "Ana is from Mexico. She is ___.",
 "input_hint_es": "Escribe 1 palabra (recuerda usar mayúscula inicial).",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120104'::uuid,
    'A1-U02-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el nombre del país después de 'from'.",
 "prompt": "Completa con el país de origen de Lucas (1 palabra en inglés):",
 "stimulus": "Lucas is Brazilian. He is from ___.",
 "input_hint_es": "Escribe el nombre del país en inglés (1 palabra).",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120105'::uuid,
    'A1-U02-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U02-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para decir qué idiomas hablas.",
 "prompt": "Construye la oración correcta sobre idiomas:",
 "tokens": [
  "English.",
  "speak",
  "and",
  "I",
  "Spanish"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120106'::uuid,
    'A1-U02-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U02-L01-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada país con su nacionalidad exacta en inglés.",
 "prompt": "Relaciona país y nacionalidad:",
 "left_items": [
  {
   "id": "L1",
   "text": "Mexico"
  },
  {
   "id": "L2",
   "text": "Spain"
  },
  {
   "id": "L3",
   "text": "Brazil"
  },
  {
   "id": "L4",
   "text": "Canada"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Spanish"
  },
  {
   "id": "R2",
   "text": "Canadian"
  },
  {
   "id": "R3",
   "text": "Mexican"
  },
  {
   "id": "R4",
   "text": "Brazilian"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000120201'::uuid,
    'A1-U02-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U02-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma gramaticalmente correcta para decir tu edad.",
 "prompt": "Quieres decir en inglés que tienes 28 años. ¿Qué oración es correcta?",
 "options": [
  {
   "id": "a",
   "text": "I have 28 years."
  },
  {
   "id": "b",
   "text": "I am 28 years."
  },
  {
   "id": "c",
   "text": "I'm 28 years old."
  },
  {
   "id": "d",
   "text": "I have 28 years old."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120202'::uuid,
    'A1-U02-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la pregunta de edad con la palabra que falta.",
 "prompt": "Completa la pregunta para saber la edad de alguien (1 palabra):",
 "stimulus": "___ old are you? — I'm 34.",
 "input_hint_es": "Escribe 1 palabra interrogativa en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-03"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120203'::uuid,
    'A1-U02-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Escribe el número 40 con letras en inglés (cuida la ortografía).",
 "prompt": "Completa escribiendo el número 40 en palabras:",
 "stimulus": "Clara is ___ (40) years old.",
 "input_hint_es": "Escribe 1 palabra en inglés para el número 40.",
 "skill_tags": [
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120204'::uuid,
    'A1-U02-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U02-L02-EX04",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar la edad de una tercera persona.",
 "prompt": "Forma la pregunta '¿Cuántos años tiene tu hermano?':",
 "tokens": [
  "brother?",
  "old",
  "your",
  "How",
  "is"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-02",
  "GRM-A1-03"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120205'::uuid,
    'A1-U02-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A1-U02-L02-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error típico del español reescribiendo la oración con el verbo correcto.",
 "prompt": "Corrige esta oración sobre la edad (usa 'be' en lugar de 'have'):",
 "stimulus": "I have 32 years.",
 "input_hint_es": "Escribe la oración completa corregida (puedes usar forma corta o 'years old').",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120206'::uuid,
    'A1-U02-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A1-U02-L02-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde con una oración completa usando el pronombre sujeto 'She' y la edad indicada.",
 "prompt": "Responde sobre Sofia usando el número 29:",
 "stimulus": "How old is Sofia? (29) — ___",
 "input_hint_es": "Formato: 'She's 29.' o 'She is 29 years old.'",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120301'::uuid,
    'A1-U02-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U02-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige el adjetivo posesivo correcto referido a Carlos.",
 "prompt": "This is Carlos. ___ email address is carlos.ruiz@mail.com.",
 "options": [
  {
   "id": "a",
   "text": "Her"
  },
  {
   "id": "b",
   "text": "He"
  },
  {
   "id": "c",
   "text": "His"
  },
  {
   "id": "d",
   "text": "Their"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120302'::uuid,
    'A1-U02-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U02-L03-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta del posesivo para 'Elena and I' con un sustantivo plural.",
 "prompt": "Elena and I are in Group B. ___ classes are on Tuesday and Thursday.",
 "options": [
  {
   "id": "a",
   "text": "Ours"
  },
  {
   "id": "b",
   "text": "Our"
  },
  {
   "id": "c",
   "text": "We"
  },
  {
   "id": "d",
   "text": "Your"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120303'::uuid,
    'A1-U02-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el adjetivo posesivo adecuado para Marta.",
 "prompt": "Completa con el posesivo correspondiente a 'Marta' (1 palabra):",
 "stimulus": "Marta is from Chile. ___ phone number is 555-0142.",
 "input_hint_es": "Escribe 1 palabra en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120304'::uuid,
    'A1-U02-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L03-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el adjetivo posesivo para dos personas (Kenji and Yuki).",
 "prompt": "Completa con el posesivo correspondiente a 'Kenji and Yuki' (1 palabra):",
 "stimulus": "Kenji and Yuki are Japanese. ___ city is Osaka.",
 "input_hint_es": "Escribe 1 palabra en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120305'::uuid,
    'A1-U02-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U02-L03-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar el correo electrónico de ella.",
 "prompt": "Forma la pregunta correctamente:",
 "tokens": [
  "address?",
  "is",
  "What",
  "email",
  "her"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-03",
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120306'::uuid,
    'A1-U02-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U02-L03-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada pronombre sujeto con su adjetivo posesivo correspondiente.",
 "prompt": "Relaciona pronombre sujeto y posesivo:",
 "left_items": [
  {
   "id": "L1",
   "text": "I"
  },
  {
   "id": "L2",
   "text": "he"
  },
  {
   "id": "L3",
   "text": "she"
  },
  {
   "id": "L4",
   "text": "they"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "his"
  },
  {
   "id": "R2",
   "text": "their"
  },
  {
   "id": "R3",
   "text": "my"
  },
  {
   "id": "R4",
   "text": "her"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000120401'::uuid,
    'A1-U02-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A1-U02-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la ficha de inscripción de Sofia Vargas.",
 "prompt": "¿Cuál es la nacionalidad de Sofia y qué idiomas habla?",
 "options": [
  {
   "id": "a",
   "text": "She is Mexican, and she speaks Spanish."
  },
  {
   "id": "b",
   "text": "She is Colombian, and she speaks Spanish and English."
  },
  {
   "id": "c",
   "text": "She is Brazilian, and she speaks Portuguese and English."
  },
  {
   "id": "d",
   "text": "She is Spanish, and she speaks Spanish and French."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120402'::uuid,
    'A1-U02-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A1-U02-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la ficha de inscripción de Sofia Vargas.",
 "prompt": "¿Cuántos años tiene Sofia?",
 "options": [
  {
   "id": "a",
   "text": "She is 27 years old."
  },
  {
   "id": "b",
   "text": "She is 35 years old."
  },
  {
   "id": "c",
   "text": "She is 31 years old."
  },
  {
   "id": "d",
   "text": "She is 38 years old."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120403'::uuid,
    'A1-U02-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A1-U02-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según la ficha de inscripción.",
 "prompt": "Diego Vargas is a student in this course.",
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
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120404'::uuid,
    'A1-U02-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A1-U02-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según la ficha de inscripción.",
 "prompt": "Sofia's email address is sofia.vargas@campus.org.",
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
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120405'::uuid,
    'A1-U02-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U02-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada campo del formulario con el dato exacto de Sofia.",
 "prompt": "Relaciona etiqueta de formulario y valor según la lectura:",
 "left_items": [
  {
   "id": "L1",
   "text": "Last name (surname)"
  },
  {
   "id": "L2",
   "text": "Nationality"
  },
  {
   "id": "L3",
   "text": "Cell phone (mobile)"
  },
  {
   "id": "L4",
   "text": "Zip code (postcode)"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Colombian"
  },
  {
   "id": "R2",
   "text": "110111"
  },
  {
   "id": "R3",
   "text": "Vargas"
  },
  {
   "id": "R4",
   "text": "555-0194"
  }
 ],
 "skill_tags": [
  "reading",
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000120406'::uuid,
    'A1-U02-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L04-EX06",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la edad de Marco según el guion de recepción del hotel.",
 "prompt": "Escribe la edad de Marco según el guion de recepción (en cifras o en palabras):",
 "stimulus": "Marco Silva is from Brazil, and he is ___ years old.",
 "input_hint_es": "Escribe el número que menciona Marco en el guion.",
 "skill_tags": [
  "reading",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120501'::uuid,
    'A1-U02-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U02-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la pregunta correcta para pedir que alguien deletree su apellido.",
 "prompt": "Necesitas anotar el apellido de un colega sin errores. ¿Qué preguntas?",
 "options": [
  {
   "id": "a",
   "text": "What do you spell your last name?"
  },
  {
   "id": "b",
   "text": "How do you spell your last name?"
  },
  {
   "id": "c",
   "text": "How are you spell your last name?"
  },
  {
   "id": "d",
   "text": "Where do you spell your last name?"
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-03"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120502'::uuid,
    'A1-U02-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U02-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la palabra en inglés usada para leer el símbolo '@' en un correo.",
 "prompt": "Escribe cómo se dice '@' al dictar esta dirección de correo (1 palabra):",
 "stimulus": "My email address is ana.gomez ___ mail dot com.",
 "input_hint_es": "Escribe 1 palabra en inglés para '@'.",
 "skill_tags": [
  "vocabulary",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120503'::uuid,
    'A1-U02-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U02-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar el número de teléfono de alguien.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "number?",
  "What",
  "phone",
  "your",
  "is"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-03",
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120504'::uuid,
    'A1-U02-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A1-U02-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el adjetivo posesivo equivocado en la oración sobre Carlos.",
 "prompt": "Estamos hablando de Carlos (hombre). Reescribe la oración corrigiendo el posesivo:",
 "stimulus": "Her phone number is 555-0120.",
 "input_hint_es": "Reescribe la oración completa cambiando solo el posesivo incorrecto.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000120505'::uuid,
    'A1-U02-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U02-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada expresión en inglés estadounidense (US) con su equivalente británico (UK).",
 "prompt": "Relaciona la variante US con su equivalente UK:",
 "left_items": [
  {
   "id": "L1",
   "text": "last name (US)"
  },
  {
   "id": "L2",
   "text": "cell phone (US)"
  },
  {
   "id": "L3",
   "text": "zip code (US)"
  },
  {
   "id": "L4",
   "text": "letter Z = zee (US)"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "mobile phone (UK)"
  },
  {
   "id": "R2",
   "text": "letter Z = zed (UK)"
  },
  {
   "id": "R3",
   "text": "surname (UK)"
  },
  {
   "id": "R4",
   "text": "postcode (UK)"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000120506'::uuid,
    'A1-U02-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A1-U02-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde con la palabra exacta en inglés que se usa para el punto ('.') en un correo electrónico.",
 "prompt": "¿Qué palabra en inglés se dice para el símbolo '.' en 'ana.gomez@mail.com'?",
 "stimulus": "Symbol '.' in an email address = ___",
 "input_hint_es": "Escribe 1 palabra en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  )
on conflict (exercise_id, version_number) do nothing;

insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
values
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "Japanese",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! Después de 'be' la nacionalidad se escribe directa, sin 'from' ni artículo: 'He is Japanese.'",
 "feedback_incorrect_es": "Recuerda: 'from' se usa con el país ('from Japan'), pero la nacionalidad va directa tras 'be' ('He is Japanese.').",
 "feedback_by_distractor": {
  "a": "'Japan' es el país; para usarlo necesitas 'from' ('He is from Japan'). Sin 'from' va la nacionalidad 'Japanese'.",
  "b": "Nunca combinamos 'from' con una nacionalidad ('*from Japanese' es incorrecto).",
  "d": "Los adjetivos de nacionalidad solos tras 'be' no llevan artículo 'a/an'."
 },
 "explanation_es": "Estructura fija: 'be + from + país' ('He is from Japan') frente a 'be + nacionalidad' ('He is Japanese').",
 "example_en": "Kenji is from Japan. He is Japanese.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I speak Spanish and English.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! Con 'speak' no se añade 'am' ni el artículo 'the', y ambos idiomas llevan mayúscula inicial.",
 "feedback_incorrect_es": "Para indicar idiomas usamos 'I speak + idioma(s)' con mayúscula y sin 'am' ni 'the': 'I speak Spanish and English.'",
 "feedback_by_distractor": {
  "a": "No se usa 'am' antes de 'speak' en presente simple ('*I am speak' es incorrecto).",
  "b": "'Spain' y 'England' son países, no idiomas; los idiomas son 'Spanish' y 'English'.",
  "d": "En inglés no se coloca el artículo 'the' antes de los nombres de idiomas tras 'speak'."
 },
 "explanation_es": "Para hablar de idiomas usa 'I speak Spanish and English' (sin 'am', sin 'the' y siempre con mayúscula inicial).",
 "example_en": "I speak Spanish and English.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Mexican",
 "accepted_answers": [
  "Mexican"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! La nacionalidad correspondiente a 'Mexico' es 'Mexican' (siempre con mayúscula al escribirla).",
 "feedback_incorrect_es": "Si Ana es de 'Mexico', su nacionalidad en inglés es 'Mexican'.",
 "common_error_feedback": {
  "mexico": "'Mexico' es el país; aquí falta la nacionalidad sin 'from': 'Mexican'.",
  "from mexico": "El enunciado pide la nacionalidad (1 palabra): 'Mexican'.",
  "mexicana": "En inglés los adjetivos de nacionalidad no tienen género femenino: siempre 'Mexican'."
 },
 "explanation_es": "País: Mexico → nacionalidad: Mexican (invariable en género y número, siempre con mayúscula inicial).",
 "example_en": "Ana is from Mexico. She is Mexican.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L01-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Brazil",
 "accepted_answers": [
  "Brazil"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Exacto! Después de 'from' escribimos el país en inglés: 'Brazil' (con 'z').",
 "feedback_incorrect_es": "Después de 'from' va el nombre del país en inglés: 'Brazil' (con 'z', no con 's').",
 "common_error_feedback": {
  "brasil": "En inglés el país se escribe con 'z': 'Brazil'.",
  "brazilian": "'Brazilian' es la nacionalidad; tras 'from' necesitamos el país: 'Brazil'."
 },
 "explanation_es": "Recuerda la ortografía en inglés de 'Brazil' (con 'z') y que 'from' siempre precede al país o ciudad.",
 "example_en": "Lucas is Brazilian. He is from Brazil.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I speak Spanish and English.",
 "expected_token_order": [
  "I",
  "speak",
  "Spanish",
  "and",
  "English."
 ],
 "accepted_answers": [
  "I speak Spanish and English."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! El orden natural es sujeto ('I') + verbo ('speak') + idiomas ('Spanish and English.').",
 "feedback_incorrect_es": "Revisa el orden: primero el sujeto 'I', luego 'speak', después 'Spanish and' y al final 'English.'.",
 "explanation_es": "Orden básico de la oración afirmativa en inglés: Sujeto + verbo + complemento.",
 "example_en": "I speak Spanish and English.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Emparejaste los cuatro países con sus nacionalidades exactas en inglés.",
 "feedback_incorrect_es": "Verifica cada pareja: Mexico → Mexican, Spain → Spanish, Brazil → Brazilian, Canada → Canadian.",
 "explanation_es": "Conocer los sufijos habituales (-an, -ian, -ish, -ese) facilita recordar rápidamente cada nacionalidad.",
 "example_en": "Mexico → Mexican; Spain → Spanish; Brazil → Brazilian; Canada → Canadian.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I'm 28 years old.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! En inglés la edad siempre se expresa con el verbo 'be' ('I'm 28 years old.' o 'I'm 28.').",
 "feedback_incorrect_es": "En inglés nunca usamos 'have' para la edad ni dejamos 'years' sin 'old'. La forma correcta es 'I'm 28 years old.'.",
 "feedback_by_distractor": {
  "a": "En inglés no se usa 'have' para la edad; siempre usamos el verbo 'be' ('I'm 28 years old.').",
  "b": "No podemos terminar con 'years' solo: di 'I'm 28' o 'I'm 28 years old.'.",
  "d": "'have' no se usa para la edad en inglés; usa 'I'm' / 'I am'."
 },
 "explanation_es": "Para decir la edad tienes dos opciones válidas con 'be': 'I'm 28.' o 'I'm 28 years old.'.",
 "example_en": "How old are you? — I'm 28 years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "How",
 "accepted_answers": [
  "How"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! La expresión interrogativa fija para la edad es 'How old…?'",
 "feedback_incorrect_es": "Para preguntar la edad en inglés usamos siempre 'How' delante de 'old': 'How old are you?'.",
 "common_error_feedback": {
  "what": "No decimos '*What old are you?'; la pregunta estándar es 'How old are you?'.",
  "how many": "Aunque en español decimos '¿Cuántos años?', en inglés la fórmula es 'How old are you?' (1 palabra: 'How')."
 },
 "explanation_es": "'How old + am/is/are + sujeto?' es la fórmula universal para preguntar la edad.",
 "example_en": "How old are you? — I'm 34.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "forty",
 "accepted_answers": [
  "forty"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! El número 40 se escribe 'forty' (sin la letra 'u' de 'four').",
 "feedback_incorrect_es": "Cuidado con la ortografía: 40 en inglés se escribe 'forty' (sin 'u').",
 "common_error_feedback": {
  "40": "El ejercicio pide escribir el número 40 en palabras: 'forty'.",
  "fourty": "Error muy común: 'four' (4) y 'fourteen' (14) llevan 'u', pero 'forty' (40) se escribe SIN 'u'.",
  "fourteen": "'fourteen' es 14 (-teen); para 40 usamos la decena 'forty' (-ty)."
 },
 "explanation_es": "Contraste clave de ortografía: four (4), fourteen (14), forty (40 — sin 'u').",
 "example_en": "Clara is forty years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "How old is your brother?",
 "expected_token_order": [
  "How",
  "old",
  "is",
  "your",
  "brother?"
 ],
 "accepted_answers": [
  "How old is your brother?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Orden exacto: 'How old' + verbo 'is' + sujeto 'your brother?'.",
 "feedback_incorrect_es": "En preguntas con 'How old' el verbo 'be' va antes del sujeto: 'How old is your brother?'.",
 "explanation_es": "Toda pregunta de edad sigue el patrón: How old + am/is/are + sujeto?",
 "example_en": "How old is your brother? — He's 35.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "I'm 32 years old.",
 "accepted_answers": [
  "I'm 32 years old.",
  "I am 32 years old.",
  "I'm 32.",
  "I am 32.",
  "I'm thirty-two years old.",
  "I am thirty-two years old.",
  "I'm thirty-two.",
  "I am thirty-two."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Perfecto! Sustituiste 'have' por el verbo 'be' y formulaste la edad correctamente.",
 "feedback_incorrect_es": "Para corregir '*I have 32 years.', usa el verbo 'be': 'I'm 32 years old.' o 'I'm 32.' (también con 'I am').",
 "common_error_feedback": {
  "i'm 32 years": "No dejes 'years' sin 'old': escribe 'I'm 32 years old.' o simplemente 'I'm 32.'.",
  "i am 32 years": "No dejes 'years' sin 'old': escribe 'I am 32 years old.' o simplemente 'I am 32.'.",
  "i have 32 years old": "Recuerda cambiar el verbo 'have' por 'be': 'I'm 32 years old.'."
 },
 "explanation_es": "El error más frecuente de hispanohablantes en la edad se evita recordando siempre: Sujeto + be + número (+ years old).",
 "example_en": "I'm 32 years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "She's 29.",
 "accepted_answers": [
  "She's 29.",
  "She is 29.",
  "She's 29 years old.",
  "She is 29 years old.",
  "She's twenty-nine.",
  "She is twenty-nine.",
  "She's twenty-nine years old.",
  "She is twenty-nine years old."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! Usaste el pronombre 'She' con el verbo 'be' y la edad correcta.",
 "feedback_incorrect_es": "Responde usando 'She' + 'is' ('She's') + '29' (con o sin 'years old'): 'She's 29.' o 'She is 29 years old.'.",
 "common_error_feedback": {
  "she has 29": "Para la edad usamos el verbo 'be', no 'has': 'She's 29.' o 'She is 29 years old.'.",
  "she has 29 years": "Nunca uses 'has' para la edad: escribe 'She's 29.' o 'She is 29 years old.'.",
  "she's 29 years": "Completa con 'old' ('She's 29 years old.') o deja solo el número ('She's 29.')."
 },
 "explanation_es": "Con tercera persona singular (Sofia → She) la edad se expresa con 'She's / She is + número (+ years old)'.",
 "example_en": "How old is Sofia? — She's 29 years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "His",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! Como el poseedor es Carlos (he), usamos 'His' sin importar el género de 'dirección' en español.",
 "feedback_incorrect_es": "Para hablar de los datos de Carlos (él), el adjetivo posesivo correcto es 'His'.",
 "feedback_by_distractor": {
  "a": "'Her' se usa cuando la poseedora es una mujer (she); aquí hablamos de Carlos (he).",
  "b": "'He' es pronombre sujeto, no adjetivo posesivo; antes de 'email address' necesitamos 'His'.",
  "d": "'Their' es plural (ellos/ellas); Carlos es una sola persona (he → His)."
 },
 "explanation_es": "Regla clave: he → his (su de él), independientemente de si el sustantivo poseído es masculino o femenino en español.",
 "example_en": "This is Carlos. His email address is carlos.ruiz@mail.com.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "Our",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Para 'Elena and I' (we) usamos 'Our', que nunca lleva '-s' aunque 'classes' sea plural.",
 "feedback_incorrect_es": "El adjetivo posesivo de 'we' ('Elena and I') es 'Our', siempre invariable sin '-s'.",
 "feedback_by_distractor": {
  "a": "Antes de un sustantivo nunca pluralizamos el adjetivo posesivo ('*Ours classes' es incorrecto; usa 'Our classes').",
  "c": "'We' es pronombre sujeto; antes de 'classes' necesitas el adjetivo posesivo 'Our'.",
  "d": "'Your' corresponde a 'tú/ustedes', no a 'Elena and I' (nosotros → Our)."
 },
 "explanation_es": "Los adjetivos posesivos en inglés (my, your, his, her, its, our, their) nunca llevan '-s' en plural.",
 "example_en": "Elena and I are in Group B. Our classes are on Tuesday and Thursday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Her",
 "accepted_answers": [
  "Her"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Como la poseedora es Marta (she), usamos 'Her' aunque 'teléfono' sea masculino en español.",
 "feedback_incorrect_es": "Para los datos de Marta (ella), el adjetivo posesivo es 'Her' ('Her phone number').",
 "common_error_feedback": {
  "his": "'His' es para un poseedor hombre (he). Como hablamos de Marta (she), usa 'Her'.",
  "she": "'She' es pronombre sujeto; antes del sustantivo 'phone number' necesitamos el posesivo 'Her'."
 },
 "explanation_es": "she → her (su de ella), tanto para sustantivos que en español son masculinos como femeninos.",
 "example_en": "Marta is from Chile. Her phone number is 555-0142.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Their",
 "accepted_answers": [
  "Their"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Para dos o más personas ('Kenji and Yuki' = they) el adjetivo posesivo es 'Their'.",
 "feedback_incorrect_es": "Cuando los poseedores son ellos ('Kenji and Yuki'), el adjetivo posesivo es 'Their'.",
 "common_error_feedback": {
  "they": "'They' es pronombre sujeto; antes de 'city' va el adjetivo posesivo 'Their'.",
  "there": "Cuidado con la ortografía: 'there' indica lugar ('allí'), mientras que el posesivo de 'they' es 'Their'.",
  "they're": "'They're' significa 'They are'; para indicar posesión escribe 'Their'."
 },
 "explanation_es": "they → their (su de ellos/ellas). Distingue siempre 'their' (posesivo), 'there' (lugar) y 'they're' (they are).",
 "example_en": "Kenji and Yuki are Japanese. Their city is Osaka.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "What is her email address?",
 "expected_token_order": [
  "What",
  "is",
  "her",
  "email",
  "address?"
 ],
 "accepted_answers": [
  "What is her email address?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! El orden exacto es 'What' + 'is' + posesivo 'her' + 'email address?'.",
 "feedback_incorrect_es": "Revisa el orden de pregunta abierta con posesivo: 'What' + 'is' + 'her' + 'email' + 'address?'.",
 "explanation_es": "En inglés el sustantivo compuesto 'email address' coloca 'email' antes de 'address', precedido por el posesivo 'her'.",
 "example_en": "What is her email address? — It's sofia.lopez@mail.com.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Dominaste la correspondencia exacta entre pronombres sujeto y adjetivos posesivos.",
 "feedback_incorrect_es": "Verifica cada pareja: I → my, he → his, she → her, they → their.",
 "explanation_es": "Memorizar cada par (I/my, you/your, he/his, she/her, it/its, we/our, they/their) elimina errores de 'su' al hablar de terceros.",
 "example_en": "I → my; he → his; she → her; they → their.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "She is Colombian, and she speaks Spanish and English.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Profile Note: \"She is Colombian, and her city is Bogotá. She speaks Spanish and English.\"",
 "feedback_correct_es": "¡Exacto! La ficha indica directamente: Nationality: Colombian y Languages: Spanish and English.",
 "feedback_incorrect_es": "Vuelve a revisar los campos 'Nationality' y 'Languages' en la ficha de Sofia Vargas.",
 "feedback_by_distractor": {
  "a": "Sofia no es mexicana; su ficha indica 'Nationality: Colombian' y 'City: Bogotá'.",
  "c": "Marco (del guion del hotel) es brasileño, pero esta pregunta es sobre la ficha de Sofia.",
  "d": "En la ficha de Sofia no aparece francés ni nacionalidad española."
 },
 "explanation_es": "Ubicar las etiquetas 'Nationality' y 'Languages' en la ficha te da la respuesta sin ambigüedad.",
 "example_en": "Sofia is Colombian, and she speaks Spanish and English.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "She is 31 years old.",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Profile Note: \"Sofia is 31 years old.\"",
 "feedback_correct_es": "¡Correcto! Tanto el campo 'Age: 31' como la nota indican que Sofia tiene 31 años.",
 "feedback_incorrect_es": "Revisa el campo 'Age' de Sofia en la tarjeta (no la edad de su hermano Diego ni la de Marco).",
 "feedback_by_distractor": {
  "a": "27 años es la edad de Marco Silva en el guion del hotel, no la de Sofia.",
  "b": "35 años es la edad de Diego (el hermano de Sofia), no de Sofia.",
  "d": "38 no aparece como edad en la lectura."
 },
 "explanation_es": "Cuando hay varias personas en un mismo texto, confirma siempre el nombre asociado al número.",
 "example_en": "Sofia is 31 years old, and her brother Diego is 35.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Profile Note: \"Diego is not a student in this course.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: el texto dice expresamente \"Diego is not a student in this course.\"",
 "feedback_incorrect_es": "Fíjate en la última oración de la ficha: dice \"Diego is NOT a student in this course.\"",
 "feedback_by_distractor": {
  "true": "Es falso: Diego aparece como contacto de emergencia, y la nota aclara \"Diego is not a student in this course.\""
 },
 "explanation_es": "En preguntas de Verdadero/Falso revisa siempre si hay una negación ('not / isn't') en la evidencia.",
 "example_en": "Diego is her emergency contact; he is not a student in this course.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Participant Details: \"Email address: sofia.vargas@campus.org\"",
 "feedback_correct_es": "¡Correcto! Es Verdadero: coincide exactamente carácter por carácter con el campo 'Email address'.",
 "feedback_incorrect_es": "Revisa el campo 'Email address' en la ficha: efectivamente es 'sofia.vargas@campus.org'.",
 "feedback_by_distractor": {
  "false": "La afirmación es Verdadera: el campo 'Email address' muestra exactamente 'sofia.vargas@campus.org'."
 },
 "explanation_es": "Comprobar direcciones de correo carácter por carácter es clave al validar formularios reales.",
 "example_en": "Sofia's email address is sofia.vargas@campus.org.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "evidence_span": "Participant Details: \"Last name (UK: surname): Vargas\" · \"Nationality: Colombian\" · \"Cell phone (UK: mobile): 555-0194\" · \"Zip code (UK: postcode): 110111\"",
 "feedback_correct_es": "¡Perfecto! Relacionaste cada campo del formulario (US y UK) con el dato correcto de Sofia.",
 "feedback_incorrect_es": "Revisa la ficha: Last name (surname) = Vargas, Nationality = Colombian, Cell phone (mobile) = 555-0194, Zip code (postcode) = 110111.",
 "explanation_es": "Reconocer las etiquetas estándar de formularios tanto en inglés estadounidense como británico te da autonomía real.",
 "example_en": "Last name: Vargas; Nationality: Colombian; Cell phone: 555-0194; Zip code: 110111.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "27",
 "accepted_answers": [
  "27",
  "twenty-seven",
  "twenty seven"
 ],
 "evidence_span": "Guion de recepción: \"Guest: I'm 27 years old, and I'm Brazilian.\"",
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! En el guion de recepción Marco responde \"I'm 27 years old, and I'm Brazilian.\"",
 "feedback_incorrect_es": "Revisa el guion de recepción del hotel: cuando le preguntan la edad, Marco dice que tiene 27 años.",
 "common_error_feedback": {
  "31": "31 es la edad de Sofia en la ficha de inscripción; Marco (en el guion del hotel) tiene 27.",
  "35": "35 es la edad de Diego (el hermano de Sofia); Marco tiene 27."
 },
 "explanation_es": "Escuchar y leer edades con atención evita confundir cifras de distintos participantes.",
 "example_en": "Marco Silva is 27 years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "How do you spell your last name?",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! 'How do you spell your last name?' es la fórmula natural y estándar en inglés.",
 "feedback_incorrect_es": "Para pedir que alguien deletree una palabra o apellido usamos siempre 'How do you spell…?'.",
 "feedback_by_distractor": {
  "a": "Preguntamos '¿Cómo se deletrea?' con 'How', no con 'What'.",
  "c": "Con el verbo 'spell' usamos el auxiliar 'do', nunca 'are' ('*How are you spell' es incorrecto).",
  "d": "'Where' pregunta por un lugar ('¿Dónde?'), no por el deletreo."
 },
 "explanation_es": "Fórmula esencial para memorizar como bloque: 'How do you spell your last name?' / 'How do you spell that?'.",
 "example_en": "How do you spell your last name? — R-U-I-Z.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "at",
 "accepted_answers": [
  "at"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! En inglés el símbolo '@' de los correos electrónicos se lee siempre 'at'.",
 "feedback_incorrect_es": "En direcciones de correo en inglés, '@' se pronuncia 'at' y '.' se pronuncia 'dot'.",
 "common_error_feedback": {
  "dot": "'dot' se usa para el punto ('.'); para el símbolo '@' decimos 'at'.",
  "arroba": "'arroba' es en español; en inglés el símbolo '@' se dice 'at'."
 },
 "explanation_es": "Al dictar cualquier correo en inglés recuerda dos palabras cortas: '@' = 'at', '.' = 'dot'.",
 "example_en": "My email address is ana.gomez at mail dot com.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "What is your phone number?",
 "expected_token_order": [
  "What",
  "is",
  "your",
  "phone",
  "number?"
 ],
 "accepted_answers": [
  "What is your phone number?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Orden exacto: 'What' + 'is' + 'your' + 'phone number?'.",
 "feedback_incorrect_es": "Revisa el orden: primero 'What is', luego 'your' y al final el sustantivo compuesto 'phone number?'.",
 "explanation_es": "En sustantivos compuestos en inglés la palabra modificadora va antes ('phone number', igual que 'email address').",
 "example_en": "What is your phone number? — It's 555-0170.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "His phone number is 555-0120.",
 "accepted_answers": [
  "His phone number is 555-0120."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! Como hablamos de Carlos (hombre), el posesivo correcto es 'His' ('His phone number is 555-0120.').",
 "feedback_incorrect_es": "Cambia 'Her' (de ella) por 'His' (de él) manteniendo el resto de la oración: 'His phone number is 555-0120.'.",
 "common_error_feedback": {
  "he phone number is 555-0120": "'He' es pronombre sujeto; necesitas el adjetivo posesivo 'His': 'His phone number is 555-0120.'.",
  "her phone number is 555-0120": "'Her' corresponde a una mujer; para Carlos usa 'His'."
 },
 "explanation_es": "El adjetivo posesivo en tercera persona siempre refleja al poseedor: Carlos (he) → His.",
 "example_en": "Carlos is 30. His phone number is 555-0120.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Perfecto! Reconoces con seguridad las cuatro variantes clave entre inglés estadounidense (US) y británico (UK).",
 "feedback_incorrect_es": "Revisa cada par US ↔ UK: last name ↔ surname, cell phone ↔ mobile phone, zip code ↔ postcode, Z = zee ↔ Z = zed.",
 "explanation_es": "Aunque el curso usa inglés internacional base US, conocer estos equivalentes UK te prepara para formularios y hablantes de todo el mundo.",
 "example_en": "last name / surname · cell phone / mobile phone · zip code / postcode · zee / zed.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U02-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "dot",
 "accepted_answers": [
  "dot"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! El punto ('.') en correos electrónicos y sitios web se dice siempre 'dot'.",
 "feedback_incorrect_es": "En correos electrónicos y direcciones web, el símbolo '.' se lee 'dot' (por ejemplo, 'dot com').",
 "common_error_feedback": {
  "point": "'point' se usa en decimales (3.5 = 'three point five'), pero en correos y sitios web siempre decimos 'dot'.",
  "period": "'period' es el punto ortográfico al final de una oración (US), no el punto de un correo; en correos decimos 'dot'.",
  "at": "'at' se usa para '@'; para el punto ('.') decimos 'dot'."
 },
 "explanation_es": "En direcciones digitales (correos y URLs) usa siempre 'dot' para '.' y 'at' para '@'.",
 "example_en": "My email is ana dot gomez at mail dot com.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 4. Prerrequisitos intra-unidad (4 enlaces; A1-U02-L01 se desbloquea al aprobar la evaluación de la unidad anterior)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('A1-U02-L02', 'A1-U02-L01'),
  ('A1-U02-L03', 'A1-U02-L02'),
  ('A1-U02-L04', 'A1-U02-L03'),
  ('A1-U02-L05', 'A1-U02-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 5. Banco de Smart Review de A1-U02 (9 ítems publicados)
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
    'REV-A1-U02-L01-01',
    'A1-U02',
    'A1-U02-L01',
    'vocabulary_item',
    'VOC-A1-02-01',
    'A1-U02-L01-EX01',
    'Países y nacionalidades en presentaciones',
    'Diferenciar país de origen con ''from'' y adjetivo de nacionalidad sin ''from''.',
    'published'
  ),
  (
    'REV-A1-U02-L01-02',
    'A1-U02',
    'A1-U02-L01',
    'vocabulary_item',
    'VOC-A1-02-02',
    'A1-U02-L01-EX02',
    'Idiomas con speak y uso de mayúsculas',
    'Uso correcto de ''speak'' con idiomas y regla de mayúscula obligatoria.',
    'published'
  ),
  (
    'REV-A1-U02-L02-01',
    'A1-U02',
    'A1-U02-L02',
    'grammar_concept',
    'GRM-A1-02',
    'A1-U02-L02-EX01',
    'Expresar la edad con el verbo be',
    'Expresar la edad con el verbo ''be'' evitando el calco del español con ''have''.',
    'published'
  ),
  (
    'REV-A1-U02-L02-02',
    'A1-U02',
    'A1-U02-L02',
    'vocabulary_item',
    'VOC-A1-02-10',
    'A1-U02-L02-EX03',
    'Números cardinales: decenas y sufijos',
    'Ortografía correcta de las decenas (-ty) y distinción frente a los números -teen.',
    'published'
  ),
  (
    'REV-A1-U02-L03-01',
    'A1-U02',
    'A1-U02-L03',
    'grammar_concept',
    'GRM-A1-05',
    'A1-U02-L03-EX01',
    'Adjetivos posesivos de tercera persona',
    'Concordancia de los posesivos de tercera persona con el poseedor y no con el sustantivo.',
    'published'
  ),
  (
    'REV-A1-U02-L03-02',
    'A1-U02',
    'A1-U02-L03',
    'grammar_concept',
    'GRM-A1-05',
    'A1-U02-L03-EX02',
    'Adjetivos posesivos con sustantivos plurales',
    'Invariabilidad en plural de los adjetivos posesivos en inglés.',
    'published'
  ),
  (
    'REV-A1-U02-L04-01',
    'A1-U02',
    'A1-U02-L04',
    'vocabulary_item',
    'VOC-A1-02-13',
    'A1-U02-L04-EX05',
    'Campos de formularios y variantes US/UK',
    'Identificar campos estándar de formularios de registro y sus equivalentes US/UK.',
    'published'
  ),
  (
    'REV-A1-U02-L05-01',
    'A1-U02',
    'A1-U02-L05',
    'functional_phrase',
    'VOC-A1-02-16',
    'A1-U02-L05-EX01',
    'Pedir que deletreen nombres propios',
    'Formular correctamente la pregunta para pedir que deletreen un nombre o apellido.',
    'published'
  ),
  (
    'REV-A1-U02-L05-02',
    'A1-U02',
    'A1-U02-L05',
    'functional_phrase',
    'VOC-A1-02-14',
    'A1-U02-L05-EX02',
    'Lectura de símbolos en correos electrónicos',
    'Lectura en voz alta de símbolos de correo electrónico en inglés.',
    'published'
  )
on conflict (id) do nothing;

-- 6. Evaluación de unidad A1-U02-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'A1-U02-ASSESS',
  'A1-U02',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000120101'::uuid
  ) then
    -- Insertar versión v1 en 'draft' para que los triggers BEFORE INSERT permitan poblar ítems y claves
    insert into public.assessment_versions (
      id,
      assessment_id,
      version_number,
      status,
      title_en,
      title_es,
      pass_threshold_percent,
      estimated_minutes,
      blueprint_json,
      reading_stimulus_json,
      guided_productive_task_json
    )
    values (
      '30000000-0000-4000-8000-000000120101'::uuid,
      'A1-U02-ASSESS',
      1,
      'draft',
      'Unit Assessment A1-U02 — Personal Information',
      'Evaluación de Unidad A1-U02 — Información personal',
      80,
      10,
      $json${
 "outcomes_assessed": [
  "A1-U02-OUT-01",
  "A1-U02-OUT-02",
  "A1-U02-OUT-03",
  "A1-U02-OUT-04"
 ],
 "skills_assessed": [
  "grammar_in_context",
  "vocabulary_and_pragmatics",
  "sentence_building",
  "reading_comprehension",
  "guided_writing_self_assessed"
 ],
 "objective_item_count": 10,
 "total_objective_points": 10,
 "pass_threshold_percent": 80,
 "pass_threshold_note": "HIPÓTESIS CONFIGURABLE DEL PRODUCTO (8/10 = 80 %): no constituye un estándar oficial CEFR y debe calibrarse con datos del piloto.",
 "estimated_minutes": 10,
 "time_limit_enforced": false,
 "retry_policy": "Ilimitado; se conserva el historial completo de intentos con marca temporal y versión de contenido.",
 "security_policy": "Claves aisladas exclusivamente en 'server_only_answer_keys'; validación y puntaje calculados únicamente en servidor/RPC.",
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora de formularios y precisión gramatical/léxica de A1-U02 mediante ítems objetivos. La tarea de escritura/deletreo incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "International Workshop — Participant Registration Form",
 "passage_en": "First name: Daniela | Last name (surname): Morales | Age: 29\nCountry: Peru | Nationality: Peruvian | City: Lima\nLanguages: Spanish and English\nEmail address: daniela.morales@techhub.org | Cell phone: 555-0162 | Zip code: 15074\n\nColleague Note: Daniela's colleague is Tomoko Sato. Tomoko is 34 years old. She is Japanese, and her city is Osaka. Her email address is tomoko.sato@techhub.org.",
 "word_count": 55
}$json$::jsonb,
      $json${
 "task_id": "A1-U02-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "A1-U02-OUT-01",
  "A1-U02-OUT-02",
  "A1-U02-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta una tarjeta de perfil de 45–55 palabras para inscribirte en un taller internacional incluyendo tus datos ficticios o reales (nombre, apellido, edad, país, nacionalidad, idiomas, correo y celular) y 2 datos de un colega usando 'his' o 'her'. Luego deletrea tu apellido en voz alta.",
 "model_answer_en": "My first name is Diego, and my last name is Paredes. I'm 28 years old. I'm from Colombia, so I'm Colombian, and I speak Spanish and English. My email address is diego.paredes@mail.com, and my cell phone is 555-0134. My colleague is Sara; she is Canadian, and her email is sara@mail.com.",
 "self_assessment_rubric_es": [
  "Edad expresada con el verbo 'be' ('I'm… years old'), nunca con 'have'.",
  "País con 'from', nacionalidad sin 'from' e idiomas con mayúscula inicial.",
  "Datos de contacto claros (correo electrónico y teléfono celular).",
  "Uso preciso de 'my' y de 'his' o 'her' para el colega según el poseedor."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems públicos de A1-U02-ASSESS
    insert into public.assessment_items (
      id,
      assessment_version_id,
      item_id,
      sort_order,
      exercise_type,
      outcome_ref,
      points,
      prompt_payload
    )
    values
      (
        '40000000-0000-4000-8000-000000120101'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q01',
        1,
        'multiple_choice',
        'A1-U02-OUT-01',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "A1-U02-OUT-01",
 "instruction_es": "Elige la oración completamente correcta para indicar tu edad.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "I have 33 years old."
  },
  {
   "id": "b",
   "text": "I'm 33 years old."
  },
  {
   "id": "c",
   "text": "I have 33 years."
  },
  {
   "id": "d",
   "text": "I'm 33 years."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120102'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q02',
        2,
        'multiple_choice',
        'A1-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "A1-U02-OUT-04",
 "instruction_es": "Selecciona el adjetivo posesivo correcto referido a Lucas.",
 "prompt": "This is Lucas. ___ last name is Ferreira.",
 "options": [
  {
   "id": "a",
   "text": "Her"
  },
  {
   "id": "b",
   "text": "He"
  },
  {
   "id": "c",
   "text": "His"
  },
  {
   "id": "d",
   "text": "Their"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120103'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q03',
        3,
        'multiple_choice',
        'A1-U02-OUT-02',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "A1-U02-OUT-02",
 "instruction_es": "Elige la pregunta adecuada para confirmar cómo se escribe un apellido.",
 "prompt": "Quieres pedirle a un compañero internacional que deletree su apellido. ¿Qué dices?",
 "options": [
  {
   "id": "a",
   "text": "What do you spell your last name?"
  },
  {
   "id": "b",
   "text": "How do you spell your last name?"
  },
  {
   "id": "c",
   "text": "How old is your last name?"
  },
  {
   "id": "d",
   "text": "Who do you spell your last name?"
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-03"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120104'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'A1-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "A1-U02-OUT-04",
 "instruction_es": "Completa con la nacionalidad correcta en inglés (sin 'from').",
 "prompt": "Completa la oración con la nacionalidad de Mei (1 palabra):",
 "stimulus": "Mei is from Japan. She is ___.",
 "input_hint_es": "Escribe 1 palabra en inglés con mayúscula inicial.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120105'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'A1-U02-OUT-03',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "A1-U02-OUT-03",
 "instruction_es": "Escribe el número 50 con letras en inglés.",
 "prompt": "Completa escribiendo el número 50 en palabras:",
 "stimulus": "My colleague is ___ (50) years old.",
 "input_hint_es": "Escribe 1 palabra en inglés para el número 50.",
 "skill_tags": [
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120106'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'A1-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "A1-U02-OUT-04",
 "instruction_es": "Completa con el adjetivo posesivo plural para Ana y Carlos.",
 "prompt": "Completa con el posesivo correspondiente a 'Ana and Carlos' (1 palabra):",
 "stimulus": "Ana and Carlos are from Spain. ___ email addresses are on the form.",
 "input_hint_es": "Escribe 1 palabra en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120107'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q07',
        7,
        'word_ordering',
        'A1-U02-OUT-01',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "A1-U02-OUT-01",
 "instruction_es": "Ordena las palabras para preguntar la edad.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "you?",
  "old",
  "How",
  "are"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-02",
  "GRM-A1-03"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120108'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q08',
        8,
        'word_ordering',
        'A1-U02-OUT-02',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "A1-U02-OUT-02",
 "instruction_es": "Ordena las palabras para preguntar la dirección de correo electrónico.",
 "prompt": "Construye la pregunta de contacto correctamente:",
 "tokens": [
  "address?",
  "is",
  "What",
  "email",
  "your"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-03",
  "GRM-A1-05"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120109'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q09',
        9,
        'reading_comprehension',
        'A1-U02-OUT-01',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "A1-U02-OUT-01",
 "instruction_es": "Responde según el formulario 'International Workshop — Participant Registration Form'.",
 "prompt": "¿Cuál es la edad y la nacionalidad de Daniela Morales según el formulario?",
 "options": [
  {
   "id": "a",
   "text": "She is 34 and Japanese."
  },
  {
   "id": "b",
   "text": "She is 29 and Peruvian."
  },
  {
   "id": "c",
   "text": "She is 29 and Mexican."
  },
  {
   "id": "d",
   "text": "She is 34 and Peruvian."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-02"
 ],
 "vocabulary_tags": [
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120110'::uuid,
        '30000000-0000-4000-8000-000000120101'::uuid,
        'A1-U02-ASSESS-Q10',
        10,
        'true_false',
        'A1-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A1-U02-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "A1-U02-OUT-04",
 "instruction_es": "Responde Verdadero o Falso según el formulario 'International Workshop — Participant Registration Form'.",
 "prompt": "Tomoko Sato is from Peru.",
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
  "VOC-A1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      )
    ;

    -- Insertar las 10 claves aisladas de A1-U02-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000120101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I'm 33 years old.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Verbo 'be' + número + 'years old' es la estructura exacta para expresar la edad.",
 "feedback_incorrect_es": "Recuerda: la edad en inglés usa el verbo 'be' ('I'm 33 years old.' o 'I'm 33.'), nunca 'have' ni '*years' sin 'old'.",
 "feedback_by_distractor": {
  "a": "No usamos 'have' para la edad en inglés; usa el verbo 'be' ('I'm 33 years old.').",
  "c": "Tiene dos errores: usa 'have' en lugar de 'be' y omite 'old' después de 'years'.",
  "d": "No se puede terminar en 'years' solo; añade 'old' ('I'm 33 years old.') o deja solo el número ('I'm 33.')."
 },
 "explanation_es": "La edad en inglés se construye siempre con 'be': 'I'm 33.' o 'I'm 33 years old.'.",
 "example_en": "I'm 33 years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "His",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! Lucas es hombre (he), por lo que su adjetivo posesivo es 'His'.",
 "feedback_incorrect_es": "Como hablamos del apellido de Lucas (él), el adjetivo posesivo correcto es 'His'.",
 "feedback_by_distractor": {
  "a": "'Her' corresponde a una mujer (she); Lucas es hombre (he → His).",
  "b": "'He' es pronombre sujeto; antes de 'last name' necesitamos el adjetivo posesivo 'His'.",
  "d": "'Their' es plural (ellos/ellas); Lucas es singular (he → His)."
 },
 "explanation_es": "Correspondencia en 3.ª persona singular: he → his; she → her.",
 "example_en": "This is Lucas. His last name is Ferreira.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "How do you spell your last name?",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! 'How do you spell your last name?' es la pregunta estándar para pedir deletreo.",
 "feedback_incorrect_es": "Para pedir que alguien deletree su apellido decimos siempre 'How do you spell your last name?'.",
 "feedback_by_distractor": {
  "a": "Se pregunta 'How do you spell…?', nunca '*What do you spell…?'.",
  "c": "'How old…?' pregunta la edad, no el deletreo.",
  "d": "'Who' pregunta por una persona ('¿Quién?'), no por cómo se escribe un nombre."
 },
 "explanation_es": "Memoriza la pregunta completa 'How do you spell…?' para confirmar nombres, apellidos y correos.",
 "example_en": "How do you spell your last name? — M-O-R-A-L-E-S.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Japanese",
 "accepted_answers": [
  "Japanese"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! Sin 'from', después de 'She is' va la nacionalidad: 'Japanese'.",
 "feedback_incorrect_es": "Si Mei es de 'Japan', su nacionalidad es 'Japanese' (con mayúscula inicial).",
 "common_error_feedback": {
  "japan": "'Japan' es el país; sin 'from' debes escribir la nacionalidad: 'Japanese'.",
  "from japan": "El enunciado pide 1 palabra (la nacionalidad): 'Japanese'."
 },
 "explanation_es": "País: Japan ('from Japan') → nacionalidad: Japanese ('She is Japanese').",
 "example_en": "Mei is from Japan. She is Japanese.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "fifty",
 "accepted_answers": [
  "fifty"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! El número 50 en inglés se escribe 'fifty'.",
 "feedback_incorrect_es": "El número 50 se escribe 'fifty' (recuerda la raíz 'fif-' como en 'fifteen', con terminación '-ty').",
 "common_error_feedback": {
  "50": "El ejercicio pide escribir el número 50 en palabras: 'fifty'.",
  "fifteen": "'fifteen' es 15 (-teen); para 50 usamos la decena 'fifty' (-ty).",
  "fivety": "No se escribe '*fivety'; la raíz cambia a 'fif-': 'fifty'."
 },
 "explanation_es": "Observa el cambio de raíz en 5 / 15 / 50: five → fifteen (15) → fifty (50).",
 "example_en": "My colleague is fifty years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Their",
 "accepted_answers": [
  "Their"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Para dos personas ('Ana and Carlos' = they) usamos el posesivo 'Their'.",
 "feedback_incorrect_es": "El adjetivo posesivo para 'Ana and Carlos' (ellos) es 'Their'.",
 "common_error_feedback": {
  "they": "'They' es pronombre sujeto; antes de 'email addresses' necesitas el posesivo 'Their'.",
  "theirs": "Antes de un sustantivo el adjetivo posesivo nunca lleva '-s': escribe 'Their'.",
  "there": "'There' indica lugar; el posesivo de 'they' se escribe 'Their'."
 },
 "explanation_es": "they → their (invariable, sin '-s' incluso antes de sustantivos plurales como 'email addresses').",
 "example_en": "Ana and Carlos are from Spain. Their email addresses are on the form.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "How old are you?",
 "expected_token_order": [
  "How",
  "old",
  "are",
  "you?"
 ],
 "accepted_answers": [
  "How old are you?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'How old are you?' tiene el orden exacto con el verbo 'are' antes del sujeto 'you'.",
 "feedback_incorrect_es": "El orden correcto para preguntar la edad es: 'How' + 'old' + 'are' + 'you?'.",
 "explanation_es": "Estructura de pregunta de edad: How old + am/is/are + sujeto?",
 "example_en": "How old are you? — I'm 29.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "What is your email address?",
 "expected_token_order": [
  "What",
  "is",
  "your",
  "email",
  "address?"
 ],
 "accepted_answers": [
  "What is your email address?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! 'What is your email address?' sigue exactamente el orden natural en inglés.",
 "feedback_incorrect_es": "El orden correcto es: 'What' + 'is' + 'your' + 'email' + 'address?'.",
 "explanation_es": "En preguntas con What + be, el verbo 'is' va antes del grupo nominal 'your email address'.",
 "example_en": "What is your email address? — It's daniela.morales@techhub.org.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "She is 29 and Peruvian.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "International Workshop — Participant Registration Form: \"First name: Daniela | Last name (surname): Morales | Age: 29\" · \"Country: Peru | Nationality: Peruvian\"",
 "feedback_correct_es": "¡Correcto! El formulario muestra exactamente 'Age: 29' y 'Nationality: Peruvian' para Daniela Morales.",
 "feedback_incorrect_es": "Revisa los campos superiores del formulario correspondientes a Daniela Morales (Age y Nationality).",
 "feedback_by_distractor": {
  "a": "34 años y japonesa son los datos de su colega Tomoko Sato, no los de Daniela.",
  "c": "Daniela tiene 29 años, pero su nacionalidad es 'Peruvian' (de Lima, Peru), no mexicana.",
  "d": "Daniela es peruana, pero tiene 29 años (34 es la edad de Tomoko)."
 },
 "explanation_es": "Cruzar nombre, edad y nacionalidad en el bloque correcto evita mezclar datos del participante y de su colega.",
 "example_en": "Daniela Morales is 29 years old, and she is Peruvian.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000120110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Colleague Note: \"Tomoko is 34 years old. She is Japanese, and her city is Osaka.\"",
 "feedback_correct_es": "¡Bien visto! Es Falso: Daniela es de Perú, pero Tomoko es japonesa y su ciudad es Osaka.",
 "feedback_incorrect_es": "Revisa la nota sobre la colega al final del formulario: Tomoko es japonesa (de Osaka), no de Perú.",
 "feedback_by_distractor": {
  "true": "Es falso: Daniela es de Perú, pero el texto indica que Tomoko es japonesa ('She is Japanese, and her city is Osaka.')."
 },
 "explanation_es": "Verifica siempre a qué persona corresponde cada ciudad o país mencionado en el formulario.",
 "example_en": "Tomoko Sato is Japanese; her city is Osaka.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      )
    ;

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000120101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000120101'::uuid
where id = 'A1-U02-ASSESS'
  and current_published_version_id is null;
