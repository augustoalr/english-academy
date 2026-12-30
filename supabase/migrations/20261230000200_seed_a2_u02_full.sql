-- T-36: Semilla completa e idempotente de A2-U02 (nivel A2, 5 lecciones, 30 ejercicios, 4 prerrequisitos, 9 review_items y A2-U02-ASSESS)
-- Fuente de verdad curricular: docs/curriculum/pilot_A2_U02.json
-- Depende de T-04 (catálogo curricular e inmutabilidad), T-09 (review_items), T-14 (8 tipos de ejercicio), T-15 (lesson_prerequisites), T-17 (unit_assessments) y T-18 (niveles A2/B1).
-- Nota: 100 % idempotente (ON CONFLICT DO NOTHING, UPDATE WHERE current_published_version_id IS NULL y bloque DO $seed$ para evaluación). Sin cambios DDL ni políticas RLS.
--
-- Plan de vuelta atrás (rollback seguro para A2-U02):
--   ADVERTENCIA: si ya existen intentos, progreso o repasos de estudiantes reales sobre A2-U02 o A2-U02-ASSESS,
--   NO borrar filas (FK ON DELETE RESTRICT y triggers de inmutabilidad); hacer backup previo y retirar el contenido
--   marcando las versiones en 'retired' (transición permitida published -> retired con retired_at = now()) y cambiando
--   status = 'retired' en public.unit_assessments, public.review_items, public.lessons y public.units.
--   Si NO existe tráfico de usuarios y se revierte antes de publicar a estudiantes, restaurar desde el backup previo a la migración.

-- 1. Unidad A2-U02 (4 objetivos, 16 ítems de vocabulario)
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
  'A2-U02',
  'A2',
  2,
  'Travel & Holidays',
  'Viajes y vacaciones',
  'Aprende a planificar un viaje, usar preposiciones de transporte y desplazamiento (by train, on foot, get on/off, arrive in/at), relatar viajes pasados con verbos irregulares clave, expresar planes con be going to y resolver trámites habituales en hoteles, estaciones y aeropuertos.',
  $json$[
 {
  "id": "A2-U02-OUT-01",
  "statement_en": "Describe a past trip and ask practical details about transport, accommodation, and activities using an expanded range of past simple travel verbs.",
  "statement_es": "Describir un viaje pasado y preguntar detalles prácticos sobre transporte, alojamiento y actividades usando un rango ampliado de verbos en pasado simple."
 },
 {
  "id": "A2-U02-OUT-02",
  "statement_en": "Express basic travel plans and intentions using be going to in affirmative, negative, and question forms.",
  "statement_es": "Expresar intenciones y planes de viaje básicos usando be going to en afirmativo, negativo e interrogativo."
 },
 {
  "id": "A2-U02-OUT-03",
  "statement_en": "Use transport and movement prepositions accurately (by train, on foot, get on/off, get into/out of, arrive in/at).",
  "statement_es": "Usar correctamente preposiciones de transporte y desplazamiento (by train, on foot, get on/off, get into/out of, arrive in/at)."
 },
 {
  "id": "A2-U02-OUT-04",
  "statement_en": "Handle routine travel transactions including hotel check-in, buying tickets, checking schedules, and reading short travel itineraries.",
  "statement_es": "Gestionar interacciones cotidianas de viaje como el registro en un hotel, compra de boletos, consulta de horarios y lectura de itinerarios breves."
 }
]$json$::jsonb,
  $json$[
 {
  "vocab_id": "VOC-A2-02-01",
  "lemma": "flight",
  "part_of_speech": "noun",
  "meaning_es": "vuelo",
  "example_en": "How long does the flight to Lisbon take?",
  "example_translation_es": "¿Cuánto dura el vuelo a Lisboa?",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L01",
  "topic_tags": [
   "transport",
   "airport"
  ],
  "register": "neutral",
  "us_form": "flight",
  "uk_form": null,
  "pronunciation_hint": "/flaɪt/ — la combinación 'gh' es completamente muda.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-02",
  "lemma": "boarding pass",
  "part_of_speech": "noun_phrase",
  "meaning_es": "pase de abordar / tarjeta de embarque",
  "example_en": "Please show your passport and boarding pass at Gate 14.",
  "example_translation_es": "Por favor muestre su pasaporte y pase de abordar en la puerta 14.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L01",
  "topic_tags": [
   "airport",
   "documents"
  ],
  "register": "neutral",
  "us_form": "boarding pass",
  "uk_form": null,
  "pronunciation_hint": "/ˈbɔːrdɪŋ pæs/ — acento fuerte en BOARD-ing.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-03",
  "lemma": "round-trip ticket",
  "part_of_speech": "noun_phrase",
  "meaning_es": "boleto de ida y vuelta",
  "example_en": "I would like a round-trip ticket to Boston, please.",
  "example_translation_es": "Quisiera un boleto de ida y vuelta a Boston, por favor.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L01",
  "topic_tags": [
   "transport",
   "tickets"
  ],
  "register": "neutral",
  "us_form": "round-trip ticket",
  "uk_form": "return ticket",
  "pronunciation_hint": "'round-trip' /ˌraʊnd ˈtrɪp/ (US); 'return ticket' /rɪˈtɜːrn ˈtɪkɪt/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-04",
  "lemma": "one-way ticket",
  "part_of_speech": "noun_phrase",
  "meaning_es": "boleto solo de ida",
  "example_en": "Do you need a one-way ticket or a round-trip ticket?",
  "example_translation_es": "¿Necesita un boleto solo de ida o de ida y vuelta?",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L01",
  "topic_tags": [
   "transport",
   "tickets"
  ],
  "register": "neutral",
  "us_form": "one-way ticket",
  "uk_form": "single ticket",
  "pronunciation_hint": "'one-way' /ˌwʌn ˈweɪ/ (US); 'single ticket' /ˈsɪŋɡəl ˈtɪkɪt/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-02-05",
  "lemma": "rental car",
  "part_of_speech": "noun_phrase",
  "meaning_es": "auto de alquiler / coche rentado",
  "example_en": "We picked up a rental car near the airport terminal.",
  "example_translation_es": "Recogimos un auto de alquiler cerca de la terminal del aeropuerto.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L01",
  "topic_tags": [
   "transport"
  ],
  "register": "neutral",
  "us_form": "rental car",
  "uk_form": "hire car",
  "pronunciation_hint": "'rental' /ˈrentəl/ (US); 'hire car' /ˈhaɪə kɑː/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-02-06",
  "lemma": "vacation",
  "part_of_speech": "noun",
  "meaning_es": "vacaciones",
  "example_en": "We took a two-week vacation in Portugal last autumn.",
  "example_translation_es": "Tomamos unas vacaciones de dos semanas en Portugal el otoño pasado.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L02",
  "topic_tags": [
   "holidays"
  ],
  "register": "neutral",
  "us_form": "vacation",
  "uk_form": "holiday",
  "pronunciation_hint": "'vacation' /veɪˈkeɪʃən/ (US); 'holiday' /ˈhɒlɪdeɪ/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-07",
  "lemma": "baggage",
  "part_of_speech": "noun",
  "meaning_es": "equipaje (sustantivo incontable en inglés)",
  "example_en": "Our baggage arrived twenty minutes after the plane landed.",
  "example_translation_es": "Nuestro equipaje llegó veinte minutos después de que aterrizó el avión.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L02",
  "topic_tags": [
   "airport",
   "travel_items"
  ],
  "register": "neutral",
  "us_form": "baggage",
  "uk_form": "luggage",
  "pronunciation_hint": "'baggage' /ˈbæɡɪdʒ/ (US) y 'luggage' /ˈlʌɡɪdʒ/ (UK) son incontables: nunca llevan '-s'.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-08",
  "lemma": "passport",
  "part_of_speech": "noun",
  "meaning_es": "pasaporte",
  "example_en": "She checked her passport before she left for the airport.",
  "example_translation_es": "Ella revisó su pasaporte antes de salir hacia el aeropuerto.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L02",
  "topic_tags": [
   "documents",
   "airport"
  ],
  "register": "neutral",
  "us_form": "passport",
  "uk_form": null,
  "pronunciation_hint": "/ˈpæspɔːrt/ — acento principal en PASS-port.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-09",
  "lemma": "go sightseeing",
  "part_of_speech": "collocation",
  "meaning_es": "hacer turismo / recorrer sitios de interés",
  "example_en": "We went sightseeing in the historic district on Saturday morning.",
  "example_translation_es": "Hicimos turismo en el centro histórico el sábado por la mañana.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L02",
  "topic_tags": [
   "holidays",
   "activities"
  ],
  "register": "neutral",
  "us_form": "go sightseeing",
  "uk_form": null,
  "pronunciation_hint": "/ɡoʊ ˈsaɪtsiːɪŋ/ — la 'gh' en 'sight' es muda.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-10",
  "lemma": "itinerary",
  "part_of_speech": "noun",
  "meaning_es": "itinerario de viaje",
  "example_en": "Let's review our three-day itinerary before we book the train.",
  "example_translation_es": "Revisemos nuestro itinerario de tres días antes de reservar el tren.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L03",
  "topic_tags": [
   "planning",
   "documents"
  ],
  "register": "neutral",
  "us_form": "itinerary",
  "uk_form": null,
  "pronunciation_hint": "/aɪˈtɪnəreri/ — acento en la segunda sílaba (i-TIN-er-ar-y).",
  "audio_asset_id": null,
  "review_priority": "medium"
 },
 {
  "vocab_id": "VOC-A2-02-11",
  "lemma": "downtown",
  "part_of_speech": "noun",
  "meaning_es": "centro de la ciudad",
  "example_en": "We're going to stay near downtown so we can walk everywhere.",
  "example_translation_es": "Vamos a hospedarnos cerca del centro para poder caminar a todas partes.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L03",
  "topic_tags": [
   "accommodation",
   "places"
  ],
  "register": "neutral",
  "us_form": "downtown",
  "uk_form": "city centre",
  "pronunciation_hint": "'downtown' /ˌdaʊnˈtaʊn/ (US); 'city centre' /ˌsɪti ˈsentə/ (UK).",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-12",
  "lemma": "book a hotel",
  "part_of_speech": "collocation",
  "meaning_es": "reservar un hotel",
  "example_en": "Are you going to book a hotel close to the main station?",
  "example_translation_es": "¿Vas a reservar un hotel cerca de la estación principal?",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L03",
  "topic_tags": [
   "accommodation",
   "planning"
  ],
  "register": "neutral",
  "us_form": "book a hotel",
  "uk_form": null,
  "pronunciation_hint": "'book' /bʊk/ como verbo significa reservar; 'hotel' /hoʊˈtel/ lleva acento al final.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-13",
  "lemma": "reservation",
  "part_of_speech": "noun",
  "meaning_es": "reserva / reservación",
  "example_en": "I have a reservation under the name Morales for three nights.",
  "example_translation_es": "Tengo una reserva a nombre de Morales por tres noches.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L05",
  "topic_tags": [
   "accommodation"
  ],
  "register": "neutral",
  "us_form": "reservation",
  "uk_form": null,
  "pronunciation_hint": "/ˌrezərˈveɪʃən/ — acento en -VA-tion.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-14",
  "lemma": "check-in",
  "part_of_speech": "noun",
  "meaning_es": "registro de entrada (hotel o aeropuerto)",
  "example_en": "Hotel check-in starts at three o'clock in the afternoon.",
  "example_translation_es": "El registro de entrada del hotel comienza a las tres de la tarde.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L05",
  "topic_tags": [
   "accommodation",
   "airport"
  ],
  "register": "neutral",
  "us_form": "check-in",
  "uk_form": null,
  "pronunciation_hint": "/ˈtʃek ɪn/ — enlace consonante-vocal fluido: check_in.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-15",
  "lemma": "check-out",
  "part_of_speech": "noun",
  "meaning_es": "salida / entrega de la habitación del hotel",
  "example_en": "What time is check-out tomorrow morning?",
  "example_translation_es": "¿A qué hora es la salida mañana por la mañana?",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L05",
  "topic_tags": [
   "accommodation"
  ],
  "register": "neutral",
  "us_form": "check-out",
  "uk_form": null,
  "pronunciation_hint": "/ˈtʃek aʊt/ — enlace fluido entre 'k' y 'aʊ': check_out.",
  "audio_asset_id": null,
  "review_priority": "high"
 },
 {
  "vocab_id": "VOC-A2-02-16",
  "lemma": "carry-on bag",
  "part_of_speech": "noun_phrase",
  "meaning_es": "equipaje de mano (maleta de cabina)",
  "example_en": "Each passenger can bring one carry-on bag on the plane.",
  "example_translation_es": "Cada pasajero puede llevar una maleta de mano en el avión.",
  "level": "A2",
  "unit_id": "A2-U02",
  "introduced_at": "A2-U02-L05",
  "topic_tags": [
   "airport",
   "travel_items"
  ],
  "register": "neutral",
  "us_form": "carry-on bag",
  "uk_form": "hand luggage",
  "pronunciation_hint": "'carry-on' /ˈkæri ɑːn/ (US); 'hand luggage' /hænd ˈlʌɡɪdʒ/ (UK).",
  "audio_asset_id": null,
  "review_priority": "medium"
 }
]$json$::jsonb,
  'published'
)
on conflict (id) do nothing;

