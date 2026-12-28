-- T-18: Semilla completa e idempotente de B1-U01 (nivel B1, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y B1-U01-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_B1_U01.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites) y T-17 (unit_assessments).
-- Política de piloto (docs/spec/06 §2): B1-U01-L01 queda desbloqueada de entrada (0 filas en lesson_prerequisites y content_json.prerequisites = []); L02–L05 requieren la lección previa.
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para B1-U01):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre B1-U01 o B1-U01-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons, public.units y public.levels.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Nivel B1
insert into public.levels (id, program_id, sort_order, title_en, title_es, status)
values (
  'B1',
  'english-academy-a1-b1',
  3,
  'B1 — Intermediate',
  'B1 — Intermedio',
  'published'
)
on conflict (id) do nothing;

-- 2. Unidad B1-U01 (4 objetivos, 16 ítems de vocabulario)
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
  'B1-U01',
  'B1',
  1,
  'Life Experiences',
  'Experiencias de vida',
  'Aprende a relatar hitos personales, logros y cambios de etapa conectando pasado y presente mediante el contraste preciso entre Present Perfect y Past Simple, el uso de for/since y How long…?, y la diferencia entre been to y gone to.',
  $json$[
 {
  "id": "B1-U01-OUT-01",
  "statement_en": "Choose accurately between Present Perfect (unfinished time or present relevance) and Past Simple (finished, specific time) within connected discourse.",
  "statement_es": "Elegir con precisión entre presente perfecto (tiempo no terminado o relevancia presente) y pasado simple (tiempo concluido y específico) dentro de un relato conectado."
 },
 {
  "id": "B1-U01-OUT-02",
  "statement_en": "Express duration from a starting point or over a period up to now using for, since, and How long have you...?, avoiding Spanish present-tense transfer.",
  "statement_es": "Expresar duración desde un punto inicial o por un periodo hasta hoy usando for, since y How long have you…?, evitando el calco del presente español."
 },
 {
  "id": "B1-U01-OUT-03",
  "statement_en": "Distinguish been to vs. gone to and use milestone vocabulary accurately (including countable vs. uncountable experience).",
  "statement_es": "Distinguir been to frente a gone to y usar con precisión vocabulario de hitos vitales (incluyendo experience contable frente a incontable)."
 },
 {
  "id": "B1-U01-OUT-04",
  "statement_en": "Comprehend multi-paragraph biographical profiles and interviews (with basic attitude inference) and produce a connected 2–3 paragraph account of a personal milestone.",
  "statement_es": "Comprender perfiles biográficos y entrevistas de varios párrafos (con inferencia básica de actitud) y producir un relato conectado de 2–3 párrafos sobre un hito personal."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-B1-01-01",
  "lemma": "milestone",
  "part_of_speech": "noun",
  "meaning_es": "hito / momento clave en una trayectoria personal o profesional",
  "example_en": "Graduating while working full-time was a major milestone for me.",
  "example_translation_es": "Graduarme mientras trabajaba a tiempo completo fue un gran hito para mí.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "milestones"
  ],
  "register": "neutral",
  "us_form": "milestone",
  "uk_form": null,
  "pronunciation_hint": "/ˈmaɪlstoʊn/ — acento en la primera sílaba (MILE-stone).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-02",
  "lemma": "turning point",
  "part_of_speech": "noun_phrase",
  "meaning_es": "punto de inflexión / momento decisivo que cambia el rumbo",
  "example_en": "Moving to another city was a real turning point in my life.",
  "example_translation_es": "Mudarme a otra ciudad fue un verdadero punto de inflexión en mi vida.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "milestones"
  ],
  "register": "neutral",
  "us_form": "turning point",
  "uk_form": null,
  "pronunciation_hint": "/ˈtɜːrnɪŋ pɔɪnt/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-03",
  "lemma": "switch careers",
  "part_of_speech": "collocation",
  "meaning_es": "cambiar de carrera profesional / cambiar de sector laboral",
  "example_en": "I've switched careers once, and I'm much happier now.",
  "example_translation_es": "He cambiado de carrera profesional una vez y ahora soy mucho más feliz.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "career_change"
  ],
  "register": "neutral",
  "us_form": "switch careers",
  "uk_form": "change careers (común en ambos; 'switch' muy natural en US)",
  "pronunciation_hint": "'careers' /kəˈrɪrz/ — recuerda que 'career' es trayectoria laboral, NO carrera universitaria ('degree').",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-04",
  "lemma": "relocate / move abroad",
  "part_of_speech": "verb / phrase",
  "meaning_es": "trasladarse de ciudad o país / mudarse al extranjero",
  "example_en": "She relocated to Valencia in 2021 after living in Bogotá.",
  "example_translation_es": "Se trasladó a Valencia en 2021 después de vivir en Bogotá.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "milestones",
   "life_changes"
  ],
  "register": "neutral_to_formal",
  "us_form": "relocate / move abroad",
  "uk_form": null,
  "pronunciation_hint": "'relocate' /ˌriːˈloʊkeɪt/; 'abroad' /əˈbrɔːd/ (nunca lleva 'to': 'move abroad').",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-05",
  "lemma": "overcome a challenge",
  "part_of_speech": "collocation",
  "meaning_es": "superar un desafío / vencer un reto (overcome → overcame → overcome)",
  "example_en": "We've overcome many challenges since we launched the project.",
  "example_translation_es": "Hemos superado muchos desafíos desde que lanzamos el proyecto.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "achievements"
  ],
  "register": "neutral",
  "us_form": "overcome a challenge",
  "uk_form": null,
  "pronunciation_hint": "Participio igual que el infinitivo: 'overcome' (/ˌoʊvərˈkʌm/); pasado simple 'overcame' (/ˌoʊvərˈkeɪm/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-06",
  "lemma": "so far / up to now",
  "part_of_speech": "adverbial_phrase",
  "meaning_es": "hasta ahora / hasta el momento (tiempo no terminado → Present Perfect)",
  "example_en": "I've visited four countries so far this year.",
  "example_translation_es": "He visitado cuatro países en lo que va del año.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "unfinished_time"
  ],
  "register": "neutral",
  "us_form": "so far / up to now",
  "uk_form": null,
  "pronunciation_hint": "'so far' /soʊ fɑːr/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-07",
  "lemma": "over the last few years / back in [year]",
  "part_of_speech": "adverbial_phrase",
  "meaning_es": "en los últimos años (inacabado → Present Perfect) / allá por [año] (cerrado → Past Simple)",
  "example_en": "My confidence has grown over the last few years. Back in 2019, I was afraid to speak English.",
  "example_translation_es": "Mi confianza ha crecido en los últimos años. Allá por 2019, me daba miedo hablar inglés.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L01",
  "topic_tags": [
   "time_contrast"
  ],
  "register": "neutral",
  "us_form": "over the last few years / back in [year]",
  "uk_form": null,
  "pronunciation_hint": "Nota el contraste directo: 'over the last few years' abre un arco hasta hoy; 'back in…' cierra un momento concreto.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-08",
  "lemma": "for / since",
  "part_of_speech": "preposition_conjunction",
  "meaning_es": "durante (periodo de duración: for six years) / desde (punto de inicio: since 2020, since I graduated)",
  "example_en": "I've worked in design for six years — since 2020.",
  "example_translation_es": "He trabajado en diseño durante seis años — desde 2020.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L02",
  "topic_tags": [
   "duration"
  ],
  "register": "neutral",
  "us_form": "for / since",
  "uk_form": null,
  "pronunciation_hint": "'for' suena débil /fər/ en habla natural ('for FIVE years'); 'since' /sɪns/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-09",
  "lemma": "ever since",
  "part_of_speech": "adverb_conjunction",
  "meaning_es": "desde entonces / desde aquel momento sin interrupción hasta hoy",
  "example_en": "We met at a conference in 2018 and have stayed in touch ever since.",
  "example_translation_es": "Nos conocimos en una conferencia en 2018 y hemos seguido en contacto desde entonces.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L02",
  "topic_tags": [
   "duration"
  ],
  "register": "neutral",
  "us_form": "ever since",
  "uk_form": null,
  "pronunciation_hint": "'ever since' /ˌevər ˈsɪns/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-01-10",
  "lemma": "for the past [number] years",
  "part_of_speech": "prepositional_phrase",
  "meaning_es": "durante los últimos [número] años (hasta el presente)",
  "example_en": "He's lived in Toronto for the past three years.",
  "example_translation_es": "Ha vivido en Toronto durante los últimos tres años.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L02",
  "topic_tags": [
   "duration"
  ],
  "register": "neutral",
  "us_form": "for the past three years",
  "uk_form": "for the last three years (común en ambos)",
  "pronunciation_hint": "Se enlaza con 'for' débil: /fər ðə pæst/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-01-11",
  "lemma": "been to vs. gone to",
  "part_of_speech": "verb_phrase",
  "meaning_es": "been to = fue y regresó (experiencia) / gone to = fue y todavía está allá o en camino",
  "example_en": "I've been to Peru twice. / Where's Leo? He's gone to a meeting.",
  "example_translation_es": "He estado en Perú dos veces. / ¿Dónde está Leo? Se ha ido a una reunión (no está aquí).",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L03",
  "topic_tags": [
   "experiences"
  ],
  "register": "neutral",
  "us_form": "been to (/bɪn tuː/) vs. gone to",
  "uk_form": "been suele sonar /biːn/ o /bɪn/ en UK",
  "pronunciation_hint": "En inglés US, 'been' suele pronunciarse corto como 'bin' (/bɪn/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-12",
  "lemma": "experience (uncountable vs. countable)",
  "part_of_speech": "noun",
  "meaning_es": "incontable = experiencia acumulada (work experience); contable = vivencia concreta (an unforgettable experience)",
  "example_en": "She has six years of experience, and living abroad was an unforgettable experience.",
  "example_translation_es": "Tiene seis años de experiencia, y vivir en el extranjero fue una experiencia inolvidable.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L03",
  "topic_tags": [
   "achievements",
   "grammar_usage"
  ],
  "register": "neutral",
  "us_form": "gain experience / an experience",
  "uk_form": null,
  "pronunciation_hint": "/ɪkˈspɪriəns/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-01-13",
  "lemma": "set up a business / launch a project",
  "part_of_speech": "collocation",
  "meaning_es": "montar o fundar un negocio / lanzar un proyecto",
  "example_en": "Kenji set up his own design studio three years ago.",
  "example_translation_es": "Kenji montó su propio estudio de diseño hace tres años.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L03",
  "topic_tags": [
   "achievements",
   "career"
  ],
  "register": "neutral",
  "us_form": "set up / start a business",
  "uk_form": "set up a business",
  "pronunciation_hint": "'set' es invariable (set – set – set); 'launch' /lɔːntʃ/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-01-14",
  "lemma": "graduate (from)",
  "part_of_speech": "verb",
  "meaning_es": "graduarse (de una universidad o programa)",
  "example_en": "I graduated from college (US) / university (UK) in 2018.",
  "example_translation_es": "Me gradué de la universidad en 2018.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L03",
  "topic_tags": [
   "milestones"
  ],
  "register": "neutral",
  "us_form": "graduate from college / university",
  "uk_form": "graduate from university ('college' en UK suele ser educación preuniversitaria)",
  "pronunciation_hint": "Verbo: /ˈɡrædʒueɪt/ (termina en /-eɪt/); sustantivo ('a graduate'): /ˈɡrædʒuət/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-01-15",
  "lemma": "take a big risk / learn a valuable lesson",
  "part_of_speech": "collocation",
  "meaning_es": "asumir un gran riesgo / aprender una lección valiosa",
  "example_en": "Leaving a stable job was a big risk, but I learned a valuable lesson.",
  "example_translation_es": "Dejar un empleo estable fue un gran riesgo, pero aprendí una lección valiosa.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L03",
  "topic_tags": [
   "reflection",
   "milestones"
  ],
  "register": "neutral",
  "us_form": "learned (pasado/participio estándar US)",
  "uk_form": "learnt o learned (ambas válidas en UK)",
  "pronunciation_hint": "'valuable' /ˈvæljuəbəl/.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-01-16",
  "lemma": "Looking back, … / That really changed my perspective.",
  "part_of_speech": "functional_phrase",
  "meaning_es": "Visto en retrospectiva… / Eso realmente cambió mi perspectiva.",
  "example_en": "Looking back, moving abroad really changed my perspective.",
  "example_translation_es": "Visto en retrospectiva, mudarme al extranjero realmente cambió mi perspectiva.",
  "level": "B1",
  "unit_id": "B1-U01",
  "introduced_at": "B1-U01-L05",
  "topic_tags": [
   "reflection",
   "discourse"
  ],
  "register": "neutral",
  "us_form": "Looking back, … / That really changed my perspective.",
  "uk_form": null,
  "pronunciation_hint": "Haz una breve pausa tras 'Looking back,' antes de introducir tu reflexión.",
  "audio_asset_id": null,
  "review_priority": "medium"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 3. Lecciones B1-U01-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('B1-U01-L01', 'B1-U01', 1, null, 'published'),
  ('B1-U01-L02', 'B1-U01', 2, null, 'published'),
  ('B1-U01-L03', 'B1-U01', 3, null, 'published'),
  ('B1-U01-L04', 'B1-U01', 4, null, 'published'),
  ('B1-U01-L05', 'B1-U01', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000030101'::uuid,
    'B1-U01-L01',
    1,
    'published',
    'Finished vs. Unfinished Time: Present Perfect & Past Simple in Discourse',
    'Tiempo acabado vs. inacabado: Present Perfect y Past Simple en contexto',
    'Aprende a elegir con precisión entre Present Perfect y Past Simple según el marco temporal y a pasar naturalmente de anunciar una experiencia a detallar cuándo y cómo ocurrió.',
    20,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Distinguir marcadores de tiempo inacabado (so far, over the last few years, in my life) frente a tiempo cerrado (in 2019, last year, back in 2021).",
  "Abrir un tema sobre un logro o experiencia en Present Perfect y cambiar a Past Simple al dar detalles concretos del suceso.",
  "Evitar el error de transferencia del español de usar Present Perfect con horas o fechas pasadas ya cerradas."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de contraste Present Perfect vs Past Simple.",
  "Redacta un párrafo breve de 5–6 oraciones abriendo con una experiencia en Present Perfect y desarrollando los detalles en Past Simple."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "function_tags": [
  "FUN-B1-01"
 ],
 "pronunciation_tags": [
  "PRO-B1-01"
 ],
 "sections": [
  {
   "section_id": "B1-U01-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Decidir con seguridad cuándo usar Present Perfect y cuándo usar Past Simple en un mismo relato.",
    "Usar expresiones de trayectoria vital (milestone, turning point, switch careers, relocate).",
    "Corregir el error típico de mezclar Present Perfect con fechas pasadas cerradas."
   ]
  },
  {
   "section_id": "B1-U01-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: contar tu trayectoria en una entrevista o encuentro profesional",
   "body_es": "En nivel A2 aprendiste la forma del pasado simple y del presente perfecto por separado. En nivel B1 el verdadero salto está en combinarlos en el mismo párrafo: anuncias un logro o experiencia con impacto presente en Present Perfect y luego bajas al detalle concreto (cuándo, dónde, cómo) en Past Simple."
  },
  {
   "section_id": "B1-U01-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Vocabulario de hitos y marcos temporales",
   "vocab_refs": [
    "VOC-B1-01-01",
    "VOC-B1-01-02",
    "VOC-B1-01-03",
    "VOC-B1-01-04",
    "VOC-B1-01-05",
    "VOC-B1-01-06",
    "VOC-B1-01-07"
   ],
   "pronunciation_tip_es": "Foco (PRO-B1-01): En Present Perfect, los auxiliares 'have / has' suelen ir contraídos y suaves ('I've SWITCHED careers', 'She's OVercome…'), mientras que en Past Simple el verbo principal lleva todo el golpe rítmico ('I MOVED in 2021')."
  },
  {
   "section_id": "B1-U01-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Cómo elegir entre Present Perfect y Past Simple en discurso conectado",
   "blocks": [
    {
     "subtitle_es": "1. Marco temporal abierto vs. marco temporal cerrado",
     "body_es": "Usa Present Perfect (have/has + participio) cuando el periodo de tiempo sigue abierto hasta hoy ('so far', 'this year', 'over the last few years', 'in my life') o cuando importa el resultado actual sin fijar fecha. Usa Past Simple en cuanto aparece un momento cerrado ('in 2021', 'two years ago', 'last month', 'when I was in college', 'this morning' si ya es tarde/noche)."
    },
    {
     "subtitle_es": "2. El cambio de plano en relatos reales (el patrón de embudo)",
     "body_es": "El inglés natural suele abrir un tema en Present Perfect (plano general) y cambiar inmediatamente a Past Simple al contar la historia específica: 'I've lived in three countries so far. Back in 2019, I relocated to Mexico City for a new role, and I learned a lot there.'"
    },
    {
     "subtitle_es": "3. Alerta especial para hispanohablantes",
     "body_es": "En variantes del español peninsular es normal decir 'Esta mañana he ido al banco' o 'Ayer he hablado con él'. En inglés eso es gramaticalmente incorrecto si el momento ya terminó: usa siempre Past Simple ('I went to the bank at 9:00 a.m.', nunca '*I've gone at 9:00 a.m.')."
    }
   ]
  },
  {
   "section_id": "B1-U01-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos contrastados en contexto",
   "items": [
    {
     "en": "I've switched careers twice so far. My biggest change happened in 2022.",
     "es": "He cambiado de carrera dos veces hasta ahora. Mi mayor cambio ocurrió en 2022.",
     "note_es": "Apertura con 'so far' (Present Perfect) → fecha cerrada 'in 2022' (Past Simple)."
    },
    {
     "en": "Over the last few years, she has overcome several major challenges.",
     "es": "En los últimos años, ella ha superado varios desafíos importantes.",
     "note_es": "'Over the last few years' conecta el pasado reciente con hoy."
    },
    {
     "en": "We relocated to Lisbon three years ago, and it was a turning point for our family.",
     "es": "Nos trasladamos a Lisboa hace tres años y fue un punto de inflexión para nuestra familia.",
     "note_es": "'three years ago' cierra el tiempo → Past Simple."
    },
    {
     "en": "Have you ever lived abroad? — Yes, I spent two years in Canada after college.",
     "es": "¿Alguna vez has vivido en el extranjero? — Sí, pasé dos años en Canadá después de la universidad.",
     "note_es": "Pregunta experiencial (Present Perfect) → detalle concreto (Past Simple)."
    }
   ]
  },
  {
   "section_id": "B1-U01-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: trayectoria en un evento de networking",
   "context_es": "Andrés y Priya conversan en un taller internacional de liderazgo.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Priya",
     "en": "So, Andrés, have you always worked in software design?",
     "es": "Entonces, Andrés, ¿siempre has trabajado en diseño de software?"
    },
    {
     "speaker": "Andrés",
     "en": "Actually, no! I've switched careers once. Back in 2018, I worked as a civil engineer.",
     "es": "En realidad, ¡no! He cambiado de carrera una vez. Allá por 2018 trabajaba como ingeniero civil."
    },
    {
     "speaker": "Priya",
     "en": "Really? What was the turning point for you?",
     "es": "¿De verdad? ¿Cuál fue el punto de inflexión para ti?"
    },
    {
     "speaker": "Andrés",
     "en": "In 2020, I took an online design course and loved it. Over the last few years, I've completed over twenty digital projects.",
     "es": "En 2020 tomé un curso de diseño en línea y me encantó. En los últimos años he completado más de veinte proyectos digitales."
    }
   ],
   "guided_observation_es": "Observa los saltos temporales precisos de Andrés: 'I've switched' (experiencia sin fecha) → 'Back in 2018, I worked' (pasado cerrado) → 'In 2020, I took… and loved' (evento fechado) → 'Over the last few years, I've completed' (arco abierto hasta hoy)."
  },
  {
   "section_id": "B1-U01-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de contraste Present Perfect vs. Past Simple",
   "exercises": [
    {
     "exercise_id": "B1-U01-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la opción gramaticalmente correcta según el marcador temporal.",
     "prompt": "My family ___ to Montevideo in 2021, and we really enjoy living here.",
     "options": [
      {
       "id": "a",
       "text": "has relocated"
      },
      {
       "id": "b",
       "text": "relocated"
      },
      {
       "id": "c",
       "text": "have relocated"
      },
      {
       "id": "d",
       "text": "relocates"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige el par verbal que respeta el cambio de plano temporal.",
     "prompt": "I ___ three major milestones so far this year. The biggest one ___ in March.",
     "options": [
      {
       "id": "a",
       "text": "reached / has happened"
      },
      {
       "id": "b",
       "text": "have reached / happened"
      },
      {
       "id": "c",
       "text": "have reached / has happened"
      },
      {
       "id": "d",
       "text": "reached / happened"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con Present Perfect o Past Simple del verbo entre paréntesis.",
     "prompt": "Fíjate en la expresión 'Over the last few years' (tiempo abierto hasta hoy):",
     "stimulus": "Over the last few years, Elena ___ (overcome) several difficult challenges.",
     "input_hint_es": "Usa el tiempo adecuado para un periodo que continúa hasta hoy (2 palabras).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con Present Perfect o Past Simple según el contexto.",
     "prompt": "El marcador 'Back in 2019' señala un año concreto ya terminado:",
     "stimulus": "Back in 2019, I ___ (leave) my old company and started studying design.",
     "input_hint_es": "Escribe 1 palabra (pasado irregular de 'leave').",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar una experiencia acumulada hasta ahora.",
     "prompt": "Construye la oración en Present Perfect con 'so far':",
     "tokens": [
      "careers",
      "so",
      "switched",
      "twice",
      "far.",
      "I've"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L01-EX06",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error de tiempo verbal provocado por la fecha cerrada 'in 2020'.",
     "prompt": "Reescribe correctamente la oración en inglés:",
     "stimulus": "I have moved abroad in 2020.",
     "input_hint_es": "Cambia el verbo al tiempo correcto para un año pasado terminado.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U01-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: de la experiencia general al detalle concreto",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe un párrafo breve (60–80 palabras) sobre un cambio o logro personal/profesional (real o imaginado). Aplica el patrón de embudo: abre con 1–2 oraciones en Present Perfect ('so far' / 'over the last few years') y luego cuenta cuándo y qué pasó usando Past Simple.",
   "required_elements_es": [
    "Al menos 2 verbos en Present Perfect con marco abierto o relevancia actual.",
    "Al menos 3 verbos en Past Simple anclados en una fecha o momento cerrado.",
    "Al menos 2 expresiones de vocabulario nuevo (milestone, turning point, switch careers, relocate, overcome a challenge)."
   ],
   "model_response_en": "Over the last few years, I've achieved several personal milestones in my career. My biggest turning point happened back in 2022, when I decided to switch careers from retail to digital marketing. At first it was intimidating, and I took two evening courses after work. So far, I've led four client campaigns and overcome my fear of presenting in English.",
   "model_response_es": "En los últimos años he alcanzado varios hitos personales en mi carrera. Mi mayor punto de inflexión ocurrió allá por 2022, cuando decidí cambiar de carrera del comercio minorista al marketing digital. Al principio me intimidaba y tomé dos cursos nocturnos después del trabajo. Hasta ahora he liderado cuatro campañas de clientes y he superado mi miedo a presentar en inglés.",
   "self_assessment_checklist_es": [
    "¿Usé Past Simple (y nunca Present Perfect) en cada oración que menciona un año o fecha cerrada?",
    "¿Usé Present Perfect con 'so far' o 'over the last few years'?",
    "¿Incluí vocabulario preciso de hitos vitales en lugar de repetir solo 'good/nice'?"
   ]
  },
  {
   "section_id": "B1-U01-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Marco abierto (so far, over the last few years) → Present Perfect.",
    "Marco cerrado (in 2021, back in 2019, last month) → Past Simple.",
    "El patrón natural B1 abre en Present Perfect y cambia a Past Simple para contar los detalles."
   ],
   "reflection_prompt_es": "¿Revisaste si todavía tiendes a usar Present Perfect cuando mencionas una fecha exacta?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U01-L01-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-01",
     "linked_exercise_id": "B1-U01-L01-EX02",
     "rationale_es": "Cambio de plano Present Perfect ('so far') → Past Simple ('in March')."
    },
    {
     "review_item_id": "REV-B1-U01-L01-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-01",
     "linked_exercise_id": "B1-U01-L01-EX06",
     "rationale_es": "Corregir el error típico '*I have moved in 2020' → 'I moved in 2020'."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000030201'::uuid,
    'B1-U01-L02',
    1,
    'published',
    'Duration up to Now: for, since & How long…?',
    'Duración hasta el presente: for, since y How long…?',
    'Domina cómo expresar cuánto tiempo llevas haciendo algo o viviendo en un lugar con Present Perfect + for/since y How long…?, eliminando el calco del presente español.',
    18,
    $json${
 "prerequisites": [
  "B1-U01-L01"
 ],
 "learning_objectives": [
  "Expresar estados y situaciones que comenzaron en el pasado y continúan hoy usando Present Perfect + for/since (y nunca presente simple).",
  "Distinguir con precisión 'for' + duración ('for six years', 'for a long time') frente a 'since' + punto inicial ('since 2020', 'since I graduated').",
  "Formular preguntas sobre duración con 'How long have you…?' y usar 'ever since' y 'for the past … years' con naturalidad."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de for, since, How long…? y corrección de transferencia L1.",
  "Redacta 5 oraciones verdaderas o ficticias sobre cuánto tiempo lleva en su ciudad, trabajo, amistades o estudios usando for y since."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "pronunciation_guided",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "function_tags": [
  "FUN-B1-01"
 ],
 "pronunciation_tags": [
  "PRO-B1-01"
 ],
 "sections": [
  {
   "section_id": "B1-U01-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Decir cuánto tiempo llevas viviendo, trabajando o conociendo a alguien en inglés correcto.",
    "Elegir sin dudar entre for (duración) y since (punto de partida).",
    "Usar 'How long have you…?' en preguntas cotidianas y entrevistas."
   ]
  },
  {
   "section_id": "B1-U01-L02-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: el error número 1 de hispanohablantes en nivel B1",
   "body_es": "En español decimos 'Vivo en Madrid desde 2020' o 'Conozco a Marta desde hace diez años' usando el PRESENTE. Si traduces eso literalmente al inglés ('*I live in Madrid since 2020'), suena inmediatamente a error. En inglés, todo estado que empezó en el pasado y sigue vivo hoy exige Present Perfect."
  },
  {
   "section_id": "B1-U01-L02-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Expresiones de duración continua",
   "vocab_refs": [
    "VOC-B1-01-08",
    "VOC-B1-01-09",
    "VOC-B1-01-10"
   ],
   "pronunciation_tip_es": "Foco (PRO-B1-01): En habla natural, 'for' se reduce a /fər/ y 'have' se contrae: 'I've LIVED here for (/fər/) SIX years.' Acentúa el verbo y el número, no la preposición."
  },
  {
   "section_id": "B1-U01-L02-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Present Perfect con for, since y How long…?",
   "blocks": [
    {
     "subtitle_es": "1. ¿Por qué Present Perfect y no Present Simple?",
     "body_es": "Cuando conectas el pasado con el presente ('llevo X tiempo haciendo esto'), el inglés usa have/has + participio: 'I've known Marta for ten years.' (NUNCA '*I know Marta since ten years'). 'She has worked here since March.' (NUNCA '*She works here since March')."
    },
    {
     "subtitle_es": "2. 'for' (duración) vs. 'since' (punto de inicio)",
     "body_es": "Usa 'for' + una CANTIDAD de tiempo: for two weeks, for six years, for a long time, for ages, for the past three months. Usa 'since' + un PUNTO EXACTO de partida en el calendario o un evento en pasado simple: since 2020, since Monday, since January, since I graduated, since we moved here. Nota: tras 'since' el verbo del evento inicial va en PAST SIMPLE ('since I graduated')."
    },
    {
     "subtitle_es": "3. Preguntar duración: 'How long have you…?' vs. 'How long did you…?'",
     "body_es": "'How long have you lived in Lima?' significa que TODAVÍA vives en Lima hoy. En cambio, 'How long did you live in Lima?' (Past Simple) significa que ya NO vives allí. 'Ever since' significa 'desde entonces hasta hoy': 'I bought this bike in 2021 and I've used it ever since.'"
    }
   ]
  },
  {
   "section_id": "B1-U01-L02-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos contrastados",
   "items": [
    {
     "en": "How long have you had this laptop? — I've had it for four years / since 2022.",
     "es": "¿Hace cuánto tiempo tienes este portátil? — Lo tengo desde hace cuatro años / desde 2022.",
     "note_es": "'have' en Present Perfect es 'have had' (auxiliar 'have' + participio 'had')."
    },
    {
     "en": "We've been friends since we met at college.",
     "es": "Somos amigos desde que nos conocimos en la universidad.",
     "note_es": "Cláusula tras 'since' en Past Simple ('met')."
    },
    {
     "en": "She's lived in Lisbon for the past five years.",
     "es": "Ha vivido / Vive en Lisboa desde hace cinco años.",
     "note_es": "'for the past + número + tiempo' equivale a 'desde hace los últimos…'."
    },
    {
     "en": "How long did you live in Rome? — For two years, from 2018 to 2020.",
     "es": "¿Cuánto tiempo viviste en Roma? — Dos años, de 2018 a 2020.",
     "note_es": "Periodo terminado en el pasado → Past Simple ('did you live'), también compatible con 'for'."
    }
   ]
  },
  {
   "section_id": "B1-U01-L02-S06",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de for, since y How long…?",
   "exercises": [
    {
     "exercise_id": "B1-U01-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración correcta en inglés para una situación que continúa hoy.",
     "prompt": "Empezaste a trabajar en tu empresa en 2021 y SIGUES trabajando ahí hoy. ¿Cómo lo expresas?",
     "options": [
      {
       "id": "a",
       "text": "I work at this company since 2021."
      },
      {
       "id": "b",
       "text": "I've worked at this company since 2021."
      },
      {
       "id": "c",
       "text": "I've worked at this company for 2021."
      },
      {
       "id": "d",
       "text": "I worked at this company since 2021."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'for' o 'since'.",
     "prompt": "Elige la preposición correcta ante un periodo de duración:",
     "stimulus": "Daniel has lived in Montreal ___ nearly eight years.",
     "input_hint_es": "Escribe 1 palabra: 'for' o 'since'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'for' o 'since'.",
     "prompt": "Elige la palabra correcta antes de una cláusula de inicio en pasado simple:",
     "stimulus": "We haven't seen each other ___ we graduated from university.",
     "input_hint_es": "Escribe 1 palabra: 'for' o 'since'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L02-EX04",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada inicio de oración con el cierre temporal correcto.",
     "prompt": "Conecta inicio ↔ complemento temporal:",
     "left_items": [
      {
       "id": "L1",
       "text": "I've known Sofia"
      },
      {
       "id": "L2",
       "text": "She moved to Lima"
      },
      {
       "id": "L3",
       "text": "We've worked remotely"
      },
      {
       "id": "L4",
       "text": "He left that job"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "in 2020 and stayed in that city for a year."
      },
      {
       "id": "R2",
       "text": "for over ten years; we met in college."
      },
      {
       "id": "R3",
       "text": "two months ago to start his own company."
      },
      {
       "id": "R4",
       "text": "ever since our office closed in 2021."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01",
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L02-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar cuánto tiempo lleva alguien viviendo en Madrid.",
     "prompt": "Forma la pregunta correcta con 'How long':",
     "tokens": [
      "in",
      "have",
      "lived",
      "Madrid?",
      "long",
      "How",
      "you"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L02-EX06",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el calco del español reescribiendo la oración en inglés correcto (sigue conociendo a Carlos hoy).",
     "prompt": "Corrige la oración:",
     "stimulus": "I know Carlos for six years.",
     "input_hint_es": "Usa Present Perfect (puedes usar contracción 'I've' o 'I have').",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U01-L02-S07",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: tu línea de tiempo hasta hoy",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 5 oraciones sobre estados o actividades que empezaron en el pasado y siguen vigentes hoy (ciudad donde vives, tu trabajo o estudios, una amistad, un objeto que tienes, un pasatiempo). Usa al menos 2 veces 'for', 2 veces 'since' y 1 vez 'ever since' o 'for the past…'.",
   "required_elements_es": [
    "Uso de Present Perfect (nunca presente simple) en todas las oraciones de duración hasta hoy.",
    "Al menos 2 ejemplos con 'for' + duración y 2 con 'since' + punto de inicio.",
    "Al menos 1 oración con 'since + cláusula en pasado simple' o 'ever since'."
   ],
   "model_response_en": "I've lived in my current apartment for three years. I've worked in product support since 2022, and I've enjoyed working with an international team ever since I joined. I've known my best friend Laura for the past twelve years. Finally, I've had my acoustic guitar since I was twenty.",
   "model_response_es": "Vivo en mi apartamento actual desde hace tres años. Trabajo en soporte de producto desde 2022 y he disfrutado trabajar con un equipo internacional desde que me uní. Conozco a mi mejor amiga Laura desde hace doce años. Finalmente, tengo mi guitarra acústica desde los veinte años.",
   "self_assessment_checklist_es": [
    "¿Evité escribir presente simple ('*I live… since', '*I know… for') en todas mis oraciones?",
    "¿Usé 'for' solo con cantidades de tiempo y 'since' solo con puntos de inicio?",
    "¿Al leer en voz alta pronuncié 'for' suave (/fər/) y contraje 'I've' con fluidez?"
   ]
  },
  {
   "section_id": "B1-U01-L02-S08",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Duración desde el pasado hasta hoy = Present Perfect (nunca Present Simple): 'I've lived here for five years.'",
    "for + cantidad de tiempo ('for six months'); since + punto de partida ('since 2021', 'since I moved').",
    "'How long have you…?' = sigue vigente hoy; 'How long did you…?' = ya terminó."
   ],
   "reflection_prompt_es": "¿Puedes pasar mentalmente de 'Vivo aquí desde 2020' a 'I've lived here since 2020' sin traducir al presente?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U01-L02-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-02",
     "linked_exercise_id": "B1-U01-L02-EX01",
     "rationale_es": "Evitar el calco '*I work here since 2021' → 'I've worked here since 2021'."
    },
    {
     "review_item_id": "REV-B1-U01-L02-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-02",
     "linked_exercise_id": "B1-U01-L02-EX06",
     "rationale_es": "Transformar estado vigente de presente simple a Present Perfect con 'for'."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000030301'::uuid,
    'B1-U01-L03',
    1,
    'published',
    'been to vs. gone to, Milestones & Interview Questions',
    'been to vs. gone to, logros y preguntas de entrevista',
    'Domina la diferencia entre been to y gone to, el uso contable e incontable de experience y la alternancia de preguntas en Present Perfect y Past Simple en entrevistas.',
    18,
    $json${
 "prerequisites": [
  "B1-U01-L02"
 ],
 "learning_objectives": [
  "Diferenciar con precisión 'have/has been to' (visitó y volvió) frente a 'have/has gone to' (sigue allá o está en camino).",
  "Usar correctamente 'experience' como incontable (work experience) y contable (an unforgettable experience), junto con colocaciones de logros (set up a business, graduate from, take a big risk).",
  "Alternar preguntas de apertura en Present Perfect (Have you ever…?, How long have you…?) con preguntas de profundización en Past Simple (When did you…?, What made you decide…?)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de been/gone, experience y entrevistas.",
  "Escribe una mini-entrevista de 6 turnos alternando preguntas en Present Perfect y Past Simple con respuestas coherentes."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "spoken_interaction_guided",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "function_tags": [
  "FUN-B1-01"
 ],
 "pronunciation_tags": [
  "PRO-B1-01"
 ],
 "sections": [
  {
   "section_id": "B1-U01-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Evitar decir '*I've gone to Colombia twice' cuando quieres decir que fuiste y volviste ('I've been to Colombia twice').",
    "Distinguir 'five years of experience' (incontable) de 'a great experience' (contable).",
    "Conducir o responder una entrevista personal alternando Present Perfect y Past Simple."
   ]
  },
  {
   "section_id": "B1-U01-L03-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: entrevista sobre trayectoria y viajes",
   "body_es": "Tanto en una entrevista laboral como en una charla entre colegas internacionales, es común preguntar si alguien ha visitado otro país, dónde está un compañero que falta hoy o cuánta experiencia acumula en un área. Hoy afinarás tres distinciones que separan un inglés A2 de un B1 natural."
  },
  {
   "section_id": "B1-U01-L03-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Logros, experiencia y been vs. gone",
   "vocab_refs": [
    "VOC-B1-01-11",
    "VOC-B1-01-12",
    "VOC-B1-01-13",
    "VOC-B1-01-14",
    "VOC-B1-01-15"
   ],
   "pronunciation_tip_es": "En inglés estadounidense, 'been' suele pronunciarse corto /bɪn/ (como 'bin'): 'I've been (/bɪn/) to Peru twice.' También distingue el verbo 'graduate' (/ˈɡrædʒueɪt/) del sustantivo 'a graduate' (/ˈɡrædʒuət/)."
  },
  {
   "section_id": "B1-U01-L03-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Tres claves de precisión B1: been/gone, experience y cambio de tiempo",
   "blocks": [
    {
     "subtitle_es": "1. 'been to' (ida y vuelta) vs. 'gone to' (aún allá)",
     "body_es": "Usa 'been to' para hablar de visitas completadas y experiencias de viaje: 'I've been to Japan twice' (fui y regresé). Con 'I' o 'you' hablando frente a frente, casi siempre usarás 'been to'. Usa 'gone to' cuando alguien fue a un lugar y TODAVÍA NO ha vuelto: 'Where's Clara? — She's gone to a conference in Berlin' (no está aquí ahora). Para duración dentro de un lugar usa 'been in': 'She's been in Berlin for three days.'"
    },
    {
     "subtitle_es": "2. 'experience' incontable vs. contable",
     "body_es": "Cuando hablas de conocimiento o práctica acumulada (trabajo, docencia, viajes en general), 'experience' es INCONTABLE (sin 'a' y sin '-s'): 'He has six years of experience in finance' (NUNCA '*six years of experiences'). Cuando hablas de un episodio concreto vivido, es CONTABLE: 'Living abroad was an unforgettable experience.'"
    },
    {
     "subtitle_es": "3. Secuencia de preguntas en entrevistas",
     "body_es": "Pregunta 1 (experiencia general / duración → Present Perfect): 'Have you ever set up a project from scratch?' / 'How long have you worked with international clients?'. Pregunta 2 (detalle específico → Past Simple): 'When did you launch it?' / 'What was the biggest challenge you faced?'"
    }
   ]
  },
  {
   "section_id": "B1-U01-L03-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos contrastados",
   "items": [
    {
     "en": "Have you ever been to Chile? — Yes, I've been there twice. I went in 2021 and 2024.",
     "es": "¿Alguna vez has estado en Chile? — Sí, he ido dos veces. Fui en 2021 y en 2024.",
     "note_es": "'been' porque el hablante ya regresó; 'went' al indicar los años exactos."
    },
    {
     "en": "Leo isn't at his desk — he's gone to the client meeting.",
     "es": "Leo no está en su escritorio; se ha ido a la reunión con el cliente.",
     "note_es": "'gone to' porque todavía está en la reunión (no ha regresado)."
    },
    {
     "en": "She gained valuable experience before she set up her own business.",
     "es": "Adquirió experiencia valiosa antes de montar su propio negocio.",
     "note_es": "'experience' incontable (sin 'a')."
    },
    {
     "en": "Moving abroad after I graduated was a challenging experience, and I learned a valuable lesson.",
     "es": "Mudarme al extranjero después de graduarme fue una experiencia desafiante y aprendí una lección valiosa.",
     "note_es": "'a challenging experience' contable (un episodio específico)."
    }
   ]
  },
  {
   "section_id": "B1-U01-L03-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: conversación sobre trayectoria y oficina",
   "context_es": "Nadia habla con Omar en la cafetería de una empresa internacional.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Nadia",
     "en": "Hi, Omar! Do you know where Sofia is? I haven't seen her all morning.",
     "es": "¡Hola, Omar! ¿Sabes dónde está Sofía? No la he visto en toda la mañana."
    },
    {
     "speaker": "Omar",
     "en": "Oh, she's gone to Lisbon for a three-day workshop. She left early this morning.",
     "es": "Ah, se ha ido a Lisboa a un taller de tres días. Salió temprano esta mañana."
    },
    {
     "speaker": "Nadia",
     "en": "Got it! Have you ever been to Lisbon?",
     "es": "¡Entendido! ¿Alguna vez has estado en Lisboa?"
    },
    {
     "speaker": "Omar",
     "en": "Yes, I have! I went there right after I graduated from college in 2019. It was an unforgettable experience.",
     "es": "¡Sí! Fui justo después de graduarme de la universidad en 2019. Fue una experiencia inolvidable."
    },
    {
     "speaker": "Nadia",
     "en": "How long did you stay?",
     "es": "¿Cuánto tiempo te quedaste?"
    },
    {
     "speaker": "Omar",
     "en": "For two weeks. Actually, I've wanted to go back ever since!",
     "es": "Dos semanas. De hecho, ¡he querido volver desde entonces!"
    }
   ],
   "guided_observation_es": "Compara los dos usos en el mismo diálogo: 'she's gone to Lisbon' (Sofía está en Lisboa ahora) frente a 'Have you ever been to Lisbon?' (pregunta por una experiencia pasada ya completada)."
  },
  {
   "section_id": "B1-U01-L03-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de been/gone, experience y entrevistas",
   "exercises": [
    {
     "exercise_id": "B1-U01-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta según si la persona volvió o sigue ausente.",
     "prompt": "Estás conversando con tu compañero en la oficina y quieres contarle que visitaste Canadá tres veces en el pasado. ¿Qué dices?",
     "options": [
      {
       "id": "a",
       "text": "I've gone to Canada three times."
      },
      {
       "id": "b",
       "text": "I've been to Canada three times."
      },
      {
       "id": "c",
       "text": "I'm been to Canada three times."
      },
      {
       "id": "d",
       "text": "I have went to Canada three times."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L03-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'been' o 'gone' según el contexto.",
     "prompt": "El jefe no está en la oficina porque salió al aeropuerto hace media hora:",
     "stimulus": "Sorry, Daniel isn't here right now — he's ___ to the airport to pick up a client.",
     "input_hint_es": "Escribe 1 palabra: 'been' o 'gone'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L03-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar si ella ha visitado Colombia alguna vez.",
     "prompt": "Construye la pregunta experiencial correcta:",
     "tokens": [
      "been",
      "Has",
      "ever",
      "Colombia?",
      "to",
      "she"
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L03-EX04",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Completa la pregunta de seguimiento en Past Simple (verbo entre paréntesis).",
     "prompt": "A: I've set up two small businesses so far. / B: Really? When ___ (you / launch) the first one?",
     "stimulus": "When ___ the first one?",
     "input_hint_es": "Escribe 3 palabras (auxiliar + pronombre + verbo base).",
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L03-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error en el uso de 'experience' (experiencia laboral acumulada = incontable).",
     "prompt": "Reescribe la oración corrigiendo el sustantivo:",
     "stimulus": "Marta has seven years of experiences in logistics.",
     "input_hint_es": "Mantén la misma estructura corrigiendo la palabra errónea.",
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L03-EX06",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la pregunta correcta para saber cuánto tiempo vivió alguien en una ciudad donde YA NO vive.",
     "prompt": "Tu colega vivió antes en Japón, pero hoy vive en España. ¿Qué le preguntas sobre su estancia pasada en Japón?",
     "options": [
      {
       "id": "a",
       "text": "How long have you lived in Japan?"
      },
      {
       "id": "b",
       "text": "How long did you live in Japan?"
      },
      {
       "id": "c",
       "text": "How long do you live in Japan?"
      },
      {
       "id": "d",
       "text": "How long have you gone to Japan?"
      }
     ],
     "skill_tags": [
      "grammar",
      "pragmatics"
     ],
     "grammar_tags": [
      "GRM-B1-01",
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "hard",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U01-L03-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: entrevista de trayectoria (6–8 líneas)",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe una mini-entrevista (6–8 líneas) entre un entrevistador y un profesional o estudiante. Incluye: (1) una pregunta de experiencia o duración en Present Perfect ('Have you ever…?' / 'How long have you…?'), (2) una pregunta de seguimiento en Past Simple ('When did you…?' / 'How long did you…?'), (3) un uso correcto de 'been to' o 'gone to', y (4) un uso correcto de 'experience'.",
   "required_elements_es": [
    "Alternancia real entre Present Perfect y Past Simple.",
    "Uso preciso de 'been to' o 'gone to'.",
    "Uso correcto de 'experience' (contable o incontable según el sentido)."
   ],
   "model_response_en": "Interviewer: Have you ever worked with international teams?\nCandidate: Yes, I have. I've gained four years of experience working with clients in Europe and Latin America.\nInterviewer: That's great. Have you ever been to any of those offices in person?\nCandidate: Yes, I've been to Madrid twice. I went there in 2023 to launch a new project.\nInterviewer: How long did you stay?\nCandidate: I stayed for three weeks, and it was a really valuable experience.",
   "model_response_es": "Entrevistador: ¿Alguna vez has trabajado con equipos internacionales?\nCandidato: Sí. He acumulado cuatro años de experiencia trabajando con clientes en Europa y América Latina.\nEntrevistador: Qué bien. ¿Alguna vez has estado en alguna de esas oficinas en persona?\nCandidato: Sí, he estado en Madrid dos veces. Fui en 2023 para lanzar un nuevo proyecto.\nEntrevistador: ¿Cuánto tiempo te quedaste?\nCandidato: Me quedé tres semanas y fue una experiencia muy valiosa.",
   "self_assessment_checklist_es": [
    "¿Usé 'been to' (y no 'gone to') para visitas ya terminadas?",
    "¿Evité pluralizar 'experience' al referirme a años de experiencia laboral?",
    "¿Cambié a Past Simple en las preguntas sobre fechas o estancias ya cerradas?"
   ]
  },
  {
   "section_id": "B1-U01-L03-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "been to = fue y volvió (experiencia); gone to = fue y todavía sigue allí.",
    "experience incontable = experiencia acumulada ('five years of experience'); contable = vivencia concreta ('a memorable experience').",
    "How long have you…? (sigue vigente hoy) vs. How long did you…? (etapa pasada ya concluida)."
   ],
   "reflection_prompt_es": "¿Sientes ya la diferencia inmediata entre 'How long have you lived there?' y 'How long did you live there?'?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U01-L03-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-02",
     "linked_exercise_id": "B1-U01-L03-EX01",
     "rationale_es": "Distinción crítica 'been to' vs 'gone to' para visitas completadas."
    },
    {
     "review_item_id": "REV-B1-U01-L03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-01",
     "linked_exercise_id": "B1-U01-L03-EX06",
     "rationale_es": "Contraste pragmático 'How long have you…?' vs 'How long did you…?'."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000030401'::uuid,
    'B1-U01-L04',
    1,
    'published',
    'Reading & Analyzing Biographical Profiles & Interviews',
    'Leer y analizar perfiles biográficos y entrevistas',
    'Lee un perfil biográfico de tres párrafos diferenciando hechos pasados cerrados de estados vigentes, infiere la actitud de la protagonista y analiza una entrevista preparada para audio.',
    20,
    $json${
 "prerequisites": [
  "B1-U01-L03"
 ],
 "learning_objectives": [
  "Comprender un perfil biográfico conectado de nivel B1 (~224 palabras) identificando hitos fechados, duración de etapas vigentes y relaciones causa-efecto.",
  "Realizar inferencias básicas sobre la actitud y el aprendizaje de la protagonista a partir de la evidencia del texto.",
  "Extraer detalles precisos sobre duración y logros en un guion de entrevista preparado para la futura fase de audio."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión detallada, inferencia y emparejamiento cronológico.",
  "Redacta un resumen breve (45–60 palabras) de uno de los dos perfiles combinando Present Perfect y Past Simple."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "function_tags": [
  "FUN-B1-01"
 ],
 "pronunciation_tags": [
  "PRO-B1-01"
 ],
 "sections": [
  {
   "section_id": "B1-U01-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer un texto conectado de tres párrafos distinguiendo qué etapas ya cerraron y qué sigue vigente hoy.",
    "Inferir la actitud o valoración de una persona a partir de sus propias palabras (sin adivinar fuera del texto).",
    "Analizar una entrevista realista sobre emprender un proyecto propio."
   ]
  },
  {
   "section_id": "B1-U01-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura B1: tiempos verbales como pistas de vigencia",
   "body_es": "En textos de nivel B1, el tiempo verbal te dice mucho más que una fecha: si lees 'She worked in logistics for five years' sabes que esa etapa TERMINÓ; si lees 'She has lived in Valencia since 2021' sabes que SIGUE allí hoy. Usa esas pistas para responder con precisión."
  },
  {
   "section_id": "B1-U01-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Perfil biográfico — Un nuevo rumbo en diseño sostenible",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "B1",
    "level_rationale": "Perfil biográfico conectado de 3 párrafos (224 palabras) que integra contraste Present Perfect vs Past Simple, for/since, ever since, been to y vocabulario de hitos (VOC-B1-01), con inferencia transparente de actitud.",
    "word_count": 224,
    "new_vocabulary_count": 5,
    "comprehension_objectives": [
     "Diferenciar etapas laborales cerradas (Past Simple) de la actividad actual vigente (Present Perfect + since/for).",
     "Inferir cómo evalúa Isabel el riesgo de haber cambiado de carrera."
    ]
   },
   "passage_title_en": "Starting Over: How Isabel Mora Switched Careers",
   "passage_en": "Isabel Mora has lived in Valencia since 2021, and she has run a small sustainable packaging studio there for the past three years. However, her career did not begin in design. After she graduated from university in Bogotá in 2015, she worked in corporate logistics for five years. Although the job was stable and she gained solid management experience, she gradually realized she wanted more creative work.\n\nThe turning point came in late 2020, when her company asked her to coordinate a project on recyclable shipping materials. She enjoyed that task so much that she decided to take a big risk: she saved money, left her corporate role, and relocated to Spain to study industrial design. The first year was far from easy. She didn't know anyone in Valencia, and balancing part-time freelance work with evening classes was exhausting.\n\nSince she launched her studio in 2023, Isabel has collaborated with more than twenty food brands across Europe and Latin America. She has been to trade fairs in Milan and Berlin, and she has built a small team of three designers. Looking back, she admits that switching careers was the hardest decision she has ever made—but she hasn't regretted it for a single day. \"Every obstacle taught me something practical,\" she says. \"I've learned more in the last three years than in the previous decade.\"",
   "glossary_es": [
    {
     "en": "sustainable packaging",
     "es": "empaques / envases sostenibles"
    },
    {
     "en": "gradually",
     "es": "poco a poco / gradualmente"
    },
    {
     "en": "far from easy",
     "es": "lejos de ser fácil / nada fácil"
    },
    {
     "en": "trade fairs",
     "es": "ferias comerciales"
    },
    {
     "en": "regretted",
     "es": "arrepentido (regret)"
    }
   ]
  },
  {
   "section_id": "B1-U01-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de entrevista: Emprender desde cero (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la fase actual sin audio, lee la entrevista en voz alta respetando las contracciones y la forma débil de 'for' (/fər/). En la fase multimedia se grabará en inglés US claro (~140 ppm).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 140,
    "speakers": [
     "Interviewer (female, US)",
     "Kenji Sato (male, international clear)"
    ]
   },
   "transcript_en": "Interviewer: Kenji, thanks for joining us. How long have you run your own engineering consultancy?\nKenji: Thanks for having me! I've run it for four years—ever since I left my corporate job in 2022.\nInterviewer: What was the biggest challenge in the beginning?\nKenji: Honestly, finding our first three clients. Back in 2022, I didn't have a large network, so I attended local workshops every week. We've overcome that hurdle now, and so far we've delivered projects in six countries.\nInterviewer: Have you been to all six countries yourself?\nKenji: Almost! I've been to four of them, and my business partner has gone to Brazil this week to meet a new client there.",
   "pronunciation_reading_cue_es": "Observa el ritmo al leer: 'I've RUN it for (/fər/) FOUR years—ever since I LEFT my corporate job in 2022.' y el contraste 'I've BEEN to four' vs 'has GONE to Brazil this week'."
  },
  {
   "section_id": "B1-U01-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de comprensión detallada e inferencia",
   "exercises": [
    {
     "exercise_id": "B1-U01-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la evidencia del perfil de Isabel Mora.",
     "prompt": "¿Qué evento específico provocó el punto de inflexión (turning point) que llevó a Isabel a cambiar de carrera?",
     "options": [
      {
       "id": "a",
       "text": "She lost her stable corporate job in Bogotá in 2020."
      },
      {
       "id": "b",
       "text": "She coordinated a project on recyclable shipping materials and loved it."
      },
      {
       "id": "c",
       "text": "She visited a trade fair in Milan with her logistics team."
      },
      {
       "id": "d",
       "text": "Friends in Valencia invited her to open a studio together."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde infiriendo la actitud de Isabel a partir del tercer párrafo.",
     "prompt": "¿Cuál de las siguientes afirmaciones refleja mejor la actitud actual de Isabel sobre haber cambiado de carrera?",
     "options": [
      {
       "id": "a",
       "text": "She wishes she had stayed in logistics because the first year was too exhausting."
      },
      {
       "id": "b",
       "text": "She thinks the change was easy from the very beginning."
      },
      {
       "id": "c",
       "text": "She recognizes it was very difficult, yet she feels deeply satisfied with what she learned."
      },
      {
       "id": "d",
       "text": "She plans to close her studio soon and move back to Bogotá."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el perfil de Isabel Mora.",
     "prompt": "Isabel still works in corporate logistics in Bogotá.",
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
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el perfil de Isabel Mora.",
     "prompt": "Isabel has worked with more than twenty food brands since 2023.",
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
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada etapa de la vida de Isabel con el año o periodo correcto según el texto.",
     "prompt": "Relaciona hito ↔ marco temporal:",
     "left_items": [
      {
       "id": "L1",
       "text": "Graduated from university in Bogotá"
      },
      {
       "id": "L2",
       "text": "Coordinated a recyclable materials project"
      },
      {
       "id": "L3",
       "text": "Has lived in Valencia"
      },
      {
       "id": "L4",
       "text": "Launched her sustainable packaging studio"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "since 2021"
      },
      {
       "id": "R2",
       "text": "in 2023"
      },
      {
       "id": "R3",
       "text": "in 2015"
      },
      {
       "id": "R4",
       "text": "in late 2020"
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-01",
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L04-EX06",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'been' o 'gone' según lo que dice Kenji en el guion de entrevista (su socio está en Brasil esta semana).",
     "prompt": "Completa la oración basada en el guion de Kenji:",
     "stimulus": "Kenji's business partner isn't in the office this week because he has ___ to Brazil to meet a new client.",
     "input_hint_es": "Escribe 1 palabra: 'been' o 'gone'.",
     "skill_tags": [
      "reading",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U01-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: sintetiza un perfil biográfico",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe un resumen objetivo de 50–70 palabras sobre Kenji Sato (usando la información del guion de entrevista) que combine Present Perfect (duración y logros hasta ahora) con Past Simple (cuándo dejó su empleo anterior y qué hizo en 2022).",
   "required_elements_es": [
    "Uso correcto de 'for' o 'since' con Present Perfect.",
    "Uso correcto de Past Simple para el año 2022.",
    "Al menos un contraste 'been to' o 'gone to'."
   ],
   "model_response_en": "Kenji Sato has run his own engineering consultancy for four years, ever since he left his corporate job in 2022. Back in 2022, finding clients was difficult, so he attended local workshops every week. Since then, his team has delivered projects in six countries. Kenji has been to four of them, and his partner has gone to Brazil this week to meet a new client.",
   "model_response_es": "Kenji Sato dirige su propia consultora de ingeniería desde hace cuatro años, desde que dejó su empleo corporativo en 2022. Allá por 2022 encontrar clientes fue difícil, así que asistía a talleres locales cada semana. Desde entonces, su equipo ha entregado proyectos en seis países. Kenji ha estado en cuatro de ellos y su socio se ha ido a Brasil esta semana para reunirse con un nuevo cliente.",
   "self_assessment_checklist_es": [
    "¿Mantuve fielmente los hechos del guion sin inventar datos?",
    "¿Separé correctamente Present Perfect (vigente/hasta ahora) y Past Simple (2022)?",
    "¿Usé 'been to' para Kenji y 'gone to' para su socio en Brasil?"
   ]
  },
  {
   "section_id": "B1-U01-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Los tiempos verbales en un perfil biográfico te indican de inmediato qué etapas terminaron (Past Simple) y qué sigue activo hoy (Present Perfect).",
    "Para inferir actitudes en B1, apoya tu respuesta en citas o expresiones concretas del texto ('hasn't regretted it', 'learned more').",
    "En la última lección escribirás y presentarás en voz alta tu propio relato conectado de un hito personal."
   ],
   "reflection_prompt_es": "¿Pudiste deducir la actitud de Isabel a partir de las pistas del tercer párrafo?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U01-L04-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-02",
     "linked_exercise_id": "B1-U01-L04-EX06",
     "rationale_es": "Reforzar 'has gone to' cuando alguien está todavía en otro lugar."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000030501'::uuid,
    'B1-U01-L05',
    1,
    'published',
    'Your Connected Story: Milestones, Duration & Reflection',
    'Tu historia conectada: hitos, duración y aprendizaje (Aplicación y cierre)',
    'Integra todos los recursos de B1-U01 para detectar errores recurrentes de nivel intermedio y producir un relato biográfico conectado (escrito y oral) de 2–3 párrafos.',
    22,
    $json${
 "prerequisites": [
  "B1-U01-L04"
 ],
 "learning_objectives": [
  "Reflexionar sobre experiencias pasadas usando frases discursivas de cierre ('Looking back…', 'That really changed my perspective.').",
  "Diagnosticar y corregir los 5 errores de transferencia español→inglés más frecuentes en Present Perfect vs. Past Simple.",
  "Redactar un relato personal estructurado de 2–3 párrafos (125–160 palabras) y exponerlo oralmente durante 90 segundos con autoevaluación guiada."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de cierre de B1-U01.",
  "Produce un texto conectado de 2–3 párrafos cumpliendo los 5 criterios de la rúbrica."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "function_tags": [
  "FUN-B1-01"
 ],
 "pronunciation_tags": [
  "PRO-B1-01"
 ],
 "sections": [
  {
   "section_id": "B1-U01-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Cerrar un relato personal con reflexión madura ('Looking back…').",
    "Detectar y corregir de un vistazo los 5 errores críticos de B1-U01.",
    "Escribir y presentar en voz alta tu propia historia de un hito personal o profesional."
   ]
  },
  {
   "section_id": "B1-U01-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Frases de reflexión y cierre",
   "vocab_refs": [
    "VOC-B1-01-16"
   ],
   "pronunciation_tip_es": "Marca una breve pausa después de 'Looking back,' y acentúa el verbo de impacto: 'Looking back, // that decision REALLY CHANGED my perspective.'"
  },
  {
   "section_id": "B1-U01-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Los 5 errores críticos que ya sabes autocorregir en B1-U01",
   "blocks": [
    {
     "subtitle_es": "Checklist de precisión B1 antes de escribir o hablar",
     "body_es": "(1) Duración hasta hoy NUNCA va en presente simple: 'I've lived here since 2020' (no '*I live here since 2020'). (2) Fecha pasada cerrada NUNCA va en Present Perfect: 'I graduated in 2019' (no '*I've graduated in 2019'). (3) 'for' + cantidad vs. 'since' + punto de partida ('for five years', nunca '*since five years'). (4) 'been to' (volvió) vs. 'gone to' (sigue allí): 'I've been to Peru twice' (no '*I've gone to Peru twice'). (5) 'experience' laboral es incontable ('five years of experience', nunca '*experiences')."
    }
   ]
  },
  {
   "section_id": "B1-U01-L05-S04",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de cierre de B1-U01",
   "exercises": [
    {
     "exercise_id": "B1-U01-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración completamente libre de errores.",
     "prompt": "¿Cuál de las siguientes oraciones está redactada correctamente en inglés B1?",
     "options": [
      {
       "id": "a",
       "text": "I live in Lisbon since four years."
      },
      {
       "id": "b",
       "text": "I've lived in Lisbon since four years."
      },
      {
       "id": "c",
       "text": "I've lived in Lisbon for four years."
      },
      {
       "id": "d",
       "text": "I lived in Lisbon since 2022 and I still live here."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma verbal correcta de 'take' (Present Perfect o Past Simple).",
     "prompt": "Observa la fecha cerrada 'in 2021' dentro de la segunda cláusula:",
     "stimulus": "I've learned a lot since I ___ (take) that big risk in 2021.",
     "input_hint_es": "Escribe la forma verbal correcta (Present Perfect o Past Simple).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01",
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar desde cuándo conoces a Marta.",
     "prompt": "Construye la oración en Present Perfect con 'since':",
     "tokens": [
      "since",
      "known",
      "2019.",
      "I've",
      "Marta"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error entre 'gone' y 'been' (el hablante está de vuelta en casa contando sus viajes).",
     "prompt": "Reescribe la oración correctamente:",
     "stimulus": "I've gone to Portugal three times.",
     "input_hint_es": "Sustituye solo el participio incorrecto manteniendo el resto de la oración.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada pregunta con la respuesta que respeta el mismo plano temporal y sentido.",
     "prompt": "Conecta pregunta ↔ respuesta natural:",
     "left_items": [
      {
       "id": "L1",
       "text": "Where is Clara right now?"
      },
      {
       "id": "L2",
       "text": "Have you ever been to Mexico?"
      },
      {
       "id": "L3",
       "text": "How long have you lived in Lima?"
      },
      {
       "id": "L4",
       "text": "When did you graduate from college?"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "For six years—ever since I got my current job."
      },
      {
       "id": "R2",
       "text": "Back in 2018, right before I moved abroad."
      },
      {
       "id": "R3",
       "text": "She's gone to the bank; she'll be back in twenty minutes."
      },
      {
       "id": "R4",
       "text": "Yes, twice! I went to Oaxaca last spring."
      }
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01",
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U01-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Completa la oración combinando el auxiliar y el participio de 'have' (Present Perfect).",
     "prompt": "Indica que todavía tienes el mismo coche desde 2020 (usa 'I've' o 'I have' + participio de 'have'):",
     "stimulus": "___ this car since 2020, and it still runs great.",
     "input_hint_es": "Escribe 2 o 3 palabras (Present Perfect del verbo 'have').",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-01"
     ],
     "difficulty": "hard",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U01-L05-S05",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: un hito que cambió tu perspectiva",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura estructurada, 2–3 párrafos, 125–160 palabras): Cuenta un hito importante de tu vida (mudanza, cambio de estudios o trabajo, aprender una habilidad, superar un reto).\n• Párrafo 1: Presenta tu situación actual y cuánto tiempo lleva vigente (Present Perfect + for/since).\n• Párrafo 2: Relata el punto de inflexión y los detalles cerrados (Past Simple + fechas/marcadores).\n• Párrafo 3: Reflexiona sobre lo que has aprendido desde entonces ('Looking back…', 'Since then, I've…').\nParte B (Producción oral autoguiada, 90 segundos): Expón tu historia en voz alta usando solo 5 palabras clave en una tarjeta.",
   "required_elements_es": [
    "Estructura clara en 2–3 párrafos conectados.",
    "Contraste preciso entre Present Perfect (vigente/logros acumulados) y Past Simple (detalles fechados).",
    "Uso correcto de 'for' y 'since' (o 'ever since').",
    "Al menos 3 expresiones de vocabulario de hitos (milestone, turning point, overcome a challenge, gain experience, Looking back…)."
   ],
   "model_response_en": "I've worked as a freelance translator for the past three years, and I've lived in a smaller coastal town since 2023. Today I enjoy a much healthier schedule, but my life looked very different a few years ago.\n\nThe turning point happened back in 2021. At that time, I worked long hours in an office and felt exhausted every evening. After I took a specialized translation course on weekends, I decided to take a big risk: I saved six months of expenses, left my job, and launched my own service. The first few months were stressful, and I made several pricing mistakes.\n\nSince then, I've overcome those early challenges and gained solid experience with international clients. I've even been to two translation conferences abroad. Looking back, leaving my comfort zone really changed my perspective—and I've felt much more confident ever since.",
   "model_response_es": "Trabajo como traductor independiente desde hace tres años y vivo en una pequeña ciudad costera desde 2023. Hoy disfruto de un horario mucho más saludable, pero mi vida se veía muy distinta hace unos años.\n\nEl punto de inflexión ocurrió allá por 2021. En esa época trabajaba largas jornadas en una oficina y me sentía agotado cada noche. Después de tomar un curso especializado de traducción los fines de semana, decidí asumir un gran riesgo: ahorré seis meses de gastos, dejé mi empleo y lancé mi propio servicio. Los primeros meses fueron estresantes y cometí varios errores al fijar precios.\n\nDesde entonces he superado esos primeros desafíos y he ganado una experiencia sólida con clientes internacionales. Incluso he asistido a dos conferencias de traducción en el extranjero. Visto en retrospectiva, salir de mi zona de confort realmente cambió mi perspectiva y me he sentido mucho más seguro desde entonces.",
   "rubric_self_assessment": [
    "¿Separé claramente mis párrafos (situación actual → evento pasado → aprendizaje)?",
    "¿Usé Present Perfect (y nunca presente simple) para toda duración hasta hoy con for/since?",
    "¿Cambié a Past Simple en cada oración con año o etapa cerrada?",
    "¿Usé correctamente 'been to' (si mencioné viajes ya realizados) y 'experience' sin plural innecesario?",
    "¿Expuse en voz alta durante ~90 segundos cuidando 'for' débil (/fər/) y pausas tras 'Looking back,'?"
   ]
  },
  {
   "section_id": "B1-U01-L05-S06",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de B1-U01 y siguiente paso",
   "summary_points_es": [
    "Ya conectas hitos pasados con tu presente de forma fluida alternando Present Perfect y Past Simple.",
    "Realiza ahora la Evaluación de Unidad B1-U01 antes de pasar a B1-U02 (Perspectivas futuras: contrastes de futuro y cláusulas temporales).",
    "Cualquier error detectado en tus ejercicios pasará a tu Centro de Repaso determinista para consolidarlo a largo plazo."
   ],
   "reflection_prompt_es": "¿Cuál de las 5 reglas de precisión B1 te dio mayor claridad y cuál quieres mantener en seguimiento?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U01-L05-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-02",
     "linked_exercise_id": "B1-U01-L05-EX04",
     "rationale_es": "Corregir '*I've gone to Portugal three times' → 'I've been to Portugal three times'."
    },
    {
     "review_item_id": "REV-B1-U01-L05-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-02",
     "linked_exercise_id": "B1-U01-L05-EX06",
     "rationale_es": "Formación de Present Perfect con el verbo principal 'have' ('I've had')."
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
  and l.unit_id = 'B1-U01'
  and l.current_published_version_id is null;

-- 4. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('B1-U01-L01-EX01', 'B1-U01-L01', 1),
  ('B1-U01-L01-EX02', 'B1-U01-L01', 2),
  ('B1-U01-L01-EX03', 'B1-U01-L01', 3),
  ('B1-U01-L01-EX04', 'B1-U01-L01', 4),
  ('B1-U01-L01-EX05', 'B1-U01-L01', 5),
  ('B1-U01-L01-EX06', 'B1-U01-L01', 6),
  ('B1-U01-L02-EX01', 'B1-U01-L02', 1),
  ('B1-U01-L02-EX02', 'B1-U01-L02', 2),
  ('B1-U01-L02-EX03', 'B1-U01-L02', 3),
  ('B1-U01-L02-EX04', 'B1-U01-L02', 4),
  ('B1-U01-L02-EX05', 'B1-U01-L02', 5),
  ('B1-U01-L02-EX06', 'B1-U01-L02', 6),
  ('B1-U01-L03-EX01', 'B1-U01-L03', 1),
  ('B1-U01-L03-EX02', 'B1-U01-L03', 2),
  ('B1-U01-L03-EX03', 'B1-U01-L03', 3),
  ('B1-U01-L03-EX04', 'B1-U01-L03', 4),
  ('B1-U01-L03-EX05', 'B1-U01-L03', 5),
  ('B1-U01-L03-EX06', 'B1-U01-L03', 6),
  ('B1-U01-L04-EX01', 'B1-U01-L04', 1),
  ('B1-U01-L04-EX02', 'B1-U01-L04', 2),
  ('B1-U01-L04-EX03', 'B1-U01-L04', 3),
  ('B1-U01-L04-EX04', 'B1-U01-L04', 4),
  ('B1-U01-L04-EX05', 'B1-U01-L04', 5),
  ('B1-U01-L04-EX06', 'B1-U01-L04', 6),
  ('B1-U01-L05-EX01', 'B1-U01-L05', 1),
  ('B1-U01-L05-EX02', 'B1-U01-L05', 2),
  ('B1-U01-L05-EX03', 'B1-U01-L05', 3),
  ('B1-U01-L05-EX04', 'B1-U01-L05', 4),
  ('B1-U01-L05-EX05', 'B1-U01-L05', 5),
  ('B1-U01-L05-EX06', 'B1-U01-L05', 6)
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
    '20000000-0000-4000-8000-000000030101'::uuid,
    'B1-U01-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U01-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la opción gramaticalmente correcta según el marcador temporal.",
 "prompt": "My family ___ to Montevideo in 2021, and we really enjoy living here.",
 "options": [
  {
   "id": "a",
   "text": "has relocated"
  },
  {
   "id": "b",
   "text": "relocated"
  },
  {
   "id": "c",
   "text": "have relocated"
  },
  {
   "id": "d",
   "text": "relocates"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030102'::uuid,
    'B1-U01-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U01-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige el par verbal que respeta el cambio de plano temporal.",
 "prompt": "I ___ three major milestones so far this year. The biggest one ___ in March.",
 "options": [
  {
   "id": "a",
   "text": "reached / has happened"
  },
  {
   "id": "b",
   "text": "have reached / happened"
  },
  {
   "id": "c",
   "text": "have reached / has happened"
  },
  {
   "id": "d",
   "text": "reached / happened"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030103'::uuid,
    'B1-U01-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con Present Perfect o Past Simple del verbo entre paréntesis.",
 "prompt": "Fíjate en la expresión 'Over the last few years' (tiempo abierto hasta hoy):",
 "stimulus": "Over the last few years, Elena ___ (overcome) several difficult challenges.",
 "input_hint_es": "Usa el tiempo adecuado para un periodo que continúa hasta hoy (2 palabras).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030104'::uuid,
    'B1-U01-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con Present Perfect o Past Simple según el contexto.",
 "prompt": "El marcador 'Back in 2019' señala un año concreto ya terminado:",
 "stimulus": "Back in 2019, I ___ (leave) my old company and started studying design.",
 "input_hint_es": "Escribe 1 palabra (pasado irregular de 'leave').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030105'::uuid,
    'B1-U01-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U01-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar una experiencia acumulada hasta ahora.",
 "prompt": "Construye la oración en Present Perfect con 'so far':",
 "tokens": [
  "careers",
  "so",
  "switched",
  "twice",
  "far.",
  "I've"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030106'::uuid,
    'B1-U01-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L01' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U01-L01-EX06",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error de tiempo verbal provocado por la fecha cerrada 'in 2020'.",
 "prompt": "Reescribe correctamente la oración en inglés:",
 "stimulus": "I have moved abroad in 2020.",
 "input_hint_es": "Cambia el verbo al tiempo correcto para un año pasado terminado.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030201'::uuid,
    'B1-U01-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U01-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración correcta en inglés para una situación que continúa hoy.",
 "prompt": "Empezaste a trabajar en tu empresa en 2021 y SIGUES trabajando ahí hoy. ¿Cómo lo expresas?",
 "options": [
  {
   "id": "a",
   "text": "I work at this company since 2021."
  },
  {
   "id": "b",
   "text": "I've worked at this company since 2021."
  },
  {
   "id": "c",
   "text": "I've worked at this company for 2021."
  },
  {
   "id": "d",
   "text": "I worked at this company since 2021."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030202'::uuid,
    'B1-U01-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'for' o 'since'.",
 "prompt": "Elige la preposición correcta ante un periodo de duración:",
 "stimulus": "Daniel has lived in Montreal ___ nearly eight years.",
 "input_hint_es": "Escribe 1 palabra: 'for' o 'since'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030203'::uuid,
    'B1-U01-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'for' o 'since'.",
 "prompt": "Elige la palabra correcta antes de una cláusula de inicio en pasado simple:",
 "stimulus": "We haven't seen each other ___ we graduated from university.",
 "input_hint_es": "Escribe 1 palabra: 'for' o 'since'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030204'::uuid,
    'B1-U01-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U01-L02-EX04",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada inicio de oración con el cierre temporal correcto.",
 "prompt": "Conecta inicio ↔ complemento temporal:",
 "left_items": [
  {
   "id": "L1",
   "text": "I've known Sofia"
  },
  {
   "id": "L2",
   "text": "She moved to Lima"
  },
  {
   "id": "L3",
   "text": "We've worked remotely"
  },
  {
   "id": "L4",
   "text": "He left that job"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "in 2020 and stayed in that city for a year."
  },
  {
   "id": "R2",
   "text": "for over ten years; we met in college."
  },
  {
   "id": "R3",
   "text": "two months ago to start his own company."
  },
  {
   "id": "R4",
   "text": "ever since our office closed in 2021."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000030205'::uuid,
    'B1-U01-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U01-L02-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar cuánto tiempo lleva alguien viviendo en Madrid.",
 "prompt": "Forma la pregunta correcta con 'How long':",
 "tokens": [
  "in",
  "have",
  "lived",
  "Madrid?",
  "long",
  "How",
  "you"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030206'::uuid,
    'B1-U01-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U01-L02-EX06",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el calco del español reescribiendo la oración en inglés correcto (sigue conociendo a Carlos hoy).",
 "prompt": "Corrige la oración:",
 "stimulus": "I know Carlos for six years.",
 "input_hint_es": "Usa Present Perfect (puedes usar contracción 'I've' o 'I have').",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030301'::uuid,
    'B1-U01-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U01-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta según si la persona volvió o sigue ausente.",
 "prompt": "Estás conversando con tu compañero en la oficina y quieres contarle que visitaste Canadá tres veces en el pasado. ¿Qué dices?",
 "options": [
  {
   "id": "a",
   "text": "I've gone to Canada three times."
  },
  {
   "id": "b",
   "text": "I've been to Canada three times."
  },
  {
   "id": "c",
   "text": "I'm been to Canada three times."
  },
  {
   "id": "d",
   "text": "I have went to Canada three times."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030302'::uuid,
    'B1-U01-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L03-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'been' o 'gone' según el contexto.",
 "prompt": "El jefe no está en la oficina porque salió al aeropuerto hace media hora:",
 "stimulus": "Sorry, Daniel isn't here right now — he's ___ to the airport to pick up a client.",
 "input_hint_es": "Escribe 1 palabra: 'been' o 'gone'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030303'::uuid,
    'B1-U01-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U01-L03-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar si ella ha visitado Colombia alguna vez.",
 "prompt": "Construye la pregunta experiencial correcta:",
 "tokens": [
  "been",
  "Has",
  "ever",
  "Colombia?",
  "to",
  "she"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030304'::uuid,
    'B1-U01-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U01-L03-EX04",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Completa la pregunta de seguimiento en Past Simple (verbo entre paréntesis).",
 "prompt": "A: I've set up two small businesses so far. / B: Really? When ___ (you / launch) the first one?",
 "stimulus": "When ___ the first one?",
 "input_hint_es": "Escribe 3 palabras (auxiliar + pronombre + verbo base).",
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030305'::uuid,
    'B1-U01-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U01-L03-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error en el uso de 'experience' (experiencia laboral acumulada = incontable).",
 "prompt": "Reescribe la oración corrigiendo el sustantivo:",
 "stimulus": "Marta has seven years of experiences in logistics.",
 "input_hint_es": "Mantén la misma estructura corrigiendo la palabra errónea.",
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030306'::uuid,
    'B1-U01-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U01-L03-EX06",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la pregunta correcta para saber cuánto tiempo vivió alguien en una ciudad donde YA NO vive.",
 "prompt": "Tu colega vivió antes en Japón, pero hoy vive en España. ¿Qué le preguntas sobre su estancia pasada en Japón?",
 "options": [
  {
   "id": "a",
   "text": "How long have you lived in Japan?"
  },
  {
   "id": "b",
   "text": "How long did you live in Japan?"
  },
  {
   "id": "c",
   "text": "How long do you live in Japan?"
  },
  {
   "id": "d",
   "text": "How long have you gone to Japan?"
  }
 ],
 "skill_tags": [
  "grammar",
  "pragmatics"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "hard",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030401'::uuid,
    'B1-U01-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "B1-U01-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la evidencia del perfil de Isabel Mora.",
 "prompt": "¿Qué evento específico provocó el punto de inflexión (turning point) que llevó a Isabel a cambiar de carrera?",
 "options": [
  {
   "id": "a",
   "text": "She lost her stable corporate job in Bogotá in 2020."
  },
  {
   "id": "b",
   "text": "She coordinated a project on recyclable shipping materials and loved it."
  },
  {
   "id": "c",
   "text": "She visited a trade fair in Milan with her logistics team."
  },
  {
   "id": "d",
   "text": "Friends in Valencia invited her to open a studio together."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030402'::uuid,
    'B1-U01-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "B1-U01-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde infiriendo la actitud de Isabel a partir del tercer párrafo.",
 "prompt": "¿Cuál de las siguientes afirmaciones refleja mejor la actitud actual de Isabel sobre haber cambiado de carrera?",
 "options": [
  {
   "id": "a",
   "text": "She wishes she had stayed in logistics because the first year was too exhausting."
  },
  {
   "id": "b",
   "text": "She thinks the change was easy from the very beginning."
  },
  {
   "id": "c",
   "text": "She recognizes it was very difficult, yet she feels deeply satisfied with what she learned."
  },
  {
   "id": "d",
   "text": "She plans to close her studio soon and move back to Bogotá."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030403'::uuid,
    'B1-U01-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "B1-U01-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el perfil de Isabel Mora.",
 "prompt": "Isabel still works in corporate logistics in Bogotá.",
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
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030404'::uuid,
    'B1-U01-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "B1-U01-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el perfil de Isabel Mora.",
 "prompt": "Isabel has worked with more than twenty food brands since 2023.",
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
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030405'::uuid,
    'B1-U01-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U01-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada etapa de la vida de Isabel con el año o periodo correcto según el texto.",
 "prompt": "Relaciona hito ↔ marco temporal:",
 "left_items": [
  {
   "id": "L1",
   "text": "Graduated from university in Bogotá"
  },
  {
   "id": "L2",
   "text": "Coordinated a recyclable materials project"
  },
  {
   "id": "L3",
   "text": "Has lived in Valencia"
  },
  {
   "id": "L4",
   "text": "Launched her sustainable packaging studio"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "since 2021"
  },
  {
   "id": "R2",
   "text": "in 2023"
  },
  {
   "id": "R3",
   "text": "in 2015"
  },
  {
   "id": "R4",
   "text": "in late 2020"
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000030406'::uuid,
    'B1-U01-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L04-EX06",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'been' o 'gone' según lo que dice Kenji en el guion de entrevista (su socio está en Brasil esta semana).",
 "prompt": "Completa la oración basada en el guion de Kenji:",
 "stimulus": "Kenji's business partner isn't in the office this week because he has ___ to Brazil to meet a new client.",
 "input_hint_es": "Escribe 1 palabra: 'been' o 'gone'.",
 "skill_tags": [
  "reading",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030501'::uuid,
    'B1-U01-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U01-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración completamente libre de errores.",
 "prompt": "¿Cuál de las siguientes oraciones está redactada correctamente en inglés B1?",
 "options": [
  {
   "id": "a",
   "text": "I live in Lisbon since four years."
  },
  {
   "id": "b",
   "text": "I've lived in Lisbon since four years."
  },
  {
   "id": "c",
   "text": "I've lived in Lisbon for four years."
  },
  {
   "id": "d",
   "text": "I lived in Lisbon since 2022 and I still live here."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030502'::uuid,
    'B1-U01-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U01-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma verbal correcta de 'take' (Present Perfect o Past Simple).",
 "prompt": "Observa la fecha cerrada 'in 2021' dentro de la segunda cláusula:",
 "stimulus": "I've learned a lot since I ___ (take) that big risk in 2021.",
 "input_hint_es": "Escribe la forma verbal correcta (Present Perfect o Past Simple).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030503'::uuid,
    'B1-U01-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U01-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar desde cuándo conoces a Marta.",
 "prompt": "Construye la oración en Present Perfect con 'since':",
 "tokens": [
  "since",
  "known",
  "2019.",
  "I've",
  "Marta"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030504'::uuid,
    'B1-U01-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U01-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error entre 'gone' y 'been' (el hablante está de vuelta en casa contando sus viajes).",
 "prompt": "Reescribe la oración correctamente:",
 "stimulus": "I've gone to Portugal three times.",
 "input_hint_es": "Sustituye solo el participio incorrecto manteniendo el resto de la oración.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000030505'::uuid,
    'B1-U01-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U01-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada pregunta con la respuesta que respeta el mismo plano temporal y sentido.",
 "prompt": "Conecta pregunta ↔ respuesta natural:",
 "left_items": [
  {
   "id": "L1",
   "text": "Where is Clara right now?"
  },
  {
   "id": "L2",
   "text": "Have you ever been to Mexico?"
  },
  {
   "id": "L3",
   "text": "How long have you lived in Lima?"
  },
  {
   "id": "L4",
   "text": "When did you graduate from college?"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "For six years—ever since I got my current job."
  },
  {
   "id": "R2",
   "text": "Back in 2018, right before I moved abroad."
  },
  {
   "id": "R3",
   "text": "She's gone to the bank; she'll be back in twenty minutes."
  },
  {
   "id": "R4",
   "text": "Yes, twice! I went to Oaxaca last spring."
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000030506'::uuid,
    'B1-U01-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U01-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U01-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Completa la oración combinando el auxiliar y el participio de 'have' (Present Perfect).",
 "prompt": "Indica que todavía tienes el mismo coche desde 2020 (usa 'I've' o 'I have' + participio de 'have'):",
 "stimulus": "___ this car since 2020, and it still runs great.",
 "input_hint_es": "Escribe 2 o 3 palabras (Present Perfect del verbo 'have').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "hard",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  )
on conflict (exercise_id, version_number) do nothing;

insert into public.exercise_answer_keys (exercise_version_id, answer_spec)
values
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "relocated",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Como la oración menciona el año cerrado 'in 2021', exige Past Simple ('relocated').",
 "feedback_incorrect_es": "Fíjate en la fecha cerrada 'in 2021': en inglés nunca usamos Present Perfect con un año pasado específico; la forma correcta es 'relocated'.",
 "feedback_by_distractor": {
  "a": "'has relocated' (Present Perfect) es incompatible con una fecha pasada cerrada ('in 2021').",
  "c": "'have relocated' es Present Perfect y además incompatible con 'in 2021'.",
  "d": "'relocates' es presente simple habitual y no encaja con 'in 2021'."
 },
 "explanation_es": "Regla clave: en cuanto aparece un año pasado cerrado ('in 2021'), usa siempre Past Simple.",
 "example_en": "My family relocated to Montevideo in 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "have reached / happened",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Perfecto! 'so far this year' (año abierto) usa Present Perfect ('have reached'), y 'in March' (mes cerrado) cambia a Past Simple ('happened').",
 "feedback_incorrect_es": "Aplica el cambio de plano: 'so far this year' = tiempo abierto → Present Perfect ('have reached'); 'in March' = mes concreto ya pasado → Past Simple ('happened').",
 "feedback_by_distractor": {
  "a": "Están invertidos: 'so far this year' pide Present Perfect y 'in March' pide Past Simple.",
  "c": "'in March' es un mes pasado específico y no admite Present Perfect ('*has happened in March').",
  "d": "'so far this year' indica que el año aún no termina, por eso pide 'have reached'."
 },
 "explanation_es": "En discurso conectado B1 es constante pasar de Present Perfect ('so far') a Past Simple al dar la fecha concreta ('in March').",
 "example_en": "I have reached three major milestones so far this year. The biggest one happened in March.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "has overcome",
 "accepted_answers": [
  "has overcome",
  "'s overcome"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! 'Over the last few years' abre un periodo hasta hoy (Present Perfect) y el participio de 'overcome' es 'overcome'.",
 "feedback_incorrect_es": "'Over the last few years' requiere Present Perfect con 'Elena' (she): 'has overcome' (recuerda que el participio es 'overcome', no 'overcame').",
 "common_error_feedback": {
  "has overcame": "'overcame' es pasado simple; el participio pasado es 'overcome' → 'has overcome'.",
  "overcame": "'Over the last few years' conecta el pasado reciente con hoy y pide Present Perfect: 'has overcome'.",
  "have overcome": "'Elena' es tercera persona singular (she), por eso usa 'has', no 'have'."
 },
 "explanation_es": "Verbo irregular clave: overcome (base) – overcame (pasado) – overcome (participio).",
 "example_en": "Over the last few years, Elena has overcome several difficult challenges.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L01-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "left",
 "accepted_answers": [
  "left"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'Back in 2019' requiere Past Simple, y el pasado irregular de 'leave' es 'left'.",
 "feedback_incorrect_es": "Como 'Back in 2019' es un año pasado cerrado, necesitas el pasado simple irregular de 'leave': 'left'.",
 "common_error_feedback": {
  "have left": "Con la fecha cerrada 'Back in 2019' usamos Past Simple ('left'), nunca Present Perfect.",
  "leaved": "'leave' es irregular; su pasado simple es 'left'."
 },
 "explanation_es": "La expresión 'Back in [año]' ('Allá por [año]') siempre introduce Past Simple.",
 "example_en": "Back in 2019, I left my old company and started studying design.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I've switched careers twice so far.",
 "expected_token_order": [
  "I've",
  "switched",
  "careers",
  "twice",
  "so",
  "far."
 ],
 "accepted_answers": [
  "I've switched careers twice so far."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Orden natural: 'I've switched careers twice so far.'.",
 "feedback_incorrect_es": "Revisa el orden: sujeto+auxiliar ('I've') + participio ('switched') + objeto ('careers') + frecuencia ('twice') + marcador abierto ('so far.').",
 "explanation_es": "'so far' ('hasta ahora') suele colocarse al final (o al principio con coma) de oraciones en Present Perfect.",
 "example_en": "I've switched careers twice so far, and I'm glad I did.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "I moved abroad in 2020.",
 "accepted_answers": [
  "I moved abroad in 2020."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Perfecto! Eliminaste 'have' porque 'in 2020' exige Past Simple: 'I moved abroad in 2020.'.",
 "feedback_incorrect_es": "La fecha cerrada 'in 2020' no permite 'have moved'; la corrección en Past Simple es 'I moved abroad in 2020.'.",
 "explanation_es": "Siempre que especifiques un año pasado terminado ('in 2020'), el inglés exige Past Simple.",
 "example_en": "I moved abroad in 2020, and I've lived here ever since.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I've worked at this company since 2021.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Como sigue vigente hoy, exige Present Perfect ('I've worked') + 'since' antes del año inicial ('2021').",
 "feedback_incorrect_es": "Para una acción que empezó en 2021 y continúa hoy, usa Present Perfect ('I've worked') + 'since' (punto de inicio).",
 "feedback_by_distractor": {
  "a": "Calco clásico del español ('Trabajo desde 2021'): en inglés nunca se usa presente simple con 'since 2021'.",
  "c": "'2021' es un punto de inicio, no una cantidad de años; necesita 'since', no 'for'.",
  "d": "Past Simple ('worked') no se combina con 'since 2021' para un empleo actual."
 },
 "explanation_es": "Estado o trabajo que empezó en el pasado y continúa hoy = Present Perfect + since (punto inicial) o for (duración).",
 "example_en": "I've worked at this company since 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "for",
 "accepted_answers": [
  "for"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! 'nearly eight years' es una cantidad de tiempo (duración), así que lleva 'for'.",
 "feedback_incorrect_es": "'nearly eight years' indica duración (cuánto tiempo), por lo que requiere 'for', no 'since'.",
 "common_error_feedback": {
  "since": "'since' solo introduce el punto exacto de inicio (ej. 'since 2018'), nunca una cantidad de años ('for eight years')."
 },
 "explanation_es": "Regla rápida: si puedes responder '¿cuánto tiempo?', usa 'for'; si respondes '¿desde cuándo?', usa 'since'.",
 "example_en": "Daniel has lived in Montreal for nearly eight years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "since",
 "accepted_answers": [
  "since"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'we graduated from university' es el punto exacto de partida (en pasado simple), así que lleva 'since'.",
 "feedback_incorrect_es": "Cuando le sigue un evento pasado que marca el punto de inicio ('we graduated'), usamos 'since'.",
 "common_error_feedback": {
  "for": "'for' nunca va seguido de una cláusula con verbo ('we graduated'); ahí siempre usamos 'since'."
 },
 "explanation_es": "'since' funciona como preposición ('since 2020') y también como conjunción seguida de Past Simple ('since we graduated').",
 "example_en": "We haven't seen each other since we graduated from university.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R2",
  "L2": "R1",
  "L3": "R4",
  "L4": "R3"
 },
 "feedback_correct_es": "¡Excelente! Emparejaste con precisión tanto la coherencia temporal (Present Perfect vs Past Simple) como el significado.",
 "feedback_incorrect_es": "Revisa cada pareja: I've known Sofia → for over ten years…; She moved to Lima → in 2020 and stayed in that city…; We've worked remotely → ever since our office closed…; He left that job → two months ago….",
 "explanation_es": "Combinar la pista gramatical (tiempo verbal) con la pista semántica (persona/ciudad/oficina/trabajo) garantiza precisión B1.",
 "example_en": "We've worked remotely ever since our office closed in 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "How long have you lived in Madrid?",
 "expected_token_order": [
  "How",
  "long",
  "have",
  "you",
  "lived",
  "in",
  "Madrid?"
 ],
 "accepted_answers": [
  "How long have you lived in Madrid?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Estructura estándar para duración vigente: 'How long + have + sujeto + participio…?'.",
 "feedback_incorrect_es": "Orden correcto de pregunta de duración en Present Perfect: 'How long' + 'have' + 'you' + 'lived' + 'in Madrid?'.",
 "explanation_es": "'How long have you lived…?' presupone que la persona todavía vive en Madrid hoy.",
 "example_en": "How long have you lived in Madrid? — For three years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "I've known Carlos for six years.",
 "accepted_answers": [
  "I've known Carlos for six years.",
  "I have known Carlos for six years."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Corregiste el presente simple por Present Perfect ('I've known' / 'I have known').",
 "feedback_incorrect_es": "Como conoces a Carlos desde hace seis años y lo sigues conociendo hoy, debes usar Present Perfect: 'I've known Carlos for six years.'.",
 "common_error_feedback": {
  "i've knew carlos for six years": "'knew' es pasado simple; el participio pasado de 'know' es 'known' → 'I've known'.",
  "i have been knowing carlos for six years": "'know' es un verbo de estado y no se usa en forma continua ('*knowing'); usa 'I've known'."
 },
 "explanation_es": "Con verbos de estado como 'know', 'have' y 'be', usa siempre Present Perfect simple ('I've known', nunca presente ni continuo).",
 "example_en": "I've known Carlos for six years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I've been to Canada three times.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Como ya volviste de esos viajes y cuentas tu experiencia, siempre se usa 'been to'.",
 "feedback_incorrect_es": "Para visitas completadas (fuiste y regresaste), en inglés usamos 'been to': 'I've been to Canada three times.'.",
 "feedback_by_distractor": {
  "a": "'gone to' implica que todavía estás allá; no tiene sentido decirle '*I've gone to Canada three times' a alguien frente a ti.",
  "c": "El auxiliar del Present Perfect en inglés es siempre 'have/has', nunca 'be' ('*I'm been').",
  "d": "Tras 'have' va el participio ('been'), nunca el pasado simple ('*have went')."
 },
 "explanation_es": "Experiencia de viaje de ida y vuelta = 'have/has been to [lugar]'.",
 "example_en": "I've been to Canada three times.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "gone",
 "accepted_answers": [
  "gone"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Como Daniel NO está aquí ahora porque salió al aeropuerto, usamos 'gone' ('he's gone to the airport').",
 "feedback_incorrect_es": "Fíjate en la pista 'Daniel isn't here right now': cuando alguien se fue y aún no vuelve, usamos 'gone'.",
 "common_error_feedback": {
  "been": "'been' significaría que ya regresó del aeropuerto; como todavía está ausente, corresponde 'gone'."
 },
 "explanation_es": "Contraste clave: 'He's gone to the airport' (sigue allá) vs. 'He's been to the airport' (ya volvió).",
 "example_en": "Daniel isn't here right now — he's gone to the airport.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Has she ever been to Colombia?",
 "expected_token_order": [
  "Has",
  "she",
  "ever",
  "been",
  "to",
  "Colombia?"
 ],
 "accepted_answers": [
  "Has she ever been to Colombia?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Orden exacto: 'Has' + sujeto ('she') + 'ever' + participio ('been') + 'to Colombia?'.",
 "feedback_incorrect_es": "En preguntas experienciales, 'ever' va justo antes del participio: 'Has she ever been to Colombia?'.",
 "explanation_es": "Recuerda que tras 'been' con destino de viaje se usa 'to' ('been to Colombia'), no 'in' (a menos que expreses duración).",
 "example_en": "Has she ever been to Colombia? — Yes, she went to Medellín last year.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "did you launch",
 "accepted_answers": [
  "did you launch"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Tras 'When' preguntando por un hecho pasado concreto usamos Past Simple: 'When did you launch…?'.",
 "feedback_incorrect_es": "'When' pregunta por un momento específico del pasado, así que requiere Past Simple: 'did you launch'.",
 "common_error_feedback": {
  "have you launched": "Nunca usamos Present Perfect en preguntas con 'When…?' sobre hechos pasados; cambia a Past Simple ('When did you launch…?').",
  "did you launched": "Tras 'did' el verbo principal vuelve a su forma base ('launch', sin '-ed')."
 },
 "explanation_es": "Las preguntas de seguimiento con 'When…?' siempre usan Past Simple ('When did you…?').",
 "example_en": "When did you launch the first one? — Back in 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "Marta has seven years of experience in logistics.",
 "accepted_answers": [
  "Marta has seven years of experience in logistics."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! Eliminaste la '-s' porque la experiencia laboral acumulada es incontable: 'seven years of experience'.",
 "feedback_incorrect_es": "Cuando 'experience' significa experiencia laboral/práctica acumulada es incontable (sin '-s'): 'Marta has seven years of experience in logistics.'.",
 "explanation_es": "Incontable = experiencia profesional ('years of experience'); contable = vivencias concretas ('unforgettable experiences').",
 "example_en": "Marta has seven years of experience in logistics.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "How long did you live in Japan?",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Como tu colega YA NO vive en Japón, la etapa está cerrada y exige Past Simple ('How long did you live…?').",
 "feedback_incorrect_es": "Presta atención al contexto: ya NO vive en Japón (etapa terminada), por eso preguntamos en Past Simple: 'How long did you live in Japan?'.",
 "feedback_by_distractor": {
  "a": "'How long have you lived in Japan?' significaría que todavía vive en Japón hoy.",
  "c": "'How long do you live…?' es incorrecto en inglés tanto para el pasado como para duración vigente.",
  "d": "Además de usar Present Perfect, 'gone to' no se usa con 'How long' para residencia."
 },
 "explanation_es": "Distinción esencial en B1: 'How long have you lived…?' (aún vive allí) vs. 'How long did you live…?' (ya se mudó).",
 "example_en": "How long did you live in Japan? — For three years, before I moved to Spain.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "She coordinated a project on recyclable shipping materials and loved it.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Perfil de Isabel (párrafo 2): \"The turning point came in late 2020, when her company asked her to coordinate a project on recyclable shipping materials. She enjoyed that task so much that she decided to take a big risk…\"",
 "feedback_correct_es": "¡Correcto! El segundo párrafo señala explícitamente ese proyecto de materiales reciclables como su 'turning point'.",
 "feedback_incorrect_es": "Vuelve al inicio del segundo párrafo ('The turning point came in late 2020…'): ahí describe el proyecto que detonó su decisión.",
 "feedback_by_distractor": {
  "a": "No perdió su empleo: ella misma dejó su puesto estable ('left her corporate role').",
  "c": "Fue a ferias en Milán y Berlín DESPUÉS de abrir su estudio en 2023, no antes.",
  "d": "El texto dice expresamente que no conocía a nadie al llegar a Valencia ('didn't know anyone in Valencia')."
 },
 "explanation_es": "Localizar marcadores explícitos como 'The turning point came…' te guía directo a la causa principal en textos B1.",
 "example_en": "Coordinating a recyclable materials project was the turning point in her career.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "She recognizes it was very difficult, yet she feels deeply satisfied with what she learned.",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Perfil de Isabel (párrafo 3): \"she admits that switching careers was the hardest decision she has ever made—but she hasn't regretted it for a single day. ... 'I've learned more in the last three years than in the previous decade.'\"",
 "feedback_correct_es": "¡Excelente inferencia! Reconoce la dificultad ('the hardest decision'), pero no se arrepiente ni un día y valora enormemente su aprendizaje.",
 "feedback_incorrect_es": "Relee las últimas tres líneas del perfil: Isabel admite que fue durísimo, pero dice que no se ha arrepentido ni un solo día y que aprendió más que en la década anterior.",
 "feedback_by_distractor": {
  "a": "Dice lo contrario: 'she hasn't regretted it for a single day'.",
  "b": "El texto aclara que el primer año fue 'far from easy' y 'exhausting'.",
  "d": "El texto no menciona ningún plan de cerrar el estudio ni de volver a Bogotá."
 },
 "explanation_es": "En comprensión B1, inferir actitudes consiste en unir dos pistas textuales (dificultad + cero arrepentimiento/alto aprendizaje).",
 "example_en": "She admits it was difficult, yet she hasn't regretted it for a single day.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Perfil de Isabel (párrafos 1–2): \"she worked in corporate logistics for five years… left her corporate role, and relocated to Spain…\"",
 "feedback_correct_es": "¡Correcto! Es Falso: el Past Simple ('worked… for five years') y 'left her corporate role' confirman que esa etapa terminó.",
 "feedback_incorrect_es": "Fíjate en el tiempo verbal: 'worked in corporate logistics for five years' está en Past Simple (etapa cerrada) y hoy dirige su estudio en Valencia.",
 "explanation_es": "El Past Simple con 'for five years' señala una duración terminada en el pasado, nunca una situación vigente.",
 "example_en": "She worked in logistics for five years, but now she runs a design studio.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Perfil de Isabel (párrafo 3): \"Since she launched her studio in 2023, Isabel has collaborated with more than twenty food brands across Europe and Latin America.\"",
 "feedback_correct_es": "¡Exacto! Es Verdadero: el tercer párrafo confirma que desde 2023 ha colaborado con más de veinte marcas alimentarias.",
 "feedback_incorrect_es": "Revisa el inicio del tercer párrafo: 'collaborated with' equivale a 'worked with', confirmando que es Verdadero.",
 "explanation_es": "En lectura B1 es frecuente que las preguntas parafraseen vocabulario del texto ('collaborated with' ↔ 'worked with').",
 "example_en": "Since 2023, she has collaborated with more than twenty food brands.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "evidence_span": "2015: graduated in Bogotá; late 2020: recyclable materials project; since 2021: has lived in Valencia; 2023: launched her studio.",
 "feedback_correct_es": "¡Perfecto! Reconstruiste toda la cronología del perfil de Isabel distinguiendo fechas cerradas ('in') y vigencia ('since').",
 "feedback_incorrect_es": "Cronología exacta: graduated → in 2015; recyclable materials project → in late 2020; has lived in Valencia → since 2021; launched studio → in 2023.",
 "explanation_es": "Nota cómo solo el ítem en Present Perfect ('Has lived in Valencia') enlaza con 'since 2021'.",
 "example_en": "She graduated in 2015, relocated in 2021, and launched her studio in 2023.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "gone",
 "accepted_answers": [
  "gone"
 ],
 "evidence_span": "Guion de entrevista con Kenji: \"my business partner has gone to Brazil this week to meet a new client there.\"",
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Como su socio NO está en la oficina esta semana (sigue en Brasil), usamos 'gone'.",
 "feedback_incorrect_es": "Fíjate en la pista 'isn't in the office this week' y en el guion de Kenji: corresponde 'gone' porque aún no regresa.",
 "common_error_feedback": {
  "been": "'been' indicaría que ya volvió de Brasil; aquí sigue ausente esta semana → 'gone'."
 },
 "explanation_es": "Usa 'has gone to' siempre que la persona siga todavía en el destino.",
 "example_en": "My business partner has gone to Brazil this week.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I've lived in Lisbon for four years.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! Present Perfect ('I've lived') + 'for' ante la cantidad de tiempo ('four years').",
 "feedback_incorrect_es": "Para duración hasta hoy usa Present Perfect + 'for' antes de un periodo ('for four years').",
 "feedback_by_distractor": {
  "a": "Doble error: presente simple ('live') y 'since' antes de una duración ('four years').",
  "b": "'four years' es una duración (requiere 'for'), no un punto de inicio ('since').",
  "d": "Past Simple ('lived') contradice 'since 2022 and I still live here'; debe ser 'I've lived'."
 },
 "explanation_es": "Combinación ganadora: Present Perfect + for + duración ('I've lived in Lisbon for four years.').",
 "example_en": "I've lived in Lisbon for four years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L05-EX02' and ev.version_number = 1),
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
 "feedback_correct_es": "¡Muy bien! Tras 'since' (y con la fecha cerrada 'in 2021'), el evento inicial va en Past Simple: 'took'.",
 "feedback_incorrect_es": "La cláusula que sigue a 'since' marca un hecho pasado puntual ('in 2021') y siempre va en Past Simple: 'took'.",
 "common_error_feedback": {
  "have taken": "La primera cláusula ya está en Present Perfect ('I've learned'); la cláusula tras 'since' con 'in 2021' lleva Past Simple ('took').",
  "taken": "'taken' es participio; aquí necesitas el pasado simple 'took'."
 },
 "explanation_es": "Patrón B1 muy frecuente: [Present Perfect] + since + [Past Simple] ('I've learned a lot since I took that risk').",
 "example_en": "I've learned a lot since I took that big risk in 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I've known Marta since 2019.",
 "expected_token_order": [
  "I've",
  "known",
  "Marta",
  "since",
  "2019."
 ],
 "accepted_answers": [
  "I've known Marta since 2019."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'I've known Marta since 2019.' combina Present Perfect con punto de inicio 'since 2019'.",
 "feedback_incorrect_es": "Orden exacto: 'I've' + 'known' + 'Marta' + 'since' + '2019.'.",
 "explanation_es": "Con 'know' para amistades vigentes desde un año concreto usamos siempre 'have/has known … since [año]'.",
 "example_en": "I've known Marta since 2019.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "I've been to Portugal three times.",
 "accepted_answers": [
  "I've been to Portugal three times.",
  "I have been to Portugal three times."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Perfecto! Sustituiste 'gone' por 'been': 'I've been to Portugal three times.'.",
 "feedback_incorrect_es": "Para visitas ya terminadas en el pasado (fuiste y regresaste), cambia 'gone' por 'been': 'I've been to Portugal three times.'.",
 "explanation_es": "Solo usamos 'been to' para contar cuántas veces hemos visitado un lugar.",
 "example_en": "I've been to Portugal three times.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Conectaste cada plano temporal ('Where is…' → gone; 'Have you ever…' → twice + went; 'How long…' → for six years; 'When did…' → back in 2018).",
 "feedback_incorrect_es": "Revisa cada pareja: Where is Clara…? → She's gone to the bank…; Have you ever been to Mexico? → Yes, twice! I went…; How long have you lived in Lima? → For six years…; When did you graduate? → Back in 2018….",
 "explanation_es": "Dominar estas 4 parejas pregunta-respuesta cubre el núcleo interactivo completo de B1-U01.",
 "example_en": "How long have you lived in Lima? — For six years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U01-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "I've had",
 "accepted_answers": [
  "I've had",
  "I have had"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Brillante! 'I've had' (o 'I have had') combina el auxiliar 'have' con el participio pasado 'had'.",
 "feedback_incorrect_es": "Para decir que tienes el coche desde 2020 y aún lo tienes, necesitas Present Perfect de 'have': 'I've had' o 'I have had'.",
 "common_error_feedback": {
  "i have": "'I have this car since 2020' es un calco del presente español; falta el participio 'had' → 'I've had'.",
  "i had": "'I had' (Past Simple) significaría que ya NO tienes el coche."
 },
 "explanation_es": "No temas juntar 'have' + 'had' ('I've had'): el primero es el auxiliar del Present Perfect y el segundo es el verbo principal 'tener'.",
 "example_en": "I've had this car since 2020, and it still runs great.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 5. Prerrequisitos intra-unidad (4 enlaces; B1-U01-L01 abierta de entrada en piloto)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('B1-U01-L02', 'B1-U01-L01'),
  ('B1-U01-L03', 'B1-U01-L02'),
  ('B1-U01-L04', 'B1-U01-L03'),
  ('B1-U01-L05', 'B1-U01-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 6. Banco de Smart Review de B1-U01 (9 ítems publicados)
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
    'REV-B1-U01-L01-01',
    'B1-U01',
    'B1-U01-L01',
    'grammar_concept',
    'GRM-B1-01',
    'B1-U01-L01-EX02',
    'Contraste Present Perfect y Past Simple en contexto',
    'Cambio de plano Present Perfect (''so far'') → Past Simple (''in March'').',
    'published'
  ),
  (
    'REV-B1-U01-L01-02',
    'B1-U01',
    'B1-U01-L01',
    'grammar_concept',
    'GRM-B1-01',
    'B1-U01-L01-EX06',
    'Tiempo verbal con fechas pasadas cerradas',
    'Corregir el error típico ''*I have moved in 2020'' → ''I moved in 2020''.',
    'published'
  ),
  (
    'REV-B1-U01-L02-01',
    'B1-U01',
    'B1-U01-L02',
    'grammar_concept',
    'GRM-B1-02',
    'B1-U01-L02-EX01',
    'Acciones que continúan hasta hoy con since',
    'Evitar el calco ''*I work here since 2021'' → ''I''ve worked here since 2021''.',
    'published'
  ),
  (
    'REV-B1-U01-L02-02',
    'B1-U01',
    'B1-U01-L02',
    'grammar_concept',
    'GRM-B1-02',
    'B1-U01-L02-EX06',
    'Estados vigentes hasta el presente con for',
    'Transformar estado vigente de presente simple a Present Perfect con ''for''.',
    'published'
  ),
  (
    'REV-B1-U01-L03-01',
    'B1-U01',
    'B1-U01-L03',
    'grammar_concept',
    'GRM-B1-02',
    'B1-U01-L03-EX01',
    'Diferencia de uso entre been to y gone to',
    'Distinción crítica ''been to'' vs ''gone to'' para visitas completadas.',
    'published'
  ),
  (
    'REV-B1-U01-L03-02',
    'B1-U01',
    'B1-U01-L03',
    'grammar_concept',
    'GRM-B1-01',
    'B1-U01-L03-EX06',
    'Preguntas de duración con How long en pasado y presente',
    'Contraste pragmático ''How long have you…?'' vs ''How long did you…?''.',
    'published'
  ),
  (
    'REV-B1-U01-L04-01',
    'B1-U01',
    'B1-U01-L04',
    'grammar_concept',
    'GRM-B1-02',
    'B1-U01-L04-EX06',
    'Uso de been y gone en comprensión de guion',
    'Reforzar ''has gone to'' cuando alguien está todavía en otro lugar.',
    'published'
  ),
  (
    'REV-B1-U01-L05-01',
    'B1-U01',
    'B1-U01-L05',
    'grammar_concept',
    'GRM-B1-02',
    'B1-U01-L05-EX04',
    'Corrección de viajes completados: been to frente a gone to',
    'Corregir ''*I''ve gone to Portugal three times'' → ''I''ve been to Portugal three times''.',
    'published'
  ),
  (
    'REV-B1-U01-L05-02',
    'B1-U01',
    'B1-U01-L05',
    'grammar_concept',
    'GRM-B1-02',
    'B1-U01-L05-EX06',
    'Present Perfect con el verbo principal have',
    'Formación de Present Perfect con el verbo principal ''have'' (''I''ve had'').',
    'published'
  )
on conflict (id) do nothing;

-- 7. Evaluación de unidad B1-U01-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'B1-U01-ASSESS',
  'B1-U01',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000030101'::uuid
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
      '30000000-0000-4000-8000-000000030101'::uuid,
      'B1-U01-ASSESS',
      1,
      'draft',
      'Unit Assessment B1-U01 — Life Experiences',
      'Evaluación de Unidad B1-U01 — Experiencias de vida',
      80,
      15,
      $json${
 "outcomes_assessed": [
  "B1-U01-OUT-01",
  "B1-U01-OUT-02",
  "B1-U01-OUT-03",
  "B1-U01-OUT-04"
 ],
 "skills_assessed": [
  "grammar_in_connected_context",
  "vocabulary_and_usage_precision",
  "sentence_building",
  "reading_comprehension_and_inference",
  "guided_writing_self_assessed"
 ],
 "objective_item_count": 10,
 "total_objective_points": 10,
 "pass_threshold_percent": 80,
 "pass_threshold_note": "HIPÓTESIS CONFIGURABLE DEL PRODUCTO (8/10 = 80 %): no constituye un estándar oficial CEFR y debe calibrarse con datos del piloto.",
 "estimated_minutes": 15,
 "time_limit_enforced": false,
 "retry_policy": "Ilimitado; se conserva el historial completo de intentos con marca temporal y versión de contenido.",
 "security_policy": "Claves aisladas exclusivamente en 'server_only_answer_keys'; validación y puntaje calculados únicamente en servidor/RPC.",
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora (detalle e inferencia básica) y precisión gramatical/léxica de B1-U01 mediante ítems objetivos. La tarea de escritura/exposición oral incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "Five Years After Moving Abroad",
 "passage_en": "Tomas Vega has lived in Dublin since 2021, when he accepted a software engineering role there. Before he relocated from Santiago, he worked at a local bank for four years and never imagined leaving Chile. The transition wasn't smooth at first: during his first winter, he missed his family and struggled with the fast local accent. However, he joined a running club in early 2022 and has built a strong circle of friends ever since. So far, he has been to six European countries for work and leisure. This week he isn't at his apartment—he has gone to London for a three-day tech summit. Looking back, Tomas says the move was the most rewarding experience of his life.",
 "word_count": 118
}$json$::jsonb,
      $json${
 "task_id": "B1-U01-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "B1-U01-OUT-01",
  "B1-U01-OUT-02",
  "B1-U01-OUT-03",
  "B1-U01-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta un perfil personal conectado de 130–160 palabras sobre un cambio o logro relevante en tu vida (o el de un personaje), alternando Present Perfect (duración y logros acumulados) y Past Simple (hechos cerrados), e incluyendo una reflexión final con 'Looking back…'.",
 "model_answer_en": "I've worked as a UX researcher for the past four years, and I've lived in Barcelona since 2022. Before that, I studied psychology in Buenos Aires and worked in human resources for three years. The turning point in my career came in 2021, when a friend asked me to help test a mobile app. I enjoyed interviewing users so much that I completed a certification and applied for roles abroad. Moving to Spain was challenging at first, and I overcame several moments of self-doubt during my first year. Since then, I've collaborated with teams across four countries and been to international design summits in Berlin and Amsterdam. Looking back, switching careers was the best risk I've ever taken, and I've gained invaluable experience ever since.",
 "self_assessment_rubric_es": [
  "Estructura coherente conectando situación presente, punto de inflexión pasado y reflexión final.",
  "Contraste exacto entre Present Perfect (for/since, logros acumulados) y Past Simple (fechas/etapas cerradas).",
  "Uso preciso de 'been to' vs 'gone to' y de 'experience' (contable vs incontable).",
  "Vocabulario propio de nivel B1 (milestone, turning point, overcome, relocate, Looking back…)."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems objetivos de B1-U01-ASSESS (0 claves privadas)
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
        '40000000-0000-4000-8000-000000030101'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q01',
        1,
        'multiple_choice',
        'B1-U01-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "B1-U01-OUT-01",
 "instruction_es": "Elige la combinación verbal correcta según los marcos temporales.",
 "prompt": "So far this year, our team ___ three apps. We ___ the first one in February.",
 "options": [
  {
   "id": "a",
   "text": "launched / have released"
  },
  {
   "id": "b",
   "text": "has launched / released"
  },
  {
   "id": "c",
   "text": "has launched / has released"
  },
  {
   "id": "d",
   "text": "launched / released"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030102'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q02',
        2,
        'multiple_choice',
        'B1-U01-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "B1-U01-OUT-02",
 "instruction_es": "Selecciona la oración gramaticalmente correcta.",
 "prompt": "¿Cuál de estas oraciones expresa correctamente que Sofía sigue viviendo en Quito hoy?",
 "options": [
  {
   "id": "a",
   "text": "Sofia lives in Quito since 2019."
  },
  {
   "id": "b",
   "text": "Sofia has lived in Quito for 2019."
  },
  {
   "id": "c",
   "text": "Sofia has lived in Quito since 2019."
  },
  {
   "id": "d",
   "text": "Sofia lived in Quito since 2019."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030103'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q03',
        3,
        'multiple_choice',
        'B1-U01-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "B1-U01-OUT-03",
 "instruction_es": "Elige la oración correcta en uso de 'been/gone' y 'experience'.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "I've gone to Japan twice, and I have five years of experiences in design."
  },
  {
   "id": "b",
   "text": "I've been to Japan twice, and I have five years of experience in design."
  },
  {
   "id": "c",
   "text": "I've been to Japan twice, and I have five years of experiences in design."
  },
  {
   "id": "d",
   "text": "I've gone to Japan twice, and I have an experience of five years in design."
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030104'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'B1-U01-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U01-OUT-02",
 "instruction_es": "Completa con 'for' o 'since'.",
 "prompt": "Completa con la palabra correcta antes del periodo de duración:",
 "stimulus": "They have known each other ___ more than a decade.",
 "input_hint_es": "Escribe 1 palabra: 'for' o 'since'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030105'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'B1-U01-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U01-OUT-01",
 "instruction_es": "Completa con la forma verbal correcta de 'graduate' según el año cerrado.",
 "prompt": "Escribe el verbo en el tiempo adecuado para 'in 2017':",
 "stimulus": "Ana ___ (graduate) from university in 2017 and moved to Madrid a year later.",
 "input_hint_es": "Escribe 1 palabra (forma verbal correcta).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030106'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'B1-U01-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U01-OUT-03",
 "instruction_es": "Completa con 'been' o 'gone' según la situación descrita.",
 "prompt": "Elena ya volvió de vacaciones y te está mostrando sus fotos ahora mismo:",
 "stimulus": "Elena has just ___ to Costa Rica—look at the amazing photos she took!",
 "input_hint_es": "Escribe 1 palabra: 'been' o 'gone'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030107'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q07',
        7,
        'word_ordering',
        'B1-U01-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "B1-U01-OUT-02",
 "instruction_es": "Ordena las palabras para preguntar cuánto tiempo lleva alguien trabajando aquí.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "worked",
  "How",
  "here?",
  "you",
  "have",
  "long"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030108'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q08',
        8,
        'word_ordering',
        'B1-U01-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "B1-U01-OUT-03",
 "instruction_es": "Ordena las palabras para indicar que ella se fue a una conferencia y aún no ha regresado.",
 "prompt": "Construye la oración en Present Perfect:",
 "tokens": [
  "gone",
  "conference.",
  "a",
  "She's",
  "to"
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030109'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q09',
        9,
        'reading_comprehension',
        'B1-U01-OUT-04',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "B1-U01-OUT-04",
 "instruction_es": "Responde según el texto 'Five Years After Moving Abroad'.",
 "prompt": "¿Dónde se encuentra Tomás Vega esta semana según la lectura?",
 "options": [
  {
   "id": "a",
   "text": "In Santiago, visiting his former colleagues at the bank."
  },
  {
   "id": "b",
   "text": "At his apartment in Dublin, preparing for a marathon."
  },
  {
   "id": "c",
   "text": "In London, attending a three-day tech summit."
  },
  {
   "id": "d",
   "text": "Traveling across six European countries on vacation."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030110'::uuid,
        '30000000-0000-4000-8000-000000030101'::uuid,
        'B1-U01-ASSESS-Q10',
        10,
        'true_false',
        'B1-U01-OUT-04',
        1,
        $json${
 "exercise_id": "B1-U01-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "B1-U01-OUT-04",
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el texto 'Five Years After Moving Abroad'.",
 "prompt": "Tomas still works at a local bank in Santiago.",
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
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-01"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      );

    -- Insertar las 10 claves aisladas de B1-U01-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000030101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "has launched / released",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! 'So far this year' (marco abierto) lleva 'has launched' y 'in February' (mes cerrado) cambia a 'released'.",
 "feedback_incorrect_es": "Aplica el contraste de marcos: 'So far this year' → Present Perfect ('has launched'); 'in February' → Past Simple ('released').",
 "feedback_by_distractor": {
  "a": "Están al revés: 'in February' no admite Present Perfect y 'So far this year' pide Present Perfect.",
  "c": "'in February' es un mes pasado específico y exige Past Simple ('released').",
  "d": "'So far this year' indica un año en curso que pide Present Perfect ('has launched')."
 },
 "explanation_es": "En inglés US, los sustantivos colectivos como 'our team' suelen concordar en singular ('has launched').",
 "example_en": "So far this year, our team has launched three apps. We released the first one in February.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "Sofia has lived in Quito since 2019.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! Present Perfect ('has lived') + 'since' antes del año de inicio ('2019').",
 "feedback_incorrect_es": "Para expresar que sigue viviendo allí desde 2019 necesitas Present Perfect + 'since': 'Sofia has lived in Quito since 2019.'.",
 "feedback_by_distractor": {
  "a": "No se usa presente simple ('lives') con 'since 2019'.",
  "b": "'2019' es un punto de inicio (usa 'since'), no una cantidad de años ('for').",
  "d": "Past Simple ('lived') no se combina con 'since 2019' para un estado que sigue vigente."
 },
 "explanation_es": "Present Perfect + since + año = comenzó en ese año y continúa hoy.",
 "example_en": "Sofia has lived in Quito since 2019.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I've been to Japan twice, and I have five years of experience in design.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Excelente! 'been to' para visitas completadas y 'experience' incontable (sin '-s') para trayectoria laboral.",
 "feedback_incorrect_es": "Verifica ambos puntos: visitas ya realizadas usan 'been to', y años de experiencia laboral usan 'experience' sin '-s'.",
 "feedback_by_distractor": {
  "a": "Fallan ambos: 'gone to' y 'experiences' en plural.",
  "c": "'been to' es correcto, pero 'five years of experiences' es incorrecto (incontable: 'experience').",
  "d": "Fallan ambos: 'gone to' y '*an experience of five years'."
 },
 "explanation_es": "Recuerda: 'been to' (ida y vuelta) + 'experience' incontable para experiencia profesional.",
 "example_en": "I've been to Japan twice, and I have five years of experience in design.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "for",
 "accepted_answers": [
  "for"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'more than a decade' es una duración (cantidad de tiempo), por eso lleva 'for'.",
 "feedback_incorrect_es": "Como 'more than a decade' expresa cuánto tiempo dura la amistad, la palabra correcta es 'for'.",
 "common_error_feedback": {
  "since": "'since' requiere un punto de partida concreto (ej. 'since 2015'), no una duración como 'more than a decade'."
 },
 "explanation_es": "'for' acompaña siempre a periodos de tiempo ('for a decade', 'for six months').",
 "example_en": "They have known each other for more than a decade.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "graduated",
 "accepted_answers": [
  "graduated"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Con el año cerrado 'in 2017' usamos Past Simple: 'graduated'.",
 "feedback_incorrect_es": "La fecha específica 'in 2017' exige Past Simple: 'graduated' (verbo regular terminado en -e → + -d).",
 "common_error_feedback": {
  "has graduated": "No uses Present Perfect con un año pasado específico ('in 2017'): usa 'graduated'."
 },
 "explanation_es": "Todo hito anclado en un año pasado cerrado va en Past Simple.",
 "example_en": "Ana graduated from university in 2017.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "been",
 "accepted_answers": [
  "been"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Como Elena ya regresó y está mostrando sus fotos ahora mismo, usamos 'been'.",
 "feedback_incorrect_es": "Elena ya volvió del viaje (te está enseñando las fotos), así que el participio correcto es 'been'.",
 "common_error_feedback": {
  "gone": "'gone' significaría que Elena todavía está en Costa Rica y no ha vuelto."
 },
 "explanation_es": "Cuando alguien acaba de volver de un viaje, usamos 'has just been to…'.",
 "example_en": "Elena has just been to Costa Rica—look at her photos!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "How long have you worked here?",
 "expected_token_order": [
  "How",
  "long",
  "have",
  "you",
  "worked",
  "here?"
 ],
 "accepted_answers": [
  "How long have you worked here?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'How long have you worked here?' tiene el orden exacto de pregunta de duración en Present Perfect.",
 "feedback_incorrect_es": "El orden correcto es: 'How long' + 'have' + 'you' + 'worked' + 'here?'.",
 "explanation_es": "Preguntar duración vigente: 'How long + have/has + sujeto + participio…?'.",
 "example_en": "How long have you worked here? — Since last September.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "She's gone to a conference.",
 "expected_token_order": [
  "She's",
  "gone",
  "to",
  "a",
  "conference."
 ],
 "accepted_answers": [
  "She's gone to a conference."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'She's gone to a conference.' indica claramente que todavía no regresa.",
 "feedback_incorrect_es": "El orden correcto es: 'She's' (= She has) + 'gone' + 'to a conference.'.",
 "explanation_es": "Observa que en Present Perfect la contracción 'She's' equivale a 'She has' (seguido de participio 'gone').",
 "example_en": "She's gone to a conference; she'll be back on Friday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "In London, attending a three-day tech summit.",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Five Years After Moving Abroad: \"This week he isn't at his apartment—he has gone to London for a three-day tech summit.\"",
 "feedback_correct_es": "¡Correcto! La estructura 'has gone to London' confirma que Tomás se encuentra en Londres esta semana.",
 "feedback_incorrect_es": "Revisa la penúltima oración del texto: \"This week he isn't at his apartment—he has gone to London for a three-day tech summit.\"",
 "feedback_by_distractor": {
  "a": "Dejó el banco en Santiago en 2021 cuando se trasladó a Dublín.",
  "b": "El texto dice expresamente 'he isn't at his apartment' esta semana.",
  "d": "Ha visitado seis países europeos hasta ahora ('has been to'), pero esta semana está específicamente en Londres por trabajo."
 },
 "explanation_es": "El contraste 'has been to six countries' (experiencias pasadas) vs. 'has gone to London' (ubicación actual) responde exactamente la pregunta.",
 "example_en": "He has gone to London for a three-day tech summit.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000030110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Five Years After Moving Abroad: \"Tomas Vega has lived in Dublin since 2021… Before he relocated from Santiago, he worked at a local bank for four years…\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: trabajó en el banco en Santiago durante cuatro años ANTES de mudarse a Dublín en 2021.",
 "feedback_incorrect_es": "Fíjate en el Past Simple ('worked… for four years') y en 'Before he relocated': esa etapa terminó en 2021 y ahora trabaja en ingeniería de software en Dublín.",
 "explanation_es": "Distinguir 'worked for four years' (Past Simple = ya terminó) de 'has lived since 2021' (Present Perfect = vigente) es la habilidad central de B1-U01.",
 "example_en": "He worked at a bank in Santiago before relocating to Dublin in 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      );

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000030101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000030101'::uuid
where id = 'B1-U01-ASSESS'
  and current_published_version_id is null;
