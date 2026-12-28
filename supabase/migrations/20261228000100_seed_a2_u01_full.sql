-- T-18: Semilla completa e idempotente de A2-U01 (nivel A2, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y A2-U01-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_A2_U01.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites) y T-17 (unit_assessments).
-- Política de piloto (docs/spec/06 §2): A2-U01-L01 queda desbloqueada de entrada (0 filas en lesson_prerequisites y content_json.prerequisites = []); L02–L05 requieren la lección previa.
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para A2-U01):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre A2-U01 o A2-U01-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons, public.units y public.levels.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Nivel A2
insert into public.levels (id, program_id, sort_order, title_en, title_es, status)
values (
  'A2',
  'english-academy-a1-b1',
  2,
  'A2 — Elementary',
  'A2 — Elemental',
  'published'
)
on conflict (id) do nothing;

-- 2. Unidad A2-U01 (4 objetivos, 16 ítems de vocabulario)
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
  'A2-U01',
  'A2',
  1,
  'Past Experiences',
  'Experiencias pasadas',
  'Aprende a narrar hechos terminados del pasado reciente (fin de semana, viajes breves y eventos), usar was/were y el pasado simple regular e irregular en afirmativo, negativo e interrogativo, y hacer preguntas de seguimiento naturales.',
  $json$[
 {
  "id": "A2-U01-OUT-01",
  "statement_en": "Describe past states, places, and evaluations using was/were and there was/there were in affirmative, negative, and question forms.",
  "statement_es": "Describir estados, lugares y valoraciones pasadas usando was/were y there was/there were en afirmativo, negativo e interrogativo."
 },
 {
  "id": "A2-U01-OUT-02",
  "statement_en": "Narrate completed past activities using regular (-ed) and core irregular verbs, including negative statements with didn't and questions with Did.",
  "statement_es": "Narrar actividades concluidas del pasado usando verbos regulares (-ed) e irregulares nucleares, incluyendo negativas con didn't y preguntas con Did."
 },
 {
  "id": "A2-U01-OUT-03",
  "statement_en": "Anchor past events with accurate time markers (yesterday, last..., ...ago, in [year]) and distinguish -ing vs -ed evaluation adjectives.",
  "statement_es": "Situar eventos pasados con marcadores temporales precisos (yesterday, last…, …ago, in [año]) y diferenciar adjetivos de valoración en -ing vs -ed."
 },
 {
  "id": "A2-U01-OUT-04",
  "statement_en": "Comprehend short personal accounts of past experiences, ask natural follow-up questions, and write a connected paragraph about a recent event.",
  "statement_es": "Comprender relatos cortos de experiencias pasadas, formular preguntas de seguimiento naturales y redactar un párrafo conectado sobre un evento reciente."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-A2-01-01",
  "lemma": "weekend / trip",
  "part_of_speech": "noun",
  "meaning_es": "fin de semana / viaje (corto o concreto)",
  "example_en": "We took a short trip to the coast last weekend.",
  "example_translation_es": "Hicimos un viaje corto a la costa el fin de semana pasado.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L01",
  "topic_tags": [
   "past_events"
  ],
  "register": "neutral",
  "us_form": "last weekend / take a trip",
  "uk_form": null,
  "pronunciation_hint": "'weekend' /ˈwiːkend/; 'trip' /trɪp/ (vocal corta /ɪ/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-02",
  "lemma": "concert / exhibition / wedding",
  "part_of_speech": "noun",
  "meaning_es": "concierto / exposición / boda",
  "example_en": "There was a great jazz concert in the park on Saturday.",
  "example_translation_es": "Hubo un gran concierto de jazz en el parque el sábado.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L01",
  "topic_tags": [
   "events"
  ],
  "register": "neutral",
  "us_form": "concert / exhibition / wedding",
  "uk_form": null,
  "pronunciation_hint": "'concert' /ˈkɑːnsərt/; 'exhibition' /ˌeksɪˈbɪʃən/ ('h' muda).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-01-03",
  "lemma": "relaxing / relaxed",
  "part_of_speech": "adjective",
  "meaning_es": "relajante (describe la actividad) / relajado(a) (describe cómo te sientes)",
  "example_en": "The weekend was very relaxing, so I felt relaxed on Monday.",
  "example_translation_es": "El fin de semana fue muy relajante, así que me sentí relajado el lunes.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L01",
  "topic_tags": [
   "evaluation"
  ],
  "register": "neutral",
  "us_form": "relaxing / relaxed",
  "uk_form": null,
  "pronunciation_hint": "'relaxed' termina en /t/: /rɪˈlækst/ (2 sílabas, NO 3).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-04",
  "lemma": "tiring / tired",
  "part_of_speech": "adjective",
  "meaning_es": "agotador / cansado(a)",
  "example_en": "The long walk was tiring, and we were very tired at night.",
  "example_translation_es": "La caminata larga fue agotadora y estábamos muy cansados por la noche.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L01",
  "topic_tags": [
   "evaluation"
  ],
  "register": "neutral",
  "us_form": "tiring / tired",
  "uk_form": null,
  "pronunciation_hint": "'tired' /ˈtaɪərd/ (termina en /d/, no en /ɪd/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-05",
  "lemma": "crowded / quiet",
  "part_of_speech": "adjective",
  "meaning_es": "lleno de gente (abarrotado) / tranquilo (silencioso)",
  "example_en": "The market was crowded, but the museum was quiet.",
  "example_translation_es": "El mercado estaba lleno de gente, pero el museo estaba tranquilo.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L01",
  "topic_tags": [
   "places",
   "evaluation"
  ],
  "register": "neutral",
  "us_form": "crowded / quiet",
  "uk_form": null,
  "pronunciation_hint": "'crowded' /ˈkraʊdɪd/ (sí lleva /ɪd/ porque termina en 'd'); 'quiet' /ˈkwaɪət/ (2 sílabas).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-06",
  "lemma": "exciting / boring",
  "part_of_speech": "adjective",
  "meaning_es": "emocionante / aburrido (describe una experiencia o actividad)",
  "example_en": "The movie wasn't boring; it was really exciting!",
  "example_translation_es": "La película no fue aburrida; ¡fue muy emocionante!",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L01",
  "topic_tags": [
   "evaluation"
  ],
  "register": "neutral",
  "us_form": "exciting / boring (movie)",
  "uk_form": "exciting / boring (film)",
  "pronunciation_hint": "'exciting' /ɪkˈsaɪtɪŋ/; 'boring' /ˈbɔːrɪŋ/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-01-07",
  "lemma": "yesterday / last night / last week",
  "part_of_speech": "adverbial_phrase",
  "meaning_es": "ayer / anoche / la semana pasada (nunca llevan 'in/on/the' antes de 'last')",
  "example_en": "I visited my parents yesterday and watched a movie last night.",
  "example_translation_es": "Visité a mis padres ayer y vi una película anoche.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "time_markers"
  ],
  "register": "neutral",
  "us_form": "yesterday / last night / last week",
  "uk_form": null,
  "pronunciation_hint": "'yesterday' /ˈjestərdeɪ/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-08",
  "lemma": "... ago",
  "part_of_speech": "adverb",
  "meaning_es": "hace [cantidad de tiempo] — SIEMPRE se coloca DESPUÉS del periodo",
  "example_en": "We moved to this neighborhood two years ago.",
  "example_translation_es": "Nos mudamos a este barrio hace dos años.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "time_markers"
  ],
  "register": "neutral",
  "us_form": "two days ago / three months ago",
  "uk_form": null,
  "pronunciation_hint": "'ago' /əˈɡoʊ/ (acento en la segunda sílaba).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-09",
  "lemma": "go → went / come → came",
  "part_of_speech": "verb_irregular",
  "meaning_es": "ir → fui / venir → vine",
  "example_en": "We went out for dinner, and my brother came with us.",
  "example_translation_es": "Salimos a cenar y mi hermano vino con nosotros.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "irregular_verbs"
  ],
  "register": "neutral",
  "us_form": "go → went / come → came",
  "uk_form": null,
  "pronunciation_hint": "'went' /went/; 'came' /keɪm/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-10",
  "lemma": "have → had / do → did",
  "part_of_speech": "verb_irregular",
  "meaning_es": "tener o pasar (un buen rato) → tuve / hacer → hice",
  "example_en": "We had a great time and did a lot of walking.",
  "example_translation_es": "La pasamos muy bien y caminamos mucho.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "irregular_verbs"
  ],
  "register": "neutral",
  "us_form": "have → had / do → did",
  "uk_form": null,
  "pronunciation_hint": "'had' /hæd/; 'did' /dɪd/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-11",
  "lemma": "see → saw / meet → met",
  "part_of_speech": "verb_irregular",
  "meaning_es": "ver → vi / conocer o reunirse con → conocí o me reuní",
  "example_en": "I met an old friend for coffee, and we saw a photo exhibition.",
  "example_translation_es": "Me reuní con un viejo amigo para tomar café y vimos una exposición de fotos.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "irregular_verbs"
  ],
  "register": "neutral",
  "us_form": "see → saw / meet → met",
  "uk_form": null,
  "pronunciation_hint": "'saw' /sɔː/; 'met' /met/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-12",
  "lemma": "eat → ate / make → made",
  "part_of_speech": "verb_irregular",
  "meaning_es": "comer → comí / hacer o preparar → hice o preparé",
  "example_en": "Carlos made fresh pasta, and we ate on the balcony.",
  "example_translation_es": "Carlos preparó pasta fresca y comimos en el balcón.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "irregular_verbs"
  ],
  "register": "neutral",
  "us_form": "eat → ate (/eɪt/) / make → made",
  "uk_form": "ate también suena /et/ en algunas regiones de UK",
  "pronunciation_hint": "'ate' en US suena igual que el número 'eight' (/eɪt/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-13",
  "lemma": "take → took / get → got",
  "part_of_speech": "verb_irregular",
  "meaning_es": "tomar (fotos, transporte) → tomé / conseguir o llegar → conseguí o llegué",
  "example_en": "I took lots of photos and got home around nine.",
  "example_translation_es": "Tomé muchas fotos y llegué a casa alrededor de las nueve.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "irregular_verbs"
  ],
  "register": "neutral",
  "us_form": "take → took / get → got",
  "uk_form": null,
  "pronunciation_hint": "'took' /tʊk/ (vocal corta como en 'book'); 'got' /ɡɑːt/ US.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-14",
  "lemma": "buy → bought / spend → spent",
  "part_of_speech": "verb_irregular",
  "meaning_es": "comprar → compré / pasar (tiempo) o gastar (dinero) → pasé o gasté",
  "example_en": "I bought some local coffee and spent Sunday with my sister.",
  "example_translation_es": "Compré café local y pasé el domingo con mi hermana.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "irregular_verbs"
  ],
  "register": "neutral",
  "us_form": "buy → bought / spend → spent",
  "uk_form": null,
  "pronunciation_hint": "'bought' /bɔːt/ ('gh' completamente muda).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-01-15",
  "lemma": "stay home / go out for dinner",
  "part_of_speech": "collocation",
  "meaning_es": "quedarse en casa / salir a cenar",
  "example_en": "We went out for dinner on Friday and stayed home on Sunday.",
  "example_translation_es": "Salimos a cenar el viernes y nos quedamos en casa el domingo.",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L02",
  "topic_tags": [
   "weekend_activities"
  ],
  "register": "neutral",
  "us_form": "stay home",
  "uk_form": "stay at home (también común y correcta en US)",
  "pronunciation_hint": "'stayed' termina en /d/ (/steɪd/, 1 sola sílaba).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-01-16",
  "lemma": "That sounds great! / What a shame!",
  "part_of_speech": "functional_phrase",
  "meaning_es": "¡Qué bien suena! / ¡Qué lástima! (reacciones naturales al escuchar una anécdota)",
  "example_en": "We missed the train because of the rain. — Oh no, what a shame!",
  "example_translation_es": "Perdimos el tren por la lluvia. — ¡Oh no, qué lástima!",
  "level": "A2",
  "unit_id": "A2-U01",
  "introduced_at": "A2-U01-L05",
  "topic_tags": [
   "reactions",
   "spoken_interaction"
  ],
  "register": "neutral_to_informal",
  "us_form": "That sounds great! / That's too bad! / What a shame!",
  "uk_form": "What a pity! / What a shame!",
  "pronunciation_hint": "Acentúa la palabra de valoración: That sounds GREAT! / What a SHAME!",
  "audio_asset_id": null,
  "review_priority": "medium"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 3. Lecciones A2-U01-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('A2-U01-L01', 'A2-U01', 1, null, 'published'),
  ('A2-U01-L02', 'A2-U01', 2, null, 'published'),
  ('A2-U01-L03', 'A2-U01', 3, null, 'published'),
  ('A2-U01-L04', 'A2-U01', 4, null, 'published'),
  ('A2-U01-L05', 'A2-U01', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000020101'::uuid,
    'A2-U01-L01',
    1,
    'published',
    'Past States, Places & Evaluations (was / were)',
    'Estados, lugares y valoraciones en pasado (was / were)',
    'Aprende a describir cómo estuvo un evento, dónde estuviste y qué había en un lugar usando was/were, there was/there were y adjetivos en -ing vs -ed.',
    18,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Usar was/wasn't y were/weren't en oraciones afirmativas, negativas y preguntas sobre estados y lugares pasados.",
  "Expresar existencia en pasado con there was y there were (singular vs plural).",
  "Diferenciar adjetivos terminados en -ing (causa: tiring, relaxing) frente a -ed (sentimiento: tired, relaxed)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de was/were, there was/were y -ing/-ed.",
  "Escribe 4 oraciones evaluando un evento o fin de semana reciente sin usar 'did' con was/were."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "function_tags": [
  "FUN-A2-01"
 ],
 "pronunciation_tags": [
  "PRO-A2-01"
 ],
 "sections": [
  {
   "section_id": "A2-U01-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Hablar de dónde estuviste y cómo estuvo tu fin de semana con was y were.",
    "Decir qué había o no había en un lugar con there was / there were.",
    "Evitar confundir 'tired' (cansado) con 'tiring' (agotador)."
   ]
  },
  {
   "section_id": "A2-U01-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: lunes por la mañana en la oficina",
   "body_es": "Cada lunes surge la misma pregunta con colegas o amigos: 'How was your weekend?' Antes de aprender verbos de acción en pasado, necesitas dominar el pasado del verbo be (was / were): te permite valorar un concierto, un viaje, el clima o decir dónde estabas."
  },
  {
   "section_id": "A2-U01-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Eventos y adjetivos de valoración",
   "vocab_refs": [
    "VOC-A2-01-01",
    "VOC-A2-01-02",
    "VOC-A2-01-03",
    "VOC-A2-01-04",
    "VOC-A2-01-05",
    "VOC-A2-01-06"
   ],
   "pronunciation_tip_es": "Foco (PRO-A2-01): En oraciones afirmativas normales, 'was' (/wəz/) y 'were' (/wər/) se pronuncian suaves y cortos; en negativas ('wasn't', 'weren't') y respuestas cortas ('Yes, it WAS') se pronuncian fuertes y claros."
  },
  {
   "section_id": "A2-U01-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Pasado de be (was / were), there was/were y -ing vs -ed",
   "blocks": [
    {
     "subtitle_es": "1. Formas de was y were (nunca usan 'did')",
     "body_es": "I / he / she / it → was (negativo: wasn't / was not). You / we / they → were (negativo: weren't / were not). Para preguntar, simplemente invierte el orden igual que en presente: 'Was the concert good?' → 'Yes, it was. / No, it wasn't.' · 'Were you at home?' → 'Yes, I was. / No, I wasn't.' Regla crítica: JAMÁS combines 'did' con was/were (nunca '*Did you were tired?')."
    },
    {
     "subtitle_es": "2. Existencia en pasado: there was / there were",
     "body_es": "Es el pasado de 'there is / there are' (equivale a 'había / hubo'). Usa 'there was' (neg. 'there wasn't') para singular o incontables ('There was a jazz concert') y 'there were' (neg. 'there weren't') para plural ('There were a lot of people')."
    },
    {
     "subtitle_es": "3. Adjetivos -ing vs -ed",
     "body_es": "Usa -ing para describir la cosa, el lugar o la actividad que produce el efecto ('The hike was tiring' = la caminata fue agotadora; 'The movie was boring'). Usa -ed para describir cómo se siente una persona ('I was tired' = yo estaba cansado; 'We were relaxed')."
    }
   ]
  },
  {
   "section_id": "A2-U01-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos naturales en contexto",
   "items": [
    {
     "en": "How was your weekend? — It was really relaxing.",
     "es": "¿Qué tal tu fin de semana? — Fue muy relajante.",
     "note_es": "'It' se refiere al fin de semana, por eso lleva 'was' y '-ing'."
    },
    {
     "en": "We were at a street festival on Saturday, and it was very crowded.",
     "es": "Estuvimos en un festival callejero el sábado y estaba muy lleno de gente.",
     "note_es": "'We' siempre va con 'were'."
    },
    {
     "en": "There wasn't much traffic, and there were plenty of seats.",
     "es": "No había mucho tráfico y había muchos asientos.",
     "note_es": "'traffic' es incontable → wasn't; 'seats' es plural → were."
    },
    {
     "en": "Were you tired after the trip? — Yes, I was! The drive was tiring.",
     "es": "¿Estabas cansado después del viaje? — ¡Sí, lo estaba! El trayecto fue agotador.",
     "note_es": "Contraste directo: tired (persona) vs tiring (trayecto)."
    }
   ]
  },
  {
   "section_id": "A2-U01-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: lunes en la oficina",
   "context_es": "Paula y Sam conversan mientras preparan café el lunes por la mañana.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Sam",
     "en": "Morning, Paula! How was your weekend?",
     "es": "¡Buenos días, Paula! ¿Qué tal tu fin de semana?"
    },
    {
     "speaker": "Paula",
     "en": "Hi, Sam! It was great, actually. There was an outdoor concert near my apartment on Saturday.",
     "es": "¡Hola, Sam! De hecho estuvo genial. Hubo un concierto al aire libre cerca de mi apartamento el sábado."
    },
    {
     "speaker": "Sam",
     "en": "Nice! Were your friends there, too?",
     "es": "¡Qué bien! ¿Tus amigos también estuvieron allí?"
    },
    {
     "speaker": "Paula",
     "en": "Yes, they were. It was a little crowded, so Sunday was much quieter. I was pretty tired, honestly.",
     "es": "Sí, estuvieron. Estaba un poco lleno de gente, así que el domingo fue mucho más tranquilo. La verdad estaba bastante cansada."
    },
    {
     "speaker": "Sam",
     "en": "Well, my weekend wasn't exciting, but it was very relaxing!",
     "es": "Bueno, mi fin de semana no fue emocionante, ¡pero fue muy relajante!"
    }
   ],
   "guided_observation_es": "Observa que 'your friends' (plural) lleva 'Were' y se responde 'Yes, they were.' (sin contracción). Nota también que Paula dice 'I was tired' (-ed, sentimiento) y Sam dice 'it was relaxing' (-ing, valoración del fin de semana)."
  },
  {
   "section_id": "A2-U01-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de was/were, there was/were y valoración",
   "exercises": [
    {
     "exercise_id": "A2-U01-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta del verbo be en pasado.",
     "prompt": "We ___ at a photo exhibition on Sunday afternoon.",
     "options": [
      {
       "id": "a",
       "text": "was"
      },
      {
       "id": "b",
       "text": "were"
      },
      {
       "id": "c",
       "text": "did be"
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
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige el adjetivo correcto (-ing vs -ed) según el significado.",
     "prompt": "The six-hour bus ride was really ___, so everyone was ___ at the hotel.",
     "options": [
      {
       "id": "a",
       "text": "tired / tiring"
      },
      {
       "id": "b",
       "text": "tiring / tired"
      },
      {
       "id": "c",
       "text": "tiring / tiring"
      },
      {
       "id": "d",
       "text": "tired / tired"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'there was' o 'there were' en afirmativo.",
     "prompt": "Completa la oración sobre un mercado lleno de gente:",
     "stimulus": "___ hundreds of people at the food market yesterday.",
     "input_hint_es": "Escribe 2 palabras ('There was' o 'There were').",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma NEGATIVA en pasado de be.",
     "prompt": "Indica que el museo NO estaba lleno de gente:",
     "stimulus": "The museum ___ crowded; it was very quiet.",
     "input_hint_es": "Usa la forma negativa de 'was' (contraída o completa).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar cómo estuvo el concierto.",
     "prompt": "Forma la pregunta en pasado con be:",
     "tokens": [
      "concert",
      "How",
      "the",
      "was",
      "on",
      "Saturday?"
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L01-EX06",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Convierte la oración afirmativa en una pregunta de Sí/No en pasado.",
     "prompt": "Transforma en pregunta (sin usar 'did'):",
     "stimulus": "You were at the wedding.",
     "input_hint_es": "Invierte el verbo y el sujeto, y termina con '?'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U01-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: evalúa tu último fin de semana o evento",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones sobre dónde estuviste el fin de semana pasado y cómo estuvo el lugar o evento. Incluye al menos un 'was/were', un negativo ('wasn't/weren't'), un 'there was/were' y un adjetivo en -ing o -ed.",
   "required_elements_es": [
    "Indicar dónde estuviste con was/were.",
    "Usar al menos una forma negativa (wasn't / weren't).",
    "Usar there was o there were concordando singular/plural.",
    "Usar correctamente un adjetivo -ing (evento) o -ed (sentimiento)."
   ],
   "model_response_en": "Last weekend I was in the mountains with two friends. The cabin wasn't big, but it was very quiet. There were great views from the terrace. The hike was tiring, so I was tired on Sunday night.",
   "model_response_es": "El fin de semana pasado estuve en las montañas con dos amigos. La cabaña no era grande, pero era muy tranquila. Había vistas geniales desde la terraza. La caminata fue agotadora, así que estaba cansado el domingo por la noche.",
   "self_assessment_checklist_es": [
    "¿Concordé bien was (I/he/she/it) y were (you/we/they)?",
    "¿Evité usar 'did' junto con was/were?",
    "¿Usé -ing para describir el lugar/actividad y -ed para describir cómo me sentía?"
   ]
  },
  {
   "section_id": "A2-U01-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "was/wasn't (I/he/she/it) y were/weren't (you/we/they) forman preguntas por inversión, nunca con 'did'.",
    "there was (singular/incontable) y there were (plural) expresan 'había/hubo'.",
    "-ing describe la causa ('a tiring day'); -ed describe la emoción de la persona ('I was tired')."
   ],
   "reflection_prompt_es": "¿Alguna vez dudas entre 'tired' y 'tiring' o entre 'there was' y 'there were'? Marca ese punto para repasarlo.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U01-L01-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-01",
     "linked_exercise_id": "A2-U01-L01-EX03",
     "rationale_es": "Concordancia plural de 'there were' frente a 'there was'."
    },
    {
     "review_item_id": "REV-A2-U01-L01-02",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A2-01-04",
     "linked_exercise_id": "A2-U01-L01-EX02",
     "rationale_es": "Distinción frecuente entre adjetivos -ing y -ed."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000020201'::uuid,
    'A2-U01-L02',
    1,
    'published',
    'Past Simple Affirmative: Regular (-ed), Irregular Verbs & Time Markers',
    'Pasado simple afirmativo: regulares (-ed), irregulares y marcadores de tiempo',
    'Aprende a narrar acciones completadas con verbos regulares (-ed y sus 3 pronunciaciones), 12 verbos irregulares de alta frecuencia y expresiones de tiempo pasado.',
    20,
    $json${
 "prerequisites": [
  "A2-U01-L01"
 ],
 "learning_objectives": [
  "Formar el pasado simple afirmativo de verbos regulares (-ed, -d, -ied, duplicación CVC) y clasificar sus 3 sonidos finales (/t/, /d/, /ɪd/).",
  "Usar con precisión 12 verbos irregulares nucleares en pasado simple (went, had, saw, did, got, made, came, took, ate, met, bought, spent).",
  "Situar acontecimientos pasados con yesterday, last [periodo], [cantidad] + ago e in [año] sin calcos del español."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de pasado regular/irregular, pronunciación -ed y marcadores temporales.",
  "Redacta 5 oraciones narrando una actividad reciente usando verbos regulares, irregulares y 2 marcadores de pasado."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "pronunciation_guided",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "function_tags": [
  "FUN-A2-01"
 ],
 "pronunciation_tags": [
  "PRO-A2-01"
 ],
 "sections": [
  {
   "section_id": "A2-U01-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Conjugar verbos regulares en pasado simple y pronunciar correctamente -ed sin añadir sílabas extra.",
    "Dominar los 12 verbos irregulares más usados para contar experiencias.",
    "Colocar correctamente 'ago' y 'last' en expresiones de tiempo pasado."
   ]
  },
  {
   "section_id": "A2-U01-L02-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: contar qué hiciste ayer o el fin de semana",
   "body_es": "Una gran ventaja del inglés en pasado simple es que la forma del verbo es IDÉNTICA para todas las personas (I went, she went, they went — sin cambiar terminaciones por persona). El reto está en distinguir verbos regulares e irregulares y colocar bien los marcadores de tiempo."
  },
  {
   "section_id": "A2-U01-L02-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Verbos irregulares nucleares y marcadores de pasado",
   "vocab_refs": [
    "VOC-A2-01-07",
    "VOC-A2-01-08",
    "VOC-A2-01-09",
    "VOC-A2-01-10",
    "VOC-A2-01-11",
    "VOC-A2-01-12",
    "VOC-A2-01-13",
    "VOC-A2-01-14",
    "VOC-A2-01-15"
   ],
   "pronunciation_tip_es": "Foco crítico (PRO-A2-01): '-ed' SOLO añade una sílaba extra (/ɪd/) cuando el verbo base termina en sonido /t/ o /d/ (visited, needed, started). En los demás verbos NO se añade sílaba: worked = /wɜːrkt/ (1 sílaba), played = /pleɪd/ (1 sílaba), stayed = /steɪd/ (1 sílaba)."
  },
  {
   "section_id": "A2-U01-L02-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Reglas del pasado simple afirmativo y marcadores temporales",
   "blocks": [
    {
     "subtitle_es": "1. Verbos regulares (-ed): 4 reglas ortográficas",
     "body_es": "(a) General: + -ed (walk → walked, visit → visited). (b) Termina en -e: + -d (live → lived, arrive → arrived). (c) Consonante + y: cambia a -ied (study → studied, try → tried; pero vocal + y solo añade -ed: stay → stayed, play → played). (d) 1 sílaba consonante-vocal-consonante tónica: dobla la última consonante (stop → stopped, plan → planned)."
    },
    {
     "subtitle_es": "2. Los 3 sonidos de -ed (clave de inteligibilidad)",
     "body_es": "/ɪd/ (sílaba extra) SOLO tras /t/ o /d/: visited, decided, waited. /t/ tras sonidos sordos (/p, k, f, s, ʃ, tʃ/): worked, watched, cooked, stopped. /d/ tras vocales y consonantes sonoras: played, stayed, lived, called."
    },
    {
     "subtitle_es": "3. Verbos irregulares y expresiones de tiempo",
     "body_es": "Los verbos irregulares cambian su forma (go→went, eat→ate, buy→bought, take→took) y se aprenden mejor en frases completas, no en listas sueltas. Marcadores de tiempo pasado: 'yesterday', 'last night / last weekend / last month' (NUNCA '*in the last week'), 'in 2022', y '[periodo] + ago' ('two days ago', 'three weeks ago' — 'ago' siempre va DESPUÉS del tiempo, nunca '*ago two days')."
    }
   ]
  },
  {
   "section_id": "A2-U01-L02-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contexto",
   "items": [
    {
     "en": "I visited my cousin two weeks ago, and we cooked dinner together.",
     "es": "Visité a mi primo hace dos semanas y preparamos la cena juntos.",
     "note_es": "'visited' (/ɪd/), 'two weeks ago' ('ago' al final), 'cooked' (/t/)."
    },
    {
     "en": "Last Saturday, Ana met her friends downtown and went to a new café.",
     "es": "El sábado pasado, Ana se reunió con sus amigas en el centro y fue a una cafetería nueva.",
     "note_es": "'Last Saturday' sin 'the' ni 'on'; irregulares 'met' y 'went'."
    },
    {
     "en": "We took a lot of photos, bought some fruit, and ate by the river.",
     "es": "Tomamos muchas fotos, compramos fruta y comimos junto al río.",
     "note_es": "Tres verbos irregulares frecuentes encadenados: took, bought, ate."
    },
    {
     "en": "On Sunday I stayed home (US) / stayed at home (UK) and studied for an hour.",
     "es": "El domingo me quedé en casa y estudié durante una hora.",
     "note_es": "stay → stayed (vocal + y) vs study → studied (consonante + y)."
    }
   ]
  },
  {
   "section_id": "A2-U01-L02-S06",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de pasado simple afirmativo y marcadores",
   "exercises": [
    {
     "exercise_id": "A2-U01-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración con el marcador temporal correctamente construido.",
     "prompt": "¿Cuál de las siguientes oraciones usa correctamente la expresión de tiempo pasado?",
     "options": [
      {
       "id": "a",
       "text": "I met my coworker ago three days."
      },
      {
       "id": "b",
       "text": "I met my coworker three days ago."
      },
      {
       "id": "c",
       "text": "I met my coworker in the last Tuesday."
      },
      {
       "id": "d",
       "text": "I meet my coworker three days ago."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02",
      "GRM-A2-03"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el pasado simple del verbo entre paréntesis.",
     "prompt": "Escribe el pasado simple irregular de 'go':",
     "stimulus": "Last Friday we ___ (go) out for dinner near the station.",
     "input_hint_es": "Escribe 1 palabra en pasado simple.",
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa aplicando la regla ortográfica correcta de verbos regulares.",
     "prompt": "Escribe el pasado simple de 'study':",
     "stimulus": "Yesterday evening Elena ___ (study) English for forty minutes.",
     "input_hint_es": "Fíjate en la terminación consonante + y.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L02-EX04",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada verbo en forma base con su pasado simple irregular.",
     "prompt": "Conecta verbo base ↔ pasado simple:",
     "left_items": [
      {
       "id": "L1",
       "text": "buy"
      },
      {
       "id": "L2",
       "text": "take"
      },
      {
       "id": "L3",
       "text": "see"
      },
      {
       "id": "L4",
       "text": "spend"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "saw"
      },
      {
       "id": "R2",
       "text": "spent"
      },
      {
       "id": "R3",
       "text": "bought"
      },
      {
       "id": "R4",
       "text": "took"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L02-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para narrar una acción pasada con marcador de tiempo.",
     "prompt": "Forma la oración sobre lo que compró Marco ayer:",
     "tokens": [
      "yesterday.",
      "tickets",
      "Marco",
      "two",
      "bought"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-02",
      "GRM-A2-03"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L02-EX06",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Aplica la regla de pronunciación de -ed (PRO-A2-01).",
     "prompt": "¿En cuál de estos verbos regulares la terminación -ed SÍ añade una sílaba extra (/ɪd/) al pronunciarse?",
     "options": [
      {
       "id": "a",
       "text": "worked"
      },
      {
       "id": "b",
       "text": "played"
      },
      {
       "id": "c",
       "text": "visited"
      },
      {
       "id": "d",
       "text": "watched"
      }
     ],
     "skill_tags": [
      "pronunciation_guided"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U01-L02-S07",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: 5 momentos de tu última semana",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 5 oraciones afirmativas sobre cosas reales o imaginarias que hiciste la semana pasada. Usa al menos 2 verbos regulares (-ed), 3 irregulares (de la lista de hoy) y 2 marcadores de tiempo pasado (yesterday / last… / …ago). Luego léelas en voz alta verificando no añadir sílabas extra en -ed.",
   "required_elements_es": [
    "Al menos 2 verbos regulares en pasado simple.",
    "Al menos 3 verbos irregulares correctos (ej. went, had, ate, met, bought, took).",
    "Al menos 2 marcadores temporales de pasado bien colocados."
   ],
   "model_response_en": "Last Saturday I met my friend Sofia downtown. We visited a small book fair and bought two novels. Later we ate tacos at a local café. Yesterday I stayed home and made soup for dinner. We had a great weekend!",
   "model_response_es": "El sábado pasado me reuní con mi amiga Sofía en el centro. Visitamos una pequeña feria de libros y compramos dos novelas. Más tarde comimos tacos en un café local. Ayer me quedé en casa y preparé sopa para cenar. ¡Pasamos un gran fin de semana!",
   "self_assessment_checklist_es": [
    "¿Usé la forma irregular correcta sin añadir '-ed' a verbos irregulares (*goed, *buyed)?",
    "¿Colocé 'ago' después del tiempo y omití 'the' antes de 'last'?",
    "¿Al leer en voz alta pronuncié 'stayed' y 'worked' sin agregar una sílaba extra?"
   ]
  },
  {
   "section_id": "A2-U01-L02-S08",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "En pasado simple afirmativo, la forma del verbo es igual para todas las personas.",
    "La terminación -ed solo suena /ɪd/ (sílaba extra) después de los sonidos /t/ y /d/ (visited, needed).",
    "Marcadores clave: yesterday, last week (sin 'the'), two days ago ('ago' siempre al final)."
   ],
   "reflection_prompt_es": "¿Cuáles de los 12 verbos irregulares recordaste de inmediato y cuáles necesitas repasar esta semana?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U01-L02-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-03",
     "linked_exercise_id": "A2-U01-L02-EX01",
     "rationale_es": "Posición obligatoria de 'ago' después del periodo ('three days ago')."
    },
    {
     "review_item_id": "REV-A2-U01-L02-02",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A2-01-14",
     "linked_exercise_id": "A2-U01-L02-EX04",
     "rationale_es": "Recuerdo activo de pasados irregulares de alta frecuencia (buy→bought, take→took)."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000020301'::uuid,
    'A2-U01-L03',
    1,
    'published',
    'Past Simple Negatives & Questions (didn''t & Did…?)',
    'Negativas y preguntas en pasado simple (didn''t y Did…?)',
    'Aprende a negar acciones pasadas con didn''t, formular preguntas cerradas y abiertas con Did y contrastar cuándo usar was/were frente a did/didn''t.',
    18,
    $json${
 "prerequisites": [
  "A2-U01-L02"
 ],
 "learning_objectives": [
  "Formar oraciones negativas en pasado simple usando didn't + verbo en forma base (sin volver a conjugar el verbo principal).",
  "Formular preguntas de Sí/No (Did you…?) y preguntas abiertas de seguimiento (Where did you go?, Who did you go with?) y responder con respuestas cortas.",
  "Distinguir con precisión cuándo usar was/were (sin did) y cuándo usar did/didn't (verbos de acción)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de negativas, preguntas y contraste was/were vs did.",
  "Redacta un diálogo de 6 turnos preguntando detalles sobre el fin de semana de un amigo usando did y was/were correctamente."
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-01",
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "function_tags": [
  "FUN-A2-01"
 ],
 "pronunciation_tags": [
  "PRO-A2-01"
 ],
 "sections": [
  {
   "section_id": "A2-U01-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Negar acciones pasadas con didn't + forma base (evitando '*didn't went').",
    "Hacer preguntas de seguimiento naturales con Did y Wh- + did.",
    "Separar claramente el uso de was/were del uso de did/didn't."
   ]
  },
  {
   "section_id": "A2-U01-L03-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: mantener viva una conversación sobre el pasado",
   "body_es": "Cuando un amigo te dice 'I went to a jazz concert on Saturday', una buena conversación continúa con preguntas concretas: 'Did you like it?', 'Who did you go with?', 'Was it crowded?'. Hoy dominarás exactamente esa combinación."
  },
  {
   "section_id": "A2-U01-L03-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "La regla del auxiliar did / didn't y el contraste con was / were",
   "blocks": [
    {
     "subtitle_es": "1. Negativas en pasado: didn't + verbo en forma base",
     "body_es": "Para todas las personas usamos 'didn't' (did not) + el verbo principal en su FORMA BASE (infinitivo sin 'to'), porque 'didn't' ya lleva la marca de pasado: 'I didn't go out' (NUNCA '*I didn't went'), 'She didn't buy the jacket' (NUNCA '*She didn't bought')."
    },
    {
     "subtitle_es": "2. Preguntas con Did y respuestas cortas",
     "body_es": "Sí/No: 'Did + sujeto + forma base…?' → 'Did you see the match?' — 'Yes, I did. / No, I didn't.' Abiertas: 'Wh- + did + sujeto + forma base…?' → 'Where did you go?', 'What did you eat?', 'Who did you go with?' (fíjate en 'with' al final de la pregunta)."
    },
    {
     "subtitle_es": "3. Contraste clave: was/were vs did/didn't",
     "body_es": "Usa was/were cuando NO hay verbo de acción (estados, lugares, adjetivos): 'Were you tired?', 'How was the food?', 'I wasn't home.' Usa did/didn't cuando SÍ hay verbo de acción: 'Did you sleep well?', 'What did you eat?', 'I didn't cook.'"
    }
   ]
  },
  {
   "section_id": "A2-U01-L03-S04",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos contrastados",
   "items": [
    {
     "en": "I didn't go to the party because I was tired.",
     "es": "No fui a la fiesta porque estaba cansado.",
     "note_es": "'didn't go' (acción) + 'was tired' (estado, sin did)."
    },
    {
     "en": "Did you take many photos? — Yes, I did!",
     "es": "¿Tomaste muchas fotos? — ¡Sí, tomé!",
     "note_es": "'take' vuelve a forma base tras 'Did'."
    },
    {
     "en": "Where did you eat last night? — We ate at a small Thai place.",
     "es": "¿Dónde cenaste anoche? — Comimos en un pequeño restaurante tailandés.",
     "note_es": "Pregunta con forma base ('eat'); respuesta afirmativa en pasado ('ate')."
    },
    {
     "en": "Who did you go with? — I went with my cousin.",
     "es": "¿Con quién fuiste? — Fui con mi primo.",
     "note_es": "En inglés cotidiano 'with' se coloca al final."
    }
   ]
  },
  {
   "section_id": "A2-U01-L03-S05",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: preguntas de seguimiento",
   "context_es": "Clara le pregunta a Tom por su viaje de fin de semana a una ciudad costera.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Clara",
     "en": "Hey, Tom! Did you have a good weekend?",
     "es": "¡Hola, Tom! ¿Pasaste un buen fin de semana?"
    },
    {
     "speaker": "Tom",
     "en": "Yes, I did! I went to Valparaíso for two days.",
     "es": "¡Sí! Fui a Valparaíso durante dos días."
    },
    {
     "speaker": "Clara",
     "en": "Oh, nice! Who did you go with?",
     "es": "¡Oh, qué bien! ¿Con quién fuiste?"
    },
    {
     "speaker": "Tom",
     "en": "I went with my brother. We walked around the hills and ate fresh seafood.",
     "es": "Fui con mi hermano. Caminamos por los cerros y comimos mariscos frescos."
    },
    {
     "speaker": "Clara",
     "en": "Was it warm? Did you go to the beach?",
     "es": "¿Hacía calor? ¿Fuiste a la playa?"
    },
    {
     "speaker": "Tom",
     "en": "No, it wasn't very warm, so we didn't swim. We visited two museums instead.",
     "es": "No, no hacía mucho calor, así que no nadamos. En cambio, visitamos dos museos."
    }
   ],
   "guided_observation_es": "Observa la línea de Clara: combina en segundos una pregunta con 'be' ('Was it warm?') y una pregunta con verbo de acción ('Did you go to the beach?'). Y nota la respuesta de Tom: 'it wasn't' + 'we didn't swim'."
  },
  {
   "section_id": "A2-U01-L03-S06",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de negativas, preguntas y contraste was/were vs did",
   "exercises": [
    {
     "exercise_id": "A2-U01-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración negativa gramaticalmente correcta.",
     "prompt": "Quieres decir que Ana no vio la exposición ayer. ¿Cuál es la forma correcta?",
     "options": [
      {
       "id": "a",
       "text": "Ana didn't saw the exhibition yesterday."
      },
      {
       "id": "b",
       "text": "Ana didn't see the exhibition yesterday."
      },
      {
       "id": "c",
       "text": "Ana wasn't see the exhibition yesterday."
      },
      {
       "id": "d",
       "text": "Ana no saw the exhibition yesterday."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L03-EX02",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar adónde fue alguien el fin de semana pasado.",
     "prompt": "Construye la pregunta abierta en pasado simple:",
     "tokens": [
      "go",
      "Where",
      "last",
      "did",
      "weekend?",
      "you"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-02",
      "GRM-A2-03"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la pregunta con 'Did' o 'Were' según corresponda.",
     "prompt": "Elige el auxiliar o verbo correcto para completar la pregunta:",
     "stimulus": "___ you tired after the concert?",
     "input_hint_es": "Escribe 1 palabra: 'Did' o 'Were'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-01",
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L03-EX04",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe la respuesta corta NEGATIVA correcta en pasado simple.",
     "prompt": "Responde que NO usando respuesta corta con pronombre:",
     "stimulus": "Did Carlos buy the tickets? — ___ (No)",
     "input_hint_es": "Formato: 'No, [pronombre] [auxiliar negativo].'",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L03-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Transforma la oración afirmativa en NEGATIVA (recuerda devolver el verbo a su forma base).",
     "prompt": "Reescribe en forma negativa:",
     "stimulus": "We went out for dinner last night.",
     "input_hint_es": "Usa 'didn't' + forma base del verbo.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L03-EX06",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la pregunta correctamente formulada.",
     "prompt": "Quieres saber qué comió tu amiga en el festival. ¿Qué preguntas?",
     "options": [
      {
       "id": "a",
       "text": "What did you ate at the festival?"
      },
      {
       "id": "b",
       "text": "What you ate at the festival?"
      },
      {
       "id": "c",
       "text": "What did you eat at the festival?"
      },
      {
       "id": "d",
       "text": "What were you eat at the festival?"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U01-L03-S07",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: conversación del lunes",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe un diálogo breve (6–8 líneas) entre dos compañeros de trabajo el lunes por la mañana. Incluye al menos: (1) una pregunta con 'How was…?', (2) una pregunta con 'Did you…?', (3) una pregunta abierta ('Where/What/Who did you…?'), y (4) una respuesta negativa con 'didn't' + forma base.",
   "required_elements_es": [
    "Contraste correcto entre was/were y did/didn't.",
    "Verbo principal en forma base después de didn't y Did.",
    "Al menos una respuesta corta natural ('Yes, I did' / 'No, it wasn't')."
   ],
   "model_response_en": "A: Hi, Maya! How was your weekend?\nB: It was really nice! I went to a street market on Saturday.\nA: Who did you go with?\nB: I went with my sister. We bought fresh bread and had coffee.\nA: Did you go out on Sunday, too?\nB: No, I didn't. It was rainy, so I stayed home and watched a movie.",
   "model_response_es": "A: ¡Hola, Maya! ¿Qué tal tu fin de semana?\nB: ¡Muy bien! Fui a un mercado callejero el sábado.\nA: ¿Con quién fuiste?\nB: Fui con mi hermana. Compramos pan fresco y tomamos café.\nA: ¿Saliste el domingo también?\nB: No, no salí. Estaba lluvioso, así que me quedé en casa y vi una película.",
   "self_assessment_checklist_es": [
    "¿Devolví el verbo a su forma base tras 'did' y 'didn't' (ej. 'didn't go', 'Did you buy')?",
    "¿Evité combinar 'did' con 'was/were'?",
    "¿Usé respuestas cortas con el auxiliar correcto (did/didn't vs was/wasn't)?"
   ]
  },
  {
   "section_id": "A2-U01-L03-S08",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Negativo de acción: didn't + forma base ('I didn't go', nunca '*didn't went').",
    "Pregunta de acción: (Wh-) + did + sujeto + forma base ('What did you eat?').",
    "Sin verbo de acción (estados/adjetivos/lugares): usa was/were, nunca did."
   ],
   "reflection_prompt_es": "¿Logras cambiar sin dudar entre 'Were you…?' y 'Did you…?' al hacer preguntas?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U01-L03-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-02",
     "linked_exercise_id": "A2-U01-L03-EX01",
     "rationale_es": "Evitar doble marca de pasado tras didn't (*didn't saw → didn't see)."
    },
    {
     "review_item_id": "REV-A2-U01-L03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-01",
     "linked_exercise_id": "A2-U01-L03-EX03",
     "rationale_es": "Distinguir 'Were you + adjetivo?' frente a 'Did you + verbo?'."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000020401'::uuid,
    'A2-U01-L04',
    1,
    'published',
    'Reading & Understanding Past Experience Stories',
    'Leer y comprender relatos de experiencias pasadas',
    'Lee un correo personal realista sobre un viaje de fin de semana, sigue la secuencia de hechos e identifica detalles y valoraciones, junto con un guion preparado para comprensión auditiva.',
    18,
    $json${
 "prerequisites": [
  "A2-U01-L03"
 ],
 "learning_objectives": [
  "Comprender un correo personal de nivel A2 (~130 palabras) identificando secuencia cronológica, actividades realizadas y no realizadas, y valoración general.",
  "Verificar afirmaciones verdaderas y falsas distinguiendo hechos afirmativos, negativos y causas (because / so).",
  "Extraer información específica de una conversación cotidiana del lunes (guion preparado para fase de audio)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión lectora y verificación de detalles.",
  "Redacta 3 preguntas de seguimiento coherentes en pasado simple para responder el correo leído."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-01",
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "function_tags": [
  "FUN-A2-01"
 ],
 "pronunciation_tags": [
  "PRO-A2-01"
 ],
 "sections": [
  {
   "section_id": "A2-U01-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer un correo personal en pasado simple captando la idea general y los detalles exactos.",
    "Rastrear marcadores de días ('On Friday', 'On Saturday', 'On Sunday') para ordenar hechos.",
    "Detectar negaciones ('didn't', 'wasn't') que cambian el sentido de una afirmación."
   ]
  },
  {
   "section_id": "A2-U01-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura A2: sigue la línea temporal",
   "body_es": "En relatos personales, los marcadores de día y hora te sirven de mapa. Primero lee el correo completo para entender la impresión general; luego vuelve al día concreto que pide cada pregunta."
  },
  {
   "section_id": "A2-U01-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Correo personal sobre un viaje de fin de semana",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "A2",
    "level_rationale": "Correo informal conectado de 3 párrafos breves con pasado simple regular/irregular, was/were, there was y conectores básicos (and, but, because, so). Vocabulario transparente y reciclado de A1 + VOC-A2-01.",
    "word_count": 129,
    "new_vocabulary_count": 4,
    "comprehension_objectives": [
     "Identificar idea general y secuencia de actividades de viernes a domingo.",
     "Distinguir qué actividades realizó Nadia y cuáles no realizó."
    ]
   },
   "passage_title_en": "Subject: My weekend in Oaxaca!",
   "passage_en": "Hi Clara,\n\nI just got back from a short trip to Oaxaca, and I wanted to tell you about it! My partner and I arrived on Friday evening. Our small hotel wasn't expensive, and the street was really quiet.\n\nOn Saturday morning, we visited a traditional market and ate delicious local food. The market was crowded, but we had a great time. In the afternoon, we saw a small art exhibition and bought some coffee beans for my parents. We didn't visit the botanical garden because there weren't any tickets left.\n\nOn Sunday it rained, so we didn't walk much. We spent two hours in a cozy café and took the bus home at 5:00 p.m. The trip was a little tiring, but it was wonderful!\n\nTalk soon,\nNadia",
   "glossary_es": [
    {
     "en": "got back",
     "es": "regresé"
    },
    {
     "en": "coffee beans",
     "es": "granos de café"
    },
    {
     "en": "no tickets left / weren't any tickets left",
     "es": "no quedaban entradas"
    },
    {
     "en": "cozy",
     "es": "acogedor(a)"
    }
   ]
  },
  {
   "section_id": "A2-U01-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de conversación del lunes (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la fase actual sin audio, lee este diálogo en voz alta cuidando las terminaciones -ed (/t/ en 'watched', /d/ en 'stayed', /ɪd/ en 'visited'). En la fase multimedia se enlazará audio US claro (~120 ppm).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 120,
    "speakers": [
     "Mateo (male, international clear)",
     "Hannah (female, US)"
    ]
   },
   "transcript_en": "Hannah: Hey, Mateo! How was your weekend?\nMateo: Pretty relaxing! On Saturday I visited my uncle and we watched a soccer game. Then on Sunday I stayed home and made homemade pizza with my sister. What about you?\nHannah: Busy! I met some college friends on Saturday night. We went to a jazz concert downtown, and there was a long line outside, so we got home really late.\nMateo: Was the concert good?\nHannah: Yes, it was amazing! I was tired on Sunday, though.",
   "pronunciation_reading_cue_es": "Nota los 3 sonidos de -ed en el guion: 'visited' (/ɪd/, 3 sílabas), 'watched' (/t/, 1 sílaba) y 'stayed' (/d/, 1 sílaba)."
  },
  {
   "section_id": "A2-U01-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de comprensión lectora",
   "exercises": [
    {
     "exercise_id": "A2-U01-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según el correo de Nadia.",
     "prompt": "¿Por qué Nadia y su pareja NO visitaron el jardín botánico el sábado?",
     "options": [
      {
       "id": "a",
       "text": "Because it rained all Saturday afternoon."
      },
      {
       "id": "b",
       "text": "Because they were too tired."
      },
      {
       "id": "c",
       "text": "Because there weren't any tickets left."
      },
      {
       "id": "d",
       "text": "Because the tickets were too expensive."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-01",
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según el correo de Nadia.",
     "prompt": "¿Qué hicieron Nadia y su pareja el domingo antes de tomar el autobús a casa?",
     "options": [
      {
       "id": "a",
       "text": "They went back to the traditional market."
      },
      {
       "id": "b",
       "text": "They spent two hours in a cozy café."
      },
      {
       "id": "c",
       "text": "They visited an art exhibition."
      },
      {
       "id": "d",
       "text": "They walked around the city all morning."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el correo de Nadia.",
     "prompt": "Nadia's hotel was expensive and on a noisy street.",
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
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el correo de Nadia.",
     "prompt": "Nadia bought coffee beans for her parents on Saturday.",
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
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada momento del viaje de Nadia con lo que ocurrió.",
     "prompt": "Relaciona día/momento ↔ acontecimiento según el correo:",
     "left_items": [
      {
       "id": "L1",
       "text": "Friday evening"
      },
      {
       "id": "L2",
       "text": "Saturday morning"
      },
      {
       "id": "L3",
       "text": "Saturday afternoon"
      },
      {
       "id": "L4",
       "text": "Sunday at 5:00 p.m."
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "They saw a small art exhibition."
      },
      {
       "id": "R2",
       "text": "They took the bus home."
      },
      {
       "id": "R3",
       "text": "They arrived in Oaxaca."
      },
      {
       "id": "R4",
       "text": "They visited a traditional market."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-02",
      "GRM-A2-03"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L04-EX06",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la oración sobre Mateo usando el pasado simple irregular exacto del guion de conversación.",
     "prompt": "Completa con el pasado simple de 'make' según lo que cuenta Mateo:",
     "stimulus": "On Sunday Mateo stayed home and ___ homemade pizza with his sister.",
     "input_hint_es": "Escribe 1 palabra (pasado simple de 'make').",
     "skill_tags": [
      "reading",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U01-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: responde al correo de Nadia",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Imagina que eres Clara y le respondes a Nadia un correo corto (45–65 palabras): reacciona a su viaje ('That sounds wonderful!'), hazle 2 preguntas de seguimiento en pasado simple (por ejemplo sobre la comida o el café) y cuéntale en 2 oraciones qué hiciste tú el fin de semana.",
   "required_elements_es": [
    "Una reacción natural positiva al relato de Nadia.",
    "2 preguntas de seguimiento correctas en pasado simple (Did / Was / What did…).",
    "2 oraciones en pasado simple sobre tu propio fin de semana."
   ],
   "model_response_en": "Hi Nadia,\n\nThat sounds like a wonderful trip! What local food did you eat at the market? Did you take many photos at the exhibition?\n\nMy weekend was much quieter. I stayed home on Saturday and cooked dinner for my brother. On Sunday I met a friend for coffee.\n\nSee you soon,\nClara",
   "model_response_es": "Hola Nadia,\n\n¡Suena como un viaje maravilloso! ¿Qué comida local comiste en el mercado? ¿Tomaste muchas fotos en la exposición?\n\nMi fin de semana fue mucho más tranquilo. Me quedé en casa el sábado y cociné la cena para mi hermano. El domingo me reuní con un amigo para tomar café.\n\nNos vemos pronto,\nClara",
   "self_assessment_checklist_es": [
    "¿Usé correctamente la forma base después de 'did' en mis preguntas?",
    "¿Incluí al menos una reacción natural y un cierre de correo informal?",
    "¿Separé bien mis párrafos para que el correo sea claro de leer?"
   ]
  },
  {
   "section_id": "A2-U01-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Seguir marcadores temporales ('Friday evening', 'Saturday morning') facilita ordenar relatos en pasado.",
    "Los conectores 'because' (causa) y 'so' (resultado) explican por qué cambiaron los planes.",
    "En la última lección redactarás y ensayarás tu propio relato conectado de una experiencia pasada."
   ],
   "reflection_prompt_es": "¿Encontraste todas las respuestas directamente en el texto sin adivinar?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U01-L04-01",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A2-01-12",
     "linked_exercise_id": "A2-U01-L04-EX06",
     "rationale_es": "Reforzar 'make → made' en colocaciones cotidianas ('made pizza')."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000020501'::uuid,
    'A2-U01-L05',
    1,
    'published',
    'Tell Your Story & React Naturally — Application & Unit Review',
    'Narra tu experiencia y reacciona con naturalidad (Aplicación y cierre)',
    'Integra was/were, pasado simple regular e irregular, marcadores de tiempo y reacciones conversacionales para contar una experiencia reciente por escrito y en voz alta.',
    20,
    $json${
 "prerequisites": [
  "A2-U01-L04"
 ],
 "learning_objectives": [
  "Reaccionar con naturalidad a relatos pasados ('That sounds great!', 'What a shame!') y encadenar preguntas de seguimiento.",
  "Detectar y corregir los 5 errores más frecuentes de hispanohablantes en pasado simple.",
  "Redactar un relato personal conectado (75–95 palabras) y exponerlo oralmente durante 45–60 segundos usando una rúbrica explícita."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de cierre de unidad.",
  "Completa el relato escrito y la práctica oral autoguiada cumpliendo los 5 criterios de la rúbrica."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-01",
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "function_tags": [
  "FUN-A2-01"
 ],
 "pronunciation_tags": [
  "PRO-A2-01"
 ],
 "sections": [
  {
   "section_id": "A2-U01-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Reaccionar con empatía e interés cuando alguien te cuenta una experiencia.",
    "Evitar los 5 errores típicos del pasado simple antes de la evaluación de unidad.",
    "Escribir y narrar en voz alta tu propia anécdota de fin de semana o viaje breve."
   ]
  },
  {
   "section_id": "A2-U01-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Reacciones conversacionales clave",
   "vocab_refs": [
    "VOC-A2-01-16"
   ],
   "pronunciation_tip_es": "La entonación transmite interés real: sube el tono en 'Really? [↗]' y acentúa la palabra clave en 'That sounds GREAT!' o 'What a SHAME!'."
  },
  {
   "section_id": "A2-U01-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Los 5 errores que ya sabes detectar en A2-U01",
   "blocks": [
    {
     "subtitle_es": "Checklist de autocorrección en pasado simple",
     "body_es": "(1) Nunca mezcles 'did' con 'was/were': 'Were you busy?' (no '*Did you were busy?'). (2) Tras 'didn't' y 'Did', el verbo principal vuelve a su forma base: 'I didn't go' (no '*I didn't went'). (3) Coloca 'ago' DESPUÉS del periodo: 'two weeks ago' (no '*ago two weeks'). (4) No añadas 'the' ni preposición antes de 'last': 'last weekend' (no '*in the last weekend'). (5) Distingue -ing (la experiencia: 'tiring') de -ed (la persona: 'tired')."
    }
   ]
  },
  {
   "section_id": "A2-U01-L05-S04",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: reaccionar y seguir la charla",
   "context_es": "David y Elena conversan por videollamada el lunes por la tarde.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Elena",
     "en": "How was your trip to the lake last weekend?",
     "es": "¿Qué tal tu viaje al lago el fin de semana pasado?"
    },
    {
     "speaker": "David",
     "en": "Saturday was fantastic! We rented bikes and had a picnic near the water.",
     "es": "¡El sábado fue fantástico! Alquilamos bicicletas e hicimos un picnic cerca del agua."
    },
    {
     "speaker": "Elena",
     "en": "Really? That sounds great! Who did you go with?",
     "es": "¿En serio? ¡Suena genial! ¿Con quién fuiste?"
    },
    {
     "speaker": "David",
     "en": "I went with two coworkers. Unfortunately, on Sunday it rained all morning, so we didn't go hiking.",
     "es": "Fui con dos compañeros de trabajo. Por desgracia, el domingo llovió toda la mañana, así que no fuimos de caminata."
    },
    {
     "speaker": "Elena",
     "en": "Oh no, what a shame! What did you do instead?",
     "es": "¡Oh no, qué lástima! ¿Qué hicieron en cambio?"
    },
    {
     "speaker": "David",
     "en": "We drove back early, made coffee at home, and watched a documentary. It was still very relaxing!",
     "es": "Manejamos de regreso temprano, hicimos café en casa y vimos un documental. ¡Aun así fue muy relajante!"
    }
   ],
   "guided_observation_es": "Observa cómo Elena combina reacciones naturales ('Really? That sounds great!', 'Oh no, what a shame!') con preguntas precisas ('Who did you go with?', 'What did you do instead?')."
  },
  {
   "section_id": "A2-U01-L05-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de cierre de A2-U01",
   "exercises": [
    {
     "exercise_id": "A2-U01-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la reacción más adecuada a la situación.",
     "prompt": "Tu amigo te dice: \"We wanted to see the concert, but there weren't any tickets left.\" ¿Cómo reaccionas?",
     "options": [
      {
       "id": "a",
       "text": "That sounds great!"
      },
      {
       "id": "b",
       "text": "Oh no, what a shame!"
      },
      {
       "id": "c",
       "text": "Nice to meet you, too!"
      },
      {
       "id": "d",
       "text": "Yes, I did!"
      }
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "pragmatics"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma correcta del verbo entre paréntesis en pasado simple negativo.",
     "prompt": "Completa la oración negativa usando 'didn't' + forma base:",
     "stimulus": "It rained all afternoon, so we ___ (not / go) to the park.",
     "input_hint_es": "Escribe 2 o 3 palabras (ej. 'didn't visit' o 'did not visit').",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para hacer una pregunta de seguimiento muy frecuente.",
     "prompt": "Forma la pregunta '¿Con quién fuiste?':",
     "tokens": [
      "you",
      "go",
      "Who",
      "with?",
      "did"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error gramatical de la oración reescribiéndola correctamente.",
     "prompt": "Corrige el error con 'did' y 'were':",
     "stimulus": "Did you were at home last night?",
     "input_hint_es": "Recuerda que 'was/were' nunca usan 'did'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-01"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada pregunta de seguimiento con la respuesta lógica.",
     "prompt": "Conecta pregunta ↔ respuesta:",
     "left_items": [
      {
       "id": "L1",
       "text": "How was the weather?"
      },
      {
       "id": "L2",
       "text": "Where did you go?"
      },
      {
       "id": "L3",
       "text": "Did you take many photos?"
      },
      {
       "id": "L4",
       "text": "Who did you meet?"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "I met my old colleague, Luis."
      },
      {
       "id": "R2",
       "text": "Yes, I did — over fifty!"
      },
      {
       "id": "R3",
       "text": "It was sunny and warm."
      },
      {
       "id": "R4",
       "text": "We went to a small town near the beach."
      }
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-01",
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U01-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe la respuesta corta AFIRMATIVA correcta en pasado simple.",
     "prompt": "Responde que SÍ a la pregunta sobre Ana y Marco:",
     "stimulus": "Did Ana and Marco enjoy the concert? — ___ (Yes)",
     "input_hint_es": "Formato: 'Yes, [pronombre] [auxiliar].'",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U01-L05-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: narra un fin de semana o evento reciente",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 75–95 palabras): Escribe un correo o nota personal contando un fin de semana, paseo o evento reciente (real o inventado). Incluye dónde estuviste, qué hiciste, algo que NO hiciste y cómo te sentiste.\nParte B (Producción oral autoguiada, 45–60 segundos): Narra tu historia en voz alta usando solo 4 palabras clave como guía (Cuándo / Dónde / Qué hice / Cómo estuvo).",
   "required_elements_es": [
    "Al menos 2 marcadores de tiempo pasado (last weekend, yesterday, …ago).",
    "Al menos 1 oración con was/were o there was/were.",
    "Al menos 5 verbos en pasado simple combinando regulares (-ed) e irregulares.",
    "Al menos 1 oración negativa con didn't + forma base.",
    "Al menos 1 adjetivo de valoración (-ing o -ed)."
   ],
   "model_response_en": "Last weekend I took a short trip to a mountain town two hours from my city. I went with my friend Diego. We arrived on Saturday morning, and our small hotel was very quiet. There was a lovely craft market in the main square, so we bought fresh bread and took lots of photos. On Sunday we didn't go hiking because it rained, so we stayed in a café and talked for hours. The drive back was tiring, but we had a really relaxing weekend!",
   "model_response_es": "El fin de semana pasado hice un viaje corto a un pueblo de montaña a dos horas de mi ciudad. Fui con mi amigo Diego. Llegamos el sábado por la mañana y nuestro pequeño hotel era muy tranquilo. Había un lindo mercado artesanal en la plaza principal, así que compramos pan fresco y tomamos muchas fotos. El domingo no fuimos de caminata porque llovió, así que nos quedamos en un café y conversamos durante horas. El viaje de vuelta fue agotador, ¡pero pasamos un fin de semana muy relajante!",
   "rubric_self_assessment": [
    "¿Usé correctamente was/were y there was/were sin añadir 'did'?",
    "¿Escribí bien los verbos regulares (-ed) e irregulares (went, bought, took, had…)?",
    "¿Devolví el verbo a forma base en mis oraciones negativas con 'didn't'?",
    "¿Colóqué bien los marcadores de pasado ('last…', '…ago') y conecté ideas con and/but/because/so?",
    "¿Leí mi relato en voz alta cuidando la pronunciación de -ed sin sílabas extra innecesarias?"
   ]
  },
  {
   "section_id": "A2-U01-L05-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de A2-U01 y siguiente paso",
   "summary_points_es": [
    "Ya dominas la estructura completa del pasado simple: was/were, verbos regulares/irregulares, negativas con didn't, preguntas con Did y marcadores temporales.",
    "Completa ahora la Evaluación de Unidad A2-U01 antes de avanzar a A2-U02 (Viajes y vacaciones).",
    "Repasa en el Centro de Repaso los verbos irregulares y los contrastes was/were vs did que aún te hagan dudar."
   ],
   "reflection_prompt_es": "¿Qué parte de narrar en pasado te resulta más fluida ahora y qué punto quieres reforzar en el Smart Review?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U01-L05-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-01",
     "linked_exercise_id": "A2-U01-L05-EX04",
     "rationale_es": "Corregir el error típico '*Did you were…?' → 'Were you…?'."
    },
    {
     "review_item_id": "REV-A2-U01-L05-02",
     "target_type": "functional_phrase",
     "target_ref": "VOC-A2-01-16",
     "linked_exercise_id": "A2-U01-L05-EX01",
     "rationale_es": "Reacciones empáticas naturales ('What a shame!' vs 'That sounds great!')."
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
  and l.unit_id = 'A2-U01'
  and l.current_published_version_id is null;

-- 4. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('A2-U01-L01-EX01', 'A2-U01-L01', 1),
  ('A2-U01-L01-EX02', 'A2-U01-L01', 2),
  ('A2-U01-L01-EX03', 'A2-U01-L01', 3),
  ('A2-U01-L01-EX04', 'A2-U01-L01', 4),
  ('A2-U01-L01-EX05', 'A2-U01-L01', 5),
  ('A2-U01-L01-EX06', 'A2-U01-L01', 6),
  ('A2-U01-L02-EX01', 'A2-U01-L02', 1),
  ('A2-U01-L02-EX02', 'A2-U01-L02', 2),
  ('A2-U01-L02-EX03', 'A2-U01-L02', 3),
  ('A2-U01-L02-EX04', 'A2-U01-L02', 4),
  ('A2-U01-L02-EX05', 'A2-U01-L02', 5),
  ('A2-U01-L02-EX06', 'A2-U01-L02', 6),
  ('A2-U01-L03-EX01', 'A2-U01-L03', 1),
  ('A2-U01-L03-EX02', 'A2-U01-L03', 2),
  ('A2-U01-L03-EX03', 'A2-U01-L03', 3),
  ('A2-U01-L03-EX04', 'A2-U01-L03', 4),
  ('A2-U01-L03-EX05', 'A2-U01-L03', 5),
  ('A2-U01-L03-EX06', 'A2-U01-L03', 6),
  ('A2-U01-L04-EX01', 'A2-U01-L04', 1),
  ('A2-U01-L04-EX02', 'A2-U01-L04', 2),
  ('A2-U01-L04-EX03', 'A2-U01-L04', 3),
  ('A2-U01-L04-EX04', 'A2-U01-L04', 4),
  ('A2-U01-L04-EX05', 'A2-U01-L04', 5),
  ('A2-U01-L04-EX06', 'A2-U01-L04', 6),
  ('A2-U01-L05-EX01', 'A2-U01-L05', 1),
  ('A2-U01-L05-EX02', 'A2-U01-L05', 2),
  ('A2-U01-L05-EX03', 'A2-U01-L05', 3),
  ('A2-U01-L05-EX04', 'A2-U01-L05', 4),
  ('A2-U01-L05-EX05', 'A2-U01-L05', 5),
  ('A2-U01-L05-EX06', 'A2-U01-L05', 6)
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
    '20000000-0000-4000-8000-000000020101'::uuid,
    'A2-U01-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta del verbo be en pasado.",
 "prompt": "We ___ at a photo exhibition on Sunday afternoon.",
 "options": [
  {
   "id": "a",
   "text": "was"
  },
  {
   "id": "b",
   "text": "were"
  },
  {
   "id": "c",
   "text": "did be"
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
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020102'::uuid,
    'A2-U01-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige el adjetivo correcto (-ing vs -ed) según el significado.",
 "prompt": "The six-hour bus ride was really ___, so everyone was ___ at the hotel.",
 "options": [
  {
   "id": "a",
   "text": "tired / tiring"
  },
  {
   "id": "b",
   "text": "tiring / tired"
  },
  {
   "id": "c",
   "text": "tiring / tiring"
  },
  {
   "id": "d",
   "text": "tired / tired"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020103'::uuid,
    'A2-U01-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'there was' o 'there were' en afirmativo.",
 "prompt": "Completa la oración sobre un mercado lleno de gente:",
 "stimulus": "___ hundreds of people at the food market yesterday.",
 "input_hint_es": "Escribe 2 palabras ('There was' o 'There were').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020104'::uuid,
    'A2-U01-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma NEGATIVA en pasado de be.",
 "prompt": "Indica que el museo NO estaba lleno de gente:",
 "stimulus": "The museum ___ crowded; it was very quiet.",
 "input_hint_es": "Usa la forma negativa de 'was' (contraída o completa).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020105'::uuid,
    'A2-U01-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U01-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar cómo estuvo el concierto.",
 "prompt": "Forma la pregunta en pasado con be:",
 "tokens": [
  "concert",
  "How",
  "the",
  "was",
  "on",
  "Saturday?"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020106'::uuid,
    'A2-U01-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U01-L01-EX06",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Convierte la oración afirmativa en una pregunta de Sí/No en pasado.",
 "prompt": "Transforma en pregunta (sin usar 'did'):",
 "stimulus": "You were at the wedding.",
 "input_hint_es": "Invierte el verbo y el sujeto, y termina con '?'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020201'::uuid,
    'A2-U01-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración con el marcador temporal correctamente construido.",
 "prompt": "¿Cuál de las siguientes oraciones usa correctamente la expresión de tiempo pasado?",
 "options": [
  {
   "id": "a",
   "text": "I met my coworker ago three days."
  },
  {
   "id": "b",
   "text": "I met my coworker three days ago."
  },
  {
   "id": "c",
   "text": "I met my coworker in the last Tuesday."
  },
  {
   "id": "d",
   "text": "I meet my coworker three days ago."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020202'::uuid,
    'A2-U01-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el pasado simple del verbo entre paréntesis.",
 "prompt": "Escribe el pasado simple irregular de 'go':",
 "stimulus": "Last Friday we ___ (go) out for dinner near the station.",
 "input_hint_es": "Escribe 1 palabra en pasado simple.",
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020203'::uuid,
    'A2-U01-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa aplicando la regla ortográfica correcta de verbos regulares.",
 "prompt": "Escribe el pasado simple de 'study':",
 "stimulus": "Yesterday evening Elena ___ (study) English for forty minutes.",
 "input_hint_es": "Fíjate en la terminación consonante + y.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020204'::uuid,
    'A2-U01-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U01-L02-EX04",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada verbo en forma base con su pasado simple irregular.",
 "prompt": "Conecta verbo base ↔ pasado simple:",
 "left_items": [
  {
   "id": "L1",
   "text": "buy"
  },
  {
   "id": "L2",
   "text": "take"
  },
  {
   "id": "L3",
   "text": "see"
  },
  {
   "id": "L4",
   "text": "spend"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "saw"
  },
  {
   "id": "R2",
   "text": "spent"
  },
  {
   "id": "R3",
   "text": "bought"
  },
  {
   "id": "R4",
   "text": "took"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000020205'::uuid,
    'A2-U01-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U01-L02-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para narrar una acción pasada con marcador de tiempo.",
 "prompt": "Forma la oración sobre lo que compró Marco ayer:",
 "tokens": [
  "yesterday.",
  "tickets",
  "Marco",
  "two",
  "bought"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020206'::uuid,
    'A2-U01-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L02-EX06",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Aplica la regla de pronunciación de -ed (PRO-A2-01).",
 "prompt": "¿En cuál de estos verbos regulares la terminación -ed SÍ añade una sílaba extra (/ɪd/) al pronunciarse?",
 "options": [
  {
   "id": "a",
   "text": "worked"
  },
  {
   "id": "b",
   "text": "played"
  },
  {
   "id": "c",
   "text": "visited"
  },
  {
   "id": "d",
   "text": "watched"
  }
 ],
 "skill_tags": [
  "pronunciation_guided"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020301'::uuid,
    'A2-U01-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración negativa gramaticalmente correcta.",
 "prompt": "Quieres decir que Ana no vio la exposición ayer. ¿Cuál es la forma correcta?",
 "options": [
  {
   "id": "a",
   "text": "Ana didn't saw the exhibition yesterday."
  },
  {
   "id": "b",
   "text": "Ana didn't see the exhibition yesterday."
  },
  {
   "id": "c",
   "text": "Ana wasn't see the exhibition yesterday."
  },
  {
   "id": "d",
   "text": "Ana no saw the exhibition yesterday."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020302'::uuid,
    'A2-U01-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U01-L03-EX02",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar adónde fue alguien el fin de semana pasado.",
 "prompt": "Construye la pregunta abierta en pasado simple:",
 "tokens": [
  "go",
  "Where",
  "last",
  "did",
  "weekend?",
  "you"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020303'::uuid,
    'A2-U01-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la pregunta con 'Did' o 'Were' según corresponda.",
 "prompt": "Elige el auxiliar o verbo correcto para completar la pregunta:",
 "stimulus": "___ you tired after the concert?",
 "input_hint_es": "Escribe 1 palabra: 'Did' o 'Were'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01",
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020304'::uuid,
    'A2-U01-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U01-L03-EX04",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe la respuesta corta NEGATIVA correcta en pasado simple.",
 "prompt": "Responde que NO usando respuesta corta con pronombre:",
 "stimulus": "Did Carlos buy the tickets? — ___ (No)",
 "input_hint_es": "Formato: 'No, [pronombre] [auxiliar negativo].'",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020305'::uuid,
    'A2-U01-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U01-L03-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Transforma la oración afirmativa en NEGATIVA (recuerda devolver el verbo a su forma base).",
 "prompt": "Reescribe en forma negativa:",
 "stimulus": "We went out for dinner last night.",
 "input_hint_es": "Usa 'didn't' + forma base del verbo.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020306'::uuid,
    'A2-U01-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L03-EX06",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la pregunta correctamente formulada.",
 "prompt": "Quieres saber qué comió tu amiga en el festival. ¿Qué preguntas?",
 "options": [
  {
   "id": "a",
   "text": "What did you ate at the festival?"
  },
  {
   "id": "b",
   "text": "What you ate at the festival?"
  },
  {
   "id": "c",
   "text": "What did you eat at the festival?"
  },
  {
   "id": "d",
   "text": "What were you eat at the festival?"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020401'::uuid,
    'A2-U01-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A2-U01-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según el correo de Nadia.",
 "prompt": "¿Por qué Nadia y su pareja NO visitaron el jardín botánico el sábado?",
 "options": [
  {
   "id": "a",
   "text": "Because it rained all Saturday afternoon."
  },
  {
   "id": "b",
   "text": "Because they were too tired."
  },
  {
   "id": "c",
   "text": "Because there weren't any tickets left."
  },
  {
   "id": "d",
   "text": "Because the tickets were too expensive."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-01",
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020402'::uuid,
    'A2-U01-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A2-U01-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según el correo de Nadia.",
 "prompt": "¿Qué hicieron Nadia y su pareja el domingo antes de tomar el autobús a casa?",
 "options": [
  {
   "id": "a",
   "text": "They went back to the traditional market."
  },
  {
   "id": "b",
   "text": "They spent two hours in a cozy café."
  },
  {
   "id": "c",
   "text": "They visited an art exhibition."
  },
  {
   "id": "d",
   "text": "They walked around the city all morning."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020403'::uuid,
    'A2-U01-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A2-U01-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el correo de Nadia.",
 "prompt": "Nadia's hotel was expensive and on a noisy street.",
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
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020404'::uuid,
    'A2-U01-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A2-U01-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el correo de Nadia.",
 "prompt": "Nadia bought coffee beans for her parents on Saturday.",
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
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020405'::uuid,
    'A2-U01-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U01-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada momento del viaje de Nadia con lo que ocurrió.",
 "prompt": "Relaciona día/momento ↔ acontecimiento según el correo:",
 "left_items": [
  {
   "id": "L1",
   "text": "Friday evening"
  },
  {
   "id": "L2",
   "text": "Saturday morning"
  },
  {
   "id": "L3",
   "text": "Saturday afternoon"
  },
  {
   "id": "L4",
   "text": "Sunday at 5:00 p.m."
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "They saw a small art exhibition."
  },
  {
   "id": "R2",
   "text": "They took the bus home."
  },
  {
   "id": "R3",
   "text": "They arrived in Oaxaca."
  },
  {
   "id": "R4",
   "text": "They visited a traditional market."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-02",
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000020406'::uuid,
    'A2-U01-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L04-EX06",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la oración sobre Mateo usando el pasado simple irregular exacto del guion de conversación.",
 "prompt": "Completa con el pasado simple de 'make' según lo que cuenta Mateo:",
 "stimulus": "On Sunday Mateo stayed home and ___ homemade pizza with his sister.",
 "input_hint_es": "Escribe 1 palabra (pasado simple de 'make').",
 "skill_tags": [
  "reading",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020501'::uuid,
    'A2-U01-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U01-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la reacción más adecuada a la situación.",
 "prompt": "Tu amigo te dice: \"We wanted to see the concert, but there weren't any tickets left.\" ¿Cómo reaccionas?",
 "options": [
  {
   "id": "a",
   "text": "That sounds great!"
  },
  {
   "id": "b",
   "text": "Oh no, what a shame!"
  },
  {
   "id": "c",
   "text": "Nice to meet you, too!"
  },
  {
   "id": "d",
   "text": "Yes, I did!"
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "pragmatics"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020502'::uuid,
    'A2-U01-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U01-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma correcta del verbo entre paréntesis en pasado simple negativo.",
 "prompt": "Completa la oración negativa usando 'didn't' + forma base:",
 "stimulus": "It rained all afternoon, so we ___ (not / go) to the park.",
 "input_hint_es": "Escribe 2 o 3 palabras (ej. 'didn't visit' o 'did not visit').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020503'::uuid,
    'A2-U01-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U01-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para hacer una pregunta de seguimiento muy frecuente.",
 "prompt": "Forma la pregunta '¿Con quién fuiste?':",
 "tokens": [
  "you",
  "go",
  "Who",
  "with?",
  "did"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020504'::uuid,
    'A2-U01-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U01-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error gramatical de la oración reescribiéndola correctamente.",
 "prompt": "Corrige el error con 'did' y 'were':",
 "stimulus": "Did you were at home last night?",
 "input_hint_es": "Recuerda que 'was/were' nunca usan 'did'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000020505'::uuid,
    'A2-U01-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U01-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada pregunta de seguimiento con la respuesta lógica.",
 "prompt": "Conecta pregunta ↔ respuesta:",
 "left_items": [
  {
   "id": "L1",
   "text": "How was the weather?"
  },
  {
   "id": "L2",
   "text": "Where did you go?"
  },
  {
   "id": "L3",
   "text": "Did you take many photos?"
  },
  {
   "id": "L4",
   "text": "Who did you meet?"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "I met my old colleague, Luis."
  },
  {
   "id": "R2",
   "text": "Yes, I did — over fifty!"
  },
  {
   "id": "R3",
   "text": "It was sunny and warm."
  },
  {
   "id": "R4",
   "text": "We went to a small town near the beach."
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01",
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000020506'::uuid,
    'A2-U01-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U01-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe la respuesta corta AFIRMATIVA correcta en pasado simple.",
 "prompt": "Responde que SÍ a la pregunta sobre Ana y Marco:",
 "stimulus": "Did Ana and Marco enjoy the concert? — ___ (Yes)",
 "input_hint_es": "Formato: 'Yes, [pronombre] [auxiliar].'",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "were",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Con el pronombre plural 'We' en pasado simple usamos 'were'.",
 "feedback_incorrect_es": "Recuerda la concordancia de be en pasado: I/he/she/it → was; you/we/they → were.",
 "feedback_by_distractor": {
  "a": "'was' es singular (I/he/she/it); con 'We' siempre usamos 'were'.",
  "c": "El verbo 'be' en pasado tiene formas propias (was/were) y nunca usa 'did'.",
  "d": "'are' es presente simple; el contexto habla de una actividad pasada ('on Sunday afternoon')."
 },
 "explanation_es": "El pasado del verbo 'be' para you/we/they es siempre 'were'.",
 "example_en": "We were at a photo exhibition on Sunday afternoon.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "tiring / tired",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! El trayecto fue agotador ('tiring', causa) y las personas estaban cansadas ('tired', sentimiento).",
 "feedback_incorrect_es": "Usa -ing para la experiencia que causa el efecto ('tiring') y -ed para cómo se sienten las personas ('tired').",
 "feedback_by_distractor": {
  "a": "Están invertidos: un viaje en autobús no puede sentirse 'tired', sino ser 'tiring'.",
  "c": "'everyone' son personas, así que se sienten 'tired' (-ed), no 'tiring'.",
  "d": "El trayecto en autobús es la causa, por lo que lleva -ing ('tiring')."
 },
 "explanation_es": "Regla práctica: -ing describe la cosa o experiencia; -ed describe la emoción o estado de la persona.",
 "example_en": "The long drive was tiring, so everyone was tired.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "There were",
 "accepted_answers": [
  "There were"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'hundreds of people' es plural, por eso usamos 'There were'.",
 "feedback_incorrect_es": "Como 'hundreds of people' es plural, la forma correcta para 'había' en pasado es 'There were'.",
 "common_error_feedback": {
  "there was": "'There was' es solo para singular o incontables; 'hundreds of people' es plural → 'There were'.",
  "had": "Para expresar existencia ('había/hubo') en inglés nunca usamos 'had'; usamos 'there was / there were'."
 },
 "explanation_es": "'There was' (singular/incontable) vs 'There were' (plural) equivalen a 'había / hubo'.",
 "example_en": "There were hundreds of people at the food market yesterday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L01-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "wasn't",
 "accepted_answers": [
  "wasn't",
  "was not"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'The museum' es singular (it), así que la negación en pasado es 'wasn't' (o 'was not').",
 "feedback_incorrect_es": "Con sujeto singular ('The museum') usamos 'wasn't' o 'was not'.",
 "common_error_feedback": {
  "weren't": "'weren't' es plural; 'The museum' es singular → 'wasn't'.",
  "didn't was": "Nunca combines 'didn't' con 'was': basta con 'wasn't' / 'was not'."
 },
 "explanation_es": "Negativo de 'was': 'was not' → contracción natural 'wasn't'.",
 "example_en": "The museum wasn't crowded; it was very quiet.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "How was the concert on Saturday?",
 "expected_token_order": [
  "How",
  "was",
  "the",
  "concert",
  "on",
  "Saturday?"
 ],
 "accepted_answers": [
  "How was the concert on Saturday?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Orden exacto: palabra interrogativa ('How') + 'was' + sujeto ('the concert') + expresión de tiempo ('on Saturday?').",
 "feedback_incorrect_es": "En preguntas con be en pasado, 'was' va antes del sujeto: 'How was the concert on Saturday?'.",
 "explanation_es": "La fórmula 'How was [evento]?' es una de las preguntas más útiles para iniciar conversaciones sobre el pasado.",
 "example_en": "How was the concert on Saturday? — It was amazing!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "Were you at the wedding?",
 "accepted_answers": [
  "Were you at the wedding?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Invertiste 'Were' antes de 'you' sin añadir 'did'.",
 "feedback_incorrect_es": "Para transformar 'You were at the wedding.' en pregunta, solo pasa 'Were' al principio: 'Were you at the wedding?'.",
 "common_error_feedback": {
  "did you were at the wedding": "Nunca uses 'Did' con 'was/were'; simplemente invierte 'Were' y 'you'."
 },
 "explanation_es": "El verbo 'be' en pasado siempre forma preguntas por inversión directa ('Was/Were + sujeto…?').",
 "example_en": "Were you at the wedding? — Yes, I was.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I met my coworker three days ago.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Verbo en pasado ('met') y marcador 'ago' colocado DESPUÉS del periodo ('three days ago').",
 "feedback_incorrect_es": "Recuerda dos reglas: 'ago' siempre va al final del periodo ('three days ago') y el verbo debe estar en pasado simple ('met').",
 "feedback_by_distractor": {
  "a": "En inglés 'ago' nunca va delante del tiempo ('*ago three days' es calco del español).",
  "c": "Nunca usamos 'in the' antes de 'last': se dice simplemente 'last Tuesday'.",
  "d": "El marcador está bien, pero 'meet' está en presente en lugar de pasado ('met')."
 },
 "explanation_es": "Patrón fijo de 'ago': [cantidad de tiempo] + ago ('two hours ago', 'three days ago', 'a year ago').",
 "example_en": "I met my coworker three days ago.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "went",
 "accepted_answers": [
  "went"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! El pasado simple irregular de 'go' es 'went'.",
 "feedback_incorrect_es": "'go' es un verbo irregular: su pasado simple es 'went' (nunca '*goed').",
 "common_error_feedback": {
  "goed": "'go' es irregular; su forma en pasado simple es 'went'.",
  "gone": "'gone' es el participio pasado (se usa con have/has); en pasado simple usamos 'went'."
 },
 "explanation_es": "El verbo 'go' cambia completamente a 'went' en todas las personas del pasado simple afirmativo.",
 "example_en": "Last Friday we went out for dinner near the station.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "studied",
 "accepted_answers": [
  "studied"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Como 'study' termina en consonante ('d') + 'y', cambia la 'y' por '-ied': 'studied'.",
 "feedback_incorrect_es": "Aplica la regla de consonante + y: 'study' pierde la 'y' y añade '-ied' → 'studied'.",
 "common_error_feedback": {
  "studyed": "Cuando hay consonante antes de la 'y' (d + y), la 'y' se cambia a 'i': 'studied'."
 },
 "explanation_es": "Consonante + y → -ied ('studied', 'tried'); vocal + y → -ed ('stayed', 'played').",
 "example_en": "Yesterday evening Elena studied English for forty minutes.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Dominas estos cuatro pasados irregulares clave: buy→bought, take→took, see→saw, spend→spent.",
 "feedback_incorrect_es": "Repasa las parejas: buy → bought, take → took, see → saw, spend → spent.",
 "explanation_es": "Memorizar verbos irregulares en colocaciones ('bought tickets', 'took photos', 'saw a show', 'spent time') acelera el recuerdo.",
 "example_en": "We bought coffee, took photos, saw an exhibition, and spent two hours downtown.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Marco bought two tickets yesterday.",
 "expected_token_order": [
  "Marco",
  "bought",
  "two",
  "tickets",
  "yesterday."
 ],
 "accepted_answers": [
  "Marco bought two tickets yesterday."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Orden natural inglés: Sujeto ('Marco') + verbo pasado ('bought') + objeto ('two tickets') + tiempo ('yesterday.').",
 "feedback_incorrect_es": "En inglés el marcador temporal va normalmente al final: 'Marco bought two tickets yesterday.'.",
 "explanation_es": "Orden básico de cláusula afirmativa: Sujeto + Verbo + Objeto + Tiempo.",
 "example_en": "Marco bought two tickets yesterday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "visited",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! 'visit' termina en sonido /t/, por eso '-ed' se pronuncia /ɪd/ añadiendo una sílaba ('VI-si-tid').",
 "feedback_incorrect_es": "Recuerda la regla de pronunciación: '-ed' SOLO añade una sílaba (/ɪd/) cuando el verbo base termina en /t/ o /d/ ('visit → visited').",
 "feedback_by_distractor": {
  "a": "'work' termina en /k/ (sordo), así que 'worked' suena /wɜːrkt/ (1 sílaba).",
  "b": "'play' termina en vocal, así que 'played' suena /pleɪd/ (1 sílaba).",
  "d": "'watch' termina en /tʃ/, así que 'watched' suena /wɑːtʃt/ (1 sílaba)."
 },
 "explanation_es": "Evitar añadir una sílaba extra a verbos como 'worked', 'played' o 'watched' mejora de inmediato tu inteligibilidad al hablar.",
 "example_en": "We visited (/ɪd/) the museum and watched (/t/) a movie.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "Ana didn't see the exhibition yesterday.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Perfecto! Tras 'didn't', el verbo principal vuelve a su forma base ('see').",
 "feedback_incorrect_es": "Con verbos de acción en pasado negativo usamos 'didn't' + forma base: 'Ana didn't see…'.",
 "feedback_by_distractor": {
  "a": "'didn't' ya marca el pasado, así que 'saw' duplica la marca ('*didn't saw' es incorrecto).",
  "c": "'wasn't' no niega verbos de acción en pasado simple; usa 'didn't'.",
  "d": "En inglés nunca se niega solo con 'no' antes del verbo."
 },
 "explanation_es": "Fórmula invariable del pasado negativo con verbos de acción: Sujeto + didn't + verbo en forma base.",
 "example_en": "Ana didn't see the exhibition yesterday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Where did you go last weekend?",
 "expected_token_order": [
  "Where",
  "did",
  "you",
  "go",
  "last",
  "weekend?"
 ],
 "accepted_answers": [
  "Where did you go last weekend?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Orden exacto: Wh- ('Where') + auxiliar ('did') + sujeto ('you') + forma base ('go') + tiempo ('last weekend?').",
 "feedback_incorrect_es": "Revisa el orden de preguntas abiertas en pasado: 'Where' + 'did' + 'you' + 'go' + 'last weekend?'.",
 "explanation_es": "Todas las preguntas abiertas con verbos de acción en pasado siguen: Wh- + did + sujeto + verbo base.",
 "example_en": "Where did you go last weekend? — We went to the coast.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Were",
 "accepted_answers": [
  "Were"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! 'tired' es un adjetivo (estado), no un verbo de acción, por eso la pregunta usa 'Were'.",
 "feedback_incorrect_es": "Como 'tired' es un adjetivo y no hay verbo de acción, necesitas el verbo be en pasado: 'Were you tired…?'.",
 "common_error_feedback": {
  "did": "'Did' solo acompaña a verbos de acción ('Did you sleep?'); con adjetivos como 'tired' usamos 'Were'."
 },
 "explanation_es": "Antes de elegir 'Did' o 'Was/Were', mira qué hay después del sujeto: verbo de acción → Did; adjetivo/lugar/profesión → Was/Were.",
 "example_en": "Were you tired after the concert? — Yes, I was!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "No, he didn't.",
 "accepted_answers": [
  "No, he didn't.",
  "No, he did not."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! Sustituiste 'Carlos' por 'he' y usaste el auxiliar negativo 'didn't'.",
 "feedback_incorrect_es": "Como la pregunta empieza con 'Did' y el sujeto es Carlos, la respuesta corta negativa es 'No, he didn't.'.",
 "common_error_feedback": {
  "no, carlos didn't": "En respuestas cortas siempre sustituimos el nombre por el pronombre sujeto: 'No, he didn't.'.",
  "no, he wasn't": "La pregunta usa 'Did' (verbo de acción 'buy'), así que la respuesta repite 'didn't', no 'wasn't'."
 },
 "explanation_es": "Regla de eco: si la pregunta empieza con 'Did', la respuesta corta usa 'did / didn't'.",
 "example_en": "Did Carlos buy the tickets? — No, he didn't.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "We didn't go out for dinner last night.",
 "accepted_answers": [
  "We didn't go out for dinner last night.",
  "We did not go out for dinner last night."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! Transformaste 'went' correctamente a 'didn't go' devolviendo el verbo a su forma base.",
 "feedback_incorrect_es": "Al negar 'went', agrega 'didn't' y devuelve 'went' a su forma base 'go': 'We didn't go out for dinner last night.'.",
 "common_error_feedback": {
  "we didn't went out for dinner last night": "Después de 'didn't' el verbo vuelve a su forma base: 'go', no 'went'."
 },
 "explanation_es": "La marca de pasado viaja del verbo principal ('went') al auxiliar negativo ('didn't go').",
 "example_en": "We didn't go out for dinner last night; we cooked at home.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "What did you eat at the festival?",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! 'What' + 'did' + 'you' + verbo en forma base ('eat').",
 "feedback_incorrect_es": "En preguntas con 'did', el verbo principal siempre va en forma base: 'What did you eat…?'.",
 "feedback_by_distractor": {
  "a": "Tras 'did' no se usa pasado ('ate'); el verbo vuelve a forma base ('eat').",
  "b": "Falta el auxiliar obligatorio 'did' para formar la pregunta.",
  "d": "No se usa 'were' antes de un verbo en forma base ('*were you eat')."
 },
 "explanation_es": "Usa 'did + forma base' en la pregunta ('What did you eat?') y el pasado en la respuesta ('I ate tacos').",
 "example_en": "What did you eat at the festival? — I ate fresh seafood.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "Because there weren't any tickets left.",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Correo de Nadia (párrafo 2): \"We didn't visit the botanical garden because there weren't any tickets left.\"",
 "feedback_correct_es": "¡Correcto! El correo indica exactamente: \"because there weren't any tickets left.\"",
 "feedback_incorrect_es": "Revisa el final del segundo párrafo del correo de Nadia: ahí explica con 'because' por qué no fueron al jardín botánico.",
 "feedback_by_distractor": {
  "a": "Llovió el domingo, no el sábado por la tarde.",
  "b": "El viaje fue un poco agotador al final, pero ese no fue el motivo por el que no entraron al jardín.",
  "d": "El texto dice que el hotel no era caro, pero no menciona el precio de las entradas del jardín."
 },
 "explanation_es": "Buscar la palabra 'because' en un texto te lleva directo a la causa de un hecho.",
 "example_en": "They didn't visit the botanical garden because there weren't any tickets left.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "They spent two hours in a cozy café.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Correo de Nadia (párrafo 3): \"On Sunday it rained, so we didn't walk much. We spent two hours in a cozy café and took the bus home at 5:00 p.m.\"",
 "feedback_correct_es": "¡Exacto! Como llovió el domingo, pasaron dos horas en un café acogedor antes del autobús de las 5:00 p. m.",
 "feedback_incorrect_es": "Revisa el tercer párrafo ('On Sunday…'): ahí cuenta qué hicieron exactamente antes de tomar el autobús.",
 "feedback_by_distractor": {
  "a": "Visitaron el mercado el sábado por la mañana, no el domingo.",
  "c": "Vieron la exposición de arte el sábado por la tarde.",
  "d": "El texto dice lo contrario: \"we didn't walk much\" porque llovió."
 },
 "explanation_es": "Anclar tu lectura en el marcador de día ('On Sunday') evita mezclar eventos de distintos días.",
 "example_en": "They spent two hours in a cozy café before taking the bus.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Correo de Nadia (párrafo 1): \"Our small hotel wasn't expensive, and the street was really quiet.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: el correo dice justamente lo opuesto (\"wasn't expensive\" y \"really quiet\").",
 "feedback_incorrect_es": "Revisa la última oración del primer párrafo: el hotel NO era caro ('wasn't expensive') y la calle era muy tranquila ('quiet').",
 "explanation_es": "Detectar negaciones ('wasn't') y antónimos ('quiet' vs 'noisy') es clave en preguntas de Verdadero/Falso.",
 "example_en": "Their hotel wasn't expensive, and the street was quiet.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Correo de Nadia (párrafo 2): \"In the afternoon, we saw a small art exhibition and bought some coffee beans for my parents.\"",
 "feedback_correct_es": "¡Correcto! Es Verdadero: el sábado por la tarde compraron granos de café para los padres de Nadia.",
 "feedback_incorrect_es": "Vuelve al segundo párrafo (sábado): Nadia menciona \"bought some coffee beans for my parents\", así que es Verdadero.",
 "explanation_es": "Recuerda que 'parents' significa 'padres' (madre y padre) y 'bought' es el pasado de 'buy'.",
 "example_en": "She bought coffee beans for her parents on Saturday afternoon.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "evidence_span": "Párrafos 1–3 del correo de Nadia en orden cronológico de viernes a domingo.",
 "feedback_correct_es": "¡Perfecto! Reconstruiste toda la línea temporal del viaje de Nadia sin errores.",
 "feedback_incorrect_es": "Orden cronológico del texto: Friday evening → arrived in Oaxaca; Saturday morning → visited a traditional market; Saturday afternoon → saw a small art exhibition; Sunday at 5:00 p.m. → took the bus home.",
 "explanation_es": "Asociar cada bloque temporal con el verbo principal permite seguir relatos largos de forma ágil.",
 "example_en": "They arrived on Friday evening and took the bus home on Sunday at 5:00 p.m.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "made",
 "accepted_answers": [
  "made"
 ],
 "evidence_span": "Guion de conversación del lunes: \"Mateo: Then on Sunday I stayed home and made homemade pizza with my sister.\"",
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! El pasado simple irregular de 'make' es 'made' ('made homemade pizza').",
 "feedback_incorrect_es": "Revisa el turno de Mateo en el guion: el pasado simple irregular de 'make' es 'made' (nunca '*maked').",
 "common_error_feedback": {
  "maked": "'make' es irregular; su pasado simple es 'made'.",
  "did": "En inglés para preparar comida usamos 'make' ('made pizza'), no 'do'."
 },
 "explanation_es": "Colocación útil: 'make pizza / make dinner / make coffee' → pasado: 'made'.",
 "example_en": "On Sunday Mateo made homemade pizza with his sister.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "Oh no, what a shame!",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! 'Oh no, what a shame!' expresa empatía ante una mala noticia o contratiempo.",
 "feedback_incorrect_es": "Como tu amigo no pudo entrar al concierto (mala noticia), la reacción empática adecuada es 'Oh no, what a shame!'.",
 "feedback_by_distractor": {
  "a": "'That sounds great!' es una reacción positiva para buenas noticias.",
  "c": "'Nice to meet you, too!' se usa únicamente al conocer a alguien por primera vez.",
  "d": "'Yes, I did!' es una respuesta corta a una pregunta de Sí/No, no una reacción a una anécdota."
 },
 "explanation_es": "Usa 'That sounds great/fun!' para noticias positivas y 'Oh no, what a shame! / That's too bad!' para contratiempos.",
 "example_en": "There weren't any tickets left. — Oh no, what a shame!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "didn't go",
 "accepted_answers": [
  "didn't go",
  "did not go"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Pasado negativo con 'didn't' + forma base 'go'.",
 "feedback_incorrect_es": "Para negar 'go' en pasado simple escribe 'didn't go' (o 'did not go'), manteniendo 'go' en forma base.",
 "common_error_feedback": {
  "didn't went": "Después de 'didn't' el verbo vuelve a su forma base: 'didn't go', nunca '*didn't went'.",
  "not went": "Para negar en pasado simple siempre necesitas el auxiliar 'didn't': 'didn't go'."
 },
 "explanation_es": "Recuerda: 'didn't' ya expresa el pasado, por lo que el verbo principal permanece sin cambios ('go').",
 "example_en": "It rained all afternoon, so we didn't go to the park.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Who did you go with?",
 "expected_token_order": [
  "Who",
  "did",
  "you",
  "go",
  "with?"
 ],
 "accepted_answers": [
  "Who did you go with?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! 'Who did you go with?' es el orden natural y cotidiano en inglés.",
 "feedback_incorrect_es": "El orden natural en inglés coloca 'with?' al final de la pregunta: 'Who did you go with?'.",
 "explanation_es": "Igual que 'Where are you from?', las preguntas con preposición ('with', 'from', 'to') colocan la preposición al final en uso cotidiano.",
 "example_en": "Who did you go with? — I went with two coworkers.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "Were you at home last night?",
 "accepted_answers": [
  "Were you at home last night?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Perfecto! Eliminaste el 'Did' innecesario e invertiste 'Were' antes de 'you'.",
 "feedback_incorrect_es": "El verbo 'be' en pasado ('was/were') NUNCA usa 'Did'. La pregunta correcta es: 'Were you at home last night?'.",
 "explanation_es": "Siempre que preguntes por una ubicación ('at home') o un adjetivo ('tired') en pasado, empieza directamente con 'Was' o 'Were'.",
 "example_en": "Were you at home last night? — Yes, I was.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R2",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Muy bien! Relacionaste cada pregunta (How was / Where / Did you / Who) con su respuesta coherente.",
 "feedback_incorrect_es": "Revisa cada par: How was the weather? → It was sunny and warm; Where did you go? → We went to a small town…; Did you take many photos? → Yes, I did…; Who did you meet? → I met my old colleague, Luis.",
 "explanation_es": "Identificar rápidamente si la pregunta busca valoración (How was), lugar (Where), confirmación (Did you) o persona (Who) agiliza la interacción.",
 "example_en": "How was the weather? — It was sunny and warm.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U01-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "Yes, they did.",
 "accepted_answers": [
  "Yes, they did."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! Usaste el pronombre plural 'they' para 'Ana and Marco' y el auxiliar 'did'.",
 "feedback_incorrect_es": "Para 'Ana and Marco' usamos 'they' y repetimos el auxiliar 'did': 'Yes, they did.'.",
 "common_error_feedback": {
  "yes, they enjoyed": "En respuestas cortas repetimos el auxiliar 'did', no el verbo principal: 'Yes, they did.'.",
  "yes, ana and marco did": "En respuestas cortas siempre sustituimos los nombres por el pronombre sujeto ('they')."
 },
 "explanation_es": "Respuesta corta afirmativa en pasado simple con verbo de acción: 'Yes, + pronombre + did.'",
 "example_en": "Did Ana and Marco enjoy the concert? — Yes, they did.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 5. Prerrequisitos intra-unidad (4 enlaces; A2-U01-L01 abierta de entrada en piloto)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('A2-U01-L02', 'A2-U01-L01'),
  ('A2-U01-L03', 'A2-U01-L02'),
  ('A2-U01-L04', 'A2-U01-L03'),
  ('A2-U01-L05', 'A2-U01-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 6. Banco de Smart Review de A2-U01 (9 ítems publicados)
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
    'REV-A2-U01-L01-01',
    'A2-U01',
    'A2-U01-L01',
    'grammar_concept',
    'GRM-A2-01',
    'A2-U01-L01-EX03',
    'Concordancia en pasado con there was / there were',
    'Concordancia plural de ''there were'' frente a ''there was''.',
    'published'
  ),
  (
    'REV-A2-U01-L01-02',
    'A2-U01',
    'A2-U01-L01',
    'vocabulary_item',
    'VOC-A2-01-04',
    'A2-U01-L01-EX02',
    'Adjetivos terminados en -ing y -ed',
    'Distinción frecuente entre adjetivos -ing y -ed.',
    'published'
  ),
  (
    'REV-A2-U01-L02-01',
    'A2-U01',
    'A2-U01-L02',
    'grammar_concept',
    'GRM-A2-03',
    'A2-U01-L02-EX01',
    'Expresiones de tiempo pasado y posición de ago',
    'Posición obligatoria de ''ago'' después del periodo (''three days ago'').',
    'published'
  ),
  (
    'REV-A2-U01-L02-02',
    'A2-U01',
    'A2-U01-L02',
    'vocabulary_item',
    'VOC-A2-01-14',
    'A2-U01-L02-EX04',
    'Pasado simple de verbos irregulares frecuentes',
    'Recuerdo activo de pasados irregulares de alta frecuencia (buy→bought, take→took).',
    'published'
  ),
  (
    'REV-A2-U01-L03-01',
    'A2-U01',
    'A2-U01-L03',
    'grammar_concept',
    'GRM-A2-02',
    'A2-U01-L03-EX01',
    'Forma del verbo principal en negativas en pasado',
    'Evitar doble marca de pasado tras didn''t (*didn''t saw → didn''t see).',
    'published'
  ),
  (
    'REV-A2-U01-L03-02',
    'A2-U01',
    'A2-U01-L03',
    'grammar_concept',
    'GRM-A2-01',
    'A2-U01-L03-EX03',
    'Preguntas en pasado: verbo be frente a auxiliar did',
    'Distinguir ''Were you + adjetivo?'' frente a ''Did you + verbo?''.',
    'published'
  ),
  (
    'REV-A2-U01-L04-01',
    'A2-U01',
    'A2-U01-L04',
    'vocabulary_item',
    'VOC-A2-01-12',
    'A2-U01-L04-EX06',
    'Pasado simple de verbos irregulares en contexto',
    'Reforzar ''make → made'' en colocaciones cotidianas (''made pizza'').',
    'published'
  ),
  (
    'REV-A2-U01-L05-01',
    'A2-U01',
    'A2-U01-L05',
    'grammar_concept',
    'GRM-A2-01',
    'A2-U01-L05-EX04',
    'Corrección de preguntas en pasado con el verbo be',
    'Corregir el error típico ''*Did you were…?'' → ''Were you…?''.',
    'published'
  ),
  (
    'REV-A2-U01-L05-02',
    'A2-U01',
    'A2-U01-L05',
    'functional_phrase',
    'VOC-A2-01-16',
    'A2-U01-L05-EX01',
    'Reacciones empáticas naturales ante anécdotas',
    'Reacciones empáticas naturales (''What a shame!'' vs ''That sounds great!'').',
    'published'
  )
on conflict (id) do nothing;

-- 7. Evaluación de unidad A2-U01-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'A2-U01-ASSESS',
  'A2-U01',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000020101'::uuid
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
      '30000000-0000-4000-8000-000000020101'::uuid,
      'A2-U01-ASSESS',
      1,
      'draft',
      'Unit Assessment A2-U01 — Past Experiences',
      'Evaluación de Unidad A2-U01 — Experiencias pasadas',
      80,
      12,
      $json${
 "outcomes_assessed": [
  "A2-U01-OUT-01",
  "A2-U01-OUT-02",
  "A2-U01-OUT-03",
  "A2-U01-OUT-04"
 ],
 "skills_assessed": [
  "grammar_in_context",
  "vocabulary_and_time_markers",
  "sentence_building",
  "reading_comprehension",
  "guided_writing_self_assessed"
 ],
 "objective_item_count": 10,
 "total_objective_points": 10,
 "pass_threshold_percent": 80,
 "pass_threshold_note": "HIPÓTESIS CONFIGURABLE DEL PRODUCTO (8/10 = 80 %): no constituye un estándar oficial CEFR y debe calibrarse con datos del piloto.",
 "estimated_minutes": 12,
 "time_limit_enforced": false,
 "retry_policy": "Ilimitado; se conserva el historial completo de intentos con marca temporal y versión de contenido.",
 "security_policy": "Claves aisladas exclusivamente en 'server_only_answer_keys'; validación y puntaje calculados únicamente en servidor/RPC.",
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora y precisión en pasado simple mediante ítems objetivos. La tarea de redacción/narración oral incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "A Rainy Weekend in Porto",
 "passage_en": "Two weeks ago, Marcos and his sister went to Porto for the weekend. On Saturday morning, they visited a historic bookstore and took a tram near the river. The city was crowded, so they ate lunch at a small café away from downtown. On Sunday it rained heavily, so they didn't take the boat tour. Instead, they spent the afternoon at an art museum. Marcos was tired on Monday, but he had an unforgettable trip.",
 "word_count": 75
}$json$::jsonb,
      $json${
 "task_id": "A2-U01-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "A2-U01-OUT-01",
  "A2-U01-OUT-02",
  "A2-U01-OUT-03",
  "A2-U01-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta un párrafo de 80–100 palabras contando un viaje corto, celebración o fin de semana reciente, e incluye al final 2 preguntas de seguimiento para un amigo.",
 "model_answer_en": "Three weeks ago I went to a family wedding in Guadalajara. The ceremony was beautiful, and there were more than a hundred guests. We ate traditional dishes, danced for hours, and took tons of photos. On Sunday we didn't wake up early because everyone was tired, so we had a quiet breakfast together and drove home in the afternoon. It was a tiring weekend, but I had a wonderful time! How was your last weekend? Did you go anywhere nice?",
 "self_assessment_rubric_es": [
  "Marcadores temporales de pasado bien construidos (…ago / last… / on Sunday).",
  "Uso correcto de was/were y there was/were sin mezclar 'did'.",
  "Verbos regulares (-ed) e irregulares correctos + al menos una negativa con didn't + forma base.",
  "Uso preciso de adjetivos -ing vs -ed y 2 preguntas de seguimiento correctas."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems objetivos de A2-U01-ASSESS (0 claves privadas)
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
        '40000000-0000-4000-8000-000000020101'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q01',
        1,
        'multiple_choice',
        'A2-U01-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "A2-U01-OUT-01",
 "instruction_es": "Elige la pregunta gramaticalmente correcta en pasado.",
 "prompt": "Quieres preguntar si tus amigos estuvieron en el concierto el sábado. ¿Qué opción es correcta?",
 "options": [
  {
   "id": "a",
   "text": "Did your friends were at the concert on Saturday?"
  },
  {
   "id": "b",
   "text": "Was your friends at the concert on Saturday?"
  },
  {
   "id": "c",
   "text": "Were your friends at the concert on Saturday?"
  },
  {
   "id": "d",
   "text": "Did your friends be at the concert on Saturday?"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020102'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q02',
        2,
        'multiple_choice',
        'A2-U01-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "A2-U01-OUT-02",
 "instruction_es": "Selecciona la oración completamente correcta.",
 "prompt": "¿Cuál de las siguientes oraciones en pasado simple NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "She didn't bought the concert tickets."
  },
  {
   "id": "b",
   "text": "She didn't buy the concert tickets."
  },
  {
   "id": "c",
   "text": "She wasn't buy the concert tickets."
  },
  {
   "id": "d",
   "text": "She no bought the concert tickets."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020103'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q03',
        3,
        'multiple_choice',
        'A2-U01-OUT-03',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "A2-U01-OUT-03",
 "instruction_es": "Elige la combinación correcta de marcador temporal y adjetivo.",
 "prompt": "We visited a new park ___ — the walk was really ___!",
 "options": [
  {
   "id": "a",
   "text": "ago three days / relaxed"
  },
  {
   "id": "b",
   "text": "three days ago / relaxing"
  },
  {
   "id": "c",
   "text": "in the last Sunday / relaxing"
  },
  {
   "id": "d",
   "text": "three days ago / relaxed"
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-03"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020104'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'A2-U01-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U01-OUT-01",
 "instruction_es": "Completa con 'there wasn't' o 'there weren't' según el sustantivo.",
 "prompt": "Completa la oración negativa sobre el concierto:",
 "stimulus": "___ any seats left at the concert, so we stood in the back.",
 "input_hint_es": "Escribe 2 o 3 palabras (forma negativa de 'there was / there were').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020105'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'A2-U01-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U01-OUT-02",
 "instruction_es": "Completa con el pasado simple irregular del verbo entre paréntesis.",
 "prompt": "Escribe el pasado simple de 'take':",
 "stimulus": "Last Saturday we ___ (take) over thirty photos at the festival.",
 "input_hint_es": "Escribe 1 palabra.",
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020106'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'A2-U01-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U01-OUT-02",
 "instruction_es": "Completa la pregunta abierta con la forma correcta del verbo entre paréntesis.",
 "prompt": "Completa la pregunta en pasado simple:",
 "stimulus": "Where did you ___ (meet) your friend yesterday?",
 "input_hint_es": "Fíjate en que 'did' ya está en la pregunta.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020107'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q07',
        7,
        'word_ordering',
        'A2-U01-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "A2-U01-OUT-02",
 "instruction_es": "Ordena las palabras para formar una pregunta de Sí/No en pasado simple.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "Did",
  "enjoy",
  "the",
  "you",
  "exhibition?"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020108'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q08',
        8,
        'word_ordering',
        'A2-U01-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "A2-U01-OUT-01",
 "instruction_es": "Ordena las palabras para formar una oración negativa con be en pasado.",
 "prompt": "Construye la oración sobre el museo:",
 "tokens": [
  "wasn't",
  "museum",
  "crowded.",
  "The",
  "very"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-01"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020109'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q09',
        9,
        'reading_comprehension',
        'A2-U01-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "A2-U01-OUT-04",
 "instruction_es": "Responde según el texto 'A Rainy Weekend in Porto'.",
 "prompt": "¿Por qué Marcos y su hermana NO hicieron el paseo en barco el domingo?",
 "options": [
  {
   "id": "a",
   "text": "Because the boat tour was too crowded."
  },
  {
   "id": "b",
   "text": "Because it rained heavily on Sunday."
  },
  {
   "id": "c",
   "text": "Because Marcos was too tired."
  },
  {
   "id": "d",
   "text": "Because the art museum closed early."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020110'::uuid,
        '30000000-0000-4000-8000-000000020101'::uuid,
        'A2-U01-ASSESS-Q10',
        10,
        'true_false',
        'A2-U01-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U01-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "A2-U01-OUT-04",
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el texto 'A Rainy Weekend in Porto'.",
 "prompt": "Marcos and his sister ate lunch downtown on Saturday.",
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
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      );

    -- Insertar las 10 claves aisladas de A2-U01-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000020101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "Were your friends at the concert on Saturday?",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! 'your friends' es plural y pregunta por ubicación, por eso empieza directamente con 'Were'.",
 "feedback_incorrect_es": "Para preguntar dónde estaban tus amigos ('your friends', plural) usa 'Were' sin 'did'.",
 "feedback_by_distractor": {
  "a": "Nunca combines 'Did' con 'were'.",
  "b": "'your friends' es plural, así que necesita 'Were', no 'Was'.",
  "d": "El verbo 'be' no usa el auxiliar 'Did' para formar preguntas."
 },
 "explanation_es": "Preguntas con be en pasado: Was (singular) / Were (plural) + sujeto + lugar/estado?",
 "example_en": "Were your friends at the concert on Saturday? — Yes, they were.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "She didn't buy the concert tickets.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Tras 'didn't' usamos la forma base 'buy'.",
 "feedback_incorrect_es": "En pasado simple negativo usamos 'didn't' + verbo en forma base ('buy').",
 "feedback_by_distractor": {
  "a": "'didn't' ya indica pasado; usar 'bought' duplica la marca de pasado.",
  "c": "'wasn't' no niega verbos de acción en pasado simple.",
  "d": "No se puede negar en inglés solo con 'no' antes del verbo."
 },
 "explanation_es": "Estructura invariable: Sujeto + didn't + verbo en forma base.",
 "example_en": "She didn't buy the concert tickets because it was sold out.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "three days ago / relaxing",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Excelente! 'three days ago' ('ago' al final) y 'relaxing' (-ing porque describe la caminata).",
 "feedback_incorrect_es": "Verifica ambas partes: 'three days ago' (con 'ago' después del tiempo) y 'relaxing' (la caminata es la causa → -ing).",
 "feedback_by_distractor": {
  "a": "Fallan ambos: 'ago' va después del periodo y 'the walk' lleva -ing ('relaxing').",
  "c": "Nunca usamos 'in the' antes de 'last Sunday' (se dice 'last Sunday').",
  "d": "El marcador está bien, pero 'relaxed' (-ed) describe a una persona, no a una caminata."
 },
 "explanation_es": "Combina bien marcadores de pasado ('three days ago') con adjetivos de valoración ('the walk was relaxing').",
 "example_en": "We visited a new park three days ago — the walk was really relaxing!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "There weren't",
 "accepted_answers": [
  "There weren't",
  "There were not"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'seats' es plural, así que la forma negativa es 'There weren't' (o 'There were not').",
 "feedback_incorrect_es": "Como 'any seats' es plural y la frase es negativa, necesitas 'There weren't' o 'There were not'.",
 "common_error_feedback": {
  "there wasn't": "'There wasn't' es singular; 'seats' es plural → 'There weren't'."
 },
 "explanation_es": "Existencia negativa en pasado: 'There wasn't' (singular/incontable) vs 'There weren't' (plural).",
 "example_en": "There weren't any seats left at the concert.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "took",
 "accepted_answers": [
  "took"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! El pasado simple irregular de 'take' es 'took'.",
 "feedback_incorrect_es": "'take' es un verbo irregular: su pasado simple es 'took' (nunca '*taked').",
 "common_error_feedback": {
  "taked": "'take' es irregular; su pasado simple es 'took'.",
  "taken": "'taken' es participio pasado; para pasado simple afirmativo usa 'took'."
 },
 "explanation_es": "Colocación frecuente: 'take photos' → pasado simple 'took photos'.",
 "example_en": "Last Saturday we took over thirty photos at the festival.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "meet",
 "accepted_answers": [
  "meet"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Como 'did' ya marca el pasado en la pregunta, el verbo permanece en forma base: 'meet'.",
 "feedback_incorrect_es": "Fíjate en que 'did' ya está en la pregunta; por eso el verbo principal debe ir en forma base: 'meet' (no 'met').",
 "common_error_feedback": {
  "met": "'met' es pasado afirmativo; cuando la pregunta lleva 'did', usamos la forma base 'meet'."
 },
 "explanation_es": "Regla de oro del pasado simple: 'did' + forma base ('Where did you meet…?').",
 "example_en": "Where did you meet your friend yesterday? — We met near the library.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Did you enjoy the exhibition?",
 "expected_token_order": [
  "Did",
  "you",
  "enjoy",
  "the",
  "exhibition?"
 ],
 "accepted_answers": [
  "Did you enjoy the exhibition?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Orden exacto de pregunta de Sí/No: 'Did' + sujeto ('you') + verbo base ('enjoy') + objeto ('the exhibition?').",
 "feedback_incorrect_es": "Orden de pregunta en pasado simple: 'Did' + 'you' + 'enjoy' + 'the exhibition?'.",
 "explanation_es": "Las preguntas cerradas con verbos de acción en pasado siempre comienzan con 'Did'.",
 "example_en": "Did you enjoy the exhibition? — Yes, I did!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "The museum wasn't very crowded.",
 "expected_token_order": [
  "The",
  "museum",
  "wasn't",
  "very",
  "crowded."
 ],
 "accepted_answers": [
  "The museum wasn't very crowded."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Sujeto ('The museum') + be negativo ('wasn't') + intensificador ('very') + adjetivo ('crowded.').",
 "feedback_incorrect_es": "El orden correcto es: 'The museum' + 'wasn't' + 'very crowded.'.",
 "explanation_es": "El adverbio 'very' se coloca inmediatamente antes del adjetivo ('very crowded').",
 "example_en": "The museum wasn't very crowded on Sunday afternoon.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Because it rained heavily on Sunday.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "A Rainy Weekend in Porto: \"On Sunday it rained heavily, so they didn't take the boat tour.\"",
 "feedback_correct_es": "¡Correcto! El texto indica claramente que el domingo llovió fuerte ('rained heavily'), así que no tomaron el paseo en barco.",
 "feedback_incorrect_es": "Vuelve a la oración que comienza con 'On Sunday…': ahí verás la causa exacta ('it rained heavily').",
 "feedback_by_distractor": {
  "a": "La ciudad estaba llena de gente el sábado, pero no fue el motivo de cancelar el barco.",
  "c": "Marcos estaba cansado el lunes, no el domingo por la mañana.",
  "d": "Al contrario, pasaron la tarde en el museo de arte en lugar de ir en barco."
 },
 "explanation_es": "El conector 'so' introduce la consecuencia de la causa anterior ('rained heavily' → 'didn't take the boat tour').",
 "example_en": "It rained heavily, so they didn't take the boat tour.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000020110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "A Rainy Weekend in Porto: \"The city was crowded, so they ate lunch at a small café away from downtown.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: comieron 'away from downtown' (lejos del centro), NO en el centro.",
 "feedback_incorrect_es": "Fíjate en la frase del texto: \"ate lunch at a small café AWAY FROM downtown\" (lejos del centro). Por eso es Falso.",
 "explanation_es": "Leer las preposiciones y locuciones de lugar ('away from') evita falsos positivos por coincidencia de palabras ('downtown').",
 "example_en": "They ate lunch away from downtown because the city was crowded.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      );

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000020101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000020101'::uuid
where id = 'A2-U01-ASSESS'
  and current_published_version_id is null;
