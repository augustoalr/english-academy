-- T-41: Semilla completa e idempotente de A1-U03 (nivel A1, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y A1-U03-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_A1_U03.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites), T-17 (unit_assessments), T-18 (niveles A2/B1) y T-36 (semillas U02 y unit_prerequisites).
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para A1-U03):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre A1-U03 o A1-U03-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons y public.units.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Unidad A1-U03 (4 objetivos, 16 ítems de vocabulario)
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
  'A1-U03',
  'A1',
  3,
  'Family & Relationships',
  'Familia y relaciones',
  'Aprende a presentar a los miembros de tu familia y círculo cercano, expresar parentesco y pertenencia con have/has y el posesivo ''s/s'', y describir personas usando adjetivos básicos y this/that.',
  $json$[
 {
  "id": "A1-U03-OUT-01",
  "statement_en": "Identify and name nuclear and basic extended family members in a family tree or photograph.",
  "statement_es": "Identificar y nombrar miembros de la familia nuclear y extendida básica en un árbol familiar o fotografía."
 },
 {
  "id": "A1-U03-OUT-02",
  "statement_en": "Express family relationships and possession using have/has (US base; recognizing UK have got) and the possessive 's / s'.",
  "statement_es": "Expresar relaciones familiares y pertenencia usando have/has (base US; reconocimiento de have got UK) y el posesivo 's / s'."
 },
 {
  "id": "A1-U03-OUT-03",
  "statement_en": "Point out and introduce people using this/that and basic descriptive adjectives in the correct position.",
  "statement_es": "Señalar y presentar personas usando this/that y adjetivos descriptivos básicos en la posición correcta."
 },
 {
  "id": "A1-U03-OUT-04",
  "statement_en": "Ask and answer simple questions about family size and close relationships (for example, 'Do you have any brothers or sisters?').",
  "statement_es": "Formular y responder preguntas sencillas sobre el tamaño de la familia y vínculos cercanos (por ejemplo, 'Do you have any brothers or sisters?')."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-A1-03-01",
  "lemma": "mother / mom",
  "part_of_speech": "noun",
  "meaning_es": "madre / mamá",
  "example_en": "My mom is a nurse, and she is very friendly.",
  "example_translation_es": "Mi mamá es enfermera y es muy amable.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L01",
  "topic_tags": [
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "mom",
  "uk_form": "mum",
  "pronunciation_hint": "'mother' /ˈmʌðər/ con sonido /ð/ suave (lengua entre los dientes); 'mom' /mɑːm/ (US), 'mum' /mʌm/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-02",
  "lemma": "father / dad",
  "part_of_speech": "noun",
  "meaning_es": "padre / papá",
  "example_en": "My dad is 58 years old and lives in Quito.",
  "example_translation_es": "Mi papá tiene 58 años y vive en Quito.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L01",
  "topic_tags": [
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "dad",
  "uk_form": null,
  "pronunciation_hint": "'father' /ˈfɑːðər/ con /ð/ vibrante; 'dad' /dæd/ con vocal abierta.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-03",
  "lemma": "parents",
  "part_of_speech": "noun",
  "meaning_es": "padres (madre y padre; falso amigo: NO significa 'parientes')",
  "example_en": "My parents live in a small house near the park.",
  "example_translation_es": "Mis padres viven en una casa pequeña cerca del parque.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L01",
  "topic_tags": [
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "parents",
  "uk_form": null,
  "pronunciation_hint": "/ˈperənts/ — atención al falso amigo: 'parents' = padres; 'relatives' = parientes.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-04",
  "lemma": "brother",
  "part_of_speech": "noun",
  "meaning_es": "hermano",
  "example_en": "I have a younger brother. His name is Tomas.",
  "example_translation_es": "Tengo un hermano menor. Su nombre es Tomás.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L01",
  "topic_tags": [
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "brother",
  "uk_form": null,
  "pronunciation_hint": "/ˈbrʌðər/ — la 'o' suena /ʌ/ (no /o/) y 'th' es /ð/ suave.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-05",
  "lemma": "sister",
  "part_of_speech": "noun",
  "meaning_es": "hermana",
  "example_en": "She has an older sister in Madrid.",
  "example_translation_es": "Ella tiene una hermana mayor en Madrid.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L01",
  "topic_tags": [
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "sister",
  "uk_form": null,
  "pronunciation_hint": "/ˈsɪstər/ — dos sílabas con acento en la primera (SIS-ter).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-06",
  "lemma": "only child",
  "part_of_speech": "noun_phrase",
  "meaning_es": "hijo único / hija única",
  "example_en": "I don't have any brothers or sisters. I'm an only child.",
  "example_translation_es": "No tengo hermanos ni hermanas. Soy hijo/a único/a.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L01",
  "topic_tags": [
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "only child",
  "uk_form": null,
  "pronunciation_hint": "/ˈoʊnli tʃaɪld/ — siempre se usa con artículo 'an': 'an only child'.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A1-03-07",
  "lemma": "grandmother / grandma",
  "part_of_speech": "noun",
  "meaning_es": "abuela",
  "example_en": "My grandma is 76 years old, and she is very active.",
  "example_translation_es": "Mi abuela tiene 76 años y es muy activa.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L02",
  "topic_tags": [
   "extended_family"
  ],
  "register": "neutral",
  "us_form": "grandma",
  "uk_form": "gran",
  "pronunciation_hint": "'grandma' /ˈɡrænmɑː/ (la 'd' casi no se pronuncia); en UK es muy común 'gran' /ɡræn/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-08",
  "lemma": "aunt",
  "part_of_speech": "noun",
  "meaning_es": "tía",
  "example_en": "This is my mom's sister. She is my aunt Sofia.",
  "example_translation_es": "Esta es la hermana de mi mamá. Es mi tía Sofía.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L02",
  "topic_tags": [
   "extended_family"
  ],
  "register": "neutral",
  "us_form": "aunt",
  "uk_form": null,
  "pronunciation_hint": "/ænt/ o /ɑːnt/ — nunca se pronuncia la 'u' como en español.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-09",
  "lemma": "uncle",
  "part_of_speech": "noun",
  "meaning_es": "tío",
  "example_en": "My uncle Roberto is my father's brother.",
  "example_translation_es": "Mi tío Roberto es el hermano de mi padre.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L02",
  "topic_tags": [
   "extended_family"
  ],
  "register": "neutral",
  "us_form": "uncle",
  "uk_form": null,
  "pronunciation_hint": "/ˈʌŋkəl/ — empieza con sonido /ʌ/ (no /u/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-10",
  "lemma": "cousin",
  "part_of_speech": "noun",
  "meaning_es": "primo / prima (misma palabra para hombre y mujer)",
  "example_en": "My aunt has two children, so I have two cousins.",
  "example_translation_es": "Mi tía tiene dos hijos, así que tengo dos primos.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L02",
  "topic_tags": [
   "extended_family"
  ],
  "register": "neutral",
  "us_form": "cousin",
  "uk_form": null,
  "pronunciation_hint": "/ˈkʌzən/ — 'ou' suena /ʌ/ y la 's' vibra como /z/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-11",
  "lemma": "husband / wife",
  "part_of_speech": "noun",
  "meaning_es": "esposo / esposa",
  "example_en": "Clara's husband is an engineer, and David's wife is a designer.",
  "example_translation_es": "El esposo de Clara es ingeniero y la esposa de David es diseñadora.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L02",
  "topic_tags": [
   "relationships",
   "nuclear_family"
  ],
  "register": "neutral",
  "us_form": "husband / wife",
  "uk_form": null,
  "pronunciation_hint": "'husband' /ˈhʌzbənd/ con /h/ aspirada; 'wife' /waɪf/ (plural irregular: 'wives').",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-12",
  "lemma": "roommate",
  "part_of_speech": "noun",
  "meaning_es": "compañero/a de apartamento o piso",
  "example_en": "My roommate is Canadian, and he is very quiet.",
  "example_translation_es": "Mi compañero de apartamento es canadiense y es muy tranquilo.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L03",
  "topic_tags": [
   "relationships",
   "home"
  ],
  "register": "neutral",
  "us_form": "roommate",
  "uk_form": "flatmate",
  "pronunciation_hint": "'roommate' /ˈruːmmeɪt/ (US); en Reino Unido se usa 'flatmate' /ˈflætmeɪt/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-13",
  "lemma": "neighbor",
  "part_of_speech": "noun",
  "meaning_es": "vecino / vecina",
  "example_en": "Our neighbor is a retired teacher from Peru.",
  "example_translation_es": "Nuestro vecino es un profesor jubilado de Perú.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L03",
  "topic_tags": [
   "relationships",
   "community"
  ],
  "register": "neutral",
  "us_form": "neighbor",
  "uk_form": "neighbour",
  "pronunciation_hint": "/ˈneɪbər/ — 'gh' es muda; ortografía US 'neighbor', UK 'neighbour'.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A1-03-14",
  "lemma": "partner",
  "part_of_speech": "noun",
  "meaning_es": "pareja (también socio/a en contexto laboral)",
  "example_en": "This is my partner, Andrea. We live in Valencia.",
  "example_translation_es": "Esta es mi pareja, Andrea. Vivimos en Valencia.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L03",
  "topic_tags": [
   "relationships"
  ],
  "register": "neutral",
  "us_form": "partner",
  "uk_form": null,
  "pronunciation_hint": "/ˈpɑːrtnər/ — palabra neutra muy habitual entre adultos para referirse a la pareja.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A1-03-15",
  "lemma": "friendly / tall",
  "part_of_speech": "adjective",
  "meaning_es": "amable / alto(a)",
  "example_en": "I have two tall brothers, and my sister is very friendly.",
  "example_translation_es": "Tengo dos hermanos altos y mi hermana es muy amable.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L03",
  "topic_tags": [
   "adjectives",
   "descriptions"
  ],
  "register": "neutral",
  "us_form": "friendly / tall",
  "uk_form": null,
  "pronunciation_hint": "'friendly' /ˈfrendli/ (la 'i' no suena); 'tall' /tɔːl/. Recuerda: los adjetivos nunca llevan '-s'.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A1-03-16",
  "lemma": "married / single",
  "part_of_speech": "adjective",
  "meaning_es": "casado(a) / soltero(a)",
  "example_en": "My older sister is married, and my younger brother is single.",
  "example_translation_es": "Mi hermana mayor está casada y mi hermano menor es soltero.",
  "level": "A1",
  "unit_id": "A1-U03",
  "introduced_at": "A1-U03-L03",
  "topic_tags": [
   "adjectives",
   "relationships"
  ],
  "register": "neutral",
  "us_form": "married / single",
  "uk_form": null,
  "pronunciation_hint": "'married' /ˈmærid/ (dos sílabas); 'single' /ˈsɪŋɡəl/. Se usan siempre con 'be'.",
  "audio_asset_id": null,
  "review_priority": "high"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 2. Lecciones A1-U03-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('A1-U03-L01', 'A1-U03', 1, null, 'published'),
  ('A1-U03-L02', 'A1-U03', 2, null, 'published'),
  ('A1-U03-L03', 'A1-U03', 3, null, 'published'),
  ('A1-U03-L04', 'A1-U03', 4, null, 'published'),
  ('A1-U03-L05', 'A1-U03', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000130101'::uuid,
    'A1-U03-L01',
    1,
    'published',
    'Nuclear Family & the Verb have / has',
    'Familia nuclear y el verbo have / has',
    'Aprende el vocabulario esencial de la familia nuclear y a expresar parentesco con have y has, además de preguntar y responder sobre hermanos con bloques prácticos en inglés estadounidense.',
    17,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Nombrar a los miembros de la familia nuclear (mother/mom, father/dad, parents, brother, sister, only child) evitando el falso amigo 'parents'.",
  "Elegir correctamente entre 'have' (I, you, we, they) y 'has' (he, she, it) para hablar de relaciones familiares.",
  "Usar los bloques 'Do you have any brothers or sisters?' y 'I don't have…' (reconociendo la variante UK 'have got')."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios objetivos sobre familia nuclear y have/has.",
  "Redacta 4 oraciones claras describiendo su familia nuclear (real o ficticia) con have/has."
 ],
 "skill_tags": [
  "vocabulary",
  "grammar",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "function_tags": [
  "FUN-A1-03"
 ],
 "pronunciation_tags": [
  "PRO-A1-03"
 ],
 "sections": [
  {
   "section_id": "A1-U03-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Nombrar a los miembros de la familia nuclear en inglés con naturalidad.",
    "Usar 'have' y 'has' correctamente según el sujeto.",
    "Preguntar y responder sobre hermanos usando 'Do you have…?' y 'I don't have…'."
   ]
  },
  {
   "section_id": "A1-U03-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: hablar de tu familia con un compañero nuevo",
   "body_es": "En un curso o trabajo internacional, una de las preguntas más comunes para romper el hielo es si tienes hermanos o una familia grande. En esta lección aprenderás a responder con seguridad usando 'have / has' sin confundirlo con el verbo 'be' que usaste para la edad."
  },
  {
   "section_id": "A1-U03-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Miembros de la familia nuclear",
   "vocab_refs": [
    "VOC-A1-03-01",
    "VOC-A1-03-02",
    "VOC-A1-03-03",
    "VOC-A1-03-04",
    "VOC-A1-03-05",
    "VOC-A1-03-06"
   ],
   "pronunciation_tip_es": "Foco de pronunciación (PRO-A1-03): En 'mother', 'father' y 'brother', la combinación 'th' se pronuncia /ð/ colocando la punta de la lengua suavemente entre los dientes con vibración (no como una /d/ dura). Nota de variedad: 'mom' (US) = 'mum' (UK)."
  },
  {
   "section_id": "A1-U03-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "El verbo have / has en inglés internacional (base US)",
   "blocks": [
    {
     "subtitle_es": "1. Afirmativo: have vs. has",
     "body_es": "Con 'I, you, we, they' usamos 'have': 'I have two sisters.' / 'We have a small family.' Con tercera persona singular ('he, she, it' o un nombre propio) usamos 'has': 'She has an older brother.' / 'Lucas has a big family.' Nunca digas '*She have'."
    },
    {
     "subtitle_es": "2. Pregunta y negación en bloque (base US)",
     "body_es": "Para preguntar sobre hermanos usa el bloque fijo: 'Do you have any brothers or sisters?' Para negar usa 'I don't have…': 'I don't have any brothers or sisters. I'm an only child.' En inglés estadounidense, 'Do you have…?' y 'I don't have…' son la forma estándar."
    },
    {
     "subtitle_es": "3. Nota pedagógica UK ('have got') y falso amigo 'parents'",
     "body_es": "En Reino Unido es muy frecuente escuchar 'Have you got any brothers or sisters?' y 'I've got a sister' (= 'I have a sister'). Significan exactamente lo mismo: aquí practicas activamente la forma US ('have / Do you have') y reconoces 'have got' al escucharlo. Recuerda también que 'parents' significa 'padres' (madre y padre), nunca 'parientes'."
    }
   ]
  },
  {
   "section_id": "A1-U03-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos naturales en contexto",
   "items": [
    {
     "en": "I have an older sister and a younger brother.",
     "es": "Tengo una hermana mayor y un hermano menor.",
     "note_es": "Con 'I' usamos 'have'; 'older' (mayor) y 'younger' (menor) van antes del sustantivo."
    },
    {
     "en": "Elena has a big family. She has three brothers.",
     "es": "Elena tiene una familia grande. Tiene tres hermanos.",
     "note_es": "Con 'Elena' (she) usamos siempre 'has'."
    },
    {
     "en": "Do you have any brothers or sisters? — No, I don't. I'm an only child.",
     "es": "¿Tienes hermanos o hermanas? — No. Soy hijo/a único/a.",
     "note_es": "Bloque natural de pregunta y respuesta corta en inglés US."
    },
    {
     "en": "My parents live in Bogotá, and my mom is a doctor.",
     "es": "Mis padres viven en Bogotá y mi mamá es médica.",
     "note_es": "'parents' = madre y padre; 'mom' (US) equivale a 'mum' (UK)."
    }
   ]
  },
  {
   "section_id": "A1-U03-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: conversando sobre hermanos en el café",
   "context_es": "Nadia y Daniel conversan durante una pausa de su clase de inglés para adultos.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Nadia",
     "en": "Daniel, do you have a big family?",
     "es": "Daniel, ¿tienes una familia grande?"
    },
    {
     "speaker": "Daniel",
     "en": "Not really. I have one older sister, Sofia. What about you? Do you have any brothers or sisters?",
     "es": "No realmente. Tengo una hermana mayor, Sofía. ¿Y tú? ¿Tienes hermanos o hermanas?"
    },
    {
     "speaker": "Nadia",
     "en": "No, I don't have any brothers or sisters. I'm an only child.",
     "es": "No, no tengo hermanos ni hermanas. Soy hija única."
    },
    {
     "speaker": "Daniel",
     "en": "Where do your parents live?",
     "es": "¿Dónde viven tus padres?"
    },
    {
     "speaker": "Nadia",
     "en": "My mom and dad live in Lima. My mom has a small bakery there.",
     "es": "Mi mamá y mi papá viven en Lima. Mi mamá tiene una pequeña panadería allí."
    }
   ],
   "guided_observation_es": "Observa tres claves del diálogo: (1) 'I have one older sister' frente a 'My mom has a small bakery' (3.ª persona → has). (2) 'Do you have any brothers or sisters?' y 'I don't have…'. (3) 'parents' se refiere a 'mom and dad'."
  },
  {
   "section_id": "A1-U03-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: familia nuclear y have / has",
   "exercises": [
    {
     "exercise_id": "A1-U03-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta del verbo para tercera persona singular.",
     "prompt": "Sofia ___ two younger brothers and one sister.",
     "options": [
      {
       "id": "a",
       "text": "have"
      },
      {
       "id": "b",
       "text": "has"
      },
      {
       "id": "c",
       "text": "is"
      },
      {
       "id": "d",
       "text": "are"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la pregunta estándar en inglés estadounidense sobre hermanos.",
     "prompt": "Quieres preguntarle a un compañero si tiene hermanos o hermanas. ¿Qué dices?",
     "options": [
      {
       "id": "a",
       "text": "Are you have any brothers or sisters?"
      },
      {
       "id": "b",
       "text": "Do you has any brothers or sisters?"
      },
      {
       "id": "c",
       "text": "Do you have any brothers or sisters?"
      },
      {
       "id": "d",
       "text": "You have any brothers or sisters?"
      }
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'have' o 'has' según el sujeto.",
     "prompt": "Completa la oración con la forma correcta (1 palabra):",
     "stimulus": "My parents ___ a small house near the park.",
     "input_hint_es": "Escribe 1 palabra: 'have' o 'has'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma correcta para tercera persona singular.",
     "prompt": "Completa la oración sobre Daniel (1 palabra):",
     "stimulus": "Daniel ___ an older sister in Madrid.",
     "input_hint_es": "Escribe 1 palabra: 'have' o 'has'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para decir que no tienes hermanos ni hermanas.",
     "prompt": "Construye la oración negativa correctamente:",
     "tokens": [
      "sisters.",
      "have",
      "I",
      "brothers",
      "don't",
      "any",
      "or"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L01-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada palabra en inglés con su significado exacto en español.",
     "prompt": "Relaciona el vocabulario de familia nuclear:",
     "left_items": [
      {
       "id": "L1",
       "text": "parents"
      },
      {
       "id": "L2",
       "text": "only child"
      },
      {
       "id": "L3",
       "text": "older sister"
      },
      {
       "id": "L4",
       "text": "younger brother"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "hermana mayor"
      },
      {
       "id": "R2",
       "text": "hermano menor"
      },
      {
       "id": "R3",
       "text": "padres (madre y padre)"
      },
      {
       "id": "R4",
       "text": "hijo único / hija única"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U03-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: presenta tu familia nuclear",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 3 a 4 oraciones sobre tu familia nuclear (real o ficticia) indicando si tienes hermanos o si eres hijo/a único/a, y añadiendo un dato sobre tu madre, padre o hermano/a usando 'have' o 'has'. Luego léelas en voz alta cuidando el sonido /ð/ en 'mother, father, brother'.",
   "required_elements_es": [
    "Al menos una oración con 'I have…' o 'I don't have… / I'm an only child.'",
    "Al menos una oración en 3.ª persona usando 'has'.",
    "Uso correcto de 'parents', 'mom/dad', 'brother' o 'sister'."
   ],
   "model_response_en": "I have a small family. I have one younger brother, and his name is Lucas. My parents live in Medellin. My mom has a design studio, and my dad is an accountant.",
   "model_response_es": "Tengo una familia pequeña. Tengo un hermano menor y su nombre es Lucas. Mis padres viven en Medellín. Mi mamá tiene un estudio de diseño y mi papá es contador.",
   "self_assessment_checklist_es": [
    "¿Usé 'have' con I/my parents y 'has' con he/she?",
    "¿Evité traducir 'parents' como 'parientes'?",
    "¿Practiqué en voz alta el sonido suave /ð/ en 'mother, father, brother'?"
   ]
  },
  {
   "section_id": "A1-U03-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Usa 'have' con I/you/we/they y 'has' con he/she/it.",
    "Bloques clave en inglés US: 'Do you have any brothers or sisters?' y 'I don't have…' (equivalente UK: 'have got').",
    "'parents' significa siempre 'padres' (madre y padre), nunca 'parientes'."
   ],
   "reflection_prompt_es": "¿Recuerdas cuándo usar 'has' en lugar de 'have'? Piensa en dos frases sobre alguien de tu familia.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U03-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-06",
     "linked_exercise_id": "A1-U03-L01-EX01",
     "rationale_es": "Concordancia del verbo de posesión en tercera persona singular con nombres propios."
    },
    {
     "review_item_id": "REV-A1-U03-02",
     "target_type": "functional_phrase",
     "target_ref": "GRM-A1-06",
     "linked_exercise_id": "A1-U03-L01-EX02",
     "rationale_es": "Formulación correcta de la pregunta estándar sobre hermanos con auxiliar en inglés estadounidense."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000130201'::uuid,
    'A1-U03-L02',
    1,
    'published',
    'Extended Family & Possessive ''s / s''',
    'Familia extendida y el posesivo ''s / s''',
    'Amplía tu vocabulario con la familia extendida y domina el genitivo sajón (''s en singular y s'' en plural regular) para expresar parentesco y pertenencia sin traducir literalmente con ''of''.',
    18,
    $json${
 "prerequisites": [
  "A1-U03-L01"
 ],
 "learning_objectives": [
  "Identificar y usar el vocabulario de familia extendida y matrimonio (grandma/gran, aunt, uncle, cousin, husband, wife).",
  "Formar correctamente el posesivo con 's para un poseedor singular ('my mom's sister') y con s' para un poseedor plural terminado en -s ('my parents' house').",
  "Distinguir en contexto el posesivo 's de la contracción 's (= is) y pronunciar /s/, /z/ o /ɪz/."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios objetivos sobre familia extendida y posesivo 's / s'.",
  "Escribe 4 frases describiendo parentescos de su familia extendida usando 's y s'."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "function_tags": [
  "FUN-A1-03"
 ],
 "pronunciation_tags": [
  "PRO-A1-03"
 ],
 "sections": [
  {
   "section_id": "A1-U03-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Nombrar abuelos, tíos, primos y esposos en inglés.",
    "Construir expresiones de parentesco y posesión con 's (singular) y s' (plural en -s).",
    "Diferenciar cuándo 's indica posesión y cuándo es la contracción de 'is'."
   ]
  },
  {
   "section_id": "A1-U03-L02-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: explicar quién es quién en una reunión familiar",
   "body_es": "En español decimos 'la hermana de mi mamá' o 'la casa de mis padres'. En inglés, cuando el poseedor es una persona, casi nunca usamos 'of': colocamos primero a la persona con 's (o s' en plural) y después el parentesco o el objeto."
  },
  {
   "section_id": "A1-U03-L02-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Familia extendida y pareja casada",
   "vocab_refs": [
    "VOC-A1-03-07",
    "VOC-A1-03-08",
    "VOC-A1-03-09",
    "VOC-A1-03-10",
    "VOC-A1-03-11"
   ],
   "pronunciation_tip_es": "Foco de pronunciación (PRO-A1-03): El posesivo 's y el plural -s tienen tres sonidos según el sonido anterior: /s/ tras consonante sorda ('aunt's' /ænts/), /z/ tras vocal o consonante sonora ('mom's' /mɑːmz/, 'dad's' /dædz/), y /ɪz/ tras sonidos silbantes ('Carlos's' /ˈkɑːrloʊsɪz/, 'Alice's' /ˈælɪsɪz/)."
  },
  {
   "section_id": "A1-U03-L02-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "El posesivo 's / s' y su contraste con 's = is",
   "blocks": [
    {
     "subtitle_es": "1. Poseedor singular: persona + 's + sustantivo",
     "body_es": "Coloca primero a la persona y añade 's sin artículo 'the' antes del segundo sustantivo: 'my mom's sister' (la hermana de mi mamá), 'Clara's husband' (el esposo de Clara), 'my father's brother' (el hermano de mi padre). Evita traducir palabra por palabra como '*the sister of my mom'."
    },
    {
     "subtitle_es": "2. Poseedor plural terminado en -s: añade solo el apóstrofo (s')",
     "body_es": "Cuando el poseedor ya es un plural regular terminado en -s, añadimos únicamente el apóstrofo al final sin repetir otra 's': 'my parents' house' (la casa de mis padres), 'my cousins' car' (el auto de mis primos). Atención a la diferencia: 'my sister's apartment' (de una hermana) vs. 'my sisters' apartment' (de mis hermanas)."
    },
    {
     "subtitle_es": "3. No confundas 's posesivo con 's = is",
     "body_es": "Fíjate en lo que viene después de 's: si sigue un sustantivo poseído o un parentesco, es posesivo ('Elena's aunt is a teacher' = la tía de Elena). Si sigue una edad, profesión, nacionalidad o adjetivo, es la contracción de 'is' ('Elena's 32' = Elena is 32; 'Elena's friendly' = Elena is friendly)."
    }
   ]
  },
  {
   "section_id": "A1-U03-L02-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contexto",
   "items": [
    {
     "en": "This is my mom's sister. She is my aunt Clara.",
     "es": "Esta es la hermana de mi mamá. Es mi tía Clara.",
     "note_es": "'mom's sister' = poseedor singular + 's + sustantivo."
    },
    {
     "en": "My parents' house is in Guadalajara.",
     "es": "La casa de mis padres está en Guadalajara.",
     "note_es": "'parents' ya es plural en -s, por eso lleva solo apóstrofo: parents'."
    },
    {
     "en": "David's wife is Colombian, and David's 34 years old.",
     "es": "La esposa de David es colombiana y David tiene 34 años.",
     "note_es": "El primer 's es posesivo (David's wife); el segundo es contracción de 'is' (David is 34)."
    },
    {
     "en": "My uncle's son is my cousin Mateo.",
     "es": "El hijo de mi tío es mi primo Mateo.",
     "note_es": "'cousin' sirve igual para primo y para prima."
    }
   ]
  },
  {
   "section_id": "A1-U03-L02-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: explicando la foto de familia",
   "context_es": "Camila le muestra a Owen una fotografía de la cena de aniversario de sus padres.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Owen",
     "en": "Nice photo, Camila! Is this your parents' house?",
     "es": "¡Linda foto, Camila! ¿Esta es la casa de tus padres?"
    },
    {
     "speaker": "Camila",
     "en": "Yes, it is. And this woman is my grandma Rosa. She's my dad's mother.",
     "es": "Sí, lo es. Y esta mujer es mi abuela Rosa. Es la madre de mi papá."
    },
    {
     "speaker": "Owen",
     "en": "Who is the man next to your grandma?",
     "es": "¿Quién es el hombre al lado de tu abuela?"
    },
    {
     "speaker": "Camila",
     "en": "He's my uncle Jorge, my dad's brother. And his wife is my aunt Marta.",
     "es": "Es mi tío Jorge, el hermano de mi papá. Y su esposa es mi tía Marta."
    },
    {
     "speaker": "Owen",
     "en": "Do they have any children?",
     "es": "¿Ellos tienen hijos?"
    },
    {
     "speaker": "Camila",
     "en": "Yes, they have two children. Jorge's daughter is my cousin Lucia.",
     "es": "Sí, tienen dos hijos. La hija de Jorge es mi prima Lucía."
    }
   ],
   "guided_observation_es": "Observa los distintos posesivos del diálogo: 'your parents' house' (plural en -s → s'), 'my dad's mother', 'my dad's brother' y 'Jorge's daughter' (singular → 's). También nota 'She's' y 'He's' como contracciones de 'is'."
  },
  {
   "section_id": "A1-U03-L02-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: familia extendida y posesivo 's / s'",
   "exercises": [
    {
     "exercise_id": "A1-U03-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma natural en inglés para expresar 'la hermana de mi mamá'.",
     "prompt": "Aunt Clara is ___.",
     "options": [
      {
       "id": "a",
       "text": "the sister of my mom"
      },
      {
       "id": "b",
       "text": "my mom's sister"
      },
      {
       "id": "c",
       "text": "my moms sister"
      },
      {
       "id": "d",
       "text": "my sister's mom"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el posesivo plural correcto de 'parents'.",
     "prompt": "Escribe el posesivo de 'parents' (1 palabra con apóstrofo):",
     "stimulus": "We are at my ___ house for dinner.",
     "input_hint_es": "Recuerda que 'parents' ya termina en -s.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el parentesco exacto en inglés.",
     "prompt": "Completa la definición familiar (1 palabra en inglés):",
     "stimulus": "My father's brother is my ___.",
     "input_hint_es": "Escribe 1 palabra de familia extendida en inglés.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L02-EX04",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para presentar a la esposa de David.",
     "prompt": "Construye la oración con posesivo correctamente:",
     "tokens": [
      "is",
      "a",
      "wife",
      "David's",
      "designer."
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L02-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Reescribe la frase usando el posesivo 's en lugar de 'of'.",
     "prompt": "Transforma a la forma natural con 's:",
     "stimulus": "The husband of Clara is an engineer.",
     "input_hint_es": "Empieza con 'Clara's…' y escribe la oración completa.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L02-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde con la palabra en inglés que nombra a la hija o al hijo de tus tíos.",
     "prompt": "¿Cómo se dice 'primo' o 'prima' en inglés (1 palabra)?",
     "stimulus": "My aunt's child is my ___.",
     "input_hint_es": "Escribe 1 palabra en inglés.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U03-L02-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: mini mapa de tu familia extendida",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones sobre tu familia extendida (real o inventada) conectando a distintas personas con 's y s' (por ejemplo, abuela, tía, tío, primo o esposo/a). Luego léelas en voz alta prestando atención al sonido /s/, /z/ o /ɪz/ del posesivo.",
   "required_elements_es": [
    "Al menos dos ejemplos de posesivo singular con 's ('my mom's…', 'my uncle's…').",
    "Al menos un ejemplo de posesivo plural con s' ('my parents'…' o 'my cousins'…').",
    "Al menos tres palabras de familia extendida (grandma, aunt, uncle, cousin, husband, wife)."
   ],
   "model_response_en": "My dad's mother is my grandma Elena, and she is 74. My mom's brother is my uncle Luis. Luis's wife is my aunt Carmen, and their son is my cousin Diego. We often meet at my parents' house on Sunday.",
   "model_response_es": "La madre de mi papá es mi abuela Elena, y tiene 74 años. El hermano de mi mamá es mi tío Luis. La esposa de Luis es mi tía Carmen, y su hijo es mi primo Diego. A menudo nos reunimos en la casa de mis padres los domingos.",
   "self_assessment_checklist_es": [
    "¿Coloque primero a la persona poseedora seguida de 's y luego el parentesco u objeto?",
    "¿Usé solo el apóstrofo al final en el plural regular 'parents''?",
    "¿Evité traducir literalmente con 'the … of …' para personas?"
   ]
  },
  {
   "section_id": "A1-U03-L02-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Para un poseedor singular usa 's ('my mom's sister', 'Clara's husband').",
    "Para un poseedor plural terminado en -s usa solo apóstrofo s' ('my parents' house').",
    "Comprueba siempre si 's va seguido de un sustantivo (posesivo) o de un adjetivo/edad (contracción de 'is')."
   ],
   "reflection_prompt_es": "¿En qué frase te cuesta más recordar colocar al poseedor antes que el objeto o parentesco?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U03-03",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-07",
     "linked_exercise_id": "A1-U03-L02-EX01",
     "rationale_es": "Orden correcto del genitivo sajón singular para expresar parentescos sin usar 'of'."
    },
    {
     "review_item_id": "REV-A1-U03-04",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-07",
     "linked_exercise_id": "A1-U03-L02-EX05",
     "rationale_es": "Transformación de estructuras posesivas con personas al genitivo sajón natural."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000130301'::uuid,
    'A1-U03-L03',
    1,
    'published',
    'Describing People: Basic Adjectives & this / that',
    'Describir personas: adjetivos básicos y this / that',
    'Aprende a presentar a tu pareja, compañero de apartamento o vecinos usando this y that, y a colocar adjetivos descriptivos en la posición correcta sin pluralizarlos.',
    17,
    $json${
 "prerequisites": [
  "A1-U03-L02"
 ],
 "learning_objectives": [
  "Nombrar personas cercanas fuera de la familia nuclear (roommate/flatmate, neighbor/neighbour, partner) y adjetivos básicos (young, old, tall, friendly, married, single).",
  "Colocar los adjetivos antes del sustantivo ('a friendly neighbor', 'an older brother') o después del verbo 'be' ('My sister is very friendly') manteniéndolos siempre invariables.",
  "Usar 'this' (persona u objeto cercano) y 'that' (persona u objeto lejano) al presentar personas o señalar una foto."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios objetivos sobre adjetivos y this/that.",
  "Presenta por escrito a 3 personas de su círculo cercano aplicando orden e invariabilidad de adjetivos."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "function_tags": [
  "FUN-A1-03"
 ],
 "pronunciation_tags": [
  "PRO-A1-03"
 ],
 "sections": [
  {
   "section_id": "A1-U03-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Hablar de tu pareja, compañero de apartamento y vecinos (con equivalentes US/UK).",
    "Aplicar las dos reglas de oro del adjetivo en inglés: posición antes del sustantivo e invariabilidad.",
    "Presentar y señalar personas con 'this' (cerca) y 'that' (lejos)."
   ]
  },
  {
   "section_id": "A1-U03-L03-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: presentar a tus personas cercanas en un evento",
   "body_es": "Cuando presentas a tu pareja, a tu compañero de apartamento o a un vecino, necesitas señalar quién es ('This is my partner…', 'That is our neighbor…') y añadir una cualidad simple ('He is very friendly', 'She is a tall woman'). Dominar el orden del adjetivo evita uno de los errores más visibles al pasar del español al inglés."
  },
  {
   "section_id": "A1-U03-L03-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Vínculos cercanos y adjetivos descriptivos básicos",
   "vocab_refs": [
    "VOC-A1-03-12",
    "VOC-A1-03-13",
    "VOC-A1-03-14",
    "VOC-A1-03-15",
    "VOC-A1-03-16"
   ],
   "pronunciation_tip_es": "Foco de pronunciación (PRO-A1-03): 'this' (/ðɪs/) y 'that' (/ðæt/) empiezan con el mismo sonido suave /ð/ de 'mother, father, brother'. En 'this' la vocal /ɪ/ es corta y relajada."
  },
  {
   "section_id": "A1-U03-L03-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Posición e invariabilidad del adjetivo + preview de this / that",
   "blocks": [
    {
     "subtitle_es": "1. Posición del adjetivo: ANTES del sustantivo o DESPUÉS de 'be'",
     "body_es": "A diferencia del español ('un hermano mayor', 'una familia grande'), en inglés el adjetivo va ANTES del sustantivo: 'an older brother', 'a big family', 'a friendly neighbor'. También puede ir después del verbo 'be': 'My sister is very friendly.' / 'My cousin is married.'"
    },
    {
     "subtitle_es": "2. Invariabilidad total: los adjetivos nunca llevan género ni '-s'",
     "body_es": "En inglés el adjetivo jamás cambia aunque el sustantivo sea femenino o plural: 'two tall brothers' (nunca '*two talls brothers'), 'three young cousins' (nunca '*youngs cousins'), 'My parents are married' (nunca '*marrieds')."
    },
    {
     "subtitle_es": "3. Preview de 'this' (cerca) y 'that' (lejos) para presentar personas",
     "body_es": "Usamos 'This is…' para presentar a alguien que está a nuestro lado o muy cerca ('This is my partner, Andrea.'). Usamos 'That is…' (o 'That's…') para señalar a alguien que está al otro lado de la sala o más lejos ('That is our neighbor, Mr. Ortiz.')."
    }
   ]
  },
  {
   "section_id": "A1-U03-L03-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contexto",
   "items": [
    {
     "en": "This is my roommate, Alex. He is very friendly.",
     "es": "Este es mi compañero de apartamento, Alex. Es muy amable.",
     "note_es": "'This is…' presenta a alguien cercano; en UK se dice 'flatmate'."
    },
    {
     "en": "That is my uncle Luis over there. He is a tall man.",
     "es": "Ese de allá es mi tío Luis. Es un hombre alto.",
     "note_es": "'That is…' señala a alguien lejos; 'tall' va antes de 'man'."
    },
    {
     "en": "I have two young cousins in Monterrey.",
     "es": "Tengo dos primos jóvenes en Monterrey.",
     "note_es": "'young' no lleva '-s' aunque 'cousins' sea plural."
    },
    {
     "en": "My older brother is married, and I am single.",
     "es": "Mi hermano mayor está casado y yo soy soltero/a.",
     "note_es": "'married' y 'single' van después del verbo 'be'."
    }
   ]
  },
  {
   "section_id": "A1-U03-L03-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: presentando amigos y vecinos en una reunión",
   "context_es": "Bruno presenta a personas de su edificio durante una reunión informal en la terraza.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Bruno",
     "en": "Hey, Sara! This is my partner, Paula. Paula, this is Sara from my English class.",
     "es": "¡Hola, Sara! Esta es mi pareja, Paula. Paula, esta es Sara de mi clase de inglés."
    },
    {
     "speaker": "Sara",
     "en": "Nice to meet you, Paula! Do you live in this building too?",
     "es": "¡Mucho gusto, Paula! ¿Tú también vives en este edificio?"
    },
    {
     "speaker": "Paula",
     "en": "Yes! And that is our neighbor, Mr. Chen, near the door. He is a very friendly man.",
     "es": "¡Sí! Y ese de allá cerca de la puerta es nuestro vecino, el señor Chen. Es un hombre muy amable."
    },
    {
     "speaker": "Sara",
     "en": "Great! And who is the tall man next to him?",
     "es": "¡Genial! ¿Y quién es el hombre alto junto a él?"
    },
    {
     "speaker": "Bruno",
     "en": "That's my older brother, Diego. He is married and has two young daughters.",
     "es": "Ese es mi hermano mayor, Diego. Está casado y tiene dos hijas pequeñas."
    }
   ],
   "guided_observation_es": "Fíjate en el contraste 'This is my partner, Paula' (al lado) frente a 'that is our neighbor… near the door' (lejos), y en todos los adjetivos invariables antes del sustantivo: 'a very friendly man', 'the tall man', 'my older brother', 'two young daughters'."
  },
  {
   "section_id": "A1-U03-L03-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: adjetivos básicos y this / that",
   "exercises": [
    {
     "exercise_id": "A1-U03-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración con el orden e invariabilidad de adjetivo correctos.",
     "prompt": "¿Cuál de las siguientes oraciones es completamente correcta en inglés?",
     "options": [
      {
       "id": "a",
       "text": "I have two brothers talls."
      },
      {
       "id": "b",
       "text": "I have two talls brothers."
      },
      {
       "id": "c",
       "text": "I have two tall brothers."
      },
      {
       "id": "d",
       "text": "I have two brothers tall."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L03-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la frase correcta para señalar a alguien que está lejos, al otro lado de la sala.",
     "prompt": "Señalas a tu vecino que está al otro lado de la calle. ¿Qué dices?",
     "options": [
      {
       "id": "a",
       "text": "This is our neighbor over there."
      },
      {
       "id": "b",
       "text": "That is our neighbor over there."
      },
      {
       "id": "c",
       "text": "That are our neighbor over there."
      },
      {
       "id": "d",
       "text": "This are our neighbor over there."
      }
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'This' o 'That' para presentar a alguien que está justo a tu lado.",
     "prompt": "Completa la presentación de tu pareja que está junto a ti (1 palabra):",
     "stimulus": "___ is my partner, Andrea. Nice to meet you!",
     "input_hint_es": "Escribe 1 palabra: 'This' o 'That'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L03-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el adjetivo en inglés que significa 'amable'.",
     "prompt": "Completa la descripción de tu vecina (1 palabra en inglés):",
     "stimulus": "Our neighbor is a very ___ woman.",
     "input_hint_es": "Escribe 1 adjetivo del vocabulario de esta lección.",
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L03-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras respetando la posición del adjetivo antes del sustantivo.",
     "prompt": "Construye la oración correctamente:",
     "tokens": [
      "family.",
      "a",
      "have",
      "We",
      "big"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-06",
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L03-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada adjetivo o palabra de vínculo con su significado en español.",
     "prompt": "Relaciona inglés y español:",
     "left_items": [
      {
       "id": "L1",
       "text": "roommate"
      },
      {
       "id": "L2",
       "text": "married"
      },
      {
       "id": "L3",
       "text": "single"
      },
      {
       "id": "L4",
       "text": "neighbor"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "vecino / vecina"
      },
      {
       "id": "R2",
       "text": "casado / casada"
      },
      {
       "id": "R3",
       "text": "compañero/a de apartamento"
      },
      {
       "id": "R4",
       "text": "soltero / soltera"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U03-L03-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: presenta a tres personas cercanas",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones presentando a 3 personas de tu entorno (pareja, compañero de apartamento, vecino o mejor amigo) usando 'This is…', 'That is…' y al menos 3 adjetivos básicos (friendly, tall, young, old, married, single).",
   "required_elements_es": [
    "Uso de 'This is…' y 'That is…'.",
    "Al menos un adjetivo delante de un sustantivo ('a friendly roommate').",
    "Al menos un adjetivo después de 'be' ('She is married').",
    "Cero plurales en los adjetivos."
   ],
   "model_response_en": "This is my roommate, Tomas. He is a friendly young designer, and he is single. That is our neighbor, Laura, near the stairs. She is married and has a small family.",
   "model_response_es": "Este es mi compañero de apartamento, Tomás. Es un diseñador joven y amable, y es soltero. Esa de allá cerca de las escaleras es nuestra vecina, Laura. Está casada y tiene una familia pequeña.",
   "self_assessment_checklist_es": [
    "¿Coloqué el adjetivo ANTES del sustantivo cuando lo acompañaba?",
    "¿Mantuve todos los adjetivos sin '-s' incluso con sustantivos plurales?",
    "¿Usé 'This is' para cercanía y 'That is' para distancia?"
   ]
  },
  {
   "section_id": "A1-U03-L03-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "En inglés el adjetivo va antes del sustantivo ('a friendly neighbor') o después de 'be' ('She is friendly').",
    "Los adjetivos son 100 % invariables: nunca cambian por género ni llevan '-s' en plural.",
    "Usa 'This is…' para presentar a alguien cercano y 'That is…' para señalar a alguien a distancia."
   ],
   "reflection_prompt_es": "¿Qué adjetivo tiendes a poner después del sustantivo por influencia del español? Crea dos frases corrigiéndolo.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U03-05",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-08",
     "linked_exercise_id": "A1-U03-L03-EX01",
     "rationale_es": "Posición prenominal e invariabilidad de adjetivos descriptivos con sustantivos plurales."
    },
    {
     "review_item_id": "REV-A1-U03-06",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-08",
     "linked_exercise_id": "A1-U03-L03-EX02",
     "rationale_es": "Contraste demostrativo singular según distancia al señalar personas."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000130401'::uuid,
    'A1-U03-L04',
    1,
    'published',
    'Family Tree Reading & Photo Conversation',
    'Lectura de árbol familiar y conversación sobre una foto',
    'Lee la descripción de una familia internacional para mapear cada parentesco con precisión y sigue una conversación guiada sobre una foto familiar con equivalentes US y UK.',
    18,
    $json${
 "prerequisites": [
  "A1-U03-L03"
 ],
 "learning_objectives": [
  "Extraer vínculos familiares, edades y descripciones de un texto breve (70–90 palabras) sobre un árbol genealógico.",
  "Verificar afirmaciones verdaderas y falsas contrastando posesivos 's y negaciones exactas en la lectura.",
  "Identificar quién es cada persona en un guion de conversación sobre una fotografía familiar."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión sobre el texto familiar y el guion.",
  "Redacta un mini árbol familiar de 4 líneas conectando a 4 personas con 's y adjetivos."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-06",
  "GRM-A1-07",
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "function_tags": [
  "FUN-A1-03"
 ],
 "pronunciation_tags": [
  "PRO-A1-03"
 ],
 "sections": [
  {
   "section_id": "A1-U03-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer una descripción familiar y reconstruir quién es pariente de quién sin confundir los nombres.",
    "Detectar pistas clave en frases con 's, 'has' y negaciones ('is not married', 'doesn't have').",
    "Seguir una conversación clara sobre una foto familiar reconociendo variantes US y UK."
   ]
  },
  {
   "section_id": "A1-U03-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura: traza las conexiones entre nombres",
   "body_es": "Cuando lees un texto con varios familiares, subraya mentalmente el nombre principal y anota qué relación tiene cada persona con él ('Mateo's mom', 'Rosa's brother', 'Carlos's wife'). Así nunca mezclas edades ni profesiones."
  },
  {
   "section_id": "A1-U03-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: El árbol familiar de Mateo",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "A1",
    "level_rationale": "Descripción familiar breve de nivel A1 con vocabulario de VOC-A1-03, have/has, posesivo 's/s' y adjetivos básicos; vocabulario nuevo controlado en glosario.",
    "word_count": 82,
    "new_vocabulary_count": 2,
    "comprehension_objectives": [
     "Identificar los parentescos exactos entre los miembros de la familia de Mateo.",
     "Distinguir estado civil, edades y profesiones mencionadas en la lectura."
    ]
   },
   "passage_title_en": "Mateo's Family Tree",
   "passage_en": "My name is Mateo, and I have a close family in Santiago. My parents' names are Rosa and Hector. My mom is a friendly nurse, and my dad is an architect. I have one older sister, Valeria. She is 31 and married. Valeria's husband is Gabriel, and they have a young son, Lucas. My mom's brother is my uncle Pablo. He is tall and single. He is not married, and he lives with his roommate, Ben, near my parents' house.",
   "glossary_es": [
    {
     "en": "close family",
     "es": "familia unida / cercana"
    },
    {
     "en": "lives with",
     "es": "vive con"
    }
   ]
  },
  {
   "section_id": "A1-U03-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de audio: mostrando una foto familiar (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la vista de texto, lee este diálogo en voz alta cuidando el sonido /ð/ en 'this, that, mother, brother'. En la fase de audio se añadirá la grabación neural clara (~95 palabras/minuto).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 95,
    "speakers": [
     "Paula (female, international clear)",
     "Sam (male, US)"
    ]
   },
   "transcript_en": "Sam: Is that a photo of your family, Paula?\nPaula: Yes! Look, this is my grandma Beatriz in the center. She is 78 years old.\nSam: She has a warm smile! And who is the woman on the left?\nPaula: That is my aunt Elena, my mom's sister. She is a doctor in Lima.\nSam: Nice! Do you have any cousins in this photo?\nPaula: Yes, Elena has one son. That tall young man on the right is my cousin Diego. He is 24 and single.",
   "pronunciation_reading_cue_es": "Al leer en voz alta, distingue el posesivo /z/ en 'mom's sister' y la /ð/ suave en 'this, that, grandma'."
  },
  {
   "section_id": "A1-U03-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de comprensión del árbol familiar y la foto",
   "exercises": [
    {
     "exercise_id": "A1-U03-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la lectura 'Mateo's Family Tree'.",
     "prompt": "¿Quién es Gabriel en la familia de Mateo?",
     "options": [
      {
       "id": "a",
       "text": "He is Mateo's father."
      },
      {
       "id": "b",
       "text": "He is Valeria's husband."
      },
      {
       "id": "c",
       "text": "He is Pablo's roommate."
      },
      {
       "id": "d",
       "text": "He is Mateo's younger brother."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la lectura 'Mateo's Family Tree'.",
     "prompt": "¿Quién es el tío Pablo?",
     "options": [
      {
       "id": "a",
       "text": "He is Hector's brother."
      },
      {
       "id": "b",
       "text": "He is Valeria's son."
      },
      {
       "id": "c",
       "text": "He is Rosa's brother (Mateo's mom's brother)."
      },
      {
       "id": "d",
       "text": "He is Gabriel's brother."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según 'Mateo's Family Tree'.",
     "prompt": "Uncle Pablo is married.",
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
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según 'Mateo's Family Tree'.",
     "prompt": "Valeria and Gabriel have a young son named Lucas.",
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
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja a cada persona de la lectura con su relación o rol exacto.",
     "prompt": "Relaciona persona y parentesco según 'Mateo's Family Tree':",
     "left_items": [
      {
       "id": "L1",
       "text": "Rosa"
      },
      {
       "id": "L2",
       "text": "Valeria"
      },
      {
       "id": "L3",
       "text": "Pablo"
      },
      {
       "id": "L4",
       "text": "Ben"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Mateo's older sister"
      },
      {
       "id": "R2",
       "text": "Pablo's roommate"
      },
      {
       "id": "R3",
       "text": "Mateo's mother"
      },
      {
       "id": "R4",
       "text": "Mateo's uncle"
      }
     ],
     "skill_tags": [
      "reading",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L04-EX06",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la edad del primo Diego según el guion de la foto familiar.",
     "prompt": "Escribe la edad de Diego según la conversación entre Paula y Sam (en cifras o letras):",
     "stimulus": "Paula's cousin Diego is ___ years old and single.",
     "input_hint_es": "Escribe el número que menciona Paula en el guion.",
     "skill_tags": [
      "reading",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U03-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: describe una foto de tu familia o círculo cercano",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Imagina que muestras una foto real o ficticia a un amigo internacional. Escribe 4 oraciones identificando a 3 o 4 personas (en el centro, a la izquierda, a la derecha) usando 'This is…', 'That is…', posesivo 's y un adjetivo descriptivo por persona.",
   "required_elements_es": [
    "Al menos una frase con 'This is…' y una con 'That is…'.",
    "Al menos una conexión con posesivo 's ('my mom's sister', 'my sister's husband').",
    "Al menos dos adjetivos básicos en posición correcta."
   ],
   "model_response_en": "Look at this family photo. This is my grandma Luisa in the center; she is 75 and very friendly. That is my aunt Ana on the left, my dad's sister. And that tall man on the right is Ana's husband, Jorge.",
   "model_response_es": "Mira esta foto familiar. Esta es mi abuela Luisa en el centro; tiene 75 años y es muy amable. Esa es mi tía Ana a la izquierda, la hermana de mi papá. Y ese hombre alto a la derecha es el esposo de Ana, Jorge.",
   "self_assessment_checklist_es": [
    "¿Identifiqué claramente la relación de cada persona con posesivo 's o adjetivo posesivo?",
    "¿Usé 'be' para la edad y los adjetivos, y 'have/has' para relaciones o hijos?",
    "¿Leí la descripción en voz alta practicando 'this/that' y 's?"
   ]
  },
  {
   "section_id": "A1-U03-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Leer un árbol familiar consiste en seguir las cadenas de posesivo 's ('my mom's brother' = uncle).",
    "En preguntas de Verdadero/Falso, confirma siempre los adjetivos opuestos (married vs. single) y las negaciones ('is not married').",
    "Las expresiones 'in the center', 'on the left' y 'on the right' ayudan a describir fotos con claridad."
   ],
   "reflection_prompt_es": "¿Qué parte te resultó más útil para no confundir los parentescos en la lectura de hoy?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U03-07",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A1-03-09",
     "linked_exercise_id": "A1-U03-L04-EX05",
     "rationale_es": "Relacionar miembros de un árbol familiar interpretando cadenas de posesión."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000130501'::uuid,
    'A1-U03-L05',
    1,
    'published',
    'Integration: Introducing Your Family & Close Circle',
    'Integración: presenta a tu familia y círculo cercano',
    'Integra todo A1-U03: have/has, posesivo ''s/s'', posición e invariabilidad de adjetivos, this/that y variantes US/UK antes de realizar la Evaluación de Unidad.',
    20,
    $json${
 "prerequisites": [
  "A1-U03-L04"
 ],
 "learning_objectives": [
  "Combinar have/has, posesivo 's/s', adjetivos básicos y this/that en conversaciones naturales sobre familia y vínculos.",
  "Reconocer las equivalencias US y UK clave de la unidad (mom/mum, grandma/gran, roommate/flatmate, neighbor/neighbour, have/have got).",
  "Redactar un párrafo guiado (45–60 palabras) describiendo a 3–4 personas cercanas y autoevaluarlo con rúbrica."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de cierre de unidad.",
  "Redacta un párrafo de 45–60 palabras cumpliendo los 5 criterios de la rúbrica de autoevaluación."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-06",
  "GRM-A1-07",
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "function_tags": [
  "FUN-A1-03"
 ],
 "pronunciation_tags": [
  "PRO-A1-03"
 ],
 "sections": [
  {
   "section_id": "A1-U03-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Consolidar el uso combinado de have/has, posesivo 's/s', adjetivos y this/that.",
    "Reconocer sin esfuerzo las variantes US y UK frecuentes al hablar de familia y hogar.",
    "Completar tu párrafo final de presentación familiar listo para la Evaluación de Unidad A1-U03."
   ]
  },
  {
   "section_id": "A1-U03-L05-S02",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Repaso integrador: equivalentes US/UK y los 5 errores a evitar en A1-U03",
   "blocks": [
    {
     "subtitle_es": "1. Equivalentes US (base del curso) vs. UK en A1-U03",
     "body_es": "mom (US) = mum (UK) · grandma (US) = gran (UK) · roommate (US) = flatmate (UK) · neighbor (US) = neighbour (UK) · 'Do you have a sister? / I have a sister' (US) = 'Have you got a sister? / I've got a sister' (UK). Todos son totalmente correctos y comprensibles."
    },
    {
     "subtitle_es": "2. Los 5 errores clave que ya sabes evitar en A1-U03",
     "body_es": "(1) Usar 'has' en 3.ª persona singular ('She has a sister', nunca '*She have'). (2) Preguntar con 'Do you have…?' y negar con 'I don't have…' (nunca '*Are you have'). (3) Usar 's en singular ('my mom's sister') y s' en plural regular ('my parents' house') en vez de traducir con 'of'. (4) Colocar el adjetivo ANTES del sustantivo y SIN '-s' ('two tall brothers'). (5) Recordar que 'parents' significa 'padres', no 'parientes'."
    },
    {
     "subtitle_es": "3. Conectar con unidades anteriores (A1-U01 y A1-U02)",
     "body_es": "Recuerda combinar 'be' para edad, profesión y nacionalidad ('My sister is 29, she is an engineer, and she is married') con 'have / has' para familia y pertenencia ('She has one young son')."
    }
   ]
  },
  {
   "section_id": "A1-U03-L05-S03",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: café entre colegas internacionales",
   "context_es": "Hannah (de Londres) y Rodrigo (de Monterrey) conversan sobre sus familias y vivienda.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Hannah",
     "en": "Rodrigo, do you have a big family?",
     "es": "Rodrigo, ¿tienes una familia grande?"
    },
    {
     "speaker": "Rodrigo",
     "en": "Yes, I have two older sisters and a younger brother. My parents' house is always full on weekends!",
     "es": "Sí, tengo dos hermanas mayores y un hermano menor. ¡La casa de mis padres siempre está llena los fines de semana!"
    },
    {
     "speaker": "Hannah",
     "en": "That sounds lovely! I've got a small family — I'm an only child. My mum and dad live near my gran in Bristol.",
     "es": "¡Suena encantador! Yo tengo una familia pequeña: soy hija única. Mi mamá y mi papá viven cerca de mi abuela en Bristol."
    },
    {
     "speaker": "Rodrigo",
     "en": "Do you live alone here, or do you have a roommate?",
     "es": "¿Vives sola aquí o tienes un compañero de apartamento?"
    },
    {
     "speaker": "Hannah",
     "en": "I live with my flatmate, Claire. She is a very friendly architect, and she is single.",
     "es": "Vivo con mi compañera de piso, Claire. Es una arquitecta muy amable y es soltera."
    }
   ],
   "guided_observation_es": "Observa cómo conviven de forma natural el inglés US de Rodrigo ('do you have', 'roommate') y el inglés UK de Hannah ('I've got', 'mum', 'gran', 'flatmate'), junto con 'my parents' house' y 'a very friendly architect'."
  },
  {
   "section_id": "A1-U03-L05-S04",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de toda la Unidad A1-U03",
   "exercises": [
    {
     "exercise_id": "A1-U03-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la opción donde 's funciona como POSESIVO (no como contracción de 'is').",
     "prompt": "¿En cuál de estas oraciones 's indica posesión o parentesco?",
     "options": [
      {
       "id": "a",
       "text": "Elena's 32 years old."
      },
      {
       "id": "b",
       "text": "Elena's a very friendly teacher."
      },
      {
       "id": "c",
       "text": "Elena's brother lives in Lima."
      },
      {
       "id": "d",
       "text": "Elena's married."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-07"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'have' o 'has' en esta oración sobre tu hermana.",
     "prompt": "Completa con la forma correcta del verbo (1 palabra):",
     "stimulus": "My older sister is married, and she ___ two young children.",
     "input_hint_es": "Escribe 1 palabra: 'have' o 'has'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar si alguien tiene hermanos o hermanas.",
     "prompt": "Construye la pregunta correctamente:",
     "tokens": [
      "sisters?",
      "have",
      "you",
      "any",
      "Do",
      "or",
      "brothers"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A1-06"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error de posición y plural del adjetivo en la oración.",
     "prompt": "Reescribe la oración en inglés correcto:",
     "stimulus": "They have two cousins youngs.",
     "input_hint_es": "Coloca el adjetivo antes del sustantivo y sin '-s'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A1-08"
     ],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada expresión en inglés estadounidense (US) con su equivalente británico (UK).",
     "prompt": "Relaciona la variante US con su equivalente UK:",
     "left_items": [
      {
       "id": "L1",
       "text": "mom (US)"
      },
      {
       "id": "L2",
       "text": "roommate (US)"
      },
      {
       "id": "L3",
       "text": "neighbor (US)"
      },
      {
       "id": "L4",
       "text": "grandma (US)"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "flatmate (UK)"
      },
      {
       "id": "R2",
       "text": "gran (UK)"
      },
      {
       "id": "R3",
       "text": "mum (UK)"
      },
      {
       "id": "R4",
       "text": "neighbour (UK)"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A1-U03-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde con la expresión exacta en inglés para alguien que no tiene hermanos ni hermanas.",
     "prompt": "Completa la expresión de dos palabras (sin incluir 'an'):",
     "stimulus": "I don't have any brothers or sisters. I'm an ___.",
     "input_hint_es": "Escribe 2 palabras en inglés.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A1-U03-L05-S05",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: presenta a tu familia y círculo cercano",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 45–60 palabras): Escribe un párrafo describiendo a 3 o 4 personas de tu familia o círculo cercano (real o ficticio) usando 'have/has', el posesivo 's o s', al menos 3 adjetivos básicos y 1 frase con 'this' o 'that'.\nParte B (Práctica oral autoguiada): Presenta en voz alta a 3 de esas personas indicando parentesco, edad con 'be', ocupación y un adjetivo descriptivo.",
   "required_elements_es": [
    "Uso correcto de 'have' y 'has' (y 'be' para edad/profesión).",
    "Al menos un posesivo con 's (singular) o s' (plural).",
    "Al menos 3 adjetivos descriptivos en posición correcta e invariables.",
    "Al menos 1 frase de presentación con 'this' o 'that'."
   ],
   "model_response_en": "I have a small, close family. My parents' house is in Quito. This is my older sister, Diana; she is 34, married, and a friendly lawyer. Diana's husband is Marcos, and they have a young son. I also have a great roommate, Sam. He is tall, single, and from Canada.",
   "model_response_es": "Tengo una familia pequeña y unida. La casa de mis padres está en Quito. Esta es mi hermana mayor, Diana; tiene 34 años, está casada y es una abogada amable. El esposo de Diana es Marcos y tienen un hijo pequeño. También tengo un gran compañero de apartamento, Sam. Es alto, soltero y de Canadá.",
   "rubric_self_assessment": [
    {
     "criterion_es": "Uso preciso de have / has y be",
     "check_es": "Usé 'have' con I/we/they, 'has' con he/she, y 'be' para edades, profesiones y estado civil."
    },
    {
     "criterion_es": "Posesivo 's / s' natural",
     "check_es": "Expresé al menos un vínculo o pertenencia con 's (singular) o s' (plural) sin traducir con 'of'."
    },
    {
     "criterion_es": "Adjetivos en orden e invariables",
     "check_es": "Coloqué los adjetivos antes del sustantivo o tras 'be' sin añadir '-s' en plural."
    },
    {
     "criterion_es": "Vocabulario familiar y vínculos claros",
     "check_es": "Nombré correctamente a 3 o 4 personas evitando el falso amigo 'parents' = parientes."
    },
    {
     "criterion_es": "Práctica oral clara",
     "check_es": "Presenté a 3 personas en voz alta cuidando /ð/ en 'this, that, mother, father, brother' y el sonido de 's."
    }
   ]
  },
  {
   "section_id": "A1-U03-L05-S06",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de la Unidad A1-U03 y siguiente paso",
   "summary_points_es": [
    "Ya puedes presentar a tu familia y personas cercanas usando have/has, posesivo 's/s', adjetivos básicos y this/that.",
    "Antes de avanzar a la siguiente unidad, realiza la Evaluación de Unidad A1-U03 (10 ítems objetivos + tarea productiva autoevaluada).",
    "Los puntos clave y cualquier ejercicio fallado quedan programados en tu Centro de Repaso determinista."
   ],
   "reflection_prompt_es": "¿Cuál de los temas de A1-U03 (have/has, posesivo 's/s' o posición de adjetivos) sientes que ya dominas mejor y cuál quieres reforzar?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A1-U03-08",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-07",
     "linked_exercise_id": "A1-U03-L05-EX01",
     "rationale_es": "Distinguir el apóstrofo posesivo frente a la contracción del verbo 'be' según la palabra siguiente."
    },
    {
     "review_item_id": "REV-A1-U03-09",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A1-08",
     "linked_exercise_id": "A1-U03-L05-EX04",
     "rationale_es": "Corregir el orden y la concordancia de adjetivos modificando sustantivos en plural."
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
  and l.unit_id = 'A1-U03'
  and l.current_published_version_id is null;

-- 3. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('A1-U03-L01-EX01', 'A1-U03-L01', 1),
  ('A1-U03-L01-EX02', 'A1-U03-L01', 2),
  ('A1-U03-L01-EX03', 'A1-U03-L01', 3),
  ('A1-U03-L01-EX04', 'A1-U03-L01', 4),
  ('A1-U03-L01-EX05', 'A1-U03-L01', 5),
  ('A1-U03-L01-EX06', 'A1-U03-L01', 6),
  ('A1-U03-L02-EX01', 'A1-U03-L02', 1),
  ('A1-U03-L02-EX02', 'A1-U03-L02', 2),
  ('A1-U03-L02-EX03', 'A1-U03-L02', 3),
  ('A1-U03-L02-EX04', 'A1-U03-L02', 4),
  ('A1-U03-L02-EX05', 'A1-U03-L02', 5),
  ('A1-U03-L02-EX06', 'A1-U03-L02', 6),
  ('A1-U03-L03-EX01', 'A1-U03-L03', 1),
  ('A1-U03-L03-EX02', 'A1-U03-L03', 2),
  ('A1-U03-L03-EX03', 'A1-U03-L03', 3),
  ('A1-U03-L03-EX04', 'A1-U03-L03', 4),
  ('A1-U03-L03-EX05', 'A1-U03-L03', 5),
  ('A1-U03-L03-EX06', 'A1-U03-L03', 6),
  ('A1-U03-L04-EX01', 'A1-U03-L04', 1),
  ('A1-U03-L04-EX02', 'A1-U03-L04', 2),
  ('A1-U03-L04-EX03', 'A1-U03-L04', 3),
  ('A1-U03-L04-EX04', 'A1-U03-L04', 4),
  ('A1-U03-L04-EX05', 'A1-U03-L04', 5),
  ('A1-U03-L04-EX06', 'A1-U03-L04', 6),
  ('A1-U03-L05-EX01', 'A1-U03-L05', 1),
  ('A1-U03-L05-EX02', 'A1-U03-L05', 2),
  ('A1-U03-L05-EX03', 'A1-U03-L05', 3),
  ('A1-U03-L05-EX04', 'A1-U03-L05', 4),
  ('A1-U03-L05-EX05', 'A1-U03-L05', 5),
  ('A1-U03-L05-EX06', 'A1-U03-L05', 6)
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
    '20000000-0000-4000-8000-000000130101'::uuid,
    'A1-U03-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U03-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta del verbo para tercera persona singular.",
 "prompt": "Sofia ___ two younger brothers and one sister.",
 "options": [
  {
   "id": "a",
   "text": "have"
  },
  {
   "id": "b",
   "text": "has"
  },
  {
   "id": "c",
   "text": "is"
  },
  {
   "id": "d",
   "text": "are"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130102'::uuid,
    'A1-U03-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U03-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la pregunta estándar en inglés estadounidense sobre hermanos.",
 "prompt": "Quieres preguntarle a un compañero si tiene hermanos o hermanas. ¿Qué dices?",
 "options": [
  {
   "id": "a",
   "text": "Are you have any brothers or sisters?"
  },
  {
   "id": "b",
   "text": "Do you has any brothers or sisters?"
  },
  {
   "id": "c",
   "text": "Do you have any brothers or sisters?"
  },
  {
   "id": "d",
   "text": "You have any brothers or sisters?"
  }
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130103'::uuid,
    'A1-U03-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'have' o 'has' según el sujeto.",
 "prompt": "Completa la oración con la forma correcta (1 palabra):",
 "stimulus": "My parents ___ a small house near the park.",
 "input_hint_es": "Escribe 1 palabra: 'have' o 'has'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130104'::uuid,
    'A1-U03-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma correcta para tercera persona singular.",
 "prompt": "Completa la oración sobre Daniel (1 palabra):",
 "stimulus": "Daniel ___ an older sister in Madrid.",
 "input_hint_es": "Escribe 1 palabra: 'have' o 'has'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130105'::uuid,
    'A1-U03-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U03-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para decir que no tienes hermanos ni hermanas.",
 "prompt": "Construye la oración negativa correctamente:",
 "tokens": [
  "sisters.",
  "have",
  "I",
  "brothers",
  "don't",
  "any",
  "or"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130106'::uuid,
    'A1-U03-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U03-L01-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada palabra en inglés con su significado exacto en español.",
 "prompt": "Relaciona el vocabulario de familia nuclear:",
 "left_items": [
  {
   "id": "L1",
   "text": "parents"
  },
  {
   "id": "L2",
   "text": "only child"
  },
  {
   "id": "L3",
   "text": "older sister"
  },
  {
   "id": "L4",
   "text": "younger brother"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "hermana mayor"
  },
  {
   "id": "R2",
   "text": "hermano menor"
  },
  {
   "id": "R3",
   "text": "padres (madre y padre)"
  },
  {
   "id": "R4",
   "text": "hijo único / hija única"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000130201'::uuid,
    'A1-U03-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U03-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma natural en inglés para expresar 'la hermana de mi mamá'.",
 "prompt": "Aunt Clara is ___.",
 "options": [
  {
   "id": "a",
   "text": "the sister of my mom"
  },
  {
   "id": "b",
   "text": "my mom's sister"
  },
  {
   "id": "c",
   "text": "my moms sister"
  },
  {
   "id": "d",
   "text": "my sister's mom"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130202'::uuid,
    'A1-U03-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el posesivo plural correcto de 'parents'.",
 "prompt": "Escribe el posesivo de 'parents' (1 palabra con apóstrofo):",
 "stimulus": "We are at my ___ house for dinner.",
 "input_hint_es": "Recuerda que 'parents' ya termina en -s.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130203'::uuid,
    'A1-U03-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el parentesco exacto en inglés.",
 "prompt": "Completa la definición familiar (1 palabra en inglés):",
 "stimulus": "My father's brother is my ___.",
 "input_hint_es": "Escribe 1 palabra de familia extendida en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130204'::uuid,
    'A1-U03-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U03-L02-EX04",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para presentar a la esposa de David.",
 "prompt": "Construye la oración con posesivo correctamente:",
 "tokens": [
  "is",
  "a",
  "wife",
  "David's",
  "designer."
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130205'::uuid,
    'A1-U03-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A1-U03-L02-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Reescribe la frase usando el posesivo 's en lugar de 'of'.",
 "prompt": "Transforma a la forma natural con 's:",
 "stimulus": "The husband of Clara is an engineer.",
 "input_hint_es": "Empieza con 'Clara's…' y escribe la oración completa.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130206'::uuid,
    'A1-U03-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A1-U03-L02-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde con la palabra en inglés que nombra a la hija o al hijo de tus tíos.",
 "prompt": "¿Cómo se dice 'primo' o 'prima' en inglés (1 palabra)?",
 "stimulus": "My aunt's child is my ___.",
 "input_hint_es": "Escribe 1 palabra en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130301'::uuid,
    'A1-U03-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U03-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración con el orden e invariabilidad de adjetivo correctos.",
 "prompt": "¿Cuál de las siguientes oraciones es completamente correcta en inglés?",
 "options": [
  {
   "id": "a",
   "text": "I have two brothers talls."
  },
  {
   "id": "b",
   "text": "I have two talls brothers."
  },
  {
   "id": "c",
   "text": "I have two tall brothers."
  },
  {
   "id": "d",
   "text": "I have two brothers tall."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130302'::uuid,
    'A1-U03-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U03-L03-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la frase correcta para señalar a alguien que está lejos, al otro lado de la sala.",
 "prompt": "Señalas a tu vecino que está al otro lado de la calle. ¿Qué dices?",
 "options": [
  {
   "id": "a",
   "text": "This is our neighbor over there."
  },
  {
   "id": "b",
   "text": "That is our neighbor over there."
  },
  {
   "id": "c",
   "text": "That are our neighbor over there."
  },
  {
   "id": "d",
   "text": "This are our neighbor over there."
  }
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130303'::uuid,
    'A1-U03-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'This' o 'That' para presentar a alguien que está justo a tu lado.",
 "prompt": "Completa la presentación de tu pareja que está junto a ti (1 palabra):",
 "stimulus": "___ is my partner, Andrea. Nice to meet you!",
 "input_hint_es": "Escribe 1 palabra: 'This' o 'That'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130304'::uuid,
    'A1-U03-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L03-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el adjetivo en inglés que significa 'amable'.",
 "prompt": "Completa la descripción de tu vecina (1 palabra en inglés):",
 "stimulus": "Our neighbor is a very ___ woman.",
 "input_hint_es": "Escribe 1 adjetivo del vocabulario de esta lección.",
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130305'::uuid,
    'A1-U03-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U03-L03-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras respetando la posición del adjetivo antes del sustantivo.",
 "prompt": "Construye la oración correctamente:",
 "tokens": [
  "family.",
  "a",
  "have",
  "We",
  "big"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-06",
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130306'::uuid,
    'A1-U03-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U03-L03-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada adjetivo o palabra de vínculo con su significado en español.",
 "prompt": "Relaciona inglés y español:",
 "left_items": [
  {
   "id": "L1",
   "text": "roommate"
  },
  {
   "id": "L2",
   "text": "married"
  },
  {
   "id": "L3",
   "text": "single"
  },
  {
   "id": "L4",
   "text": "neighbor"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "vecino / vecina"
  },
  {
   "id": "R2",
   "text": "casado / casada"
  },
  {
   "id": "R3",
   "text": "compañero/a de apartamento"
  },
  {
   "id": "R4",
   "text": "soltero / soltera"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000130401'::uuid,
    'A1-U03-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A1-U03-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la lectura 'Mateo's Family Tree'.",
 "prompt": "¿Quién es Gabriel en la familia de Mateo?",
 "options": [
  {
   "id": "a",
   "text": "He is Mateo's father."
  },
  {
   "id": "b",
   "text": "He is Valeria's husband."
  },
  {
   "id": "c",
   "text": "He is Pablo's roommate."
  },
  {
   "id": "d",
   "text": "He is Mateo's younger brother."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130402'::uuid,
    'A1-U03-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A1-U03-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la lectura 'Mateo's Family Tree'.",
 "prompt": "¿Quién es el tío Pablo?",
 "options": [
  {
   "id": "a",
   "text": "He is Hector's brother."
  },
  {
   "id": "b",
   "text": "He is Valeria's son."
  },
  {
   "id": "c",
   "text": "He is Rosa's brother (Mateo's mom's brother)."
  },
  {
   "id": "d",
   "text": "He is Gabriel's brother."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130403'::uuid,
    'A1-U03-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A1-U03-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según 'Mateo's Family Tree'.",
 "prompt": "Uncle Pablo is married.",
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
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130404'::uuid,
    'A1-U03-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A1-U03-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según 'Mateo's Family Tree'.",
 "prompt": "Valeria and Gabriel have a young son named Lucas.",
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
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130405'::uuid,
    'A1-U03-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U03-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja a cada persona de la lectura con su relación o rol exacto.",
 "prompt": "Relaciona persona y parentesco según 'Mateo's Family Tree':",
 "left_items": [
  {
   "id": "L1",
   "text": "Rosa"
  },
  {
   "id": "L2",
   "text": "Valeria"
  },
  {
   "id": "L3",
   "text": "Pablo"
  },
  {
   "id": "L4",
   "text": "Ben"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Mateo's older sister"
  },
  {
   "id": "R2",
   "text": "Pablo's roommate"
  },
  {
   "id": "R3",
   "text": "Mateo's mother"
  },
  {
   "id": "R4",
   "text": "Mateo's uncle"
  }
 ],
 "skill_tags": [
  "reading",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000130406'::uuid,
    'A1-U03-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L04-EX06",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la edad del primo Diego según el guion de la foto familiar.",
 "prompt": "Escribe la edad de Diego según la conversación entre Paula y Sam (en cifras o letras):",
 "stimulus": "Paula's cousin Diego is ___ years old and single.",
 "input_hint_es": "Escribe el número que menciona Paula en el guion.",
 "skill_tags": [
  "reading",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130501'::uuid,
    'A1-U03-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A1-U03-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la opción donde 's funciona como POSESIVO (no como contracción de 'is').",
 "prompt": "¿En cuál de estas oraciones 's indica posesión o parentesco?",
 "options": [
  {
   "id": "a",
   "text": "Elena's 32 years old."
  },
  {
   "id": "b",
   "text": "Elena's a very friendly teacher."
  },
  {
   "id": "c",
   "text": "Elena's brother lives in Lima."
  },
  {
   "id": "d",
   "text": "Elena's married."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130502'::uuid,
    'A1-U03-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A1-U03-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'have' o 'has' en esta oración sobre tu hermana.",
 "prompt": "Completa con la forma correcta del verbo (1 palabra):",
 "stimulus": "My older sister is married, and she ___ two young children.",
 "input_hint_es": "Escribe 1 palabra: 'have' o 'has'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130503'::uuid,
    'A1-U03-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A1-U03-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar si alguien tiene hermanos o hermanas.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "sisters?",
  "have",
  "you",
  "any",
  "Do",
  "or",
  "brothers"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130504'::uuid,
    'A1-U03-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A1-U03-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error de posición y plural del adjetivo en la oración.",
 "prompt": "Reescribe la oración en inglés correcto:",
 "stimulus": "They have two cousins youngs.",
 "input_hint_es": "Coloca el adjetivo antes del sustantivo y sin '-s'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000130505'::uuid,
    'A1-U03-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A1-U03-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada expresión en inglés estadounidense (US) con su equivalente británico (UK).",
 "prompt": "Relaciona la variante US con su equivalente UK:",
 "left_items": [
  {
   "id": "L1",
   "text": "mom (US)"
  },
  {
   "id": "L2",
   "text": "roommate (US)"
  },
  {
   "id": "L3",
   "text": "neighbor (US)"
  },
  {
   "id": "L4",
   "text": "grandma (US)"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "flatmate (UK)"
  },
  {
   "id": "R2",
   "text": "gran (UK)"
  },
  {
   "id": "R3",
   "text": "mum (UK)"
  },
  {
   "id": "R4",
   "text": "neighbour (UK)"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000130506'::uuid,
    'A1-U03-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A1-U03-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde con la expresión exacta en inglés para alguien que no tiene hermanos ni hermanas.",
 "prompt": "Completa la expresión de dos palabras (sin incluir 'an'):",
 "stimulus": "I don't have any brothers or sisters. I'm an ___.",
 "input_hint_es": "Escribe 2 palabras en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A1-03"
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "has",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Con 'Sofia' (tercera persona singular = she) el verbo 'have' cambia a 'has'.",
 "feedback_incorrect_es": "Con tercera persona singular ('he, she, it' o 'Sofia') usamos siempre 'has': 'Sofia has two younger brothers...'",
 "feedback_by_distractor": {
  "a": "'have' se usa con I, you, we y they; con Sofia (she) necesitas 'has'.",
  "c": "'is' expresa identidad, edad o cualidad, no tener hermanos; aquí va 'has'.",
  "d": "'are' es el verbo 'be' en plural y no expresa relación de posesión."
 },
 "explanation_es": "Presente de 'have': I/you/we/they have · he/she/it has.",
 "example_en": "Sofia has two younger brothers and one sister.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "Do you have any brothers or sisters?",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! 'Do you have any brothers or sisters?' es la pregunta estándar en inglés estadounidense.",
 "feedback_incorrect_es": "Para preguntar con 'have' en inglés US usamos el auxiliar 'Do' + sujeto + 'have': 'Do you have any brothers or sisters?'.",
 "feedback_by_distractor": {
  "a": "No usamos 'Are' con 'have'; el auxiliar correcto es 'Do' ('Do you have…?').",
  "b": "Con 'you' y después de 'Do' siempre va la forma base 'have', nunca 'has'.",
  "d": "En inglés formal y estándar la pregunta requiere el auxiliar 'Do' al inicio."
 },
 "explanation_es": "Bloque fijo en base US: 'Do you have any brothers or sisters?' (en UK también oirás 'Have you got…?').",
 "example_en": "Do you have any brothers or sisters? — Yes, I have one sister.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "have",
 "accepted_answers": [
  "have"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'My parents' equivale a 'they' (plural), por eso usamos 'have'.",
 "feedback_incorrect_es": "'My parents' son dos personas (they), así que la forma correcta es 'have'.",
 "common_error_feedback": {
  "has": "'has' es solo para tercera persona singular (he/she/it); 'my parents' es plural (they → have).",
  "are": "Aquí expresamos posesión ('tienen una casa'), por lo que necesitamos 'have', no 'are'."
 },
 "explanation_es": "Todo sujeto plural ('my parents', 'my sisters', 'they') lleva 'have'.",
 "example_en": "My parents have a small house near the park.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L01-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "has",
 "accepted_answers": [
  "has"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! 'Daniel' es tercera persona singular (he), así que corresponde 'has'.",
 "feedback_incorrect_es": "Con 'Daniel' (he) debemos usar la forma de tercera persona singular: 'has'.",
 "common_error_feedback": {
  "have": "'have' no se usa con 'he/she/it'; con Daniel escribe 'has'.",
  "is": "Para expresar parentesco ('tiene una hermana mayor') usamos 'has', no 'is'."
 },
 "explanation_es": "Recuerda: he / she / it (o un solo nombre propio) + has.",
 "example_en": "Daniel has an older sister in Madrid.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I don't have any brothers or sisters.",
 "expected_token_order": [
  "I",
  "don't",
  "have",
  "any",
  "brothers",
  "or",
  "sisters."
 ],
 "accepted_answers": [
  "I don't have any brothers or sisters."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! El orden exacto de la negación en inglés US es 'I don't have any brothers or sisters.'.",
 "feedback_incorrect_es": "Revisa el orden: sujeto 'I' + negación 'don't have' + 'any brothers or sisters.'.",
 "explanation_es": "En negaciones con 'have' usamos 'don't have + any' antes de sustantivos plurales.",
 "example_en": "I don't have any brothers or sisters. I'm an only child.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Emparejaste correctamente los cuatro términos de familia nuclear.",
 "feedback_incorrect_es": "Verifica cada pareja: parents → padres, only child → hijo/a único/a, older sister → hermana mayor, younger brother → hermano menor.",
 "explanation_es": "Recuerda especialmente que 'parents' significa 'padres' (madre y padre), no 'parientes'.",
 "example_en": "parents (padres) · only child (hijo único) · older sister (hermana mayor) · younger brother (hermano menor).",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "my mom's sister",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Para personas usamos poseedor + 's + sustantivo: 'my mom's sister'.",
 "feedback_incorrect_es": "En inglés el poseedor va primero con 's: 'my mom's sister' (la hermana de mi mamá).",
 "feedback_by_distractor": {
  "a": "Traducir literalmente '*the sister of my mom' suena poco natural; con personas usamos 's ('my mom's sister').",
  "c": "Falta el apóstrofo antes de la 's': sin apóstrofo 'moms' es plural, no posesivo.",
  "d": "'my sister's mom' cambia el sentido ('la mamá de mi hermana', no 'la hermana de mi mamá')."
 },
 "explanation_es": "Orden del genitivo sajón: poseedor + 's + persona u objeto poseído ('my mom's sister').",
 "example_en": "Aunt Clara is my mom's sister.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "parents'",
 "accepted_answers": [
  "parents'"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Como 'parents' ya es un plural terminado en -s, solo añadimos el apóstrofo al final: 'parents''.",
 "feedback_incorrect_es": "Con sustantivos plurales terminados en -s ('parents'), el posesivo se forma añadiendo solo el apóstrofo al final: 'parents''.",
 "common_error_feedback": {
  "parent's": "'parent's' (apóstrofo antes de la s) sería singular (de un solo padre o madre); para ambos padres escribe 'parents''.",
  "parents's": "En plurales regulares terminados en -s no repetimos otra 's': escribe simplemente 'parents''.",
  "parents": "Falta el apóstrofo al final para marcar la posesión: 'parents''."
 },
 "explanation_es": "Regla de oro del plural regular posesivo: plural en -s + apóstrofo ('my parents' house').",
 "example_en": "We are at my parents' house for dinner.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "uncle",
 "accepted_answers": [
  "uncle"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Exacto! El hermano de tu padre es tu 'uncle' (tío).",
 "feedback_incorrect_es": "El hermano de tu padre ('my father's brother') en inglés es 'uncle'.",
 "common_error_feedback": {
  "aunt": "'aunt' es 'tía' (femenino); para el hermano de tu padre escribe 'uncle'.",
  "cousin": "'cousin' es 'primo/a' (el hijo de tu tío o tía), no el hermano de tu padre."
 },
 "explanation_es": "Relaciones clave: father's/mother's brother = uncle; father's/mother's sister = aunt.",
 "example_en": "My father's brother is my uncle.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "David's wife is a designer.",
 "expected_token_order": [
  "David's",
  "wife",
  "is",
  "a",
  "designer."
 ],
 "accepted_answers": [
  "David's wife is a designer."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! El sujeto posesivo 'David's wife' va primero, seguido de 'is a designer.'.",
 "feedback_incorrect_es": "Revisa el orden: 'David's' + 'wife' + 'is' + 'a' + 'designer.'.",
 "explanation_es": "El bloque posesivo ('David's wife') funciona como un sujeto completo antes del verbo 'is'.",
 "example_en": "David's wife is a designer.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "Clara's husband is an engineer.",
 "accepted_answers": [
  "Clara's husband is an engineer."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! Transformaste 'The husband of Clara' a la forma natural 'Clara's husband is an engineer.'.",
 "feedback_incorrect_es": "Sustituye 'The husband of Clara' por 'Clara's husband' y mantén el resto igual: 'Clara's husband is an engineer.'.",
 "common_error_feedback": {
  "the clara's husband is an engineer": "No pongas 'the' delante de un nombre propio con posesivo: escribe 'Clara's husband is an engineer.'.",
  "claras husband is an engineer": "No olvides el apóstrofo en el posesivo: 'Clara's husband is an engineer.'."
 },
 "explanation_es": "Al usar 's con un nombre propio eliminamos tanto 'the' como 'of': 'The husband of Clara' → 'Clara's husband'.",
 "example_en": "Clara's husband is an engineer.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "cousin",
 "accepted_answers": [
  "cousin"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! 'cousin' sirve tanto para primo como para prima en inglés.",
 "feedback_incorrect_es": "La palabra en inglés para primo o prima es 'cousin'.",
 "common_error_feedback": {
  "cousins": "La frase está en singular ('My aunt's child is my ___'), así que escribe 'cousin' sin '-s'.",
  "primo": "Debes escribir la palabra en inglés: 'cousin'."
 },
 "explanation_es": "'cousin' es invariable en género (primo/prima) y su plural es 'cousins'.",
 "example_en": "My aunt's child is my cousin.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I have two tall brothers.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! El adjetivo 'tall' va ANTES de 'brothers' y nunca lleva '-s' en plural.",
 "feedback_incorrect_es": "En inglés el adjetivo va antes del sustantivo y es invariable: 'I have two tall brothers.'.",
 "feedback_by_distractor": {
  "a": "Tiene dos errores: el adjetivo va antes del sustantivo y nunca se pluraliza con '-s'.",
  "b": "La posición es correcta, pero los adjetivos en inglés jamás llevan '-s' ('tall', nunca '*talls').",
  "d": "En inglés el adjetivo va antes del sustantivo ('tall brothers'), no después."
 },
 "explanation_es": "Dos reglas de oro: adjetivo + sustantivo ('tall brothers') y cero plurales en adjetivos.",
 "example_en": "I have two tall brothers.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "That is our neighbor over there.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Como la persona está lejos ('over there') y es singular, usamos 'That is…'.",
 "feedback_incorrect_es": "Para señalar a una persona a distancia ('al otro lado de la calle') usamos 'That is…'.",
 "feedback_by_distractor": {
  "a": "'This is…' se usa para alguien que está justo cerca o a tu lado, no lejos ('over there').",
  "c": "'That' es singular y se combina con 'is', nunca con 'are'.",
  "d": "'This' es singular (no va con 'are') y además expresa cercanía, no distancia."
 },
 "explanation_es": "Singular cerca: 'This is…' · Singular lejos: 'That is…'.",
 "example_en": "That is our neighbor over there.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "This",
 "accepted_answers": [
  "This"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Al presentar a alguien que está a tu lado usamos siempre 'This is…'.",
 "feedback_incorrect_es": "Para presentar a una persona que está junto a ti usamos 'This' ('This is my partner, Andrea.').",
 "common_error_feedback": {
  "that": "'That' se usa cuando la persona está lejos; si Andrea está justo a tu lado, usa 'This'.",
  "she": "La fórmula natural para presentar a alguien en inglés es 'This is…', no 'She is…' al inicio."
 },
 "explanation_es": "Presentación directa de alguien cercano: 'This is + nombre / relación'.",
 "example_en": "This is my partner, Andrea. Nice to meet you!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "friendly",
 "accepted_answers": [
  "friendly"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'friendly' significa 'amable' y se coloca justo antes de 'woman'.",
 "feedback_incorrect_es": "El adjetivo en inglés para 'amable' es 'friendly' ('a very friendly woman').",
 "common_error_feedback": {
  "friend": "'friend' es el sustantivo ('amigo/a'); el adjetivo es 'friendly'.",
  "amable": "Escribe el adjetivo en inglés: 'friendly'."
 },
 "explanation_es": "Observa que 'friendly' termina en -ly pero es un adjetivo ('a friendly neighbor / a very friendly woman').",
 "example_en": "Our neighbor is a very friendly woman.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "We have a big family.",
 "expected_token_order": [
  "We",
  "have",
  "a",
  "big",
  "family."
 ],
 "accepted_answers": [
  "We have a big family."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! El adjetivo 'big' va justo entre el artículo 'a' y el sustantivo 'family.'.",
 "feedback_incorrect_es": "Revisa el orden: 'We' + 'have' + 'a' + 'big' + 'family.'.",
 "explanation_es": "Patrón clave con artículo y adjetivo: a/an + adjetivo + sustantivo ('a big family').",
 "example_en": "We have a big family.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R2",
  "L3": "R4",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Perfecto! Dominas el vocabulario de vínculos cercanos y estado civil.",
 "feedback_incorrect_es": "Verifica cada par: roommate → compañero/a de apartamento, married → casado/a, single → soltero/a, neighbor → vecino/a.",
 "explanation_es": "Recuerda las variantes UK de estos términos: roommate = flatmate; neighbor = neighbour.",
 "example_en": "roommate · married · single · neighbor.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "He is Valeria's husband.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Mateo's Family Tree: \"I have one older sister, Valeria. She is 31 and married. Valeria's husband is Gabriel, and they have a young son, Lucas.\"",
 "feedback_correct_es": "¡Exacto! El texto indica directamente \"Valeria's husband is Gabriel\".",
 "feedback_incorrect_es": "Revisa la oración donde aparece Gabriel en la lectura: es el esposo de Valeria.",
 "feedback_by_distractor": {
  "a": "El padre de Mateo se llama Hector, no Gabriel.",
  "c": "El compañero de apartamento de Pablo es Ben, no Gabriel.",
  "d": "Mateo no menciona ningún hermano menor; Gabriel es el esposo de su hermana Valeria."
 },
 "explanation_es": "Seguir el posesivo 'Valeria's husband' te confirma inmediatamente la relación exacta.",
 "example_en": "Valeria's husband is Gabriel.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "He is Rosa's brother (Mateo's mom's brother).",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Mateo's Family Tree: \"My parents' names are Rosa and Hector... My mom's brother is my uncle Pablo.\"",
 "feedback_correct_es": "¡Correcto! La madre de Mateo es Rosa y el texto dice \"My mom's brother is my uncle Pablo.\"",
 "feedback_incorrect_es": "Combina las dos frases del texto: la mamá de Mateo es Rosa, y el hermano de su mamá es el tío Pablo.",
 "feedback_by_distractor": {
  "a": "Hector es el papá de Mateo, pero Pablo es hermano de su mamá ('My mom's brother').",
  "b": "El hijo de Valeria es Lucas, no Pablo.",
  "d": "El texto no relaciona a Pablo como hermano de Gabriel."
 },
 "explanation_es": "Cruzar 'My parents' names are Rosa and Hector' con 'My mom's brother is my uncle Pablo' resuelve el árbol familiar.",
 "example_en": "My mom's brother is my uncle Pablo.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Mateo's Family Tree: \"He is tall and single. He is not married, and he lives with his roommate, Ben\"",
 "feedback_correct_es": "¡Bien visto! Es Falso: el texto dice expresamente \"He is tall and single. He is not married\".",
 "feedback_incorrect_es": "Revisa la penúltima frase sobre el tío Pablo: dice que es soltero y NO está casado ('single / is not married').",
 "feedback_by_distractor": {
  "true": "Es falso: la lectura aclara que Pablo es soltero (\"He is tall and single. He is not married\")."
 },
 "explanation_es": "Fíjate siempre en las negaciones ('is not married') y antónimos ('single') en preguntas de Verdadero/Falso.",
 "example_en": "Uncle Pablo is single; he is not married.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Mateo's Family Tree: \"Valeria's husband is Gabriel, and they have a young son, Lucas.\"",
 "feedback_correct_es": "¡Correcto! Es Verdadero: Valeria y Gabriel tienen un hijo pequeño llamado Lucas.",
 "feedback_incorrect_es": "Vuelve a leer la parte sobre Valeria y Gabriel: el texto confirma \"they have a young son, Lucas.\"",
 "feedback_by_distractor": {
  "false": "La afirmación es Verdadera: el texto dice \"Valeria's husband is Gabriel, and they have a young son, Lucas.\""
 },
 "explanation_es": "Confirmar los nombres propios en la evidencia del texto asegura respuestas precisas.",
 "example_en": "Valeria and Gabriel have a young son, Lucas.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "evidence_span": "Mateo's Family Tree: \"My parents' names are Rosa and Hector... I have one older sister, Valeria... My mom's brother is my uncle Pablo... he lives with his roommate, Ben\"",
 "feedback_correct_es": "¡Perfecto! Reconstruiste las cuatro conexiones del árbol familiar de Mateo.",
 "feedback_incorrect_es": "Revisa cada persona en la lectura: Rosa = Mateo's mother, Valeria = Mateo's older sister, Pablo = Mateo's uncle, Ben = Pablo's roommate.",
 "explanation_es": "Mapear cada persona con su vínculo exacto facilita la comprensión de cualquier descripción familiar.",
 "example_en": "Rosa (mother) · Valeria (older sister) · Pablo (uncle) · Ben (Pablo's roommate).",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "24",
 "accepted_answers": [
  "24",
  "twenty-four",
  "twenty four"
 ],
 "evidence_span": "Guion de foto familiar: \"Paula: That tall young man on the right is my cousin Diego. He is 24 and single.\"",
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! En la conversación sobre la foto, Paula dice \"He is 24 and single.\"",
 "feedback_incorrect_es": "Revisa la última intervención de Paula en el guion de la foto: indica que su primo Diego tiene 24 años.",
 "common_error_feedback": {
  "31": "31 años es la edad de Valeria en la lectura de Mateo, no de Diego en el guion de Paula.",
  "78": "78 años es la edad de la abuela Beatriz, no del primo Diego."
 },
 "explanation_es": "Asociar cada edad a la persona correcta evita confusiones entre dos textos de la misma lección.",
 "example_en": "Paula's cousin Diego is 24 years old.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "Elena's brother lives in Lima.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! En 'Elena's brother', después de 's viene un sustantivo ('brother'), así que es posesivo ('el hermano de Elena').",
 "feedback_incorrect_es": "Cuando 's va seguido de un sustantivo poseído o familiar ('brother'), indica posesión: 'Elena's brother lives in Lima.'.",
 "feedback_by_distractor": {
  "a": "'Elena's 32 years old' significa 'Elena is 32 years old' (contracción del verbo 'be').",
  "b": "'Elena's a very friendly teacher' significa 'Elena is a very friendly teacher' (contracción de 'is').",
  "d": "'Elena's married' significa 'Elena is married' (contracción de 'is' antes de adjetivo)."
 },
 "explanation_es": "Pista rápida: nombre + 's + sustantivo = posesivo ('Elena's brother'); nombre + 's + edad/adjetivo/artículo = 'is'.",
 "example_en": "Elena's brother lives in Lima.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "has",
 "accepted_answers": [
  "has"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Con el sujeto 'she' usamos siempre 'has'.",
 "feedback_incorrect_es": "Como el sujeto es 'she' (tercera persona singular), la forma correcta es 'has'.",
 "common_error_feedback": {
  "have": "'have' se usa con I/you/we/they; con 'she' escribe 'has'.",
  "is": "Para indicar que tiene dos hijos necesitamos el verbo de posesión 'has', no 'is'."
 },
 "explanation_es": "Contraste útil en la misma frase: 'My older sister is married' (be + adjetivo) y 'she has two young children' (has + hijos).",
 "example_en": "My older sister is married, and she has two young children.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Do you have any brothers or sisters?",
 "expected_token_order": [
  "Do",
  "you",
  "have",
  "any",
  "brothers",
  "or",
  "sisters?"
 ],
 "accepted_answers": [
  "Do you have any brothers or sisters?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Orden exacto: 'Do' + 'you' + 'have' + 'any brothers or sisters?'.",
 "feedback_incorrect_es": "Revisa el orden de pregunta con 'Do': 'Do you have any brothers or sisters?'.",
 "explanation_es": "Memorizar el bloque completo 'Do you have any brothers or sisters?' agiliza tus conversaciones reales.",
 "example_en": "Do you have any brothers or sisters?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "They have two young cousins.",
 "accepted_answers": [
  "They have two young cousins."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Perfecto! Colocaste 'young' antes de 'cousins' y eliminaste la '-s' incorrecta del adjetivo.",
 "feedback_incorrect_es": "Recuerda colocar el adjetivo antes del sustantivo y sin pluralizarlo: 'They have two young cousins.'.",
 "common_error_feedback": {
  "they have two youngs cousins": "Los adjetivos nunca llevan '-s' en inglés: escribe 'They have two young cousins.'.",
  "they have two cousins young": "El adjetivo va ANTES del sustantivo: 'They have two young cousins.'."
 },
 "explanation_es": "En inglés el plural se marca solo en el sustantivo ('cousins'), nunca en el adjetivo ('young').",
 "example_en": "They have two young cousins.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Muy bien! Reconoces las cuatro equivalencias US y UK clave de la unidad.",
 "feedback_incorrect_es": "Revisa cada par US ↔ UK: mom ↔ mum, roommate ↔ flatmate, neighbor ↔ neighbour, grandma ↔ gran.",
 "explanation_es": "Conocer estas variantes te permite entender con naturalidad tanto a hablantes estadounidenses como británicos.",
 "example_en": "mom / mum · roommate / flatmate · neighbor / neighbour · grandma / gran.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A1-U03-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "only child",
 "accepted_answers": [
  "only child"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! 'I'm an only child.' es la expresión natural para 'Soy hijo/a único/a'.",
 "feedback_incorrect_es": "La expresión de dos palabras después de 'an' es 'only child' ('I'm an only child.').",
 "common_error_feedback": {
  "an only child": "El artículo 'an' ya está en la oración; escribe solo las dos palabras: 'only child'.",
  "only son": "En inglés la expresión estándar para hombres y mujeres es 'only child'."
 },
 "explanation_es": "'only child' se usa por igual para hombres y mujeres y siempre va precedido de 'an'.",
 "example_en": "I don't have any brothers or sisters. I'm an only child.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 4. Prerrequisitos intra-unidad (4 enlaces; A1-U03-L01 se desbloquea al aprobar la evaluación de la unidad anterior)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('A1-U03-L02', 'A1-U03-L01'),
  ('A1-U03-L03', 'A1-U03-L02'),
  ('A1-U03-L04', 'A1-U03-L03'),
  ('A1-U03-L05', 'A1-U03-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 5. Banco de Smart Review de A1-U03 (9 ítems publicados)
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
    'REV-A1-U03-01',
    'A1-U03',
    'A1-U03-L01',
    'grammar_concept',
    'GRM-A1-06',
    'A1-U03-L01-EX01',
    'Posesión con have/has en tercera persona',
    'Concordancia del verbo de posesión en tercera persona singular con nombres propios.',
    'published'
  ),
  (
    'REV-A1-U03-02',
    'A1-U03',
    'A1-U03-L01',
    'functional_phrase',
    'GRM-A1-06',
    'A1-U03-L01-EX02',
    'Preguntar por hermanos en inglés US',
    'Formulación correcta de la pregunta estándar sobre hermanos con auxiliar en inglés estadounidense.',
    'published'
  ),
  (
    'REV-A1-U03-03',
    'A1-U03',
    'A1-U03-L02',
    'grammar_concept',
    'GRM-A1-07',
    'A1-U03-L02-EX01',
    'Genitivo sajón singular en familia',
    'Orden correcto del genitivo sajón singular para expresar parentescos sin usar ''of''.',
    'published'
  ),
  (
    'REV-A1-U03-04',
    'A1-U03',
    'A1-U03-L02',
    'grammar_concept',
    'GRM-A1-07',
    'A1-U03-L02-EX05',
    'Transformar frases posesivas con personas',
    'Transformación de estructuras posesivas con personas al genitivo sajón natural.',
    'published'
  ),
  (
    'REV-A1-U03-05',
    'A1-U03',
    'A1-U03-L03',
    'grammar_concept',
    'GRM-A1-08',
    'A1-U03-L03-EX01',
    'Posición e invariabilidad de adjetivos',
    'Posición prenominal e invariabilidad de adjetivos descriptivos con sustantivos plurales.',
    'published'
  ),
  (
    'REV-A1-U03-06',
    'A1-U03',
    'A1-U03-L03',
    'grammar_concept',
    'GRM-A1-08',
    'A1-U03-L03-EX02',
    'Demostrativos singulares según distancia',
    'Contraste demostrativo singular según distancia al señalar personas.',
    'published'
  ),
  (
    'REV-A1-U03-07',
    'A1-U03',
    'A1-U03-L04',
    'vocabulary_item',
    'VOC-A1-03-09',
    'A1-U03-L04-EX05',
    'Relaciones en un árbol familiar',
    'Relacionar miembros de un árbol familiar interpretando cadenas de posesión.',
    'published'
  ),
  (
    'REV-A1-U03-08',
    'A1-U03',
    'A1-U03-L05',
    'grammar_concept',
    'GRM-A1-07',
    'A1-U03-L05-EX01',
    'Apóstrofo posesivo frente a contracción',
    'Distinguir el apóstrofo posesivo frente a la contracción del verbo ''be'' según la palabra siguiente.',
    'published'
  ),
  (
    'REV-A1-U03-09',
    'A1-U03',
    'A1-U03-L05',
    'grammar_concept',
    'GRM-A1-08',
    'A1-U03-L05-EX04',
    'Adjetivos con sustantivos en plural',
    'Corregir el orden y la concordancia de adjetivos modificando sustantivos en plural.',
    'published'
  )
on conflict (id) do nothing;

-- 6. Evaluación de unidad A1-U03-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'A1-U03-ASSESS',
  'A1-U03',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000130101'::uuid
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
      '30000000-0000-4000-8000-000000130101'::uuid,
      'A1-U03-ASSESS',
      1,
      'draft',
      'Unit Assessment A1-U03 — Family & Relationships',
      'Evaluación de Unidad A1-U03 — Familia y relaciones',
      80,
      10,
      $json${
 "outcomes_assessed": [
  "A1-U03-OUT-01",
  "A1-U03-OUT-02",
  "A1-U03-OUT-03",
  "A1-U03-OUT-04"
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
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora de árboles familiares y precisión gramatical/léxica de A1-U03 mediante ítems objetivos. La tarea de escritura guiada incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "Nora's Family Profile",
 "passage_en": "Hello! I'm Nora, and I'm from Lima. I have a medium-sized family. My parents' names are Silvia and Marcos. I have one younger brother, Leo. He is 25, tall, and single. My mom's sister is my aunt Carla. Carla's husband is my uncle Andres, and they have one daughter, Sofia. Sofia is my cousin, and she is a very friendly architect. My grandma Teresa is 79 years old and lives near my parents' apartment.",
 "word_count": 74
}$json$::jsonb,
      $json${
 "task_id": "A1-U03-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "A1-U03-OUT-01",
  "A1-U03-OUT-02",
  "A1-U03-OUT-03"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta un párrafo de 45–60 palabras describiendo a 3 o 4 personas de tu familia o círculo cercano (real o ficticio). Incluye 'have/has', al menos un posesivo 's o s', al menos 3 adjetivos descriptivos en posición correcta y una presentación con 'this' o 'that'.",
 "model_answer_en": "I have a close family in Bogota. My parents' names are Clara and Luis. I have one older brother, Javier; he is 33, tall, and married. Javier's wife is Andrea, and she is a very friendly doctor. This is my roommate, Kevin. He is single and has a small family in Peru.",
 "self_assessment_rubric_es": [
  "Uso correcto de 'have' (I/we/they) y 'has' (he/she), manteniendo 'be' para edades y profesiones.",
  "Al menos un posesivo 's (singular) o s' (plural) correctamente formado.",
  "Adjetivos colocados antes del sustantivo o tras 'be', siempre sin '-s' en plural.",
  "Uso adecuado de 'this' o 'that' y vocabulario familiar preciso (sin confundir 'parents' con parientes)."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems públicos de A1-U03-ASSESS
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
        '40000000-0000-4000-8000-000000130101'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q01',
        1,
        'multiple_choice',
        'A1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "A1-U03-OUT-02",
 "instruction_es": "Elige la forma correcta de have / has para tercera persona singular.",
 "prompt": "My older brother ___ a small apartment near the university.",
 "options": [
  {
   "id": "a",
   "text": "have"
  },
  {
   "id": "b",
   "text": "has"
  },
  {
   "id": "c",
   "text": "is"
  },
  {
   "id": "d",
   "text": "are"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-06"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130102'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q02',
        2,
        'multiple_choice',
        'A1-U03-OUT-03',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "A1-U03-OUT-03",
 "instruction_es": "Selecciona la oración escrita con orden e invariabilidad de adjetivos correctos.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "I have two sisters friendlies."
  },
  {
   "id": "b",
   "text": "I have two friendlies sisters."
  },
  {
   "id": "c",
   "text": "I have two friendly sisters."
  },
  {
   "id": "d",
   "text": "I have two sisters friendly."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130103'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q03',
        3,
        'multiple_choice',
        'A1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "A1-U03-OUT-02",
 "instruction_es": "Elige la oración donde 's es un posesivo (no la contracción de 'is').",
 "prompt": "¿En qué oración 's indica parentesco o posesión?",
 "options": [
  {
   "id": "a",
   "text": "Marco's 29 years old."
  },
  {
   "id": "b",
   "text": "Marco's single."
  },
  {
   "id": "c",
   "text": "Marco's wife is a doctor."
  },
  {
   "id": "d",
   "text": "Marco's from Peru."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130104'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'A1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "A1-U03-OUT-02",
 "instruction_es": "Completa con el posesivo plural correcto de 'parents'.",
 "prompt": "Escribe la forma posesiva de 'parents' (1 palabra con apóstrofo):",
 "stimulus": "Our family dinner is at my ___ house.",
 "input_hint_es": "Escribe 1 palabra: recuerda dónde va el apóstrofo en un plural terminado en -s.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130105'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'A1-U03-OUT-01',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "A1-U03-OUT-01",
 "instruction_es": "Completa con el nombre del parentesco en inglés.",
 "prompt": "Completa la relación familiar (1 palabra en inglés):",
 "stimulus": "My mom's sister is my ___.",
 "input_hint_es": "Escribe 1 palabra en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130106'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'A1-U03-OUT-03',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "A1-U03-OUT-03",
 "instruction_es": "Completa con 'This' o 'That' para presentar a un amigo que está justo a tu lado.",
 "prompt": "Completa la presentación (1 palabra):",
 "stimulus": "___ is my roommate, Alex. He is from Canada.",
 "input_hint_es": "Escribe 1 palabra: 'This' o 'That'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130107'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q07',
        7,
        'word_ordering',
        'A1-U03-OUT-04',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "A1-U03-OUT-04",
 "instruction_es": "Ordena las palabras para preguntar si alguien tiene una familia grande.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "family?",
  "a",
  "have",
  "you",
  "Do",
  "big"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A1-06",
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130108'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q08',
        8,
        'word_ordering',
        'A1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "A1-U03-OUT-02",
 "instruction_es": "Ordena las palabras para formar una oración con posesivo 's.",
 "prompt": "Construye la oración correctamente:",
 "tokens": [
  "is",
  "very",
  "sister",
  "friendly.",
  "My",
  "mom's"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A1-07",
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130109'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q09',
        9,
        'reading_comprehension',
        'A1-U03-OUT-01',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "A1-U03-OUT-01",
 "instruction_es": "Responde según la lectura 'Nora's Family Profile'.",
 "prompt": "¿Quién es Sofia en la familia de Nora?",
 "options": [
  {
   "id": "a",
   "text": "She is Nora's older sister."
  },
  {
   "id": "b",
   "text": "She is Nora's aunt."
  },
  {
   "id": "c",
   "text": "She is Nora's cousin (Carla and Andres's daughter)."
  },
  {
   "id": "d",
   "text": "She is Nora's grandmother."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-07"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130110'::uuid,
        '30000000-0000-4000-8000-000000130101'::uuid,
        'A1-U03-ASSESS-Q10',
        10,
        'true_false',
        'A1-U03-OUT-03',
        1,
        $json${
 "exercise_id": "A1-U03-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "A1-U03-OUT-03",
 "instruction_es": "Responde Verdadero o Falso según la lectura 'Nora's Family Profile'.",
 "prompt": "Nora's brother Leo is married.",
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
  "GRM-A1-08"
 ],
 "vocabulary_tags": [
  "VOC-A1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      )
    ;

    -- Insertar las 10 claves aisladas de A1-U03-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000130101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "has",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! 'My older brother' equivale a 'he' (3.ª persona singular), por lo que usamos 'has'.",
 "feedback_incorrect_es": "Con tercera persona singular ('My older brother' = he) usamos 'has'.",
 "feedback_by_distractor": {
  "a": "'have' corresponde a I, you, we, they; con 'my older brother' (he) va 'has'.",
  "c": "'is' no expresa posesión ('tiene un apartamento'); usa 'has'.",
  "d": "'are' es plural y pertenece al verbo 'be', no al verbo 'have'."
 },
 "explanation_es": "Concordancia de posesión: he/she/it + has.",
 "example_en": "My older brother has a small apartment near the university.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I have two friendly sisters.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! El adjetivo 'friendly' va antes del sustantivo 'sisters' y permanece invariable.",
 "feedback_incorrect_es": "En inglés el adjetivo precede al sustantivo y nunca se pluraliza: 'I have two friendly sisters.'.",
 "feedback_by_distractor": {
  "a": "Coloca el adjetivo después del sustantivo y además lo pluraliza incorrectamente.",
  "b": "Los adjetivos nunca cambian a plural ('friendly', nunca '*friendlies').",
  "d": "En inglés el adjetivo va antes del sustantivo ('friendly sisters'), no después."
 },
 "explanation_es": "Regla fija: adjetivo invariable + sustantivo ('two friendly sisters').",
 "example_en": "I have two friendly sisters.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "Marco's wife is a doctor.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! En 'Marco's wife', el sustantivo 'wife' sigue a 's, indicando posesión ('la esposa de Marco').",
 "feedback_incorrect_es": "Busca la opción donde 's va seguido de un sustantivo o parentesco: 'Marco's wife is a doctor.'.",
 "feedback_by_distractor": {
  "a": "'Marco's 29 years old' es la contracción 'Marco is 29 years old'.",
  "b": "'Marco's single' es la contracción 'Marco is single'.",
  "d": "'Marco's from Peru' es la contracción 'Marco is from Peru'."
 },
 "explanation_es": "Diferenciar 's posesivo + sustantivo frente a 's (= is) + edad/adjetivo/lugar evita errores de lectura.",
 "example_en": "Marco's wife is a doctor.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "parents'",
 "accepted_answers": [
  "parents'"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Como 'parents' ya termina en -s por ser plural, solo añadimos el apóstrofo: 'parents''.",
 "feedback_incorrect_es": "El posesivo de un sustantivo plural terminado en -s lleva solo apóstrofo al final: 'parents''.",
 "common_error_feedback": {
  "parent's": "'parent's' es singular; para ambos padres el apóstrofo va después de la 's': 'parents''.",
  "parents's": "No agregues otra 's' tras un plural regular: escribe 'parents''.",
  "parents": "Falta el apóstrofo final para indicar posesión: 'parents''."
 },
 "explanation_es": "Plural regular en -s + apóstrofo = 'my parents' house'.",
 "example_en": "Our family dinner is at my parents' house.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "aunt",
 "accepted_answers": [
  "aunt"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! La hermana de tu mamá es tu 'aunt' (tía).",
 "feedback_incorrect_es": "La hermana de tu mamá ('my mom's sister') en inglés es 'aunt'.",
 "common_error_feedback": {
  "uncle": "'uncle' es 'tío' (masculino); la hermana de tu mamá es 'aunt'.",
  "cousin": "'cousin' es primo o prima; la hermana de tu mamá es 'aunt'."
 },
 "explanation_es": "Vocabulario esencial de familia extendida: mom's/dad's sister = aunt.",
 "example_en": "My mom's sister is my aunt.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "This",
 "accepted_answers": [
  "This"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Para presentar a alguien que está a tu lado usamos 'This' ('This is my roommate, Alex.').",
 "feedback_incorrect_es": "Cuando la persona está justo a tu lado usamos 'This' (no 'That').",
 "common_error_feedback": {
  "that": "'That' se usa para señalar a distancia; para alguien junto a ti usa 'This'.",
  "he": "Al presentar a una persona por primera vez usamos 'This is…'."
 },
 "explanation_es": "Presentación de cercanía en singular: 'This is my roommate, Alex.'",
 "example_en": "This is my roommate, Alex. He is from Canada.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Do you have a big family?",
 "expected_token_order": [
  "Do",
  "you",
  "have",
  "a",
  "big",
  "family?"
 ],
 "accepted_answers": [
  "Do you have a big family?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Orden exacto: auxiliar 'Do' + sujeto 'you' + 'have' + 'a big family?'.",
 "feedback_incorrect_es": "Revisa el orden de pregunta y adjetivo: 'Do' + 'you' + 'have' + 'a' + 'big' + 'family?'.",
 "explanation_es": "Combina pregunta con 'Do you have…?' y orden adjetivo + sustantivo ('a big family').",
 "example_en": "Do you have a big family?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "My mom's sister is very friendly.",
 "expected_token_order": [
  "My",
  "mom's",
  "sister",
  "is",
  "very",
  "friendly."
 ],
 "accepted_answers": [
  "My mom's sister is very friendly."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! El sujeto con posesivo 'My mom's sister' va primero, seguido de 'is very friendly.'.",
 "feedback_incorrect_es": "Revisa el orden: 'My mom's sister' + 'is' + 'very' + 'friendly.'.",
 "explanation_es": "Estructura combinada: sujeto posesivo ('My mom's sister') + be + intensificador + adjetivo.",
 "example_en": "My mom's sister is very friendly.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "She is Nora's cousin (Carla and Andres's daughter).",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Nora's Family Profile: \"Carla's husband is my uncle Andres, and they have one daughter, Sofia. Sofia is my cousin\"",
 "feedback_correct_es": "¡Correcto! El perfil indica explícitamente que Sofia es hija de Carla y Andres y prima de Nora.",
 "feedback_incorrect_es": "Revisa la oración sobre Carla, Andres y Sofia en 'Nora's Family Profile'.",
 "feedback_by_distractor": {
  "a": "Nora solo tiene un hermano menor (Leo), no una hermana mayor.",
  "b": "La tía de Nora es Carla; Sofia es la hija de Carla (prima de Nora).",
  "d": "La abuela de Nora es Teresa, no Sofia."
 },
 "explanation_es": "Identificar cada vínculo explícito en el perfil te permite responder sin adivinar.",
 "example_en": "Sofia is Nora's cousin.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000130110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Nora's Family Profile: \"I have one younger brother, Leo. He is 25, tall, and single.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: el texto dice claramente que Leo es soltero (\"He is 25, tall, and single.\").",
 "feedback_incorrect_es": "Revisa la descripción de Leo en la lectura: dice que es 'single' (soltero), no 'married'.",
 "feedback_by_distractor": {
  "true": "Es falso: el texto indica que Leo es soltero (\"He is 25, tall, and single.\")."
 },
 "explanation_es": "Contrastar 'married' frente a 'single' en la evidencia del texto resuelve la pregunta con certeza.",
 "example_en": "Leo is 25, tall, and single.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      )
    ;

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000130101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000130101'::uuid
where id = 'A1-U03-ASSESS'
  and current_published_version_id is null;
