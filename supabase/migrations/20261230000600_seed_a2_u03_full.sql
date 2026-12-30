-- T-41: Semilla completa e idempotente de A2-U03 (nivel A2, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y A2-U03-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_A2_U03.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites), T-17 (unit_assessments), T-18 (niveles A2/B1) y T-36 (semillas U02 y unit_prerequisites).
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para A2-U03):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre A2-U03 o A2-U03-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons y public.units.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Unidad A2-U03 (4 objetivos, 16 ítems de vocabulario)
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
  'A2-U03',
  'A2',
  3,
  'Health & Lifestyle',
  'Salud y estilo de vida',
  'Aprende a describir síntomas comunes y partes del cuerpo, dar consejos claros de salud con should y shouldn''t (sin ''to''), expresar necesidades cotidianas con have to y don''t have to, y comprender recomendaciones básicas en farmacias y guías de bienestar.',
  $json$[
 {
  "id": "A2-U03-OUT-01",
  "statement_en": "Name basic parts of the body and describe everyday symptoms accurately (I have a headache, My back hurts, I feel tired).",
  "statement_es": "Nombrar partes básicas del cuerpo y describir síntomas cotidianos con precisión (I have a headache, My back hurts, I feel tired)."
 },
 {
  "id": "A2-U03-OUT-02",
  "statement_en": "Give and respond to health and lifestyle advice using should and shouldn't followed by a base verb without to.",
  "statement_es": "Dar y responder consejos de salud y hábitos usando should y shouldn't seguidos del verbo en forma base sin to."
 },
 {
  "id": "A2-U03-OUT-03",
  "statement_en": "Express everyday necessities and lack of obligation using have to and don't have to in health and routine contexts.",
  "statement_es": "Expresar necesidades cotidianas y ausencia de obligación usando have to y don't have to en contextos de salud y rutina."
 },
 {
  "id": "A2-U03-OUT-04",
  "statement_en": "Understand short wellness guides, simplified medicine instructions, and routine pharmacy interactions distinguishing advice from necessary steps.",
  "statement_es": "Comprender guías breves de bienestar, indicaciones simplificadas de medicamentos e interacciones en farmacia distinguiendo consejos de pasos necesarios."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-A2-03-01",
  "lemma": "headache",
  "part_of_speech": "noun",
  "meaning_es": "dolor de cabeza",
  "example_en": "I have a strong headache after working on my laptop all day.",
  "example_translation_es": "Tengo un fuerte dolor de cabeza después de trabajar en la computadora portátil todo el día.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L01",
  "topic_tags": [
   "symptoms",
   "health"
  ],
  "register": "neutral",
  "us_form": "headache",
  "uk_form": null,
  "pronunciation_hint": "/ˈhedeɪk/ — acento en la primera sílaba (HEAD-ache) y 'ch' suena /k/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-02",
  "lemma": "sore throat",
  "part_of_speech": "noun_phrase",
  "meaning_es": "dolor de garganta",
  "example_en": "Elena has a sore throat, so she is drinking warm tea with honey.",
  "example_translation_es": "Elena tiene dolor de garganta, así que está tomando té tibio con miel.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L01",
  "topic_tags": [
   "symptoms",
   "health"
  ],
  "register": "neutral",
  "us_form": "sore throat",
  "uk_form": null,
  "pronunciation_hint": "/sɔːr θroʊt/ — 'th' suena /θ/ (lengua suave entre los dientes).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-03",
  "lemma": "cough",
  "part_of_speech": "noun",
  "meaning_es": "tos",
  "example_en": "He has a dry cough that gets worse at night.",
  "example_translation_es": "Él tiene una tos seca que empeora por la noche.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L01",
  "topic_tags": [
   "symptoms",
   "health"
  ],
  "register": "neutral",
  "us_form": "cough",
  "uk_form": null,
  "pronunciation_hint": "/kɔːf/ — la terminación 'gh' se pronuncia /f/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-04",
  "lemma": "fever",
  "part_of_speech": "noun",
  "meaning_es": "fiebre",
  "example_en": "If you have a high fever, you should stay home and rest.",
  "example_translation_es": "Si tienes fiebre alta, deberías quedarte en casa y descansar.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L01",
  "topic_tags": [
   "symptoms",
   "health"
  ],
  "register": "neutral",
  "us_form": "fever",
  "uk_form": null,
  "pronunciation_hint": "/ˈfiːvər/ — vocal larga /iː/ en la primera sílaba (FEE-ver).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-05",
  "lemma": "stomachache",
  "part_of_speech": "noun",
  "meaning_es": "dolor de estómago",
  "example_en": "You shouldn't eat heavy food when you have a stomachache.",
  "example_translation_es": "No deberías comer comida pesada cuando tienes dolor de estómago.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L02",
  "topic_tags": [
   "symptoms",
   "health"
  ],
  "register": "neutral",
  "us_form": "stomachache",
  "uk_form": null,
  "pronunciation_hint": "/ˈstʌməkeɪk/ — acento en STO-mach-ache y ambas 'ch' suenan /k/.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-06",
  "lemma": "cold",
  "part_of_speech": "noun",
  "meaning_es": "resfriado",
  "example_en": "I caught a mild cold last week, so I stayed in bed.",
  "example_translation_es": "Me dio un resfriado leve la semana pasada, así que me quedé en cama.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L02",
  "topic_tags": [
   "symptoms",
   "illness"
  ],
  "register": "neutral",
  "us_form": "cold",
  "uk_form": null,
  "pronunciation_hint": "/koʊld/ — diptongo /oʊ/ claro antes de la 'l' y la 'd'.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-07",
  "lemma": "flu",
  "part_of_speech": "noun",
  "meaning_es": "gripe",
  "example_en": "With the flu, you should drink plenty of fluids and sleep well.",
  "example_translation_es": "Con la gripe, deberías beber abundantes líquidos y dormir bien.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L02",
  "topic_tags": [
   "symptoms",
   "illness"
  ],
  "register": "neutral",
  "us_form": "flu",
  "uk_form": null,
  "pronunciation_hint": "/fluː/ — suena igual que 'flew' (pasado de fly).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-03-08",
  "lemma": "back",
  "part_of_speech": "noun",
  "meaning_es": "espalda",
  "example_en": "My back hurts when I sit for six hours without stretching.",
  "example_translation_es": "Me duele la espalda cuando me siento seis horas sin estirarme.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L02",
  "topic_tags": [
   "body_parts",
   "symptoms"
  ],
  "register": "neutral",
  "us_form": "back",
  "uk_form": null,
  "pronunciation_hint": "/bæk/ — vocal abierta /æ/ breve y clara.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-09",
  "lemma": "pharmacy",
  "part_of_speech": "noun",
  "meaning_es": "farmacia",
  "example_en": "I have to stop by the pharmacy before it closes at eight.",
  "example_translation_es": "Tengo que pasar por la farmacia antes de que cierre a las ocho.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L03",
  "topic_tags": [
   "pharmacy",
   "healthcare"
  ],
  "register": "neutral",
  "us_form": "pharmacy",
  "uk_form": "chemist",
  "pronunciation_hint": "'pharmacy' /ˈfɑːrməsi/ (US, acento en PHAR-ma-cy); 'chemist' /ˈkemɪst/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-10",
  "lemma": "appointment",
  "part_of_speech": "noun",
  "meaning_es": "cita médica / turno",
  "example_en": "You have to call ahead to make an appointment with the doctor.",
  "example_translation_es": "Tienes que llamar antes para pedir una cita con el médico.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L03",
  "topic_tags": [
   "healthcare",
   "clinic"
  ],
  "register": "neutral",
  "us_form": "appointment",
  "uk_form": null,
  "pronunciation_hint": "/əˈpɔɪntmənt/ — acento fuerte en -POINT-.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-11",
  "lemma": "prescription",
  "part_of_speech": "noun",
  "meaning_es": "receta médica",
  "example_en": "You don't have to bring a prescription for basic throat lozenges.",
  "example_translation_es": "No tienes que traer una receta médica para pastillas básicas para la garganta.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L03",
  "topic_tags": [
   "pharmacy",
   "healthcare"
  ],
  "register": "neutral",
  "us_form": "prescription",
  "uk_form": null,
  "pronunciation_hint": "/prɪˈskrɪpʃən/ — acento en -SCRIP-; no confundir con 'recipe' (receta de cocina).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-12",
  "lemma": "medicine",
  "part_of_speech": "noun",
  "meaning_es": "medicamento / medicina",
  "example_en": "He has to take this medicine twice a day after meals.",
  "example_translation_es": "Él tiene que tomar este medicamento dos veces al día después de las comidas.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L03",
  "topic_tags": [
   "pharmacy",
   "healthcare"
  ],
  "register": "neutral",
  "us_form": "medicine",
  "uk_form": null,
  "pronunciation_hint": "/ˈmedɪsən/ — acento en la primera sílaba (MED-i-cine), a menudo reducido a dos sílabas en habla natural.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-03-13",
  "lemma": "doctor's office",
  "part_of_speech": "noun_phrase",
  "meaning_es": "consultorio médico",
  "example_en": "Please arrive ten minutes early at the doctor's office.",
  "example_translation_es": "Por favor llega diez minutos antes al consultorio médico.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L05",
  "topic_tags": [
   "healthcare",
   "clinic"
  ],
  "register": "neutral",
  "us_form": "doctor's office",
  "uk_form": "surgery",
  "pronunciation_hint": "'doctor's office' /ˈdɑːktərz ˈɔːfɪs/ (US); 'surgery' /ˈsɜːrdʒəri/ (UK, consultorio de medicina general).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-03-14",
  "lemma": "bandage",
  "part_of_speech": "noun",
  "meaning_es": "venda adhesiva / curita",
  "example_en": "Clean the small cut first and put a clean bandage on it.",
  "example_translation_es": "Limpia primero el corte pequeño y ponle una venda adhesiva limpia.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L05",
  "topic_tags": [
   "pharmacy",
   "first_aid"
  ],
  "register": "neutral",
  "us_form": "bandage",
  "uk_form": "plaster",
  "pronunciation_hint": "'bandage' /ˈbændɪdʒ/ (US); 'plaster' /ˈplɑːstə/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-03-15",
  "lemma": "acetaminophen",
  "part_of_speech": "noun",
  "meaning_es": "paracetamol / acetaminofén",
  "example_en": "The pharmacist recommended acetaminophen for my mild fever.",
  "example_translation_es": "El farmacéutico recomendó paracetamol para mi fiebre leve.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L05",
  "topic_tags": [
   "pharmacy",
   "healthcare"
  ],
  "register": "neutral",
  "us_form": "acetaminophen",
  "uk_form": "paracetamol",
  "pronunciation_hint": "'acetaminophen' /əˌsiːtəˈmɪnəfən/ (US); 'paracetamol' /ˌpærəˈsiːtəmɒl/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-03-16",
  "lemma": "stay hydrated",
  "part_of_speech": "collocation",
  "meaning_es": "mantenerse hidratado",
  "example_en": "You should carry a water bottle to stay hydrated during the workday.",
  "example_translation_es": "Deberías llevar una botella de agua para mantenerte hidratado durante la jornada laboral.",
  "level": "A2",
  "unit_id": "A2-U03",
  "introduced_at": "A2-U03-L05",
  "topic_tags": [
   "lifestyle",
   "habits"
  ],
  "register": "neutral",
  "us_form": "stay hydrated",
  "uk_form": null,
  "pronunciation_hint": "/steɪ ˈhaɪdreɪtɪd/ — 'h' aspirada clara en HY-dra-ted.",
  "audio_asset_id": null,
  "review_priority": "high"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 2. Lecciones A2-U03-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('A2-U03-L01', 'A2-U03', 1, null, 'published'),
  ('A2-U03-L02', 'A2-U03', 2, null, 'published'),
  ('A2-U03-L03', 'A2-U03', 3, null, 'published'),
  ('A2-U03-L04', 'A2-U03', 4, null, 'published'),
  ('A2-U03-L05', 'A2-U03', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000230101'::uuid,
    'A2-U03-L01',
    1,
    'published',
    'Common Symptoms & Parts of the Body',
    'Síntomas comunes y partes del cuerpo',
    'Aprende a describir malestares cotidianos con las tres estructuras naturales del inglés (''I have a headache'', ''My back hurts'', ''I feel tired'') y a preguntar qué le ocurre a alguien.',
    18,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Nombrar síntomas cotidianos frecuentes (headache, sore throat, cough, fever) con el artículo indefinido 'a' cuando corresponde.",
  "Combinar correctamente las tres estructuras de malestar: 'I have a…', 'My [body part] hurts' y 'I feel [adjective]'.",
  "Preguntar por el estado de salud de otra persona usando 'What's wrong?' o 'What's the matter?'."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios sobre síntomas comunes y estructuras de malestar.",
  "Describe por escrito 3 síntomas propios o simulados usando las tres estructuras aprendidas."
 ],
 "skill_tags": [
  "vocabulary",
  "grammar",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "function_tags": [
  "FUN-A2-03"
 ],
 "pronunciation_tags": [
  "PRO-A2-03"
 ],
 "sections": [
  {
   "section_id": "A2-U03-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Explicar malestares cotidianos comunes en inglés con claridad.",
    "Usar sin confundirte 'I have a…', 'My … hurts' y 'I feel…'.",
    "Preguntar con naturalidad qué le pasa a un compañero o amigo que no se siente bien."
   ]
  },
  {
   "section_id": "A2-U03-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Contexto real: hablar de un malestar leve",
   "body_es": "Cuando viajas o trabajas en un entorno internacional, explicar un dolor de cabeza, dolor de garganta o fiebre leve en una farmacia o por mensaje a tu equipo requiere estructuras cortas y exactas. En inglés no traducimos literalmente 'me duele la cabeza' como '*it hurts me the head'."
  },
  {
   "section_id": "A2-U03-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Síntomas cotidianos esenciales",
   "vocab_refs": [
    "VOC-A2-03-01",
    "VOC-A2-03-02",
    "VOC-A2-03-03",
    "VOC-A2-03-04"
   ],
   "pronunciation_tip_es": "Cuida el acento y la ortografía (PRO-A2-03): 'HEADache' (/ˈhedeɪk/, 'ch' = /k/), 'cough' (/kɔːf/, 'gh' = /f/), 'FEEver' (/ˈfiːvər/) y el sonido /θ/ en 'sore THROAT'."
  },
  {
   "section_id": "A2-U03-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Tres patrones para describir síntomas en inglés",
   "blocks": [
    {
     "subtitle_es": "1. 'I have a + síntoma' (con artículo 'a')",
     "body_es": "En inglés los síntomas comunes llevan artículo 'a': 'I have a headache', 'She has a sore throat', 'He has a cough', 'I have a slight fever'. Nunca los dejes sin 'a' en singular."
    },
    {
     "subtitle_es": "2. 'My [parte del cuerpo] hurts / hurt'",
     "body_es": "Para señalar qué parte del cuerpo duele usamos posesivo + parte del cuerpo + 'hurt': singular con '-s' ('My back hurts', 'My neck hurts') y plural sin '-s' ('My shoulders hurt', 'My knees hurt')."
    },
    {
     "subtitle_es": "3. 'I feel + adjetivo' y preguntas de interés",
     "body_es": "Usa 'feel' + adjetivo para sensaciones generales: 'I feel tired', 'I feel dizzy', 'I don't feel well'. Para preguntar qué ocurre di 'What's wrong?' o 'What's the matter?'."
    }
   ]
  },
  {
   "section_id": "A2-U03-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contexto",
   "items": [
    {
     "en": "What's wrong? You look really tired today.",
     "es": "¿Qué pasa? Te ves muy cansado hoy.",
     "note_es": "'What's wrong?' es la pregunta cotidiana más frecuente cuando alguien no se ve bien."
    },
    {
     "en": "I have a sore throat and a slight fever.",
     "es": "Tengo dolor de garganta y un poco de fiebre.",
     "note_es": "Observa el artículo 'a' delante de cada síntoma singular."
    },
    {
     "en": "My neck hurts because my desk chair is too low.",
     "es": "Me duele el cuello porque la silla de mi escritorio es demasiado baja.",
     "note_es": "'My neck' es tercera persona singular → 'hurts'."
    },
    {
     "en": "I don't feel well; I feel dizzy.",
     "es": "No me siento bien; me siento mareado.",
     "note_es": "'feel well' (sentirse bien de salud) y 'feel dizzy' (mareado)."
    }
   ]
  },
  {
   "section_id": "A2-U03-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo: una pausa en la oficina",
   "context_es": "Nadia nota que su colega Tomás no se siente bien antes de la reunión del mediodía.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Nadia",
     "en": "Hi Tomas. What's the matter? You look pale.",
     "es": "Hola Tomás. ¿Qué ocurre? Te ves pálido."
    },
    {
     "speaker": "Tomas",
     "en": "I don't feel well today. I have a headache and a dry cough.",
     "es": "No me siento bien hoy. Tengo dolor de cabeza y tos seca."
    },
    {
     "speaker": "Nadia",
     "en": "Do you have a fever, too?",
     "es": "¿También tienes fiebre?"
    },
    {
     "speaker": "Tomas",
     "en": "No, just a sore throat, and my shoulders hurt from sitting all morning.",
     "es": "No, solo dolor de garganta, y me duelen los hombros de estar sentado toda la mañana."
    },
    {
     "speaker": "Nadia",
     "en": "I hope you feel better soon. Take a short break and drink some warm water.",
     "es": "Espero que te sientas mejor pronto. Toma un breve descanso y bebe agua tibia."
    }
   ],
   "guided_observation_es": "Fíjate en la diferencia entre 'I have a headache / a dry cough / a sore throat' (con 'a') y 'my shoulders hurt' (plural, sin '-s' en 'hurt')."
  },
  {
   "section_id": "A2-U03-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica controlada: síntomas y malestares",
   "exercises": [
    {
     "exercise_id": "A2-U03-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración correcta en inglés para decir que tienes dolor de garganta.",
     "prompt": "¿Cómo expresas correctamente este síntoma?",
     "options": [
      {
       "id": "a",
       "text": "I have sore throat."
      },
      {
       "id": "b",
       "text": "I have a sore throat."
      },
      {
       "id": "c",
       "text": "I am a sore throat."
      },
      {
       "id": "d",
       "text": "I feel a sore throat."
      }
     ],
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Selecciona la forma correcta del verbo 'hurt' para una parte del cuerpo en singular.",
     "prompt": "After standing on the bus for forty minutes, my right knee ___.",
     "options": [
      {
       "id": "a",
       "text": "hurt"
      },
      {
       "id": "b",
       "text": "hurting"
      },
      {
       "id": "c",
       "text": "hurts"
      },
      {
       "id": "d",
       "text": "is hurts"
      }
     ],
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la oración con el sustantivo para 'dolor de cabeza'.",
     "prompt": "Escribe 1 palabra en inglés para completar el síntoma:",
     "stimulus": "I looked at screens all afternoon, and now I have a bad ___.",
     "input_hint_es": "Escribe 1 sustantivo compuesto en inglés.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la frase con el verbo adecuado para expresar sensaciones físicas generales.",
     "prompt": "Completa con 1 verbo en forma base:",
     "stimulus": "I didn't sleep well last night, so I don't ___ well today.",
     "input_hint_es": "Escribe 1 verbo en inglés (sentirse).",
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar qué le ocurre a alguien.",
     "prompt": "Construye la pregunta de cortesía:",
     "tokens": [
      "the",
      "What's",
      "matter?"
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L01-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada síntoma en inglés con su descripción natural.",
     "prompt": "Relaciona cada palabra con la pista correspondiente:",
     "left_items": [
      {
       "id": "L1",
       "text": "fever"
      },
      {
       "id": "L2",
       "text": "cough"
      },
      {
       "id": "L3",
       "text": "sore throat"
      },
      {
       "id": "L4",
       "text": "headache"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "pain when you swallow or talk"
      },
      {
       "id": "R2",
       "text": "a high body temperature"
      },
      {
       "id": "R3",
       "text": "pain in your head"
      },
      {
       "id": "R4",
       "text": "a repeated sound from your chest or throat"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "reading"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U03-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: explica cómo te sientes",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe un mensaje corto (3–4 oraciones) para avisar a un colega que hoy trabajarás desde casa porque tienes dos síntomas leves. Usa al menos una estructura con 'I have a…', una con 'My … hurts' y una con 'I feel…'.",
   "required_elements_es": [
    "Una oración con 'I have a + síntoma' (con artículo 'a').",
    "Una oración con 'My [parte del cuerpo] hurts / hurt'.",
    "Una oración con 'I don't feel well' o 'I feel + adjetivo'."
   ],
   "model_response_en": "Hi Laura, I don't feel well this morning, so I'm going to work from home. I have a sore throat and a slight fever. Also, my neck hurts a little. I hope to feel better tomorrow.",
   "model_response_es": "Hola Laura, no me siento bien esta mañana, así que voy a trabajar desde casa. Tengo dolor de garganta y un poco de fiebre. Además, me duele un poco el cuello. Espero sentirme mejor mañana.",
   "self_assessment_checklist_es": [
    "¿Incluí el artículo 'a' delante de síntomas singulares como 'a sore throat' o 'a headache'?",
    "¿Concordé correctamente 'hurts' (singular) o 'hurt' (plural)?",
    "¿Usé 'I feel + adjetivo' o 'I don't feel well' con naturalidad?"
   ]
  },
  {
   "section_id": "A2-U03-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Síntomas singulares con 'have': 'I have a headache / a sore throat / a cough / a fever'.",
    "Partes del cuerpo con 'hurt': singular 'My knee hurts' vs. plural 'My shoulders hurt'.",
    "Sensaciones generales con 'feel': 'I don't feel well', 'I feel tired / dizzy'."
   ],
   "reflection_prompt_es": "¿Recuerdas añadir siempre el artículo 'a' en síntomas como 'a headache' o 'a fever'? Repite dos frases en voz alta.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U03-01",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A2-03-02",
     "linked_exercise_id": "A2-U03-L01-EX01",
     "rationale_es": "Uso correcto del artículo indefinido al expresar un malestar común de garganta."
    },
    {
     "review_item_id": "REV-A2-U03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-06",
     "linked_exercise_id": "A2-U03-L01-EX02",
     "rationale_es": "Concordancia verbal en tercera persona singular al señalar una parte del cuerpo adolorida."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000230201'::uuid,
    'A2-U03-L02',
    1,
    'published',
    'Health & Lifestyle Advice with Should / Shouldn''t',
    'Consejos de salud y hábitos con should y shouldn''t',
    'Domina should y shouldn''t para dar recomendaciones claras sobre descanso, alimentación y malestares cotidianos sin cometer el error de añadir ''to'' después del modal.',
    18,
    $json${
 "prerequisites": [
  "A2-U03-L01"
 ],
 "learning_objectives": [
  "Formar consejos afirmativos, negativos e interrogativos con 'should / shouldn't + verbo en forma base' sin 'to' ni '-s' en tercera persona.",
  "Ampliar el léxico de malestares cotidianos (stomachache, cold, flu, back).",
  "Combinar imperativos de instrucción breve ('Drink plenty of water') con consejos corteses usando 'should / shouldn't'."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios usando 'should', 'shouldn't' y vocabulario de malestares.",
  "Escribe 4 recomendaciones de bienestar para un amigo combinando consejos positivos y negativos."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-06",
  "GRM-A1-18"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "function_tags": [
  "FUN-A2-03"
 ],
 "pronunciation_tags": [
  "PRO-A2-03"
 ],
 "sections": [
  {
   "section_id": "A2-U03-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Dar consejos de salud con 'should' y 'shouldn't' sin añadir 'to'.",
    "Hablar de resfriados, gripe, dolor de estómago y dolor de espalda.",
    "Hacer preguntas para pedir consejo ('Should I see a doctor?')."
   ]
  },
  {
   "section_id": "A2-U03-L02-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Otros síntomas frecuentes y partes del cuerpo",
   "vocab_refs": [
    "VOC-A2-03-05",
    "VOC-A2-03-06",
    "VOC-A2-03-07",
    "VOC-A2-03-08"
   ],
   "pronunciation_tip_es": "En 'should' (/ʃʊd/) y 'shouldn't' (/ˈʃʊdənt/) la letra 'l' es completamente muda (PRO-A2-03). En 'STOmachache' (/ˈstʌməkeɪk/), acentúa la primera sílaba."
  },
  {
   "section_id": "A2-U03-L02-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Reglas clave de should / shouldn't (GRM-A2-06)",
   "blocks": [
    {
     "subtitle_es": "1. Forma invariable y sin 'to'",
     "body_es": "'should' es un verbo modal: es idéntico para todas las personas (I/you/he/she/we/they should) y va siempre seguido del verbo en forma base SIN 'to': 'You should get some rest' (nunca '*You should to get' ni '*She shoulds')."
    },
    {
     "subtitle_es": "2. Negativo y preguntas",
     "body_es": "Negativo: 'shouldn't' (o 'should not') + forma base ('You shouldn't stay up so late'). Preguntas: 'Should + sujeto + forma base?' ('Should I take a break?'). Respuestas cortas: 'Yes, you should.' / 'No, you shouldn't.'."
    },
    {
     "subtitle_es": "3. Contraste con imperativos (reciclaje GRM-A1-18)",
     "body_es": "En etiquetas o indicaciones rápidas usamos imperativos ('Take one tablet after meals. Stretch every hour.'). En conversación entre adultos, 'You should…' suena más cercano y consultivo."
    }
   ]
  },
  {
   "section_id": "A2-U03-L02-S04",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de consejos en contexto",
   "items": [
    {
     "en": "You have a bad cold. You should drink warm liquids and rest.",
     "es": "Tienes un resfriado fuerte. Deberías beber líquidos tibios y descansar.",
     "note_es": "'should + drink' sin 'to'."
    },
    {
     "en": "He has a stomachache, so he shouldn't drink coffee right now.",
     "es": "Él tiene dolor de estómago, así que no debería tomar café ahora mismo.",
     "note_es": "'shouldn't' no cambia en tercera persona singular."
    },
    {
     "en": "My back hurts every evening. Should I stretch more often?",
     "es": "Me duele la espalda todas las tardes. ¿Debería estirarme más seguido?",
     "note_es": "Inversión directa 'Should + I + stretch' sin auxiliar 'do'."
    },
    {
     "en": "If you have the flu, stay home and get enough sleep.",
     "es": "Si tienes gripe, quédate en casa y duerme lo suficiente.",
     "note_es": "Imperativo directo muy común en recomendaciones de salud."
    }
   ]
  },
  {
   "section_id": "A2-U03-L02-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de consejos con should y shouldn't",
   "exercises": [
    {
     "exercise_id": "A2-U03-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración gramaticalmente correcta para dar un consejo de descanso.",
     "prompt": "Paula looks exhausted after two long shifts. ¿Qué consejo es correcto?",
     "options": [
      {
       "id": "a",
       "text": "She should to sleep eight hours tonight."
      },
      {
       "id": "b",
       "text": "She shoulds sleep eight hours tonight."
      },
      {
       "id": "c",
       "text": "She should sleep eight hours tonight."
      },
      {
       "id": "d",
       "text": "She should sleeping eight hours tonight."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma negativa contraída de 'should' para desaconsejar un hábito.",
     "prompt": "Escribe 1 palabra (forma negativa contraída de 'should'):",
     "stimulus": "You have a stomachache, so you ___ eat spicy food tonight.",
     "input_hint_es": "Contracción negativa de 'should not'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el verbo adecuado en forma base para aconsejar consultar al médico.",
     "prompt": "Escribe 1 palabra en inglés para completar la colocación ('consultar a un médico'):",
     "stimulus": "If your fever continues for three days, you should ___ a doctor.",
     "input_hint_es": "Verbo en forma base usado en la expresión '... a doctor'.",
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L02-EX04",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para pedir consejo sobre descansar en casa.",
     "prompt": "Construye la pregunta con 'Should':",
     "tokens": [
      "home",
      "today?",
      "I",
      "stay",
      "Should"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L02-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Reescribe este consejo eliminando el error típico de 'to' después de 'should'.",
     "prompt": "Corrige la oración completa:",
     "stimulus": "You should to stretch your back every hour.",
     "input_hint_es": "Reescribe la oración completa sin la palabra sobrante.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L02-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde en forma corta afirmativa a la pregunta 'Should I get some rest?'.",
     "prompt": "Escribe una respuesta corta afirmativa (3 palabras):",
     "stimulus": "Should I get some rest? — ___",
     "input_hint_es": "Formato: Yes, you ... .",
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U03-L02-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: consejos para un colega estresado",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Un colega te cuenta que tiene dolor de espalda y duerme poco por el estrés laboral. Escribe 4 consejos breves en inglés: 2 con 'You should…', 1 con 'You shouldn't…' y 1 pregunta con 'Should…?' o imperativo.",
   "required_elements_es": [
    "Dos consejos positivos con 'should + forma base' (sin 'to').",
    "Un consejo negativo con 'shouldn't + forma base'.",
    "Al menos dos términos de salud o hábitos de la unidad."
   ],
   "model_response_en": "You should stretch your back every two hours and take a short walk at lunch. You should go to bed earlier during the week. You shouldn't check work emails late at night. Drink plenty of water throughout the day.",
   "model_response_es": "Deberías estirar la espalda cada dos horas y dar una caminata corta al almuerzo. Deberías acostarte más temprano entre semana. No deberías revisar correos del trabajo tarde por la noche. Bebe abundante agua durante el día.",
   "self_assessment_checklist_es": [
    "¿Evité colocar 'to' después de 'should' y 'shouldn't'?",
    "¿Usé el verbo en forma base sin '-s' ni '-ing'?",
    "¿Son consejos claros y aplicables para un adulto?"
   ]
  },
  {
   "section_id": "A2-U03-L02-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "'should / shouldn't' + verbo base sin 'to' sirve para consejos en todas las personas.",
    "Preguntas con inversión directa: 'Should I see a doctor?' (nunca '*Do I should…?').",
    "Pronunciación clave: la 'l' de 'should / shouldn't' es muda (/ʃʊd/)."
   ],
   "reflection_prompt_es": "Di en voz alta dos consejos con 'should' y 'shouldn't' cuidando no pronunciar la letra 'l'.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U03-03",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-06",
     "linked_exercise_id": "A2-U03-L02-EX01",
     "rationale_es": "Estructura afirmativa de recomendación con modal invariable y verbo en forma base."
    },
    {
     "review_item_id": "REV-A2-U03-04",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-06",
     "linked_exercise_id": "A2-U03-L02-EX02",
     "rationale_es": "Forma negativa contraída del modal para desaconsejar un mal hábito."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000230301'::uuid,
    'A2-U03-L03',
    1,
    'published',
    'Necessity & Pharmacy Visits with Have to / Don''t Have to',
    'Necesidades y farmacia con have to / don''t have to',
    'Aprende a expresar obligaciones y necesidades cotidianas de salud (''I have to take this medicine twice a day'') y ausencia de necesidad (''You don''t have to bring a prescription''), y contrasta ''have to'' con ''should''.',
    18,
    $json${
 "prerequisites": [
  "A2-U03-L02"
 ],
 "learning_objectives": [
  "Usar 'have to / has to + forma base' para expresar necesidades u obligaciones prácticas de salud y rutina.",
  "Usar 'don't have to / doesn't have to' correctamente para indicar que algo NO es necesario (y no confundirlo con 'shouldn't').",
  "Combinar vocabulario de farmacia y consulta (pharmacy, appointment, prescription, medicine) con expresiones de frecuencia (twice a day, every eight hours)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios con 'have to / has to / don't have to / doesn't have to'.",
  "Redacta 4 indicaciones de rutina de salud diferenciando lo necesario ('have to') de lo opcional ('don't have to') y lo aconsejable ('should')."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-07",
  "GRM-A1-11"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "function_tags": [
  "FUN-A2-03"
 ],
 "pronunciation_tags": [
  "PRO-A2-03"
 ],
 "sections": [
  {
   "section_id": "A2-U03-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Explicar pasos necesarios en tratamientos y citas usando 'have to / has to'.",
    "Indicar cuándo algo no es obligatorio usando 'don't have to / doesn't have to'.",
    "Combinar vocabulario de farmacia con expresiones de frecuencia como 'twice a day'."
   ]
  },
  {
   "section_id": "A2-U03-L03-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "En la farmacia y la consulta médica",
   "vocab_refs": [
    "VOC-A2-03-09",
    "VOC-A2-03-10",
    "VOC-A2-03-11",
    "VOC-A2-03-12"
   ],
   "pronunciation_tip_es": "En habla cotidiana 'have to' suena con asimilación natural /ˈhæftə/ ('I have to take…') y 'has to' suena /ˈhæstə/. Recuerda acentuar 'PHARmacy' y 'MEDicine' en la primera sílaba (PRO-A2-03)."
  },
  {
   "section_id": "A2-U03-L03-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Cómo funciona have to / don't have to (GRM-A2-07)",
   "blocks": [
    {
     "subtitle_es": "1. Afirmativo: have to vs. has to",
     "body_es": "A diferencia de 'should', 'have to' sí cambia en tercera persona singular: I/you/we/they 'have to' + verbo base; he/she/it 'has to' + verbo base ('She has to take this medicine twice a day')."
    },
    {
     "subtitle_es": "2. Negativo y preguntas con do / does",
     "body_es": "Negativo: 'don't have to' (I/you/we/they) y 'doesn't have to' (he/she/it) + forma base. Preguntas: 'Do you have to make an appointment?' / 'Does he have to bring a prescription?'."
    },
    {
     "subtitle_es": "3. Diferencia clave: 'don't have to' ≠ 'shouldn't'",
     "body_es": "'You don't have to bring a prescription' significa 'no es necesario / es opcional'. En cambio, 'You shouldn't take it on an empty stomach' significa 'no es aconsejable'."
    }
   ]
  },
  {
   "section_id": "A2-U03-L03-S04",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de obligación, opción y frecuencia",
   "items": [
    {
     "en": "I have to take this medicine twice a day after meals.",
     "es": "Tengo que tomar este medicamento dos veces al día después de las comidas.",
     "note_es": "Reciclaje de frecuencia (GRM-A1-11): 'once a day / twice a day / three times a day'."
    },
    {
     "en": "Marco has to pick up his prescription at the pharmacy before 7:00 p.m.",
     "es": "Marco tiene que recoger su receta en la farmacia antes de las 7:00 p. m.",
     "note_es": "Tercera persona singular → 'has to'."
    },
    {
     "en": "You don't have to make an appointment for a simple flu shot here.",
     "es": "No tienes que pedir cita para una vacuna contra la gripe aquí.",
     "note_es": "'don't have to' expresa ausencia de necesidad, no prohibición."
    },
    {
     "en": "Does she have to fast before the blood test?",
     "es": "¿Ella tiene que ayunar antes del análisis de sangre?",
     "note_es": "Tras 'Does', el verbo vuelve a 'have to' (nunca '*Does she has to')."
    }
   ]
  },
  {
   "section_id": "A2-U03-L03-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica con have to / don't have to",
   "exercises": [
    {
     "exercise_id": "A2-U03-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta para tercera persona singular.",
     "prompt": "David has a throat infection, so he ___ take this medicine every eight hours.",
     "options": [
      {
       "id": "a",
       "text": "have to"
      },
      {
       "id": "b",
       "text": "has to"
      },
      {
       "id": "c",
       "text": "having to"
      },
      {
       "id": "d",
       "text": "has"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L03-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Selecciona la opción que expresa ausencia de necesidad (no es obligatorio).",
     "prompt": "These throat lozenges are sold over the counter. You ___ bring a prescription.",
     "options": [
      {
       "id": "a",
       "text": "don't have to"
      },
      {
       "id": "b",
       "text": "haven't to"
      },
      {
       "id": "c",
       "text": "doesn't have to"
      },
      {
       "id": "d",
       "text": "not have to"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el auxiliar correcto para negar obligación en tercera persona singular.",
     "prompt": "Escribe 1 palabra (auxiliar negativo contraído para 'she'):",
     "stimulus": "Sofia feels much better today, so she ___ have to stay in bed.",
     "input_hint_es": "Auxiliar negativo de presente simple para 'she'.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L03-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el sustantivo que significa 'receta médica'.",
     "prompt": "Escribe 1 palabra en inglés:",
     "stimulus": "You need a doctor's ___ to buy antibiotics at the pharmacy.",
     "input_hint_es": "Sustantivo en inglés para receta médica (no de cocina).",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L03-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar si es necesario pedir cita.",
     "prompt": "Construye la pregunta correctamente:",
     "tokens": [
      "an",
      "appointment?",
      "make",
      "to",
      "have",
      "you",
      "Do"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L03-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada inicio de oración con la continuación que mejor refleja obligación, ausencia de necesidad o consejo.",
     "prompt": "Relaciona cada estructura con su contexto lógico:",
     "left_items": [
      {
       "id": "L1",
       "text": "You have to"
      },
      {
       "id": "L2",
       "text": "You don't have to"
      },
      {
       "id": "L3",
       "text": "You should"
      },
      {
       "id": "L4",
       "text": "You shouldn't"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "drink coffee late at night if you want to sleep well."
      },
      {
       "id": "R2",
       "text": "show a prescription for antibiotics at the pharmacy."
      },
      {
       "id": "R3",
       "text": "book an appointment for a quick blood pressure check; walk-ins are welcome."
      },
      {
       "id": "R4",
       "text": "stretch for five minutes after long meetings."
      }
     ],
     "skill_tags": [
      "grammar",
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-06",
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U03-L03-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: rutina médica y pasos prácticos",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones en inglés explicando qué tienes que hacer y qué no es necesario hacer para cuidar tu salud esta semana. Usa 1 oración con 'have to', 1 con 'has to' (sobre otra persona), 1 con 'don't have to' y 1 expresión de frecuencia ('twice a day', 'every morning').",
   "required_elements_es": [
    "Una oración afirmativa con 'have to + forma base'.",
    "Una oración en tercera persona con 'has to + forma base'.",
    "Una oración con 'don't have to' indicando algo opcional.",
    "Una expresión de frecuencia cotidiana."
   ],
   "model_response_en": "This week I have to pick up my allergy medicine at the pharmacy and take it once a day. My brother has to make a dental appointment on Friday. I don't have to go to the clinic for a prescription renewal because I can request it online. I also stretch every morning before work.",
   "model_response_es": "Esta semana tengo que recoger mi medicamento para la alergia en la farmacia y tomarlo una vez al día. Mi hermano tiene que pedir una cita dental el viernes. No tengo que ir a la clínica para renovar la receta porque puedo solicitarla en línea. También me estiro cada mañana antes de trabajar.",
   "self_assessment_checklist_es": [
    "¿Usé 'has to' (y no 'have to') con tercera persona singular?",
    "¿Usé 'don't have to' con sentido de 'no es necesario'?",
    "¿Incluí al menos una expresión de frecuencia clara?"
   ]
  },
  {
   "section_id": "A2-U03-L03-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Obligación/necesidad práctica: 'have to / has to + forma base'.",
    "Ausencia de necesidad: 'don't have to / doesn't have to + forma base' (no equivale a prohibición).",
    "Preguntas: 'Do/Does + sujeto + have to + forma base?'."
   ],
   "reflection_prompt_es": "¿Puedes explicar con tus propias palabras la diferencia entre 'You don't have to go' y 'You shouldn't go'?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U03-05",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-07",
     "linked_exercise_id": "A2-U03-L03-EX01",
     "rationale_es": "Conjugación correcta de la expresión de necesidad en tercera persona singular."
    },
    {
     "review_item_id": "REV-A2-U03-06",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-07",
     "linked_exercise_id": "A2-U03-L03-EX02",
     "rationale_es": "Expresión de ausencia de obligación cuando un producto se vende sin receta."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000230401'::uuid,
    'A2-U03-L04',
    1,
    'published',
    'Clinic Wellness Guide & Pharmacy Consultation',
    'Guía de bienestar de clínica y consulta en farmacia',
    'Lee una guía breve de clínica sobre hábitos saludables y uso básico de medicamentos (148 palabras) y analiza un diálogo realista en farmacia diferenciando recomendaciones obligatorias de consejos.',
    20,
    $json${
 "prerequisites": [
  "A2-U03-L03"
 ],
 "learning_objectives": [
  "Identificar síntomas, dosis y reglas de cita en una guía de clínica y prospecto simplificado.",
  "Distinguir consejos recomendados ('should / shouldn't') de requisitos obligatorios ('have to') y pasos opcionales ('don't have to').",
  "Extraer duración de síntomas y dos recomendaciones clave en un guion de consulta breve en farmacia."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión de lectura y guion de farmacia.",
  "Resume en tres líneas dos hábitos obligatorios y un consejo práctico extraídos de la lectura."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-06",
  "GRM-A2-07",
  "GRM-A1-18"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "function_tags": [
  "FUN-A2-03"
 ],
 "pronunciation_tags": [
  "PRO-A2-03"
 ],
 "sections": [
  {
   "section_id": "A2-U03-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Comprender una guía breve de clínica sobre descanso, hidratación y medicamentos sin receta.",
    "Separar con exactitud qué es obligatorio ('have to'), qué es opcional ('don't have to') y qué es aconsejable ('should').",
    "Seguir una conversación clara en farmacia identificando síntomas y modo de toma."
   ]
  },
  {
   "section_id": "A2-U03-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura: identifica verbos de obligación y advertencias",
   "body_es": "En guías de salud o etiquetas de medicamentos, busca palabras clave como 'have to', 'don't have to', 'should', 'shouldn't' y números de dosis ('one tablet', 'every six hours'). Esa señal te dice si una acción es requisito o consejo."
  },
  {
   "section_id": "A2-U03-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Guía de bienestar de Oakridge Clinic y etiqueta básica",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "A2",
    "level_rationale": "Guía breve de clínica comunitaria e indicaciones simplificadas de uso (148 palabras) que integra should/shouldn't, have to/don't have to, frecuencia e imperativos.",
    "word_count": 148,
    "new_vocabulary_count": 4,
    "comprehension_objectives": [
     "Distinguir requisitos de cita de servicios sin cita previa.",
     "Identificar dosis, horarios y advertencias en indicaciones simplificadas."
    ]
   },
   "passage_title_en": "Oakridge Community Clinic — Everyday Health FAQ",
   "passage_en": "1. Managing Daily Stress and Back Pain: Adults who work at a desk should stand up and stretch for five minutes every hour. You should also drink water regularly to stay hydrated and try to sleep seven to eight hours each night. You shouldn't drink coffee after 4:00 p.m. if you have trouble sleeping.\n\n2. When to Visit the Clinic: For a mild cold or sore throat, you don't have to book a doctor's appointment right away. You can ask a pharmacist for advice first. However, you have to see a doctor if your fever lasts more than three days or if your cough gets worse.\n\n3. Simple Tablet Label (Mild Pain & Fever): Take one tablet with water after meals, up to three times a day. Do not take this medicine on an empty stomach, and do not exceed three tablets in twenty-four hours.",
   "glossary_es": [
    {
     "en": "manage stress",
     "es": "manejar / controlar el estrés"
    },
    {
     "en": "right away",
     "es": "de inmediato"
    },
    {
     "en": "empty stomach",
     "es": "estómago vacío"
    },
    {
     "en": "exceed",
     "es": "exceder / superar"
    }
   ]
  },
  {
   "section_id": "A2-U03-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de consulta breve en farmacia (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la vista de texto, lee el diálogo en voz alta marcando el ritmo natural de 'have to' (/ˈhæftə/) y la 'l' muda de 'should'. En la fase de audio se añadirá la grabación neural clara (~120 palabras/minuto).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 120,
    "speakers": [
     "Pharmacist (female, US)",
     "Customer (male, international clear)"
    ]
   },
   "transcript_en": "Pharmacist: Good morning. How can I help you today?\nCustomer: Hi. I don't feel well. I've had a sore throat and a mild headache since yesterday evening.\nPharmacist: Do you have a fever or a cough?\nCustomer: No fever, just a light cough in the morning. Do I have to bring a prescription for throat medicine?\nPharmacist: No, you don't have to bring a prescription for these throat lozenges or basic pain relief. Take one lozenge every four hours, and you should drink warm tea and stay hydrated.\nCustomer: Got it. Anything I shouldn't do?\nPharmacist: You shouldn't drink very cold beverages today, and if your symptoms don't improve in three days, you should see a doctor.",
   "pronunciation_reading_cue_es": "Practica en voz alta 'should drink' (/ʃʊd/, sin pronunciar la 'l'), 'have to bring' (/ˈhæftə/) y el acento inicial en 'PHARmacist' y 'HEADache'."
  },
  {
   "section_id": "A2-U03-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Comprensión de la guía de clínica y la consulta en farmacia",
   "exercises": [
    {
     "exercise_id": "A2-U03-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la lectura 'Oakridge Community Clinic — Everyday Health FAQ'.",
     "prompt": "Según la sección 1 de la guía, ¿qué no deberías hacer si tienes problemas para dormir?",
     "options": [
      {
       "id": "a",
       "text": "Stretch for five minutes every hour."
      },
      {
       "id": "b",
       "text": "Drink coffee after 4:00 p.m."
      },
      {
       "id": "c",
       "text": "Drink water during the workday."
      },
      {
       "id": "d",
       "text": "Sleep seven to eight hours each night."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la sección 2 de la guía de la clínica.",
     "prompt": "¿Cuándo es obligatorio ('have to') consultar a un médico según la guía?",
     "options": [
      {
       "id": "a",
       "text": "Whenever you feel tired after work."
      },
      {
       "id": "b",
       "text": "Right away for every mild cold."
      },
      {
       "id": "c",
       "text": "If your fever lasts more than three days or your cough gets worse."
      },
      {
       "id": "d",
       "text": "Only if you want to buy throat lozenges."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según la sección 3 de la lectura.",
     "prompt": "According to the tablet label, you should take the medicine on an empty stomach.",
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
      "GRM-A1-18"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el guion de la farmacia.",
     "prompt": "In the pharmacy dialogue, the customer needs a prescription for the throat lozenges.",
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
      "reading",
      "listening_script_prepared"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada recomendación de la lectura con la frecuencia o límite exacto que indica el texto.",
     "prompt": "Relaciona cada indicación con su detalle numérico exacto:",
     "left_items": [
      {
       "id": "L1",
       "text": "Stand up and stretch at a desk"
      },
      {
       "id": "L2",
       "text": "Recommended nightly sleep"
      },
      {
       "id": "L3",
       "text": "Maximum tablets in 24 hours"
      },
      {
       "id": "L4",
       "text": "Fever duration that requires seeing a doctor"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "seven to eight hours"
      },
      {
       "id": "R2",
       "text": "more than three days"
      },
      {
       "id": "R3",
       "text": "five minutes every hour"
      },
      {
       "id": "R4",
       "text": "three tablets"
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A1-11"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L04-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde según el guion de la farmacia: ¿cada cuántas horas debe tomar una pastilla para la garganta el cliente?",
     "prompt": "Escribe el número en inglés (en palabra o dígito):",
     "stimulus": "The pharmacist says: Take one lozenge every ___ hours.",
     "input_hint_es": "Escribe 1 número (palabra o dígito).",
     "skill_tags": [
      "reading",
      "listening_script_prepared"
     ],
     "grammar_tags": [
      "GRM-A1-11"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U03-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: resume dos reglas y un consejo de la lectura",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 3 oraciones cortas en inglés resumiendo lo más útil de la guía de Oakridge Clinic: una recomendación con 'should', una advertencia con 'shouldn't' y una condición obligatoria con 'have to'.",
   "required_elements_es": [
    "Una recomendación de hábito diario con 'should'.",
    "Una advertencia con 'shouldn't'.",
    "Una regla de consulta médica con 'have to'."
   ],
   "model_response_en": "Desk workers should stretch for five minutes every hour. You shouldn't drink coffee after 4:00 p.m. if you want to sleep well. Finally, you have to see a doctor if a fever lasts more than three days.",
   "model_response_es": "Quienes trabajan en escritorio deberían estirarse cinco minutos cada hora. No deberías tomar café después de las 4:00 p. m. si quieres dormir bien. Por último, tienes que ver a un médico si una fiebre dura más de tres días.",
   "self_assessment_checklist_es": [
    "¿Diferencié correctamente los consejos ('should/shouldn't') de la condición obligatoria ('have to')?",
    "¿La información coincide exactamente con la lectura?",
    "¿Escribí verbos en forma base después de 'should' y 'have to'?"
   ]
  },
  {
   "section_id": "A2-U03-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "En textos de salud, 'have to' marca una regla necesaria, 'don't have to' marca algo opcional y 'should/shouldn't' marca un consejo.",
    "Presta atención a imperativos negativos ('Do not take…', 'Do not exceed…') en etiquetas de medicamentos.",
    "En una farmacia, confirma síntomas, duración y frecuencia de toma."
   ],
   "reflection_prompt_es": "¿Qué expresión del glosario ('empty stomach', 'right away', 'exceed') te ayuda más a leer etiquetas de medicamentos en inglés?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U03-07",
     "target_type": "reading_strategy",
     "target_ref": "GRM-A2-07",
     "linked_exercise_id": "A2-U03-L04-EX02",
     "rationale_es": "Identificar condiciones obligatorias frente a pasos opcionales en una guía de clínica."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000230501'::uuid,
    'A2-U03-L05',
    1,
    'published',
    'Integration: Healthy Habits, Pharmacy & US/UK Variants',
    'Integración: hábitos saludables, farmacia y variantes US/UK',
    'Integra todos los recursos de A2-U03: síntomas, consejos con should/shouldn''t, obligaciones con have to/don''t have to, variantes US/UK de salud y redacción guiada de un mensaje de consejos.',
    20,
    $json${
 "prerequisites": [
  "A2-U03-L04"
 ],
 "learning_objectives": [
  "Manejar equivalentes reales US/UK de salud y farmacia (pharmacy/chemist, doctor's office/surgery, bandage/plaster, acetaminophen/paracetamol).",
  "Combinar con naturalidad 'I have a…', 'should/shouldn't', 'have to/don't have to' y hábitos saludables ('stay hydrated', 'sleep well', 'stretch').",
  "Redactar un mensaje breve (70–95 palabras) respondiendo a un amigo resfriado o estresado con 4 recomendaciones claras."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de la Unidad A2-U03.",
  "Redacta un mensaje de consejos de bienestar cumpliendo los 5 criterios de la rúbrica de autoevaluación."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-06",
  "GRM-A2-07",
  "GRM-A1-11",
  "GRM-A1-18"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "function_tags": [
  "FUN-A2-03"
 ],
 "pronunciation_tags": [
  "PRO-A2-03"
 ],
 "sections": [
  {
   "section_id": "A2-U03-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Reconocer términos clave de salud y farmacia en inglés estadounidense (US) y británico (UK).",
    "Integrar síntomas, consejos y obligaciones en una conversación real y en un mensaje escrito.",
    "Autoevaluar tu producción escrita y tu práctica oral con criterios explícitos."
   ]
  },
  {
   "section_id": "A2-U03-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Consultorio, botiquín y bienestar (US/UK)",
   "vocab_refs": [
    "VOC-A2-03-13",
    "VOC-A2-03-14",
    "VOC-A2-03-15",
    "VOC-A2-03-16"
   ],
   "pronunciation_tip_es": "Repasa la pronunciación de la unidad (PRO-A2-03): 'l' muda en 'should / shouldn't', ritmo fluido en 'have to' (/ˈhæftə/) y acento claro en 'PHARmacy', 'MEDicine', 'HEADache' y 'STOmachache'."
  },
  {
   "section_id": "A2-U03-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Equivalentes US/UK y errores frecuentes que ya evitas",
   "blocks": [
    {
     "subtitle_es": "1. Equivalentes US (base del curso) vs. UK en salud",
     "body_es": "pharmacy (US) = chemist (UK) · doctor's office (US) = surgery (UK) · bandage (US) = plaster (UK) · acetaminophen (US) = paracetamol (UK). Reconocer ambas formas es muy útil al viajar."
    },
    {
     "subtitle_es": "2. Mapa rápido de cuatro errores clave en A2-U03",
     "body_es": "(1) 'I have a headache' siempre con 'a'. (2) 'You should rest' sin 'to' y sin '-s'. (3) 'He has to take it' cambia a 'has to' en 3.ª persona singular. (4) 'You don't have to go' significa 'no es necesario', mientras que 'You shouldn't go' significa 'no deberías'."
    }
   ]
  },
  {
   "section_id": "A2-U03-L05-S04",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: consejos después de una semana intensa",
   "context_es": "Diego y Camila conversan por videollamada sobre el resfriado de Diego y sus hábitos de descanso.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Camila",
     "en": "Hey Diego, you sound congested. What's wrong?",
     "es": "Hola Diego, suenas congestionado. ¿Qué te pasa?"
    },
    {
     "speaker": "Diego",
     "en": "I caught a cold on Tuesday. I have a sore throat and a mild headache, and my back hurts too.",
     "es": "Me dio un resfriado el martes. Tengo dolor de garganta y un leve dolor de cabeza, y también me duele la espalda."
    },
    {
     "speaker": "Camila",
     "en": "I'm sorry to hear that. Do you have to go to the doctor's office today?",
     "es": "Lamento oír eso. ¿Tienes que ir al consultorio médico hoy?"
    },
    {
     "speaker": "Diego",
     "en": "No, I don't have to go because I don't have a fever. I stopped by the pharmacy for acetaminophen and tea.",
     "es": "No, no tengo que ir porque no tengo fiebre. Pasé por la farmacia a comprar paracetamol y té."
    },
    {
     "speaker": "Camila",
     "en": "Good idea. You should stay hydrated, get enough sleep, and stretch your back gently. You shouldn't work late tonight.",
     "es": "Buena idea. Deberías mantenerte hidratado, dormir lo suficiente y estirar la espalda suavemente. No deberías trabajar hasta tarde hoy."
    },
    {
     "speaker": "Diego",
     "en": "Thanks, Camila. I'll log off at five and rest.",
     "es": "Gracias, Camila. Me desconectaré a las cinco y descansaré."
    }
   ],
   "guided_observation_es": "Observa cómo se combinan en una misma conversación: síntomas ('I have a sore throat', 'my back hurts'), obligación/opción ('Do you have to…?', 'I don't have to…') y consejos ('You should stay hydrated', 'You shouldn't work late')."
  },
  {
   "section_id": "A2-U03-L05-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de la Unidad A2-U03",
   "exercises": [
    {
     "exercise_id": "A2-U03-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración completamente correcta que combina hábito saludable y consejo.",
     "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
     "options": [
      {
       "id": "a",
       "text": "You should to stay hydrated during hot weather."
      },
      {
       "id": "b",
       "text": "You should stay hydrated during hot weather."
      },
      {
       "id": "c",
       "text": "You should staying hydrated during hot weather."
      },
      {
       "id": "d",
       "text": "You shoulds stay hydrated during hot weather."
      }
     ],
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la expresión de bienestar para mantenerse hidratado.",
     "prompt": "Escribe 1 palabra en inglés para completar la colocación:",
     "stimulus": "Carry a reusable bottle at work so you can stay ___ all day.",
     "input_hint_es": "Adjetivo derivado de 'hydrate' (hidratado).",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar un consejo sobre dormir bien.",
     "prompt": "Construye la recomendación correctamente:",
     "tokens": [
      "late.",
      "stay",
      "shouldn't",
      "so",
      "up",
      "You"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-06"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Reescribe la oración corrigiendo el verbo de obligación para tercera persona singular.",
     "prompt": "Corrige la oración completa:",
     "stimulus": "Elena have to take her medicine after lunch.",
     "input_hint_es": "Reescribe la oración completa cambiando solo el verbo que concuerda con 'Elena'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-07"
     ],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada término de salud estadounidense (US) con su equivalente británico (UK).",
     "prompt": "Relaciona la variante US con su equivalente UK:",
     "left_items": [
      {
       "id": "L1",
       "text": "pharmacy"
      },
      {
       "id": "L2",
       "text": "doctor's office"
      },
      {
       "id": "L3",
       "text": "bandage"
      },
      {
       "id": "L4",
       "text": "acetaminophen"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "plaster"
      },
      {
       "id": "R2",
       "text": "paracetamol"
      },
      {
       "id": "R3",
       "text": "chemist"
      },
      {
       "id": "R4",
       "text": "surgery"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U03-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe la expresión de cortesía de 5 palabras para desearle a alguien que se recupere pronto.",
     "prompt": "Completa el deseo habitual ('Espero que te sientas mejor pronto'):",
     "stimulus": "I hope you ___ ___ soon.",
     "input_hint_es": "Escribe solo las 2 palabras faltantes (verbo + comparativo).",
     "skill_tags": [
      "vocabulary",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U03-L05-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: mensaje de consejos de salud y práctica oral",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 70–95 palabras): Responde el mensaje de un amigo adulto que tiene un resfriado leve y mucho estrés laboral. Dale al menos 4 recomendaciones claras usando 'should', 'shouldn't', 'have to' o 'don't have to', y cierra deseándole pronta recuperación.\nParte B (Práctica oral autoguiada): Ensaya en voz alta durante 45 segundos una breve descripción de tus hábitos actuales de descanso y ejercicio y menciona un hábito que deberías mejorar.",
   "required_elements_es": [
    "Al menos dos consejos positivos con 'should + forma base'.",
    "Al menos un consejo negativo con 'shouldn't + forma base'.",
    "Al menos una oración con 'have to' o 'don't have to' explicando una necesidad u opción.",
    "Vocabulario de síntomas y hábitos saludables de la unidad ('stay hydrated', 'sleep well', 'stretch', 'cold').",
    "Cierre empático ('I hope you feel better soon.')."
   ],
   "model_response_en": "Hi Andres,\n\nI'm sorry to hear you caught a cold and feel stressed this week. You should get enough sleep and stay hydrated with water or warm tea. You should also take short breaks to stretch your back while working. You shouldn't stay up late checking emails, and you don't have to go to the doctor's office right away if you don't have a fever. However, you have to see a doctor if your symptoms last more than three days. I hope you feel better soon!\n\nTake care,\nValeria",
   "model_response_es": "Hola Andrés:\n\nLamento saber que te dio un resfriado y te sientes estresado esta semana. Deberías dormir lo suficiente y mantenerte hidratado con agua o té tibio. También deberías tomar descansos breves para estirar la espalda mientras trabajas. No deberías quedarte despierto hasta tarde revisando correos, y no tienes que ir al consultorio médico de inmediato si no tienes fiebre. Sin embargo, tienes que ver a un médico si tus síntomas duran más de tres días. ¡Espero que te sientas mejor pronto!\n\nCuídate,\nValeria",
   "rubric_self_assessment": [
    {
     "criterion_es": "Uso correcto de 'should / shouldn't'",
     "check_es": "Incluí consejos positivos y negativos con verbo en forma base, sin añadir 'to'."
    },
    {
     "criterion_es": "Uso claro de 'have to / don't have to'",
     "check_es": "Diferencié correctamente entre algo necesario ('have to') y algo opcional ('don't have to')."
    },
    {
     "criterion_es": "Vocabulario de salud y bienestar",
     "check_es": "Integré al menos cuatro palabras o colocaciones clave de A2-U03 con ortografía correcta."
    },
    {
     "criterion_es": "Extensión y tono adecuados",
     "check_es": "Mi mensaje tiene entre 70 y 95 palabras y usa un tono cercano y natural entre adultos."
    },
    {
     "criterion_es": "Práctica oral con pronunciación inteligible",
     "check_es": "Leí en voz alta mis hábitos cuidando la 'l' muda en 'should/shouldn't' y la fluidez de 'have to'."
    }
   ]
  },
  {
   "section_id": "A2-U03-L05-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de la Unidad A2-U03 y siguiente paso",
   "summary_points_es": [
    "Ya puedes describir síntomas cotidianos, dar consejos de salud con 'should/shouldn't', expresar necesidades con 'have to/don't have to' y comprender indicaciones básicas de farmacia.",
    "Antes de pasar a la siguiente unidad, realiza la Evaluación de Unidad A2-U03 (10 ítems objetivos + tarea productiva autoevaluada).",
    "Los puntos clave y cualquier ítem fallado pasan automáticamente a tu Centro de Repaso determinista."
   ],
   "reflection_prompt_es": "¿Qué diferencia te resulta ahora más clara: 'have a… vs. hurts', 'should sin to' o 'don't have to vs. shouldn't'?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U03-08",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A2-03-09",
     "linked_exercise_id": "A2-U03-L05-EX05",
     "rationale_es": "Reconocimiento de equivalentes clave entre inglés estadounidense y británico en salud y farmacia."
    },
    {
     "review_item_id": "REV-A2-U03-09",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-07",
     "linked_exercise_id": "A2-U03-L05-EX04",
     "rationale_es": "Concordancia de la estructura de obligación cotidiana con tercera persona singular."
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
  and l.unit_id = 'A2-U03'
  and l.current_published_version_id is null;

-- 3. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('A2-U03-L01-EX01', 'A2-U03-L01', 1),
  ('A2-U03-L01-EX02', 'A2-U03-L01', 2),
  ('A2-U03-L01-EX03', 'A2-U03-L01', 3),
  ('A2-U03-L01-EX04', 'A2-U03-L01', 4),
  ('A2-U03-L01-EX05', 'A2-U03-L01', 5),
  ('A2-U03-L01-EX06', 'A2-U03-L01', 6),
  ('A2-U03-L02-EX01', 'A2-U03-L02', 1),
  ('A2-U03-L02-EX02', 'A2-U03-L02', 2),
  ('A2-U03-L02-EX03', 'A2-U03-L02', 3),
  ('A2-U03-L02-EX04', 'A2-U03-L02', 4),
  ('A2-U03-L02-EX05', 'A2-U03-L02', 5),
  ('A2-U03-L02-EX06', 'A2-U03-L02', 6),
  ('A2-U03-L03-EX01', 'A2-U03-L03', 1),
  ('A2-U03-L03-EX02', 'A2-U03-L03', 2),
  ('A2-U03-L03-EX03', 'A2-U03-L03', 3),
  ('A2-U03-L03-EX04', 'A2-U03-L03', 4),
  ('A2-U03-L03-EX05', 'A2-U03-L03', 5),
  ('A2-U03-L03-EX06', 'A2-U03-L03', 6),
  ('A2-U03-L04-EX01', 'A2-U03-L04', 1),
  ('A2-U03-L04-EX02', 'A2-U03-L04', 2),
  ('A2-U03-L04-EX03', 'A2-U03-L04', 3),
  ('A2-U03-L04-EX04', 'A2-U03-L04', 4),
  ('A2-U03-L04-EX05', 'A2-U03-L04', 5),
  ('A2-U03-L04-EX06', 'A2-U03-L04', 6),
  ('A2-U03-L05-EX01', 'A2-U03-L05', 1),
  ('A2-U03-L05-EX02', 'A2-U03-L05', 2),
  ('A2-U03-L05-EX03', 'A2-U03-L05', 3),
  ('A2-U03-L05-EX04', 'A2-U03-L05', 4),
  ('A2-U03-L05-EX05', 'A2-U03-L05', 5),
  ('A2-U03-L05-EX06', 'A2-U03-L05', 6)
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
    '20000000-0000-4000-8000-000000230101'::uuid,
    'A2-U03-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U03-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración correcta en inglés para decir que tienes dolor de garganta.",
 "prompt": "¿Cómo expresas correctamente este síntoma?",
 "options": [
  {
   "id": "a",
   "text": "I have sore throat."
  },
  {
   "id": "b",
   "text": "I have a sore throat."
  },
  {
   "id": "c",
   "text": "I am a sore throat."
  },
  {
   "id": "d",
   "text": "I feel a sore throat."
  }
 ],
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230102'::uuid,
    'A2-U03-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U03-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Selecciona la forma correcta del verbo 'hurt' para una parte del cuerpo en singular.",
 "prompt": "After standing on the bus for forty minutes, my right knee ___.",
 "options": [
  {
   "id": "a",
   "text": "hurt"
  },
  {
   "id": "b",
   "text": "hurting"
  },
  {
   "id": "c",
   "text": "hurts"
  },
  {
   "id": "d",
   "text": "is hurts"
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230103'::uuid,
    'A2-U03-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la oración con el sustantivo para 'dolor de cabeza'.",
 "prompt": "Escribe 1 palabra en inglés para completar el síntoma:",
 "stimulus": "I looked at screens all afternoon, and now I have a bad ___.",
 "input_hint_es": "Escribe 1 sustantivo compuesto en inglés.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230104'::uuid,
    'A2-U03-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la frase con el verbo adecuado para expresar sensaciones físicas generales.",
 "prompt": "Completa con 1 verbo en forma base:",
 "stimulus": "I didn't sleep well last night, so I don't ___ well today.",
 "input_hint_es": "Escribe 1 verbo en inglés (sentirse).",
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230105'::uuid,
    'A2-U03-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U03-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar qué le ocurre a alguien.",
 "prompt": "Construye la pregunta de cortesía:",
 "tokens": [
  "the",
  "What's",
  "matter?"
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230106'::uuid,
    'A2-U03-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U03-L01-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada síntoma en inglés con su descripción natural.",
 "prompt": "Relaciona cada palabra con la pista correspondiente:",
 "left_items": [
  {
   "id": "L1",
   "text": "fever"
  },
  {
   "id": "L2",
   "text": "cough"
  },
  {
   "id": "L3",
   "text": "sore throat"
  },
  {
   "id": "L4",
   "text": "headache"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "pain when you swallow or talk"
  },
  {
   "id": "R2",
   "text": "a high body temperature"
  },
  {
   "id": "R3",
   "text": "pain in your head"
  },
  {
   "id": "R4",
   "text": "a repeated sound from your chest or throat"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "reading"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000230201'::uuid,
    'A2-U03-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U03-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración gramaticalmente correcta para dar un consejo de descanso.",
 "prompt": "Paula looks exhausted after two long shifts. ¿Qué consejo es correcto?",
 "options": [
  {
   "id": "a",
   "text": "She should to sleep eight hours tonight."
  },
  {
   "id": "b",
   "text": "She shoulds sleep eight hours tonight."
  },
  {
   "id": "c",
   "text": "She should sleep eight hours tonight."
  },
  {
   "id": "d",
   "text": "She should sleeping eight hours tonight."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230202'::uuid,
    'A2-U03-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma negativa contraída de 'should' para desaconsejar un hábito.",
 "prompt": "Escribe 1 palabra (forma negativa contraída de 'should'):",
 "stimulus": "You have a stomachache, so you ___ eat spicy food tonight.",
 "input_hint_es": "Contracción negativa de 'should not'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230203'::uuid,
    'A2-U03-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el verbo adecuado en forma base para aconsejar consultar al médico.",
 "prompt": "Escribe 1 palabra en inglés para completar la colocación ('consultar a un médico'):",
 "stimulus": "If your fever continues for three days, you should ___ a doctor.",
 "input_hint_es": "Verbo en forma base usado en la expresión '... a doctor'.",
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230204'::uuid,
    'A2-U03-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U03-L02-EX04",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para pedir consejo sobre descansar en casa.",
 "prompt": "Construye la pregunta con 'Should':",
 "tokens": [
  "home",
  "today?",
  "I",
  "stay",
  "Should"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230205'::uuid,
    'A2-U03-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U03-L02-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Reescribe este consejo eliminando el error típico de 'to' después de 'should'.",
 "prompt": "Corrige la oración completa:",
 "stimulus": "You should to stretch your back every hour.",
 "input_hint_es": "Reescribe la oración completa sin la palabra sobrante.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230206'::uuid,
    'A2-U03-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U03-L02-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde en forma corta afirmativa a la pregunta 'Should I get some rest?'.",
 "prompt": "Escribe una respuesta corta afirmativa (3 palabras):",
 "stimulus": "Should I get some rest? — ___",
 "input_hint_es": "Formato: Yes, you ... .",
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230301'::uuid,
    'A2-U03-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U03-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta para tercera persona singular.",
 "prompt": "David has a throat infection, so he ___ take this medicine every eight hours.",
 "options": [
  {
   "id": "a",
   "text": "have to"
  },
  {
   "id": "b",
   "text": "has to"
  },
  {
   "id": "c",
   "text": "having to"
  },
  {
   "id": "d",
   "text": "has"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230302'::uuid,
    'A2-U03-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U03-L03-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Selecciona la opción que expresa ausencia de necesidad (no es obligatorio).",
 "prompt": "These throat lozenges are sold over the counter. You ___ bring a prescription.",
 "options": [
  {
   "id": "a",
   "text": "don't have to"
  },
  {
   "id": "b",
   "text": "haven't to"
  },
  {
   "id": "c",
   "text": "doesn't have to"
  },
  {
   "id": "d",
   "text": "not have to"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230303'::uuid,
    'A2-U03-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el auxiliar correcto para negar obligación en tercera persona singular.",
 "prompt": "Escribe 1 palabra (auxiliar negativo contraído para 'she'):",
 "stimulus": "Sofia feels much better today, so she ___ have to stay in bed.",
 "input_hint_es": "Auxiliar negativo de presente simple para 'she'.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230304'::uuid,
    'A2-U03-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L03-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el sustantivo que significa 'receta médica'.",
 "prompt": "Escribe 1 palabra en inglés:",
 "stimulus": "You need a doctor's ___ to buy antibiotics at the pharmacy.",
 "input_hint_es": "Sustantivo en inglés para receta médica (no de cocina).",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230305'::uuid,
    'A2-U03-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U03-L03-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar si es necesario pedir cita.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "an",
  "appointment?",
  "make",
  "to",
  "have",
  "you",
  "Do"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230306'::uuid,
    'A2-U03-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U03-L03-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada inicio de oración con la continuación que mejor refleja obligación, ausencia de necesidad o consejo.",
 "prompt": "Relaciona cada estructura con su contexto lógico:",
 "left_items": [
  {
   "id": "L1",
   "text": "You have to"
  },
  {
   "id": "L2",
   "text": "You don't have to"
  },
  {
   "id": "L3",
   "text": "You should"
  },
  {
   "id": "L4",
   "text": "You shouldn't"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "drink coffee late at night if you want to sleep well."
  },
  {
   "id": "R2",
   "text": "show a prescription for antibiotics at the pharmacy."
  },
  {
   "id": "R3",
   "text": "book an appointment for a quick blood pressure check; walk-ins are welcome."
  },
  {
   "id": "R4",
   "text": "stretch for five minutes after long meetings."
  }
 ],
 "skill_tags": [
  "grammar",
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-06",
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000230401'::uuid,
    'A2-U03-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A2-U03-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la lectura 'Oakridge Community Clinic — Everyday Health FAQ'.",
 "prompt": "Según la sección 1 de la guía, ¿qué no deberías hacer si tienes problemas para dormir?",
 "options": [
  {
   "id": "a",
   "text": "Stretch for five minutes every hour."
  },
  {
   "id": "b",
   "text": "Drink coffee after 4:00 p.m."
  },
  {
   "id": "c",
   "text": "Drink water during the workday."
  },
  {
   "id": "d",
   "text": "Sleep seven to eight hours each night."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230402'::uuid,
    'A2-U03-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A2-U03-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la sección 2 de la guía de la clínica.",
 "prompt": "¿Cuándo es obligatorio ('have to') consultar a un médico según la guía?",
 "options": [
  {
   "id": "a",
   "text": "Whenever you feel tired after work."
  },
  {
   "id": "b",
   "text": "Right away for every mild cold."
  },
  {
   "id": "c",
   "text": "If your fever lasts more than three days or your cough gets worse."
  },
  {
   "id": "d",
   "text": "Only if you want to buy throat lozenges."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230403'::uuid,
    'A2-U03-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A2-U03-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según la sección 3 de la lectura.",
 "prompt": "According to the tablet label, you should take the medicine on an empty stomach.",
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
  "GRM-A1-18"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230404'::uuid,
    'A2-U03-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A2-U03-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según el guion de la farmacia.",
 "prompt": "In the pharmacy dialogue, the customer needs a prescription for the throat lozenges.",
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
  "reading",
  "listening_script_prepared"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230405'::uuid,
    'A2-U03-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U03-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada recomendación de la lectura con la frecuencia o límite exacto que indica el texto.",
 "prompt": "Relaciona cada indicación con su detalle numérico exacto:",
 "left_items": [
  {
   "id": "L1",
   "text": "Stand up and stretch at a desk"
  },
  {
   "id": "L2",
   "text": "Recommended nightly sleep"
  },
  {
   "id": "L3",
   "text": "Maximum tablets in 24 hours"
  },
  {
   "id": "L4",
   "text": "Fever duration that requires seeing a doctor"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "seven to eight hours"
  },
  {
   "id": "R2",
   "text": "more than three days"
  },
  {
   "id": "R3",
   "text": "five minutes every hour"
  },
  {
   "id": "R4",
   "text": "three tablets"
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-11"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000230406'::uuid,
    'A2-U03-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U03-L04-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde según el guion de la farmacia: ¿cada cuántas horas debe tomar una pastilla para la garganta el cliente?",
 "prompt": "Escribe el número en inglés (en palabra o dígito):",
 "stimulus": "The pharmacist says: Take one lozenge every ___ hours.",
 "input_hint_es": "Escribe 1 número (palabra o dígito).",
 "skill_tags": [
  "reading",
  "listening_script_prepared"
 ],
 "grammar_tags": [
  "GRM-A1-11"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230501'::uuid,
    'A2-U03-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U03-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración completamente correcta que combina hábito saludable y consejo.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "You should to stay hydrated during hot weather."
  },
  {
   "id": "b",
   "text": "You should stay hydrated during hot weather."
  },
  {
   "id": "c",
   "text": "You should staying hydrated during hot weather."
  },
  {
   "id": "d",
   "text": "You shoulds stay hydrated during hot weather."
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230502'::uuid,
    'A2-U03-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U03-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la expresión de bienestar para mantenerse hidratado.",
 "prompt": "Escribe 1 palabra en inglés para completar la colocación:",
 "stimulus": "Carry a reusable bottle at work so you can stay ___ all day.",
 "input_hint_es": "Adjetivo derivado de 'hydrate' (hidratado).",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230503'::uuid,
    'A2-U03-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U03-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar un consejo sobre dormir bien.",
 "prompt": "Construye la recomendación correctamente:",
 "tokens": [
  "late.",
  "stay",
  "shouldn't",
  "so",
  "up",
  "You"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230504'::uuid,
    'A2-U03-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U03-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Reescribe la oración corrigiendo el verbo de obligación para tercera persona singular.",
 "prompt": "Corrige la oración completa:",
 "stimulus": "Elena have to take her medicine after lunch.",
 "input_hint_es": "Reescribe la oración completa cambiando solo el verbo que concuerda con 'Elena'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000230505'::uuid,
    'A2-U03-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U03-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada término de salud estadounidense (US) con su equivalente británico (UK).",
 "prompt": "Relaciona la variante US con su equivalente UK:",
 "left_items": [
  {
   "id": "L1",
   "text": "pharmacy"
  },
  {
   "id": "L2",
   "text": "doctor's office"
  },
  {
   "id": "L3",
   "text": "bandage"
  },
  {
   "id": "L4",
   "text": "acetaminophen"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "plaster"
  },
  {
   "id": "R2",
   "text": "paracetamol"
  },
  {
   "id": "R3",
   "text": "chemist"
  },
  {
   "id": "R4",
   "text": "surgery"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000230506'::uuid,
    'A2-U03-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U03-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe la expresión de cortesía de 5 palabras para desearle a alguien que se recupere pronto.",
 "prompt": "Completa el deseo habitual ('Espero que te sientas mejor pronto'):",
 "stimulus": "I hope you ___ ___ soon.",
 "input_hint_es": "Escribe solo las 2 palabras faltantes (verbo + comparativo).",
 "skill_tags": [
  "vocabulary",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I have a sore throat.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! En inglés los síntomas singulares llevan el artículo indefinido 'a': 'I have a sore throat.'.",
 "feedback_incorrect_es": "Para síntomas singulares como dolor de garganta usamos 'have' + artículo 'a': 'I have a sore throat.'.",
 "feedback_by_distractor": {
  "a": "Falta el artículo indefinido 'a' delante del síntoma singular ('a sore throat').",
  "c": "No usamos 'be' ('I am') para síntomas; el verbo correcto es 'have' ('I have a sore throat.').",
  "d": "'feel' se usa con adjetivos ('I feel sick/tired'), no con sustantivos de síntoma como 'a sore throat'."
 },
 "explanation_es": "Patrón fijo para síntomas singulares: 'I have a headache / a sore throat / a cough / a fever'.",
 "example_en": "I have a sore throat, so I'm drinking warm tea.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "hurts",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! 'My right knee' es tercera persona singular, por lo que 'hurt' lleva '-s': 'hurts'.",
 "feedback_incorrect_es": "Como 'my right knee' es singular (equivale a 'it'), en presente simple debemos añadir '-s': 'hurts'.",
 "feedback_by_distractor": {
  "a": "'hurt' sin '-s' se usa para partes en plural ('My knees hurt'), no para una rodilla singular.",
  "b": "'hurting' sin verbo 'be' está incompleto y en este contexto habitual usamos presente simple ('hurts').",
  "d": "Nunca combinamos 'is' con un verbo en presente con '-s' ('*is hurts')."
 },
 "explanation_es": "Singular: 'My back / knee hurts.' · Plural: 'My shoulders / knees hurt.'",
 "example_en": "My right knee hurts after standing on the bus.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "headache",
 "accepted_answers": [
  "headache"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'headache' es la palabra exacta para dolor de cabeza.",
 "feedback_incorrect_es": "El sustantivo compuesto para dolor de cabeza es 'headache' (escrito en una sola palabra).",
 "common_error_feedback": {
  "head ache": "En inglés estándar 'headache' se escribe en una sola palabra.",
  "headpain": "La forma natural en inglés es 'headache', no '*headpain'."
 },
 "explanation_es": "Sufijo '-ache' para dolores comunes: headache, stomachache, backache.",
 "example_en": "I have a bad headache after looking at screens all afternoon.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L01-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "feel",
 "accepted_answers": [
  "feel"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! 'I don't feel well' es la expresión natural para decir 'no me siento bien'.",
 "feedback_incorrect_es": "Usamos el verbo 'feel' para sensaciones físicas generales: 'I don't feel well'.",
 "common_error_feedback": {
  "am": "Con el auxiliar 'don't' no usamos 'am'; la estructura fija es 'I don't feel well'.",
  "feels": "Después de 'don't' el verbo va en forma base: 'feel'."
 },
 "explanation_es": "Expresión clave: 'I don't feel well' / 'I feel tired / dizzy'.",
 "example_en": "I don't feel well today, so I'm going to rest.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "What's the matter?",
 "expected_token_order": [
  "What's",
  "the",
  "matter?"
 ],
 "accepted_answers": [
  "What's the matter?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'What's the matter?' es una pregunta estándar y amable cuando alguien no se siente bien.",
 "feedback_incorrect_es": "Orden exacto: 'What's' + 'the' + 'matter?'.",
 "explanation_es": "Preguntas equivalentes ante un malestar: 'What's the matter?' y 'What's wrong?'.",
 "example_en": "What's the matter? You look pale.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R2",
  "L2": "R4",
  "L3": "R1",
  "L4": "R3"
 },
 "feedback_correct_es": "¡Excelente! Relacionaste los cuatro síntomas básicos con sus definiciones exactas.",
 "feedback_incorrect_es": "Revisa cada pareja: fever → high body temperature; cough → repeated sound from chest/throat; sore throat → pain when you swallow; headache → pain in your head.",
 "explanation_es": "Reconocer síntomas por su descripción te ayuda en farmacias y consultas médicas.",
 "example_en": "She has a fever, a dry cough, and a sore throat.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "She should sleep eight hours tonight.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! 'should' es invariable y va seguido directamente del verbo en forma base 'sleep' sin 'to'.",
 "feedback_incorrect_es": "Con 'should' nunca añadimos 'to', '-s' ni '-ing': 'She should sleep eight hours tonight.'.",
 "feedback_by_distractor": {
  "a": "Nunca colocamos 'to' después de 'should' ('*should to sleep' es incorrecto).",
  "b": "Los verbos modales no llevan '-s' en tercera persona singular ('*shoulds' no existe).",
  "d": "Después de 'should' va la forma base ('sleep'), no el gerundio ('*sleeping')."
 },
 "explanation_es": "Estructura invariable: Sujeto + should + forma base (sin 'to').",
 "example_en": "She should sleep eight hours tonight.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "shouldn't",
 "accepted_answers": [
  "shouldn't",
  "should not"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'shouldn't' expresa un consejo negativo con claridad.",
 "feedback_incorrect_es": "Para desaconsejar algo usamos 'shouldn't' (o 'should not') antes del verbo base.",
 "common_error_feedback": {
  "don't should": "Nunca usamos 'don't' con 'should'; el negativo es directamente 'shouldn't'.",
  "shouldn't to": "No añadas 'to' después de 'shouldn't'."
 },
 "explanation_es": "Consejo negativo: Sujeto + shouldn't + verbo base.",
 "example_en": "You shouldn't eat spicy food when you have a stomachache.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "see",
 "accepted_answers": [
  "see"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! La colocación natural en inglés es 'see a doctor'.",
 "feedback_incorrect_es": "La colocación estándar para consultar a un médico en inglés es 'see a doctor'.",
 "common_error_feedback": {
  "look": "'look' no se combina con 'a doctor'; usa 'see a doctor'.",
  "to see": "Después de 'should' no va 'to': escribe solo 'see'."
 },
 "explanation_es": "Colocaciones clave de salud: see a doctor, take medicine, catch a cold, get some rest.",
 "example_en": "You should see a doctor if your fever lasts three days.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Should I stay home today?",
 "expected_token_order": [
  "Should",
  "I",
  "stay",
  "home",
  "today?"
 ],
 "accepted_answers": [
  "Should I stay home today?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Inversión directa: 'Should + I + stay + home + today?'.",
 "feedback_incorrect_es": "En preguntas con 'should' coloca primero 'Should', luego el sujeto 'I' y después el verbo base 'stay'.",
 "explanation_es": "Pregunta cerrada con modal: Should + sujeto + forma base + complemento?",
 "example_en": "Should I stay home today? — Yes, you should.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "You should stretch your back every hour.",
 "accepted_answers": [
  "You should stretch your back every hour."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Eliminaste el 'to' sobrante: 'You should stretch your back every hour.'.",
 "feedback_incorrect_es": "Solo debes quitar 'to' después de 'should': 'You should stretch your back every hour.'.",
 "common_error_feedback": {
  "you should to stretch your back every hour": "El error está en 'to': después de 'should' va directamente 'stretch'."
 },
 "explanation_es": "Regla de oro de los modales: should + verbo base (jamás 'should to').",
 "example_en": "You should stretch your back every hour.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "Yes, you should.",
 "accepted_answers": [
  "Yes, you should."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! Las respuestas cortas repiten el modal 'should': 'Yes, you should.'.",
 "feedback_incorrect_es": "A una pregunta con 'Should I…?' respondemos en forma corta con 'Yes, you should.'.",
 "common_error_feedback": {
  "yes, you do": "La pregunta usa 'Should', no 'Do': responde 'Yes, you should.'.",
  "yes, i should": "Como alguien pregunta 'Should I…?', el interlocutor responde 'Yes, you should.'."
 },
 "explanation_es": "Respuestas cortas con 'should': 'Yes, you should.' / 'No, you shouldn't.'.",
 "example_en": "Should I get some rest? — Yes, you should.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "has to",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Para 'he' usamos 'has to' + verbo base ('he has to take').",
 "feedback_incorrect_es": "Con tercera persona singular ('he') debemos conjugar 'have to' como 'has to'.",
 "feedback_by_distractor": {
  "a": "'have to' se usa con I/you/we/they; para 'he' corresponde 'has to'.",
  "c": "No usamos 'having to' sin auxiliar 'be' para una pauta habitual de medicamento.",
  "d": "Falta 'to' antes del verbo 'take': la expresión de obligación es 'has to'."
 },
 "explanation_es": "Obligación en presente simple: I/you/we/they have to · he/she/it has to.",
 "example_en": "He has to take this medicine every eight hours.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "a",
 "expected_answer": "don't have to",
 "accepted_answers": [
  "a"
 ],
 "feedback_correct_es": "¡Muy bien! 'don't have to' indica que traer receta no es necesario.",
 "feedback_incorrect_es": "Para 'you', el negativo de 'have to' usa el auxiliar 'don't': 'You don't have to bring a prescription.'.",
 "feedback_by_distractor": {
  "b": "'have to' se niega con 'don't / doesn't', no con '*haven't to'.",
  "c": "'doesn't have to' es para he/she/it; con 'you' usamos 'don't have to'.",
  "d": "Falta el auxiliar 'do' antes de 'not': di siempre 'don't have to'."
 },
 "explanation_es": "'don't have to' expresa que algo es opcional o innecesario.",
 "example_en": "You don't have to bring a prescription for throat lozenges.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "doesn't",
 "accepted_answers": [
  "doesn't",
  "does not"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Para 'she' negamos 'have to' con 'doesn't' ('she doesn't have to').",
 "feedback_incorrect_es": "Con tercera persona singular ('she') el auxiliar negativo es 'doesn't' (seguido de 'have to').",
 "common_error_feedback": {
  "don't": "'don't' se usa con I/you/we/they; para 'she' usa 'doesn't'.",
  "hasn't": "No usamos 'hasn't' para negar 'have to'; usa 'doesn't'."
 },
 "explanation_es": "Tercera persona singular negativa: 'she doesn't have to + forma base'.",
 "example_en": "Sofia feels better, so she doesn't have to stay in bed.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "prescription",
 "accepted_answers": [
  "prescription"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! 'prescription' es el término correcto para receta médica.",
 "feedback_incorrect_es": "La receta que emite un médico se llama 'prescription' (no 'recipe', que es de cocina).",
 "common_error_feedback": {
  "recipe": "'recipe' es una receta de cocina; una receta médica es 'prescription'.",
  "receipt": "'receipt' es un recibo de compra; una receta médica es 'prescription'."
 },
 "explanation_es": "Falso amigo frecuente: prescription (receta médica) vs. recipe (receta de cocina).",
 "example_en": "You need a doctor's prescription to buy antibiotics.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Do you have to make an appointment?",
 "expected_token_order": [
  "Do",
  "you",
  "have",
  "to",
  "make",
  "an",
  "appointment?"
 ],
 "accepted_answers": [
  "Do you have to make an appointment?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Pregunta natural: 'Do + you + have to + make an appointment?'.",
 "feedback_incorrect_es": "Orden correcto: auxiliar 'Do' + sujeto 'you' + 'have to' + verbo 'make' + 'an appointment?'.",
 "explanation_es": "Preguntas con 'have to': Do/Does + sujeto + have to + verbo base?",
 "example_en": "Do you have to make an appointment? — No, walk-ins are welcome.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R2",
  "L2": "R3",
  "L3": "R4",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Excelente! Distingues con precisión obligación, opción, consejo positivo y consejo negativo.",
 "feedback_incorrect_es": "Revisa cada matiz: have to → requisito legal/médico (R2); don't have to → no es necesario (R3); should → buen hábito (R4); shouldn't → mal hábito (R1).",
 "explanation_es": "Elegir el modal o semimodal exacto evita confusiones entre una regla y una sugerencia.",
 "example_en": "You have to show a prescription; you don't have to book an appointment.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Drink coffee after 4:00 p.m.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Section 1: \"You shouldn't drink coffee after 4:00 p.m. if you have trouble sleeping.\"",
 "feedback_correct_es": "¡Exacto! La guía indica claramente que no deberías tomar café después de las 4:00 p. m.",
 "feedback_incorrect_es": "Revisa la última oración de la sección 1: allí se menciona qué evitar si cuesta dormir.",
 "feedback_by_distractor": {
  "a": "Estirarse cinco minutos cada hora es una recomendación positiva ('should'), no algo que debas evitar.",
  "c": "Beber agua regularmente se recomienda para mantenerse hidratado.",
  "d": "Dormir de siete a ocho horas es el objetivo recomendado, no algo desaconsejado."
 },
 "explanation_es": "La señal 'shouldn't' indica directamente la acción que conviene evitar.",
 "example_en": "You shouldn't drink coffee after 4:00 p.m. if you have trouble sleeping.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "If your fever lasts more than three days or your cough gets worse.",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Section 2: \"However, you have to see a doctor if your fever lasts more than three days or if your cough gets worse.\"",
 "feedback_correct_es": "¡Muy bien! Localizaste la condición obligatoria introducida por 'However, you have to see a doctor if…'.",
 "feedback_incorrect_es": "Lee la última frase de la sección 2: 'However, you have to see a doctor if…'.",
 "feedback_by_distractor": {
  "a": "La guía no indica que debas ver a un médico por cansancio después del trabajo.",
  "b": "Para un resfriado leve el texto dice expresamente 'you don't have to book a doctor's appointment right away'.",
  "d": "Las pastillas para la garganta no requieren cita médica obligatoria."
 },
 "explanation_es": "En guías de salud, 'However' + 'have to' señala el límite a partir del cual sí es necesaria atención médica.",
 "example_en": "You have to see a doctor if your fever lasts more than three days.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Section 3: \"Do not take this medicine on an empty stomach\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: la etiqueta advierte expresamente NO tomar el medicamento con el estómago vacío.",
 "feedback_incorrect_es": "Revisa la sección 3: dice 'Take one tablet with water after meals' y 'Do not take this medicine on an empty stomach'.",
 "feedback_by_distractor": {
  "true": "Es falso: la etiqueta indica tomarlo después de las comidas y prohíbe tomarlo con el estómago vacío."
 },
 "explanation_es": "En etiquetas médicas, el imperativo negativo 'Do not…' marca una advertencia de seguridad.",
 "example_en": "Do not take this medicine on an empty stomach.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Pharmacist: \"No, you don't have to bring a prescription for these throat lozenges\"",
 "feedback_correct_es": "¡Correcto! Es Falso: la farmacéutica confirma que no necesita receta para esas pastillas para la garganta.",
 "feedback_incorrect_es": "Vuelve a leer la respuesta de la farmacéutica: 'No, you don't have to bring a prescription for these throat lozenges'.",
 "feedback_by_distractor": {
  "true": "Es falso: la farmacéutica responde explícitamente que no es necesario traer receta médica."
 },
 "explanation_es": "'don't have to bring a prescription' significa que el producto se adquiere sin receta.",
 "example_en": "You don't have to bring a prescription for throat lozenges.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "evidence_span": "Section 1: \"stretch for five minutes every hour... sleep seven to eight hours\" | Section 2: \"fever lasts more than three days\" | Section 3: \"do not exceed three tablets in twenty-four hours\"",
 "feedback_correct_es": "¡Excelente! Extrajiste con exactitud todos los datos numéricos y frecuencias de la guía.",
 "feedback_incorrect_es": "Verifica cada cifra en el texto: stretch → 5 minutes every hour; sleep → 7 to 8 hours; maximum tablets → 3 tablets; fever → more than 3 days.",
 "explanation_es": "Escanear números y unidades de tiempo agiliza la lectura de indicaciones de salud.",
 "example_en": "Stretch for five minutes every hour and do not exceed three tablets.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "four",
 "accepted_answers": [
  "four",
  "4"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "evidence_span": "Pharmacist: \"Take one lozenge every four hours, and you should drink warm tea and stay hydrated.\"",
 "feedback_correct_es": "¡Correcto! La farmacéutica indica tomar una pastilla cada cuatro horas ('every four hours').",
 "feedback_incorrect_es": "Revisa la indicación exacta de la farmacéutica en el diálogo: 'Take one lozenge every four hours'.",
 "common_error_feedback": {
  "three": "'three' corresponde a los días límite si no mejora; la frecuencia de la pastilla es cada 'four' horas.",
  "six": "El diálogo indica 'every four hours', no seis."
 },
 "explanation_es": "Prestar atención a 'every [number] hours' es esencial al seguir instrucciones de farmacia.",
 "example_en": "Take one lozenge every four hours.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "You should stay hydrated during hot weather.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! 'should' + forma base 'stay' sin 'to' ni terminaciones adicionales.",
 "feedback_incorrect_es": "Recuerda la regla invariable de los modales: 'should + forma base' ('You should stay hydrated…').",
 "feedback_by_distractor": {
  "a": "Nunca añadimos 'to' después de 'should'.",
  "c": "Después de 'should' va el verbo base ('stay'), no '-ing'.",
  "d": "'should' es invariable y jamás lleva '-s'."
 },
 "explanation_es": "Combinación natural: 'You should stay hydrated during hot weather.'.",
 "example_en": "You should stay hydrated during hot weather.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "hydrated",
 "accepted_answers": [
  "hydrated"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'stay hydrated' es la colocación clave para mantenerse hidratado.",
 "feedback_incorrect_es": "La colocación completa es 'stay hydrated' (con '-d' final).",
 "common_error_feedback": {
  "hydrate": "'hydrate' es el verbo; después de 'stay' necesitamos el adjetivo 'hydrated'.",
  "hidrated": "En inglés se escribe con 'y': 'hydrated'."
 },
 "explanation_es": "Colocación de bienestar muy frecuente: 'stay hydrated'.",
 "example_en": "Carry a water bottle so you can stay hydrated all day.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "You shouldn't stay up so late.",
 "expected_token_order": [
  "You",
  "shouldn't",
  "stay",
  "up",
  "so",
  "late."
 ],
 "accepted_answers": [
  "You shouldn't stay up so late."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'You shouldn't stay up so late.' es un consejo muy natural sobre el descanso.",
 "feedback_incorrect_es": "Orden correcto: 'You' + 'shouldn't' + verbo frasal 'stay up' + 'so late.'.",
 "explanation_es": "'stay up late' significa quedarse despierto hasta tarde.",
 "example_en": "You shouldn't stay up so late before an early meeting.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "Elena has to take her medicine after lunch.",
 "accepted_answers": [
  "Elena has to take her medicine after lunch."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Con 'Elena' (she) debemos usar 'has to': 'Elena has to take her medicine after lunch.'.",
 "feedback_incorrect_es": "Cambia 'have to' por 'has to' para concordar con 'Elena': 'Elena has to take her medicine after lunch.'.",
 "common_error_feedback": {
  "elena have to take her medicine after lunch": "Falta conjugar 'have' en tercera persona singular: cambia 'have to' por 'has to'."
 },
 "explanation_es": "Concordancia obligatoria: he/she/it + has to + forma base.",
 "example_en": "Elena has to take her medicine after lunch.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Dominas las cuatro equivalencias clave de salud entre inglés US y UK.",
 "feedback_incorrect_es": "Revisa cada par US → UK: pharmacy → chemist; doctor's office → surgery; bandage → plaster; acetaminophen → paracetamol.",
 "explanation_es": "Conocer equivalentes US/UK evita malentendidos al comprar medicamentos en distintos países.",
 "example_en": "In the US you visit a pharmacy for acetaminophen; in the UK you visit a chemist for paracetamol.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U03-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "feel better",
 "accepted_answers": [
  "feel better"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! 'I hope you feel better soon.' es la expresión cordial más usada en inglés.",
 "feedback_incorrect_es": "La expresión completa es 'I hope you feel better soon.' — escribe 'feel better'.",
 "common_error_feedback": {
  "get better": "'get better' también existe, pero aquí el prompt pide el verbo de sensación + comparativo: 'feel better'.",
  "feel good": "Para recuperación de salud usamos el comparativo 'better': 'feel better'."
 },
 "explanation_es": "Fórmula empática imprescindible: 'I hope you feel better soon.'.",
 "example_en": "I hope you feel better soon!",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 4. Prerrequisitos intra-unidad (4 enlaces; A2-U03-L01 se desbloquea al aprobar la evaluación de la unidad anterior)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('A2-U03-L02', 'A2-U03-L01'),
  ('A2-U03-L03', 'A2-U03-L02'),
  ('A2-U03-L04', 'A2-U03-L03'),
  ('A2-U03-L05', 'A2-U03-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 5. Banco de Smart Review de A2-U03 (9 ítems publicados)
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
    'REV-A2-U03-01',
    'A2-U03',
    'A2-U03-L01',
    'vocabulary_item',
    'VOC-A2-03-02',
    'A2-U03-L01-EX01',
    'Artículo indefinido en malestares comunes',
    'Uso correcto del artículo indefinido al expresar un malestar común de garganta.',
    'published'
  ),
  (
    'REV-A2-U03-02',
    'A2-U03',
    'A2-U03-L01',
    'grammar_concept',
    'GRM-A2-06',
    'A2-U03-L01-EX02',
    'Concordancia verbal al describir dolor',
    'Concordancia verbal en tercera persona singular al señalar una parte del cuerpo adolorida.',
    'published'
  ),
  (
    'REV-A2-U03-03',
    'A2-U03',
    'A2-U03-L02',
    'grammar_concept',
    'GRM-A2-06',
    'A2-U03-L02-EX01',
    'Recomendaciones afirmativas con modal',
    'Estructura afirmativa de recomendación con modal invariable y verbo en forma base.',
    'published'
  ),
  (
    'REV-A2-U03-04',
    'A2-U03',
    'A2-U03-L02',
    'grammar_concept',
    'GRM-A2-06',
    'A2-U03-L02-EX02',
    'Desaconsejar hábitos con modal negativo',
    'Forma negativa contraída del modal para desaconsejar un mal hábito.',
    'published'
  ),
  (
    'REV-A2-U03-05',
    'A2-U03',
    'A2-U03-L03',
    'grammar_concept',
    'GRM-A2-07',
    'A2-U03-L03-EX01',
    'Expresar necesidad en tercera persona',
    'Conjugación correcta de la expresión de necesidad en tercera persona singular.',
    'published'
  ),
  (
    'REV-A2-U03-06',
    'A2-U03',
    'A2-U03-L03',
    'grammar_concept',
    'GRM-A2-07',
    'A2-U03-L03-EX02',
    'Ausencia de obligación en farmacia',
    'Expresión de ausencia de obligación cuando un producto se vende sin receta.',
    'published'
  ),
  (
    'REV-A2-U03-07',
    'A2-U03',
    'A2-U03-L04',
    'lesson_objective',
    'GRM-A2-07',
    'A2-U03-L04-EX02',
    'Requisitos obligatorios y opcionales en clínica',
    'Identificar condiciones obligatorias frente a pasos opcionales en una guía de clínica.',
    'published'
  ),
  (
    'REV-A2-U03-08',
    'A2-U03',
    'A2-U03-L05',
    'vocabulary_item',
    'VOC-A2-03-09',
    'A2-U03-L05-EX05',
    'Variantes US y UK en salud y farmacia',
    'Reconocimiento de equivalentes clave entre inglés estadounidense y británico en salud y farmacia.',
    'published'
  ),
  (
    'REV-A2-U03-09',
    'A2-U03',
    'A2-U03-L05',
    'grammar_concept',
    'GRM-A2-07',
    'A2-U03-L05-EX04',
    'Obligación cotidiana en tercera persona',
    'Concordancia de la estructura de obligación cotidiana con tercera persona singular.',
    'published'
  )
on conflict (id) do nothing;

-- 6. Evaluación de unidad A2-U03-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'A2-U03-ASSESS',
  'A2-U03',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000230101'::uuid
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
      '30000000-0000-4000-8000-000000230101'::uuid,
      'A2-U03-ASSESS',
      1,
      'draft',
      'Unit Assessment A2-U03 — Health & Lifestyle',
      'Evaluación de Unidad A2-U03 — Salud y estilo de vida',
      80,
      12,
      $json${
 "outcomes_assessed": [
  "A2-U03-OUT-01",
  "A2-U03-OUT-02",
  "A2-U03-OUT-03",
  "A2-U03-OUT-04"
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
 "estimated_minutes": 12,
 "time_limit_enforced": false,
 "retry_policy": "Ilimitado; se conserva el historial completo de intentos con marca temporal y versión de contenido.",
 "security_policy": "Claves aisladas exclusivamente en 'server_only_answer_keys'; validación y puntaje calculados únicamente en servidor/RPC.",
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora de indicaciones de salud y precisión gramatical/léxica de A2-U03 mediante ítems objetivos. La tarea de escritura incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "Greenfield Pharmacy — Cold & Flu Care Card",
 "passage_en": "Feeling under the weather? Here is a quick guide from Greenfield Pharmacy.\n\nFor a mild cold or sore throat, you don't have to book an appointment at the doctor's office right away. You should rest at home, stay hydrated with water or warm tea, and avoid cold drinks. If you take our gentle fever tablets, take one tablet twice a day after meals. You shouldn't take them on an empty stomach. However, you have to see a doctor if you have a high fever for more than forty-eight hours or if breathing feels difficult.",
 "word_count": 96
}$json$::jsonb,
      $json${
 "task_id": "A2-U03-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "A2-U03-OUT-01",
  "A2-U03-OUT-02",
  "A2-U03-OUT-03",
  "A2-U03-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Escribe un mensaje breve de 70–95 palabras respondiendo a un amigo que tiene dolor de garganta y cansancio. Menciona los síntomas, dale al menos 2 consejos con 'should', 1 con 'shouldn't' y 1 indicación con 'have to' o 'don't have to'.",
 "model_answer_en": "Hi Sofia,\n\nI'm sorry to hear you have a sore throat and feel tired today. You should rest at home and stay hydrated with warm tea. You should also sleep early tonight so your body can recover. You shouldn't drink cold beverages or work late. You don't have to go to the doctor's office right away if you don't have a fever, but you have to make an appointment if your symptoms last more than three days. I hope you feel better soon!\n\nBest,\nMateo",
 "self_assessment_rubric_es": [
  "Mención correcta de síntomas con 'have a…' o 'feel + adjetivo'.",
  "Uso correcto de 'should' y 'shouldn't' sin añadir 'to'.",
  "Uso preciso de 'have to' o 'don't have to' distinguiendo necesidad de opción.",
  "Extensión adecuada (70–95 palabras) con vocabulario de salud de A2-U03."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems públicos de A2-U03-ASSESS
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
        '40000000-0000-4000-8000-000000230101'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q01',
        1,
        'multiple_choice',
        'A2-U03-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "A2-U03-OUT-01",
 "instruction_es": "Elige la oración completamente correcta sobre síntomas.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "I have headache and my back hurt."
  },
  {
   "id": "b",
   "text": "I have a headache and my back hurts."
  },
  {
   "id": "c",
   "text": "I am a headache and my back hurts."
  },
  {
   "id": "d",
   "text": "I have a headache and my back hurting."
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230102'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q02',
        2,
        'multiple_choice',
        'A2-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "A2-U03-OUT-02",
 "instruction_es": "Selecciona la opción correcta para dar un consejo de salud.",
 "prompt": "You have a high fever, so you ___ go to the gym today.",
 "options": [
  {
   "id": "a",
   "text": "shouldn't to"
  },
  {
   "id": "b",
   "text": "shouldn't"
  },
  {
   "id": "c",
   "text": "don't should"
  },
  {
   "id": "d",
   "text": "not should"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230103'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q03',
        3,
        'multiple_choice',
        'A2-U03-OUT-03',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "A2-U03-OUT-03",
 "instruction_es": "Elige la opción correcta para expresar una obligación cotidiana en tercera persona singular.",
 "prompt": "Lucia ___ take her allergy medicine every morning before work.",
 "options": [
  {
   "id": "a",
   "text": "have to"
  },
  {
   "id": "b",
   "text": "has to"
  },
  {
   "id": "c",
   "text": "has"
  },
  {
   "id": "d",
   "text": "shoulds to"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230104'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'A2-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U03-OUT-02",
 "instruction_es": "Completa con el verbo modal adecuado para dar un consejo positivo.",
 "prompt": "Escribe 1 palabra (verbo modal de consejo):",
 "stimulus": "You look exhausted. You ___ get at least eight hours of sleep tonight.",
 "input_hint_es": "Escribe 1 verbo modal en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230105'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'A2-U03-OUT-03',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U03-OUT-03",
 "instruction_es": "Completa para indicar que algo NO es necesario (sin obligación).",
 "prompt": "Escribe 3 palabras para completar la idea de ausencia de obligación:",
 "stimulus": "You ___ ___ ___ bring a prescription for basic bandages.",
 "input_hint_es": "Escribe 3 palabras (negativo de 'have to' para 'you').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230106'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'A2-U03-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U03-OUT-01",
 "instruction_es": "Completa con el sustantivo para el lugar donde compras medicamentos (inglés US).",
 "prompt": "Escribe 1 palabra en inglés (base US):",
 "stimulus": "I have to pick up my medicine at the ___ before seven o'clock.",
 "input_hint_es": "Sustantivo en inglés US para farmacia.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230107'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q07',
        7,
        'word_ordering',
        'A2-U03-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "A2-U03-OUT-02",
 "instruction_es": "Ordena las palabras para preguntar si deberías consultar a un médico.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "a",
  "doctor?",
  "see",
  "I",
  "Should"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-06"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230108'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q08',
        8,
        'word_ordering',
        'A2-U03-OUT-03',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "A2-U03-OUT-03",
 "instruction_es": "Ordena las palabras para indicar con qué frecuencia debes tomar un medicamento.",
 "prompt": "Construye la oración sobre obligación y frecuencia:",
 "tokens": [
  "day.",
  "a",
  "twice",
  "medicine",
  "this",
  "take",
  "to",
  "have",
  "I"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-07",
  "GRM-A1-11"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230109'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q09',
        9,
        'reading_comprehension',
        'A2-U03-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "A2-U03-OUT-04",
 "instruction_es": "Responde según el texto 'Greenfield Pharmacy — Cold & Flu Care Card'.",
 "prompt": "¿Con qué frecuencia y en qué momento se deben tomar las tabletas para la fiebre según la tarjeta?",
 "options": [
  {
   "id": "a",
   "text": "One tablet once a day before breakfast."
  },
  {
   "id": "b",
   "text": "One tablet twice a day after meals."
  },
  {
   "id": "c",
   "text": "Two tablets every four hours on an empty stomach."
  },
  {
   "id": "d",
   "text": "Three tablets at night with cold water."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A1-11",
  "GRM-A1-18"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230110'::uuid,
        '30000000-0000-4000-8000-000000230101'::uuid,
        'A2-U03-ASSESS-Q10',
        10,
        'true_false',
        'A2-U03-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U03-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "A2-U03-OUT-04",
 "instruction_es": "Responde Verdadero o Falso según el texto 'Greenfield Pharmacy — Cold & Flu Care Card'.",
 "prompt": "According to the card, you have to book a doctor's appointment immediately for a mild cold.",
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
  "GRM-A2-07"
 ],
 "vocabulary_tags": [
  "VOC-A2-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      )
    ;

    -- Insertar las 10 claves aisladas de A2-U03-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000230101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I have a headache and my back hurts.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Incluye el artículo 'a' en 'a headache' y la '-s' de tercera persona singular en 'hurts'.",
 "feedback_incorrect_es": "Revisa ambas partes: 'I have a headache' (con 'a') y 'my back hurts' (singular con '-s').",
 "feedback_by_distractor": {
  "a": "Falta el artículo 'a' en 'headache' y la '-s' en 'hurts'.",
  "c": "No usamos 'I am' para tener un síntoma; se dice 'I have a headache'.",
  "d": "'my back hurting' carece del verbo auxiliar y no corresponde a esta estructura simple."
 },
 "explanation_es": "Síntoma con 'have a…' + parte del cuerpo singular con 'hurts'.",
 "example_en": "I have a headache and my back hurts.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "shouldn't",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! 'shouldn't' va seguido directamente del verbo base 'go'.",
 "feedback_incorrect_es": "El negativo de 'should' es 'shouldn't' sin 'to' y sin auxiliar 'don't'.",
 "feedback_by_distractor": {
  "a": "Nunca añadimos 'to' después de 'shouldn't'.",
  "c": "Los modales no usan auxiliar 'don't'.",
  "d": "El orden correcto en negativo es 'should not / shouldn't', nunca '*not should'."
 },
 "explanation_es": "Consejo negativo: Subject + shouldn't + base verb.",
 "example_en": "You have a high fever, so you shouldn't go to the gym today.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "has to",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! Para 'Lucia' (she) usamos 'has to' + forma base 'take'.",
 "feedback_incorrect_es": "En tercera persona singular ('Lucia') conjugamos 'have to' como 'has to'.",
 "feedback_by_distractor": {
  "a": "'have to' no concuerda con tercera persona singular ('Lucia').",
  "c": "Falta 'to' antes del verbo 'take'.",
  "d": "'should' jamás lleva '-s' ni 'to'."
 },
 "explanation_es": "Tercera persona singular afirmativa: 'Lucia has to take her allergy medicine.'.",
 "example_en": "Lucia has to take her allergy medicine every morning.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "should",
 "accepted_answers": [
  "should"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! 'should' es el modal adecuado para dar un consejo positivo.",
 "feedback_incorrect_es": "Usa el verbo modal de consejo 'should' delante de 'get'.",
 "common_error_feedback": {
  "should to": "Recuerda escribir solo 'should' sin 'to'."
 },
 "explanation_es": "Recomendación cotidiana: 'You should get at least eight hours of sleep.'.",
 "example_en": "You should get at least eight hours of sleep tonight.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "don't have to",
 "accepted_answers": [
  "don't have to",
  "do not have to"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'don't have to' expresa claramente que no es necesario traer receta.",
 "feedback_incorrect_es": "Para indicar ausencia de obligación con 'you' usamos 'don't have to' (o 'do not have to').",
 "common_error_feedback": {
  "doesn't have to": "Con el sujeto 'you' usamos 'don't have to', no 'doesn't'.",
  "shouldn't": "'shouldn't' significa 'no deberías'; aquí expresamos que no es obligatorio ('don't have to')."
 },
 "explanation_es": "'You don't have to…' = no es necesario.",
 "example_en": "You don't have to bring a prescription for basic bandages.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "pharmacy",
 "accepted_answers": [
  "pharmacy"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'pharmacy' es el término estándar en inglés estadounidense (US).",
 "feedback_incorrect_es": "El término base estadounidense para farmacia es 'pharmacy' (en UK también se usa 'chemist').",
 "common_error_feedback": {
  "farmacy": "En inglés se escribe con 'ph': 'pharmacy'.",
  "chemist": "'chemist' es la variante británica; aquí el enunciado pide la forma US: 'pharmacy'."
 },
 "explanation_es": "Ortografía clave: 'ph' suena /f/ en 'pharmacy'.",
 "example_en": "I have to pick up my medicine at the pharmacy.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Should I see a doctor?",
 "expected_token_order": [
  "Should",
  "I",
  "see",
  "a",
  "doctor?"
 ],
 "accepted_answers": [
  "Should I see a doctor?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Inversión exacta: 'Should + I + see + a doctor?'.",
 "feedback_incorrect_es": "Coloca primero 'Should', luego el sujeto 'I', después 'see' y al final 'a doctor?'.",
 "explanation_es": "Pregunta de consejo: 'Should I see a doctor?'.",
 "example_en": "Should I see a doctor? — Yes, if the fever continues.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I have to take this medicine twice a day.",
 "expected_token_order": [
  "I",
  "have",
  "to",
  "take",
  "this",
  "medicine",
  "twice",
  "a",
  "day."
 ],
 "accepted_answers": [
  "I have to take this medicine twice a day."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Orden completo: 'I have to take this medicine twice a day.'.",
 "feedback_incorrect_es": "Construye: sujeto 'I' + 'have to take' + objeto 'this medicine' + frecuencia 'twice a day.'.",
 "explanation_es": "Las expresiones de frecuencia como 'twice a day' van al final de la oración.",
 "example_en": "I have to take this medicine twice a day.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "One tablet twice a day after meals.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "\"If you take our gentle fever tablets, take one tablet twice a day after meals.\"",
 "feedback_correct_es": "¡Exacto! La tarjeta indica claramente 'one tablet twice a day after meals'.",
 "feedback_incorrect_es": "Vuelve a leer la cuarta oración de la tarjeta: allí se especifica la dosis y el momento de toma.",
 "feedback_by_distractor": {
  "a": "El texto indica dos veces al día después de las comidas, no una vez antes del desayuno.",
  "c": "La tarjeta advierte explícitamente NO tomar las tabletas con el estómago vacío.",
  "d": "El texto no recomienda tres tabletas por la noche y sugiere evitar bebidas frías."
 },
 "explanation_es": "Localizar palabras de dosis ('one tablet', 'twice a day', 'after meals') asegura comprensión precisa.",
 "example_en": "Take one tablet twice a day after meals.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000230110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "\"For a mild cold or sore throat, you don't have to book an appointment at the doctor's office right away.\"",
 "feedback_correct_es": "¡Correcto! Es Falso: para un resfriado leve el texto aclara que no tienes que pedir cita de inmediato.",
 "feedback_incorrect_es": "Revisa la primera oración del segundo párrafo: dice 'you don't have to book an appointment at the doctor's office right away'.",
 "feedback_by_distractor": {
  "true": "Es falso: la tarjeta especifica 'you don't have to book an appointment... right away'."
 },
 "explanation_es": "Contrasta siempre 'have to' (obligatorio) con 'don't have to' (no es necesario) al leer textos informativos.",
 "example_en": "You don't have to book an appointment right away for a mild cold.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      )
    ;

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000230101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000230101'::uuid
where id = 'A2-U03-ASSESS'
  and current_published_version_id is null;