-- 2. Lecciones A2-U02-L01..L05 y versiones inmutables v1 (published)
insert into public.lessons (id, unit_id, sort_order, current_published_version_id, status)
values
  ('A2-U02-L01', 'A2-U02', 1, null, 'published'),
  ('A2-U02-L02', 'A2-U02', 2, null, 'published'),
  ('A2-U02-L03', 'A2-U02', 3, null, 'published'),
  ('A2-U02-L04', 'A2-U02', 4, null, 'published'),
  ('A2-U02-L05', 'A2-U02', 5, null, 'published')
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
    '10000000-0000-4000-8000-000000220101'::uuid,
    'A2-U02-L01',
    1,
    'published',
    'Transport & Travel Prepositions',
    'Transporte y preposiciones de viaje',
    'Aprende a hablar de medios de transporte y boletos (US/UK) y domina las preposiciones clave de desplazamiento: by plane/train, on foot, get on/off, get into/out of y arrive in/at.',
    18,
    $json${
 "prerequisites": [],
 "learning_objectives": [
  "Usar correctamente 'by + medio de transporte' (sin artículo) frente a 'on foot' para desplazarse a pie.",
  "Diferenciar 'get on / get off' (transporte amplio como tren, autobús, avión) de 'get into / get out of' (auto o taxi).",
  "Distinguir 'arrive in' (ciudad o país) de 'arrive at' (aeropuerto, estación u hotel) y evitar 'to' antes de 'home'."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios sobre preposiciones de transporte y desplazamiento.",
  "Redacta 4 oraciones describiendo cómo se traslada a un destino usando al menos tres estructuras de transporte."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "function_tags": [
  "FUN-A2-02"
 ],
 "pronunciation_tags": [
  "PRO-A2-02"
 ],
 "sections": [
  {
   "section_id": "A2-U02-L01-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Nombrar medios de transporte y tipos de boletos en inglés US con sus equivalentes UK.",
    "Usar 'by train / by plane' y 'on foot' sin caer en traducciones literales del español.",
    "Elegir con precisión entre 'get on/off', 'get into/out of' y 'arrive in/at'."
   ]
  },
  {
   "section_id": "A2-U02-L01-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: organizar los traslados de un viaje internacional",
   "body_es": "Cuando viajas por trabajo o vacaciones, las preposiciones cambian por completo la naturalidad de tu inglés. En español decimos 'en tren', 'a pie' o 'llegar a Madrid', pero en inglés cada tipo de transporte y cada tipo de lugar exige una preposición específica."
  },
  {
   "section_id": "A2-U02-L01-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Transporte y boletos esenciales",
   "vocab_refs": [
    "VOC-A2-02-01",
    "VOC-A2-02-02",
    "VOC-A2-02-03",
    "VOC-A2-02-04",
    "VOC-A2-02-05"
   ],
   "pronunciation_tip_es": "Foco de inteligibilidad (PRO-A2-02): Une la consonante final con la vocal inicial sin cortar el sonido en los verbos de viaje ('get_on', 'get_off', 'pick_up') y acentúa el primer elemento en los compuestos ('AIRport', 'BOARDing pass')."
  },
  {
   "section_id": "A2-U02-L01-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Preposiciones de transporte y desplazamiento (GRM-A2-04)",
   "blocks": [
    {
     "subtitle_es": "1. 'by + transporte' (sin artículo) frente a 'on foot'",
     "body_es": "Para indicar el medio de transporte general usamos 'by' directamente antes del sustantivo, SIN 'a' ni 'the': 'by plane', 'by train', 'by bus', 'by subway', 'by car'. Excepción imprescindible: para ir a pie se dice siempre 'on foot' (nunca '*by foot')."
    },
    {
     "subtitle_es": "2. Subir y bajar: 'get on / get off' vs. 'get into / get out of'",
     "body_es": "Usamos 'get on' (subir) y 'get off' (bajar) en transportes públicos donde puedes caminar dentro o montar: bus, train, plane, ferry, bicycle. Usamos 'get into' (subir) y 'get out of' (bajar) en vehículos pequeños cerrados: car, taxi, rental car."
    },
    {
     "subtitle_es": "3. 'arrive in' vs. 'arrive at' y la excepción 'home'",
     "body_es": "Usa 'arrive in' para ciudades y países ('arrive in Lisbon', 'arrive in Canada'). Usa 'arrive at' para puntos específicos como estaciones, aeropuertos y hoteles ('arrive at the airport', 'arrive at Central Station'). Nunca uses 'to' después de 'arrive' ('*arrive to') ni antes de 'home' ('go home', 'get home')."
    }
   ]
  },
  {
   "section_id": "A2-U02-L01-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos naturales en contexto",
   "items": [
    {
     "en": "I usually travel to Madrid by train, not by plane.",
     "es": "Normalmente viajo a Madrid en tren, no en avión.",
     "note_es": "'by' va directo al medio de transporte sin artículo."
    },
    {
     "en": "The museum is ten minutes from the hotel, so we can go on foot.",
     "es": "El museo está a diez minutos del hotel, así que podemos ir a pie.",
     "note_es": "A pie siempre es 'on foot', nunca '*by foot'."
    },
    {
     "en": "Get off the train at Central Station and get into a taxi.",
     "es": "Baja del tren en la Estación Central y sube a un taxi.",
     "note_es": "'get off' para tren/autobús/avión; 'get into' para auto/taxi."
    },
    {
     "en": "Our flight arrives in Lisbon at 9:30 a.m.",
     "es": "Nuestro vuelo llega a Lisboa a las 9:30 a. m.",
     "note_es": "'arrive in' + ciudad o país (nunca '*arrive to')."
    },
    {
     "en": "Please arrive at the airport two hours before your flight.",
     "es": "Por favor llega al aeropuerto dos horas antes de tu vuelo.",
     "note_es": "'arrive at' + lugar específico (aeropuerto, estación, hotel)."
    }
   ]
  },
  {
   "section_id": "A2-U02-L01-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: comprando un boleto de tren",
   "context_es": "Daniel compra un boleto en la taquilla de la estación para viajar a Boston.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Clerk",
     "en": "Good morning! How can I help you today?",
     "es": "¡Buenos días! ¿En qué puedo ayudarle hoy?"
    },
    {
     "speaker": "Daniel",
     "en": "Hello. I'd like a round-trip ticket to Boston, please.",
     "es": "Hola. Quisiera un boleto de ida y vuelta a Boston, por favor."
    },
    {
     "speaker": "Clerk",
     "en": "Sure. The express train leaves from Platform 4 at 10:15 and arrives at South Station at 1:45.",
     "es": "Claro. El tren expreso sale del andén 4 a las 10:15 y llega a South Station a la 1:45."
    },
    {
     "speaker": "Daniel",
     "en": "Great. Can I reach my hotel from South Station on foot?",
     "es": "Genial. ¿Puedo llegar a mi hotel desde South Station a pie?"
    },
    {
     "speaker": "Clerk",
     "en": "Yes, it is very close, or you can get into a taxi right outside the main exit.",
     "es": "Sí, está muy cerca, o puede tomar un taxi justo afuera de la salida principal."
    }
   ],
   "guided_observation_es": "Observa tres claves del diálogo: (1) 'round-trip ticket' (US) equivale a 'return ticket' (UK). (2) 'arrives at South Station' usa 'at' porque es una estación específica. (3) 'on foot' para caminar y 'get into a taxi' para un vehículo cerrado pequeño."
  },
  {
   "section_id": "A2-U02-L01-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: transporte y preposiciones de viaje",
   "exercises": [
    {
     "exercise_id": "A2-U02-L01-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la preposición correcta para indicar que te desplazas a pie.",
     "prompt": "The train station is very close, so I usually go there ___.",
     "options": [
      {
       "id": "a",
       "text": "by foot"
      },
      {
       "id": "b",
       "text": "on foot"
      },
      {
       "id": "c",
       "text": "in foot"
      },
      {
       "id": "d",
       "text": "with foot"
      }
     ],
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L01-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Selecciona la preposición correcta después de 'arrive' para una ciudad.",
     "prompt": "Our evening flight arrives ___ Rome at 8:20 p.m.",
     "options": [
      {
       "id": "a",
       "text": "to"
      },
      {
       "id": "b",
       "text": "at"
      },
      {
       "id": "c",
       "text": "in"
      },
      {
       "id": "d",
       "text": "on"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L01-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la preposición correcta antes de 'train' (sin artículo).",
     "prompt": "Completa con 1 palabra para indicar el medio de transporte:",
     "stimulus": "Clara prefers to travel between cities ___ train.",
     "input_hint_es": "Escribe 1 preposición en inglés.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L01-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con la preposición correcta después de 'arrive' para un aeropuerto específico.",
     "prompt": "Completa con 1 preposición para un lugar concreto (el aeropuerto):",
     "stimulus": "Passengers should arrive ___ the airport two hours early.",
     "input_hint_es": "Escribe 1 preposición en inglés ('in' o 'at').",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L01-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar cuánto dura el vuelo.",
     "prompt": "Construye la pregunta correctamente:",
     "tokens": [
      "flight",
      "long",
      "does",
      "take?",
      "How",
      "the"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L01-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada verbo o expresión de desplazamiento con el complemento correcto.",
     "prompt": "Relaciona cada estructura con su uso exacto:",
     "left_items": [
      {
       "id": "L1",
       "text": "get on / get off"
      },
      {
       "id": "L2",
       "text": "get into / get out of"
      },
      {
       "id": "L3",
       "text": "arrive in"
      },
      {
       "id": "L4",
       "text": "arrive at"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "Central Station / the airport"
      },
      {
       "id": "R2",
       "text": "a taxi / a rental car"
      },
      {
       "id": "R3",
       "text": "a train / a bus / a plane"
      },
      {
       "id": "R4",
       "text": "Lisbon / Canada"
      }
     ],
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U02-L01-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: tus traslados hacia otra ciudad",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones en inglés describiendo cómo viajas desde tu casa hasta otra ciudad (real o imaginaria). Incluye el medio de transporte principal ('by…'), cómo te mueves al llegar ('on foot' o 'get into a taxi') y a qué lugar llegas usando 'arrive in' y 'arrive at'.",
   "required_elements_es": [
    "Al menos un transporte con 'by + transporte' sin artículo.",
    "Una mención con 'on foot' o 'get on/off' / 'get into'.",
    "Uso correcto de 'arrive in [ciudad]' y 'arrive at [estación/aeropuerto/hotel]'."
   ],
   "model_response_en": "I usually travel to Guadalajara by plane. I arrive at the airport two hours before my flight with my boarding pass. When I arrive in Guadalajara, I get into a taxi to my hotel. In the city center, I prefer to explore on foot.",
   "model_response_es": "Normalmente viajo a Guadalajara en avión. Llego al aeropuerto dos horas antes de mi vuelo con mi pase de abordar. Cuando llego a Guadalajara, subo a un taxi hacia mi hotel. En el centro de la ciudad, prefiero recorrer a pie.",
   "self_assessment_checklist_es": [
    "¿Evité escribir '*by the plane' y '*by foot'?",
    "¿Usé 'arrive in' para la ciudad y 'arrive at' para el aeropuerto o estación (nunca '*arrive to')?",
    "¿Usé 'get on/off' para tren/bus/avión y 'get into' para taxi/auto?"
   ]
  },
  {
   "section_id": "A2-U02-L01-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Los medios de transporte usan 'by' sin artículo ('by train', 'by plane'), pero a pie es siempre 'on foot'.",
    "Diferencia 'get on/off' (tren, autobús, avión) de 'get into/out of' (auto, taxi).",
    "Usa 'arrive in' con ciudades/países y 'arrive at' con aeropuertos, estaciones u hoteles (nunca '*arrive to')."
   ],
   "reflection_prompt_es": "¿Cuál de estas preposiciones ('on foot', 'arrive in/at', 'get into') te resulta más distinta al español?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U02-L01-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-04",
     "linked_exercise_id": "A2-U02-L01-EX01",
     "rationale_es": "Expresión correcta para desplazarse caminando evitando la traducción literal del español."
    },
    {
     "review_item_id": "REV-A2-U02-L01-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-04",
     "linked_exercise_id": "A2-U02-L01-EX02",
     "rationale_es": "Preposición adecuada tras el verbo de llegada cuando el destino es una ciudad o país."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000220201'::uuid,
    'A2-U02-L02',
    1,
    'published',
    'Travel Experiences in the Past Simple',
    'Experiencias de viaje en pasado simple',
    'Amplía tu dominio del pasado simple con los verbos clave de viaje (flew, drove, bought, left, spent, stayed), practica negativas con didn''t y preguntas con Did, y aprende vocabulario esencial de vacaciones y equipaje.',
    18,
    $json${
 "prerequisites": [
  "A2-U02-L01"
 ],
 "learning_objectives": [
  "Conjugar y usar en contexto los verbos irregulares clave de viaje: fly/flew, drive/drove, buy/bought, leave/left, spend/spent, go/went.",
  "Formular oraciones negativas ('didn't + forma base') y preguntas ('Did + sujeto + forma base?') sobre viajes pasados sin duplicar la marca de pasado.",
  "Usar 'baggage' (US) / 'luggage' (UK) como sustantivos incontables y colocaciones como 'go sightseeing', 'pack a suitcase' y 'miss a flight'."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de pasado simple aplicado a viajes.",
  "Redacta un relato breve de 4–5 oraciones sobre un viaje pasado usando al menos cuatro verbos irregulares."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "function_tags": [
  "FUN-A2-02"
 ],
 "pronunciation_tags": [
  "PRO-A2-02"
 ],
 "sections": [
  {
   "section_id": "A2-U02-L02-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Narrar un viaje pasado usando 'flew, drove, bought, left, spent, stayed'.",
    "Evitar el error frecuente de poner el verbo en pasado después de 'didn't' o 'Did'.",
    "Distinguir variantes US/UK de vacaciones y equipaje ('vacation/holiday', 'baggage/luggage')."
   ]
  },
  {
   "section_id": "A2-U02-L02-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: contar unas vacaciones recientes a un colega",
   "body_es": "Al regresar de unas vacaciones, tus colegas te preguntan cómo viajaste, dónde te hospedaste, cuánto tiempo pasaste allí y qué compraste o visitaste. En esta lección ampliamos el pasado simple que viste en A2-U01 con verbos esenciales de viaje."
  },
  {
   "section_id": "A2-U02-L02-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Vacaciones, equipaje y turismo",
   "vocab_refs": [
    "VOC-A2-02-06",
    "VOC-A2-02-07",
    "VOC-A2-02-08",
    "VOC-A2-02-09"
   ],
   "pronunciation_tip_es": "Foco de pronunciación (PRO-A2-02): En sustantivos compuestos de viaje acentúa la primera parte: 'PASSport', 'SUITcase', 'SIGHTseeing'. En 'bought' (/bɔːt/), la 'gh' es completamente muda."
  },
  {
   "section_id": "A2-U02-L02-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Pasado simple de verbos de viaje y nombres incontables (GRM-A2-02)",
   "blocks": [
    {
     "subtitle_es": "1. Seis verbos esenciales de viaje en pasado simple",
     "body_es": "Irregulares de alta frecuencia: 'fly → flew' (volar), 'drive → drove' (conducir), 'buy → bought' (comprar), 'leave → left' (salir / partir), 'spend → spent' (pasar tiempo o gastar dinero), 'go → went' (ir). Regulares clave: 'stay → stayed' (hospedarse), 'pack → packed' (empacar), 'miss → missed' (perder un vuelo o tren)."
    },
    {
     "subtitle_es": "2. Regla de oro en negativas y preguntas: verbo en forma base",
     "body_es": "Cuando aparece 'didn't' o 'Did', el auxiliar ya marca el pasado, así que el verbo principal vuelve a su forma base: 'We didn't miss the flight.' (nunca '*didn't missed'), 'Did you buy a round-trip ticket?' (nunca '*Did you bought?')."
    },
    {
     "subtitle_es": "3. 'baggage' (US) / 'luggage' (UK) son incontables",
     "body_es": "En inglés no decimos '*two baggages' ni '*luggages'. Usamos 'some baggage / two pieces of baggage' o el sustantivo contable 'suitcase / two suitcases'."
    }
   ]
  },
  {
   "section_id": "A2-U02-L02-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos naturales de viajes pasados",
   "items": [
    {
     "en": "We flew to Lisbon on Friday and stayed near the river.",
     "es": "Volamos a Lisboa el viernes y nos hospedamos cerca del río.",
     "note_es": "'flew' es el pasado irregular de 'fly'; 'stayed' es regular."
    },
    {
     "en": "They drove along the coast and spent four days in Faro.",
     "es": "Condujeron por la costa y pasaron cuatro días en Faro.",
     "note_es": "'drove' (drive) y 'spent' (spend)."
    },
    {
     "en": "Our train left at 7:15, so we packed our suitcases the night before.",
     "es": "Nuestro tren salió a las 7:15, así que empacamos nuestras maletas la noche anterior.",
     "note_es": "'left' (leave) y 'packed' (pack)."
    },
    {
     "en": "Did you buy your tickets online? — Yes, I bought them last month.",
     "es": "¿Compraste tus boletos en línea? — Sí, los compré el mes pasado.",
     "note_es": "Forma base 'buy' tras 'Did'; pasado 'bought' en respuesta afirmativa."
    },
    {
     "en": "She didn't miss her flight, even though traffic was heavy.",
     "es": "Ella no perdió su vuelo, aunque el tráfico estaba pesado.",
     "note_es": "Forma base 'miss' después de 'didn't'."
    }
   ]
  },
  {
   "section_id": "A2-U02-L02-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: de vuelta de las vacaciones",
   "context_es": "Paula conversa con David sobre su viaje reciente a Canadá.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "David",
     "en": "Welcome back, Paula! How was your vacation in Canada?",
     "es": "¡Bienvenida de vuelta, Paula! ¿Cómo estuvieron tus vacaciones en Canadá?"
    },
    {
     "speaker": "Paula",
     "en": "It was wonderful! We flew to Montreal and spent five days there.",
     "es": "¡Fueron maravillosas! Volamos a Montreal y pasamos cinco días allí."
    },
    {
     "speaker": "David",
     "en": "Nice! Did you rent a car or travel by train?",
     "es": "¡Qué bien! ¿Alquilaron un auto o viajaron en tren?"
    },
    {
     "speaker": "Paula",
     "en": "We took the train to Quebec City, and we went sightseeing every afternoon.",
     "es": "Tomamos el tren a la ciudad de Quebec e hicimos turismo todas las tardes."
    },
    {
     "speaker": "David",
     "en": "Did you have any problems with your baggage?",
     "es": "¿Tuvieron algún problema con su equipaje?"
    },
    {
     "speaker": "Paula",
     "en": "No, we didn't. Everything arrived on time, and we didn't miss any connections.",
     "es": "No, ninguno. Todo llegó a tiempo y no perdimos ninguna conexión."
    }
   ],
   "guided_observation_es": "Fíjate en el contraste sistemático: en preguntas y negativas ('Did you rent…?', 'Did you have…?', 'we didn't miss…') el verbo queda en forma base; en afirmaciones ('flew', 'spent', 'took', 'went') usamos el pasado simple."
  },
  {
   "section_id": "A2-U02-L02-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: pasado simple en viajes",
   "exercises": [
    {
     "exercise_id": "A2-U02-L02-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la forma correcta del verbo irregular 'fly' en pasado simple.",
     "prompt": "Last summer, we ___ to Lima and stayed with friends.",
     "options": [
      {
       "id": "a",
       "text": "flied"
      },
      {
       "id": "b",
       "text": "flew"
      },
      {
       "id": "c",
       "text": "flown"
      },
      {
       "id": "d",
       "text": "fly"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L02-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el pasado simple del verbo entre paréntesis.",
     "prompt": "Escribe el pasado simple irregular de 'buy' (1 palabra):",
     "stimulus": "Martin ___ (buy) a round-trip ticket at the station yesterday.",
     "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L02-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el pasado simple del verbo 'spend' (pasar tiempo).",
     "prompt": "Escribe el pasado simple irregular de 'spend' (1 palabra):",
     "stimulus": "They ___ (spend) three nights at a quiet boutique hotel.",
     "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L02-EX04",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar si alguien perdió el vuelo.",
     "prompt": "Construye la pregunta en pasado simple:",
     "tokens": [
      "flight?",
      "miss",
      "you",
      "Did",
      "your"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L02-EX05",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Transforma la oración afirmativa en negativa usando 'didn't' y la forma base.",
     "prompt": "Reescribe esta oración en negativo (pasado simple):",
     "stimulus": "We drove to the airport.",
     "input_hint_es": "Usa 'didn't' + forma base del verbo.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L02-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Responde brevemente de forma negativa en pasado simple.",
     "prompt": "Responde en forma corta negativa a la pregunta de tu colega:",
     "stimulus": "Did you lose your passport? — ___",
     "input_hint_es": "Respuesta corta negativa (ej. No, ...).",
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U02-L02-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: relato de un viaje pasado",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe un párrafo corto de 4 a 5 oraciones contando un viaje pasado (real o inventado). Incluye cómo viajaste ('flew / drove / took the train'), dónde te hospedaste ('stayed'), una actividad ('went sightseeing / spent') y algo que NO hiciste ('didn't + forma base').",
   "required_elements_es": [
    "Al menos tres verbos irregulares en pasado simple (p. ej. flew, drove, bought, left, spent, went).",
    "Un marcador de tiempo pasado ('last year', 'two months ago', 'in October').",
    "Al menos una oración negativa correcta con 'didn't + forma base'."
   ],
   "model_response_en": "Last year, I flew to Oaxaca for a four-day vacation. I stayed at a small hotel near downtown and went sightseeing every morning. I bought handmade coffee at the local market and spent an afternoon in a museum. I didn't rent a car because I walked everywhere.",
   "model_response_es": "El año pasado volé a Oaxaca para unas vacaciones de cuatro días. Me hospedé en un hotel pequeño cerca del centro e hice turismo todas las mañanas. Compré café artesanal en el mercado local y pasé una tarde en un museo. No alquilé un auto porque caminé a todas partes.",
   "self_assessment_checklist_es": [
    "¿Conjugé bien los verbos irregulares en afirmativo (flew, spent, bought, went)?",
    "¿Mantuve el verbo en forma base después de 'didn't'?",
    "¿Usé 'baggage/luggage' sin pluralizar en caso de mencionarlo?"
   ]
  },
  {
   "section_id": "A2-U02-L02-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Verbos irregulares de viaje clave: fly → flew, drive → drove, buy → bought, leave → left, spend → spent, go → went.",
    "Después de 'didn't' y 'Did', el verbo regresa siempre a su forma base ('We didn't drive', 'Did you buy?').",
    "'vacation' (US) = 'holiday' (UK); 'baggage' (US) = 'luggage' (UK), ambos incontables."
   ],
   "reflection_prompt_es": "¿Qué dos verbos irregulares de viaje necesitas repasar esta semana para usarlos sin dudar?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U02-L02-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-02",
     "linked_exercise_id": "A2-U02-L02-EX01",
     "rationale_es": "Pasado simple irregular de un verbo clave de desplazamiento aéreo."
    },
    {
     "review_item_id": "REV-A2-U02-L02-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-02",
     "linked_exercise_id": "A2-U02-L02-EX05",
     "rationale_es": "Transformación a negativo en pasado simple manteniendo el verbo principal en forma base."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000220301'::uuid,
    'A2-U02-L03',
    1,
    'published',
    'Travel Plans & Intentions with be going to',
    'Planes e intenciones de viaje con be going to',
    'Aprende a expresar planes e intenciones futuras de viaje con be going to en afirmativo, negativo e interrogativo, usando vocabulario de itinerarios, reservas y ubicación urbana.',
    18,
    $json${
 "prerequisites": [
  "A2-U02-L02"
 ],
 "learning_objectives": [
  "Formar oraciones afirmativas y negativas con 'am/is/are (not) + going to + verbo en forma base' para planes de viaje decididos.",
  "Formular preguntas abiertas y cerradas sobre planes futuros ('Where are you going to stay?', 'Are you going to book a hotel?').",
  "Evitar omisiones del verbo 'be' ('*I going to travel') y errores de forma tras 'to' ('*going to visiting')."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios sobre planes futuros con 'be going to'.",
  "Redacta 4 oraciones describiendo sus próximos planes de viaje en afirmativo y negativo."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "function_tags": [
  "FUN-A2-02"
 ],
 "pronunciation_tags": [
  "PRO-A2-02"
 ],
 "sections": [
  {
   "section_id": "A2-U02-L03-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Hablar de planes e intenciones de viaje usando 'be going to + forma base'.",
    "Construir negativas ('isn't / aren't going to') y preguntas ('Are you going to…?').",
    "Integrar vocabulario de planificación: 'itinerary', 'book a hotel' y 'downtown' (US) / 'city centre' (UK)."
   ]
  },
  {
   "section_id": "A2-U02-L03-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Situación real: planificar las vacaciones de octubre",
   "body_es": "Cuando ya tomaste la decisión de viajar, reservar un hotel o visitar un museo, el inglés utiliza 'be going to' para comunicar esa intención con claridad. Dominarlo ahora te prepara para el contraste completo de futuros que estudiarás más adelante."
  },
  {
   "section_id": "A2-U02-L03-S03",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Planificación del viaje y ubicación",
   "vocab_refs": [
    "VOC-A2-02-10",
    "VOC-A2-02-11",
    "VOC-A2-02-12"
   ],
   "pronunciation_tip_es": "En conversación natural, 'going to' se enlaza suavemente con el verbo que sigue ('We're going to_stay'). En escritura formal o académica, escribe siempre 'going to' completo (nunca 'gonna')."
  },
  {
   "section_id": "A2-U02-L03-S04",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Estructura completa de 'be going to' (GRM-A2-05)",
   "blocks": [
    {
     "subtitle_es": "1. Afirmativo: Sujeto + am / is / are + going to + verbo base",
     "body_es": "El verbo 'be' es OBLIGATORIO: 'I'm going to book a hotel tonight.' / 'She is going to visit Lisbon in October.' / 'We're going to stay near downtown.' Nunca omitas 'be' ('*I going to book' es incorrecto) ni añadas '-ing' o '-s' al verbo principal ('*going to visiting')."
    },
    {
     "subtitle_es": "2. Negativo: Sujeto + 'm not / isn't / aren't + going to + verbo base",
     "body_es": "Para descartar un plan niega el verbo 'be': 'We aren't going to rent a car.' / 'He isn't going to check a big suitcase.' / 'I'm not going to fly on Sunday.'"
    },
    {
     "subtitle_es": "3. Preguntas: (Wh-) + am / is / are + sujeto + going to + verbo base?",
     "body_es": "Invierte 'be' y sujeto: 'Are you going to travel by train?' — 'Yes, I am.' / 'No, I'm not.' Con palabra interrogativa: 'Where are you going to stay?' / 'How long is she going to stay in Porto?'"
    }
   ]
  },
  {
   "section_id": "A2-U02-L03-S05",
   "cycle_stage": "observe",
   "type": "examples",
   "title_es": "Ejemplos de planes de viaje con be going to",
   "items": [
    {
     "en": "We're going to visit Lisbon in October.",
     "es": "Vamos a visitar Lisboa en octubre.",
     "note_es": "Intención ya decidida: are + going to + forma base 'visit'."
    },
    {
     "en": "I'm going to book a hotel near downtown tonight.",
     "es": "Voy a reservar un hotel cerca del centro esta noche.",
     "note_es": "En inglés británico también verás 'city centre' en lugar de 'downtown'."
    },
    {
     "en": "They aren't going to take a rental car in the old town.",
     "es": "Ellos no van a tomar un auto de alquiler en el casco antiguo.",
     "note_es": "Negación sobre 'be' ('aren't') + 'going to' + forma base."
    },
    {
     "en": "Where are you going to stay during the conference?",
     "es": "¿Dónde te vas a hospedar durante la conferencia?",
     "note_es": "Orden interrogativo: Where + are + you + going to + stay?"
    },
    {
     "en": "Is Laura going to pack a carry-on bag only?",
     "es": "¿Laura va a llevar solo equipaje de mano?",
     "note_es": "Pregunta cerrada con tercera persona singular: Is + Laura + going to + pack?"
    }
   ]
  },
  {
   "section_id": "A2-U02-L03-S06",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo modelo: preparando el itinerario de otoño",
   "context_es": "Elena y Andrés revisan sus planes para un viaje de cuatro días a Lisboa.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Andres",
     "en": "Have you finished our Lisbon itinerary yet, Elena?",
     "es": "¿Ya terminaste nuestro itinerario de Lisboa, Elena?"
    },
    {
     "speaker": "Elena",
     "en": "Almost! We're going to stay near downtown so we can walk to the main squares.",
     "es": "¡Casi! Vamos a hospedarnos cerca del centro para poder caminar a las plazas principales."
    },
    {
     "speaker": "Andres",
     "en": "Sounds practical. Are we going to rent a car for Sintra?",
     "es": "Suena práctico. ¿Vamos a alquilar un auto para ir a Sintra?"
    },
    {
     "speaker": "Elena",
     "en": "No, we aren't going to drive. Parking is difficult, so we're going to go by train.",
     "es": "No, no vamos a conducir. Estacionar es difícil, así que vamos a ir en tren."
    },
    {
     "speaker": "Andres",
     "en": "Good idea. I'm going to book the hotel tonight and send you the confirmation.",
     "es": "Buena idea. Voy a reservar el hotel esta noche y te envío la confirmación."
    }
   ],
   "guided_observation_es": "Observa cómo cada plan ya decidido usa 'am/is/are + going to + verbo base' tanto en afirmativo ('We're going to stay', 'I'm going to book') como en negativo ('we aren't going to drive') e interrogativo ('Are we going to rent…?')."
  },
  {
   "section_id": "A2-U02-L03-S07",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica interactiva: be going to para planes de viaje",
   "exercises": [
    {
     "exercise_id": "A2-U02-L03-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la oración correcta sobre un plan de viaje.",
     "prompt": "¿Cuál de las siguientes oraciones con 'be going to' NO tiene errores?",
     "options": [
      {
       "id": "a",
       "text": "We going to visit Lisbon in October."
      },
      {
       "id": "b",
       "text": "We are going to visiting Lisbon in October."
      },
      {
       "id": "c",
       "text": "We are going to visit Lisbon in October."
      },
      {
       "id": "d",
       "text": "We are go to visit Lisbon in October."
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L03-EX02",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la oración negativa con la forma adecuada de 'be going to'.",
     "prompt": "Parking is very expensive downtown, so Marco ___ a rental car.",
     "options": [
      {
       "id": "a",
       "text": "aren't going to get"
      },
      {
       "id": "b",
       "text": "isn't going to get"
      },
      {
       "id": "c",
       "text": "doesn't going to get"
      },
      {
       "id": "d",
       "text": "not going to get"
      }
     ],
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L03-EX03",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con 'am / is / are + going to' y el verbo entre paréntesis.",
     "prompt": "Completa el plan de Sofia usando 'is going to' + verbo base:",
     "stimulus": "Sofia ___ (book) a hotel near the main station tonight.",
     "input_hint_es": "Escribe 4 palabras (auxiliar + going to + verbo).",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L03-EX04",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la pregunta con el verbo 'be' correcto para 'you'.",
     "prompt": "Completa el inicio de la pregunta sobre planes futuros (1 palabra):",
     "stimulus": "___ you going to travel by train or by plane?",
     "input_hint_es": "Escribe 1 palabra (auxiliar 'be').",
     "skill_tags": [
      "grammar"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L03-EX05",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para preguntar dónde se va a hospedar alguien.",
     "prompt": "Construye la pregunta correctamente:",
     "tokens": [
      "stay?",
      "are",
      "going",
      "Where",
      "you",
      "to"
     ],
     "skill_tags": [
      "grammar",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L03-EX06",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada inicio de oración con su continuación gramaticalmente coherente.",
     "prompt": "Relaciona sujeto e intención de viaje:",
     "left_items": [
      {
       "id": "L1",
       "text": "I'm going to"
      },
      {
       "id": "L2",
       "text": "Are you going to"
      },
      {
       "id": "L3",
       "text": "She isn't going to"
      },
      {
       "id": "L4",
       "text": "We're going to"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "take a taxi; she prefers to walk."
      },
      {
       "id": "R2",
       "text": "book a double room near downtown tonight."
      },
      {
       "id": "R3",
       "text": "visit two museums on Saturday?"
      },
      {
       "id": "R4",
       "text": "review our three-day itinerary together."
      }
     ],
     "skill_tags": [
      "grammar",
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U02-L03-S08",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: tus próximos planes de viaje",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Escribe 4 oraciones en inglés sobre un próximo viaje que planeas hacer (o te gustaría organizar). Incluye 2 planes afirmativos con 'going to', 1 plan negativo ('not going to') y 1 pregunta que le harías a tu acompañante.",
   "required_elements_es": [
    "Dos oraciones afirmativas con 'am/is/are + going to + verbo base'.",
    "Una oración negativa con 'not going to + verbo base'.",
    "Una pregunta con '(Wh-) + am/is/are + sujeto + going to + verbo base?'."
   ],
   "model_response_en": "Next spring, I'm going to visit Lima for five days. I'm going to stay at a small hotel near downtown and go sightseeing on foot. I'm not going to rent a car because public transport is easy to use. Are you going to join me for the weekend?",
   "model_response_es": "La próxima primavera voy a visitar Lima por cinco días. Voy a hospedarme en un hotel pequeño cerca del centro y hacer turismo a pie. No voy a alquilar un auto porque el transporte público es fácil de usar. ¿Te vas a unir a mí el fin de semana?",
   "self_assessment_checklist_es": [
    "¿Incluí siempre el verbo 'be' (am/is/are) antes de 'going to'?",
    "¿Dejé el verbo principal en forma base después de 'going to'?",
    "¿Invertí 'be' y sujeto en mi pregunta?"
   ]
  },
  {
   "section_id": "A2-U02-L03-S09",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Patrón afirmativo: Sujeto + am/is/are + going to + forma base ('We're going to visit Lisbon.').",
    "Patrón negativo: Sujeto + 'm not / isn't / aren't + going to + forma base.",
    "Patrón interrogativo: (Wh-) + am/is/are + sujeto + going to + forma base?"
   ],
   "reflection_prompt_es": "¿Cometes a veces el descuido de omitir 'am/is/are' antes de 'going to'? Verifica dos ejemplos en voz alta.",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U02-L03-01",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-05",
     "linked_exercise_id": "A2-U02-L03-EX01",
     "rationale_es": "Estructura afirmativa completa con auxiliar y forma base para expresar planes de viaje."
    },
    {
     "review_item_id": "REV-A2-U02-L03-02",
     "target_type": "grammar_concept",
     "target_ref": "GRM-A2-05",
     "linked_exercise_id": "A2-U02-L03-EX02",
     "rationale_es": "Forma negativa en tercera persona singular para descartar planes futuros."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000220401'::uuid,
    'A2-U02-L04',
    1,
    'published',
    'Travel Itinerary, Hotel Review & Airport Announcements',
    'Itinerario de viaje, reseña de hotel y anuncios de aeropuerto',
    'Lee un itinerario de tres días y una reseña de hotel (139 palabras) para extraer horarios, traslados y servicios incluidos, y practica un guion de anuncio de aeropuerto y recepción.',
    20,
    $json${
 "prerequisites": [
  "A2-U02-L03"
 ],
 "learning_objectives": [
  "Localizar horarios, medios de transporte y servicios incluidos en un itinerario de tres días y una reseña de hotel.",
  "Evaluar afirmaciones verdaderas y falsas verificando la evidencia exacta del texto.",
  "Comprender información esencial (puerta, hora de embarque y horario de salida del hotel) en un guion de anuncio de aeropuerto y recepción."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios de comprensión de itinerario, reseña y guion de audio.",
  "Redacta un resumen breve de tres líneas con los horarios y traslados clave de un viaje."
 ],
 "skill_tags": [
  "reading",
  "listening_script_prepared",
  "vocabulary",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-04",
  "GRM-A2-05",
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "function_tags": [
  "FUN-A2-02"
 ],
 "pronunciation_tags": [
  "PRO-A2-02"
 ],
 "sections": [
  {
   "section_id": "A2-U02-L04-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Leer un itinerario real y una reseña de hotel identificando horarios, transportes y servicios incluidos.",
    "Detectar detalles específicos y negaciones en preguntas de Verdadero/Falso.",
    "Seguir anuncios cortos de aeropuerto y un intercambio breve de recepción."
   ]
  },
  {
   "section_id": "A2-U02-L04-S02",
   "cycle_stage": "understand",
   "type": "context",
   "title_es": "Estrategia de lectura de viajes: escanea días, horas y condiciones",
   "body_es": "Al revisar un itinerario o una reseña de hotel en inglés, identifica primero los encabezados ('Day 1', 'Day 2', 'Hotel Review'), subraya horas y medios de transporte, y pon atención a restricciones como 'not included' o 'only'."
  },
  {
   "section_id": "A2-U02-L04-S03",
   "cycle_stage": "observe",
   "type": "reading",
   "title_es": "Lectura: Itinerario de tres días en Lisboa y reseña del hotel",
   "reading_metadata": {
    "source_marker": "original_content",
    "rights_status": "original_academy_material",
    "target_level": "A2",
    "level_rationale": "Itinerario estructurado de tres días más reseña breve de hotel (139 palabras) integrando preposiciones de transporte, pasado simple y planes con be going to.",
    "word_count": 139,
    "new_vocabulary_count": 4,
    "comprehension_objectives": [
     "Identificar horarios de llegada, medios de transporte y actividades por día.",
     "Distinguir qué servicios están incluidos y cuáles no en la reseña del hotel."
    ]
   },
   "passage_title_en": "Three-Day Lisbon Itinerary & Riverview Hotel Review",
   "passage_en": "Day 1 (Friday): Arrive at Lisbon Airport at 10:30 a.m. Take the metro downtown and check in at Riverview Hotel at 2:00 p.m. In the afternoon, go sightseeing in the historic center on foot.\n\nDay 2 (Saturday): Leave Rossio Station by train at 9:10 a.m. for a day trip to Sintra. Visit the palace gardens and return to Lisbon at 6:00 p.m. We are not going to rent a car because the mountain roads are narrow.\n\nDay 3 (Sunday): Check out before 11:00 a.m., leave our baggage at the front desk, and buy local pastries before our evening flight.\n\nGuest Review (Clara M., stayed last month): Riverview Hotel was clean and quiet. Breakfast and Wi-Fi were included in the room rate, and the staff spoke clear English. However, airport shuttle service was not included, so I took a taxi.",
   "glossary_es": [
    {
     "en": "front desk",
     "es": "recepción del hotel"
    },
    {
     "en": "room rate",
     "es": "tarifa de la habitación"
    },
    {
     "en": "airport shuttle",
     "es": "transporte / traslado del aeropuerto"
    },
    {
     "en": "narrow",
     "es": "estrecho / angosto"
    }
   ]
  },
  {
   "section_id": "A2-U02-L04-S04",
   "cycle_stage": "observe",
   "type": "listening",
   "title_es": "Guion de anuncio de aeropuerto y registro en hotel (preparado para fase de audio)",
   "asset_status": "deferred_in_vertical_slice",
   "fallback_note_es": "En la vista de texto, lee este guion en voz alta cuidando los números de vuelo, puerta y horario. En la fase de audio se añadirá la grabación neural en inglés claro (~105 palabras/minuto).",
   "audio_metadata": {
    "audio_asset_id": null,
    "planned_variety": "US_international_clear",
    "planned_speech_rate_wpm": 105,
    "speakers": [
     "Airport Announcer (female, US)",
     "Hotel Receptionist (male, US)",
     "Traveler (female, international clear)"
    ]
   },
   "transcript_en": "Announcer: Attention, passengers on Flight EA 418 to Lisbon. Boarding is now open at Gate 12. Please have your passport and boarding pass ready, and remember that each passenger may bring one carry-on bag.\n\nReceptionist: Good afternoon, welcome to Riverview Hotel. Do you have a reservation?\nTraveler: Yes, I have a reservation under the name Herrera for two nights.\nReceptionist: Wonderful. Your double room is on the fourth floor. Breakfast starts at 7:00 a.m., and check-out is at 11:00 a.m.",
   "pronunciation_reading_cue_es": "Al leer en voz alta enlaza 'check_out' y 'have your' con ritmo continuo y marca el acento inicial en 'PASSport', 'BOARDing pass' y 'CARRy-on bag'."
  },
  {
   "section_id": "A2-U02-L04-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica de comprensión del itinerario, reseña y guion",
   "exercises": [
    {
     "exercise_id": "A2-U02-L04-EX01",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según el itinerario de Lisboa.",
     "prompt": "¿Por qué el grupo NO va a alquilar un auto para ir a Sintra el sábado?",
     "options": [
      {
       "id": "a",
       "text": "Because the train tickets were free."
      },
      {
       "id": "b",
       "text": "Because the mountain roads are narrow."
      },
      {
       "id": "c",
       "text": "Because the hotel has no reception desk."
      },
      {
       "id": "d",
       "text": "Because their flight leaves at 9:10 a.m."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L04-EX02",
     "type": "reading_comprehension",
     "mvp_slice_compatible": true,
     "instruction_es": "Responde según la reseña de Clara sobre Riverview Hotel.",
     "prompt": "¿Qué servicios estaban incluidos en la tarifa de la habitación según Clara?",
     "options": [
      {
       "id": "a",
       "text": "Airport shuttle and parking."
      },
      {
       "id": "b",
       "text": "Breakfast and Wi-Fi."
      },
      {
       "id": "c",
       "text": "Train tickets and pastries."
      },
      {
       "id": "d",
       "text": "Taxi service and dinner."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L04-EX03",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según la reseña del hotel.",
     "prompt": "Airport shuttle service was included in the room rate at Riverview Hotel.",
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
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L04-EX04",
     "type": "true_false",
     "mvp_slice_compatible": false,
     "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el itinerario.",
     "prompt": "On Sunday, the travelers plan to leave their baggage at the front desk after check-out.",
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
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L04-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada momento del itinerario con su horario exacto según la lectura.",
     "prompt": "Relaciona actividad y horario en el itinerario de Lisboa:",
     "left_items": [
      {
       "id": "L1",
       "text": "Arrive at Lisbon Airport"
      },
      {
       "id": "L2",
       "text": "Hotel check-in on Friday"
      },
      {
       "id": "L3",
       "text": "Train to Sintra on Saturday"
      },
      {
       "id": "L4",
       "text": "Hotel check-out deadline on Sunday"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "9:10 a.m."
      },
      {
       "id": "R2",
       "text": "11:00 a.m."
      },
      {
       "id": "R3",
       "text": "10:30 a.m."
      },
      {
       "id": "R4",
       "text": "2:00 p.m."
      }
     ],
     "skill_tags": [
      "reading"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L04-EX06",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa con el número de puerta de embarque según el guion del anuncio de aeropuerto.",
     "prompt": "Escribe el número de puerta del vuelo EA 418 según el guion:",
     "stimulus": "Boarding for Flight EA 418 to Lisbon is now open at Gate ___.",
     "input_hint_es": "Escribe el número de puerta en cifras o en letras.",
     "skill_tags": [
      "reading",
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U02-L04-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Aplicación guiada: mini-itinerario de dos días",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Redacta un mini-itinerario de 2 días (45–65 palabras) para visitar tu ciudad favorita. Indica hora de llegada, medio de transporte desde el aeropuerto o estación, hora de check-in y dos actividades con 'going to'.",
   "required_elements_es": [
    "Hora y lugar de llegada con 'arrive at' o 'arrive in'.",
    "Al menos un medio de transporte con 'by…' o 'on foot'.",
    "Dos actividades planeadas con 'going to'."
   ],
   "model_response_en": "Day 1: Arrive at Cusco Airport at 9:00 a.m. and take a taxi downtown. Check in at the hotel at 1:00 p.m. In the afternoon, we're going to explore the main square on foot.\nDay 2: Leave early by train for the valley and go sightseeing all day.",
   "model_response_es": "Día 1: Llegar al aeropuerto de Cusco a las 9:00 a. m. y tomar un taxi al centro. Hacer el check-in en el hotel a la 1:00 p. m. Por la tarde vamos a explorar la plaza principal a pie.\nDía 2: Salir temprano en tren hacia el valle y hacer turismo todo el día.",
   "self_assessment_checklist_es": [
    "¿Usé 'arrive at' para aeropuerto/estación y 'by + transporte' sin artículo?",
    "¿Incluí horarios claros con a.m./p.m.?",
    "¿Formé correctamente 'going to + verbo base'?"
   ]
  },
  {
   "section_id": "A2-U02-L04-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Resumen y repaso inteligente",
   "summary_points_es": [
    "Al leer itinerarios y reseñas, verifica siempre si un servicio está incluido o excluido ('was not included').",
    "En anuncios de aeropuerto identifica tres datos vitales: número de vuelo, número de puerta ('Gate') y límite de equipaje de mano.",
    "Conectar horarios con preposiciones precisas ('at 9:10 a.m.', 'by train', 'on foot') evita errores al viajar."
   ],
   "reflection_prompt_es": "¿Qué palabra nueva del glosario de viajes ('front desk', 'room rate', 'airport shuttle') te será más útil en tu próximo viaje?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U02-L04-01",
     "target_type": "reading_strategy",
     "target_ref": "VOC-A2-02-10",
     "linked_exercise_id": "A2-U02-L04-EX05",
     "rationale_es": "Localizar horarios y secuencias de desplazamiento en un itinerario de viaje real."
    }
   ]
  }
 ]
}$json$::jsonb,
    now(),
    null
  ),
  (
    '10000000-0000-4000-8000-000000220501'::uuid,
    'A2-U02-L05',
    1,
    'published',
    'Integration: Hotel & Airport Transactions',
    'Integración: trámites en hotel y aeropuerto',
    'Integra todo lo aprendido en A2-U02: frases clave para confirmar reservas, preguntar por check-in/check-out y equipaje de mano, equivalentes US/UK de viajes y redacción guiada de un correo de confirmación.',
    20,
    $json${
 "prerequisites": [
  "A2-U02-L04"
 ],
 "learning_objectives": [
  "Usar con fluidez expresiones de trámites de viaje ('I have a reservation under the name…', 'What time is check-out?', 'How long does the flight take?').",
  "Reconocer y relacionar las variantes estadounidenses y británicas esenciales de viajes ('vacation/holiday', 'round-trip/return', 'baggage/luggage', 'downtown/city centre', 'rental car/hire car', 'carry-on bag/hand luggage').",
  "Redactar un correo breve (75–100 palabras) a un hotel confirmando una reserva y detallando planes de llegada con 'be going to' y preposiciones de viaje."
 ],
 "success_criteria": [
  "Resuelve correctamente al menos 5 de 6 ejercicios integradores de la Unidad A2-U02.",
  "Redacta un correo de confirmación de reserva cumpliendo los 5 criterios de la rúbrica de autoevaluación."
 ],
 "skill_tags": [
  "grammar",
  "vocabulary",
  "writing",
  "spoken_production_guided",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-04",
  "GRM-A2-05",
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "function_tags": [
  "FUN-A2-02"
 ],
 "pronunciation_tags": [
  "PRO-A2-02"
 ],
 "sections": [
  {
   "section_id": "A2-U02-L05-S01",
   "cycle_stage": "understand",
   "type": "objectives",
   "title_es": "Lo que vas a lograr hoy",
   "items_es": [
    "Dominar el vocabulario de registro en hotel y equipaje de cabina.",
    "Manejar equivalentes US/UK reales que encontrarás en aeropuertos y hoteles internacionales.",
    "Integrar preposiciones de viaje, pasado simple y 'be going to' en un correo real de reserva."
   ]
  },
  {
   "section_id": "A2-U02-L05-S02",
   "cycle_stage": "understand",
   "type": "vocabulary",
   "title_es": "Trámites en hotel y equipaje de mano",
   "vocab_refs": [
    "VOC-A2-02-13",
    "VOC-A2-02-14",
    "VOC-A2-02-15",
    "VOC-A2-02-16"
   ],
   "pronunciation_tip_es": "Recuerda el enlace consonante-vocal natural (PRO-A2-02): 'check_in', 'check_out', 'get_on', 'get_off', 'pick_up'. Evita cortar la consonante final con una pausa artificial."
  },
  {
   "section_id": "A2-U02-L05-S03",
   "cycle_stage": "understand",
   "type": "explanation",
   "title_es": "Trámites cotidianos de viaje, variantes US/UK y repaso de errores",
   "blocks": [
    {
     "subtitle_es": "1. Cuatro fórmulas imprescindibles en recepción y taquillas",
     "body_es": "'I have a reservation under the name…' (Tengo una reserva a nombre de…). 'What time is check-in / check-out?' (¿A qué hora es la entrada/salida?). 'A round-trip ticket to…, please.' (Un boleto de ida y vuelta a…, por favor). 'How long does the flight / train take?' (¿Cuánto dura el vuelo/tren?)."
    },
    {
     "subtitle_es": "2. Equivalentes US (base del curso) vs. UK en viajes",
     "body_es": "vacation (US) = holiday (UK) · round-trip ticket (US) = return ticket (UK) · one-way ticket (US) = single ticket (UK) · baggage (US) = luggage (UK) · carry-on bag (US) = hand luggage (UK) · downtown (US) = city centre (UK) · rental car (US) = hire car (UK)."
    },
    {
     "subtitle_es": "3. Errores clave que ya sabes evitar en A2-U02",
     "body_es": "(1) 'on foot', jamás '*by foot'. (2) 'arrive in' (ciudad/país) y 'arrive at' (aeropuerto/estación/hotel), jamás '*arrive to'. (3) 'didn't + forma base' y 'Did + sujeto + forma base' en pasado. (4) 'am/is/are + going to + forma base' sin omitir 'be'. (5) 'baggage/luggage' siempre en singular (incontables)."
    }
   ]
  },
  {
   "section_id": "A2-U02-L05-S04",
   "cycle_stage": "observe",
   "type": "dialogue",
   "title_es": "Diálogo integrador: registro en la recepción del hotel",
   "context_es": "Carlos se registra en un hotel en Dublín tras llegar en avión y confirma servicios y salida.",
   "audio_status": "deferred_in_vertical_slice",
   "turns": [
    {
     "speaker": "Receptionist",
     "en": "Good evening! Welcome to Harbor View Hotel. How may I help you?",
     "es": "¡Buenas tardes! Bienvenido a Harbor View Hotel. ¿En qué puedo ayudarle?"
    },
    {
     "speaker": "Carlos",
     "en": "Hello! I have a reservation under the name Mendoza for three nights.",
     "es": "¡Hola! Tengo una reserva a nombre de Mendoza por tres noches."
    },
    {
     "speaker": "Receptionist",
     "en": "Let me check. Yes, a double room. Did you have a smooth flight?",
     "es": "Déjeme revisar. Sí, una habitación doble. ¿Tuvo un buen vuelo?"
    },
    {
     "speaker": "Carlos",
     "en": "Yes, thanks. We flew in from Madrid and arrived at the airport at five.",
     "es": "Sí, gracias. Volamos desde Madrid y llegamos al aeropuerto a las cinco."
    },
    {
     "speaker": "Receptionist",
     "en": "Great. Here is your room key. Breakfast is served from 7:00 to 10:00 a.m.",
     "es": "Genial. Aquí tiene la llave de su habitación. El desayuno se sirve de 7:00 a 10:00 a. m."
    },
    {
     "speaker": "Carlos",
     "en": "Thank you. What time is check-out on Monday? We're going to take the morning train.",
     "es": "Gracias. ¿A qué hora es la salida el lunes? Vamos a tomar el tren de la mañana."
    },
    {
     "speaker": "Receptionist",
     "en": "Check-out is at 11:00 a.m., and you can leave your carry-on bag at reception if needed.",
     "es": "La salida es a las 11:00 a. m. y puede dejar su equipaje de mano en recepción si lo necesita."
    }
   ],
   "guided_observation_es": "Este diálogo integra los cuatro objetivos de la unidad: pasado simple ('flew', 'arrived'), preposiciones ('arrived at the airport'), planes futuros ('We're going to take…') y trámites de recepción ('reservation under the name…', 'What time is check-out?')."
  },
  {
   "section_id": "A2-U02-L05-S05",
   "cycle_stage": "practice",
   "type": "practice",
   "title_es": "Práctica integradora de toda la Unidad A2-U02",
   "exercises": [
    {
     "exercise_id": "A2-U02-L05-EX01",
     "type": "multiple_choice",
     "mvp_slice_compatible": true,
     "instruction_es": "Elige la frase estándar para anunciar tu reserva en la recepción de un hotel.",
     "prompt": "Llegas al hotel y quieres confirmar tu reserva a nombre de Torres. ¿Qué dices?",
     "options": [
      {
       "id": "a",
       "text": "I have a reservation in the name Torres."
      },
      {
       "id": "b",
       "text": "I have a reservation under the name Torres."
      },
      {
       "id": "c",
       "text": "I make a reservation over the name Torres."
      },
      {
       "id": "d",
       "text": "I am a reservation under the name Torres."
      }
     ],
     "skill_tags": [
      "spoken_interaction_guided",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L05-EX02",
     "type": "fill_in_the_blank",
     "mvp_slice_compatible": true,
     "instruction_es": "Completa la pregunta habitual sobre la hora de salida del hotel.",
     "prompt": "Escribe el sustantivo compuesto para la salida del hotel (con guion o en dos palabras):",
     "stimulus": "Excuse me, what time is ___ tomorrow morning?",
     "input_hint_es": "Expresión de entrega de habitación (ej. check-...).",
     "skill_tags": [
      "vocabulary",
      "spoken_interaction_guided"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L05-EX03",
     "type": "word_ordering",
     "mvp_slice_compatible": true,
     "instruction_es": "Ordena las palabras para expresar dónde te vas a hospedar.",
     "prompt": "Construye la oración sobre el plan de alojamiento:",
     "tokens": [
      "downtown.",
      "stay",
      "going",
      "near",
      "We're",
      "to"
     ],
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-05"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L05-EX04",
     "type": "sentence_transformation",
     "mvp_slice_compatible": false,
     "instruction_es": "Corrige el error de preposición después del verbo 'arrived' para una ciudad.",
     "prompt": "Reescribe la oración sustituyendo la preposición incorrecta:",
     "stimulus": "We arrived to Lisbon at noon.",
     "input_hint_es": "Reescribe la oración completa corrigiendo solo la preposición.",
     "skill_tags": [
      "grammar",
      "writing"
     ],
     "grammar_tags": [
      "GRM-A2-04"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 1,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L05-EX05",
     "type": "matching",
     "mvp_slice_compatible": false,
     "instruction_es": "Empareja cada expresión de viaje estadounidense (US) con su equivalente británico (UK).",
     "prompt": "Relaciona la variante US con su equivalente UK:",
     "left_items": [
      {
       "id": "L1",
       "text": "vacation"
      },
      {
       "id": "L2",
       "text": "round-trip ticket"
      },
      {
       "id": "L3",
       "text": "carry-on bag"
      },
      {
       "id": "L4",
       "text": "rental car"
      }
     ],
     "right_items": [
      {
       "id": "R1",
       "text": "return ticket"
      },
      {
       "id": "R2",
       "text": "hire car"
      },
      {
       "id": "R3",
       "text": "holiday"
      },
      {
       "id": "R4",
       "text": "hand luggage"
      }
     ],
     "skill_tags": [
      "vocabulary"
     ],
     "grammar_tags": [],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "medium",
     "points": 2,
     "content_version": 1
    },
    {
     "exercise_id": "A2-U02-L05-EX06",
     "type": "short_answer",
     "mvp_slice_compatible": false,
     "instruction_es": "Escribe el verbo irregular en pasado simple de 'leave' (partir/salir).",
     "prompt": "¿Cuál es la forma en pasado simple de 'leave'?",
     "stimulus": "Our train ___ at 6:45 a.m. yesterday.",
     "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
     "skill_tags": [
      "grammar",
      "vocabulary"
     ],
     "grammar_tags": [
      "GRM-A2-02"
     ],
     "vocabulary_tags": [
      "VOC-A2-02"
     ],
     "difficulty": "easy",
     "points": 1,
     "content_version": 1
    }
   ]
  },
  {
   "section_id": "A2-U02-L05-S06",
   "cycle_stage": "apply",
   "type": "production",
   "title_es": "Proyecto final de unidad: correo de confirmación de reserva y plan de viaje",
   "grading_mode": "self_assessed_no_automated_ai_scoring",
   "task_es": "Parte A (Escritura guiada, 75–100 palabras): Redacta un correo breve a un hotel confirmando una reserva (fechas y nombre), explicando cómo vas a llegar (con 'arrive at / in' y 'by…'), mencionando dos actividades planeadas con 'be going to' y preguntando por el desayuno o la hora de check-out.\nParte B (Práctica oral autoguiada): Simula en voz alta durante 45–60 segundos el registro en recepción usando 'I have a reservation under the name…' y una pregunta sobre check-out o Wi-Fi.",
   "required_elements_es": [
    "Saludo cortés y confirmación con 'I have a reservation under the name…'.",
    "Hora y medio de llegada usando 'arrive at / in' y 'by train / plane / taxi'.",
    "Al menos dos planes de viaje usando 'be going to + verbo base'.",
    "Al menos una pregunta práctica sobre check-in, check-out, desayuno o Wi-Fi.",
    "Despedida adecuada para un correo formal-neutro ('Best regards,')."
   ],
   "model_response_en": "Dear Front Desk Team,\n\nI am writing to confirm my reservation under the name Morales from October 14 to October 17. My flight arrives at Lisbon Airport at 10:30 a.m., and I am going to travel downtown by metro. I am going to visit the historic center on foot and take a day trip to Sintra by train on Saturday. Could you please tell me what time check-in starts and whether breakfast is included in the room rate? Also, what time is check-out on Sunday?\n\nThank you very much.\nBest regards,\nLaura Morales",
   "model_response_es": "Estimado equipo de recepción:\n\nLe escribo para confirmar mi reserva a nombre de Morales del 14 al 17 de octubre. Mi vuelo llega al aeropuerto de Lisboa a las 10:30 a. m. y voy a viajar al centro en metro. Voy a visitar el centro histórico a pie y hacer una excursión de un día a Sintra en tren el sábado. ¿Podría indicarme a qué hora comienza el check-in y si el desayuno está incluido en la tarifa? Además, ¿a qué hora es el check-out el domingo?\n\nMuchas gracias.\nSaludos cordiales,\nLaura Morales",
   "rubric_self_assessment": [
    {
     "criterion_es": "Datos de reserva claros",
     "check_es": "Confirmé nombre de la reserva y fechas usando 'reservation under the name…'."
    },
    {
     "criterion_es": "Preposiciones de transporte precisas",
     "check_es": "Usé 'by + transporte' sin artículo, 'on foot' y 'arrive at / in' correctamente."
    },
    {
     "criterion_es": "Planes con 'be going to'",
     "check_es": "Incluí al menos dos planes futuros con 'am/is/are + going to + forma base'."
    },
    {
     "criterion_es": "Consultas prácticas de alojamiento",
     "check_es": "Formulé preguntas claras sobre check-in, check-out, desayuno o Wi-Fi."
    },
    {
     "criterion_es": "Práctica oral de recepción",
     "check_es": "Ensayé en voz alta el intercambio de check-in cuidando enlaces como 'check_in' y 'check_out'."
    }
   ]
  },
  {
   "section_id": "A2-U02-L05-S07",
   "cycle_stage": "reflect",
   "type": "lesson_review",
   "title_es": "Cierre de la Unidad A2-U02 y siguiente paso",
   "summary_points_es": [
    "Ya puedes describir viajes pasados, explicar planes con 'be going to', elegir preposiciones de transporte exactas y gestionar trámites de hotel y aeropuerto.",
    "Antes de avanzar, realiza la Evaluación de Unidad A2-U02 (10 ítems objetivos + tarea productiva autoevaluada).",
    "Los conceptos clave y cualquier ítem fallado pasan automáticamente a tu Centro de Repaso determinista."
   ],
   "reflection_prompt_es": "¿En cuál de las tres áreas (preposiciones de viaje, verbos irregulares en pasado o planes con 'be going to') notas mayor progreso hoy?",
   "smart_review_seed_items": [
    {
     "review_item_id": "REV-A2-U02-L05-01",
     "target_type": "functional_phrase",
     "target_ref": "VOC-A2-02-13",
     "linked_exercise_id": "A2-U02-L05-EX01",
     "rationale_es": "Fórmula cortés para anunciar una reserva de alojamiento en la recepción."
    },
    {
     "review_item_id": "REV-A2-U02-L05-02",
     "target_type": "vocabulary_item",
     "target_ref": "VOC-A2-02-03",
     "linked_exercise_id": "A2-U02-L05-EX05",
     "rationale_es": "Reconocimiento de equivalentes clave entre inglés estadounidense y británico en viajes."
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
  and l.unit_id = 'A2-U02'
  and l.current_published_version_id is null;

-- 3. 30 ejercicios, 30 exercise_versions (v1 published) y 30 claves aisladas en exercise_answer_keys
insert into public.exercises (id, lesson_id, sort_order)
values
  ('A2-U02-L01-EX01', 'A2-U02-L01', 1),
  ('A2-U02-L01-EX02', 'A2-U02-L01', 2),
  ('A2-U02-L01-EX03', 'A2-U02-L01', 3),
  ('A2-U02-L01-EX04', 'A2-U02-L01', 4),
  ('A2-U02-L01-EX05', 'A2-U02-L01', 5),
  ('A2-U02-L01-EX06', 'A2-U02-L01', 6),
  ('A2-U02-L02-EX01', 'A2-U02-L02', 1),
  ('A2-U02-L02-EX02', 'A2-U02-L02', 2),
  ('A2-U02-L02-EX03', 'A2-U02-L02', 3),
  ('A2-U02-L02-EX04', 'A2-U02-L02', 4),
  ('A2-U02-L02-EX05', 'A2-U02-L02', 5),
  ('A2-U02-L02-EX06', 'A2-U02-L02', 6),
  ('A2-U02-L03-EX01', 'A2-U02-L03', 1),
  ('A2-U02-L03-EX02', 'A2-U02-L03', 2),
  ('A2-U02-L03-EX03', 'A2-U02-L03', 3),
  ('A2-U02-L03-EX04', 'A2-U02-L03', 4),
  ('A2-U02-L03-EX05', 'A2-U02-L03', 5),
  ('A2-U02-L03-EX06', 'A2-U02-L03', 6),
  ('A2-U02-L04-EX01', 'A2-U02-L04', 1),
  ('A2-U02-L04-EX02', 'A2-U02-L04', 2),
  ('A2-U02-L04-EX03', 'A2-U02-L04', 3),
  ('A2-U02-L04-EX04', 'A2-U02-L04', 4),
  ('A2-U02-L04-EX05', 'A2-U02-L04', 5),
  ('A2-U02-L04-EX06', 'A2-U02-L04', 6),
  ('A2-U02-L05-EX01', 'A2-U02-L05', 1),
  ('A2-U02-L05-EX02', 'A2-U02-L05', 2),
  ('A2-U02-L05-EX03', 'A2-U02-L05', 3),
  ('A2-U02-L05-EX04', 'A2-U02-L05', 4),
  ('A2-U02-L05-EX05', 'A2-U02-L05', 5),
  ('A2-U02-L05-EX06', 'A2-U02-L05', 6)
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
    '20000000-0000-4000-8000-000000220101'::uuid,
    'A2-U02-L01-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U02-L01-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la preposición correcta para indicar que te desplazas a pie.",
 "prompt": "The train station is very close, so I usually go there ___.",
 "options": [
  {
   "id": "a",
   "text": "by foot"
  },
  {
   "id": "b",
   "text": "on foot"
  },
  {
   "id": "c",
   "text": "in foot"
  },
  {
   "id": "d",
   "text": "with foot"
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220102'::uuid,
    'A2-U02-L01-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U02-L01-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Selecciona la preposición correcta después de 'arrive' para una ciudad.",
 "prompt": "Our evening flight arrives ___ Rome at 8:20 p.m.",
 "options": [
  {
   "id": "a",
   "text": "to"
  },
  {
   "id": "b",
   "text": "at"
  },
  {
   "id": "c",
   "text": "in"
  },
  {
   "id": "d",
   "text": "on"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220103'::uuid,
    'A2-U02-L01-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L01-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la preposición correcta antes de 'train' (sin artículo).",
 "prompt": "Completa con 1 palabra para indicar el medio de transporte:",
 "stimulus": "Clara prefers to travel between cities ___ train.",
 "input_hint_es": "Escribe 1 preposición en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220104'::uuid,
    'A2-U02-L01-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L01-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con la preposición correcta después de 'arrive' para un aeropuerto específico.",
 "prompt": "Completa con 1 preposición para un lugar concreto (el aeropuerto):",
 "stimulus": "Passengers should arrive ___ the airport two hours early.",
 "input_hint_es": "Escribe 1 preposición en inglés ('in' o 'at').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220105'::uuid,
    'A2-U02-L01-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U02-L01-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar cuánto dura el vuelo.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "flight",
  "long",
  "does",
  "take?",
  "How",
  "the"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220106'::uuid,
    'A2-U02-L01-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L01' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U02-L01-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada verbo o expresión de desplazamiento con el complemento correcto.",
 "prompt": "Relaciona cada estructura con su uso exacto:",
 "left_items": [
  {
   "id": "L1",
   "text": "get on / get off"
  },
  {
   "id": "L2",
   "text": "get into / get out of"
  },
  {
   "id": "L3",
   "text": "arrive in"
  },
  {
   "id": "L4",
   "text": "arrive at"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "Central Station / the airport"
  },
  {
   "id": "R2",
   "text": "a taxi / a rental car"
  },
  {
   "id": "R3",
   "text": "a train / a bus / a plane"
  },
  {
   "id": "R4",
   "text": "Lisbon / Canada"
  }
 ],
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000220201'::uuid,
    'A2-U02-L02-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U02-L02-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la forma correcta del verbo irregular 'fly' en pasado simple.",
 "prompt": "Last summer, we ___ to Lima and stayed with friends.",
 "options": [
  {
   "id": "a",
   "text": "flied"
  },
  {
   "id": "b",
   "text": "flew"
  },
  {
   "id": "c",
   "text": "flown"
  },
  {
   "id": "d",
   "text": "fly"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220202'::uuid,
    'A2-U02-L02-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L02-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el pasado simple del verbo entre paréntesis.",
 "prompt": "Escribe el pasado simple irregular de 'buy' (1 palabra):",
 "stimulus": "Martin ___ (buy) a round-trip ticket at the station yesterday.",
 "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220203'::uuid,
    'A2-U02-L02-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L02-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el pasado simple del verbo 'spend' (pasar tiempo).",
 "prompt": "Escribe el pasado simple irregular de 'spend' (1 palabra):",
 "stimulus": "They ___ (spend) three nights at a quiet boutique hotel.",
 "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220204'::uuid,
    'A2-U02-L02-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U02-L02-EX04",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar si alguien perdió el vuelo.",
 "prompt": "Construye la pregunta en pasado simple:",
 "tokens": [
  "flight?",
  "miss",
  "you",
  "Did",
  "your"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220205'::uuid,
    'A2-U02-L02-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U02-L02-EX05",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Transforma la oración afirmativa en negativa usando 'didn't' y la forma base.",
 "prompt": "Reescribe esta oración en negativo (pasado simple):",
 "stimulus": "We drove to the airport.",
 "input_hint_es": "Usa 'didn't' + forma base del verbo.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220206'::uuid,
    'A2-U02-L02-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L02' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U02-L02-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Responde brevemente de forma negativa en pasado simple.",
 "prompt": "Responde en forma corta negativa a la pregunta de tu colega:",
 "stimulus": "Did you lose your passport? — ___",
 "input_hint_es": "Respuesta corta negativa (ej. No, ...).",
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220301'::uuid,
    'A2-U02-L03-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U02-L03-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la oración correcta sobre un plan de viaje.",
 "prompt": "¿Cuál de las siguientes oraciones con 'be going to' NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "We going to visit Lisbon in October."
  },
  {
   "id": "b",
   "text": "We are going to visiting Lisbon in October."
  },
  {
   "id": "c",
   "text": "We are going to visit Lisbon in October."
  },
  {
   "id": "d",
   "text": "We are go to visit Lisbon in October."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220302'::uuid,
    'A2-U02-L03-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U02-L03-EX02",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la oración negativa con la forma adecuada de 'be going to'.",
 "prompt": "Parking is very expensive downtown, so Marco ___ a rental car.",
 "options": [
  {
   "id": "a",
   "text": "aren't going to get"
  },
  {
   "id": "b",
   "text": "isn't going to get"
  },
  {
   "id": "c",
   "text": "doesn't going to get"
  },
  {
   "id": "d",
   "text": "not going to get"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220303'::uuid,
    'A2-U02-L03-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L03-EX03",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con 'am / is / are + going to' y el verbo entre paréntesis.",
 "prompt": "Completa el plan de Sofia usando 'is going to' + verbo base:",
 "stimulus": "Sofia ___ (book) a hotel near the main station tonight.",
 "input_hint_es": "Escribe 4 palabras (auxiliar + going to + verbo).",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220304'::uuid,
    'A2-U02-L03-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L03-EX04",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la pregunta con el verbo 'be' correcto para 'you'.",
 "prompt": "Completa el inicio de la pregunta sobre planes futuros (1 palabra):",
 "stimulus": "___ you going to travel by train or by plane?",
 "input_hint_es": "Escribe 1 palabra (auxiliar 'be').",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220305'::uuid,
    'A2-U02-L03-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U02-L03-EX05",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para preguntar dónde se va a hospedar alguien.",
 "prompt": "Construye la pregunta correctamente:",
 "tokens": [
  "stay?",
  "are",
  "going",
  "Where",
  "you",
  "to"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220306'::uuid,
    'A2-U02-L03-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L03' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U02-L03-EX06",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada inicio de oración con su continuación gramaticalmente coherente.",
 "prompt": "Relaciona sujeto e intención de viaje:",
 "left_items": [
  {
   "id": "L1",
   "text": "I'm going to"
  },
  {
   "id": "L2",
   "text": "Are you going to"
  },
  {
   "id": "L3",
   "text": "She isn't going to"
  },
  {
   "id": "L4",
   "text": "We're going to"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "take a taxi; she prefers to walk."
  },
  {
   "id": "R2",
   "text": "book a double room near downtown tonight."
  },
  {
   "id": "R3",
   "text": "visit two museums on Saturday?"
  },
  {
   "id": "R4",
   "text": "review our three-day itinerary together."
  }
 ],
 "skill_tags": [
  "grammar",
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000220401'::uuid,
    'A2-U02-L04-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A2-U02-L04-EX01",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según el itinerario de Lisboa.",
 "prompt": "¿Por qué el grupo NO va a alquilar un auto para ir a Sintra el sábado?",
 "options": [
  {
   "id": "a",
   "text": "Because the train tickets were free."
  },
  {
   "id": "b",
   "text": "Because the mountain roads are narrow."
  },
  {
   "id": "c",
   "text": "Because the hotel has no reception desk."
  },
  {
   "id": "d",
   "text": "Because their flight leaves at 9:10 a.m."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220402'::uuid,
    'A2-U02-L04-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'reading_comprehension',
    $json${
 "exercise_id": "A2-U02-L04-EX02",
 "type": "reading_comprehension",
 "mvp_slice_compatible": true,
 "instruction_es": "Responde según la reseña de Clara sobre Riverview Hotel.",
 "prompt": "¿Qué servicios estaban incluidos en la tarifa de la habitación según Clara?",
 "options": [
  {
   "id": "a",
   "text": "Airport shuttle and parking."
  },
  {
   "id": "b",
   "text": "Breakfast and Wi-Fi."
  },
  {
   "id": "c",
   "text": "Train tickets and pastries."
  },
  {
   "id": "d",
   "text": "Taxi service and dinner."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220403'::uuid,
    'A2-U02-L04-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A2-U02-L04-EX03",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según la reseña del hotel.",
 "prompt": "Airport shuttle service was included in the room rate at Riverview Hotel.",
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
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220404'::uuid,
    'A2-U02-L04-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'true_false',
    $json${
 "exercise_id": "A2-U02-L04-EX04",
 "type": "true_false",
 "mvp_slice_compatible": false,
 "instruction_es": "Indica si la afirmación es Verdadera (True) o Falsa (False) según el itinerario.",
 "prompt": "On Sunday, the travelers plan to leave their baggage at the front desk after check-out.",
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
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220405'::uuid,
    'A2-U02-L04-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U02-L04-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada momento del itinerario con su horario exacto según la lectura.",
 "prompt": "Relaciona actividad y horario en el itinerario de Lisboa:",
 "left_items": [
  {
   "id": "L1",
   "text": "Arrive at Lisbon Airport"
  },
  {
   "id": "L2",
   "text": "Hotel check-in on Friday"
  },
  {
   "id": "L3",
   "text": "Train to Sintra on Saturday"
  },
  {
   "id": "L4",
   "text": "Hotel check-out deadline on Sunday"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "9:10 a.m."
  },
  {
   "id": "R2",
   "text": "11:00 a.m."
  },
  {
   "id": "R3",
   "text": "10:30 a.m."
  },
  {
   "id": "R4",
   "text": "2:00 p.m."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000220406'::uuid,
    'A2-U02-L04-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L04' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L04-EX06",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa con el número de puerta de embarque según el guion del anuncio de aeropuerto.",
 "prompt": "Escribe el número de puerta del vuelo EA 418 según el guion:",
 "stimulus": "Boarding for Flight EA 418 to Lisbon is now open at Gate ___.",
 "input_hint_es": "Escribe el número de puerta en cifras o en letras.",
 "skill_tags": [
  "reading",
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220501'::uuid,
    'A2-U02-L05-EX01',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'multiple_choice',
    $json${
 "exercise_id": "A2-U02-L05-EX01",
 "type": "multiple_choice",
 "mvp_slice_compatible": true,
 "instruction_es": "Elige la frase estándar para anunciar tu reserva en la recepción de un hotel.",
 "prompt": "Llegas al hotel y quieres confirmar tu reserva a nombre de Torres. ¿Qué dices?",
 "options": [
  {
   "id": "a",
   "text": "I have a reservation in the name Torres."
  },
  {
   "id": "b",
   "text": "I have a reservation under the name Torres."
  },
  {
   "id": "c",
   "text": "I make a reservation over the name Torres."
  },
  {
   "id": "d",
   "text": "I am a reservation under the name Torres."
  }
 ],
 "skill_tags": [
  "spoken_interaction_guided",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220502'::uuid,
    'A2-U02-L05-EX02',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'fill_in_the_blank',
    $json${
 "exercise_id": "A2-U02-L05-EX02",
 "type": "fill_in_the_blank",
 "mvp_slice_compatible": true,
 "instruction_es": "Completa la pregunta habitual sobre la hora de salida del hotel.",
 "prompt": "Escribe el sustantivo compuesto para la salida del hotel (con guion o en dos palabras):",
 "stimulus": "Excuse me, what time is ___ tomorrow morning?",
 "input_hint_es": "Expresión de entrega de habitación (ej. check-...).",
 "skill_tags": [
  "vocabulary",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220503'::uuid,
    'A2-U02-L05-EX03',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'word_ordering',
    $json${
 "exercise_id": "A2-U02-L05-EX03",
 "type": "word_ordering",
 "mvp_slice_compatible": true,
 "instruction_es": "Ordena las palabras para expresar dónde te vas a hospedar.",
 "prompt": "Construye la oración sobre el plan de alojamiento:",
 "tokens": [
  "downtown.",
  "stay",
  "going",
  "near",
  "We're",
  "to"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220504'::uuid,
    'A2-U02-L05-EX04',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'sentence_transformation',
    $json${
 "exercise_id": "A2-U02-L05-EX04",
 "type": "sentence_transformation",
 "mvp_slice_compatible": false,
 "instruction_es": "Corrige el error de preposición después del verbo 'arrived' para una ciudad.",
 "prompt": "Reescribe la oración sustituyendo la preposición incorrecta:",
 "stimulus": "We arrived to Lisbon at noon.",
 "input_hint_es": "Reescribe la oración completa corrigiendo solo la preposición.",
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1,
 "content_version": 1
}$json$::jsonb,
    1
  ),
  (
    '20000000-0000-4000-8000-000000220505'::uuid,
    'A2-U02-L05-EX05',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'matching',
    $json${
 "exercise_id": "A2-U02-L05-EX05",
 "type": "matching",
 "mvp_slice_compatible": false,
 "instruction_es": "Empareja cada expresión de viaje estadounidense (US) con su equivalente británico (UK).",
 "prompt": "Relaciona la variante US con su equivalente UK:",
 "left_items": [
  {
   "id": "L1",
   "text": "vacation"
  },
  {
   "id": "L2",
   "text": "round-trip ticket"
  },
  {
   "id": "L3",
   "text": "carry-on bag"
  },
  {
   "id": "L4",
   "text": "rental car"
  }
 ],
 "right_items": [
  {
   "id": "R1",
   "text": "return ticket"
  },
  {
   "id": "R2",
   "text": "hire car"
  },
  {
   "id": "R3",
   "text": "holiday"
  },
  {
   "id": "R4",
   "text": "hand luggage"
  }
 ],
 "skill_tags": [
  "vocabulary"
 ],
 "grammar_tags": [],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 2,
 "content_version": 1
}$json$::jsonb,
    2
  ),
  (
    '20000000-0000-4000-8000-000000220506'::uuid,
    'A2-U02-L05-EX06',
    (select lv.id from public.lesson_versions as lv where lv.lesson_id = 'A2-U02-L05' and lv.version_number = 1),
    1,
    'published',
    'short_answer',
    $json${
 "exercise_id": "A2-U02-L05-EX06",
 "type": "short_answer",
 "mvp_slice_compatible": false,
 "instruction_es": "Escribe el verbo irregular en pasado simple de 'leave' (partir/salir).",
 "prompt": "¿Cuál es la forma en pasado simple de 'leave'?",
 "stimulus": "Our train ___ at 6:45 a.m. yesterday.",
 "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
 "skill_tags": [
  "grammar",
  "vocabulary"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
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
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L01-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "on foot",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Para desplazarse a pie la expresión fija en inglés es siempre 'on foot'.",
 "feedback_incorrect_es": "Aunque usamos 'by' con medios de transporte ('by train'), caminar a pie siempre se dice 'on foot'.",
 "feedback_by_distractor": {
  "a": "'by' se usa con vehículos ('by bus', 'by train'), pero nunca decimos '*by foot'; lo correcto es 'on foot'.",
  "c": "'in foot' es incorrecto; la preposición fija para caminar a pie es 'on foot'.",
  "d": "'with foot' no se usa en inglés para desplazarse; di siempre 'on foot'."
 },
 "explanation_es": "Contraste obligatorio: 'by + vehículo' (sin artículo) frente a 'on foot' (a pie).",
 "example_en": "The station is close, so I usually go there on foot.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L01-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "in",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Muy bien! Con ciudades y países usamos siempre 'arrive in' ('arrives in Rome').",
 "feedback_incorrect_es": "Con ciudades y países usamos 'arrive in' (nunca '*arrive to' y tampoco 'at' para una ciudad).",
 "feedback_by_distractor": {
  "a": "En inglés nunca usamos 'to' después de 'arrive' ('*arrive to' es un error frecuente por calco del español).",
  "b": "'arrive at' se usa para lugares concretos (el aeropuerto, la estación, el hotel), no para una ciudad completa como Rome.",
  "d": "'arrive on' solo aparece con fechas o días ('arrive on Friday'), no antes del nombre de una ciudad."
 },
 "explanation_es": "Regla clave: 'arrive in' + ciudad/país; 'arrive at' + edificio, estación o aeropuerto; jamás '*arrive to'.",
 "example_en": "Our evening flight arrives in Rome at 8:20 p.m.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L01-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "by",
 "accepted_answers": [
  "by"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Usamos 'by' sin artículo delante de 'train' ('by train').",
 "feedback_incorrect_es": "Para indicar el medio de transporte general sin artículo usamos 'by' ('by train').",
 "common_error_feedback": {
  "in": "En inglés el medio de transporte general sin artículo lleva 'by' ('by train'), no 'in'.",
  "on": "'on' necesita artículo o posesivo ('on the train'); sin artículo se dice 'by train'.",
  "by the": "Con 'by' no se añade artículo: escribe solo 'by'."
 },
 "explanation_es": "Estructura fija: 'by + medio de transporte' sin 'a/the' ('by train, by plane, by car').",
 "example_en": "Clara prefers to travel between cities by train.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L01-EX04' and ev.version_number = 1),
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
 "feedback_correct_es": "¡Exacto! Un aeropuerto es un punto específico, así que usamos 'arrive at the airport'.",
 "feedback_incorrect_es": "Para lugares concretos como aeropuertos, estaciones y hoteles usamos 'arrive at'.",
 "common_error_feedback": {
  "to": "Nunca se usa 'to' después de 'arrive': para un aeropuerto escribe 'at'.",
  "in": "'arrive in' se reserva para ciudades y países; para un aeropuerto específico usa 'at'."
 },
 "explanation_es": "'arrive at the airport / the station / the hotel' vs. 'arrive in Madrid / Portugal'.",
 "example_en": "Passengers should arrive at the airport two hours early.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L01-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "How long does the flight take?",
 "expected_token_order": [
  "How",
  "long",
  "does",
  "the",
  "flight",
  "take?"
 ],
 "accepted_answers": [
  "How long does the flight take?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'How long does the flight take?' es la pregunta natural para consultar duración de un viaje.",
 "feedback_incorrect_es": "Revisa el orden: 'How long' + auxiliar 'does' + sujeto 'the flight' + verbo base 'take?'.",
 "explanation_es": "Para preguntar la duración de un trayecto usamos siempre 'How long does [the flight/train] take?'.",
 "example_en": "How long does the flight take? — About two hours.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L01-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R2",
  "L3": "R4",
  "L4": "R1"
 },
 "feedback_correct_es": "¡Excelente! Dominas el contraste entre tipos de vehículos y destinos con 'arrive'.",
 "feedback_incorrect_es": "Revisa cada pareja: get on/off → train/bus/plane; get into/out of → taxi/rental car; arrive in → Lisbon/Canada; arrive at → Central Station/airport.",
 "explanation_es": "Asociar cada preposición con la categoría de vehículo o lugar elimina dudas al hablar de traslados.",
 "example_en": "Get off the train, get into a taxi, arrive in Lisbon, arrive at the airport.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L02-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "flew",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Correcto! 'flew' es la forma irregular en pasado simple de 'fly'.",
 "feedback_incorrect_es": "'fly' es un verbo irregular: su pasado simple es 'flew' (no '*flied' ni el participio 'flown').",
 "feedback_by_distractor": {
  "a": "'fly' es irregular; la forma regular '*flied' no existe en inglés estándar.",
  "c": "'flown' es el participio pasado (se usa con 'have/has flown'), no el pasado simple.",
  "d": "'fly' está en presente; la expresión 'Last summer' exige pasado simple ('flew')."
 },
 "explanation_es": "Tabla de formas del verbo 'fly': fly (base) → flew (pasado simple) → flown (participio).",
 "example_en": "Last summer, we flew to Lima and stayed with friends.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L02-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "bought",
 "accepted_answers": [
  "bought"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! El pasado simple irregular de 'buy' es 'bought'.",
 "feedback_incorrect_es": "'buy' es irregular: su pasado simple es 'bought' (con 'gh' muda).",
 "common_error_feedback": {
  "buyed": "'buy' es irregular; '*buyed' no existe. Escribe 'bought'.",
  "brought": "'brought' es el pasado de 'bring' (traer); el pasado de 'buy' (comprar) es 'bought' (sin 'r')."
 },
 "explanation_es": "No confundas 'buy → bought' (comprar) con 'bring → brought' (traer).",
 "example_en": "Martin bought a round-trip ticket at the station yesterday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L02-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "spent",
 "accepted_answers": [
  "spent"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! El pasado simple irregular de 'spend' es 'spent'.",
 "feedback_incorrect_es": "'spend' cambia la '-d' final por '-t' en pasado simple: 'spent'.",
 "common_error_feedback": {
  "spended": "'spend' es irregular; nunca se añade '-ed'. El pasado simple es 'spent'.",
  "spend": "Falta conjugarlo en pasado simple: cambia la 'd' final por 't' ('spent')."
 },
 "explanation_es": "Patrón útil de verbos en -nd → -nt: spend → spent, send → sent, lend → lent.",
 "example_en": "They spent three nights at a quiet boutique hotel.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L02-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Did you miss your flight?",
 "expected_token_order": [
  "Did",
  "you",
  "miss",
  "your",
  "flight?"
 ],
 "accepted_answers": [
  "Did you miss your flight?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Orden interrogativo exacto en pasado simple: 'Did + sujeto + forma base'.",
 "feedback_incorrect_es": "En preguntas en pasado simple coloca primero 'Did', luego el sujeto 'you', después el verbo base 'miss' y el objeto 'your flight?'.",
 "explanation_es": "Toda pregunta cerrada en pasado simple (sin 'be') sigue: Did + sujeto + verbo base + complemento?",
 "example_en": "Did you miss your flight? — No, I arrived just in time.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L02-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "We didn't drive to the airport.",
 "accepted_answers": [
  "We didn't drive to the airport.",
  "We did not drive to the airport."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Excelente! Usaste 'didn't' y devolviste 'drove' a su forma base 'drive'.",
 "feedback_incorrect_es": "Recuerda: tras 'didn't' (o 'did not'), el verbo vuelve a su forma base ('drive', no 'drove'): 'We didn't drive to the airport.'.",
 "common_error_feedback": {
  "we didn't drove to the airport": "Después de 'didn't' nunca se repite el pasado: cambia 'drove' por la forma base 'drive'.",
  "we did not drove to the airport": "Después de 'did not' el verbo debe ir en forma base: 'drive'."
 },
 "explanation_es": "En negativo de pasado simple solo el auxiliar 'didn't' marca el pasado; el verbo principal va siempre en forma base.",
 "example_en": "We didn't drive to the airport; we took the metro.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L02-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
 "expected_answer": "No, I didn't.",
 "accepted_answers": [
  "No, I didn't.",
  "No, I did not.",
  "No, we didn't.",
  "No, we did not."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! Las respuestas cortas en pasado simple repiten el auxiliar 'did / didn't'.",
 "feedback_incorrect_es": "A una pregunta con 'Did you…?' respondemos en negativo corto con 'No, I didn't.' (o 'No, I did not.').",
 "common_error_feedback": {
  "no, i don't": "'don't' es presente simple; como la pregunta usa 'Did', responde con 'No, I didn't.'.",
  "no, i wasn't": "'wasn't' corresponde a preguntas con 'were/was', no con 'Did'. Usa 'No, I didn't.'."
 },
 "explanation_es": "Respuesta corta en pasado simple: 'Yes, I did.' / 'No, I didn't.'.",
 "example_en": "Did you lose your passport? — No, I didn't.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L03-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "We are going to visit Lisbon in October.",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Exacto! Contiene los tres elementos obligatorios: 'are' + 'going to' + forma base 'visit'.",
 "feedback_incorrect_es": "La estructura completa es 'sujeto + am/is/are + going to + verbo en forma base': 'We are going to visit Lisbon in October.'.",
 "feedback_by_distractor": {
  "a": "Falta el verbo 'be' ('are') antes de 'going to'. Nunca omitas 'am/is/are'.",
  "b": "Después de 'going to' el verbo va en forma base ('visit'), nunca con '-ing' ('*visiting').",
  "d": "La construcción de futuro usa 'going to', nunca '*go to' después de 'are'."
 },
 "explanation_es": "Fórmula exacta: Sujeto + am/is/are + going to + forma base.",
 "example_en": "We are going to visit Lisbon in October.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L03-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "isn't going to get",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! Para 'Marco' (he) el negativo de 'be going to' es 'isn't going to get'.",
 "feedback_incorrect_es": "Con tercera persona singular ('Marco' = he) negamos con 'isn't going to + verbo base'.",
 "feedback_by_distractor": {
  "a": "'aren't' es para plural o 'you'; Marco es singular (he → isn't).",
  "c": "Con 'be going to' negamos el verbo 'be' ('isn't'), nunca con 'doesn't'.",
  "d": "Falta el verbo 'be' ('is'): nunca decimos '*Marco not going to get'."
 },
 "explanation_es": "Negativo con 'be going to': I'm not / he-she-it isn't / we-you-they aren't + going to + forma base.",
 "example_en": "Marco isn't going to get a rental car.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L03-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "is going to book",
 "accepted_answers": [
  "is going to book",
  "'s going to book"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! Para Sofia (she) usamos 'is going to book'.",
 "feedback_incorrect_es": "Combina 'is' (para Sofia) + 'going to' + el verbo base 'book': 'is going to book'.",
 "common_error_feedback": {
  "going to book": "Falta el verbo 'be' ('is') delante de 'going to': escribe 'is going to book'.",
  "are going to book": "Sofia es tercera persona singular (she): usa 'is going to book', no 'are'."
 },
 "explanation_es": "Tercera persona singular con 'be going to': Sofia is going to book a hotel.",
 "example_en": "Sofia is going to book a hotel near the main station tonight.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L03-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "Are",
 "accepted_answers": [
  "Are"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Para el sujeto 'you' la pregunta con 'be going to' comienza con 'Are'.",
 "feedback_incorrect_es": "En preguntas con 'be going to' invertimos el verbo 'be' y el sujeto: 'Are you going to…?'.",
 "common_error_feedback": {
  "do": "No usamos 'Do' con 'going to'; el auxiliar siempre es el verbo 'be': 'Are you going to…?'.",
  "is": "Con el sujeto 'you' usamos 'Are', nunca 'Is'."
 },
 "explanation_es": "Preguntas con 'be going to': Am I / Is he-she / Are you-we-they + going to + forma base?",
 "example_en": "Are you going to travel by train or by plane?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L03-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Where are you going to stay?",
 "expected_token_order": [
  "Where",
  "are",
  "you",
  "going",
  "to",
  "stay?"
 ],
 "accepted_answers": [
  "Where are you going to stay?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Orden interrogativo exacto: 'Where + are + you + going to + stay?'.",
 "feedback_incorrect_es": "Coloca primero la palabra interrogativa 'Where', luego 'are you', después 'going to' y al final 'stay?'.",
 "explanation_es": "Pregunta abierta con 'be going to': Wh- + am/is/are + sujeto + going to + verbo base?",
 "example_en": "Where are you going to stay? — Near downtown.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L03-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R2",
  "L2": "R3",
  "L3": "R1",
  "L4": "R4"
 },
 "feedback_correct_es": "¡Excelente! Conectaste cada estructura afirmativa, negativa e interrogativa con su cierre lógico.",
 "feedback_incorrect_es": "Revisa signos de puntuación y sentido: 'Are you going to…?' lleva signo de interrogación (R3); 'She isn't going to…' encaja con 'she prefers to walk' (R1); 'We're going to…' con 'our itinerary together' (R4).",
 "explanation_es": "Observar concordancia de pronombres ('she/she', 'we/our') y puntuación ('?') ayuda a construir oraciones coherentes.",
 "example_en": "I'm going to book a double room; She isn't going to take a taxi.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L04-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Because the mountain roads are narrow.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Day 2 (Saturday): \"We are not going to rent a car because the mountain roads are narrow.\"",
 "feedback_correct_es": "¡Correcto! El itinerario explica claramente: 'because the mountain roads are narrow'.",
 "feedback_incorrect_es": "Revisa el párrafo de 'Day 2 (Saturday)': allí explican la razón exacta por la que no alquilan auto.",
 "feedback_by_distractor": {
  "a": "El texto no dice que los boletos de tren sean gratuitos.",
  "c": "El hotel sí tiene recepción ('front desk', mencionado en el Día 3).",
  "d": "El vuelo de regreso es el domingo por la tarde; a las 9:10 a. m. sale el tren del sábado a Sintra."
 },
 "explanation_es": "Buscar el conector 'because' en el texto te lleva directamente a la causa solicitada.",
 "example_en": "We are not going to rent a car because the mountain roads are narrow.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L04-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "Breakfast and Wi-Fi.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Guest Review: \"Breakfast and Wi-Fi were included in the room rate\"",
 "feedback_correct_es": "¡Exacto! Clara indica expresamente que el desayuno y el Wi-Fi estaban incluidos.",
 "feedback_incorrect_es": "Vuelve a leer la sección 'Guest Review': Clara lista exactamente qué estaba incluido en la tarifa.",
 "feedback_by_distractor": {
  "a": "El transporte al aeropuerto ('airport shuttle') NO estaba incluido, y el estacionamiento no se menciona.",
  "c": "Los boletos de tren y los pasteles forman parte del itinerario, no de la tarifa del hotel.",
  "d": "Clara tuvo que tomar un taxi por su cuenta; no estaba incluido ni se menciona la cena."
 },
 "explanation_es": "En reseñas de alojamiento distingue siempre la cláusula con 'were included' de la introducida por 'However, ... was not included'.",
 "example_en": "Breakfast and Wi-Fi were included in the room rate.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L04-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Guest Review: \"However, airport shuttle service was not included, so I took a taxi.\"",
 "feedback_correct_es": "¡Bien detectado! Es Falso: la reseña indica expresamente que el servicio de traslado al aeropuerto NO estaba incluido.",
 "feedback_incorrect_es": "Lee la última oración de la reseña: 'airport shuttle service was NOT included, so I took a taxi.'",
 "feedback_by_distractor": {
  "true": "Es falso: Clara aclara 'airport shuttle service was not included, so I took a taxi'."
 },
 "explanation_es": "El conector 'However' suele introducir un contraste o una excepción importante en textos de viajes.",
 "example_en": "Airport shuttle service was not included, so she took a taxi.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L04-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "true_false",
 "correct_option_id": "true",
 "expected_answer": "True",
 "accepted_answers": [
  "true"
 ],
 "evidence_span": "Day 3 (Sunday): \"Check out before 11:00 a.m., leave our baggage at the front desk\"",
 "feedback_correct_es": "¡Correcto! Es Verdadero: el itinerario del domingo indica dejar el equipaje en la recepción ('front desk') tras hacer el check-out.",
 "feedback_incorrect_es": "Revisa 'Day 3 (Sunday)': dice exactamente 'Check out before 11:00 a.m., leave our baggage at the front desk'.",
 "feedback_by_distractor": {
  "false": "Es verdadero: en el Día 3 planean dejar el equipaje en el 'front desk' después del check-out."
 },
 "explanation_es": "'front desk' es el término estándar en inglés US para la recepción de un hotel.",
 "example_en": "They plan to leave their baggage at the front desk after check-out.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L04-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R4",
  "L3": "R1",
  "L4": "R2"
 },
 "evidence_span": "Day 1: \"Arrive at Lisbon Airport at 10:30 a.m.\" · \"check in at Riverview Hotel at 2:00 p.m.\" · Day 2: \"Leave Rossio Station by train at 9:10 a.m.\" · Day 3: \"Check out before 11:00 a.m.\"",
 "feedback_correct_es": "¡Excelente! Ubicaste con exactitud los cuatro horarios del itinerario.",
 "feedback_incorrect_es": "Verifica cada horario en el texto: llegada aeropuerto 10:30 a.m., check-in 2:00 p.m., tren a Sintra 9:10 a.m., límite de check-out 11:00 a.m.",
 "explanation_es": "Escanear horas con a.m./p.m. es la forma más rápida de verificar un itinerario real.",
 "example_en": "Airport arrival: 10:30 a.m.; Check-in: 2:00 p.m.; Train: 9:10 a.m.; Check-out: 11:00 a.m.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L04-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "12",
 "accepted_answers": [
  "12",
  "twelve"
 ],
 "evidence_span": "Guion de anuncio: \"Attention, passengers on Flight EA 418 to Lisbon. Boarding is now open at Gate 12.\"",
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! El anuncio indica que el embarque del vuelo EA 418 es en la puerta 12 ('Gate 12').",
 "feedback_incorrect_es": "Revisa el inicio del guion del anuncio de aeropuerto: 'Boarding is now open at Gate 12.'",
 "common_error_feedback": {
  "11": "11:00 a.m. es la hora de check-out del hotel; la puerta de embarque del vuelo es 12.",
  "418": "418 es el número de vuelo ('Flight EA 418'), no el número de puerta; la puerta es 12."
 },
 "explanation_es": "En anuncios de aeropuerto diferencia siempre 'Flight [número]' de 'Gate [puerta]'.",
 "example_en": "Boarding is now open at Gate 12.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L05-EX01' and ev.version_number = 1),
    $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "I have a reservation under the name Torres.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! 'I have a reservation under the name…' es la expresión natural y estándar en hoteles.",
 "feedback_incorrect_es": "Para indicar a nombre de quién está una reserva usamos siempre 'I have a reservation under the name…'.",
 "feedback_by_distractor": {
  "a": "En inglés la preposición fija con reservas es 'under the name', no 'in the name'.",
  "c": "Al llegar al hotel ya tienes la reserva ('I have a reservation') y se usa 'under the name', no 'over'.",
  "d": "No decimos '*I am a reservation'; usamos el verbo 'have' ('I have a reservation')."
 },
 "explanation_es": "Memoriza la fórmula completa: 'I have a reservation under the name [apellido] for [N] nights.'",
 "example_en": "I have a reservation under the name Torres for three nights.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L05-EX02' and ev.version_number = 1),
    $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "check-out",
 "accepted_answers": [
  "check-out",
  "check out",
  "checkout"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! 'What time is check-out?' es la pregunta estándar para saber a qué hora debes entregar la habitación.",
 "feedback_incorrect_es": "Para preguntar la hora de salida del hotel usamos 'check-out': 'What time is check-out?'.",
 "common_error_feedback": {
  "check-in": "'check-in' es el registro de entrada; para la salida de la habitación se usa 'check-out'.",
  "check in": "'check-in' es la entrada al hotel; para la entrega de la habitación mañana usa 'check-out'."
 },
 "explanation_es": "Contraste esencial en hoteles: 'check-in' (entrada/registro) vs. 'check-out' (salida/entrega de llave).",
 "example_en": "Excuse me, what time is check-out tomorrow morning?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L05-EX03' and ev.version_number = 1),
    $json${
 "exercise_type": "word_ordering",
 "expected_answer": "We're going to stay near downtown.",
 "expected_token_order": [
  "We're",
  "going",
  "to",
  "stay",
  "near",
  "downtown."
 ],
 "accepted_answers": [
  "We're going to stay near downtown."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": true,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! Orden exacto: 'We're + going to + stay + near downtown.'.",
 "feedback_incorrect_es": "Revisa el orden: primero 'We're going to', luego el verbo base 'stay' y al final el lugar 'near downtown.'.",
 "explanation_es": "Recuerda que 'downtown' funciona sin artículo delante ('near downtown', 'go downtown').",
 "example_en": "We're going to stay near downtown.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L05-EX04' and ev.version_number = 1),
    $json${
 "exercise_type": "sentence_transformation",
 "expected_answer": "We arrived in Lisbon at noon.",
 "accepted_answers": [
  "We arrived in Lisbon at noon."
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Muy bien! Sustituiste el error '*arrived to' por 'arrived in Lisbon' (ciudad).",
 "feedback_incorrect_es": "Con el nombre de una ciudad como Lisbon debemos usar 'in', nunca 'to': 'We arrived in Lisbon at noon.'.",
 "common_error_feedback": {
  "we arrived at lisbon at noon": "'arrive at' es para estaciones, hoteles o aeropuertos; para una ciudad completa usa 'in': 'We arrived in Lisbon at noon.'.",
  "we arrived to lisbon at noon": "'arrive to' es incorrecto en inglés; sustituye 'to' por 'in'."
 },
 "explanation_es": "Con ciudades y países usamos siempre 'arrive in' ('We arrived in Lisbon').",
 "example_en": "We arrived in Lisbon at noon.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L05-EX05' and ev.version_number = 1),
    $json${
 "exercise_type": "matching",
 "expected_pairs": {
  "L1": "R3",
  "L2": "R1",
  "L3": "R4",
  "L4": "R2"
 },
 "feedback_correct_es": "¡Excelente! Dominas las cuatro equivalencias US/UK más frecuentes en viajes internacionales.",
 "feedback_incorrect_es": "Revisa cada pareja US ↔ UK: vacation ↔ holiday, round-trip ticket ↔ return ticket, carry-on bag ↔ hand luggage, rental car ↔ hire car.",
 "explanation_es": "Reconocer ambas variedades te permite desenvolverte con soltura en aeropuertos de América y Europa.",
 "example_en": "vacation/holiday · round-trip/return ticket · carry-on bag/hand luggage · rental/hire car.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  ),
  (
    (select ev.id from public.exercise_versions as ev where ev.exercise_id = 'A2-U02-L05-EX06' and ev.version_number = 1),
    $json${
 "exercise_type": "short_answer",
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
  "strip_terminal_punctuation": true
 },
 "feedback_correct_es": "¡Correcto! El pasado simple irregular de 'leave' (salir/partir) es 'left'.",
 "feedback_incorrect_es": "'leave' es un verbo irregular: su pasado simple es 'left' ('Our train left at 6:45 a.m.').",
 "common_error_feedback": {
  "leaved": "'leave' es irregular; '*leaved' no existe. Escribe 'left'.",
  "live": "'live' significa vivir; el pasado de 'leave' (partir) es 'left'."
 },
 "explanation_es": "Verbo irregular de horarios y salidas: leave → left.",
 "example_en": "Our train left at 6:45 a.m. yesterday.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
  )
on conflict (exercise_version_id) do nothing;

-- 4. Prerrequisitos intra-unidad (4 enlaces; A2-U02-L01 se desbloquea al aprobar la evaluación de la unidad anterior)
insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id)
values
  ('A2-U02-L02', 'A2-U02-L01'),
  ('A2-U02-L03', 'A2-U02-L02'),
  ('A2-U02-L04', 'A2-U02-L03'),
  ('A2-U02-L05', 'A2-U02-L04')
on conflict (lesson_id, prerequisite_lesson_id) do nothing;

-- 5. Banco de Smart Review de A2-U02 (9 ítems publicados)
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
    'REV-A2-U02-L01-01',
    'A2-U02',
    'A2-U02-L01',
    'grammar_concept',
    'GRM-A2-04',
    'A2-U02-L01-EX01',
    'Preposiciones de medios de transporte',
    'Expresión correcta para desplazarse caminando evitando la traducción literal del español.',
    'published'
  ),
  (
    'REV-A2-U02-L01-02',
    'A2-U02',
    'A2-U02-L01',
    'grammar_concept',
    'GRM-A2-04',
    'A2-U02-L01-EX02',
    'Preposiciones con el verbo arrive según el destino',
    'Preposición adecuada tras el verbo de llegada cuando el destino es una ciudad o país.',
    'published'
  ),
  (
    'REV-A2-U02-L02-01',
    'A2-U02',
    'A2-U02-L02',
    'grammar_concept',
    'GRM-A2-02',
    'A2-U02-L02-EX01',
    'Verbos irregulares de viaje en pasado simple',
    'Pasado simple irregular de un verbo clave de desplazamiento aéreo.',
    'published'
  ),
  (
    'REV-A2-U02-L02-02',
    'A2-U02',
    'A2-U02-L02',
    'grammar_concept',
    'GRM-A2-02',
    'A2-U02-L02-EX05',
    'Negativas en pasado simple con verbos de transporte',
    'Transformación a negativo en pasado simple manteniendo el verbo principal en forma base.',
    'published'
  ),
  (
    'REV-A2-U02-L03-01',
    'A2-U02',
    'A2-U02-L03',
    'grammar_concept',
    'GRM-A2-05',
    'A2-U02-L03-EX01',
    'Planes futuros con be going to en afirmativo',
    'Estructura afirmativa completa con auxiliar y forma base para expresar planes de viaje.',
    'published'
  ),
  (
    'REV-A2-U02-L03-02',
    'A2-U02',
    'A2-U02-L03',
    'grammar_concept',
    'GRM-A2-05',
    'A2-U02-L03-EX02',
    'Planes futuros en negativo con tercera persona',
    'Forma negativa en tercera persona singular para descartar planes futuros.',
    'published'
  ),
  (
    'REV-A2-U02-L04-01',
    'A2-U02',
    'A2-U02-L04',
    'lesson_objective',
    'VOC-A2-02-10',
    'A2-U02-L04-EX05',
    'Lectura de itinerarios y horarios de viaje',
    'Localizar horarios y secuencias de desplazamiento en un itinerario de viaje real.',
    'published'
  ),
  (
    'REV-A2-U02-L05-01',
    'A2-U02',
    'A2-U02-L05',
    'functional_phrase',
    'VOC-A2-02-13',
    'A2-U02-L05-EX01',
    'Confirmar una reserva en la recepción del hotel',
    'Fórmula cortés para anunciar una reserva de alojamiento en la recepción.',
    'published'
  ),
  (
    'REV-A2-U02-L05-02',
    'A2-U02',
    'A2-U02-L05',
    'vocabulary_item',
    'VOC-A2-02-03',
    'A2-U02-L05-EX05',
    'Vocabulario de viajes: variantes US y UK',
    'Reconocimiento de equivalentes clave entre inglés estadounidense y británico en viajes.',
    'published'
  )
on conflict (id) do nothing;

-- 6. Evaluación de unidad A2-U02-ASSESS (v1 published, 10 ítems + 10 claves aisladas)
insert into public.unit_assessments (
  id,
  unit_id,
  current_published_version_id,
  status
)
values (
  'A2-U02-ASSESS',
  'A2-U02',
  null,
  'published'
)
on conflict (id) do nothing;

do $seed$
begin
  if not exists (
    select 1
    from public.assessment_versions
    where id = '30000000-0000-4000-8000-000000220101'::uuid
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
      '30000000-0000-4000-8000-000000220101'::uuid,
      'A2-U02-ASSESS',
      1,
      'draft',
      'Unit Assessment A2-U02 — Travel & Holidays',
      'Evaluación de Unidad A2-U02 — Viajes y vacaciones',
      80,
      12,
      $json${
 "outcomes_assessed": [
  "A2-U02-OUT-01",
  "A2-U02-OUT-02",
  "A2-U02-OUT-03",
  "A2-U02-OUT-04"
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
 "limitations_disclosure_es": "Esta evaluación mide comprensión lectora de itinerarios y precisión gramatical/léxica de A2-U02 mediante ítems objetivos. La tarea de escritura incluida se autoevalúa con rúbrica y no otorga calificación automática ni certifica dominio CEFR oficial.",
 "weighting": {
  "multiple_choice": 3,
  "fill_in_the_blank": 3,
  "word_ordering": 2,
  "reading_comprehension_and_tf": 2
 }
}$json$::jsonb,
      $json${
 "source_marker": "original_content",
 "title_en": "Porto Weekend Booking Confirmation & Travel Plan",
 "passage_en": "Booking Confirmation — Atlantic Plaza Hotel (Porto)\nGuest: Mateo Navarro | Check-in: Friday, May 8 at 3:00 p.m. | Check-out: Sunday, May 10 at 11:00 a.m.\nRoom Type: Single room with breakfast and free Wi-Fi included. Airport transfer is not included.\n\nTravel Note: Last year, Mateo flew to Porto with his sister and stayed far from downtown. This time, he is going to travel from Lisbon by train and arrive at Campanha Station at 1:40 p.m. He is not going to rent a car because he wants to explore the old district on foot and take a river cruise on Saturday afternoon.",
 "word_count": 102
}$json$::jsonb,
      $json${
 "task_id": "A2-U02-ASSESS-PROD",
 "scored_automatically": false,
 "outcome_refs": [
  "A2-U02-OUT-01",
  "A2-U02-OUT-02",
  "A2-U02-OUT-03",
  "A2-U02-OUT-04"
 ],
 "instruction_es": "Tarea productiva guiada (autoevaluada, sin calificación automática): Redacta un correo breve de 75–100 palabras para un hotel o un amigo explicando un próximo viaje (cómo vas a viajar, a qué hora llegas y dos planes con 'be going to') y mencionando brevemente una experiencia de un viaje anterior en pasado simple.",
 "model_answer_en": "Hi Daniel,\n\nI'm going to visit Porto next month for a three-day vacation. Last year I flew there with my cousin and stayed far from downtown, so this time I booked a small hotel near the river. My train arrives at Campanha Station at 1:40 p.m., and I'm going to walk to the hotel on foot. On Saturday, I'm going to go sightseeing in the historic center and visit two local bookshops. I'm not going to rent a car. Let's meet for coffee if you're free!\n\nBest,\nSofia",
 "self_assessment_rubric_es": [
  "Uso preciso de preposiciones de transporte ('by train/plane', 'on foot', 'arrive in/at').",
  "Al menos dos planes futuros formados correctamente con 'be going to + forma base' (afirmativo y/o negativo).",
  "Al menos dos verbos en pasado simple bien conjugados al referir un viaje anterior.",
  "Extensión adecuada (75–100 palabras) con tono natural de correo real."
 ]
}$json$::jsonb
    );

    -- Insertar los 10 ítems públicos de A2-U02-ASSESS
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
        '40000000-0000-4000-8000-000000220101'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q01',
        1,
        'multiple_choice',
        'A2-U02-OUT-03',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q01",
 "type": "multiple_choice",
 "outcome_ref": "A2-U02-OUT-03",
 "instruction_es": "Elige la oración completamente correcta sobre transporte y llegada.",
 "prompt": "¿Cuál de las siguientes oraciones NO tiene errores?",
 "options": [
  {
   "id": "a",
   "text": "We arrived to the airport by the taxi."
  },
  {
   "id": "b",
   "text": "We arrived at the airport by taxi."
  },
  {
   "id": "c",
   "text": "We arrived in the airport on taxi."
  },
  {
   "id": "d",
   "text": "We arrived to the airport in taxi."
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220102'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q02',
        2,
        'multiple_choice',
        'A2-U02-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q02",
 "type": "multiple_choice",
 "outcome_ref": "A2-U02-OUT-01",
 "instruction_es": "Selecciona la forma verbal correcta en pasado simple negativo.",
 "prompt": "Traffic was light, so we ___ our early train.",
 "options": [
  {
   "id": "a",
   "text": "didn't missed"
  },
  {
   "id": "b",
   "text": "not missed"
  },
  {
   "id": "c",
   "text": "didn't miss"
  },
  {
   "id": "d",
   "text": "don't missed"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220103'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q03',
        3,
        'multiple_choice',
        'A2-U02-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q03",
 "type": "multiple_choice",
 "outcome_ref": "A2-U02-OUT-02",
 "instruction_es": "Elige la opción correcta para expresar un plan de viaje decidido.",
 "prompt": "Elena and Hugo already bought their tickets. They ___ to Lisbon next week.",
 "options": [
  {
   "id": "a",
   "text": "going to fly"
  },
  {
   "id": "b",
   "text": "are going to fly"
  },
  {
   "id": "c",
   "text": "are going to flying"
  },
  {
   "id": "d",
   "text": "is going to fly"
  }
 ],
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220104'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q04',
        4,
        'fill_in_the_blank',
        'A2-U02-OUT-03',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q04",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U02-OUT-03",
 "instruction_es": "Completa con la preposición correcta para desplazarse a pie.",
 "prompt": "Completa con 1 palabra para indicar 'a pie':",
 "stimulus": "Our hotel is next to the museum, so we can go ___ foot.",
 "input_hint_es": "Escribe 1 preposición en inglés.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220105'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q05',
        5,
        'fill_in_the_blank',
        'A2-U02-OUT-01',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q05",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U02-OUT-01",
 "instruction_es": "Completa con el pasado simple irregular del verbo 'drive'.",
 "prompt": "Escribe el pasado simple irregular de 'drive' (1 palabra):",
 "stimulus": "Last autumn, they ___ (drive) along the coast in a rental car.",
 "input_hint_es": "Escribe 1 verbo irregular en pasado simple.",
 "skill_tags": [
  "grammar"
 ],
 "grammar_tags": [
  "GRM-A2-02"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220106'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q06',
        6,
        'fill_in_the_blank',
        'A2-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q06",
 "type": "fill_in_the_blank",
 "outcome_ref": "A2-U02-OUT-04",
 "instruction_es": "Completa con la preposición usada en la fórmula fija para confirmar una reserva.",
 "prompt": "Completa con 1 palabra en inglés:",
 "stimulus": "Good evening, I have a reservation ___ the name Morales.",
 "input_hint_es": "Escribe 1 preposición en inglés.",
 "skill_tags": [
  "vocabulary",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220107'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q07',
        7,
        'word_ordering',
        'A2-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q07",
 "type": "word_ordering",
 "outcome_ref": "A2-U02-OUT-04",
 "instruction_es": "Ordena las palabras para preguntar la hora de salida del hotel.",
 "prompt": "Construye la pregunta de recepción correctamente:",
 "tokens": [
  "is",
  "time",
  "check-out?",
  "What"
 ],
 "skill_tags": [
  "grammar",
  "spoken_interaction_guided"
 ],
 "grammar_tags": [
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220108'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q08',
        8,
        'word_ordering',
        'A2-U02-OUT-02',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q08",
 "type": "word_ordering",
 "outcome_ref": "A2-U02-OUT-02",
 "instruction_es": "Ordena las palabras para preguntar si alguien va a reservar un hotel.",
 "prompt": "Construye la pregunta sobre planes futuros:",
 "tokens": [
  "hotel?",
  "book",
  "you",
  "to",
  "a",
  "going",
  "Are"
 ],
 "skill_tags": [
  "grammar",
  "writing"
 ],
 "grammar_tags": [
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "medium",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220109'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q09',
        9,
        'reading_comprehension',
        'A2-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q09",
 "type": "reading_comprehension",
 "outcome_ref": "A2-U02-OUT-04",
 "instruction_es": "Responde según el texto 'Porto Weekend Booking Confirmation & Travel Plan'.",
 "prompt": "¿Cómo va a viajar Mateo desde Lisboa hasta Oporto esta vez?",
 "options": [
  {
   "id": "a",
   "text": "By plane with his sister."
  },
  {
   "id": "b",
   "text": "By train, arriving at Campanha Station."
  },
  {
   "id": "c",
   "text": "In a rental car from the airport."
  },
  {
   "id": "d",
   "text": "By airport transfer provided by the hotel."
  }
 ],
 "skill_tags": [
  "reading"
 ],
 "grammar_tags": [
  "GRM-A2-04",
  "GRM-A2-05"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220110'::uuid,
        '30000000-0000-4000-8000-000000220101'::uuid,
        'A2-U02-ASSESS-Q10',
        10,
        'true_false',
        'A2-U02-OUT-04',
        1,
        $json${
 "exercise_id": "A2-U02-ASSESS-Q10",
 "type": "true_false",
 "outcome_ref": "A2-U02-OUT-04",
 "instruction_es": "Responde Verdadero o Falso según el texto 'Porto Weekend Booking Confirmation & Travel Plan'.",
 "prompt": "Airport transfer is included in Mateo's reservation at Atlantic Plaza Hotel.",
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
  "GRM-A2-04"
 ],
 "vocabulary_tags": [
  "VOC-A2-02"
 ],
 "difficulty": "easy",
 "points": 1
}$json$::jsonb
      )
    ;

    -- Insertar las 10 claves aisladas de A2-U02-ASSESS
    insert into public.assessment_answer_keys (assessment_item_id, answer_spec)
    values
      (
        '40000000-0000-4000-8000-000000220101'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "We arrived at the airport by taxi.",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Exacto! Usa 'arrive at' para el aeropuerto (lugar específico) y 'by taxi' sin artículo.",
 "feedback_incorrect_es": "La forma correcta combina 'arrived at the airport' y 'by taxi' sin artículo.",
 "feedback_by_distractor": {
  "a": "Contiene dos errores: '*arrived to' es incorrecto y con 'by' no se añade artículo ('*by the taxi').",
  "c": "Para un aeropuerto se usa 'at' (no 'in') y el transporte general lleva 'by taxi' (no 'on taxi').",
  "d": "Nunca decimos '*arrived to' ni '*in taxi' sin artículo."
 },
 "explanation_es": "'arrive at' + aeropuerto/estación + 'by + medio de transporte' sin artículo.",
 "example_en": "We arrived at the airport by taxi.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220102'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "c",
 "expected_answer": "didn't miss",
 "accepted_answers": [
  "c"
 ],
 "feedback_correct_es": "¡Correcto! Después de 'didn't', el verbo principal permanece en forma base ('miss').",
 "feedback_incorrect_es": "En negativo de pasado simple usamos siempre 'didn't + verbo en forma base' ('didn't miss').",
 "feedback_by_distractor": {
  "a": "No se añade '-ed' después de 'didn't' ('*didn't missed' duplica el pasado).",
  "b": "Falta el auxiliar 'did' para formar el negativo en pasado simple.",
  "d": "'don't' es presente simple y además nunca se combina con '-ed'."
 },
 "explanation_es": "Regla de pasado negativo: didn't + verbo base ('didn't miss').",
 "example_en": "Traffic was light, so we didn't miss our early train.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220103'::uuid,
        $json${
 "exercise_type": "multiple_choice",
 "correct_option_id": "b",
 "expected_answer": "are going to fly",
 "accepted_answers": [
  "b"
 ],
 "feedback_correct_es": "¡Muy bien! Con 'They' usamos 'are going to' + verbo base 'fly'.",
 "feedback_incorrect_es": "Para el sujeto plural 'They', la forma completa es 'are going to fly'.",
 "feedback_by_distractor": {
  "a": "Falta el verbo 'be' ('are') antes de 'going to'.",
  "c": "Después de 'going to' va la forma base ('fly'), nunca '-ing' ('*flying').",
  "d": "'is' es para singular; el sujeto 'They' exige 'are'."
 },
 "explanation_es": "Planes decididos: They are going to fly to Lisbon next week.",
 "example_en": "They are going to fly to Lisbon next week.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220104'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "on",
 "accepted_answers": [
  "on"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Exacto! Caminar a pie siempre se expresa con 'on foot'.",
 "feedback_incorrect_es": "La expresión fija para desplazarse a pie es 'on foot' (nunca '*by foot').",
 "common_error_feedback": {
  "by": "Con vehículos usamos 'by', pero a pie es siempre 'on foot'.",
  "in": "Para caminar a pie usamos la preposición 'on' ('on foot')."
 },
 "explanation_es": "Recuerda la excepción fija: by train / by bus / by car, pero 'on foot'.",
 "example_en": "We can go to the museum on foot.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220105'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "drove",
 "accepted_answers": [
  "drove"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Muy bien! El pasado simple irregular de 'drive' es 'drove'.",
 "feedback_incorrect_es": "'drive' es un verbo irregular: su pasado simple es 'drove'.",
 "common_error_feedback": {
  "drived": "'drive' es irregular; '*drived' no existe. Escribe 'drove'.",
  "driven": "'driven' es el participio pasado; el pasado simple es 'drove'."
 },
 "explanation_es": "Formas de 'drive': drive → drove (pasado simple) → driven (participio).",
 "example_en": "Last autumn, they drove along the coast in a rental car.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220106'::uuid,
        $json${
 "exercise_type": "fill_in_the_blank",
 "expected_answer": "under",
 "accepted_answers": [
  "under"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": true,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Correcto! La expresión natural en recepción es 'a reservation under the name…'.",
 "feedback_incorrect_es": "Para decir 'a nombre de' en una reserva usamos la preposición 'under' ('under the name Morales').",
 "common_error_feedback": {
  "in": "En reservas de hotel no se usa 'in the name'; di 'under the name'.",
  "by": "La colocación estándar en hoteles es 'under the name', no 'by the name'."
 },
 "explanation_es": "Colocación fija en hoteles y restaurantes: 'I have a reservation under the name…'.",
 "example_en": "Good evening, I have a reservation under the name Morales.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220107'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "What time is check-out?",
 "expected_token_order": [
  "What",
  "time",
  "is",
  "check-out?"
 ],
 "accepted_answers": [
  "What time is check-out?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Perfecto! 'What time is check-out?' es la pregunta estándar en recepción.",
 "feedback_incorrect_es": "Orden correcto: 'What time' + 'is' + 'check-out?'.",
 "explanation_es": "Pregunta esencial de alojamiento: 'What time is check-in / check-out?'.",
 "example_en": "What time is check-out? — It's at 11:00 a.m.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220108'::uuid,
        $json${
 "exercise_type": "word_ordering",
 "expected_answer": "Are you going to book a hotel?",
 "expected_token_order": [
  "Are",
  "you",
  "going",
  "to",
  "book",
  "a",
  "hotel?"
 ],
 "accepted_answers": [
  "Are you going to book a hotel?"
 ],
 "normalization_rules": {
  "unicode_nfc": true,
  "trim_whitespace": true,
  "collapse_internal_whitespace": true,
  "case_insensitive": false,
  "normalize_typographic_apostrophe": false,
  "strip_terminal_punctuation": false
 },
 "feedback_correct_es": "¡Excelente! Orden interrogativo completo con 'be going to'.",
 "feedback_incorrect_es": "Verifica el orden: 'Are' + 'you' + 'going to' + 'book' + 'a hotel?'.",
 "explanation_es": "Pregunta cerrada sobre planes: Are you going to + forma base + complemento?",
 "example_en": "Are you going to book a hotel near the station?",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220109'::uuid,
        $json${
 "exercise_type": "reading_comprehension",
 "correct_option_id": "b",
 "expected_answer": "By train, arriving at Campanha Station.",
 "accepted_answers": [
  "b"
 ],
 "evidence_span": "Travel Note: \"This time, he is going to travel from Lisbon by train and arrive at Campanha Station at 1:40 p.m.\"",
 "feedback_correct_es": "¡Correcto! Esta vez Mateo viaja en tren desde Lisboa y llega a la estación de Campanha.",
 "feedback_incorrect_es": "Distingue entre el viaje del año pasado ('flew with his sister') y el plan actual ('This time, he is going to travel from Lisbon by train').",
 "feedback_by_distractor": {
  "a": "Volar con su hermana fue lo que hizo el año pasado ('Last year'), no el plan de esta vez.",
  "c": "El texto indica explícitamente 'He is not going to rent a car'.",
  "d": "La confirmación aclara 'Airport transfer is not included' y además viaja en tren."
 },
 "explanation_es": "En textos que comparan pasado ('Last year') y futuro ('This time, he is going to…'), ubica la referencia temporal de la pregunta.",
 "example_en": "This time, Mateo is going to travel from Lisbon by train.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      ),
      (
        '40000000-0000-4000-8000-000000220110'::uuid,
        $json${
 "exercise_type": "true_false",
 "correct_option_id": "false",
 "expected_answer": "False",
 "accepted_answers": [
  "false"
 ],
 "evidence_span": "Booking Confirmation: \"Airport transfer is not included.\"",
 "feedback_correct_es": "¡Exacto! Es Falso: la confirmación indica claramente 'Airport transfer is not included.'.",
 "feedback_incorrect_es": "Revisa la tercera línea de la confirmación: dice expresamente 'Airport transfer is NOT included.'",
 "feedback_by_distractor": {
  "true": "Es falso: el desayuno y el Wi-Fi sí están incluidos, pero 'Airport transfer is not included.'"
 },
 "explanation_es": "Verifica siempre qué servicios están incluidos y cuáles tienen una negación explícita en una reserva.",
 "example_en": "Breakfast and Wi-Fi are included, but airport transfer is not included.",
 "review_status": "verified_independently_draft"
}$json$::jsonb
      )
    ;

    -- Promover v1 de 'draft' a 'published' tras insertar los 10 ítems y claves
    update public.assessment_versions
    set status = 'published',
        published_at = now()
    where id = '30000000-0000-4000-8000-000000220101'::uuid;
  end if;
end;
$seed$;

update public.unit_assessments
set current_published_version_id = '30000000-0000-4000-8000-000000220101'::uuid
where id = 'A2-U02-ASSESS'
  and current_published_version_id is null;
