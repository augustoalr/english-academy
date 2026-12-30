-- T-41: Semilla completa e idempotente de B1-U03 (nivel B1, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y B1-U03-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_B1_U03.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites), T-17 (unit_assessments), T-18 (niveles A2/B1) y T-36 (semillas U02 y unit_prerequisites).
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para B1-U03):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre B1-U03 o B1-U03-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons y public.units.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Unidad B1-U03 (4 objetivos, 16 ítems de vocabulario)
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
  'B1-U03',
  'B1',
  3,
  'Work & Career',
  'Trabajo y trayectoria profesional',
  'Aprende a comunicar tu experiencia, logros y competencias laborales combinando presente perfecto y pasado simple, dominar modales de capacidad, necesidad y consejo profesional (be able to, need to / don''t need to, ought to, had to / could / couldn''t), evitar el falso amigo ''career'' y desenvolverte en ofertas y entrevistas laborales.',
  $json$[
 {
  "id": "B1-U03-OUT-01",
  "statement_en": "Present career history and workplace achievements by combining present perfect for ongoing experience with past simple for completed roles and projects.",
  "statement_es": "Presentar la trayectoria y los logros laborales combinando presente perfecto para experiencia acumulada con pasado simple para puestos o proyectos anteriores específicos."
 },
 {
  "id": "B1-U03-OUT-02",
  "statement_en": "Express workplace ability, obligation, lack of necessity, and formal advice in present and past contexts using be able to, need to / don't need to, ought to, had to, and could / couldn't.",
  "statement_es": "Expresar capacidad, obligación, ausencia de necesidad y consejo profesional en presente y pasado usando be able to, need to / don't need to, ought to, had to y could / couldn't."
 },
 {
  "id": "B1-U03-OUT-03",
  "statement_en": "Formulate appropriate professional interview questions and answer common questions about strengths, challenges, and career motivation using accurate action verbs.",
  "statement_es": "Formular preguntas formales apropiadas para una entrevista laboral y responder preguntas frecuentes sobre fortalezas, retos y motivación usando verbos de acción precisos."
 },
 {
  "id": "B1-U03-OUT-04",
  "statement_en": "Read job descriptions, cover letters, and interview transcripts distinguishing mandatory requirements from desirable skills and drafting a structured professional profile.",
  "statement_es": "Leer descripciones de puestos, cartas de presentación y fragmentos de entrevista distinguiendo requisitos obligatorios de competencias deseables y redactar un perfil profesional estructurado."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-B1-03-01",
  "lemma": "resume",
  "part_of_speech": "noun",
  "meaning_es": "currículum / hoja de vida",
  "example_en": "Make sure your resume highlights measurable achievements from previous roles.",
  "example_translation_es": "Asegúrate de que tu currículum destaque logros medibles de puestos anteriores.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L01",
  "topic_tags": [
   "job_search",
   "documents"
  ],
  "register": "formal",
  "us_form": "resume",
  "uk_form": "CV",
  "pronunciation_hint": "'resume' /ˈrezəmeɪ/ (US, tres sílabas); 'CV' /ˌsiː ˈviː/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-02",
  "lemma": "cover letter",
  "part_of_speech": "noun_phrase",
  "meaning_es": "carta de presentación laboral",
  "example_en": "Candidates have to submit a tailored cover letter along with their application.",
  "example_translation_es": "Los candidatos tienen que enviar una carta de presentación adaptada junto con su postulación.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L01",
  "topic_tags": [
   "job_search",
   "documents"
  ],
  "register": "formal",
  "us_form": "cover letter",
  "uk_form": null,
  "pronunciation_hint": "/ˈkʌvər ˈletər/ — vocal /ʌ/ en 'cover' (como en 'cut').",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-03",
  "lemma": "candidate",
  "part_of_speech": "noun",
  "meaning_es": "candidato / postulante",
  "example_en": "The hiring manager interviewed five qualified candidates this week.",
  "example_translation_es": "La gerente de contratación entrevistó a cinco candidatos calificados esta semana.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L01",
  "topic_tags": [
   "job_search",
   "interviews"
  ],
  "register": "formal",
  "us_form": "candidate",
  "uk_form": null,
  "pronunciation_hint": "/ˈkændɪdeɪt/ — acento fuerte en la primera sílaba (CAN-di-date).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-04",
  "lemma": "career",
  "part_of_speech": "noun",
  "meaning_es": "trayectoria profesional (falso amigo: NO significa carrera universitaria)",
  "example_en": "She built a successful career in international logistics after finishing her university degree.",
  "example_translation_es": "Ella construyó una exitosa trayectoria profesional en logística internacional tras terminar su carrera universitaria.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L01",
  "topic_tags": [
   "career",
   "false_friends"
  ],
  "register": "neutral",
  "us_form": "career",
  "uk_form": null,
  "pronunciation_hint": "/kəˈrɪr/ — acento en la segunda sílaba (ca-REER); carrera universitaria se dice 'degree'.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-05",
  "lemma": "promotion",
  "part_of_speech": "noun",
  "meaning_es": "ascenso laboral",
  "example_en": "After leading two regional projects, Luis earned a promotion to operations supervisor.",
  "example_translation_es": "Después de liderar dos proyectos regionales, Luis obtuvo un ascenso a supervisor de operaciones.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L02",
  "topic_tags": [
   "career",
   "workplace"
  ],
  "register": "neutral",
  "us_form": "promotion",
  "uk_form": null,
  "pronunciation_hint": "/prəˈmoʊʃən/ — acento en la sílaba anterior a '-tion' (pro-MO-tion).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-06",
  "lemma": "salary",
  "part_of_speech": "noun",
  "meaning_es": "salario / sueldo fijo mensual o anual",
  "example_en": "The job posting lists the annual salary range and remote work policy.",
  "example_translation_es": "La oferta laboral indica el rango salarial anual y la política de trabajo remoto.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L02",
  "topic_tags": [
   "workplace",
   "compensation"
  ],
  "register": "neutral",
  "us_form": "salary",
  "uk_form": null,
  "pronunciation_hint": "/ˈsæləri/ — acento en la primera sílaba (SAL-a-ry).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-07",
  "lemma": "raise",
  "part_of_speech": "noun",
  "meaning_es": "aumento salarial",
  "example_en": "You ought to document your key results before asking for a raise.",
  "example_translation_es": "Deberías documentar tus resultados clave antes de pedir un aumento salarial.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L02",
  "topic_tags": [
   "workplace",
   "compensation"
  ],
  "register": "neutral",
  "us_form": "raise",
  "uk_form": "pay rise",
  "pronunciation_hint": "'raise' /reɪz/ (US); 'pay rise' /peɪ raɪz/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-08",
  "lemma": "vacation",
  "part_of_speech": "noun",
  "meaning_es": "vacaciones laborales / días de descanso remunerado",
  "example_en": "Full-time employees receive fifteen days of paid vacation each year.",
  "example_translation_es": "Los empleados de tiempo completo reciben quince días de vacaciones pagadas al año.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L02",
  "topic_tags": [
   "workplace",
   "benefits"
  ],
  "register": "neutral",
  "us_form": "vacation",
  "uk_form": "annual leave",
  "pronunciation_hint": "'vacation' /veɪˈkeɪʃən/ (US); 'annual leave' /ˌænjuəl ˈliːv/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-03-09",
  "lemma": "leadership",
  "part_of_speech": "noun",
  "meaning_es": "liderazgo",
  "example_en": "Her strong leadership helped the team meet tight deadlines during the migration.",
  "example_translation_es": "Su sólido liderazgo ayudó al equipo a cumplir plazos ajustados durante la migración.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L03",
  "topic_tags": [
   "skills",
   "workplace"
  ],
  "register": "formal",
  "us_form": "leadership",
  "uk_form": null,
  "pronunciation_hint": "/ˈliːdərʃɪp/ — vocal larga /iː/ en LEAD-er-ship.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-10",
  "lemma": "problem-solving",
  "part_of_speech": "noun",
  "meaning_es": "resolución de problemas",
  "example_en": "Employers value practical problem-solving and clear communication across departments.",
  "example_translation_es": "Los empleadores valoran la resolución práctica de problemas y la comunicación clara entre departamentos.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L03",
  "topic_tags": [
   "skills",
   "workplace"
  ],
  "register": "formal",
  "us_form": "problem-solving",
  "uk_form": null,
  "pronunciation_hint": "/ˈprɑːbləm ˌsɑːlvɪŋ/ — la 'l' en 'solving' sí se pronuncia con claridad.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-11",
  "lemma": "coordinate",
  "part_of_speech": "verb",
  "meaning_es": "coordinar",
  "example_en": "In my previous role, I had to coordinate three regional support teams.",
  "example_translation_es": "En mi puesto anterior tuve que coordinar tres equipos regionales de soporte.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L03",
  "topic_tags": [
   "action_verbs",
   "workplace"
  ],
  "register": "formal",
  "us_form": "coordinate",
  "uk_form": null,
  "pronunciation_hint": "/koʊˈɔːrdɪneɪt/ — acento en la segunda sílaba (co-OR-di-nate).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-12",
  "lemma": "implement",
  "part_of_speech": "verb",
  "meaning_es": "implementar / poner en marcha",
  "example_en": "We were able to implement a new tracking system in six weeks.",
  "example_translation_es": "Pudimos implementar un nuevo sistema de seguimiento en seis semanas.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L03",
  "topic_tags": [
   "action_verbs",
   "workplace"
  ],
  "register": "formal",
  "us_form": "implement",
  "uk_form": null,
  "pronunciation_hint": "/ˈɪmplɪment/ — acento inicial en IM-ple-ment.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-13",
  "lemma": "intern",
  "part_of_speech": "noun",
  "meaning_es": "pasante / becario en formación laboral",
  "example_en": "He started as a summer intern before accepting a permanent contract.",
  "example_translation_es": "Él comenzó como pasante de verano antes de aceptar un contrato permanente.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L05",
  "topic_tags": [
   "career",
   "roles"
  ],
  "register": "neutral",
  "us_form": "intern",
  "uk_form": "trainee",
  "pronunciation_hint": "'intern' /ˈɪntɜːrn/ (US, acento en la primera sílaba); 'trainee' /ˌtreɪˈniː/ (UK, acento al final).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-03-14",
  "lemma": "freelance",
  "part_of_speech": "adjective",
  "meaning_es": "independiente / por cuenta propia",
  "example_en": "She has worked as a freelance graphic designer for four years.",
  "example_translation_es": "Ella ha trabajado como diseñadora gráfica independiente durante cuatro años.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L05",
  "topic_tags": [
   "career",
   "roles"
  ],
  "register": "neutral",
  "us_form": "freelance",
  "uk_form": null,
  "pronunciation_hint": "/ˈfriːlæns/ — acento principal en FREE-lance.",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-B1-03-15",
  "lemma": "benefits",
  "part_of_speech": "noun",
  "meaning_es": "prestaciones / beneficios laborales (seguro médico, formación, etc.)",
  "example_en": "The compensation package includes health insurance and flexible benefits.",
  "example_translation_es": "El paquete de compensación incluye seguro médico y prestaciones flexibles.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L05",
  "topic_tags": [
   "workplace",
   "compensation"
  ],
  "register": "formal",
  "us_form": "benefits",
  "uk_form": null,
  "pronunciation_hint": "/ˈbenɪfɪts/ — acento en la primera sílaba (BEN-e-fits).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-B1-03-16",
  "lemma": "work-life balance",
  "part_of_speech": "noun_phrase",
  "meaning_es": "equilibrio entre vida laboral y personal",
  "example_en": "Many professionals prioritize remote flexibility and a healthy work-life balance.",
  "example_translation_es": "Muchos profesionales priorizan la flexibilidad remota y un equilibrio saludable entre vida laboral y personal.",
  "level": "B1",
  "unit_id": "B1-U03",
  "introduced_at": "B1-U03-L05",
  "topic_tags": [
   "workplace",
   "culture"
  ],
  "register": "neutral",
  "us_form": "work-life balance",
  "uk_form": null,
  "pronunciation_hint": "/ˌwɜːrk laɪf ˈbæləns/ — acento principal en BAL-ance.",
  "audio_asset_id": null,
  "review_priority": "high"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 2. Lecciones B1-U03-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('B1-U03-L01', 'B1-U03', 1, null, 'published'),
  ('B1-U03-L02', 'B1-U03', 2, null, 'published'),
  ('B1-U03-L03', 'B1-U03', 3, null, 'published'),
  ('B1-U03-L04', 'B1-U03', 4, null, 'published'),
  ('B1-U03-L05', 'B1-U03', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000330101'::uuid,
    'B1-U03-L01',
    1,
    'published',
    'Career History, Resume & the False Friend Career',
    'Trayectoria profesional, currículum y falso amigo career',
    'Aprende a presentar tu trayectoria laboral combinando presente perfecto (experiencia vigente) y pasado simple (puestos o proyectos cerrados), domina el léxico esencial de postulación y evita el falso amigo ''career''.',
    20,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Combinar presente perfecto ('I have worked in logistics for four years') y pasado simple ('I joined the company in 2021') al narrar una trayectoria laboral.",
  "Evitar el falso amigo 'career' (trayectoria profesional) frente a 'degree' (título o carrera universitaria).",
  "Usar con precisión vocabulario clave de búsqueda de empleo (resume US / CV UK, cover letter, candidate, apply for a job)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios combinando tiempos de trayectoria laboral y léxico profesional.",
  "Redacta un resumen breve de 4–5 oraciones sobre su trayectoria o meta profesional sin confundir 'career' y 'degree'."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "function_tags": [
  "FUN-B1-03"
 ],
 "pronunciation_tags": [
  "PRO-B1-03"
 ],
 "sections": [
  {
   "section_id": "B1-U03-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Presentar tu experiencia acumulada y tus puestos anteriores combinando presente perfecto y pasado simple.",
    "Usar correctamente 'resume' (US), 'CV' (UK), 'cover letter', 'candidate' y 'apply for a job'.",
    "Distinguir 'career' (trayectoria profesional) de 'degree' (carrera/título universitario)."
   ]
  },
  {
   "section_id": "B1-U03-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Contexto real: presentar tu perfil en inglés profesional",
   "body_es": "En entrevistas o perfiles laborales internacionales necesitas separar con claridad lo que sigues haciendo hoy (presente perfecto con 'for/since') de lo que completaste en un empleo o año concreto (pasado simple). Además, usar 'career' en lugar de 'degree' es uno de los errores más visibles entre hispanohablantes."
  },
  {
   "section_id": "B1-U03-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Documentos de postulación y trayectoria",
   "vocab_refs": [
    "VOC-B1-03-01",
    "VOC-B1-03-02",
    "VOC-B1-03-03",
    "VOC-B1-03-04"
   ],
   "pronunciation_tip_es": "Observa la diferencia de acento (PRO-B1-03): 'REsume' (/ˈrezəmeɪ/) lleva fuerza al principio, mientras que 'caREER' (/kəˈrɪr/) la lleva al final."
  },
  {
   "section_id": "B1-U03-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Presente perfecto vs. pasado simple en el currículum y falso amigo career",
   "blocks": [
    {
     "subtitle_es": "1. Reciclaje dirigido: experiencia vigente vs. hito cerrado (GRM-B1-01/02)",
     "body_es": "Usa presente perfecto para experiencia que continúa hasta hoy ('I have worked in operations since 2022' / 'I have led remote teams for three years'). Usa pasado simple cuando mencionas un periodo terminado o un año específico ('In 2020, I completed my degree and joined a regional agency')."
    },
    {
     "subtitle_es": "2. Falso amigo imprescindible: 'career' ≠ 'carrera universitaria'",
     "body_es": "'career' significa trayectoria profesional a lo largo de la vida ('career path', 'build a career in finance'). Para estudios universitarios di 'degree' o 'major' ('I have a degree in engineering', nunca '*I studied the career of engineering')."
    },
    {
     "subtitle_es": "3. Colocación fija: 'apply for a job / position'",
     "body_es": "Para postular a un puesto usamos siempre la preposición 'for': 'apply for a job', 'apply for the coordinator position' (nunca '*apply to a job')."
    }
   ]
  },
  {
   "section_id": "B1-U03-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de perfiles laborales",
   "items": [
    {
     "en": "I have worked in customer operations for five years.",
     "es": "He trabajado en operaciones de clientes durante cinco años.",
     "note_es": "Presente perfecto + 'for five years' indica experiencia que sigue activa hoy."
    },
    {
     "en": "I earned a degree in industrial engineering in 2019.",
     "es": "Obtuve un título en ingeniería industrial en 2019.",
     "note_es": "Año cerrado ('in 2019') → pasado simple + 'degree' (no 'career')."
    },
    {
     "en": "Before applying for the role, she updated her resume and cover letter.",
     "es": "Antes de postular al puesto, ella actualizó su currículum y su carta de presentación.",
     "note_es": "'apply for the role' y 'resume' (US; 'CV' en UK)."
    },
    {
     "en": "Several candidates have already submitted strong portfolios.",
     "es": "Varios candidatos ya han enviado portafolios sólidos.",
     "note_es": "Presente perfecto con 'already' para acciones recientes con efecto actual."
    }
   ]
  },
  {
   "section_id": "B1-U03-L01-S06",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica: trayectoria laboral y vocabulario de postulación",
   "exercises": [
    {
     "exercise_id": "B1-U03-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la palabra correcta para evitar el falso amigo 'career'.",
     "prompt": "After finishing her university ___ in accounting, Nora started working at an audit firm.",
     "options": [
      {
       "id": "a",
       "text": "career"
      },
      {
       "id": "b",
       "text": "degree"
      },
      {
       "id": "c",
       "text": "candidate"
      },
      {
       "id": "d",
       "text": "resume"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Selecciona el tiempo verbal adecuado para un hecho cerrado en un año específico.",
     "prompt": "In 2021, Tomas ___ a regional logistics team in Santiago.",
     "options": [
      {
       "id": "a",
       "text": "has joined"
      },
      {
       "id": "b",
       "text": "joined"
      },
      {
       "id": "c",
       "text": "have joined"
      },
      {
       "id": "d",
       "text": "joins"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la preposición fija que sigue al verbo 'apply' al postular a un puesto.",
     "prompt": "Escribe 1 palabra (preposición en inglés):",
     "stimulus": "Daniel decided to apply ___ the project coordinator position.",
     "input_hint_es": "Preposición fija tras 'apply' para un puesto.",
     "skill_tags": [
      "vocabulary",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'for' o 'since' para indicar un punto exacto de inicio.",
     "prompt": "Escribe 1 palabra ('for' o 'since'):",
     "stimulus": "Paula has worked in digital marketing ___ 2020.",
     "input_hint_es": "Preposición usada antes de un año exacto.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar experiencia laboral continua en logística.",
     "prompt": "Construye la oración en presente perfecto:",
     "tokens": [
      "years.",
      "four",
      "for",
      "logistics",
      "in",
      "worked",
      "have",
      "I"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L01-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada término profesional con su definición precisa.",
     "prompt": "Relaciona cada concepto de búsqueda de empleo con su descripción:",
     "left_items": [
      {
       "id": "L1",
       "text": "resume"
      },
      {
       "id": "L2",
       "text": "cover letter"
      },
      {
       "id": "L3",
       "text": "candidate"
      },
      {
       "id": "L4",
       "text": "career"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "a person who applies for a job"
      },
      {
       "id": "R2",
       "text": "a document explaining why you fit a specific role"
      },
      {
       "id": "R3",
       "text": "a person's long-term professional path"
      },
      {
       "id": "R4",
       "text": "a concise summary of work history and skills"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "reading"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U03-L01-S07",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: tu mini-perfil profesional",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Redacta un párrafo breve (4–5 oraciones) presentándote para un perfil profesional o red laboral. Incluye tu formación con 'degree', tu experiencia actual con presente perfecto ('for/since'), un hito cerrado en pasado simple y el tipo de puesto al que deseas postular ('apply for').",
   "required_elements_es": [
    "Una oración en presente perfecto con 'for' o 'since'.",
    "Una oración en pasado simple con una fecha o etapa cerrada.",
    "Uso correcto de 'degree' o 'career' sin confundir el falso amigo.",
    "Al menos un término del vocabulario de L01 ('resume', 'cover letter', 'candidate')."
   ],
   "model_response_en": "I earned a degree in business administration in 2018 and began my career in customer support. Since 2021, I have worked as an operations analyst for an international software company. Last year, I updated my resume and completed a data reporting course. Now I am preparing a tailored cover letter to apply for a team lead role.",
   "model_response_es": "Obtuve un título en administración de empresas en 2018 y comencé mi trayectoria profesional en atención al cliente. Desde 2021 he trabajado como analista de operaciones para una empresa internacional de software. El año pasado actualicé mi currículum y completé un curso de reportes de datos. Ahora estoy preparando una carta de presentación adaptada para postular a un puesto de líder de equipo.",
   "self_assessment_checklist_es": [
    "¿Combiné presente perfecto (experiencia vigente) y pasado simple (hito cerrado con fecha)?",
    "¿Usé 'degree' para estudios universitarios y 'career' solo para trayectoria profesional?",
    "¿Usé 'apply for' con la preposición correcta?"
   ]
  },
  {
   "section_id": "B1-U03-L01-S08",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Presente perfecto ('have/has + participio' + 'for/since') = experiencia vigente; pasado simple = etapa cerrada o año específico.",
    "Falso amigo clave: 'career' = trayectoria profesional; 'degree' = título/carrera universitaria.",
    "Colocación fija: 'apply for a job / position'."
   ],
   "reflection_prompt_es": "¿Cuál es la diferencia exacta entre 'I worked in sales for two years' y 'I have worked in sales for two years'?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U03-01",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-B1-03-04",
     "linked_exercise_id": "B1-U03-L01-EX01",
     "rationale_es": "Distinción precisa entre trayectoria profesional y estudios universitarios para evitar un falso amigo frecuente."
    },
    {
     "review_item_id": "REV-B1-U03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-01",
     "linked_exercise_id": "B1-U03-L01-EX02",
     "rationale_es": "Selección del tiempo verbal adecuado cuando se indica un año pasado específico en una trayectoria laboral."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000330201'::uuid,
    'B1-U03-L02',
    1,
    'published',
    'Workplace Ability, Necessity & Advice (Be Able to, Need to, Ought to)',
    'Capacidad, necesidad y consejo profesional (be able to, need to, ought to)',
    'Domina los modales y semimodales del entorno laboral en presente y futuro: ''be able to'' para capacidad flexible, ''need to / don''t need to'' para requisitos y ''ought to'' para consejos profesionales.',
    20,
    $json${
 "prerequisites": [
  "B1-U03-L01"
 ],
 "learning_objectives": [
  "Usar 'be able to' en presente, futuro ('will be able to') y tras modales donde 'can' no es gramatical.",
  "Diferenciar 'need to' (requisito) de 'don't need to / doesn't need to' (ausencia de necesidad) en contextos laborales.",
  "Usar 'ought to' como alternativa semiformal a 'should' para dar recomendaciones profesionales sobre ascensos, salario y vacaciones."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios con 'be able to', 'need to / don't need to' y 'ought to'.",
  "Redacta 4 recomendaciones o requisitos laborales combinando estas estructuras con vocabulario de compensación y desarrollo."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05",
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "function_tags": [
  "FUN-B1-03"
 ],
 "pronunciation_tags": [
  "PRO-B1-03"
 ],
 "sections": [
  {
   "section_id": "B1-U03-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Usar 'be able to' en contextos donde 'can' no se puede conjugar ('will be able to', 'must be able to').",
    "Expresar requisitos y exenciones laborales con 'need to / don't need to'.",
    "Dar recomendaciones de registro profesional con 'ought to' y hablar de 'promotion', 'salary', 'raise' y 'vacation'."
   ]
  },
  {
   "section_id": "B1-U03-L02-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Ascensos, salario y condiciones laborales",
   "vocab_refs": [
    "VOC-B1-03-05",
    "VOC-B1-03-06",
    "VOC-B1-03-07",
    "VOC-B1-03-08"
   ],
   "pronunciation_tip_es": "Pronuncia 'ought to' de forma clara /ˈɔːt tə/ (las letras 'gh' son mudas). Recuerda también las equivalencias UK: 'pay rise' (= raise US) y 'annual leave' (= vacation US)."
  },
  {
   "section_id": "B1-U03-L02-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Modales de capacidad, necesidad y consejo en el trabajo (GRM-B1-05)",
   "blocks": [
    {
     "subtitle_es": "1. 'be able to' — capacidad en cualquier tiempo verbal",
     "body_es": "'can' no tiene infinitivo ni futuro: nunca decimos '*will can' ni '*must can'. En esos casos usamos 'be able to': 'You will be able to lead client calls', 'Candidates must be able to work across time zones'."
    },
    {
     "subtitle_es": "2. 'need to / don't need to' — requisitos vs. no necesarios",
     "body_es": "'need to' expresa una necesidad práctica ('We need to review the salary budget'). Su negativo 'don't / doesn't need to' indica ausencia de obligación ('Applicants don't need to relocate')."
    },
    {
     "subtitle_es": "3. 'ought to' — consejo profesional semiformal",
     "body_es": "'ought to' equivale en significado a 'should', pero suena ligeramente más formal y siempre lleva 'to' antes del verbo base ('You ought to prepare clear examples before negotiating a raise')."
    }
   ]
  },
  {
   "section_id": "B1-U03-L02-S04",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos en contextos laborales reales",
   "items": [
    {
     "en": "With this certification, you will be able to apply for senior roles.",
     "es": "Con esta certificación podrás postular a puestos sénior.",
     "note_es": "'will be able to' sustituye al imposible '*will can'."
    },
    {
     "en": "Candidates must be able to communicate clearly with international clients.",
     "es": "Los candidatos deben ser capaces de comunicarse con claridad con clientes internacionales.",
     "note_es": "'be able to' después de otro modal ('must')."
    },
    {
     "en": "You don't need to have ten years of experience to earn a promotion here.",
     "es": "No necesitas tener diez años de experiencia para obtener un ascenso aquí.",
     "note_es": "'don't need to' expresa que no es un requisito obligatorio."
    },
    {
     "en": "You ought to request your vacation days at least three weeks in advance.",
     "es": "Deberías solicitar tus días de vacaciones al menos con tres semanas de anticipación.",
     "note_es": "'ought to' + forma base en registro profesional cortés."
    }
   ]
  },
  {
   "section_id": "B1-U03-L02-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica: be able to, need to y ought to",
   "exercises": [
    {
     "exercise_id": "B1-U03-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la opción gramaticalmente correcta para expresar capacidad en el futuro.",
     "prompt": "After completing the training next month, Sofia ___ manage client budgets independently.",
     "options": [
      {
       "id": "a",
       "text": "will can"
      },
      {
       "id": "b",
       "text": "will able to"
      },
      {
       "id": "c",
       "text": "will be able to"
      },
      {
       "id": "d",
       "text": "is will able to"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05",
      "GRM-B1-03"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa el consejo formal usando el semimodal 'ought to' (2 palabras).",
     "prompt": "Escribe 2 palabras para completar la recomendación profesional:",
     "stimulus": "Before negotiating a raise, you ___ ___ summarize your measurable achievements.",
     "input_hint_es": "Semimodal semiformal equivalente a 'should' (2 palabras).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma negativa en presente de 'need to' para tercera persona singular.",
     "prompt": "Escribe 3 palabras (ausencia de necesidad para 'he'):",
     "stimulus": "Because the team works remotely, Marco ___ ___ ___ commute to headquarters every day.",
     "input_hint_es": "Negativo contraído de 'need to' para 'he' (3 palabras).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L02-EX04",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar un requisito de capacidad en una oferta laboral.",
     "prompt": "Construye la oración sobre requisitos del puesto:",
     "tokens": [
      "deadlines.",
      "tight",
      "meet",
      "to",
      "able",
      "be",
      "must",
      "Candidates"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L02-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error modal sustituyendo '*will can' por la estructura correcta en futuro.",
     "prompt": "Reescribe la oración completa sin errores:",
     "stimulus": "Next year, we will can expand our remote team.",
     "input_hint_es": "Reescribe la oración completa usando 'be able to'.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L02-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe el sustantivo de 1 palabra que significa 'ascenso laboral'.",
     "prompt": "Completa la oración con 1 palabra en inglés:",
     "stimulus": "After three years of strong results, Elena earned a ___ to senior analyst.",
     "input_hint_es": "Sustantivo en inglés para ascenso laboral.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U03-L02-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: consejos para crecer profesionalmente",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones en inglés dirigidas a un colega que prepara su evaluación anual para pedir un ascenso o aumento salarial. Usa 'will be able to', 'need to', 'don't need to' y 'ought to'.",
   "required_elements_es": [
    "Una oración con 'will be able to' (capacidad futura).",
    "Una oración con 'need to' y otra con 'don't need to'.",
    "Una recomendación profesional con 'ought to + forma base'."
   ],
   "model_response_en": "Before your annual review, you ought to document the projects that saved time or money for the company. You need to explain clearly how your responsibilities have expanded this year. You don't need to memorize a script, just bring concrete metrics. With strong evidence, you will be able to negotiate a fair raise or promotion.",
   "model_response_es": "Antes de tu evaluación anual, deberías documentar los proyectos que ahorraron tiempo o dinero a la empresa. Necesitas explicar con claridad cómo se han ampliado tus responsabilidades este año. No necesitas memorizar un guion, solo lleva métricas concretas. Con evidencia sólida, podrás negociar un aumento o ascenso justo.",
   "self_assessment_checklist_es": [
    "¿Evité por completo construcciones incorrectas como '*will can'?",
    "¿Incluí 'to' después de 'ought' ('ought to + verbo base')?",
    "¿Usé 'don't need to' correctamente para indicar que algo no es obligatorio?"
   ]
  },
  {
   "section_id": "B1-U03-L02-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "En futuro y tras otros modales usa 'be able to' ('will be able to', 'must be able to'), jamás '*will can'.",
    "'need to' expresa necesidad; 'don't / doesn't need to' expresa ausencia de necesidad.",
    "'ought to' ofrece consejos en registro profesional y siempre incluye 'to'."
   ],
   "reflection_prompt_es": "¿En qué situación laboral real elegirías 'ought to' en lugar de 'have to'?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U03-03",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-05",
     "linked_exercise_id": "B1-U03-L02-EX01",
     "rationale_es": "Expresión correcta de capacidad en futuro evitando combinar dos modales."
    },
    {
     "review_item_id": "REV-B1-U03-04",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-05",
     "linked_exercise_id": "B1-U03-L02-EX02",
     "rationale_es": "Semimodal semiformal para formular recomendaciones profesionales."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000330301'::uuid,
    'B1-U03-L03',
    1,
    'published',
    'Past Responsibilities & Competencies (Had to, Could, Was Able to)',
    'Responsabilidades pasadas y competencias (had to, could, was able to)',
    'Aprende a describir responsabilidades y retos resueltos en puestos anteriores con ''had to / didn''t have to'', ''could / couldn''t'' y ''was/were able to'', junto con verbos de acción laboral clave.',
    20,
    $json${
 "prerequisites": [
  "B1-U03-L02"
 ],
 "learning_objectives": [
  "Expresar obligaciones pasadas con 'had to' y ausencia de obligación pasada con 'didn't have to' (sin confundir con 'must').",
  "Distinguir habilidad general en el pasado ('could / couldn't') de un logro puntual superado ('was/were able to').",
  "Describir competencias y funciones usando léxico profesional de alto impacto (leadership, problem-solving, coordinate, implement)."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios con 'had to', 'didn't have to', 'could/couldn't' y 'was/were able to'.",
  "Redacta un ejemplo de reto laboral resuelto en formato breve (situación, obligación, acción y resultado)."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "function_tags": [
  "FUN-B1-03"
 ],
 "pronunciation_tags": [
  "PRO-B1-03"
 ],
 "sections": [
  {
   "section_id": "B1-U03-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Explicar qué tuviste que hacer en empleos anteriores usando 'had to / didn't have to'.",
    "Elegir con precisión entre 'could', 'couldn't' y 'was/were able to' al contar logros puntuales.",
    "Usar verbos de acción laboral como 'coordinate', 'implement', 'lead' y 'resolve'."
   ]
  },
  {
   "section_id": "B1-U03-L03-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Competencias y verbos de acción laboral",
   "vocab_refs": [
    "VOC-B1-03-09",
    "VOC-B1-03-10",
    "VOC-B1-03-11",
    "VOC-B1-03-12"
   ],
   "pronunciation_tip_es": "En 'could / couldn't' (/kʊd/ /ˈkʊdənt/) la letra 'l' es muda, igual que en 'should'. En 'coORdinate' acentúa la segunda sílaba y en 'IMplement' acentúa la primera."
  },
  {
   "section_id": "B1-U03-L03-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Obligación y capacidad en pasado para entrevistas (GRM-B1-05)",
   "blocks": [
    {
     "subtitle_es": "1. Obligación en pasado: 'had to' / 'didn't have to'",
     "body_es": "'must' no tiene forma de pasado para obligación; siempre usamos 'had to' ('In my previous role, I had to coordinate three regional teams'). En negativo: 'didn't have to + forma base' ('We didn't have to work on weekends')."
    },
    {
     "subtitle_es": "2. 'could / couldn't' vs. 'was/were able to'",
     "body_es": "Usa 'could' para habilidades generales en el pasado ('I could speak basic French at that time'). Para un logro puntual difícil en una situación concreta, usa 'was/were able to' ('Despite the short deadline, we were able to implement the new workflow on time'). En negativo, tanto 'couldn't' como 'wasn't/weren't able to' son naturales."
    },
    {
     "subtitle_es": "3. Verbos de acción laboral de alto valor",
     "body_es": "En entrevistas y currículums sustituye verbos vagos ('did', 'helped') por verbos precisos: 'coordinate teams', 'implement a system', 'develop training', 'resolve client issues', 'lead a project'."
    }
   ]
  },
  {
   "section_id": "B1-U03-L03-S04",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de logros y retos laborales",
   "items": [
    {
     "en": "In my previous role, I had to coordinate three regional teams across two time zones.",
     "es": "En mi puesto anterior tuve que coordinar tres equipos regionales en dos husos horarios.",
     "note_es": "'had to' expresa obligación laboral pasada."
    },
    {
     "en": "Although the server failed on Monday, the engineers were able to resolve the issue in two hours.",
     "es": "Aunque el servidor falló el lunes, los ingenieros lograron resolver la incidencia en dos horas.",
     "note_es": "Logro puntual superado en el pasado → 'were able to' (mejor que 'could')."
    },
    {
     "en": "At first, I couldn't use the analytics dashboard, so I asked a colleague to train me.",
     "es": "Al principio no podía usar el panel de analítica, así que pedí a un colega que me capacitara.",
     "note_es": "En negativo, 'couldn't' es completamente natural."
    },
    {
     "en": "We didn't have to hire external consultants because the team showed strong problem-solving.",
     "es": "No tuvimos que contratar consultores externos porque el equipo demostró una sólida resolución de problemas.",
     "note_es": "'didn't have to' + forma base (sin repetir pasado)."
    }
   ]
  },
  {
   "section_id": "B1-U03-L03-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica: had to, could/couldn't y was/were able to",
   "exercises": [
    {
     "exercise_id": "B1-U03-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta para expresar una obligación en un puesto anterior.",
     "prompt": "In my previous role, I ___ prepare weekly financial reports every Friday.",
     "options": [
      {
       "id": "a",
       "text": "musted"
      },
      {
       "id": "b",
       "text": "had to"
      },
      {
       "id": "c",
       "text": "must to"
      },
      {
       "id": "d",
       "text": "have to"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L03-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Selecciona la opción más natural para un logro puntual concreto en el pasado.",
     "prompt": "The budget was very tight, yet our team ___ implement the new onboarding system ahead of schedule.",
     "options": [
      {
       "id": "a",
       "text": "was able to"
      },
      {
       "id": "b",
       "text": "can"
      },
      {
       "id": "c",
       "text": "able to"
      },
      {
       "id": "d",
       "text": "must be able to"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la forma negativa en pasado de 'have to' (3 palabras).",
     "prompt": "Escribe 3 palabras para indicar que no fue necesario:",
     "stimulus": "Because the client approved the draft early, we ___ ___ ___ work over the weekend.",
     "input_hint_es": "Negativo en pasado simple de 'have to' (3 palabras).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L03-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el verbo de acción laboral que significa 'coordinar'.",
     "prompt": "Escribe 1 verbo en forma base:",
     "stimulus": "As project lead, Elena had to ___ schedules between designers and engineers.",
     "input_hint_es": "Verbo en inglés para coordinar.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L03-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para describir una limitación inicial superada en el trabajo.",
     "prompt": "Construye la oración en pasado negativo:",
     "tokens": [
      "alone.",
      "system",
      "the",
      "fix",
      "couldn't",
      "I"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L03-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada verbo de acción o competencia con el complemento laboral más natural.",
     "prompt": "Relaciona cada elemento con su colocación profesional:",
     "left_items": [
      {
       "id": "L1",
       "text": "coordinate"
      },
      {
       "id": "L2",
       "text": "implement"
      },
      {
       "id": "L3",
       "text": "demonstrate strong"
      },
      {
       "id": "L4",
       "text": "meet"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "tight deadlines"
      },
      {
       "id": "R2",
       "text": "a new tracking workflow"
      },
      {
       "id": "R3",
       "text": "three regional teams"
      },
      {
       "id": "R4",
       "text": "leadership and problem-solving"
      }
     ],
     "skill_tags": [
      "vocabulary",
      "reading"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U03-L03-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: describe un reto que resolviste",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Redacta una respuesta breve de entrevista (55–75 palabras) a la pregunta 'Describe a challenge you solved at work or during a project'. Incluye una obligación pasada ('had to'), una dificultad ('couldn't') y el logro concreto ('was/were able to') usando al menos dos verbos de acción laboral.",
   "required_elements_es": [
    "Uso de 'had to' para explicar el reto o responsabilidad.",
    "Uso de 'couldn't' para describir el obstáculo inicial.",
    "Uso de 'was/were able to' para expresar el resultado concreto logrado.",
    "Al menos dos palabras clave de L03 ('coordinate', 'implement', 'leadership', 'problem-solving')."
   ],
   "model_response_en": "Last year, our support department had to reduce response times before a major product launch. At first, we couldn't track urgent tickets efficiently across three regional offices. I had to coordinate daily check-ins with team leads and help implement a shared priority board. Within four weeks, we were able to cut average response times by thirty percent through practical problem-solving.",
   "model_response_es": "El año pasado nuestro departamento de soporte tuvo que reducir los tiempos de respuesta antes del lanzamiento de un producto importante. Al principio no podíamos rastrear los casos urgentes de forma eficiente entre tres oficinas regionales. Tuve que coordinar revisiones diarias con los líderes de equipo y ayudar a implementar un tablero compartido de prioridades. En cuatro semanas logramos reducir los tiempos promedio de respuesta en un treinta por ciento mediante una resolución práctica de problemas.",
   "self_assessment_checklist_es": [
    "¿Usé 'had to' (y no '*musted') para la obligación pasada?",
    "¿Usé 'was/were able to' para destacar el logro puntual alcanzado?",
    "¿Integré verbos de acción concretos en lugar de verbos genéricos?"
   ]
  },
  {
   "section_id": "B1-U03-L03-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Pasado de obligación: 'had to' / 'didn't have to + forma base'.",
    "Logro puntual en pasado: 'was/were able to'; imposibilidad en pasado: 'couldn't'.",
    "Los verbos de acción ('coordinate', 'implement', 'resolve') elevan la claridad de tu discurso profesional."
   ],
   "reflection_prompt_es": "¿Por qué 'We were able to implement the system' es más preciso que 'We could implement the system' al hablar de un logro puntual?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U03-05",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-05",
     "linked_exercise_id": "B1-U03-L03-EX01",
     "rationale_es": "Forma correcta en pasado para expresar responsabilidades obligatorias de un empleo anterior."
    },
    {
     "review_item_id": "REV-B1-U03-06",
     "target_type": "grammar_concept",
     "target_ref": "GRM-B1-05",
     "linked_exercise_id": "B1-U03-L03-EX02",
     "rationale_es": "Estructura adecuada para comunicar un logro puntual superado en el pasado."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000330401'::uuid,
    'B1-U03-L04',
    1,
    'published',
    'Job Description, Cover Letter & Interview Excerpt',
    'Oferta laboral, carta de presentación y entrevista',
    'Analiza una oferta laboral simulada junto con una carta de presentación modelo (264 palabras) para verificar requisitos obligatorios frente a deseables, y examina un fragmento realista de entrevista.',
    22,
    $json${
 "prerequisites": [
  "B1-U03-L03"
 ],
 "learning_objectives": [
  "Distinguir requisitos obligatorios ('must be able to', 'need to') de competencias deseables ('preferred', 'don't need to') en una oferta laboral real simulada.",
  "Evaluar qué requisitos cumple y cuáles no cumple un candidato contrastando la oferta con su carta de presentación.",
  "Identificar fortalezas, un reto resuelto y preguntas pertinentes al entrevistador en un guion de entrevista laboral."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión de oferta, carta de presentación y entrevista.",
  "Formula por escrito dos preguntas formales pertinentes para hacer al reclutador al final de una entrevista."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05",
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "function_tags": [
  "FUN-B1-03"
 ],
 "pronunciation_tags": [
  "PRO-B1-03"
 ],
 "sections": [
  {
   "section_id": "B1-U03-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer una oferta laboral en inglés diferenciando requisitos obligatorios de deseables.",
    "Contrastar los requisitos del puesto con el perfil descrito en una carta de presentación.",
    "Identificar fortalezas, logros pasados y preguntas formales en un fragmento de entrevista."
   ]
  },
  {
   "section_id": "B1-U03-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura profesional: contrasta requisitos con evidencias",
   "body_es": "En ofertas de trabajo en inglés busca dos bloques: 'Required Qualifications' (obligatorio: 'must', 'need to') y 'Preferred / Nice to Have' (deseable: 'a plus', 'don't need to'). Luego verifica cada punto directamente en la carta de presentación del candidato."
  },
  {
   "section_id": "B1-U03-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Oferta de Operations Coordinator y carta de presentación de Camila",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "B1",
    "level_rationale": "Texto conectado profesional de 264 palabras (oferta laboral + carta de presentación modelo) que integra presente perfecto vs. pasado simple, modales de obligación/capacidad y léxico laboral B1.",
    "word_count": 264,
    "new_vocabulary_count": 4,
    "comprehension_objectives": [
     "Diferenciar requisitos obligatorios de habilidades preferibles en una oferta laboral.",
     "Comprobar qué requisitos cumple la candidata y cuál aún está desarrollando."
    ]
   },
   "passage_title_en": "Job Posting: Operations Coordinator & Candidate Cover Letter",
   "passage_en": "Job Posting — Operations Coordinator (Remote, Full-Time) at Meridian Mobility\nMeridian Mobility is looking for a detail-oriented Operations Coordinator to support regional logistics.\nRequired Qualifications:\n- At least three years of experience in logistics or operations.\n- Candidates must be able to coordinate remote teams across time zones and meet tight deadlines.\n- Strong problem-solving and clear written English.\nPreferred Qualifications:\n- Experience with automated warehouse software is a plus, though applicants don't need to hold a master's degree.\nCompensation: Competitive annual salary, health benefits, and 15 days of paid vacation.\n\nCover Letter Excerpt — Camila Reyes\nDear Hiring Manager,\nI am writing to apply for the Operations Coordinator position at Meridian Mobility. After earning my degree in industrial engineering in 2019, I began my career as a logistics intern in Bogota. Since 2021, I have worked as an operations specialist at Pacific Freight, where I have managed daily shipments for four Latin American markets.\n\nIn my previous project last autumn, our team had to reorganize supplier routes after a port delay. Although we couldn't expand the transport budget, I coordinated daily calls with local drivers and was able to implement a new tracking spreadsheet that cut late deliveries by twenty percent. I have not used automated warehouse software yet, so I recently enrolled in an online course and will be able to apply those tools within two months. I have attached my resume and look forward to discussing how I can contribute to your team.\n\nSincerely,\nCamila Reyes",
   "glossary_es": [
    {
     "en": "detail-oriented",
     "es": "detallista / minucioso"
    },
    {
     "en": "shipments",
     "es": "envíos / embarques"
    },
    {
     "en": "a plus",
     "es": "una ventaja adicional (no obligatoria)"
    },
    {
     "en": "enrolled in",
     "es": "se inscribió en"
    }
   ]
  },
  {
   "section_id": "B1-U03-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de fragmento de entrevista laboral (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la vista de texto, lee este fragmento en voz alta marcando el desplazamiento de acento en familias léxicas profesionales (PRO-B1-03). En la fase de audio se añadirá la grabación neural clara (~135 palabras/minuto).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 135,
    "speakers": [
     "Interviewer (male, US)",
     "Camila (female, international clear)"
    ]
   },
   "transcript_en": "Interviewer: Thanks for joining us today, Camila. To start, what would you say is one of your main strengths?\nCamila: One of my main strengths is practical problem-solving under pressure. I stay calm, communicate clearly, and take responsibility for solutions.\nInterviewer: Great. Your cover letter mentioned a port delay last autumn. What did you have to do first?\nCamila: First, I had to contact all regional suppliers and prioritize urgent shipments. We couldn't increase the budget, so we implemented a shared tracking sheet and updated clients twice a day.\nInterviewer: That's very clear. Before we wrap up, do you have any questions for me?\nCamila: Yes, thank you. Could you tell me more about the team structure and what training new coordinators receive in their first ninety days?",
   "pronunciation_reading_cue_es": "Practica en voz alta el desplazamiento de acento (PRO-B1-03): 'REsponsible / responsiBIlity', 'COMmunicate / communiCAtion' y 'MANage / MANagement'."
  },
  {
   "section_id": "B1-U03-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Comprensión de la oferta laboral, la carta y la entrevista",
   "exercises": [
    {
     "exercise_id": "B1-U03-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde contrastando la oferta laboral con la carta de presentación de Camila.",
     "prompt": "¿Qué requisito preferible ('Preferred Qualification') aún NO ha usado Camila, pero ya está aprendiendo?",
     "options": [
      {
       "id": "a",
       "text": "Three years of experience in operations."
      },
      {
       "id": "b",
       "text": "Automated warehouse software."
      },
      {
       "id": "c",
       "text": "Clear written English."
      },
      {
       "id": "d",
       "text": "A university degree in engineering."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-02"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según el guion de la entrevista laboral.",
     "prompt": "¿Qué pregunta formula Camila al entrevistador al final de la conversación?",
     "options": [
      {
       "id": "a",
       "text": "Whether she can work only four days a week."
      },
      {
       "id": "b",
       "text": "How soon she will get a pay rise."
      },
      {
       "id": "c",
       "text": "About the team structure and the training during the first ninety days."
      },
      {
       "id": "d",
       "text": "Why the previous coordinator left the company."
      }
     ],
     "skill_tags": [
      "reading",
      "listening_script_prepared"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según la oferta laboral de Meridian Mobility.",
     "prompt": "Applicants must hold a master's degree to apply for the Operations Coordinator position.",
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
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera o Falsa según la carta de presentación de Camila.",
     "prompt": "During the port delay last autumn, Camila's team was able to reduce late deliveries by twenty percent without increasing the transport budget.",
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
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada dato de la oferta o la carta con la cifra o periodo exacto que aparece en el texto.",
     "prompt": "Relaciona cada elemento con su dato exacto:",
     "left_items": [
      {
       "id": "L1",
       "text": "Minimum operations experience required"
      },
      {
       "id": "L2",
       "text": "Annual paid vacation offered"
      },
      {
       "id": "L3",
       "text": "Year Camila started at Pacific Freight"
      },
      {
       "id": "L4",
       "text": "Reduction in late deliveries achieved"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "15 days"
      },
      {
       "id": "R2",
       "text": "twenty percent"
      },
      {
       "id": "R3",
       "text": "at least three years"
      },
      {
       "id": "R4",
       "text": "2021"
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L04-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde según el guion de la entrevista: ¿cuántas veces al día actualizó el equipo de Camila a los clientes?",
     "prompt": "Escribe la expresión de frecuencia exacta del diálogo (3 palabras):",
     "stimulus": "Camila says they updated clients ___ ___ ___.",
     "input_hint_es": "Expresión de frecuencia en inglés (dos veces al día).",
     "skill_tags": [
      "reading",
      "listening_script_prepared"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U03-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: prepara tus preguntas para el entrevistador",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Imagina que estás al final de una entrevista en inglés para un puesto de tu interés. Escribe 2 preguntas formales pertinentes usando estructuras como 'Could you tell me more about…?' o 'What skills ought a new hire to focus on in the first ninety days?'.",
   "required_elements_es": [
    "Dos preguntas completas en registro profesional y cortés.",
    "Al menos una pregunta sobre el equipo, responsabilidades o formación inicial.",
    "Vocabulario laboral pertinente de B1-U03."
   ],
   "model_response_en": "1. Could you tell me more about how the regional teams coordinate on weekly deadlines?\n2. What key priorities would the selected candidate need to focus on during the first three months?",
   "model_response_es": "1. ¿Podría contarme más sobre cómo se coordinan los equipos regionales con los plazos semanales?\n2. ¿En qué prioridades clave tendría que enfocarse el candidato seleccionado durante los primeros tres meses?",
   "self_assessment_checklist_es": [
    "¿Usé un registro profesional y cortés adecuado para una entrevista?",
    "¿Mis preguntas demuestran interés genuino en el puesto y el equipo?",
    "¿Verifiqué el orden correcto de las palabras en cada pregunta?"
   ]
  },
  {
   "section_id": "B1-U03-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Al leer una oferta laboral distingue 'Required' ('must be able to', 'need to') de 'Preferred' ('a plus', 'don't need to').",
    "En una carta de presentación convincente, respalda cada competencia con un resultado concreto y medible.",
    "Cerrar una entrevista con preguntas inteligentes sobre el equipo y los primeros 90 días proyecta profesionalismo."
   ],
   "reflection_prompt_es": "¿Qué estrategia de Camila al abordar una habilidad que aún no domina ('I recently enrolled in an online course and will be able to…') podrías aplicar en tu propia entrevista?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U03-07",
     "target_type": "reading_strategy",
     "target_ref": "GRM-B1-05",
     "linked_exercise_id": "B1-U03-L04-EX03",
     "rationale_es": "Diferenciar requisitos obligatorios de cualificaciones no exigidas en una oferta de empleo."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000330501'::uuid,
    'B1-U03-L05',
    1,
    'published',
    'Integration: Professional Interview, US/UK Variants & Cover Letter',
    'Integración: entrevista profesional, variantes US/UK y carta de postulación',
    'Integra todos los recursos de B1-U03: modalidades laborales (intern, freelance, benefits, work-life balance), variantes US/UK profesionales, desplazamiento de acento en familias léxicas y redacción de un correo o carta de postulación.',
    22,
    $json${
 "prerequisites": [
  "B1-U03-L04"
 ],
 "learning_objectives": [
  "Dominar equivalentes US/UK del ámbito laboral (resume/CV, raise/pay rise, vacation/annual leave, intern/trainee).",
  "Aplicar el desplazamiento de acento en familias léxicas profesionales (REsponsible/responsiBIlity, MANage/MANagement, COMmunicate/communiCAtion).",
  "Redactar un borrador estructurado de correo de postulación o perfil profesional (140–180 palabras) y ensayar oralmente tres respuestas clásicas de entrevista."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de la Unidad B1-U03.",
  "Redacta un borrador de carta/correo de postulación cumpliendo los 5 criterios de la rúbrica de autoevaluación."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-05",
  "GRM-B1-01",
  "GRM-B1-02",
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "function_tags": [
  "FUN-B1-03"
 ],
 "pronunciation_tags": [
  "PRO-B1-03"
 ],
 "sections": [
  {
   "section_id": "B1-U03-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Reconocer y usar equivalentes US/UK frecuentes en entornos laborales internacionales.",
    "Hablar con naturalidad de modalidades de empleo, beneficios y equilibrio laboral-personal.",
    "Integrar tiempos verbales y modales de B1-U03 en un correo de postulación y una práctica de entrevista."
   ]
  },
  {
   "section_id": "B1-U03-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Modalidades de trabajo, prestaciones y equilibrio",
   "vocab_refs": [
    "VOC-B1-03-13",
    "VOC-B1-03-14",
    "VOC-B1-03-15",
    "VOC-B1-03-16"
   ],
   "pronunciation_tip_es": "Refuerza el patrón de desplazamiento de acento (PRO-B1-03): REsponsible → responsiBIlity; COMmunicate → communiCAtion; eCOnomy → ecoNOmic; MANage → MANagement."
  },
  {
   "section_id": "B1-U03-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Equivalentes US/UK laborales y lista de verificación de errores",
   "blocks": [
    {
     "subtitle_es": "1. Equivalentes US (base del curso) vs. UK en trabajo y carrera",
     "body_es": "resume (US) = CV (UK) · raise (US) = pay rise (UK) · vacation (US) = annual leave (UK) · intern (US) = trainee (UK). Si postulas a una empresa en el Reino Unido o Europa, verás las formas UK con mucha frecuencia."
    },
    {
     "subtitle_es": "2. Cuatro errores frecuentes que ya dominas evitar en B1-U03",
     "body_es": "(1) 'career' = trayectoria profesional; 'degree' = carrera universitaria. (2) 'will be able to' (jamás '*will can'). (3) 'had to' para obligaciones pasadas (jamás '*musted'). (4) 'apply for a job' (jamás '*apply to a job')."
    }
   ]
  },
  {
   "section_id": "B1-U03-L05-S04",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: consulta de condiciones antes de aceptar una oferta",
   "context_es": "Mateo conversa con una reclutadora internacional tras recibir una oferta laboral para confirmar beneficios y proyección.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Recruiter",
     "en": "Congratulations, Mateo. We were very impressed by how you coordinated the client migration last year.",
     "es": "Felicitaciones, Mateo. Nos impresionó mucho cómo coordinaste la migración de clientes el año pasado."
    },
    {
     "speaker": "Mateo",
     "en": "Thank you! I've been working in freelance operations for three years, and I'm excited to join a permanent team where I can grow.",
     "es": "¡Gracias! He estado trabajando en operaciones independientes durante tres años y me entusiasma unirme a un equipo permanente donde pueda crecer."
    },
    {
     "speaker": "Recruiter",
     "en": "You'll be able to mentor our new summer intern and take responsibility for regional reporting.",
     "es": "Podrás orientar a nuestro nuevo pasante de verano y asumir responsabilidad por los reportes regionales."
    },
    {
     "speaker": "Mateo",
     "en": "That sounds great. Could you confirm how the health benefits and paid vacation work during the first year?",
     "es": "Suena muy bien. ¿Podría confirmar cómo funcionan las prestaciones de salud y las vacaciones pagadas durante el primer año?"
    },
    {
     "speaker": "Recruiter",
     "en": "Of course. Health benefits start on day one, and we strongly value work-life balance, so you don't need to wait six months to request vacation days.",
     "es": "Por supuesto. Las prestaciones médicas comienzan desde el primer día y valoramos mucho el equilibrio entre vida laboral y personal, así que no necesitas esperar seis meses para pedir días de vacaciones."
    }
   ],
   "guided_observation_es": "Observa el tono profesional equilibrado: Mateo combina pasado simple ('coordinated'), presente perfecto ('I've been working'), futuro de capacidad ('You'll be able to') y una pregunta cortés ('Could you confirm…?')."
  },
  {
   "section_id": "B1-U03-L05-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de la Unidad B1-U03",
   "exercises": [
    {
     "exercise_id": "B1-U03-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la pregunta más apropiada y natural para formular al entrevistador.",
     "prompt": "Al final de una entrevista quieres conocer mejor cómo funciona el equipo. ¿Qué opción es la más adecuada?",
     "options": [
      {
       "id": "a",
       "text": "Tell me now how your team works."
      },
      {
       "id": "b",
       "text": "Could you tell me more about the team structure?"
      },
      {
       "id": "c",
       "text": "Do you can tell me about the team structure?"
      },
      {
       "id": "d",
       "text": "Could you to tell me more about the team structure?"
      }
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "grammar"
     ],
     "grammar_tags": [
      "GRM-B1-05"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el adjetivo que describe trabajar de forma independiente por cuenta propia.",
     "prompt": "Escribe 1 palabra en inglés:",
     "stimulus": "Before joining the agency, Javier worked as a ___ translator for five years.",
     "input_hint_es": "Adjetivo para trabajador independiente / autónomo.",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar una fortaleza clave en una entrevista.",
     "prompt": "Construye la frase de entrevista correctamente:",
     "tokens": [
      "problem-solving.",
      "is",
      "strengths",
      "main",
      "my",
      "of",
      "One"
     ],
     "skill_tags": [
      "grammar",
      "spoken_production_guided"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el falso amigo sustituyendo 'career' por el término correcto para estudios universitarios.",
     "prompt": "Reescribe la oración completa corrigiendo el falso amigo:",
     "stimulus": "I completed my university career in economics in 2020.",
     "input_hint_es": "Reescribe la oración completa reemplazando solo el sustantivo incorrecto.",
     "skill_tags": [
      "vocabulary",
      "writing"
     ],
     "grammar_tags": [
      "GRM-B1-01"
     ],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada término laboral estadounidense (US) con su equivalente británico (UK).",
     "prompt": "Relaciona la variante US con su equivalente UK:",
     "left_items": [
      {
       "id": "L1",
       "text": "resume"
      },
      {
       "id": "L2",
       "text": "raise"
      },
      {
       "id": "L3",
       "text": "vacation"
      },
      {
       "id": "L4",
       "text": "intern"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "annual leave"
      },
      {
       "id": "R2",
       "text": "CV"
      },
      {
       "id": "R3",
       "text": "trainee"
      },
      {
       "id": "R4",
       "text": "pay rise"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "B1-U03-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Completa la expresión de tres palabras para el equilibrio entre vida laboral y personal.",
     "prompt": "Escribe la expresión completa con guion:",
     "stimulus": "Flexible schedules help employees maintain a healthy ___.",
     "input_hint_es": "Expresión compuesta de la unidad (work-...).",
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-B1-03"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "B1-U03-L05-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: correo de postulación y ensayo de entrevista",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 140–180 palabras): Redacta un correo o borrador de carta de presentación en registro semiformal/formal para postular a un puesto real o simulado de tu área. Combina presente perfecto (experiencia acumulada) y pasado simple (logro concreto), incluye al menos dos estructuras modales de B1-U03 ('had to', 'was able to', 'will be able to', 'need to') y evita el falso amigo 'career'.\nParte B (Práctica oral autoguiada): Responde en voz alta durante 90 segundos a las tres preguntas clásicas de entrevista: (1) Tell me about yourself, (2) Describe a challenge you solved, (3) Where do you see yourself in two years?",
   "required_elements_es": [
    "Saludo formal y motivo claro de postulación ('I am writing to apply for…').",
    "Combinación coherente de presente perfecto (experiencia vigente) y pasado simple (proyecto cerrado).",
    "Al menos dos modales o semimodales de B1-U03 ('had to', 'was able to', 'will be able to', 'need to', 'ought to').",
    "Al menos cuatro términos o verbos de acción laboral de B1-U03 ('resume', 'coordinate', 'implement', 'problem-solving', 'leadership').",
    "Cierre formal adecuado ('I have attached my resume…', 'Sincerely,')."
   ],
   "model_response_en": "Dear Hiring Manager,\n\nI am writing to apply for the Project Coordinator position at Horizon Digital. After earning my degree in communications in 2018, I began my career as a freelance content specialist and have worked in digital operations for the past four years.\n\nIn my previous role, I had to coordinate remote contributors across three countries and ensure that our team met tight weekly deadlines. Last spring, when we faced a sudden software transition, we couldn't pause client deliveries. I led short training sessions and was able to implement a shared workflow that reduced reporting errors by twenty-five percent.\n\nOne of my main strengths is practical problem-solving combined with clear communication. Because I have already managed cross-functional schedules, I will be able to contribute quickly while continuing to grow with your team. I have attached my resume for your review and would welcome the opportunity to discuss how my experience fits your needs.\n\nSincerely,\nDiego Herrera",
   "model_response_es": "Estimado responsable de contratación:\n\nLe escribo para postular al puesto de Coordinador de Proyectos en Horizon Digital. Tras obtener mi título en comunicación en 2018, comencé mi trayectoria profesional como especialista independiente de contenidos y he trabajado en operaciones digitales durante los últimos cuatro años.\n\nEn mi puesto anterior tuve que coordinar colaboradores remotos en tres países y asegurar que nuestro equipo cumpliera plazos semanales ajustados. La primavera pasada, cuando enfrentamos una transición repentina de software, no podíamos pausar las entregas a clientes. Dirigí sesiones breves de capacitación y logré implementar un flujo de trabajo compartido que redujo los errores de reporte en un veinticinco por ciento.\n\nUna de mis principales fortalezas es la resolución práctica de problemas combinada con una comunicación clara. Como ya he gestionado cronogramas interdisciplinarios, podré aportar con rapidez mientras sigo creciendo con su equipo. Adjunto mi currículum para su revisión y agradecería la oportunidad de conversar sobre cómo mi experiencia se ajusta a sus necesidades.\n\nAtentamente,\nDiego Herrera",
   "rubric_self_assessment": [
    {
     "criterion_es": "Contraste presente perfecto vs. pasado simple",
     "check_es": "Usé presente perfecto para experiencia acumulada y pasado simple para logros o fechas cerradas."
    },
    {
     "criterion_es": "Precisión en modales profesionales",
     "check_es": "Incluí al menos dos estructuras de B1-U03 ('had to', 'was able to', 'will be able to', 'need to') sin errores."
    },
    {
     "criterion_es": "Léxico laboral y ausencia de falsos amigos",
     "check_es": "Usé verbos de acción precisos ('coordinate', 'implement') y diferencié correctamente 'degree' de 'career'."
    },
    {
     "criterion_es": "Registro y estructura de carta/correo",
     "check_es": "Mantuve registro profesional (140–180 palabras) con saludo, cuerpo con evidencia y cierre formal."
    },
    {
     "criterion_es": "Práctica oral de entrevista y acentuación",
     "check_es": "Ensayé en voz alta las 3 preguntas cuidando acentos clave ('responsiBIlity', 'communiCAtion', 'MANagement')."
    }
   ]
  },
  {
   "section_id": "B1-U03-L05-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de la Unidad B1-U03 y siguiente paso",
   "summary_points_es": [
    "Ya puedes presentar tu trayectoria y logros laborales combinando presente perfecto, pasado simple y modales profesionales en presente, pasado y futuro.",
    "Antes de avanzar a B1-U04, realiza la Evaluación de Unidad B1-U03 (10 ítems objetivos + tarea productiva autoevaluada).",
    "Los conceptos clave y cualquier ítem fallado pasan automáticamente a tu Centro de Repaso determinista."
   ],
   "reflection_prompt_es": "¿Qué recurso de B1-U03 te da mayor seguridad para una entrevista en inglés: 'was able to', los verbos de acción o tus preguntas para el entrevistador?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-B1-U03-08",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-B1-03-01",
     "linked_exercise_id": "B1-U03-L05-EX05",
     "rationale_es": "Reconocimiento de equivalentes profesionales clave entre inglés estadounidense y británico."
    },
    {
     "review_item_id": "REV-B1-U03-09",
     "target_type": "functional_phrase",
     "target_ref": "VOC-B1-03-03",
     "linked_exercise_id": "B1-U03-L05-EX01",
     "rationale_es": "Formulación cortés y formal de preguntas al entrevistador al cierre de una entrevista laboral."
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
  and l.unit_id = 'B1-U03'
  and l.current_published_version_id is null;

-- 3. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('B1-U03-L01-EX01', 'B1-U03-L01', 1),
  ('B1-U03-L01-EX02', 'B1-U03-L01', 2),
  ('B1-U03-L01-EX03', 'B1-U03-L01', 3),
  ('B1-U03-L01-EX04', 'B1-U03-L01', 4),
  ('B1-U03-L01-EX05', 'B1-U03-L01', 5),
  ('B1-U03-L01-EX06', 'B1-U03-L01', 6),
  ('B1-U03-L02-EX01', 'B1-U03-L02', 1),
  ('B1-U03-L02-EX02', 'B1-U03-L02', 2),
  ('B1-U03-L02-EX03', 'B1-U03-L02', 3),
  ('B1-U03-L02-EX04', 'B1-U03-L02', 4),
  ('B1-U03-L02-EX05', 'B1-U03-L02', 5),
  ('B1-U03-L02-EX06', 'B1-U03-L02', 6),
  ('B1-U03-L03-EX01', 'B1-U03-L03', 1),
  ('B1-U03-L03-EX02', 'B1-U03-L03', 2),
  ('B1-U03-L03-EX03', 'B1-U03-L03', 3),
  ('B1-U03-L03-EX04', 'B1-U03-L03', 4),
  ('B1-U03-L03-EX05', 'B1-U03-L03', 5),
  ('B1-U03-L03-EX06', 'B1-U03-L03', 6),
  ('B1-U03-L04-EX01', 'B1-U03-L04', 1),
  ('B1-U03-L04-EX02', 'B1-U03-L04', 2),
  ('B1-U03-L04-EX03', 'B1-U03-L04', 3),
  ('B1-U03-L04-EX04', 'B1-U03-L04', 4),
  ('B1-U03-L04-EX05', 'B1-U03-L04', 5),
  ('B1-U03-L04-EX06', 'B1-U03-L04', 6),
  ('B1-U03-L05-EX01', 'B1-U03-L05', 1),
  ('B1-U03-L05-EX02', 'B1-U03-L05', 2),
  ('B1-U03-L05-EX03', 'B1-U03-L05', 3),
  ('B1-U03-L05-EX04', 'B1-U03-L05', 4),
  ('B1-U03-L05-EX05', 'B1-U03-L05', 5),
  ('B1-U03-L05-EX06', 'B1-U03-L05', 6)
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
    '20000000-0000-4000-8000-000000330101'::uuid,
    'B1-U03-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U03-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la palabra correcta para evitar el falso amigo 'career'.",
 "prompt": "After finishing her university ___ in accounting, Nora started working at an audit firm.",
 "options": [
  {
   "id": "a",
   "text": "career"
  },
  {
   "id": "b",
   "text": "degree"
  },
  {
   "id": "c",
   "text": "candidate"
  },
  {
   "id": "d",
   "text": "resume"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330102'::uuid,
    'B1-U03-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U03-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Selecciona el tiempo verbal adecuado para un hecho cerrado en un año específico.",
 "prompt": "In 2021, Tomas ___ a regional logistics team in Santiago.",
 "options": [
  {
   "id": "a",
   "text": "has joined"
  },
  {
   "id": "b",
   "text": "joined"
  },
  {
   "id": "c",
   "text": "have joined"
  },
  {
   "id": "d",
   "text": "joins"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330103'::uuid,
    'B1-U03-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la preposición fija que sigue al verbo 'apply' al postular a un puesto.",
 "prompt": "Escribe 1 palabra (preposición en inglés):",
 "stimulus": "Daniel decided to apply ___ the project coordinator position.",
 "input_hint_es": "Preposición fija tras 'apply' para un puesto.",
 "skill_tags": [
  "vocabulary",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330104'::uuid,
    'B1-U03-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'for' o 'since' para indicar un punto exacto de inicio.",
 "prompt": "Escribe 1 palabra ('for' o 'since'):",
 "stimulus": "Paula has worked in digital marketing ___ 2020.",
 "input_hint_es": "Preposición usada antes de un año exacto.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330105'::uuid,
    'B1-U03-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U03-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar experiencia laboral continua en logística.",
 "prompt": "Construye la oración en presente perfecto:",
 "tokens": [
  "years.",
  "four",
  "for",
  "logistics",
  "in",
  "worked",
  "have",
  "I"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330106'::uuid,
    'B1-U03-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L01' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U03-L01-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada término profesional con su definición precisa.",
 "prompt": "Relaciona cada concepto de búsqueda de empleo con su descripción:",
 "left_items": [
  {
   "id": "L1",
   "text": "resume"
  },
  {
   "id": "L2",
   "text": "cover letter"
  },
  {
   "id": "L3",
   "text": "candidate"
  },
  {
   "id": "L4",
   "text": "career"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "a person who applies for a job"
  },
  {
   "id": "R2",
   "text": "a document explaining why you fit a specific role"
  },
  {
   "id": "R3",
   "text": "a person's long-term professional path"
  },
  {
   "id": "R4",
   "text": "a concise summary of work history and skills"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "reading"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000330201'::uuid,
    'B1-U03-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U03-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la opción gramaticalmente correcta para expresar capacidad en el futuro.",
 "prompt": "After completing the training next month, Sofia ___ manage client budgets independently.",
 "options": [
  {
   "id": "a",
   "text": "will can"
  },
  {
   "id": "b",
   "text": "will able to"
  },
  {
   "id": "c",
   "text": "will be able to"
  },
  {
   "id": "d",
   "text": "is will able to"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05",
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330202'::uuid,
    'B1-U03-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa el consejo formal usando el semimodal 'ought to' (2 palabras).",
 "prompt": "Escribe 2 palabras para completar la recomendación profesional:",
 "stimulus": "Before negotiating a raise, you ___ ___ summarize your measurable achievements.",
 "input_hint_es": "Semimodal semiformal equivalente a 'should' (2 palabras).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330203'::uuid,
    'B1-U03-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma negativa en presente de 'need to' para tercera persona singular.",
 "prompt": "Escribe 3 palabras (ausencia de necesidad para 'he'):",
 "stimulus": "Because the team works remotely, Marco ___ ___ ___ commute to headquarters every day.",
 "input_hint_es": "Negativo contraído de 'need to' para 'he' (3 palabras).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330204'::uuid,
    'B1-U03-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U03-L02-EX04",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar un requisito de capacidad en una oferta laboral.",
 "prompt": "Construye la oración sobre requisitos del puesto:",
 "tokens": [
  "deadlines.",
  "tight",
  "meet",
  "to",
  "able",
  "be",
  "must",
  "Candidates"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330205'::uuid,
    'B1-U03-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U03-L02-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error modal sustituyendo '*will can' por la estructura correcta en futuro.",
 "prompt": "Reescribe la oración completa sin errores:",
 "stimulus": "Next year, we will can expand our remote team.",
 "input_hint_es": "Reescribe la oración completa usando 'be able to'.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330206'::uuid,
    'B1-U03-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L02' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U03-L02-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe el sustantivo de 1 palabra que significa 'ascenso laboral'.",
 "prompt": "Completa la oración con 1 palabra en inglés:",
 "stimulus": "After three years of strong results, Elena earned a ___ to senior analyst.",
 "input_hint_es": "Sustantivo en inglés para ascenso laboral.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330301'::uuid,
    'B1-U03-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U03-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta para expresar una obligación en un puesto anterior.",
 "prompt": "In my previous role, I ___ prepare weekly financial reports every Friday.",
 "options": [
  {
   "id": "a",
   "text": "musted"
  },
  {
   "id": "b",
   "text": "had to"
  },
  {
   "id": "c",
   "text": "must to"
  },
  {
   "id": "d",
   "text": "have to"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330302'::uuid,
    'B1-U03-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U03-L03-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Selecciona la opción más natural para un logro puntual concreto en el pasado.",
 "prompt": "The budget was very tight, yet our team ___ implement the new onboarding system ahead of schedule.",
 "options": [
  {
   "id": "a",
   "text": "was able to"
  },
  {
   "id": "b",
   "text": "can"
  },
  {
   "id": "c",
   "text": "able to"
  },
  {
   "id": "d",
   "text": "must be able to"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330303'::uuid,
    'B1-U03-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la forma negativa en pasado de 'have to' (3 palabras).",
 "prompt": "Escribe 3 palabras para indicar que no fue necesario:",
 "stimulus": "Because the client approved the draft early, we ___ ___ ___ work over the weekend.",
 "input_hint_es": "Negativo en pasado simple de 'have to' (3 palabras).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330304'::uuid,
    'B1-U03-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L03-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el verbo de acción laboral que significa 'coordinar'.",
 "prompt": "Escribe 1 verbo en forma base:",
 "stimulus": "As project lead, Elena had to ___ schedules between designers and engineers.",
 "input_hint_es": "Verbo en inglés para coordinar.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330305'::uuid,
    'B1-U03-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U03-L03-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para describir una limitación inicial superada en el trabajo.",
 "prompt": "Construye la oración en pasado negativo:",
 "tokens": [
  "alone.",
  "system",
  "the",
  "fix",
  "couldn't",
  "I"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330306'::uuid,
    'B1-U03-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L03' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U03-L03-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada verbo de acción o competencia con el complemento laboral más natural.",
 "prompt": "Relaciona cada elemento con su colocación profesional:",
 "left_items": [
  {
   "id": "L1",
   "text": "coordinate"
  },
  {
   "id": "L2",
   "text": "implement"
  },
  {
   "id": "L3",
   "text": "demonstrate strong"
  },
  {
   "id": "L4",
   "text": "meet"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "tight deadlines"
  },
  {
   "id": "R2",
   "text": "a new tracking workflow"
  },
  {
   "id": "R3",
   "text": "three regional teams"
  },
  {
   "id": "R4",
   "text": "leadership and problem-solving"
  }
 ],
 "skill_tags": [
  "vocabulary",
  "reading"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000330401'::uuid,
    'B1-U03-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "B1-U03-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde contrastando la oferta laboral con la carta de presentación de Camila.",
 "prompt": "¿Qué requisito preferible ('Preferred Qualification') aún NO ha usado Camila, pero ya está aprendiendo?",
 "options": [
  {
   "id": "a",
   "text": "Three years of experience in operations."
  },
  {
   "id": "b",
   "text": "Automated warehouse software."
  },
  {
   "id": "c",
   "text": "Clear written English."
  },
  {
   "id": "d",
   "text": "A university degree in engineering."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330402'::uuid,
    'B1-U03-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "B1-U03-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según el guion de la entrevista laboral.",
 "prompt": "¿Qué pregunta formula Camila al entrevistador al final de la conversación?",
 "options": [
  {
   "id": "a",
   "text": "Whether she can work only four days a week."
  },
  {
   "id": "b",
   "text": "How soon she will get a pay rise."
  },
  {
   "id": "c",
   "text": "About the team structure and the training during the first ninety days."
  },
  {
   "id": "d",
   "text": "Why the previous coordinator left the company."
  }
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330403'::uuid,
    'B1-U03-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "B1-U03-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según la oferta laboral de Meridian Mobility.",
 "prompt": "Applicants must hold a master's degree to apply for the Operations Coordinator position.",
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
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330404'::uuid,
    'B1-U03-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "B1-U03-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera o Falsa según la carta de presentación de Camila.",
 "prompt": "During the port delay last autumn, Camila's team was able to reduce late deliveries by twenty percent without increasing the transport budget.",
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
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330405'::uuid,
    'B1-U03-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U03-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada dato de la oferta o la carta con la cifra o periodo exacto que aparece en el texto.",
 "prompt": "Relaciona cada elemento con su dato exacto:",
 "left_items": [
  {
   "id": "L1",
   "text": "Minimum operations experience required"
  },
  {
   "id": "L2",
   "text": "Annual paid vacation offered"
  },
  {
   "id": "L3",
   "text": "Year Camila started at Pacific Freight"
  },
  {
   "id": "L4",
   "text": "Reduction in late deliveries achieved"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "15 days"
  },
  {
   "id": "R2",
   "text": "twenty percent"
  },
  {
   "id": "R3",
   "text": "at least three years"
  },
  {
   "id": "R4",
   "text": "2021"
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000330406'::uuid,
    'B1-U03-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L04' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U03-L04-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde según el guion de la entrevista: ¿cuántas veces al día actualizó el equipo de Camila a los clientes?",
 "prompt": "Escribe la expresión de frecuencia exacta del diálogo (3 palabras):",
 "stimulus": "Camila says they updated clients ___ ___ ___.",
 "input_hint_es": "Expresión de frecuencia en inglés (dos veces al día).",
 "skill_tags": [
  "reading",
  "listening_script_prepared"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330501'::uuid,
    'B1-U03-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "B1-U03-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la pregunta más apropiada y natural para formular al entrevistador.",
 "prompt": "Al final de una entrevista quieres conocer mejor cómo funciona el equipo. ¿Qué opción es la más adecuada?",
 "options": [
  {
   "id": "a",
   "text": "Tell me now how your team works."
  },
  {
   "id": "b",
   "text": "Could you tell me more about the team structure?"
  },
  {
   "id": "c",
   "text": "Do you can tell me about the team structure?"
  },
  {
   "id": "d",
   "text": "Could you to tell me more about the team structure?"
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330502'::uuid,
    'B1-U03-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "B1-U03-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el adjetivo que describe trabajar de forma independiente por cuenta propia.",
 "prompt": "Escribe 1 palabra en inglés:",
 "stimulus": "Before joining the agency, Javier worked as a ___ translator for five years.",
 "input_hint_es": "Adjetivo para trabajador independiente / autónomo.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330503'::uuid,
    'B1-U03-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "B1-U03-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar una fortaleza clave en una entrevista.",
 "prompt": "Construye la frase de entrevista correctamente:",
 "tokens": [
  "problem-solving.",
  "is",
  "strengths",
  "main",
  "my",
  "of",
  "One"
 ],
 "skill_tags": [
  "grammar",
  "spoken_production_guided"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330504'::uuid,
    'B1-U03-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "B1-U03-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el falso amigo sustituyendo 'career' por el término correcto para estudios universitarios.",
 "prompt": "Reescribe la oración completa corrigiendo el falso amigo:",
 "stimulus": "I completed my university career in economics in 2020.",
 "input_hint_es": "Reescribe la oración completa reemplazando solo el sustantivo incorrecto.",
 "skill_tags": [
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000330505'::uuid,
    'B1-U03-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "B1-U03-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada término laboral estadounidense (US) con su equivalente británico (UK).",
 "prompt": "Relaciona la variante US con su equivalente UK:",
 "left_items": [
  {
   "id": "L1",
   "text": "resume"
  },
  {
   "id": "L2",
   "text": "raise"
  },
  {
   "id": "L3",
   "text": "vacation"
  },
  {
   "id": "L4",
   "text": "intern"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "annual leave"
  },
  {
   "id": "R2",
   "text": "CV"
  },
  {
   "id": "R3",
   "text": "trainee"
  },
  {
   "id": "R4",
   "text": "pay rise"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000330506'::uuid,
    'B1-U03-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'B1-U03-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "B1-U03-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Completa la expresión de tres palabras para el equilibrio entre vida laboral y personal.",
 "prompt": "Escribe la expresión completa con guion:",
 "stimulus": "Flexible schedules help employees maintain a healthy ___.",
 "input_hint_es": "Expresión compuesta de la unidad (work-...).",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "degree",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Para estudios o título universitario usamos 'degree', no 'career'.",
 "feedback_incorrect_es": "'career' es un falso amigo que significa trayectoria profesional; una carrera o título universitario se dice 'degree'.",
 "feedback_by_distractor": {
  "a": "'career' significa trayectoria profesional a lo largo de la vida, no carrera universitaria ('degree').",
  "c": "'candidate' es una persona que postula a un empleo, no un título universitario.",
  "d": "'resume' es el currículum o hoja de vida, no los estudios universitarios."
 },
 "explanation_es": "Falso amigo clave en B1-U03: university degree (carrera/título) vs. career (trayectoria profesional).",
 "example_en": "She finished her university degree in accounting before starting her career.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "joined",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! Un año cerrado y específico ('In 2021') exige pasado simple: 'joined'.",
 "feedback_incorrect_es": "Cuando mencionamos un año pasado específico ('In 2021'), usamos pasado simple ('joined'), nunca presente perfecto.",
 "feedback_by_distractor": {
  "a": "No usamos presente perfecto ('has joined') con una fecha pasada cerrada como 'In 2021'.",
  "c": "'have joined' es presente perfecto (y además no concuerda con 'Tomas'); con 'In 2021' usa 'joined'.",
  "d": "'joins' está en presente simple y no corresponde a un evento del año 2021."
 },
 "explanation_es": "Marcador de tiempo pasado cerrado ('in 2021', 'last year') → pasado simple.",
 "example_en": "In 2021, Tomas joined a regional logistics team in Santiago.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L01-EX03' and ev.version_number = 1),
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
 "feedback_correct_es": "¡Correcto! La colocación fija es siempre 'apply for a job / position'.",
 "feedback_incorrect_es": "Para postular a un puesto usamos la preposición 'for' ('apply for the position').",
 "common_error_feedback": {
  "to": "Usamos 'apply to' para una empresa o universidad, pero para un puesto concreto es 'apply for'.",
  "at": "Con un puesto de trabajo la preposición fija es 'for' ('apply for')."
 },
 "explanation_es": "Colocación fija: apply for + puesto/empleo; apply to + empresa/institución.",
 "example_en": "Daniel decided to apply for the project coordinator position.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L01-EX04' and ev.version_number = 1),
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
 "feedback_correct_es": "¡Exacto! Con un punto de inicio concreto ('2020') usamos 'since'.",
 "feedback_incorrect_es": "Delante de un año de inicio específico ('2020') usamos 'since' (mientras que 'for' se usa con duración).",
 "common_error_feedback": {
  "for": "'for' se usa con duración ('for four years'); con un año de inicio ('2020') usa 'since'.",
  "from": "En presente perfecto no usamos 'from' para indicar inicio hasta hoy; usa 'since'."
 },
 "explanation_es": "Contraste clave: since + punto de inicio (since 2020) vs. for + duración (for four years).",
 "example_en": "Paula has worked in digital marketing since 2020.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I have worked in logistics for four years.",
 "expected_token_order": [
  "I",
  "have",
  "worked",
  "in",
  "logistics",
  "for",
  "four",
  "years."
 ],
 "accepted_answers": [
  "I have worked in logistics for four years."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Oración impecable en presente perfecto para experiencia vigente.",
 "feedback_incorrect_es": "Orden correcto: 'I have worked' + 'in logistics' + 'for four years.'.",
 "explanation_es": "Experiencia continua: Sujeto + have/has + participio + área + for + duración.",
 "example_en": "I have worked in logistics for four years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R4",
  "L2": "R2",
  "L3": "R1",
  "L4": "R3"
 },
 "feedback_correct_es": "¡Excelente! Dominas el vocabulario esencial de búsqueda de empleo y trayectoria.",
 "feedback_incorrect_es": "Revisa cada pareja: resume → concise summary of work history; cover letter → document explaining why you fit a role; candidate → person who applies; career → long-term professional path.",
 "explanation_es": "Distinguir cada documento y concepto te prepara para procesos de selección en inglés.",
 "example_en": "Every candidate submits a resume and a cover letter.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "will be able to",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! Para expresar capacidad en el futuro usamos 'will be able to'.",
 "feedback_incorrect_es": "'can' no puede combinarse con 'will' ('*will can'); la forma correcta en futuro es 'will be able to'.",
 "feedback_by_distractor": {
  "a": "Nunca combinamos dos modales juntos ('*will can' es agramatical).",
  "b": "Falta el verbo 'be' entre 'will' y 'able to': escribe 'will be able to'.",
  "d": "El orden '*is will able to' es incorrecto; usa 'will be able to'."
 },
 "explanation_es": "Capacidad futura: Sujeto + will be able to + verbo en forma base.",
 "example_en": "Sofia will be able to manage client budgets independently.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "ought to",
 "accepted_answers": [
  "ought to"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'ought to' aporta un tono profesional semiformal para consejos laborales.",
 "feedback_incorrect_es": "El semimodal semiformal equivalente a 'should' de dos palabras es 'ought to'.",
 "common_error_feedback": {
  "ought": "Recuerda que 'ought' siempre lleva 'to' antes del verbo base: 'ought to'.",
  "should to": "'should' nunca lleva 'to'; la expresión de 2 palabras aquí es 'ought to'."
 },
 "explanation_es": "'ought to + forma base' = consejo semiformal (sin omitir 'to').",
 "example_en": "You ought to summarize your measurable achievements before negotiating a raise.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "doesn't need to",
 "accepted_answers": [
  "doesn't need to",
  "does not need to"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Para 'Marco' (he) usamos 'doesn't need to' para indicar ausencia de necesidad.",
 "feedback_incorrect_es": "En tercera persona singular ('Marco'), el negativo de 'need to' es 'doesn't need to' (o 'does not need to').",
 "common_error_feedback": {
  "don't need to": "'Marco' es tercera persona singular (he): usa 'doesn't need to'.",
  "doesn't needs to": "Tras 'doesn't', el verbo vuelve a su forma base 'need' sin '-s'."
 },
 "explanation_es": "Ausencia de necesidad en 3.ª persona singular: he/she/it + doesn't need to + forma base.",
 "example_en": "Marco doesn't need to commute to headquarters every day.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Candidates must be able to meet tight deadlines.",
 "expected_token_order": [
  "Candidates",
  "must",
  "be",
  "able",
  "to",
  "meet",
  "tight",
  "deadlines."
 ],
 "accepted_answers": [
  "Candidates must be able to meet tight deadlines."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Combinaste 'must' + 'be able to' + colocación 'meet tight deadlines'.",
 "feedback_incorrect_es": "Orden exacto: 'Candidates' + 'must be able to' + 'meet tight deadlines.'.",
 "explanation_es": "Después de otro modal ('must') usamos siempre 'be able to' para expresar capacidad requerida.",
 "example_en": "Candidates must be able to meet tight deadlines.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "Next year, we will be able to expand our remote team.",
 "accepted_answers": [
  "Next year, we will be able to expand our remote team.",
  "Next year we will be able to expand our remote team."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Reemplazaste '*will can' por 'will be able to' correctamente.",
 "feedback_incorrect_es": "Sustituye 'will can' por 'will be able to': 'Next year, we will be able to expand our remote team.'.",
 "common_error_feedback": {
  "next year, we will able to expand our remote team": "No olvides incluir 'be' entre 'will' y 'able to': 'will be able to'."
 },
 "explanation_es": "Regla fija: nunca '*will can'; siempre 'will be able to'.",
 "example_en": "Next year, we will be able to expand our remote team.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "promotion",
 "accepted_answers": [
  "promotion"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! 'promotion' es el sustantivo exacto para ascenso laboral.",
 "feedback_incorrect_es": "El término en inglés para ascenso en el trabajo es 'promotion' ('earn/get a promotion').",
 "common_error_feedback": {
  "raise": "'raise' es un aumento salarial; un ascenso de puesto se llama 'promotion'.",
  "ascent": "'ascent' no se usa para ascensos laborales; usa 'promotion'."
 },
 "explanation_es": "Colocación habitual: 'earn / get a promotion to [role]'.",
 "example_en": "Elena earned a promotion to senior analyst.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "had to",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! El pasado de obligación en inglés es siempre 'had to'.",
 "feedback_incorrect_es": "'must' no tiene forma de pasado; para obligaciones en empleos anteriores usamos 'had to'.",
 "feedback_by_distractor": {
  "a": "'*musted' no existe en inglés; el pasado de obligación es 'had to'.",
  "c": "'must' no lleva 'to' y no se usa para obligaciones pasadas.",
  "d": "'have to' está en presente; 'In my previous role' exige pasado ('had to')."
 },
 "explanation_es": "Obligación pasada: Sujeto + had to + forma base.",
 "example_en": "In my previous role, I had to prepare weekly financial reports.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "a",
 "expected_answer": "was able to",
 "accepted_answers": [
  "a"
 ],
 "feedback_correct_es": "¡Muy bien! 'was able to' expresa con precisión un logro puntual superado en el pasado.",
 "feedback_incorrect_es": "Para un logro concreto superado pese a una dificultad en pasado usamos 'was/were able to' ('our team was able to').",
 "feedback_by_distractor": {
  "b": "'can' está en presente y no concuerda con el contexto pasado ('was very tight').",
  "c": "Falta el verbo 'be' en pasado ('was') antes de 'able to'.",
  "d": "'must be able to' expresa requisito presente, no un logro pasado."
 },
 "explanation_es": "Logro puntual en pasado: 'was/were able to + forma base'.",
 "example_en": "Our team was able to implement the new onboarding system ahead of schedule.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "didn't have to",
 "accepted_answers": [
  "didn't have to",
  "did not have to"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'didn't have to' expresa claramente que no fue necesario trabajar el fin de semana.",
 "feedback_incorrect_es": "El negativo en pasado de 'had to' se forma con 'didn't have to' (devolviendo 'had' a 'have').",
 "common_error_feedback": {
  "didn't had to": "Tras 'didn't' usamos la forma base 'have', nunca 'had': escribe 'didn't have to'.",
  "hadn't to": "No usamos '*hadn't to'; el negativo correcto en pasado es 'didn't have to'."
 },
 "explanation_es": "Ausencia de obligación en pasado: didn't have to + forma base.",
 "example_en": "We didn't have to work over the weekend.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "coordinate",
 "accepted_answers": [
  "coordinate"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! 'coordinate' es un verbo de acción laboral clave para organizar equipos o cronogramas.",
 "feedback_incorrect_es": "El verbo en inglés para coordinar es 'coordinate' (con doble 'o').",
 "common_error_feedback": {
  "cordinate": "Se escribe con doble 'o': 'coordinate'."
 },
 "explanation_es": "Verbo de alto valor en entrevistas: 'coordinate schedules / regional teams'.",
 "example_en": "Elena had to coordinate schedules between designers and engineers.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "I couldn't fix the system alone.",
 "expected_token_order": [
  "I",
  "couldn't",
  "fix",
  "the",
  "system",
  "alone."
 ],
 "accepted_answers": [
  "I couldn't fix the system alone."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'I couldn't fix the system alone.' es natural y gramaticalmente exacta.",
 "feedback_incorrect_es": "Orden correcto: 'I' + 'couldn't' + verbo base 'fix' + 'the system' + 'alone.'.",
 "explanation_es": "En negativo pasado, 'couldn't + forma base' sirve tanto para habilidad general como para una situación puntual.",
 "example_en": "I couldn't fix the system alone, so I collaborated with IT.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R2",
  "L3": "R4",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Excelente! Dominas cuatro colocaciones profesionales muy frecuentes en currículums y entrevistas.",
 "feedback_incorrect_es": "Revisa cada pareja: coordinate → three regional teams; implement → a new tracking workflow; demonstrate strong → leadership and problem-solving; meet → tight deadlines.",
 "explanation_es": "Aprender verbos junto con sus sustantivos naturales hace que tu inglés laboral suene fluido y preciso.",
 "example_en": "We implemented a new tracking workflow to meet tight deadlines.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Automated warehouse software.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Cover Letter: \"I have not used automated warehouse software yet, so I recently enrolled in an online course\"",
 "feedback_correct_es": "¡Exacto! Camila reconoce con honestidad que aún no ha usado 'automated warehouse software' y ya está tomando un curso.",
 "feedback_incorrect_es": "Revisa el penúltimo enunciado de la carta de presentación de Camila: allí menciona qué herramienta aún no ha utilizado.",
 "feedback_by_distractor": {
  "a": "Camila sí cumple con la experiencia: trabaja como especialista en operaciones desde 2021.",
  "c": "La carta muestra inglés escrito claro y no indica carencia en esa habilidad.",
  "d": "Camila ya obtuvo su título en ingeniería industrial en 2019."
 },
 "explanation_es": "En cartas de presentación, abordar una brecha deseable explicando cómo la estás cubriendo transmite iniciativa.",
 "example_en": "I have not used automated warehouse software yet, so I recently enrolled in an online course.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "c",
 "expected_answer": "About the team structure and the training during the first ninety days.",
 "accepted_answers": [
  "c"
 ],
 "evidence_span": "Camila: \"Could you tell me more about the team structure and what training new coordinators receive in their first ninety days?\"",
 "feedback_correct_es": "¡Muy bien! Camila pregunta por la estructura del equipo y la capacitación durante los primeros noventa días.",
 "feedback_incorrect_es": "Lee la última intervención de Camila en el guion de la entrevista.",
 "feedback_by_distractor": {
  "a": "Camila no pregunta por trabajar cuatro días a la semana.",
  "b": "No menciona aumentos salariales en esa entrevista.",
  "d": "No pregunta por el coordinador anterior."
 },
 "explanation_es": "Preguntar por estructura del equipo y formación inicial es una práctica recomendada en entrevistas B1.",
 "example_en": "Could you tell me more about the team structure and initial training?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Job Posting: \"though applicants don't need to hold a master's degree.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: la oferta aclara expresamente que los postulantes NO necesitan tener una maestría.",
 "feedback_incorrect_es": "Revisa 'Preferred Qualifications' en la oferta: dice 'applicants don't need to hold a master's degree'.",
 "feedback_by_distractor": {
  "true": "Es falso: la oferta señala explícitamente 'applicants don't need to hold a master's degree'."
 },
 "explanation_es": "Distinguir 'must' (obligatorio) de 'don't need to' (no obligatorio) evita descartarse erróneamente de una oferta.",
 "example_en": "Applicants don't need to hold a master's degree.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Cover Letter: \"Although we couldn't expand the transport budget, I coordinated daily calls with local drivers and was able to implement a new tracking spreadsheet that cut late deliveries by twenty percent.\"",
 "feedback_correct_es": "¡Correcto! Es Verdadero: lograron reducir en 20 % las entregas tardías sin ampliar el presupuesto de transporte.",
 "feedback_incorrect_es": "Revisa el segundo párrafo de la carta: 'Although we couldn't expand the transport budget... cut late deliveries by twenty percent.'",
 "feedback_by_distractor": {
  "false": "Es verdadero: la carta confirma ambas cosas (sin ampliar el presupuesto y reducción del 20 % en retrasos)."
 },
 "explanation_es": "La cláusula concesiva con 'Although' destaca el mérito del logro bajo una restricción real.",
 "example_en": "They cut late deliveries by twenty percent without expanding the budget.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "evidence_span": "Job Posting: \"At least three years of experience... 15 days of paid vacation.\" | Cover Letter: \"Since 2021, I have worked... at Pacific Freight... cut late deliveries by twenty percent.\"",
 "feedback_correct_es": "¡Excelente! Verificaste cada cifra y fecha clave en ambos documentos profesionales.",
 "feedback_incorrect_es": "Comprueba cada dato: minimum experience → at least three years; paid vacation → 15 days; Pacific Freight start → 2021; reduction in late deliveries → twenty percent.",
 "explanation_es": "Cruzar cifras entre la oferta y el perfil del candidato es una estrategia esencial de lectura B1.",
 "example_en": "The role requires at least three years of experience and offers 15 days of paid vacation.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "twice a day",
 "accepted_answers": [
  "twice a day",
  "two times a day"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "evidence_span": "Camila: \"so we implemented a shared tracking sheet and updated clients twice a day.\"",
 "feedback_correct_es": "¡Correcto! Camila explica que actualizaron a los clientes dos veces al día ('twice a day').",
 "feedback_incorrect_es": "Revisa la segunda respuesta de Camila en el guion de entrevista: 'updated clients twice a day'.",
 "common_error_feedback": {
  "once a day": "El guion indica dos veces al día: 'twice a day'.",
  "every day": "El guion especifica la frecuencia exacta: 'twice a day'."
 },
 "explanation_es": "Identificar frecuencias concretas en respuestas de entrevista respalda el rigor del relato profesional.",
 "example_en": "We updated clients twice a day during the port delay.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "Could you tell me more about the team structure?",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! 'Could you tell me more about…?' es una fórmula cortés, formal y gramaticalmente impecable.",
 "feedback_incorrect_es": "En entrevistas usamos 'Could you + forma base' (sin 'to' ni 'Do') para preguntar con cortesía profesional.",
 "feedback_by_distractor": {
  "a": "'Tell me now…' suena brusco e imperativo para una entrevista laboral.",
  "c": "Nunca combinamos 'Do' con 'can' ('*Do you can' es incorrecto).",
  "d": "Nunca añadimos 'to' después de 'Could' ('*Could you to tell' es incorrecto)."
 },
 "explanation_es": "Fórmula imprescindible de entrevista: 'Could you tell me more about [topic]?'.",
 "example_en": "Could you tell me more about the team structure?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "freelance",
 "accepted_answers": [
  "freelance"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! 'freelance' describe el trabajo independiente por proyectos.",
 "feedback_incorrect_es": "El adjetivo estándar en inglés para trabajador independiente o autónomo es 'freelance'.",
 "common_error_feedback": {
  "freelancer": "Delante del sustantivo 'translator' usamos el adjetivo 'freelance' ('a freelance translator').",
  "free lance": "Se escribe unido en una sola palabra: 'freelance'."
 },
 "explanation_es": "'a freelance translator / designer' (adjetivo) vs. 'work as a freelancer' (sustantivo).",
 "example_en": "Javier worked as a freelance translator for five years.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "One of my main strengths is problem-solving.",
 "expected_token_order": [
  "One",
  "of",
  "my",
  "main",
  "strengths",
  "is",
  "problem-solving."
 ],
 "accepted_answers": [
  "One of my main strengths is problem-solving."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'One of my main strengths is…' es una apertura clásica y clara para entrevistas.",
 "feedback_incorrect_es": "Orden exacto: 'One of my main strengths' (plural tras 'one of') + 'is' (singular por 'One') + 'problem-solving.'.",
 "explanation_es": "Recuerda la concordancia: 'One of my main strengths' (sustantivo plural) + 'is' (verbo singular).",
 "example_en": "One of my main strengths is problem-solving.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "I completed my university degree in economics in 2020.",
 "accepted_answers": [
  "I completed my university degree in economics in 2020."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Corregiste el falso amigo cambiando 'career' por 'degree'.",
 "feedback_incorrect_es": "Reemplaza 'career' por 'degree': 'I completed my university degree in economics in 2020.'.",
 "common_error_feedback": {
  "i completed my university career in economics in 2020": "Debes sustituir el falso amigo 'career' por 'degree'."
 },
 "explanation_es": "Estudios universitarios = 'university degree'; trayectoria laboral = 'career'.",
 "example_en": "I completed my university degree in economics in 2020.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R2",
  "L2": "R4",
  "L3": "R1",
  "L4": "R3"
 },
 "feedback_correct_es": "¡Excelente! Dominas las cuatro equivalencias laborales clave entre inglés US y UK.",
 "feedback_incorrect_es": "Revisa cada par US → UK: resume → CV; raise → pay rise; vacation → annual leave; intern → trainee.",
 "explanation_es": "Conocer ambos registros léxicos facilita leer ofertas tanto en Norteamérica como en Europa.",
 "example_en": "In the US you send a resume and request vacation; in the UK you send a CV and request annual leave.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'B1-U03-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "work-life balance",
 "accepted_answers": [
  "work-life balance",
  "work life balance"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! 'work-life balance' es la expresión estándar para el equilibrio entre trabajo y vida personal.",
 "feedback_incorrect_es": "La expresión completa es 'work-life balance'.",
 "common_error_feedback": {
  "work balance": "Incluye ambos polos del equilibrio: 'work-life balance'."
 },
 "explanation_es": "Colocación frecuente en cultura organizacional: 'maintain a healthy work-life balance'.",
 "example_en": "Flexible schedules help employees maintain a healthy work-life balance.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 4. Prerrequisitos intra-unidad (4 enlaces; B1-U03-L01 se desbloquea al aprobar la evaluación de la unidad anterior)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('B1-U03-L02', 'B1-U03-L01'),
  ('B1-U03-L03', 'B1-U03-L02'),
  ('B1-U03-L04', 'B1-U03-L03'),
  ('B1-U03-L05', 'B1-U03-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 5. Banco de Smart Review de B1-U03 (9 ítems publicados)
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
    'REV-B1-U03-01',
    'B1-U03',
    'B1-U03-L01',
    'vocabulary_item',
    'VOC-B1-03-04',
    'B1-U03-L01-EX01',
    'Falsos amigos entre carrera y estudios',
    'Distinción precisa entre trayectoria profesional y estudios universitarios para evitar un falso amigo frecuente.',
    'published'
  ),
  (
    'REV-B1-U03-02',
    'B1-U03',
    'B1-U03-L01',
    'grammar_concept',
    'GRM-B1-01',
    'B1-U03-L01-EX02',
    'Tiempo verbal con años específicos en CV',
    'Selección del tiempo verbal adecuado cuando se indica un año pasado específico en una trayectoria laboral.',
    'published'
  ),
  (
    'REV-B1-U03-03',
    'B1-U03',
    'B1-U03-L02',
    'grammar_concept',
    'GRM-B1-05',
    'B1-U03-L02-EX01',
    'Expresar capacidad en futuro',
    'Expresión correcta de capacidad en futuro evitando combinar dos modales.',
    'published'
  ),
  (
    'REV-B1-U03-04',
    'B1-U03',
    'B1-U03-L02',
    'grammar_concept',
    'GRM-B1-05',
    'B1-U03-L02-EX02',
    'Recomendaciones profesionales semiformales',
    'Semimodal semiformal para formular recomendaciones profesionales.',
    'published'
  ),
  (
    'REV-B1-U03-05',
    'B1-U03',
    'B1-U03-L03',
    'grammar_concept',
    'GRM-B1-05',
    'B1-U03-L03-EX01',
    'Obligaciones laborales en el pasado',
    'Forma correcta en pasado para expresar responsabilidades obligatorias de un empleo anterior.',
    'published'
  ),
  (
    'REV-B1-U03-06',
    'B1-U03',
    'B1-U03-L03',
    'grammar_concept',
    'GRM-B1-05',
    'B1-U03-L03-EX02',
    'Comunicar logros superados en el pasado',
    'Estructura adecuada para comunicar un logro puntual superado en el pasado.',
    'published'
  ),
  (
    'REV-B1-U03-07',
    'B1-U03',
    'B1-U03-L04',
    'lesson_objective',
    'GRM-B1-05',
    'B1-U03-L04-EX03',
    'Requisitos obligatorios y opcionales en ofertas',
    'Diferenciar requisitos obligatorios de cualificaciones no exigidas en una oferta de empleo.',
    'published'
  ),
  (
    'REV-B1-U03-08',
    'B1-U03',
    'B1-U03-L05',
    'vocabulary_item',
    'VOC-B1-03-01',
    'B1-U03-L05-EX05',
    'Equivalentes US y UK en el ámbito laboral',
    'Reconocimiento de equivalentes profesionales clave entre inglés estadounidense y británico.',
    'published'
  ),
  (
    'REV-B1-U03-09',
    'B1-U03',
    'B1-U03-L05',
    'functional_phrase',
    'VOC-B1-03-03',
    'B1-U03-L05-EX01',
    'Preguntas corteses al cierre de entrevistas',
    'Formulación cortés y formal de preguntas al entrevistador al cierre de una entrevista laboral.',
    'published'
  )
on conflict (id) do nothing;

-- 6. Evaluación de unidad B1-U03-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'B1-U03-ASSESS',
  'B1-U03',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000330101'::uuid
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
      '30000000-0000-4000-8000-000000330101'::uuid,
      'B1-U03-ASSESS',
      1,
      'draft',
      'Unit Assessment B1-U03 — Work & Career',
      'Evaluación de Unidad B1-U03 — Trabajo y trayectoria profesional',
      80,
      14,
      $json${
 "outcomes_assessed": [
  "B1-U03-OUT-01",
  "B1-U03-OUT-02",
  "B1-U03-OUT-03",
  "B1-U03-OUT-04"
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
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora de documentos laborales y precisión gramatical/léxica de B1-U03 mediante ítems objetivos. La tarea de escritura incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "Job Opportunity: Customer Success Specialist at Northstar Cloud",
 "passage_en": "Northstar Cloud is hiring a Customer Success Specialist for its hybrid office in Austin.\nRequired Skills: Candidates need to have at least two years of client-facing experience and must be able to resolve technical questions clearly in English and Spanish. Strong time management and teamwork are essential.\nGood to Know: Applicants don't need to hold a computer science degree, though experience with CRM dashboards is a plus. In the first sixty days, new specialists complete structured product training and shadow a senior team member.\nPackage: Competitive annual salary, health benefits, 15 days of paid vacation, and flexible Fridays to support work-life balance.",
 "word_count": 105
}$json$::jsonb,
      $json${
 "task_id": "B1-U03-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "B1-U03-OUT-01",
  "B1-U03-OUT-02",
  "B1-U03-OUT-03",
  "B1-U03-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta un borrador de correo de postulación o perfil profesional de 140–180 palabras en registro semiformal/formal para el puesto de Northstar Cloud (o un puesto de tu sector). Combina presente perfecto y pasado simple, usa al menos dos estructuras de B1-U03 ('had to', 'was able to', 'will be able to', 'need to') e incluye una pregunta cortés al reclutador.",
 "model_answer_en": "Dear Hiring Team,\n\nI am writing to apply for the Customer Success Specialist position at Northstar Cloud. After completing my degree in business systems in 2019, I began my career in technical support and have worked with bilingual corporate clients for four years.\n\nIn my previous role, I had to resolve complex account questions in both English and Spanish while meeting tight daily deadlines. Last year, when our support volume doubled, we couldn't hire extra staff immediately. I coordinated a new FAQ library with the product team and was able to reduce repeated tickets by twenty-two percent.\n\nI do not have a computer science degree, yet I have used CRM dashboards extensively and will be able to adapt quickly to your onboarding process. I have attached my resume and cover letter. Could you tell me more about the team structure during the first sixty days?\n\nSincerely,\nLucia Paredes",
 "self_assessment_rubric_es": [
  "Combinación precisa de presente perfecto (experiencia vigente) y pasado simple (logro en etapa cerrada).",
  "Uso correcto de al menos dos modales/semimodales de B1-U03 ('had to', 'was able to', 'will be able to', 'need to').",
  "Vocabulario laboral adecuado sin confundir el falso amigo 'career' con 'degree'.",
  "Extensión adecuada (140–180 palabras), registro profesional y pregunta cortés de cierre."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems públicos de B1-U03-ASSESS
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
        '40000000-0000-4000-8000-000000330101'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q01',
        1,
        'multiple_choice',
        'B1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "B1-U03-OUT-02",
 "instruction_es": "Elige la opción gramaticalmente correcta para expresar capacidad en el futuro.",
 "prompt": "Once you finish the onboarding workshop, you ___ manage enterprise accounts independently.",
 "options": [
  {
   "id": "a",
   "text": "will can"
  },
  {
   "id": "b",
   "text": "will be able to"
  },
  {
   "id": "c",
   "text": "will able to"
  },
  {
   "id": "d",
   "text": "are able to will"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05",
  "GRM-B1-03"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330102'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q02',
        2,
        'multiple_choice',
        'B1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "B1-U03-OUT-02",
 "instruction_es": "Selecciona la forma correcta para expresar una obligación en un empleo anterior.",
 "prompt": "In my last position, I ___ submit monthly budget forecasts to the finance director.",
 "options": [
  {
   "id": "a",
   "text": "musted"
  },
  {
   "id": "b",
   "text": "must to"
  },
  {
   "id": "c",
   "text": "had to"
  },
  {
   "id": "d",
   "text": "have to"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330103'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q03',
        3,
        'multiple_choice',
        'B1-U03-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "B1-U03-OUT-01",
 "instruction_es": "Elige la oración completamente correcta que evita el falso amigo 'career'.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "He finished his university career in biology and has worked in research since 2021."
  },
  {
   "id": "b",
   "text": "He finished his university degree in biology and has worked in research since 2021."
  },
  {
   "id": "c",
   "text": "He has finished his university degree in biology in 2021."
  },
  {
   "id": "d",
   "text": "He finished his university degree in biology and worked in research since 2021."
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-B1-01",
  "GRM-B1-02"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330104'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'B1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U03-OUT-02",
 "instruction_es": "Completa con el semimodal de consejo profesional semiformal (2 palabras).",
 "prompt": "Escribe 2 palabras para completar la recomendación:",
 "stimulus": "Candidates ___ ___ research the company's products before the interview.",
 "input_hint_es": "Semimodal equivalente a 'should' (2 palabras).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330105'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'B1-U03-OUT-01',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U03-OUT-01",
 "instruction_es": "Completa con la preposición fija usada con 'apply' para postular a un empleo.",
 "prompt": "Escribe 1 palabra (preposición en inglés):",
 "stimulus": "She updated her resume to apply ___ the operations manager role.",
 "input_hint_es": "Preposición fija tras 'apply'.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330106'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'B1-U03-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "B1-U03-OUT-03",
 "instruction_es": "Completa con el término estadounidense (US) para el documento que resume tu experiencia laboral.",
 "prompt": "Escribe 1 palabra en inglés (base US):",
 "stimulus": "Please attach your updated ___ and cover letter as PDF files.",
 "input_hint_es": "Equivalente US de 'CV'.",
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330107'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q07',
        7,
        'word_ordering',
        'B1-U03-OUT-03',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "B1-U03-OUT-03",
 "instruction_es": "Ordena las palabras para formular una pregunta cortés en una entrevista.",
 "prompt": "Construye la pregunta formal al reclutador:",
 "tokens": [
  "structure?",
  "team",
  "the",
  "about",
  "more",
  "me",
  "tell",
  "you",
  "Could"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330108'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q08',
        8,
        'word_ordering',
        'B1-U03-OUT-02',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "B1-U03-OUT-02",
 "instruction_es": "Ordena las palabras para describir un logro puntual implementado por un equipo.",
 "prompt": "Construye la oración sobre un logro pasado:",
 "tokens": [
  "system.",
  "new",
  "a",
  "implement",
  "to",
  "able",
  "were",
  "We"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330109'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q09',
        9,
        'reading_comprehension',
        'B1-U03-OUT-04',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "B1-U03-OUT-04",
 "instruction_es": "Responde según el texto 'Job Opportunity: Customer Success Specialist at Northstar Cloud'.",
 "prompt": "¿Qué reciben los nuevos especialistas durante los primeros sesenta días en Northstar Cloud?",
 "options": [
  {
   "id": "a",
   "text": "An automatic promotion to senior manager."
  },
  {
   "id": "b",
   "text": "Structured product training and the chance to shadow a senior team member."
  },
  {
   "id": "c",
   "text": "A fully remote international transfer."
  },
  {
   "id": "d",
   "text": "A mandatory computer science course."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-B1-01"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330110'::uuid,
        '30000000-0000-4000-8000-000000330101'::uuid,
        'B1-U03-ASSESS-Q10',
        10,
        'true_false',
        'B1-U03-OUT-04',
        1,
        $json${
 "exercise_id": "B1-U03-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "B1-U03-OUT-04",
 "instruction_es": "Responde Verdadero o Falso según el texto 'Job Opportunity: Customer Success Specialist at Northstar Cloud'.",
 "prompt": "Applicants must have a computer science degree to be considered for this position.",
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
  "GRM-B1-05"
 ],
 "vocabulary_tags": [
  "VOC-B1-03"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      )
    ;

    -- Insertar las 10 claves aisladas de B1-U03-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000330101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "will be able to",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! En futuro expresamos capacidad con 'will be able to'.",
 "feedback_incorrect_es": "Nunca combinamos 'will' y 'can'; usa siempre 'will be able to'.",
 "feedback_by_distractor": {
  "a": "'*will can' es agramatical en inglés.",
  "c": "Falta el verbo 'be' antes de 'able to'.",
  "d": "El orden de palabras es incorrecto; el auxiliar 'will' va primero: 'will be able to'."
 },
 "explanation_es": "Capacidad futura: 'you will be able to manage enterprise accounts'.",
 "example_en": "Once you finish the workshop, you will be able to manage enterprise accounts.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "had to",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! Para una obligación en un puesto anterior usamos 'had to'.",
 "feedback_incorrect_es": "'must' no tiene pasado; el pasado de obligación es siempre 'had to'.",
 "feedback_by_distractor": {
  "a": "'*musted' no existe en inglés.",
  "b": "'must' no lleva 'to' y no expresa obligación pasada.",
  "d": "'have to' está en presente; 'In my last position' exige pasado ('had to')."
 },
 "explanation_es": "Pasado de obligación laboral: 'I had to submit monthly budget forecasts.'.",
 "example_en": "In my last position, I had to submit monthly budget forecasts.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "He finished his university degree in biology and has worked in research since 2021.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Excelente! Usa 'degree' (no 'career'), pasado simple para el hito cerrado y presente perfecto con 'since 2021'.",
 "feedback_incorrect_es": "Verifica dos puntos: 'university degree' (no 'career') y 'has worked ... since 2021' (presente perfecto).",
 "feedback_by_distractor": {
  "a": "Usa el falso amigo 'university career' en lugar de 'university degree'.",
  "c": "Combina presente perfecto ('has finished') con una fecha cerrada ('in 2021'), lo cual es incorrecto.",
  "d": "Usa pasado simple ('worked') con 'since 2021', donde corresponde presente perfecto ('has worked')."
 },
 "explanation_es": "Combinación modelo B1: 'finished his degree' (hito pasado) + 'has worked since 2021' (actividad vigente).",
 "example_en": "He finished his university degree in biology and has worked in research since 2021.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "ought to",
 "accepted_answers": [
  "ought to"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'ought to' expresa una recomendación profesional en registro semiformal.",
 "feedback_incorrect_es": "La expresión de dos palabras equivalente a 'should' es 'ought to'.",
 "common_error_feedback": {
  "ought": "Recuerda incluir 'to': 'ought to'.",
  "should to": "'should' no lleva 'to'; el semimodal de dos palabras es 'ought to'."
 },
 "explanation_es": "Consejo profesional: 'Candidates ought to research the company's products.'.",
 "example_en": "Candidates ought to research the company's products before the interview.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330105'::uuid,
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
 "feedback_correct_es": "¡Exacto! Para postular a un puesto usamos siempre 'apply for'.",
 "feedback_incorrect_es": "La preposición fija delante de un puesto laboral tras 'apply' es 'for'.",
 "common_error_feedback": {
  "to": "'apply to' se usa para una empresa o universidad; para un puesto específico di 'apply for'."
 },
 "explanation_es": "Colocación fija: 'apply for the operations manager role'.",
 "example_en": "She updated her resume to apply for the operations manager role.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "resume",
 "accepted_answers": [
  "resume",
  "résumé"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'resume' es el término estándar en inglés estadounidense (US); en UK se usa 'CV'.",
 "feedback_incorrect_es": "El término base estadounidense para currículum es 'resume'.",
 "common_error_feedback": {
  "cv": "'CV' es la variante británica; aquí el enunciado solicita la forma US: 'resume'."
 },
 "explanation_es": "Equivalencia clave: resume (US) = CV (UK).",
 "example_en": "Please attach your updated resume and cover letter as PDF files.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Could you tell me more about the team structure?",
 "expected_token_order": [
  "Could",
  "you",
  "tell",
  "me",
  "more",
  "about",
  "the",
  "team",
  "structure?"
 ],
 "accepted_answers": [
  "Could you tell me more about the team structure?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Pregunta formal y muy natural para el cierre de una entrevista.",
 "feedback_incorrect_es": "Orden exacto: 'Could you tell me more about the team structure?'.",
 "explanation_es": "Estructura cortés de entrevista: Could you tell me more about + tema?",
 "example_en": "Could you tell me more about the team structure?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "We were able to implement a new system.",
 "expected_token_order": [
  "We",
  "were",
  "able",
  "to",
  "implement",
  "a",
  "new",
  "system."
 ],
 "accepted_answers": [
  "We were able to implement a new system."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Comunicas un logro concreto pasado con 'were able to + implement'.",
 "feedback_incorrect_es": "Orden exacto: 'We' + 'were able to' + 'implement' + 'a new system.'.",
 "explanation_es": "Logro laboral puntual en pasado: 'We were able to implement a new system.'.",
 "example_en": "We were able to implement a new system in six weeks.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Structured product training and the chance to shadow a senior team member.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "\"In the first sixty days, new specialists complete structured product training and shadow a senior team member.\"",
 "feedback_correct_es": "¡Exacto! Durante los primeros sesenta días reciben formación estructurada de producto y acompañan a un miembro sénior.",
 "feedback_incorrect_es": "Revisa la oración que comienza con 'In the first sixty days' en la descripción del puesto.",
 "feedback_by_distractor": {
  "a": "El texto no menciona ningún ascenso automático en los primeros sesenta días.",
  "c": "El puesto es híbrido en Austin, no un traslado internacional remoto.",
  "d": "El título en ciencias de la computación ni siquiera es obligatorio, ni se exige un curso de esa materia."
 },
 "explanation_es": "'shadow a senior team member' significa acompañar y observar el trabajo diario de un colega con experiencia.",
 "example_en": "New specialists complete structured product training and shadow a senior team member.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000330110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "\"Applicants don't need to hold a computer science degree, though experience with CRM dashboards is a plus.\"",
 "feedback_correct_es": "¡Correcto! Es Falso: el anuncio indica expresamente que los postulantes NO necesitan tener un título en ciencias de la computación.",
 "feedback_incorrect_es": "Lee el bloque 'Good to Know': 'Applicants don't need to hold a computer science degree'.",
 "feedback_by_distractor": {
  "true": "Es falso: el texto aclara explícitamente 'Applicants don't need to hold a computer science degree'."
 },
 "explanation_es": "'don't need to hold a ... degree' expresa claramente que ese título no es requisito obligatorio.",
 "example_en": "Applicants don't need to hold a computer science degree.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      )
    ;

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000330101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000330101'::uuid
where id = 'B1-U03-ASSESS'
  and current_published_version_id is null;
