-- T-36: Semilla completa e idempotente de B1-U02 (nivel B1, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y B1-U02-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_B1_U02.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites), T-17 (unit_assessments) y T-18 (niveles A2/B1).
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para B1-U02):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre B1-U02 o B1-U02-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons y public.units.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Unidad B1-U02 (4 objetivos, 16 ítems de vocabulario)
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
  'B1-U02',
  'B1',
  2,
  'Future Perspectives',
  'Perspectivas futuras',
  'Aprende a contrastar las cuatro formas futuras clave (will, be going to, present continuous para citas y present simple para horarios fijos), construir cláusulas temporales futuras sin will (when, as soon as, before, after, until + presente simple), matizar grados de certeza en predicciones y presentar un plan personal a 12 meses.',
  $json$[
 {
  "id": "B1-U02-OUT-01",
  "statement_en": "Contrast the four core future forms accurately according to intention and context (will, be going to, present continuous for confirmed arrangements, and present simple for fixed timetables).",
  "statement_es": "Contrastar las cuatro formas futuras clave según intención y contexto (will, be going to, presente continuo para citas confirmadas y presente simple para horarios fijos)."
 },
 {
  "id": "B1-U02-OUT-02",
  "statement_en": "Build complex future sentences with time clauses (when, as soon as, before, after, until) using present simple after the connector and avoiding Spanish transfer with will.",
  "statement_es": "Construir oraciones complejas sobre el futuro con cláusulas temporales (when, as soon as, before, after, until) usando presente simple tras el conector y evitando el error de añadir will."
 },
 {
  "id": "B1-U02-OUT-03",
  "statement_en": "Express calibrated degrees of certainty in predictions about workplace, technology, and social trends using will definitely/probably, might/may, and be likely/unlikely to.",
  "statement_es": "Expresar distintos grados de certeza en predicciones sobre trabajo, tecnología y tendencias sociales usando will definitely/probably, might/may y be likely/unlikely to."
 },
 {
  "id": "B1-U02-OUT-04",
  "statement_en": "Comprehend short articles and interviews about future trends and present a realistic 12-month action plan with time-linked steps.",
  "statement_es": "Comprender artículos breves y entrevistas sobre tendencias futuras y presentar un plan de acción realista a 12 meses con pasos encadenados en el tiempo."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-B1-02-01",
  "lemma": "long-term goal",
  "part_of_speech": "noun_phrase",
  "meaning_es": "meta a largo plazo",
  "example_en": "My long-term goal is to lead an international logistics team.",
  "example_translation_es": "Mi meta a largo plazo es liderar un equipo internacional de logística.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L01",
  "topic_tags": [
   "goals",
   "planning"
  ],
  "register": "neutral",
  "us_form": "long-term goal",
  "uk_form": null,
  "pronunciation_hint": "/ˌlɔːŋ ˈtɜːrm ɡoʊl/ — acento principal en 'term' y 'goal'.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-02",
  "lemma": "priority",
  "part_of_speech": "noun",
  "meaning_es": "prioridad",
  "example_en": "Improving my spoken English is my top priority this year.",
  "example_translation_es": "Mejorar mi inglés hablado es mi máxima prioridad este año.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L01",
  "topic_tags": [
   "goals",
   "planning"
  ],
  "register": "neutral",
  "us_form": "priority",
  "uk_form": null,
  "pronunciation_hint": "/praɪˈɔːrəti/ — acento en la segunda sílaba (pri-OR-i-ty).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-03",
  "lemma": "deadline",
  "part_of_speech": "noun",
  "meaning_es": "fecha límite / plazo máximo",
  "example_en": "We have a strict deadline on Friday at five o'clock.",
  "example_translation_es": "Tenemos una fecha límite estricta el viernes a las cinco.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L01",
  "topic_tags": [
   "planning",
   "workplace"
  ],
  "register": "neutral",
  "us_form": "deadline",
  "uk_form": null,
  "pronunciation_hint": "/ˈdedlaɪn/ — vocal corta /e/ en 'dead' (no /iː/).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-04",
  "lemma": "schedule",
  "part_of_speech": "noun",
  "meaning_es": "horario / cronograma",
  "example_en": "According to the train schedule, the express leaves at 7:15.",
  "example_translation_es": "Según el horario de trenes, el expreso sale a las 7:15.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L01",
  "topic_tags": [
   "planning",
   "schedules"
  ],
  "register": "neutral",
  "us_form": "schedule",
  "uk_form": "timetable",
  "pronunciation_hint": "'schedule' /ˈskedʒuːl/ (US); 'timetable' /ˈtaɪmteɪbəl/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-05",
  "lemma": "program",
  "part_of_speech": "noun",
  "meaning_es": "programa (de estudios, formación o proyecto)",
  "example_en": "The online certification program starts on September 8.",
  "example_translation_es": "El programa de formación en línea comienza el 8 de septiembre.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L01",
  "topic_tags": [
   "education",
   "planning"
  ],
  "register": "neutral",
  "us_form": "program",
  "uk_form": "programme",
  "pronunciation_hint": "'program' (US) y 'programme' (UK) se pronuncian igual: /ˈproʊɡræm/ (US) / /ˈprəʊɡræm/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-02-06",
  "lemma": "strategy",
  "part_of_speech": "noun",
  "meaning_es": "estrategia / plan estructurado",
  "example_en": "Before we launch the project, we need a clear strategy.",
  "example_translation_es": "Antes de lanzar el proyecto, necesitamos una estrategia clara.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L02",
  "topic_tags": [
   "planning",
   "workplace"
  ],
  "register": "neutral",
  "us_form": "strategy",
  "uk_form": null,
  "pronunciation_hint": "/ˈstrætədʒi/ — empieza directo con /s/ (sin 'e' inicial) y acento en STRAT-.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-07",
  "lemma": "budget",
  "part_of_speech": "noun",
  "meaning_es": "presupuesto",
  "example_en": "We will confirm the training dates as soon as the finance team approves the budget.",
  "example_translation_es": "Confirmaremos las fechas de capacitación en cuanto el equipo de finanzas apruebe el presupuesto.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L02",
  "topic_tags": [
   "planning",
   "workplace"
  ],
  "register": "neutral",
  "us_form": "budget",
  "uk_form": null,
  "pronunciation_hint": "/ˈbʌdʒɪt/ — la 'u' suena como /ʌ/ corta y 'dg' como /dʒ/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-08",
  "lemma": "organize",
  "part_of_speech": "verb",
  "meaning_es": "organizar",
  "example_en": "I will organize my study notes before the semester begins.",
  "example_translation_es": "Organizaré mis apuntes de estudio antes de que comience el semestre.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L02",
  "topic_tags": [
   "planning"
  ],
  "register": "neutral",
  "us_form": "organize",
  "uk_form": "organise",
  "pronunciation_hint": "'organize' (US) / 'organise' (UK): /ˈɔːrɡənaɪz/ — acento en la primera sílaba.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-02-09",
  "lemma": "resume",
  "part_of_speech": "noun",
  "meaning_es": "currículum / hoja de vida",
  "example_en": "As soon as I update my resume, I'm going to apply for a senior role.",
  "example_translation_es": "En cuanto actualice mi currículum, voy a postularme a un puesto sénior.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L02",
  "topic_tags": [
   "career",
   "planning"
  ],
  "register": "neutral",
  "us_form": "resume",
  "uk_form": "CV",
  "pronunciation_hint": "'resume' (sustantivo, US) /ˈrezəmeɪ/; 'CV' (UK) /ˌsiː ˈviː/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-10",
  "lemma": "remote work",
  "part_of_speech": "noun_phrase",
  "meaning_es": "trabajo remoto / teletrabajo",
  "example_en": "Remote work will probably remain common across technology and design teams.",
  "example_translation_es": "El trabajo remoto probablemente seguirá siendo común en equipos de tecnología y diseño.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L03",
  "topic_tags": [
   "trends",
   "workplace"
  ],
  "register": "neutral",
  "us_form": "remote work",
  "uk_form": null,
  "pronunciation_hint": "'remote' /rɪˈmoʊt/ — acento en la segunda sílaba (re-MOTE).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-11",
  "lemma": "automation",
  "part_of_speech": "noun",
  "meaning_es": "automatización",
  "example_en": "Automation may reduce repetitive administrative tasks in the next decade.",
  "example_translation_es": "La automatización podría reducir las tareas administrativas repetitivas en la próxima década.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L03",
  "topic_tags": [
   "trends",
   "technology"
  ],
  "register": "neutral",
  "us_form": "automation",
  "uk_form": null,
  "pronunciation_hint": "/ˌɔːtəˈmeɪʃən/ — acento principal en -MA-tion.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-02-12",
  "lemma": "sustainability",
  "part_of_speech": "noun",
  "meaning_es": "sostenibilidad / sustentabilidad",
  "example_en": "Urban sustainability is likely to shape public transport investments.",
  "example_translation_es": "Es probable que la sostenibilidad urbana defina las inversiones en transporte público.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L03",
  "topic_tags": [
   "trends",
   "society"
  ],
  "register": "neutral",
  "us_form": "sustainability",
  "uk_form": null,
  "pronunciation_hint": "/səˌsteɪnəˈbɪləti/ — acento principal en -BIL-.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-02-13",
  "lemma": "forecast",
  "part_of_speech": "noun",
  "meaning_es": "pronóstico / proyección",
  "example_en": "According to the latest economic forecast, demand for green energy is unlikely to fall.",
  "example_translation_es": "Según la última proyección económica, es poco probable que baje la demanda de energía verde.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L03",
  "topic_tags": [
   "trends",
   "predictions"
  ],
  "register": "neutral",
  "us_form": "forecast",
  "uk_form": null,
  "pronunciation_hint": "/ˈfɔːrkæst/ — acento en la primera sílaba (FORE-cast).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-14",
  "lemma": "analyze",
  "part_of_speech": "verb",
  "meaning_es": "analizar",
  "example_en": "We are going to analyze the survey results before we set next year's targets.",
  "example_translation_es": "Vamos a analizar los resultados de la encuesta antes de fijar las metas del próximo año.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L05",
  "topic_tags": [
   "planning",
   "workplace"
  ],
  "register": "neutral",
  "us_form": "analyze",
  "uk_form": "analyse",
  "pronunciation_hint": "'analyze' (US) / 'analyse' (UK): /ˈænəlaɪz/ — acento en la primera sílaba.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-02-15",
  "lemma": "achievable",
  "part_of_speech": "adjective",
  "meaning_es": "alcanzable / realizable",
  "example_en": "Breaking a large project into monthly steps makes the goal more achievable.",
  "example_translation_es": "Dividir un proyecto grande en pasos mensuales hace que la meta sea más alcanzable.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L05",
  "topic_tags": [
   "goals",
   "planning"
  ],
  "register": "neutral",
  "us_form": "achievable",
  "uk_form": null,
  "pronunciation_hint": "/əˈtʃiːvəbəl/ — vocal larga /iː/ en -CHIEV-.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-02-16",
  "lemma": "stick to a plan",
  "part_of_speech": "collocation",
  "meaning_es": "ceñirse a un plan / mantener el plan con constancia",
  "example_en": "If you set realistic milestones, it is much easier to stick to a plan.",
  "example_translation_es": "Si fijas hitos realistas, es mucho más fácil mantener el plan con constancia.",
  "level": "B1",
  "unit_id": "B1-U02",
  "introduced_at": "B1-U02-L05",
  "topic_tags": [
   "goals",
   "planning"
  ],
  "register": "neutral",
  "us_form": "stick to a plan",
  "uk_form": null,
  "pronunciation_hint": "/stɪk tuː ə plæn/ — evita añadir una 'e' inicial antes de 'stick'.",
  "audio_asset_id": null,
  "review_priority": "high"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 2. Lecciones B1-U02-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('B1-U02-L01', 'B1-U02', 1, null, 'published'),
  ('B1-U02-L02', 'B1-U02', 2, null, 'published'),
  ('B1-U02-L03', 'B1-U02', 3, null, 'published'),
  ('B1-U02-L04', 'B1-U02', 4, null, 'published'),
  ('B1-U02-L05', 'B1-U02', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000320101'::uuid,
    'B1-U02-L01',
    1,
    'published',
    'Medium-Term Goals & Four Future Forms Contrast',
    'Metas a mediano plazo y contraste de cuatro formas futuras',
    'Domina el contraste preciso entre will, be going to, present continuous para citas confirmadas y present simple para horarios fijos de vuelos, cursos y eventos programados.',
    20,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Seleccionar entre 'will' (decisión espontánea, promesa, oferta) y 'be going to' (intención previa o predicción con evidencia visible).",
  "Usar 'present continuous' para citas y acuerdos confirmados con hora/lugar o con otras personas ('I'm meeting the team at 10:00').",
  "Usar 'present simple' para horarios oficiales fijos de transporte, cursos y programas ('The flight leaves at 7:15', 'The program starts on Monday')."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios contrastando las cuatro formas futuras en contexto real.",
  "Redacta un plan semanal de 4–5 oraciones empleando las cuatro formas futuras con función diferenciada."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "function_tags": [
  "FUN-B1-02"
 ],
 "pronunciation_tags": [
  "PRO-B1-02"
 ],
 "sections": [
  {
   "section_id": "B1-U02-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Elegir entre 'will', 'be going to', 'present continuous' y 'present simple' según la intención real del hablante.",
    "Hablar de metas, prioridades, plazos y horarios profesionales con precisión B1.",
    "Reconocer las equivalencias US/UK 'schedule / timetable' y 'program / programme'."
   ]
  },
  {
   "section_id": "B1-U02-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: coordinar metas, agenda y viajes de trabajo",
   "body_es": "En español usamos el futuro simple o el presente para casi cualquier evento futuro, pero en inglés el tiempo verbal comunica qué grado de decisión u organización hay detrás: no suena igual una promesa espontánea ('I'll send it now'), una meta decidida ('I'm going to study data analytics'), una reunión agendada ('I'm meeting the director at 10:00') o un horario oficial ('The flight leaves at 7:15')."
  },
  {
   "section_id": "B1-U02-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Metas, prioridades y horarios",
   "vocab_refs": [
    "VOC-B1-02-01",
    "VOC-B1-02-02",
    "VOC-B1-02-03",
    "VOC-B1-02-04",
    "VOC-B1-02-05"
   ],
   "pronunciation_tip_es": "Foco de inteligibilidad (PRO-B1-02): Cuida el contraste de pronunciación en 'schedule' (/ˈskedʒuːl/ en US frente a 'timetable' en UK) y no alargues la primera vocal de 'deadline' (/ˈdedlaɪn/)."
  },
  {
   "section_id": "B1-U02-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Contraste completo de las cuatro formas de futuro (GRM-B1-03)",
   "blocks": [
    {
     "subtitle_es": "1. 'will' — decisiones espontáneas, promesas, ofertas y predicciones de opinión",
     "body_es": "Usa 'will / 'll' cuando decides en el momento de hablar ('You look busy — I'll send the summary for you'), cuando haces una promesa ('I'll let you know tonight') o una predicción basada en opinión ('I think the meeting will be productive')."
    },
    {
     "subtitle_es": "2. 'be going to' — intenciones decididas y predicciones con evidencia presente",
     "body_es": "Usa 'be going to' para planes que ya decidiste antes de hablar ('I'm going to enroll in an evening program this autumn') o cuando hay evidencia visible ahora mismo ('Look at the traffic — we're going to miss the opening session')."
    },
    {
     "subtitle_es": "3. Present Continuous (citas confirmadas) vs. Present Simple (horarios fijos)",
     "body_es": "Usa Present Continuous ('am/is/are + -ing') para acuerdos personales ya agendados con día, hora u otra persona ('I'm meeting the regional team at 10:00 tomorrow'). Usa Present Simple para horarios oficiales e inamovibles de vuelos, trenes, clases o eventos ('The flight leaves at 7:15', 'The online program starts on September 8')."
    }
   ]
  },
  {
   "section_id": "B1-U02-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Las cuatro formas futuras en contraste real",
   "items": [
    {
     "en": "The flight leaves at 7:15, and I'm meeting the team at 10:00.",
     "es": "El vuelo sale a las 7:15 y me reúno con el equipo a las 10:00.",
     "note_es": "Present Simple ('leaves') para horario de vuelo; Present Continuous ('I'm meeting') para cita agendada."
    },
    {
     "en": "My priority this year is clear: I'm going to complete the management program.",
     "es": "Mi prioridad este año es clara: voy a completar el programa de gestión.",
     "note_es": "'be going to' expresa una intención personal ya decidida."
    },
    {
     "en": "Oh, did the deadline change? I'll update the schedule right away.",
     "es": "Oh, ¿cambió la fecha límite? Actualizaré el cronograma enseguida.",
     "note_es": "'I'll update' refleja una decisión espontánea tomada en el momento."
    },
    {
     "en": "Look at these dark clouds — it's going to rain during the outdoor event.",
     "es": "Mira esas nubes oscuras — va a llover durante el evento al aire libre.",
     "note_es": "Predicción apoyada en evidencia inmediata ('dark clouds') → 'be going to'."
    },
    {
     "en": "Our new training seminar begins next Monday at 9:00 a.m.",
     "es": "Nuestro nuevo seminario de capacitación comienza el próximo lunes a las 9:00 a. m.",
     "note_es": "Horario oficial publicado de un curso → Present Simple ('begins')."
    }
   ]
  },
  {
   "section_id": "B1-U02-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: coordinando la agenda del trimestre",
   "context_es": "Natalia y Owen revisan un viaje de trabajo y metas del próximo trimestre.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Owen",
     "en": "Are you ready for next week's trip to Chicago, Natalia?",
     "es": "¿Estás lista para el viaje de la próxima semana a Chicago, Natalia?"
    },
    {
     "speaker": "Natalia",
     "en": "Yes! My flight leaves at 7:15 on Tuesday, and I'm meeting the local coordinator at 11:00.",
     "es": "¡Sí! Mi vuelo sale a las 7:15 el martes y me reúno con el coordinador local a las 11:00."
    },
    {
     "speaker": "Owen",
     "en": "Great. What is your main long-term goal for the second half of the year?",
     "es": "Genial. ¿Cuál es tu principal meta a largo plazo para la segunda mitad del año?"
    },
    {
     "speaker": "Natalia",
     "en": "I'm going to finish the leadership program and reduce our project delivery times.",
     "es": "Voy a terminar el programa de liderazgo y reducir nuestros tiempos de entrega de proyectos."
    },
    {
     "speaker": "Owen",
     "en": "Wait, I forgot to send you the updated schedule. I'll email it to you right now.",
     "es": "Espera, olvidé enviarte el cronograma actualizado. Te lo envío por correo ahora mismo."
    }
   ],
   "guided_observation_es": "Observa las cuatro funciones en una sola conversación real: 'leaves' (horario fijo), 'I'm meeting' (cita confirmada), 'I'm going to finish' (meta decidida) e 'I'll email' (decisión espontánea al hablar)."
  },
  {
   "section_id": "B1-U02-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: contraste de cuatro formas futuras",
   "exercises": [
    {
     "exercise_id": "B1-U02-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma verbal más natural para un horario oficial de tren.",
     "prompt": "According to the official schedule, the morning train to Boston ___ at 6:40 a.m.",
     "options": [
      {
       "id": "a",
       "text": "is going to leaving"
      },
      {
       "id": "b",
       "text": "leaves"
      },
      {
       "id": "c",
       "text": "will leaving"
      },
      {
       "id": "d",
       "text": "left"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma más natural para una decisión espontánea tomada en el momento.",
     "prompt": "A: \"We don't have enough copies of the budget report.\" B: \"Don't worry, ___ ten more right now.\"",
     "options": [
      {
       "id": "a",
       "text": "I print"
      },
      {
       "id": "b",
       "text": "I'm printing"
      },
      {
       "id": "c",
       "text": "I'll print"
      },
      {
       "id": "d",
       "text": "I going to print"
      }
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con Present Continuous para una reunión ya confirmada en agenda.",
     "prompt": "Completa con la forma en Present Continuous de 'meet' (2 palabras, con o sin contracción):",
     "stimulus": "I already booked the conference room. I ___ (meet) the finance director at 3:00 p.m. tomorrow.",
     "input_hint_es": "Usa 'am meeting' o ''m meeting'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con Present Simple para la fecha oficial de inicio de un programa.",
     "prompt": "Escribe la forma correcta en Present Simple de 'start' (1 palabra):",
     "stimulus": "The next certification program ___ (start) on October 6.",
     "input_hint_es": "Escribe 1 palabra (tercera persona singular).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar un horario fijo de vuelo.",
     "prompt": "Construye la oración sobre el horario del vuelo:",
     "tokens": [
      "leaves",
      "7:15.",
      "flight",
      "at",
      "The"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L01-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada forma de futuro con su función comunicativa principal.",
     "prompt": "Relaciona forma verbal y contexto de uso:",
     "left_items": [
      {
       "id": "L1",
       "text": "will ('I'll send the file now.')"
      },
      {
       "id": "L2",
       "text": "be going to ('I'm going to study Python.')"
      },
      {
       "id": "L3",
       "text": "Present Continuous ('I'm meeting Sara at 4:00.')"
      },
      {
       "id": "L4",
       "text": "Present Simple ('The seminar starts at 9:00.')"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Fixed official timetable or published schedule"
      },
      {
       "id": "R2",
       "text": "Spontaneous decision, offer, or promise"
      },
      {
       "id": "R3",
       "text": "Confirmed appointment or social arrangement"
      },
      {
       "id": "R4",
       "text": "Prior personal intention or goal"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U02-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: tu agenda y metas de las próximas semanas",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Redacta un párrafo de 55–75 palabras sobre tu próxima semana y una meta del trimestre usando las cuatro formas futuras: (1) un horario fijo en Present Simple, (2) una cita confirmada en Present Continuous, (3) una intención previa con 'be going to' y (4) una promesa breve con 'will'.",
   "required_elements_es": [
    "Un horario fijo de clase, curso, vuelo o tren en Present Simple.",
    "Una cita o reunión confirmada en Present Continuous.",
    "Una meta decidida con 'be going to'.",
    "Una promesa u oferta natural con 'will'."
   ],
   "model_response_en": "Next week is very structured for me. My evening English course starts on Monday at 7:00 p.m., and I'm meeting my project mentor on Wednesday afternoon to review our deadline. This quarter, my top priority is clear: I'm going to organize a weekly study routine and stick to it. If my teammates need notes from the workshop, I'll share a summary on Friday.",
   "model_response_es": "La próxima semana está muy estructurada para mí. Mi curso nocturno de inglés comienza el lunes a las 7:00 p. m. y me reúno con mi mentor de proyecto el miércoles por la tarde para revisar nuestra fecha límite. Este trimestre mi máxima prioridad es clara: voy a organizar una rutina semanal de estudio y mantenerla. Si mis compañeros necesitan apuntes del taller, compartiré un resumen el viernes.",
   "self_assessment_checklist_es": [
    "¿Usé Present Simple para el horario oficial y Present Continuous para la cita agendada?",
    "¿Usé 'be going to' para la intención previa y 'will' para la promesa/oferta?",
    "¿Incluí al menos dos palabras del vocabulario clave (priority, deadline, schedule, program)?"
   ]
  },
  {
   "section_id": "B1-U02-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "'will': decisión en el momento, promesa, oferta o predicción de opinión.",
    "'be going to': intención decidida antes de hablar o predicción con evidencia visible.",
    "Present Continuous: cita/acuerdo confirmado; Present Simple: horario oficial de vuelos, trenes o programas."
   ],
   "reflection_prompt_es": "¿En cuál de las cuatro funciones futuras sueles usar 'will' por costumbre cuando en inglés suena mejor otra forma?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U02-L01-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-03",
     "linked_exercise_id": "B1-U02-L01-EX01",
     "rationale_es": "Uso del presente simple para horarios oficiales fijos de transporte o cursos."
    },
    {
     "review_item_id": "REV-B1-U02-L01-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-03",
     "linked_exercise_id": "B1-U02-L01-EX02",
     "rationale_es": "Selección de la forma verbal adecuada ante una decisión espontánea en el momento de hablar."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000320201'::uuid,
    'B1-U02-L02',
    1,
    'published',
    'Future Time Clauses Without will',
    'Cláusulas temporales futuras sin will',
    'Construye secuencias de planes y condiciones temporales usando when, as soon as, before, after y until seguidos siempre de presente simple — corrigiendo el error típico del español (*when I will finish).',
    20,
    $json${
 "prerequisites": [
  "B1-U02-L01"
 ],
 "learning_objectives": [
  "Aplicar sin excepciones la regla 'conector temporal (when, as soon as, before, after, until) + Present Simple' cuando toda la oración se refiere al futuro.",
  "Combinar la cláusula temporal con una cláusula principal en futuro ('will / be going to') o imperativo cuidando el uso de la coma.",
  "Usar vocabulario de planificación profesional ('strategy, budget, organize/organise, resume/CV') y entonación continuativa en oraciones de dos cláusulas."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios construyendo y corrigiendo cláusulas temporales futuras sin 'will'.",
  "Redacta 4 oraciones encadenando pasos de un proyecto con 'when, as soon as, before' y 'until'."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "function_tags": [
  "FUN-B1-02"
 ],
 "pronunciation_tags": [
  "PRO-B1-02"
 ],
 "sections": [
  {
   "section_id": "B1-U02-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Encadenar pasos futuros con 'when, as soon as, before, after, until' + Present Simple.",
    "Eliminar definitivamente el error '*when I will finish' o '*as soon as he will arrive'.",
    "Aplicar la regla de la coma y la entonación ascendente-descendente en oraciones de dos cláusulas."
   ]
  },
  {
   "section_id": "B1-U02-L02-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: encadenar dependencias en un plan personal o laboral",
   "body_es": "En español decimos 'En cuanto termine el curso, actualizaré mi currículum' usando subjuntivo. Al pasar al inglés, muchos hispanohablantes intentan poner 'will' después de 'when' o 'as soon as', pero en inglés la regla es tajante: el futuro va solo en la cláusula principal, y la cláusula temporal usa Present Simple."
  },
  {
   "section_id": "B1-U02-L02-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Estrategia, presupuesto y desarrollo profesional",
   "vocab_refs": [
    "VOC-B1-02-06",
    "VOC-B1-02-07",
    "VOC-B1-02-08",
    "VOC-B1-02-09"
   ],
   "pronunciation_tip_es": "Entonación en dos cláusulas (PRO-B1-02): Cuando la cláusula temporal va primero, mantén un tono ascendente/continuativo en la coma ('As soon as I get HOME [↗],') y baja al cerrar la idea principal ('I'll send you the LINK [↘].')."
  },
  {
   "section_id": "B1-U02-L02-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Cláusulas temporales con referencia futura (GRM-B1-04)",
   "blocks": [
    {
     "subtitle_es": "1. Regla de oro: NUNCA uses 'will' tras when, as soon as, before, after, until",
     "body_es": "Aunque hables del futuro, inmediatamente después del conector temporal usa SIEMPRE Present Simple (y recuerda la '-s' en tercera persona singular): 'As soon as I finish this course, I'm going to apply for a new role.' / 'We'll start after Elena arrives.' Jamás escribas '*As soon as I will finish' ni '*after Elena will arrive'."
    },
    {
     "subtitle_es": "2. Significado preciso de cada conector",
     "body_es": "'when' (cuando), 'as soon as' (en cuanto / tan pronto como — inmediatez), 'before' (antes de que), 'after' (después de que), 'until' (hasta que — marca el límite de una acción: 'I won't sign the contract until I read every clause')."
    },
    {
     "subtitle_es": "3. Orden de las cláusulas y puntuación",
     "body_es": "Si la cláusula temporal abre la oración, coloca una coma antes de la cláusula principal: 'Before I make a final decision, I'll let you know.' Si la cláusula principal va primero, NO hace falta coma: 'I'll let you know before I make a final decision.'"
    }
   ]
  },
  {
   "section_id": "B1-U02-L02-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de secuencias futuras sin will tras el conector",
   "items": [
    {
     "en": "As soon as I finish this course, I'm going to apply for a new role.",
     "es": "En cuanto termine este curso, voy a postularme a un nuevo puesto.",
     "note_es": "'As soon as' + Present Simple ('finish'), coma, futuro principal ('I'm going to apply')."
    },
    {
     "en": "I'll let you know before I make a final decision.",
     "es": "Te avisaré antes de tomar una decisión final.",
     "note_es": "Sin coma cuando la cláusula principal va primero; 'before I make', nunca '*before I will make'."
    },
    {
     "en": "We won't launch the strategy until the board approves the budget.",
     "es": "No lanzaremos la estrategia hasta que la junta apruebe el presupuesto.",
     "note_es": "Atención a la tercera persona singular: 'the board approves' (Present Simple con '-s')."
    },
    {
     "en": "After she updates her resume, she will contact two recruiters.",
     "es": "Después de que ella actualice su currículum, contactará a dos reclutadores.",
     "note_es": "En inglés británico suele emplearse 'CV' en lugar de 'resume'."
    },
    {
     "en": "When you organize the files, please send me the link.",
     "es": "Cuando organices los archivos, por favor envíame el enlace.",
     "note_es": "La cláusula principal también puede llevar un imperativo ('please send')."
    }
   ]
  },
  {
   "section_id": "B1-U02-L02-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: preparando un cambio profesional paso a paso",
   "context_es": "Mateo comenta con su mentora Claire los pasos para postularse a una nueva posición.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Claire",
     "en": "What is your strategy for switching roles this autumn, Mateo?",
     "es": "¿Cuál es tu estrategia para cambiar de puesto este otoño, Mateo?"
    },
    {
     "speaker": "Mateo",
     "en": "As soon as I finish this English module, I'm going to update my resume.",
     "es": "En cuanto termine este módulo de inglés, voy a actualizar mi currículum."
    },
    {
     "speaker": "Claire",
     "en": "Good. Please share your draft with me before you send it to any companies.",
     "es": "Bien. Por favor comparte tu borrador conmigo antes de enviarlo a ninguna empresa."
    },
    {
     "speaker": "Mateo",
     "en": "I definitely will. And I won't apply for senior positions until I organize my project portfolio.",
     "es": "Sin duda lo haré. Y no me postularé a puestos sénior hasta que organice mi portafolio de proyectos."
    },
    {
     "speaker": "Claire",
     "en": "Smart approach. When your portfolio is ready, we'll practice interview questions together.",
     "es": "Enfoque inteligente. Cuando tu portafolio esté listo, practicaremos preguntas de entrevista juntos."
    }
   ],
   "guided_observation_es": "Fíjate en todos los conectores temporales del diálogo: 'As soon as I finish', 'before you send', 'until I organize', 'When your portfolio is ready'. Ninguno lleva 'will' dentro de la cláusula temporal."
  },
  {
   "section_id": "B1-U02-L02-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: cláusulas temporales futuras",
   "exercises": [
    {
     "exercise_id": "B1-U02-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma verbal correcta tras el conector temporal 'As soon as'.",
     "prompt": "As soon as I ___ this training program, I'm going to apply for a promotion.",
     "options": [
      {
       "id": "a",
       "text": "will finish"
      },
      {
       "id": "b",
       "text": "finish"
      },
      {
       "id": "c",
       "text": "am finishing to"
      },
      {
       "id": "d",
       "text": "finished"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con Present Simple en tercera persona singular tras 'until'.",
     "prompt": "Escribe la forma correcta de 'approve' en cláusula temporal futura (1 palabra):",
     "stimulus": "We won't sign the contract until the director ___ (approve) the budget.",
     "input_hint_es": "Present Simple en tercera persona singular (1 palabra).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con Present Simple tras el conector 'before'.",
     "prompt": "Escribe la forma correcta de 'make' sin usar 'will' (1 palabra):",
     "stimulus": "I'll call you before I ___ (make) a final decision.",
     "input_hint_es": "Present Simple (1 palabra).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L02-EX04",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para formar una oración con 'when' + presente simple.",
     "prompt": "Construye la oración futura con cláusula temporal:",
     "tokens": [
      "link.",
      "you",
      "home,",
      "I'll",
      "get",
      "When",
      "send",
      "the",
      "I"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L02-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error típico del español eliminando 'will' de la cláusula temporal.",
     "prompt": "Reescribe la oración corrigiendo el tiempo verbal tras 'after':",
     "stimulus": "We will start the workshop after Ana will arrive.",
     "input_hint_es": "Reescribe la oración completa usando Present Simple tras 'after'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L02-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe el conector temporal de tres palabras que significa 'en cuanto / tan pronto como'.",
     "prompt": "¿Qué conector temporal de 3 palabras completa el sentido de inmediatez?",
     "stimulus": "___ I receive the confirmation email, I'll forward it to the team.",
     "input_hint_es": "Escribe 3 palabras en inglés.",
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U02-L02-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: encadena los pasos de una meta personal",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones completas en inglés describiendo los pasos condicionados de un proyecto personal o profesional usando los conectores 'when', 'as soon as', 'before' y 'until'. Luego léelas en voz alta marcando tono ascendente en la coma de las cláusulas iniciales.",
   "required_elements_es": [
    "Cuatro cláusulas temporales distintas ('when', 'as soon as', 'before', 'until') seguidas de Present Simple (nunca 'will').",
    "Uso correcto de la coma cuando la cláusula temporal inicia la oración.",
    "Al menos dos palabras de VOC-B1-02 ('strategy', 'budget', 'organize', 'resume')."
   ],
   "model_response_en": "As soon as I finish this quarter's projects, I'm going to organize my technical portfolio. Before I send my resume to international companies, I will ask a colleague to review it. I won't schedule any interviews until I feel confident answering questions in English. When I receive a strong offer, I'll evaluate the long-term growth strategy carefully.",
   "model_response_es": "En cuanto termine los proyectos de este trimestre, voy a organizar mi portafolio técnico. Antes de enviar mi currículum a empresas internacionales, le pediré a un colega que lo revise. No agendaré entrevistas hasta sentirme seguro respondiendo preguntas en inglés. Cuando reciba una oferta sólida, evaluaré con cuidado la estrategia de crecimiento a largo plazo.",
   "self_assessment_checklist_es": [
    "¿Revisé que no aparezca 'will' después de ninguno de los cuatro conectores temporales?",
    "¿Puse coma cuando la cláusula temporal abrió la oración?",
    "¿Cuidé la '-s' de tercera persona en caso de usar sujetos como 'she/he/the team'?"
   ]
  },
  {
   "section_id": "B1-U02-L02-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Tras 'when, as soon as, before, after, until' usamos SIEMPRE Present Simple para hablar del futuro (jamás 'will').",
    "Usa coma cuando la cláusula temporal va al inicio ('When I finish, I'll call you.'); omítela si va al final ('I'll call you when I finish.').",
    "Esta misma regla te servirá en el primer condicional ('if / unless + Present Simple')."
   ],
   "reflection_prompt_es": "¿Qué conector ('as soon as', 'until', 'before') te resulta más útil para explicar pasos laborales en orden?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U02-L02-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-04",
     "linked_exercise_id": "B1-U02-L02-EX01",
     "rationale_es": "Tiempo verbal obligatorio tras un conector de inmediatez al referirse al futuro."
    },
    {
     "review_item_id": "REV-B1-U02-L02-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-04",
     "linked_exercise_id": "B1-U02-L02-EX05",
     "rationale_es": "Corrección de transferencia del español eliminando el auxiliar futuro en cláusulas temporales."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000320301'::uuid,
    'B1-U02-L03',
    1,
    'published',
    'Degrees of Certainty & Trend Predictions',
    'Grados de certeza y predicciones sobre tendencias',
    'Aprende a matizar predicciones sobre trabajo remoto, automatización y sostenibilidad expresando alta certeza, probabilidad, duda o baja probabilidad con precisión natural.',
    18,
    $json${
 "prerequisites": [
  "B1-U02-L02"
 ],
 "learning_objectives": [
  "Colocar correctamente 'definitely' y 'probably' en afirmaciones ('will definitely/probably') y en negativas ('definitely/probably won't').",
  "Usar 'might / may + verbo base' para escenarios inciertos o posibles sin añadir 'to'.",
  "Emplear 'be likely to / be unlikely to + verbo base' para expresar probabilidad en registro informativo y profesional."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios sobre grados de certeza y orden de adverbios en predicciones.",
  "Redacta 4 predicciones matizadas sobre el futuro del trabajo, el estudio o las ciudades."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "function_tags": [
  "FUN-B1-02"
 ],
 "pronunciation_tags": [
  "PRO-B1-02"
 ],
 "sections": [
  {
   "section_id": "B1-U02-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Matizar predicciones según el grado de certeza (del 95 % al 10 %).",
    "Dominar el cambio de posición de 'definitely / probably' con 'will' vs. 'won't'.",
    "Hablar de tendencias con vocabulario actual: 'remote work, automation, sustainability, forecast'."
   ]
  },
  {
   "section_id": "B1-U02-L03-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: evaluar tendencias laborales y tecnológicas con criterio",
   "body_es": "Al opinar sobre el futuro del empleo, la educación o las ciudades, afirmar todo como absoluto suena poco creíble. En nivel B1, el valor comunicativo está en calibrar tu certeza: distinguir lo casi seguro ('will definitely'), lo probable ('will probably / is likely to'), lo incierto ('might / may') y lo poco probable ('is unlikely to / probably won't')."
  },
  {
   "section_id": "B1-U02-L03-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Tendencias laborales, tecnología y proyecciones",
   "vocab_refs": [
    "VOC-B1-02-10",
    "VOC-B1-02-11",
    "VOC-B1-02-12",
    "VOC-B1-02-13"
   ],
   "pronunciation_tip_es": "Acento en sustantivos de tendencias: 'autoMAtion', 'sustainaBIlity', 'FOREcast', 'reMOTE work'. En 'might' (/maɪt/), la 'gh' es muda."
  },
  {
   "section_id": "B1-U02-L03-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Escala de certeza en predicciones (GRM-B1-03 + FUN-B1-02)",
   "blocks": [
    {
     "subtitle_es": "1. Posición crítica de 'definitely' y 'probably' con 'will' vs. 'won't'",
     "body_es": "En AFIRMATIVO el adverbio va DESPUÉS de 'will': 'Remote work will probably continue to grow.' / 'Digital skills will definitely matter more.' En NEGATIVO el adverbio va ANTES de 'won't': 'Offices probably won't disappear completely.' / 'That deadline definitely won't change.' (Evita '*won't probably')."
    },
    {
     "subtitle_es": "2. Incertidumbre moderada: 'might / may + forma base' (sin 'to')",
     "body_es": "Usa 'might' o 'may' cuando un escenario es posible pero no seguro: 'Automation might change some entry-level roles.' / 'It may take longer than expected.' En negativo: 'might not / may not' (sin contracción habitual para 'may not'). Nunca escribas '*might to take'."
    },
    {
     "subtitle_es": "3. Probabilidad en estilo informativo: 'be likely to / be unlikely to + forma base'",
     "body_es": "'likely' es un adjetivo (no un verbo), por eso requiere el verbo 'be' + 'to': 'Hybrid schedules are likely to expand.' / 'Demand for renewable energy is unlikely to drop.' Esta estructura aporta precisión y tono profesional en informes y presentaciones."
    }
   ]
  },
  {
   "section_id": "B1-U02-L03-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de la escala de certeza",
   "items": [
    {
     "en": "Remote work will probably continue to grow over the next five years.",
     "es": "El trabajo remoto probablemente seguirá creciendo durante los próximos cinco años.",
     "note_es": "Afirmativo: will + probably + forma base."
    },
    {
     "en": "Traditional offices probably won't disappear completely.",
     "es": "Las oficinas tradicionales probablemente no desaparecerán por completo.",
     "note_es": "Negativo: probably + won't + forma base."
    },
    {
     "en": "I'm not sure yet — the transition might take longer than expected.",
     "es": "Todavía no estoy seguro — la transición podría tomar más tiempo del esperado.",
     "note_es": "'might' + forma base 'take' (sin 'to')."
    },
    {
     "en": "According to the forecast, green jobs are likely to increase steadily.",
     "es": "Según la proyección, es probable que los empleos verdes aumenten de forma constante.",
     "note_es": "be + likely to + forma base."
    },
    {
     "en": "Automation is unlikely to replace roles that require human empathy.",
     "es": "Es poco probable que la automatización reemplace puestos que requieren empatía humana.",
     "note_es": "be + unlikely to + forma base."
    }
   ]
  },
  {
   "section_id": "B1-U02-L03-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: conversando sobre el futuro del trabajo",
   "context_es": "Diego y Hannah comentan un informe sobre automatización y trabajo híbrido.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Hannah",
     "en": "Did you read the latest workplace forecast, Diego?",
     "es": "¿Leíste la última proyección laboral, Diego?"
    },
    {
     "speaker": "Diego",
     "en": "Yes. It says hybrid schedules will probably become the norm in most service industries.",
     "es": "Sí. Dice que los horarios híbridos probablemente se volverán la norma en la mayoría de las industrias de servicios."
    },
    {
     "speaker": "Hannah",
     "en": "That makes sense. What about automation? Do you think it will replace whole departments?",
     "es": "Tiene sentido. ¿Y qué pasa con la automatización? ¿Crees que reemplazará departamentos enteros?"
    },
    {
     "speaker": "Diego",
     "en": "It probably won't replace whole teams, but it might change daily tasks quite fast.",
     "es": "Probablemente no reemplazará equipos enteros, pero podría cambiar las tareas diarias bastante rápido."
    },
    {
     "speaker": "Hannah",
     "en": "I agree. Continuous learning is definitely going to stay essential, and demand for sustainability specialists is likely to grow.",
     "es": "Coincido. El aprendizaje continuo sin duda seguirá siendo esencial, y es probable que crezca la demanda de especialistas en sostenibilidad."
    }
   ],
   "guided_observation_es": "Nota cómo ambos hablantes evitan afirmaciones extremas: combinan 'will probably', 'probably won't', 'might change' e 'is likely to grow' para sonar analíticos y naturales."
  },
  {
   "section_id": "B1-U02-L03-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: grados de certeza y predicciones",
   "exercises": [
    {
     "exercise_id": "B1-U02-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración con el orden correcto del adverbio 'probably' en negativo.",
     "prompt": "¿Cuál de estas predicciones negativas tiene el orden natural correcto en inglés?",
     "options": [
      {
       "id": "a",
       "text": "Physical offices won't probably disappear."
      },
      {
       "id": "b",
       "text": "Physical offices probably won't disappear."
      },
      {
       "id": "c",
       "text": "Physical offices won't disappear probably."
      },
      {
       "id": "d",
       "text": "Probably won't physical offices disappear."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L03-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la opción gramaticalmente correcta para expresar posibilidad incierta.",
     "prompt": "I'm not certain about the launch date — the approval process ___ longer than expected.",
     "options": [
      {
       "id": "a",
       "text": "might to take"
      },
      {
       "id": "b",
       "text": "might taking"
      },
      {
       "id": "c",
       "text": "might take"
      },
      {
       "id": "d",
       "text": "mights take"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la estructura 'be unlikely to' con las dos palabras que faltan.",
     "prompt": "Completa para expresar que es poco probable que la demanda caiga (2 palabras):",
     "stimulus": "According to the forecast, demand for clean energy is ___ ___ fall next year.",
     "input_hint_es": "Escribe 2 palabras: adjetivo + partícula (ej. unlikely ...).",
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L03-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'will' y el adverbio de certeza 'definitely' en el orden afirmativo correcto.",
     "prompt": "Escribe las 2 palabras en el orden correcto (auxiliar + adverbio):",
     "stimulus": "Digital literacy ___ ___ remain a top requirement for modern teams.",
     "input_hint_es": "Escribe 2 palabras en inglés.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L03-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar una predicción probable sobre el trabajo remoto.",
     "prompt": "Construye la predicción con el orden correcto:",
     "tokens": [
      "grow.",
      "probably",
      "work",
      "to",
      "continue",
      "Remote",
      "will"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L03-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada expresión de predicción con el nivel de certeza que comunica.",
     "prompt": "Relaciona expresión y grado de certeza:",
     "left_items": [
      {
       "id": "L1",
       "text": "will definitely happen"
      },
      {
       "id": "L2",
       "text": "is likely to happen"
      },
      {
       "id": "L3",
       "text": "might happen"
      },
      {
       "id": "L4",
       "text": "is unlikely to happen"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Low probability (probably not)"
      },
      {
       "id": "R2",
       "text": "Uncertain possibility (around 50%)"
      },
      {
       "id": "R3",
       "text": "Near certainty (95%+)"
      },
      {
       "id": "R4",
       "text": "High probability (around 75%)"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U02-L03-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: cuatro predicciones calibradas sobre el futuro",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones en inglés prediciendo cambios en el trabajo, la educación o las ciudades durante los próximos diez años. Usa una expresión distinta de certeza en cada oración: 'will definitely / probably', 'probably won't', 'might / may' y 'is likely / unlikely to'.",
   "required_elements_es": [
    "Una predicción afirmativa con 'will definitely' o 'will probably'.",
    "Una predicción negativa con 'probably won't' o 'definitely won't' en el orden correcto.",
    "Una posibilidad matizada con 'might / may + forma base' (sin 'to').",
    "Una oración con 'be likely to' o 'be unlikely to + forma base'."
   ],
   "model_response_en": "In the next ten years, remote work will probably remain a key benefit for professionals. Traditional universities probably won't disappear, but online courses might attract even more adult learners. In addition, urban sustainability projects are likely to create thousands of technical jobs.",
   "model_response_es": "En los próximos diez años, el trabajo remoto probablemente seguirá siendo un beneficio clave para los profesionales. Las universidades tradicionales probablemente no desaparecerán, pero los cursos en línea podrían atraer a aún más estudiantes adultos. Además, es probable que los proyectos de sostenibilidad urbana creen miles de empleos técnicos.",
   "self_assessment_checklist_es": [
    "¿Coloqué 'probably/definitely' después de 'will' y antes de 'won't'?",
    "¿Evité escribir 'to' después de 'might/may'?",
    "¿Incluí el verbo 'be' antes de 'likely to / unlikely to'?"
   ]
  },
  {
   "section_id": "B1-U02-L03-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Orden de adverbios: 'will + probably/definitely' (afirmativo) frente a 'probably/definitely + won't' (negativo).",
    "'might / may' van siempre seguidos de verbo en forma base sin 'to' ni '-s'.",
    "'be likely to / be unlikely to + verbo base' ofrece precisión natural para informes y debates."
   ],
   "reflection_prompt_es": "¿Cuál de las cuatro estructuras de certeza usarías con más frecuencia al hablar de tu propio sector laboral?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U02-L03-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-03",
     "linked_exercise_id": "B1-U02-L03-EX01",
     "rationale_es": "Posición exacta de los adverbios de certeza en predicciones negativas con auxiliar contraído."
    },
    {
     "review_item_id": "REV-B1-U02-L03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-03",
     "linked_exercise_id": "B1-U02-L03-EX02",
     "rationale_es": "Uso correcto de verbos modales de posibilidad seguidos directamente de forma base."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000320401'::uuid,
    'B1-U02-L04',
    1,
    'published',
    'Workplace Trends & Future Goals Interviews',
    'Tendencias del trabajo y entrevistas sobre metas futuras',
    'Lee un artículo informativo sobre el futuro del trabajo y la educación continua (227 palabras) distinguiendo hechos actuales, planes confirmados y predicciones probables, y analiza un guion de entrevista sobre metas y sostenibilidad urbana.',
    22,
    $json${
 "prerequisites": [
  "B1-U02-L03"
 ],
 "learning_objectives": [
  "Distinguir hechos actuales, planes confirmados y predicciones con distintos grados de certeza en un artículo informativo B1 (227 palabras).",
  "Verificar afirmaciones verdaderas y falsas y emparejar evidencias exactas sin confundir certeza con posibilidad.",
  "Identificar metas personales, condiciones temporales ('as soon as / until') y predicciones inciertas en un guion de entrevista."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de lectura analítica y comprensión del guion de entrevista.",
  "Redacta un resumen breve de tres puntos distinguiendo un hecho actual, un plan confirmado y una predicción."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-03",
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "function_tags": [
  "FUN-B1-02"
 ],
 "pronunciation_tags": [
  "PRO-B1-02"
 ],
 "sections": [
  {
   "section_id": "B1-U02-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer un artículo informativo B1 diferenciando hechos actuales, planes fijos y predicciones matizadas.",
    "Detectar marcadores de probabilidad ('probably, might, unlikely to') para responder con rigor.",
    "Seguir una entrevista de dos partes sobre metas profesionales y tendencias urbanas."
   ]
  },
  {
   "section_id": "B1-U02-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura B1: distingue hechos, planes y proyecciones",
   "body_es": "En textos sobre tendencias futuras, un error habitual es leer una hipótesis ('might grow') como si fuera un hecho garantizado. Al leer el artículo, subraya los verbos en presente (hechos u horarios), los compromisos confirmados ('are launching / starts') y los marcadores de probabilidad ('will probably, is unlikely to')."
  },
  {
   "section_id": "B1-U02-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Cómo están cambiando el trabajo y la formación profesional",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "B1",
    "level_rationale": "Artículo informativo de 227 palabras sobre tendencias laborales, automatización y aprendizaje continuo; integra las 4 formas futuras, cláusulas temporales y matices de certeza.",
    "word_count": 227,
    "new_vocabulary_count": 4,
    "comprehension_objectives": [
     "Distinguir qué afirma el artículo como hecho presente frente a predicción probable o improbable.",
     "Identificar fechas confirmadas, causas y secuencias condicionadas mediante cláusulas temporales."
    ]
   },
   "passage_title_en": "Work and Learning in 2030: Practical Shifts Ahead",
   "passage_en": "Over the past five years, remote work has moved from a temporary emergency measure to a structured option in many service companies. Today, most international employers combine two or three office days with flexible home hours so teams can balance deep focus with in-person collaboration. According to a recent workforce forecast, hybrid arrangements will probably remain standard in design, engineering, and customer operations through 2030.\n\nAutomation is also reshaping everyday workflows across mid-sized organizations. Software tools already summarize meetings, track supply deliveries, and sort routine invoices, so administrative roles are changing rapidly. However, analysts emphasize that automation is unlikely to replace entire teams overnight. Instead, companies might invest more heavily in short reskilling courses so existing staff can manage new digital systems and handle complex client decisions.\n\nAdult education is adapting quickly to this shift. For instance, the Regional Technical Institute launches its next evening data program on October 12, and its advisory board is meeting next Thursday to approve two sustainability tracks. Students say flexible schedules and clear quarterly deadlines help them stick to a plan while working full-time.\n\nLooking ahead, career counselors give realistic advice: do not wait until an industry transforms completely before you update your skills or revise your resume. As soon as professionals identify a clear priority and set achievable quarterly milestones, they build steady resilience for whatever workplace trends emerge next.",
   "glossary_es": [
    {
     "en": "reskilling",
     "es": "reconversión profesional / aprendizaje de nuevas habilidades"
    },
    {
     "en": "overnight",
     "es": "de la noche a la mañana / de inmediato"
    },
    {
     "en": "workforce",
     "es": "fuerza laboral / conjunto de trabajadores"
    },
    {
     "en": "resilience",
     "es": "resiliencia / capacidad de adaptación"
    }
   ]
  },
  {
   "section_id": "B1-U02-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de entrevista: metas profesionales y ciudades sostenibles (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la vista de texto, lee este guion en voz alta aplicando la entonación ascendente en las cláusulas temporales. En la fase de audio se añadirá la grabación neural a ritmo B1 natural (~120 palabras/minuto).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 120,
    "speakers": [
     "Interviewer (female, US)",
     "Sofia (female, urban planner)",
     "Tomas (male, operations lead)"
    ]
   },
   "transcript_en": "Interviewer: Tomas, what is your next career milestone?\nTomas: As soon as I complete my English B1 program in November, I'm going to apply for a regional operations role. I won't leave my current position until I secure a clear training plan, though.\nInterviewer: And Sofia, how do you see urban transport evolving over the next five years?\nSofia: Public electric buses will definitely expand in mid-sized cities, and protected bike lanes are likely to double. Private cars probably won't disappear, but city centers might restrict older vehicles during peak hours.",
   "pronunciation_reading_cue_es": "Marca un tono ligeramente ascendente al final de 'in November [↗]' antes de bajar en 'regional operations role [↘]'; haz una breve pausa natural tras 'peak hours'."
  },
  {
   "section_id": "B1-U02-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de comprensión del artículo y la entrevista",
   "exercises": [
    {
     "exercise_id": "B1-U02-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según el artículo 'Work and Learning in 2030: Practical Shifts Ahead'.",
     "prompt": "¿Qué destacan los analistas sobre el impacto de la automatización en los equipos?",
     "options": [
      {
       "id": "a",
       "text": "It will definitely eliminate all service jobs by next year."
      },
      {
       "id": "b",
       "text": "It is unlikely to replace entire teams overnight, and companies might invest more in short reskilling courses."
      },
      {
       "id": "c",
       "text": "It has no effect on administrative tasks or daily workflows."
      },
      {
       "id": "d",
       "text": "It will force universities to close all evening programs."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según el último párrafo del artículo.",
     "prompt": "¿Qué consejo práctico dan los orientadores laborales ('career counselors')?",
     "options": [
      {
       "id": "a",
       "text": "Wait until an entire industry changes before learning anything new."
      },
      {
       "id": "b",
       "text": "Update your skills early by identifying a priority and setting achievable quarterly milestones."
      },
      {
       "id": "c",
       "text": "Avoid hybrid work arrangements until 2030."
      },
      {
       "id": "d",
       "text": "Change careers every three months regardless of your goals."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el artículo.",
     "prompt": "According to the article, automation is expected to replace entire teams overnight.",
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
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el artículo.",
     "prompt": "The Regional Technical Institute's advisory board is meeting next Thursday to approve two sustainability tracks.",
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
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada afirmación del artículo con la categoría temporal o de certeza que representa.",
     "prompt": "Relaciona enunciado del texto y categoría:",
     "left_items": [
      {
       "id": "L1",
       "text": "The evening data program launches on October 12."
      },
      {
       "id": "L2",
       "text": "The advisory board is meeting next Thursday."
      },
      {
       "id": "L3",
       "text": "Hybrid arrangements will probably remain standard."
      },
      {
       "id": "L4",
       "text": "Automation is unlikely to replace entire teams overnight."
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Confirmed appointment / meeting arrangement"
      },
      {
       "id": "R2",
       "text": "Low-probability prediction"
      },
      {
       "id": "R3",
       "text": "Fixed official course schedule"
      },
      {
       "id": "R4",
       "text": "Probable trend forecast"
      }
     ],
     "skill_tags": [
      "reading",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L04-EX06",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el mes en que Tomás termina su programa de inglés según el guion de la entrevista.",
     "prompt": "Escribe el mes mencionado por Tomás en la entrevista (1 palabra en inglés):",
     "stimulus": "Tomas plans to apply for a regional operations role as soon as he finishes his English B1 program in ___.",
     "input_hint_es": "Escribe el mes en inglés (con mayúscula inicial).",
     "skill_tags": [
      "reading",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U02-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: nota analítica sobre tendencias en tu campo",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Redacta un párrafo breve (70–90 palabras) comentando cómo evolucionará tu área profesional o de interés en los próximos cinco años. Incluye un hecho actual, una predicción probable ('will probably / is likely to'), una predicción poco probable ('is unlikely to / probably won't') y una acción personal condicionada con 'as soon as' o 'before'.",
   "required_elements_es": [
    "Un hecho presente claro sobre tu sector.",
    "Al menos dos grados distintos de certeza en tus predicciones.",
    "Una cláusula temporal futura correcta sin 'will'."
   ],
   "model_response_en": "In project management, digital collaboration tools are already part of daily work. Over the next five years, AI assistants will probably handle more routine scheduling, but automation is unlikely to replace human leadership and client negotiation. To stay prepared, I'm going to complete a communication workshop this autumn. As soon as I finish it, I will apply those methods to my weekly team reviews.",
   "model_response_es": "En la gestión de proyectos, las herramientas de colaboración digital ya forman parte del trabajo diario. Durante los próximos cinco años, los asistentes de IA probablemente gestionarán más programación rutinaria, pero es poco probable que la automatización reemplace el liderazgo humano y la negociación con clientes. Para mantenerme preparado, voy a completar un taller de comunicación este otoño. En cuanto lo termine, aplicaré esos métodos en mis revisiones semanales de equipo.",
   "self_assessment_checklist_es": [
    "¿Diferencié claramente hechos actuales de predicciones matizadas?",
    "¿Apliqué el orden correcto en 'will probably / probably won't / is unlikely to'?",
    "¿Evité 'will' dentro de mi cláusula temporal?"
   ]
  },
  {
   "section_id": "B1-U02-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "En lectura B1, identificar si el autor usa presente simple, presente continuo, 'will probably' o 'is unlikely to' evita malas interpretaciones.",
    "Los términos 'reskilling', 'workforce' y 'resilience' son frecuentes en artículos sobre el futuro laboral.",
    "En entrevistas, las cláusulas temporales ('as soon as', 'until') expresan con precisión las condiciones de un plan."
   ],
   "reflection_prompt_es": "¿Qué tendencia del artículo coincide más con lo que observas hoy en tu entorno laboral o académico?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U02-L04-01",
     "target_type": "reading_strategy",
     "target_ref": "GRM-B1-03",
     "linked_exercise_id": "B1-U02-L04-EX05",
     "rationale_es": "Distinguir horarios oficiales, citas confirmadas y grados de probabilidad en un artículo de tendencias."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000320501'::uuid,
    'B1-U02-L05',
    1,
    'published',
    'Integration: 12-Month Personal Action Plan',
    'Integración: propuesta de plan personal a 12 meses',
    'Integra todo lo aprendido en B1-U02: combina las cuatro formas futuras, cláusulas temporales sin will, grados de certeza calibrados y variantes US/UK de planificación en un plan personal de 12 meses.',
    22,
    $json${
 "prerequisites": [
  "B1-U02-L04"
 ],
 "learning_objectives": [
  "Combinar las cuatro formas futuras y las cláusulas temporales ('when, as soon as, before, after, until') en un discurso continuo coherente.",
  "Reconocer y utilizar equivalentes clave US/UK en contextos profesionales y académicos ('schedule/timetable', 'program/programme', 'resume/CV', 'organize/organise', 'analyze/analyse').",
  "Redactar y exponer en voz alta una propuesta de plan personal a 12 meses (130–170 palabras) autoevaluada con rúbrica de 5 criterios."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de la Unidad B1-U02.",
  "Redacta un plan personal a 12 meses cumpliendo los 5 criterios de la rúbrica de autoevaluación."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-03",
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "function_tags": [
  "FUN-B1-02"
 ],
 "pronunciation_tags": [
  "PRO-B1-02"
 ],
 "sections": [
  {
   "section_id": "B1-U02-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Dominar el vocabulario de análisis y ejecución de metas ('analyze/analyse, achievable, stick to a plan').",
    "Integrar formas futuras, cláusulas temporales y grados de certeza sin contradicciones.",
    "Producir un plan de acción de 12 meses sólido y listo para la Evaluación de Unidad."
   ]
  },
  {
   "section_id": "B1-U02-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Evaluar y sostener un plan de acción",
   "vocab_refs": [
    "VOC-B1-02-14",
    "VOC-B1-02-15",
    "VOC-B1-02-16"
   ],
   "pronunciation_tip_es": "Al presentar un plan en voz alta (PRO-B1-02), apoya la claridad en el patrón entonativo de dos cláusulas: tono ascendente antes de la coma ('Before we launch [↗],') y tono descendente firme al cerrar ('we'll analyze the results [↘].')."
  },
  {
   "section_id": "B1-U02-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Síntesis B1-U02: equivalentes US/UK y lista de verificación de errores",
   "blocks": [
    {
     "subtitle_es": "1. Equivalentes US (base del curso) vs. UK en planificación y carrera",
     "body_es": "schedule (US) = timetable (UK) · program (US) = programme (UK) · resume (US) = CV (UK) · organize (US) = organise (UK) · analyze (US) = analyse (UK). En contextos internacionales conviene mantener coherencia dentro de un mismo documento."
    },
    {
     "subtitle_es": "2. Los 5 errores clave que ya sabes evitar en B1-U02",
     "body_es": "(1) Nunca usar 'will' después de 'when, as soon as, before, after, until'. (2) Usar Present Simple para horarios oficiales ('The flight leaves at 7:15') y Present Continuous para citas agendadas ('I'm meeting the team at 10:00'). (3) Colocar 'probably/definitely' ANTES de 'won't' ('probably won't') y DESPUÉS de 'will' ('will probably'). (4) No añadir 'to' tras 'might / may'. (5) Incluir 'be' + 'to' en 'is likely to / is unlikely to'."
    }
   ]
  },
  {
   "section_id": "B1-U02-L05-S04",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: presentando un plan de desarrollo a 12 meses",
   "context_es": "Andrea revisa su propuesta de desarrollo profesional a 12 meses con su gerente, Mark.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Mark",
     "en": "Thanks for preparing your 12-month proposal, Andrea. How are you going to structure the first quarter?",
     "es": "Gracias por preparar tu propuesta a 12 meses, Andrea. ¿Cómo vas a estructurar el primer trimestre?"
    },
    {
     "speaker": "Andrea",
     "en": "First, my analytics program starts on October 5, and I'm meeting the operations lead next Tuesday to align priorities.",
     "es": "Primero, mi programa de analítica comienza el 5 de octubre, y me reúno con el líder de operaciones el próximo martes para alinear prioridades."
    },
    {
     "speaker": "Mark",
     "en": "Excellent. When will you share the initial findings with the regional team?",
     "es": "Excelente. ¿Cuándo compartirás los hallazgos iniciales con el equipo regional?"
    },
    {
     "speaker": "Andrea",
     "en": "As soon as we analyze the Q1 survey data, I'll present a concise summary. We won't propose major budget changes until we test the new workflow.",
     "es": "En cuanto analicemos los datos de la encuesta del primer trimestre, presentaré un resumen conciso. No propondremos cambios grandes de presupuesto hasta probar el nuevo flujo de trabajo."
    },
    {
     "speaker": "Mark",
     "en": "That sounds realistic and achievable. Do you foresee any obstacles?",
     "es": "Eso suena realista y alcanzable. ¿Prevés algún obstáculo?"
    },
    {
     "speaker": "Andrea",
     "en": "Implementation might take slightly longer during peak season, so we'll probably add a two-week buffer to stick to the plan.",
     "es": "La implementación podría tomar un poco más durante la temporada alta, así que probablemente añadiremos un margen de dos semanas para ceñirnos al plan."
    }
   ],
   "guided_observation_es": "Este diálogo combina en seis turnos todas las piezas de B1-U02: Present Simple ('starts'), Present Continuous ('I'm meeting'), 'be going to' ('are you going to structure'), cláusulas temporales sin 'will' ('As soon as we analyze', 'until we test') y certeza matizada ('might take', 'we'll probably add')."
  },
  {
   "section_id": "B1-U02-L05-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de toda la Unidad B1-U02",
   "exercises": [
    {
     "exercise_id": "B1-U02-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración que combina correctamente horario fijo y cita confirmada.",
     "prompt": "¿Cuál de las siguientes oraciones usa los dos tiempos futuros con total precisión?",
     "options": [
      {
       "id": "a",
       "text": "The flight is leaving at 7:15, and I meet the team at 10:00."
      },
      {
       "id": "b",
       "text": "The flight leaves at 7:15, and I'm meeting the team at 10:00."
      },
      {
       "id": "c",
       "text": "The flight will leaves at 7:15, and I'm going to meeting the team at 10:00."
      },
      {
       "id": "d",
       "text": "The flight left at 7:15 tomorrow, and I'm meeting the team at 10:00."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la colocación verbal que significa 'ceñirse a un plan / mantener el plan'.",
     "prompt": "Escribe el verbo que completa la colocación (1 palabra):",
     "stimulus": "Clear monthly checkpoints make it easier to ___ to a plan.",
     "input_hint_es": "Escribe 1 verbo en inglés.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar un paso previo antes de una decisión final.",
     "prompt": "Construye la oración con cláusula temporal futura:",
     "tokens": [
      "decision.",
      "know",
      "make",
      "I",
      "before",
      "final",
      "you",
      "a",
      "I'll",
      "let"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-04"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "hard",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el orden del adverbio de certeza en esta predicción negativa.",
     "prompt": "Reescribe la oración colocando 'probably' en la posición natural correcta:",
     "stimulus": "The budget won't probably change this quarter.",
     "input_hint_es": "Reescribe la oración completa corrigiendo el orden de 'probably' y 'won't'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada término en inglés estadounidense (US) con su equivalente británico (UK).",
     "prompt": "Relaciona la variante US con su equivalente UK:",
     "left_items": [
      {
       "id": "L1",
       "text": "schedule"
      },
      {
       "id": "L2",
       "text": "program"
      },
      {
       "id": "L3",
       "text": "resume"
      },
      {
       "id": "L4",
       "text": "analyze"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "programme"
      },
      {
       "id": "R2",
       "text": "analyse"
      },
      {
       "id": "R3",
       "text": "timetable"
      },
      {
       "id": "R4",
       "text": "CV"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "easy",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U02-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe el adjetivo derivado de 'achieve' que significa 'alcanzable / realizable'.",
     "prompt": "¿Qué adjetivo de 1 palabra completa la frase sobre metas realistas?",
     "stimulus": "Every quarterly target in our proposal must be realistic and ___.",
     "input_hint_es": "Escribe 1 adjetivo en inglés.",
     "skill_tags": [
      "vocabulary",
      "writing"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U02-L05-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: propuesta de plan personal a 12 meses",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 130–170 palabras): Redacta una propuesta de plan personal o profesional a 12 meses con tres bloques (meta y prioridad, cronograma con pasos condicionados y evaluación realista de riesgos). Integra al menos 3 formas futuras distintas, 3 cláusulas temporales sin 'will' ('when, as soon as, before, until') y 2 expresiones de certeza calibrada.\nParte B (Exposición oral autoguiada, 90 segundos): Presenta tu plan en voz alta cuidando la entonación ascendente-descendente en las oraciones de dos cláusulas.",
   "required_elements_es": [
    "Meta a mediano/largo plazo y prioridad principal claramente expresadas.",
    "Al menos tres formas futuras distintas (entre Present Simple, Present Continuous, 'be going to' y 'will').",
    "Al menos tres cláusulas temporales ('when, as soon as, before, after, until') con Present Simple tras el conector.",
    "Al menos dos grados de certeza distintos ('will probably', 'probably won't', 'might', 'is likely/unlikely to').",
    "Extensión entre 130 y 170 palabras en tono adulto, estructurado y coherente."
   ],
   "model_response_en": "My main long-term goal for the next 12 months is to move into an international coordination role. My first priority is strengthening my business English and analytical skills. My B1 English course starts on Monday at 7:00 p.m., and I'm meeting my mentor next Thursday to organize an achievable quarterly schedule.\n\nI'm going to follow a step-by-step strategy. As soon as I complete this level, I will update my resume and prepare two bilingual case studies. Before I apply for any external openings, I'm going to ask two senior colleagues to analyze my portfolio. I won't make a career move until I feel ready to lead weekly meetings in English.\n\nI know the transition might take longer than expected, and suitable roles probably won't appear immediately. However, demand for bilingual coordinators is likely to grow, and if I stick to my plan, I will definitely make measurable progress this year.",
   "model_response_es": "Mi principal meta a largo plazo para los próximos 12 meses es pasar a un puesto de coordinación internacional. Mi primera prioridad es fortalecer mi inglés de negocios y mis habilidades analíticas. Mi curso de inglés B1 comienza el lunes a las 7:00 p. m. y me reúno con mi mentor el próximo jueves para organizar un cronograma trimestral alcanzable.\n\nVoy a seguir una estrategia paso a paso. En cuanto complete este nivel, actualizaré mi currículum y prepararé dos casos de estudio bilingües. Antes de postularme a vacantes externas, voy a pedir a dos colegas sénior que analicen mi portafolio. No daré un salto laboral hasta sentirme listo para dirigir reuniones semanales en inglés.\n\nSé que la transición podría tomar más tiempo del esperado y probablemente no aparecerán puestos adecuados de inmediato. Sin embargo, es probable que crezca la demanda de coordinadores bilingües, y si me ciño a mi plan, sin duda lograré un progreso medible este año.",
   "rubric_self_assessment": [
    {
     "criterion_es": "Contraste preciso de formas futuras",
     "check_es": "Usé al menos tres formas futuras distintas (horario, cita, intención o promesa) con su función correcta."
    },
    {
     "criterion_es": "Cláusulas temporales sin 'will'",
     "check_es": "Incluí al menos tres cláusulas temporales ('when, as soon as, before, until') seguidas de Present Simple y con coma cuando abren la oración."
    },
    {
     "criterion_es": "Certeza calibrada",
     "check_es": "Incluí al menos dos matices de probabilidad con orden correcto ('will probably', 'probably won't', 'might', 'is likely to')."
    },
    {
     "criterion_es": "Léxico y cohesión B1",
     "check_es": "Integré vocabulario de VOC-B1-02 ('long-term goal, priority, strategy, achievable, stick to a plan') en 130–170 palabras."
    },
    {
     "criterion_es": "Exposición oral de 90 segundos",
     "check_es": "Practiqué la exposición en voz alta cuidando la entonación ascendente al cerrar cada cláusula temporal inicial."
    }
   ]
  },
  {
   "section_id": "B1-U02-L05-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de la Unidad B1-U02 y siguiente paso",
   "summary_points_es": [
    "Ya dominas el contraste de las cuatro formas futuras, las cláusulas temporales futuras sin 'will' y la expresión calibrada de certeza.",
    "Antes de avanzar, realiza la Evaluación de Unidad B1-U02 (10 ítems objetivos + tarea productiva autoevaluada).",
    "Los conceptos clave y cualquier ítem fallado pasan automáticamente a tu Centro de Repaso determinista."
   ],
   "reflection_prompt_es": "¿Qué parte de tu plan personal a 12 meses te pareció más retadora de formular en inglés con precisión?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U02-L05-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-03",
     "linked_exercise_id": "B1-U02-L05-EX01",
     "rationale_es": "Combinación precisa de horario oficial y cita confirmada dentro de una misma oración."
    },
    {
     "review_item_id": "REV-B1-U02-L05-02",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-B1-02-04",
     "linked_exercise_id": "B1-U02-L05-EX05",
     "rationale_es": "Equivalencias clave entre inglés estadounidense y británico en planificación y desarrollo profesional."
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
  and l.unit_id = 'B1-U02'
  and l.current_published_version_id is null;

-- 3. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('B1-U02-L01-EX01', 'B1-U02-L01', 1),
  ('B1-U02-L01-EX02', 'B1-U02-L01', 2),
  ('B1-U02-L01-EX03', 'B1-U02-L01', 3),
  ('B1-U02-L01-EX04', 'B1-U02-L01', 4),
  ('B1-U02-L01-EX05', 'B1-U02-L01', 5),
  ('B1-U02-L01-EX06', 'B1-U02-L01', 6),
  ('B1-U02-L02-EX01', 'B1-U02-L02', 1),
  ('B1-U02-L02-EX02', 'B1-U02-L02', 2),
  ('B1-U02-L02-EX03', 'B1-U02-L02', 3),
  ('B1-U02-L02-EX04', 'B1-U02-L02', 4),
  ('B1-U02-L02-EX05', 'B1-U02-L02', 5),
  ('B1-U02-L02-EX06', 'B1-U02-L02', 6),
  ('B1-U02-L03-EX01', 'B1-U02-L03', 1),
  ('B1-U02-L03-EX02', 'B1-U02-L03', 2),
  ('B1-U02-L03-EX03', 'B1-U02-L03', 3),
  ('B1-U02-L03-EX04', 'B1-U02-L03', 4),
  ('B1-U02-L03-EX05', 'B1-U02-L03', 5),
  ('B1-U02-L03-EX06', 'B1-U02-L03', 6),
  ('B1-U02-L04-EX01', 'B1-U02-L04', 1),
  ('B1-U02-L04-EX02', 'B1-U02-L04', 2),
  ('B1-U02-L04-EX03', 'B1-U02-L04', 3),
  ('B1-U02-L04-EX04', 'B1-U02-L04', 4),
  ('B1-U02-L04-EX05', 'B1-U02-L04', 5),
  ('B1-U02-L04-EX06', 'B1-U02-L04', 6),
  ('B1-U02-L05-EX01', 'B1-U02-L05', 1),
  ('B1-U02-L05-EX02', 'B1-U02-L05', 2),
  ('B1-U02-L05-EX03', 'B1-U02-L05', 3),
  ('B1-U02-L05-EX04', 'B1-U02-L05', 4),
  ('B1-U02-L05-EX05', 'B1-U02-L05', 5),
  ('B1-U02-L05-EX06', 'B1-U02-L05', 6)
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
    '20000000-0000-4000-8000-000000320101'::uuid,
    'B1-U02-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U02-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma verbal más natural para un horario oficial de tren.",
 "prompt": "According to the official schedule, the morning train to Boston ___ at 6:40 a.m.",
 "options": [
  {
   "id": "a",
   "text": "is going to leaving"
  },
  {
   "id": "b",
   "text": "leaves"
  },
  {
   "id": "c",
   "text": "will leaving"
  },
  {
   "id": "d",
   "text": "left"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320102'::uuid,
    'B1-U02-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U02-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma más natural para una decisión espontánea tomada en el momento.",
 "prompt": "A: \"We don't have enough copies of the budget report.\" B: \"Don't worry, ___ ten more right now.\"",
 "options": [
  {
   "id": "a",
   "text": "I print"
  },
  {
   "id": "b",
   "text": "I'm printing"
  },
  {
   "id": "c",
   "text": "I'll print"
  },
  {
   "id": "d",
   "text": "I going to print"
  }
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320103'::uuid,
    'B1-U02-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con Present Continuous para una reunión ya confirmada en agenda.",
 "prompt": "Completa con la forma en Present Continuous de 'meet' (2 palabras, con o sin contracción):",
 "stimulus": "I already booked the conference room. I ___ (meet) the finance director at 3:00 p.m. tomorrow.",
 "input_hint_es": "Usa 'am meeting' o ''m meeting'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320104'::uuid,
    'B1-U02-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con Present Simple para la fecha oficial de inicio de un programa.",
 "prompt": "Escribe la forma correcta en Present Simple de 'start' (1 palabra):",
 "stimulus": "The next certification program ___ (start) on October 6.",
 "input_hint_es": "Escribe 1 palabra (tercera persona singular).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320105'::uuid,
    'B1-U02-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U02-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar un horario fijo de vuelo.",
 "prompt": "Construye la oración sobre el horario del vuelo:",
 "tokens": [
  "leaves",
  "7:15.",
  "flight",
  "at",
  "The"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320106'::uuid,
    'B1-U02-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U02-L01-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada forma de futuro con su función comunicativa principal.",
 "prompt": "Relaciona forma verbal y contexto de uso:",
 "left_items": [
  {
   "id": "L1",
   "text": "will ('I'll send the file now.')"
  },
  {
   "id": "L2",
   "text": "be going to ('I'm going to study Python.')"
  },
  {
   "id": "L3",
   "text": "Present Continuous ('I'm meeting Sara at 4:00.')"
  },
  {
   "id": "L4",
   "text": "Present Simple ('The seminar starts at 9:00.')"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Fixed official timetable or published schedule"
  },
  {
   "id": "R2",
   "text": "Spontaneous decision, offer, or promise"
  },
  {
   "id": "R3",
   "text": "Confirmed appointment or social arrangement"
  },
  {
   "id": "R4",
   "text": "Prior personal intention or goal"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000320201'::uuid,
    'B1-U02-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U02-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma verbal correcta tras el conector temporal 'As soon as'.",
 "prompt": "As soon as I ___ this training program, I'm going to apply for a promotion.",
 "options": [
  {
   "id": "a",
   "text": "will finish"
  },
  {
   "id": "b",
   "text": "finish"
  },
  {
   "id": "c",
   "text": "am finishing to"
  },
  {
   "id": "d",
   "text": "finished"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320202'::uuid,
    'B1-U02-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con Present Simple en tercera persona singular tras 'until'.",
 "prompt": "Escribe la forma correcta de 'approve' en cláusula temporal futura (1 palabra):",
 "stimulus": "We won't sign the contract until the director ___ (approve) the budget.",
 "input_hint_es": "Present Simple en tercera persona singular (1 palabra).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320203'::uuid,
    'B1-U02-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con Present Simple tras el conector 'before'.",
 "prompt": "Escribe la forma correcta de 'make' sin usar 'will' (1 palabra):",
 "stimulus": "I'll call you before I ___ (make) a final decision.",
 "input_hint_es": "Present Simple (1 palabra).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320204'::uuid,
    'B1-U02-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U02-L02-EX04",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para formar una oración con 'when' + presente simple.",
 "prompt": "Construye la oración futura con cláusula temporal:",
 "tokens": [
  "link.",
  "you",
  "home,",
  "I'll",
  "get",
  "When",
  "send",
  "the",
  "I"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320205'::uuid,
    'B1-U02-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U02-L02-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error típico del español eliminando 'will' de la cláusula temporal.",
 "prompt": "Reescribe la oración corrigiendo el tiempo verbal tras 'after':",
 "stimulus": "We will start the workshop after Ana will arrive.",
 "input_hint_es": "Reescribe la oración completa usando Present Simple tras 'after'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320206'::uuid,
    'B1-U02-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U02-L02-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe el conector temporal de tres palabras que significa 'en cuanto / tan pronto como'.",
 "prompt": "¿Qué conector temporal de 3 palabras completa el sentido de inmediatez?",
 "stimulus": "___ I receive the confirmation email, I'll forward it to the team.",
 "input_hint_es": "Escribe 3 palabras en inglés.",
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320301'::uuid,
    'B1-U02-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U02-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración con el orden correcto del adverbio 'probably' en negativo.",
 "prompt": "¿Cuál de estas predicciones negativas tiene el orden natural correcto en inglés?",
 "options": [
  {
   "id": "a",
   "text": "Physical offices won't probably disappear."
  },
  {
   "id": "b",
   "text": "Physical offices probably won't disappear."
  },
  {
   "id": "c",
   "text": "Physical offices won't disappear probably."
  },
  {
   "id": "d",
   "text": "Probably won't physical offices disappear."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320302'::uuid,
    'B1-U02-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U02-L03-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la opción gramaticalmente correcta para expresar posibilidad incierta.",
 "prompt": "I'm not certain about the launch date — the approval process ___ longer than expected.",
 "options": [
  {
   "id": "a",
   "text": "might to take"
  },
  {
   "id": "b",
   "text": "might taking"
  },
  {
   "id": "c",
   "text": "might take"
  },
  {
   "id": "d",
   "text": "mights take"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320303'::uuid,
    'B1-U02-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la estructura 'be unlikely to' con las dos palabras que faltan.",
 "prompt": "Completa para expresar que es poco probable que la demanda caiga (2 palabras):",
 "stimulus": "According to the forecast, demand for clean energy is ___ ___ fall next year.",
 "input_hint_es": "Escribe 2 palabras: adjetivo + partícula (ej. unlikely ...).",
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320304'::uuid,
    'B1-U02-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L03-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'will' y el adverbio de certeza 'definitely' en el orden afirmativo correcto.",
 "prompt": "Escribe las 2 palabras en el orden correcto (auxiliar + adverbio):",
 "stimulus": "Digital literacy ___ ___ remain a top requirement for modern teams.",
 "input_hint_es": "Escribe 2 palabras en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320305'::uuid,
    'B1-U02-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U02-L03-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar una predicción probable sobre el trabajo remoto.",
 "prompt": "Construye la predicción con el orden correcto:",
 "tokens": [
  "grow.",
  "probably",
  "work",
  "to",
  "continue",
  "Remote",
  "will"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320306'::uuid,
    'B1-U02-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U02-L03-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada expresión de predicción con el nivel de certeza que comunica.",
 "prompt": "Relaciona expresión y grado de certeza:",
 "left_items": [
  {
   "id": "L1",
   "text": "will definitely happen"
  },
  {
   "id": "L2",
   "text": "is likely to happen"
  },
  {
   "id": "L3",
   "text": "might happen"
  },
  {
   "id": "L4",
   "text": "is unlikely to happen"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Low probability (probably not)"
  },
  {
   "id": "R2",
   "text": "Uncertain possibility (around 50%)"
  },
  {
   "id": "R3",
   "text": "Near certainty (95%+)"
  },
  {
   "id": "R4",
   "text": "High probability (around 75%)"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000320401'::uuid,
    'B1-U02-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "B1-U02-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según el artículo 'Work and Learning in 2030: Practical Shifts Ahead'.",
 "prompt": "¿Qué destacan los analistas sobre el impacto de la automatización en los equipos?",
 "options": [
  {
   "id": "a",
   "text": "It will definitely eliminate all service jobs by next year."
  },
  {
   "id": "b",
   "text": "It is unlikely to replace entire teams overnight, and companies might invest more in short reskilling courses."
  },
  {
   "id": "c",
   "text": "It has no effect on administrative tasks or daily workflows."
  },
  {
   "id": "d",
   "text": "It will force universities to close all evening programs."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320402'::uuid,
    'B1-U02-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "B1-U02-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según el último párrafo del artículo.",
 "prompt": "¿Qué consejo práctico dan los orientadores laborales ('career counselors')?",
 "options": [
  {
   "id": "a",
   "text": "Wait until an entire industry changes before learning anything new."
  },
  {
   "id": "b",
   "text": "Update your skills early by identifying a priority and setting achievable quarterly milestones."
  },
  {
   "id": "c",
   "text": "Avoid hybrid work arrangements until 2030."
  },
  {
   "id": "d",
   "text": "Change careers every three months regardless of your goals."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320403'::uuid,
    'B1-U02-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "B1-U02-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el artículo.",
 "prompt": "According to the article, automation is expected to replace entire teams overnight.",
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
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320404'::uuid,
    'B1-U02-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "B1-U02-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el artículo.",
 "prompt": "The Regional Technical Institute's advisory board is meeting next Thursday to approve two sustainability tracks.",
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
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320405'::uuid,
    'B1-U02-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U02-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada afirmación del artículo con la categoría temporal o de certeza que representa.",
 "prompt": "Relaciona enunciado del texto y categoría:",
 "left_items": [
  {
   "id": "L1",
   "text": "The evening data program launches on October 12."
  },
  {
   "id": "L2",
   "text": "The advisory board is meeting next Thursday."
  },
  {
   "id": "L3",
   "text": "Hybrid arrangements will probably remain standard."
  },
  {
   "id": "L4",
   "text": "Automation is unlikely to replace entire teams overnight."
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Confirmed appointment / meeting arrangement"
  },
  {
   "id": "R2",
   "text": "Low-probability prediction"
  },
  {
   "id": "R3",
   "text": "Fixed official course schedule"
  },
  {
   "id": "R4",
   "text": "Probable trend forecast"
  }
 ],
 "skill_tags": [
  "reading",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000320406'::uuid,
    'B1-U02-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L04-EX06",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el mes en que Tomás termina su programa de inglés según el guion de la entrevista.",
 "prompt": "Escribe el mes mencionado por Tomás en la entrevista (1 palabra en inglés):",
 "stimulus": "Tomas plans to apply for a regional operations role as soon as he finishes his English B1 program in ___.",
 "input_hint_es": "Escribe el mes en inglés (con mayúscula inicial).",
 "skill_tags": [
  "reading",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320501'::uuid,
    'B1-U02-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U02-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración que combina correctamente horario fijo y cita confirmada.",
 "prompt": "¿Cuál de las siguientes oraciones usa los dos tiempos futuros con total precisión?",
 "options": [
  {
   "id": "a",
   "text": "The flight is leaving at 7:15, and I meet the team at 10:00."
  },
  {
   "id": "b",
   "text": "The flight leaves at 7:15, and I'm meeting the team at 10:00."
  },
  {
   "id": "c",
   "text": "The flight will leaves at 7:15, and I'm going to meeting the team at 10:00."
  },
  {
   "id": "d",
   "text": "The flight left at 7:15 tomorrow, and I'm meeting the team at 10:00."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320502'::uuid,
    'B1-U02-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U02-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la colocación verbal que significa 'ceñirse a un plan / mantener el plan'.",
 "prompt": "Escribe el verbo que completa la colocación (1 palabra):",
 "stimulus": "Clear monthly checkpoints make it easier to ___ to a plan.",
 "input_hint_es": "Escribe 1 verbo en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320503'::uuid,
    'B1-U02-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U02-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar un paso previo antes de una decisión final.",
 "prompt": "Construye la oración con cláusula temporal futura:",
 "tokens": [
  "decision.",
  "know",
  "make",
  "I",
  "before",
  "final",
  "you",
  "a",
  "I'll",
  "let"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "hard",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320504'::uuid,
    'B1-U02-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U02-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el orden del adverbio de certeza en esta predicción negativa.",
 "prompt": "Reescribe la oración colocando 'probably' en la posición natural correcta:",
 "stimulus": "The budget won't probably change this quarter.",
 "input_hint_es": "Reescribe la oración completa corrigiendo el orden de 'probably' y 'won't'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000320505'::uuid,
    'B1-U02-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U02-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada término en inglés estadounidense (US) con su equivalente británico (UK).",
 "prompt": "Relaciona la variante US con su equivalente UK:",
 "left_items": [
  {
   "id": "L1",
   "text": "schedule"
  },
  {
   "id": "L2",
   "text": "program"
  },
  {
   "id": "L3",
   "text": "resume"
  },
  {
   "id": "L4",
   "text": "analyze"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "programme"
  },
  {
   "id": "R2",
   "text": "analyse"
  },
  {
   "id": "R3",
   "text": "timetable"
  },
  {
   "id": "R4",
   "text": "CV"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000320506'::uuid,
    'B1-U02-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U02-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe el adjetivo derivado de 'achieve' que significa 'alcanzable / realizable'.",
 "prompt": "¿Qué adjetivo de 1 palabra completa la frase sobre metas realistas?",
 "stimulus": "Every quarterly target in our proposal must be realistic and ___.",
 "input_hint_es": "Escribe 1 adjetivo en inglés.",
 "skill_tags": [
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-02"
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "leaves",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Para horarios oficiales fijos de trenes, vuelos y cursos usamos Present Simple ('leaves').",
 "feedback_incorrect_es": "Los horarios publicados ('According to the official schedule') usan Present Simple: 'the morning train leaves at 6:40 a.m.'.",
 "feedback_by_distractor": {
  "a": "Tras 'going to' nunca se usa '-ing' ('*going to leaving' es agramatical).",
  "c": "Tras 'will' va siempre el verbo en forma base ('leave'), jamás '-ing'.",
  "d": "'left' es pasado simple; un horario publicado de salida usa Present Simple ('leaves')."
 },
 "explanation_es": "Horarios fijos oficiales (trenes, vuelos, clases, programas) → Present Simple ('leaves', 'starts', 'opens').",
 "example_en": "According to the official schedule, the morning train leaves at 6:40 a.m.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I'll print",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! Para una decisión u oferta espontánea en el momento de hablar usamos 'will' ('I'll print').",
 "feedback_incorrect_es": "Como la persona decide ayudar en ese mismo instante ('right now'), la forma natural es 'I'll print'.",
 "feedback_by_distractor": {
  "a": "'I print' expresa un hábito general, no una oferta inmediata en el momento.",
  "b": "'I'm printing' describe una acción ya en curso o una cita previamente acordada, no una reacción espontánea.",
  "d": "Además de omitir el verbo 'be' ('*I going to'), 'be going to' es para planes ya decididos antes de hablar."
 },
 "explanation_es": "Decisión espontánea / oferta inmediata → 'will' ('I'll print ten more right now').",
 "example_en": "Don't worry, I'll print ten more copies right now.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "am meeting",
 "accepted_answers": [
  "am meeting",
  "'m meeting"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Como la sala ya está reservada y la cita tiene hora fija, usamos Present Continuous ('am meeting' / ''m meeting').",
 "feedback_incorrect_es": "Para reuniones y citas ya confirmadas con hora y lugar usa Present Continuous: 'am meeting' (o ''m meeting').",
 "common_error_feedback": {
  "meet": "El Present Simple se reserva para horarios oficiales de transporte o programas, no para citas personales agendadas; usa 'am meeting'.",
  "will meet": "'will' sugiere una decisión espontánea; como la sala ya está reservada usa Present Continuous: 'am meeting'."
 },
 "explanation_es": "Cita confirmada con hora, lugar o persona → Present Continuous ('I'm meeting the finance director at 3:00 p.m.').",
 "example_en": "I'm meeting the finance director at 3:00 p.m. tomorrow.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L01-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "starts",
 "accepted_answers": [
  "starts"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Un programa con fecha oficial de inicio usa Present Simple en tercera persona singular: 'starts'.",
 "feedback_incorrect_es": "Para el calendario oficial de un curso o programa usamos Present Simple con '-s' en tercera persona singular: 'starts'.",
 "common_error_feedback": {
  "start": "'The next certification program' es tercera persona singular (it): requiere '-s' → 'starts'.",
  "will start": "El ejercicio pide Present Simple para horario oficial (1 palabra): 'starts'."
 },
 "explanation_es": "Fechas y horarios fijos de programas o cursos → Present Simple ('The program starts on October 6.').",
 "example_en": "The next certification program starts on October 6.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "The flight leaves at 7:15.",
 "expected_token_order": [
  "The",
  "flight",
  "leaves",
  "at",
  "7:15."
 ],
 "accepted_answers": [
  "The flight leaves at 7:15."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Horario de vuelo expresado con Present Simple y preposición 'at' para la hora exacta.",
 "feedback_incorrect_es": "Verifica el orden: 'The flight' + 'leaves' + 'at 7:15.'.",
 "explanation_es": "Sujeto ('The flight') + Present Simple ('leaves') + 'at' + hora exacta.",
 "example_en": "The flight leaves at 7:15.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R2",
  "L2": "R4",
  "L3": "R3",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Excelente! Dominas el mapa funcional de las cuatro formas futuras en inglés B1.",
 "feedback_incorrect_es": "Revisa cada par: will → decisión/oferta espontánea (R2); be going to → intención previa (R4); Present Continuous → cita confirmada (R3); Present Simple → horario oficial fijo (R1).",
 "explanation_es": "Elegir la forma futura depende siempre de la intención comunicativa, no solo del hecho de hablar del futuro.",
 "example_en": "I'll send it; I'm going to study; I'm meeting Sara; The seminar starts at 9:00.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "finish",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Tras 'As soon as' usamos siempre Present Simple ('finish'), jamás 'will'.",
 "feedback_incorrect_es": "Aunque la oración hable del futuro, después de 'As soon as' el verbo va en Present Simple: 'finish'.",
 "feedback_by_distractor": {
  "a": "Nunca usamos 'will' dentro de una cláusula temporal tras 'when / as soon as / before / after / until'.",
  "c": "'*am finishing to' es incorrecto en estructura y tiempo verbal.",
  "d": "'finished' es pasado simple; aquí hablamos de un plan futuro ('I'm going to apply')."
 },
 "explanation_es": "Regla clave de GRM-B1-04: Conector temporal + Present Simple, cláusula principal en futuro.",
 "example_en": "As soon as I finish this training program, I'm going to apply for a promotion.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "approves",
 "accepted_answers": [
  "approves"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Present Simple tras 'until' y con '-s' porque 'the director' es tercera persona singular: 'approves'.",
 "feedback_incorrect_es": "Tras 'until' va Present Simple, y con 'the director' (he/she) lleva '-s': 'approves'.",
 "common_error_feedback": {
  "approve": "Recuerda la '-s' de tercera persona singular en Present Simple ('the director approves').",
  "will approve": "Nunca uses 'will' tras 'until'; escribe solo el Present Simple 'approves'."
 },
 "explanation_es": "Cláusula con 'until' + tercera persona singular → Present Simple con '-s' ('until the director approves').",
 "example_en": "We won't sign the contract until the director approves the budget.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "make",
 "accepted_answers": [
  "make"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Después de 'before' usamos Present Simple: 'before I make a final decision'.",
 "feedback_incorrect_es": "Tras el conector temporal 'before' va Present Simple sin 'will': 'make'.",
 "common_error_feedback": {
  "will make": "El futuro ('I'll call') ya está en la cláusula principal; después de 'before' usa solo 'make'.",
  "made": "'made' es pasado; aquí la cláusula principal ('I'll call') es futura, así que usa Present Simple ('make')."
 },
 "explanation_es": "'I'll call you before I make a final decision' — Present Simple tras 'before'.",
 "example_en": "I'll call you before I make a final decision.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "When I get home, I'll send you the link.",
 "expected_token_order": [
  "When",
  "I",
  "get",
  "home,",
  "I'll",
  "send",
  "you",
  "the",
  "link."
 ],
 "accepted_answers": [
  "When I get home, I'll send you the link."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Cláusula temporal en Present Simple con coma + cláusula principal con 'I'll'.",
 "feedback_incorrect_es": "Revisa el orden: 'When I get home,' (cláusula temporal en Present Simple) + 'I'll send you the link.' (cláusula principal).",
 "explanation_es": "Observa la coma tras 'home,' cuando la cláusula temporal encabeza la oración.",
 "example_en": "When I get home, I'll send you the link.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "We will start the workshop after Ana arrives.",
 "accepted_answers": [
  "We will start the workshop after Ana arrives.",
  "We'll start the workshop after Ana arrives."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Eliminaste 'will' tras 'after' y conjugaste 'arrives' en tercera persona singular.",
 "feedback_incorrect_es": "Cambia 'will arrive' por Present Simple en tercera persona singular ('arrives'): 'We will start the workshop after Ana arrives.'.",
 "common_error_feedback": {
  "we will start the workshop after ana arrive": "Falta la '-s' de tercera persona singular en Present Simple: 'after Ana arrives'.",
  "we will start the workshop after ana will arrive": "Debes eliminar 'will' después de 'after' y usar Present Simple: 'after Ana arrives'."
 },
 "explanation_es": "Al quitar 'will' tras un conector temporal con sujeto 'he/she/it', recuerda siempre añadir '-s' al verbo.",
 "example_en": "We will start the workshop after Ana arrives.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "As soon as",
 "accepted_answers": [
  "As soon as"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'As soon as' expresa acción inmediata ('en cuanto / tan pronto como') seguida de Present Simple.",
 "feedback_incorrect_es": "El conector temporal de tres palabras para expresar inmediatez es 'As soon as'.",
 "common_error_feedback": {
  "when": "'when' significa 'cuando' (1 palabra); para 'en cuanto / tan pronto como' (3 palabras) usa 'As soon as'.",
  "as fast as": "'as fast as' significa 'tan rápido como'; el conector temporal es 'As soon as'."
 },
 "explanation_es": "'As soon as' + Present Simple expresa que la segunda acción ocurrirá inmediatamente después de la primera.",
 "example_en": "As soon as I receive the confirmation email, I'll forward it to the team.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "Physical offices probably won't disappear.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! En predicciones negativas, 'probably' y 'definitely' van SIEMPRE antes de 'won't'.",
 "feedback_incorrect_es": "En oraciones negativas con 'won't', el adverbio va delante del auxiliar negativo: 'probably won't disappear'.",
 "feedback_by_distractor": {
  "a": "Con 'will' afirmativo el adverbio va después ('will probably'), pero con 'won't' negativo va ANTES ('probably won't').",
  "c": "Colocar 'probably' al final de la oración resulta antinatural en inglés estándar.",
  "d": "No se invierte el sujeto después de 'Probably' en una afirmación normal."
 },
 "explanation_es": "Contraste imprescindible: 'will probably' (afirmativo) vs. 'probably won't' (negativo).",
 "example_en": "Physical offices probably won't disappear.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "might take",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! 'might' es un verbo modal invariable seguido directamente de forma base ('might take').",
 "feedback_incorrect_es": "Después de un modal como 'might' o 'may' usamos siempre el verbo base sin 'to' ni '-s': 'might take'.",
 "feedback_by_distractor": {
  "a": "Los verbos modales ('might, may, will') nunca llevan 'to' delante del verbo principal.",
  "b": "No usamos '-ing' directamente tras 'might' ('*might taking').",
  "d": "Los modales nunca llevan '-s' en tercera persona singular ('*mights' no existe)."
 },
 "explanation_es": "Estructura modal de posibilidad: Sujeto + might / may + forma base.",
 "example_en": "The approval process might take longer than expected.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "unlikely to",
 "accepted_answers": [
  "unlikely to"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'is unlikely to fall' expresa baja probabilidad con tono informativo preciso.",
 "feedback_incorrect_es": "Para decir 'es poco probable que' usamos la estructura 'be + unlikely to + verbo base': 'unlikely to'.",
 "common_error_feedback": {
  "likely to": "'likely to' significa 'probable'; el enunciado pide expresar que es POCO probable ('unlikely to').",
  "not likely": "Falta la partícula 'to' antes del verbo 'fall' y el ejercicio pide 2 palabras: 'unlikely to'."
 },
 "explanation_es": "Contraste informativo: 'is likely to + base' (probable) vs. 'is unlikely to + base' (poco probable).",
 "example_en": "Demand for clean energy is unlikely to fall next year.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "will definitely",
 "accepted_answers": [
  "will definitely"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! En afirmaciones con 'will', el adverbio 'definitely' va después del auxiliar: 'will definitely'.",
 "feedback_incorrect_es": "El orden afirmativo natural es auxiliar 'will' + adverbio 'definitely': 'will definitely'.",
 "common_error_feedback": {
  "definitely will": "Aunque puede usarse para énfasis especial en respuesta corta, en oración declarativa estándar el orden neutro es 'will definitely'.",
  "will definitly": "Revisa la ortografía de 'definitely' (con 'e' antes de '-ly'): 'will definitely'."
 },
 "explanation_es": "Afirmativo: Sujeto + will + definitely/probably + verbo base.",
 "example_en": "Digital literacy will definitely remain a top requirement.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Remote work will probably continue to grow.",
 "expected_token_order": [
  "Remote",
  "work",
  "will",
  "probably",
  "continue",
  "to",
  "grow."
 ],
 "accepted_answers": [
  "Remote work will probably continue to grow."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'Remote work will probably continue to grow.' respeta exactamente la posición del adverbio y el infinitivo.",
 "feedback_incorrect_es": "Revisa el orden: 'Remote work' + 'will probably' + 'continue to grow.'.",
 "explanation_es": "Combina 'will probably' (orden afirmativo) con 'continue to + verbo base'.",
 "example_en": "Remote work will probably continue to grow.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R2",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Excelente! Calibraste con precisión los cuatro peldaños de la escala de certeza.",
 "feedback_incorrect_es": "Revisa la escala de mayor a menor certeza: will definitely (95%+, R3) → is likely to (~75%, R4) → might (~50%, R2) → is unlikely to (baja probabilidad, R1).",
 "explanation_es": "Graduar con precisión la certeza evita sonar demasiado categórico o innecesariamente dudoso.",
 "example_en": "will definitely > is likely to > might > is unlikely to.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "It is unlikely to replace entire teams overnight, and companies might invest more in short reskilling courses.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Paragraph 2: \"However, analysts emphasize that automation is unlikely to replace entire teams overnight. Instead, companies might invest more heavily in short reskilling courses\"",
 "feedback_correct_es": "¡Exacto! El segundo párrafo matiza que es poco probable que reemplace equipos enteros de inmediato y señala la inversión en cursos de reconversión ('reskilling').",
 "feedback_incorrect_es": "Revisa el segundo párrafo después de 'However, analysts emphasize...': allí se resume el argumento central sobre automatización.",
 "feedback_by_distractor": {
  "a": "El texto dice lo contrario ('unlikely to replace entire teams overnight'), no que eliminará todos los empleos el próximo año.",
  "c": "El artículo afirma explícitamente que la automatización ya está transformando tareas rutinarias ('administrative roles are changing rapidly').",
  "d": "El tercer párrafo muestra lo opuesto: un instituto técnico lanza un nuevo programa nocturno."
 },
 "explanation_es": "Los conectores de contraste ('However', 'Instead') suelen introducir la tesis principal en artículos informativos B1.",
 "example_en": "Automation is unlikely to replace entire teams overnight.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Update your skills early by identifying a priority and setting achievable quarterly milestones.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Paragraph 4: \"do not wait until an industry transforms completely before you update your skills or revise your resume. As soon as professionals identify a clear priority and set achievable quarterly milestones, they build steady resilience\"",
 "feedback_correct_es": "¡Correcto! Recomiendan actualizar habilidades con anticipación, fijar una prioridad clara y establecer hitos trimestrales alcanzables.",
 "feedback_incorrect_es": "Lee el cuarto párrafo ('Looking ahead, career counselors give realistic advice'): allí se detalla su recomendación paso a paso.",
 "feedback_by_distractor": {
  "a": "El texto dice exactamente lo contrario: 'do NOT wait until an industry transforms completely'.",
  "c": "No recomienda evitar el trabajo híbrido; de hecho señala que probablemente seguirá siendo estándar.",
  "d": "No sugiere cambiar de carrera cada tres meses, sino fijar hitos trimestrales alcanzables."
 },
 "explanation_es": "En párrafos de cierre, presta atención a imperativos negativos ('do not wait until...') y recomendaciones prácticas.",
 "example_en": "Identify a clear priority and set achievable quarterly milestones.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Paragraph 2: \"However, analysts emphasize that automation is unlikely to replace entire teams overnight.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: el artículo dice exactamente que es poco probable ('unlikely') que reemplace equipos enteros de la noche a la mañana.",
 "feedback_incorrect_es": "Observa el prefijo negativo 'un-' en 'unlikely': el artículo indica que NO es probable que reemplace equipos completos de inmediato.",
 "feedback_by_distractor": {
  "true": "Es falso: el texto afirma 'automation is UNLIKELY to replace entire teams overnight'."
 },
 "explanation_es": "Cuidado con prefijos negativos ('unlikely', 'impossible') que invierten por completo el sentido de una afirmación.",
 "example_en": "Analysts say automation is unlikely to replace entire teams overnight.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Paragraph 3: \"and its advisory board is meeting next Thursday to approve two sustainability tracks.\"",
 "feedback_correct_es": "¡Correcto! Es Verdadero: coincide exactamente con el dato del tercer párrafo (cita confirmada en Present Continuous).",
 "feedback_incorrect_es": "Revisa el tercer párrafo: dice literalmente 'its advisory board is meeting next Thursday to approve two sustainability tracks'.",
 "feedback_by_distractor": {
  "false": "Es verdadero: el tercer párrafo confirma esa reunión del consejo asesor para el próximo jueves."
 },
 "explanation_es": "El uso de 'is meeting next Thursday' indica una reunión ya agendada oficialmente.",
 "example_en": "Its advisory board is meeting next Thursday to approve two sustainability tracks.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "evidence_span": "Paragraphs 1–3: \"will probably remain standard\" · \"is unlikely to replace\" · \"launches its next evening data program on October 12\" · \"is meeting next Thursday\"",
 "feedback_correct_es": "¡Excelente! Clasificaste con total precisión cada forma verbal y grado de probabilidad del artículo.",
 "feedback_incorrect_es": "Revisa cada correspondencia: launches on Oct 12 → horario fijo (R3); is meeting next Thursday → cita confirmada (R1); will probably remain → proyección probable (R4); is unlikely to replace → baja probabilidad (R2).",
 "explanation_es": "Reconocer la función pragmática de cada tiempo verbal mejora directamente la comprensión lectora crítica en B1.",
 "example_en": "launches (schedule) · is meeting (arrangement) · will probably (probable) · is unlikely (low probability).",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "November",
 "accepted_answers": [
  "November"
 ],
 "evidence_span": "Guion de entrevista (Tomas): \"As soon as I complete my English B1 program in November, I'm going to apply for a regional operations role.\"",
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Exacto! En la entrevista Tomás indica que completa su programa de inglés B1 en noviembre ('in November').",
 "feedback_incorrect_es": "Revisa la primera intervención de Tomás en el guion de la entrevista: menciona el mes exacto tras 'my English B1 program in...'.",
 "common_error_feedback": {
  "october": "October 12 pertenece al artículo de lectura (el programa del instituto técnico), no a la entrevista de Tomás; Tomás termina en November.",
  "noviembre": "Escribe el mes en inglés: 'November'."
 },
 "explanation_es": "En inglés los meses del año se escriben siempre con mayúscula inicial ('November').",
 "example_en": "Tomas finishes his English B1 program in November.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "The flight leaves at 7:15, and I'm meeting the team at 10:00.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Excelente! Present Simple ('leaves') para el horario oficial del vuelo y Present Continuous ('I'm meeting') para la cita confirmada.",
 "feedback_incorrect_es": "El horario oficial del vuelo lleva Present Simple ('leaves') y la cita confirmada con el equipo lleva Present Continuous ('I'm meeting').",
 "feedback_by_distractor": {
  "a": "Invierte las dos funciones: el horario oficial usa Present Simple ('leaves') y la reunión personal usa Present Continuous ('I'm meeting').",
  "c": "Tiene dos errores graves de forma: '*will leaves' y '*going to meeting'.",
  "d": "'left' es pasado simple y contradice la referencia futura 'tomorrow'."
 },
 "explanation_es": "Combinación modelo de B1-U02: 'The flight leaves at 7:15, and I'm meeting the team at 10:00.'",
 "example_en": "The flight leaves at 7:15, and I'm meeting the team at 10:00.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "stick",
 "accepted_answers": [
  "stick"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'stick to a plan' es una colocación natural de alta frecuencia para expresar constancia.",
 "feedback_incorrect_es": "La colocación exacta en inglés para 'ceñirse a un plan' es 'stick to a plan'.",
 "common_error_feedback": {
  "follow": "'follow a plan' no lleva 'to'; como aquí aparece 'to a plan', el verbo exacto es 'stick'.",
  "keep": "'keep' no se combina con 'to a plan' aquí; usa la colocación fija 'stick to a plan'."
 },
 "explanation_es": "Colocación clave de VOC-B1-02: 'stick to a plan / stick to a schedule'.",
 "example_en": "Clear monthly checkpoints make it easier to stick to a plan.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I'll let you know before I make a final decision.",
 "expected_token_order": [
  "I'll",
  "let",
  "you",
  "know",
  "before",
  "I",
  "make",
  "a",
  "final",
  "decision."
 ],
 "accepted_answers": [
  "I'll let you know before I make a final decision."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Cláusula principal con promesa ('I'll let you know') + cláusula temporal sin 'will' ('before I make a final decision.').",
 "feedback_incorrect_es": "Revisa el orden: primero la promesa 'I'll let you know', luego el conector 'before' y la cláusula en Present Simple 'I make a final decision.'.",
 "explanation_es": "Observa que al ir la cláusula temporal en segundo lugar no se necesita coma antes de 'before'.",
 "example_en": "I'll let you know before I make a final decision.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "The budget probably won't change this quarter.",
 "accepted_answers": [
  "The budget probably won't change this quarter.",
  "The budget probably will not change this quarter."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! En negativo, 'probably' precede a 'won't': 'The budget probably won't change this quarter.'.",
 "feedback_incorrect_es": "Coloca 'probably' ANTES de 'won't': 'The budget probably won't change this quarter.'.",
 "common_error_feedback": {
  "the budget won't probably change this quarter": "Debes mover 'probably' delante de 'won't': 'The budget probably won't change this quarter.'."
 },
 "explanation_es": "Regla fija de orden negativo: Sujeto + probably / definitely + won't + verbo base.",
 "example_en": "The budget probably won't change this quarter.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Dominas las cuatro equivalencias US/UK clave en planificación y carrera.",
 "feedback_incorrect_es": "Revisa cada par US ↔ UK: schedule ↔ timetable, program ↔ programme, resume ↔ CV, analyze ↔ analyse.",
 "explanation_es": "Reconocer ambas normas ortográficas y léxicas facilita leer documentación internacional sin dudas.",
 "example_en": "schedule/timetable · program/programme · resume/CV · analyze/analyse.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U02-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "achievable",
 "accepted_answers": [
  "achievable"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! 'achievable' (alcanzable) es un adjetivo clave al definir metas realistas.",
 "feedback_incorrect_es": "El adjetivo derivado de 'achieve' que significa 'alcanzable' se escribe 'achievable' (sin la 'e' final de 'achieve').",
 "common_error_feedback": {
  "achieveable": "Al añadir '-able' a 'achieve', se elimina la 'e' muda final: 'achievable'.",
  "acheivable": "Recuerda el orden 'i' antes de 'e' en 'achievable'."
 },
 "explanation_es": "Ortografía clave: achieve → achievable (alcanzable / realizable).",
 "example_en": "Every quarterly target in our proposal must be realistic and achievable.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 4. Prerrequisitos intra-unidad (4 enlaces; B1-U02-L01 se desbloquea al aprobar la evaluación de la unidad anterior)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('B1-U02-L02', 'B1-U02-L01'),
  ('B1-U02-L03', 'B1-U02-L02'),
  ('B1-U02-L04', 'B1-U02-L03'),
  ('B1-U02-L05', 'B1-U02-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 5. Banco de Smart Review de B1-U02 (9 ítems publicados)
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
    'REV-B1-U02-L01-01',
    'B1-U02',
    'B1-U02-L01',
    'grammar_concept',
    'GRM-B1-03',
    'B1-U02-L01-EX01',
    'Horarios oficiales fijos con referencia futura',
    'Uso del presente simple para horarios oficiales fijos de transporte o cursos.',
    'published'
  ),
  (
    'REV-B1-U02-L01-02',
    'B1-U02',
    'B1-U02-L01',
    'grammar_concept',
    'GRM-B1-03',
    'B1-U02-L01-EX02',
    'Decisiones espontáneas frente a planes previos',
    'Selección de la forma verbal adecuada ante una decisión espontánea en el momento de hablar.',
    'published'
  ),
  (
    'REV-B1-U02-L02-01',
    'B1-U02',
    'B1-U02-L02',
    'grammar_concept',
    'GRM-B1-04',
    'B1-U02-L02-EX01',
    'Tiempos verbales en cláusulas temporales futuras',
    'Tiempo verbal obligatorio tras un conector de inmediatez al referirse al futuro.',
    'published'
  ),
  (
    'REV-B1-U02-L02-02',
    'B1-U02',
    'B1-U02-L02',
    'grammar_concept',
    'GRM-B1-04',
    'B1-U02-L02-EX05',
    'Conectores de tiempo futuro sin auxiliar duplicado',
    'Corrección de transferencia del español eliminando el auxiliar futuro en cláusulas temporales.',
    'published'
  ),
  (
    'REV-B1-U02-L03-01',
    'B1-U02',
    'B1-U02-L03',
    'grammar_concept',
    'GRM-B1-03',
    'B1-U02-L03-EX01',
    'Adverbios de certeza en predicciones negativas',
    'Posición exacta de los adverbios de certeza en predicciones negativas con auxiliar contraído.',
    'published'
  ),
  (
    'REV-B1-U02-L03-02',
    'B1-U02',
    'B1-U02-L03',
    'grammar_concept',
    'GRM-B1-03',
    'B1-U02-L03-EX02',
    'Modales de posibilidad en pronósticos profesionales',
    'Uso correcto de verbos modales de posibilidad seguidos directamente de forma base.',
    'published'
  ),
  (
    'REV-B1-U02-L04-01',
    'B1-U02',
    'B1-U02-L04',
    'lesson_objective',
    'GRM-B1-03',
    'B1-U02-L04-EX05',
    'Comprensión de horarios, citas y probabilidad',
    'Distinguir horarios oficiales, citas confirmadas y grados de probabilidad en un artículo de tendencias.',
    'published'
  ),
  (
    'REV-B1-U02-L05-01',
    'B1-U02',
    'B1-U02-L05',
    'grammar_concept',
    'GRM-B1-03',
    'B1-U02-L05-EX01',
    'Contraste entre horario fijo y cita confirmada',
    'Combinación precisa de horario oficial y cita confirmada dentro de una misma oración.',
    'published'
  ),
  (
    'REV-B1-U02-L05-02',
    'B1-U02',
    'B1-U02-L05',
    'vocabulary_item',
    'VOC-B1-02-04',
    'B1-U02-L05-EX05',
    'Variantes US y UK en entornos profesionales',
    'Equivalencias clave entre inglés estadounidense y británico en planificación y desarrollo profesional.',
    'published'
  )
on conflict (id) do nothing;

-- 6. Evaluación de unidad B1-U02-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'B1-U02-ASSESS',
  'B1-U02',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000320101'::uuid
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
      '30000000-0000-4000-8000-000000320101'::uuid,
      'B1-U02-ASSESS',
      1,
      'draft',
      'Unit Assessment B1-U02 — Future Perspectives',
      'Evaluación de Unidad B1-U02 — Perspectivas futuras',
      80,
      14,
      $json${
 "outcomes_assessed": [
  "B1-U02-OUT-01",
  "B1-U02-OUT-02",
  "B1-U02-OUT-03",
  "B1-U02-OUT-04"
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
 "estimated_minutes": 14,
 "time_limit_enforced": false,
 "retry_policy": "Ilimitado; se conserva el historial completo de intentos con marca temporal y versión de contenido.",
 "security_policy": "Claves aisladas exclusivamente en 'server_only_answer_keys'; validación y puntaje calculados únicamente en servidor/RPC.",
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora de tendencias y precisión gramatical/léxica de B1-U02 mediante ítems objetivos. La tarea de redacción incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "Quarterly Briefing — Hybrid Transition & Skills Plan",
 "passage_en": "Starting next month, Horizon Logistics is moving to a permanent hybrid schedule. According to the published calendar, the new flexibility policy begins on November 3, and department heads are meeting this Friday at 2:00 p.m. to confirm team coverage.\n\nManagement expects that remote work will probably improve employee retention across regional offices. However, the operations forecast warns that automated routing tools might require extra staff training during the first quarter. As soon as the IT unit finishes the software pilot, the company is going to launch four short practical workshops. Leaders emphasize that automation is unlikely to cut team headcount; instead, employees will analyze customer data while software handles repetitive scheduling.",
 "word_count": 111
}$json$::jsonb,
      $json${
 "task_id": "B1-U02-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "B1-U02-OUT-01",
  "B1-U02-OUT-02",
  "B1-U02-OUT-03",
  "B1-U02-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta un plan personal o profesional a 12 meses (130–170 palabras) que integre al menos tres formas futuras distintas (Present Simple para horarios, Present Continuous para citas, 'be going to' para metas y/o 'will'), tres cláusulas temporales sin 'will' ('when, as soon as, before, until') y dos predicciones matizadas con grados de certeza.",
 "model_answer_en": "Over the next 12 months, my primary long-term goal is to qualify for a bilingual project coordinator role. My evening English module starts on October 6, and I'm meeting my team manager next Wednesday to align our quarterly priorities.\n\nI'm going to follow an achievable strategy step by step. As soon as I complete B1, I will update my resume and prepare a portfolio of completed projects. Before I apply for any new role, I'm going to ask a senior colleague to analyze my presentation skills. I won't rush the transition until I build steady confidence in live meetings.\n\nOf course, competition might increase this year, and ideal openings probably won't appear overnight. Still, remote collaboration is likely to stay strong in my sector, so if I stick to my schedule, I will definitely make solid progress.",
 "self_assessment_rubric_es": [
  "Contraste exacto de al menos tres formas futuras distintas según su función (horario, cita, intención o promesa).",
  "Al menos tres cláusulas temporales ('when, as soon as, before, until') con Present Simple tras el conector y sin 'will'.",
  "Al menos dos grados de certeza bien formulados ('will probably', 'probably won't', 'might', 'is likely/unlikely to').",
  "Extensión de 130–170 palabras con vocabulario preciso de planificación y tono adulto estructurado."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems públicos de B1-U02-ASSESS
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
        '40000000-0000-4000-8000-000000320101'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q01',
        1,
        'multiple_choice',
        'B1-U02-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "B1-U02-OUT-02",
 "instruction_es": "Elige la oración que aplica correctamente la regla de cláusula temporal futura.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "I'll send you the report as soon as I will finish."
  },
  {
   "id": "b",
   "text": "I'll send you the report as soon as I finish."
  },
  {
   "id": "c",
   "text": "I send you the report as soon as I will finish."
  },
  {
   "id": "d",
   "text": "I'll send you the report as soon as I finished."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320102'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q02',
        2,
        'multiple_choice',
        'B1-U02-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "B1-U02-OUT-01",
 "instruction_es": "Elige la forma verbal más adecuada para una decisión espontánea en el momento.",
 "prompt": "A: \"The projector isn't working and the clients arrive in five minutes!\" B: \"Stay calm, ___ IT support right now.\"",
 "options": [
  {
   "id": "a",
   "text": "I call"
  },
  {
   "id": "b",
   "text": "I'm calling"
  },
  {
   "id": "c",
   "text": "I'll call"
  },
  {
   "id": "d",
   "text": "I going to call"
  }
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320103'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q03',
        3,
        'multiple_choice',
        'B1-U02-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "B1-U02-OUT-03",
 "instruction_es": "Selecciona la predicción negativa con orden y estructura correctos.",
 "prompt": "¿Cuál de estas opciones expresa de forma correcta una baja probabilidad?",
 "options": [
  {
   "id": "a",
   "text": "Remote work won't definitely vanish."
  },
  {
   "id": "b",
   "text": "Remote work definitely won't vanish."
  },
  {
   "id": "c",
   "text": "Remote work won't to vanish definitely."
  },
  {
   "id": "d",
   "text": "Remote work mights not vanish."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320104'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'B1-U02-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U02-OUT-01",
 "instruction_es": "Completa con Present Simple para un horario oficial de transporte.",
 "prompt": "Escribe la forma correcta de 'depart' para un horario fijo (1 palabra):",
 "stimulus": "According to the railway schedule, the last train ___ (depart) at 11:20 p.m.",
 "input_hint_es": "Present Simple en tercera persona singular (1 palabra).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320105'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'B1-U02-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U02-OUT-02",
 "instruction_es": "Completa la cláusula temporal con Present Simple (sin 'will').",
 "prompt": "Escribe la forma correcta de 'get' en tercera persona singular (1 palabra):",
 "stimulus": "We will review the proposal when Elena ___ (get) back from Madrid.",
 "input_hint_es": "Present Simple en tercera persona singular (1 palabra).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320106'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'B1-U02-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U02-OUT-03",
 "instruction_es": "Completa la estructura 'be likely to' con el adjetivo exacto de alta probabilidad.",
 "prompt": "Escribe 1 palabra para expresar que es probable que el sector crezca:",
 "stimulus": "Demand for urban sustainability experts is ___ to grow over the next decade.",
 "input_hint_es": "Escribe 1 adjetivo en inglés.",
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320107'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q07',
        7,
        'word_ordering',
        'B1-U02-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "B1-U02-OUT-01",
 "instruction_es": "Ordena las palabras para indicar una cita confirmada con el equipo.",
 "prompt": "Construye la oración sobre la cita confirmada:",
 "tokens": [
  "10:00.",
  "team",
  "I'm",
  "at",
  "meeting",
  "the"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320108'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q08',
        8,
        'word_ordering',
        'B1-U02-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "B1-U02-OUT-02",
 "instruction_es": "Ordena las palabras para formar una oración con 'until' y presente simple.",
 "prompt": "Construye la oración con límite temporal:",
 "tokens": [
  "budget.",
  "the",
  "approve",
  "won't",
  "start",
  "until",
  "We",
  "they"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "hard",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320109'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q09',
        9,
        'reading_comprehension',
        'B1-U02-OUT-04',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "B1-U02-OUT-04",
 "instruction_es": "Responde según el texto 'Quarterly Briefing — Hybrid Transition & Skills Plan'.",
 "prompt": "¿Cuándo va a lanzar la empresa los cuatro talleres prácticos cortos?",
 "options": [
  {
   "id": "a",
   "text": "This Friday at 2:00 p.m. during the department meeting."
  },
  {
   "id": "b",
   "text": "As soon as the IT unit finishes the software pilot."
  },
  {
   "id": "c",
   "text": "Before November 3, ahead of the hybrid policy."
  },
  {
   "id": "d",
   "text": "Only after cutting regional team headcount."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-04"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320110'::uuid,
        '30000000-0000-4000-8000-000000320101'::uuid,
        'B1-U02-ASSESS-Q10',
        10,
        'true_false',
        'B1-U02-OUT-04',
        1,
        $json${
 "exercise_id": "B1-U02-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "B1-U02-OUT-04",
 "instruction_es": "Responde Verdadero o Falso según el texto 'Quarterly Briefing — Hybrid Transition & Skills Plan'.",
 "prompt": "Company leaders believe automation is likely to reduce team headcount at Horizon Logistics.",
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
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      )
    ;

    -- Insertar las 10 claves aisladas de B1-U02-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000320101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I'll send you the report as soon as I finish.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Futuro en la cláusula principal ('I'll send') y Present Simple tras 'as soon as' ('I finish').",
 "feedback_incorrect_es": "Nunca se coloca 'will' después de 'as soon as': lo correcto es 'I'll send you the report as soon as I finish.'.",
 "feedback_by_distractor": {
  "a": "No se usa 'will' después del conector temporal 'as soon as'.",
  "c": "Invierte las dos cláusulas: el futuro debe ir en la principal ('I'll send'), no después de 'as soon as'.",
  "d": "'finished' es pasado simple y no concuerda con la promesa futura 'I'll send'."
 },
 "explanation_es": "Regla de oro: cláusula principal en futuro + conector temporal ('as soon as') + Present Simple.",
 "example_en": "I'll send you the report as soon as I finish.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "I'll call",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! Ante un imprevisto inmediato, la decisión espontánea usa 'will' ('I'll call').",
 "feedback_incorrect_es": "Una reacción o solución decidida en el instante de hablar usa 'will' ('I'll call IT support right now.').",
 "feedback_by_distractor": {
  "a": "'I call' indica rutina o hábito, no una reacción inmediata a una emergencia.",
  "b": "'I'm calling' indica una acción ya en progreso o cita previa, no la decisión tomada en ese instante.",
  "d": "Falta el verbo 'be' ('am') y además 'be going to' es para planes previos, no imprevistos."
 },
 "explanation_es": "Reacción espontánea en el momento de hablar → 'will' ('I'll call IT support right now.').",
 "example_en": "Stay calm, I'll call IT support right now.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "Remote work definitely won't vanish.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! El adverbio 'definitely' va antes de 'won't' seguido del verbo base 'vanish'.",
 "feedback_incorrect_es": "En predicciones negativas con 'won't', coloca 'definitely' antes del auxiliar negativo: 'definitely won't vanish'.",
 "feedback_by_distractor": {
  "a": "El adverbio 'definitely' debe ir ANTES de 'won't', nunca después ('*won't definitely').",
  "c": "Nunca se coloca 'to' después de 'won't' y 'definitely' está fuera de lugar.",
  "d": "El modal 'might' nunca lleva '-s' ('*mights' no existe)."
 },
 "explanation_es": "Negativo con adverbio de certeza: Sujeto + definitely / probably + won't + forma base.",
 "example_en": "Remote work definitely won't vanish.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "departs",
 "accepted_answers": [
  "departs"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Para horarios ferroviarios oficiales usamos Present Simple con '-s' en tercera persona: 'departs'.",
 "feedback_incorrect_es": "Los horarios publicados usan Present Simple; con 'the last train' (it) lleva '-s': 'departs'.",
 "common_error_feedback": {
  "depart": "Falta la '-s' de tercera persona singular ('the last train departs').",
  "will depart": "El ejercicio pide Present Simple para horario oficial (1 palabra): 'departs'."
 },
 "explanation_es": "Horarios fijos de transporte → Present Simple ('The last train departs at 11:20 p.m.').",
 "example_en": "According to the railway schedule, the last train departs at 11:20 p.m.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "gets",
 "accepted_answers": [
  "gets"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! Tras 'when' usamos Present Simple y con 'Elena' (she) añadimos '-s': 'gets'.",
 "feedback_incorrect_es": "Después de 'when' nunca se usa 'will'; con tercera persona singular ('Elena') escribe 'gets'.",
 "common_error_feedback": {
  "get": "'Elena' es tercera persona singular (she): añade '-s' → 'gets'.",
  "will get": "Nunca uses 'will' tras 'when'; usa Present Simple ('gets')."
 },
 "explanation_es": "'when Elena gets back' — Present Simple en tercera persona singular tras conector temporal.",
 "example_en": "We will review the proposal when Elena gets back from Madrid.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "likely",
 "accepted_answers": [
  "likely"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'is likely to grow' expresa alta probabilidad con registro profesional claro.",
 "feedback_incorrect_es": "La estructura fija para expresar que algo es probable es 'be likely to + verbo base': escribe 'likely'.",
 "common_error_feedback": {
  "probably": "'probably' es adverbio y no se construye con 'is ___ to grow'; el adjetivo exacto es 'likely'.",
  "unlikely": "'unlikely' significa 'poco probable'; la consigna pide expresar que ES probable ('likely')."
 },
 "explanation_es": "Estructura de alta probabilidad: be + likely to + verbo base.",
 "example_en": "Demand for urban sustainability experts is likely to grow.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I'm meeting the team at 10:00.",
 "expected_token_order": [
  "I'm",
  "meeting",
  "the",
  "team",
  "at",
  "10:00."
 ],
 "accepted_answers": [
  "I'm meeting the team at 10:00."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Present Continuous exacto para una reunión confirmada con hora.",
 "feedback_incorrect_es": "Revisa el orden: 'I'm meeting' + 'the team' + 'at 10:00.'.",
 "explanation_es": "Cita confirmada en agenda: Sujeto + am/is/are + verbo-ing + complemento + hora.",
 "example_en": "I'm meeting the team at 10:00.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "We won't start until they approve the budget.",
 "expected_token_order": [
  "We",
  "won't",
  "start",
  "until",
  "they",
  "approve",
  "the",
  "budget."
 ],
 "accepted_answers": [
  "We won't start until they approve the budget."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Cláusula principal negativa ('We won't start') + 'until' + Present Simple ('they approve the budget.').",
 "feedback_incorrect_es": "Orden correcto: 'We won't start' + 'until' + 'they approve the budget.'.",
 "explanation_es": "'until' introduce el requisito temporal expresado en Present Simple.",
 "example_en": "We won't start until they approve the budget.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "As soon as the IT unit finishes the software pilot.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Paragraph 2: \"As soon as the IT unit finishes the software pilot, the company is going to launch four short practical workshops.\"",
 "feedback_correct_es": "¡Correcto! El informe indica expresamente que lanzarán los cuatro talleres en cuanto TI concluya el piloto de software.",
 "feedback_incorrect_es": "Ubica la oración con 'four short practical workshops' en el segundo párrafo para ver la condición temporal exacta.",
 "feedback_by_distractor": {
  "a": "Este viernes a las 2:00 p. m. se reúnen los jefes de departamento para confirmar cobertura de equipos, no para lanzar los talleres.",
  "c": "El 3 de noviembre entra en vigor la política híbrida, no es la fecha de los talleres.",
  "d": "El texto aclara explícitamente que es poco probable que la automatización reduzca el personal."
 },
 "explanation_es": "Identificar cláusulas con 'As soon as' en textos laborales revela qué hito desbloquea el siguiente paso.",
 "example_en": "As soon as the IT unit finishes the software pilot, they are going to launch four workshops.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000320110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Paragraph 2: \"Leaders emphasize that automation is unlikely to cut team headcount\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: el informe afirma que los líderes recalcan que es POCO probable ('unlikely') que la automatización reduzca la plantilla.",
 "feedback_incorrect_es": "Revisa la última oración del informe: dice 'automation is UNLIKELY to cut team headcount' (poco probable, no probable).",
 "feedback_by_distractor": {
  "true": "Es falso: la evidencia exacta dice 'automation is UNLIKELY to cut team headcount'."
 },
 "explanation_es": "Distinguir 'likely' (probable) de 'unlikely' (poco probable) es crucial en comprensión lectora de nivel B1.",
 "example_en": "Leaders emphasize that automation is unlikely to cut team headcount.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      )
    ;

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000320101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000320101'::uuid
where id = 'B1-U02-ASSESS'
  and current_published_version_id is null;
