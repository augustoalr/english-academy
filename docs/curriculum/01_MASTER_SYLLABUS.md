# 01 — Master Syllabus & Academic Framework (A1–B1)

**Proyecto:** English Academy  
**Versión:** 1.0  
**Estado editorial:** `DRAFT` — Borrador curricular completo para revisión académica humana y validación en piloto (NO validado externamente ni acreditado por el Consejo de Europa).  
**Variedad editorial por defecto:** Inglés internacional con base estadounidense (`US`), anotando variantes británicas (`UK`) cuando aportan valor pedagógico (confirmado en `docs/adr/0001-stack-y-decisiones-piloto.md`).  
**Audiencia del piloto:** Adultos hispanohablantes (`+18`), explicaciones en español neutro internacional, práctica en inglés.  
**Alcance de este documento:** Marco académico maestro (Fase 2) y especificación detallada de las **36 unidades** (A1-U01 a B1-U12, Fase 3), con trazabilidad explícita a los inventarios de [`02_GRAMMAR_VOCAB_INVENTORY.md`](./02_GRAMMAR_VOCAB_INVENTORY.md).

---

## 1. Auditoría del Baseline y Decisiones Documentadas

Antes de redactar este sílabo se auditaron los documentos fuente del repositorio: `docs/spec/00` a `11`, `docs/spec/ACADEMIC_MASTER_PROMPT.md`, `docs/PRD.md`, `docs/adr/0001-stack-y-decisiones-piloto.md` y `AGENTS.md`.

### 1.1 Decisiones confirmadas (preservadas intactas)

| Área | Decisión vigente | Fuente | Estado |
|---|---|---|---|
| Arquitectura curricular | 3 niveles (`A1`, `A2`, `B1`), 12 unidades por nivel (36 total), 5 lecciones principales por unidad (180 total). | `00_README`, `03_DETAILED_CURRICULUM` | `CONFIRMADA` |
| Idioma instruccional | Explicaciones en español neutro internacional; ejemplos, textos y práctica en inglés. | `00_README`, `PRD.md` | `CONFIRMADA` |
| Identidad internacional | Marca y contextos internacionales; sin identidad ni jerga dependiente de un solo país. | `11_DECISIONS`, `AGENTS.md` | `CONFIRMADA` |
| Variedad de inglés | Inglés internacional base estadounidense (`US`), anotando variantes británicas (`UK`) relevantes. | `ADR 0001`, `AGENTS.md` | `CONFIRMADA` |
| Política de edad (piloto) | Piloto estrictamente para adultos (`+18`), sin solicitar ni almacenar fecha de nacimiento. | `ADR 0001`, `PRD.md` | `CONFIRMADA` (reemplaza la mención genérica a menores en `00`/`11` para el MVP) |
| Sin profesores en vivo ni IA de pago en MVP | Academia autoguiada; sin ASR ni corrección automática de escritura libre o pronunciación. | `00_README`, `02_ACADEMIC_FRAMEWORK` | `CONFIRMADA` |
| Audio en Vertical Slice | Diferido en la primera rebanada técnica (3 ejercicios de texto primero); el sílabo completo incluye objetivos de Listening para la siguiente iteración con activos de audio versionados. | `ADR 0001`, `PRD.md` | `CONFIRMADA` |
| Umbrales de evaluación | 80 % unidad / 70 % nivel son hipótesis configurables del producto, NO estándares CEFR. | `02_ACADEMIC_FRAMEWORK`, `06_PROGRESS` | `HIPÓTESIS A VALIDAR` |
| Alcance CEFR y certificación | Alineación orientada al MCER (*CEFR-informed*); 36 unidades/180 lecciones son arquitectura de contenido, NO garantía de horas lectivas ni certificación oficial CEFR. | `00_README`, `02_ACADEMIC_FRAMEWORK` | `CONFIRMADA` |

### 1.2 Refinamientos académicos trazables (sin sobrescrituras silenciosas)

Durante la auditoría de `03_DETAILED_CURRICULUM_A1_B1.md` se detectaron 5 vacíos de prerrequisitos o inconsistencias menores. Se preserva la secuencia general de 36 unidades y se proponen los siguientes ajustes explícitos (`PROPUESTA ACADÉMICA`, sujetos a validación del especialista académico):

| # | Hallazgo en `03_DETAILED_CURRICULUM` | Riesgo pedagógico | Ajuste aplicado en este sílabo | Impacto |
|---|---|---|---|---|
| 1 | `A1-U03` dejaba abierto *have got* o *have*. | Inconsistencia con la variedad base `US` aprobada en `ADR 0001`. | Se enseña `have / has` (`GRM-A1-06`) como forma principal `US` (con `Do you have...?` como bloque funcional en U03 y sistematizado en U04), anotando `have got` como variante `UK` de reconocimiento y uso opcional. | Alto — alinea texto, ejercicios y futuros audios. |
| 2 | `A2-U04` contrastaba *Present Simple vs. Present Continuous* sin que el *Present Continuous* hubiera sido introducido en A1. | Violación de prerrequisitos: el estudiante contrastaría una estructura nunca vista. | Se introduce *Present Continuous* básico (acciones inmediatas y ropa que alguien lleva puesta) y pronombres objeto (`me, you, him, her, it, us, them`) en `A1-U11` y se consolidan en `A1-U12` (`GRM-A1-22`), antes del contraste de `A2-U04`. | Alto — elimina salto brusco A1→A2. |
| 3 | `A2-U01` mencionaba verbos regulares/irregulares en pasado simple sin explicitar `was / were`. | El pasado de *be* sigue reglas distintas (no usa `did`) y es error frecuente en hispanohablantes (*didn't was*). | Se incorpora explícitamente `was / were` y `there was / there were` (`GRM-A2-01`) como puerta de entrada de `A2-U01`, antes de `did/didn't` (`GRM-A2-02`). | Medio — evita confusión estructural inicial en A2. |
| 4 | `ACADEMIC_MASTER_PROMPT` titulaba `A2-U08` *Communication*, mientras `03_DETAILED_CURRICULUM` la titulaba *Communication and experiences*. | Desalineación entre el título corto y el foco gramatical (*Present Perfect* para experiencias y noticias recientes). | Se adopta el título unificado **Communication & Experiences** integrando mensajes cotidianos, noticias recientes (`just/already/yet`) y experiencias de vida (`ever/never`). | Bajo — mantiene coherencia temática y gramatical. |
| 5 | `B1-U05` mencionaba una posible introducción a *reported speech* y `B1-U08` volvía a cubrir *reported speech basics*; a su vez, `used to` (estructura clave de B1) no aparecía asignado. | Duplicación prematura de estilo indirecto y ausencia de hábitos pasados (`used to`). | Se asigna `used to` (`GRM-B1-09`) a `B1-U05` (cambios sociales y relaciones) y se concentra *Reported Speech* limpiamente en `B1-U08` (`GRM-B1-16`, medios y fuentes de información). | Medio — mejora equilibrio de carga en B1. |

---

## 2. Marco Académico Maestro (A1–B1)

### 2.1 Filosofía de aprendizaje y principios instruccionales

1. **Competencia comunicativa sobre memorización aislada:** La gramática y el vocabulario son recursos al servicio de tareas comunicativas observables (*qué puede comprender, expresar y resolver el estudiante en inglés*).
2. **Andamiaje bilingüe deliberado:** El español neutro reduce la carga cognitiva al explicar reglas, matices de uso y errores típicos por transferencia (falsos amigos, omisión de sujeto, preposiciones). La proporción de inglés en instrucciones y textos crece progresivamente de A1 a B1.
3. **Ciclo instruccional canónico (5 pasos):**
   - **Understand (Comprender):** Objetivo observable, contexto real y explicación concisa en español (forma, significado y uso).
   - **Observe (Observar):** Ejemplos naturales en inglés, diálogo modelo o lectura/audio contextualizado con observación guiada.
   - **Practice (Practicar):** Práctica controlada y semicontrolada con retroalimentación explicativa inmediata.
   - **Apply (Aplicar):** Tarea integradora con sentido comunicativo (lectura/escucha + escritura guiada o producción oral estructurada).
   - **Reflect (Reflexionar):** Autoevaluación con criterios explícitos y derivación de puntos débiles al *Smart Review*.
4. **Espiral de reciclaje obligatorio:** Ningún punto gramatical o léxico se enseña una sola vez. Cada unidad recicla contenido de unidades previas (mismo nivel y niveles anteriores) mediante tareas integradas y el motor determinista de repaso.
5. **Ritmo base de 5 lecciones por unidad (`L01`–`L05`):**
   - `L01`: Contexto comunicativo, vocabulario nuclear y bloques léxicos (*chunks*).
   - `L02`: Recursos gramaticales en contexto (forma, significado, uso y contrastes).
   - `L03`: Práctica controlada y semicontrolada de precisión y construcción de oraciones.
   - `L04`: Habilidades receptivas (lectura y comprensión auditiva en contextos realistas; en el Vertical Slice inicial, solo lectura/texto hasta activar la fase de audio).
   - `L05`: Aplicación comunicativa integradora (escritura guiada, interacción/producción oral con rúbrica de autoevaluación y repaso de cierre).
   *(Esta secuencia es la línea base y puede adaptarse si el objetivo de una unidad específica requiere otra distribución.)*
6. **Honestidad tecnológica y evaluativa:**
   - Los ejercicios objetivos (opción múltiple, completar espacios, ordenar palabras, emparejar, verdadero/falso, transformación controlada) se validan de forma determinista en servidor sin exponer claves al cliente.
   - La escritura abierta y la producción/interacción oral en el MVP **no** se califican automáticamente: incluyen respuestas modelo, rúbricas claras en español y listas de autoevaluación verificables por el propio estudiante.
   - La pronunciación prioriza la **inteligibilidad internacional**, nunca la imitación de un acento nativo único. En el Vertical Slice se apoya con acentuación visual, notas de contraste para hispanohablantes y transcripción simplificada; el audio versionado con transcripción exacta se integrará en la fase multimedia.

### 2.2 Matriz de progresión transversal (A1 → A2 → B1)

| Dimensión | A1 — Principiante (*Breakthrough orientation*) | A2 — Elemental (*Waystage orientation*) | B1 — Intermedio (*Threshold orientation*) |
|---|---|---|---|
| **Perfil global esperado** | Comprende y usa expresiones cotidianas muy frecuentes; se presenta, pide y da datos básicos y resuelve intercambios breves y predecibles con interlocutor cooperativo. | Se desenvuelve en tareas rutinarias de intercambio directo; narra hechos pasados sencillos, expresa planes, reglas y necesidades inmediatas; compara opciones cotidianas. | Comprende ideas principales de textos claros estándar; produce textos conectados sobre temas familiares, experiencias, planes y opiniones con razones y ejemplos; maneja imprevistos comunes. |
| **Comprensión auditiva (Listening)** *(fase audio)* | Discurso lento, claro y articulado (`~95–115 ppm`); frases muy familiares, datos concretos (nombres, precios, horas, direcciones simples). | Discurso cotidiano claro (`~115–135 ppm`); mensajes breves, anuncios, diálogos de servicio, relatos sencillos de fin de semana y planes. | Discurso estándar claro a ritmo natural moderado (`~135–155 ppm`); idea general, detalles relevantes, actitudes del hablante, noticias simples y entrevistas. |
| **Comprensión lectora (Reading)** | Textos muy breves (`40–100 palabras`): perfiles, formularios, menús, carteles, mensajes cortos y horarios simples. | Textos cotidianos breves (`100–220 palabras`): correos informales, reseñas, folletos de viaje, recetas, avisos de normas y relatos breves. | Textos conectados de varios párrafos (`220–420 palabras`): artículos informativos, perfiles laborales, reseñas argumentadas, noticias breves y correos formales/informales. |
| **Expresión escrita (Writing)** | Frases aisladas y párrafos muy cortos (`30–60 palabras`): formularios, autopresentación, rutina diaria y mensajes simples. | Párrafos conectados simples (`60–120 palabras`) con `and, but, because, so, first, then`: anécdotas, correos de planes, comparaciones y descripciones. | Textos estructurados de varios párrafos (`120–220 palabras`) con conectores de contraste/causa/secuencia: correos formales, ensayos breves de opinión, relatos y propuestas de solución. |
| **Producción oral (Spoken Production)** *(autoguiada con rúbrica)* | Enunciados breves y ensayados sobre sí mismo, familia, vivienda, gustos y rutinas. | Descripciones encadenadas breves de experiencias pasadas, trabajos, viajes, hábitos de salud y comparaciones. | Exposiciones breves conectadas sobre metas, experiencias, argumentos con justificación, relatos y propuestas ante problemas. |
| **Interacción oral (Spoken Interaction)** *(diálogos guiados / role-play)* | Intercambios predecibles pregunta-respuesta (saludos, pedidos en café, compras simples, pedir repetición). | Intercambios rutinarios de información, negociar horarios, resolver pedidos en servicios y aclarar malentendidos simples. | Mantener conversaciones sobre temas familiares, acordar/disentir cortésmente, pedir aclaraciones, manejar incidencias de viaje y adaptar registro. |
| **Gramática nuclear** | `be`, pronombres sujeto/objeto, posesivos, `have` (US), presente simple, frecuencia, preposiciones tiempo/lugar, `there is/are`, contables/incontables, imperativo, demostrativos, `can`, `like + -ing`, presente continuo básico. | Pasado simple (`was/were`, reg/irreg), `going to`, `should`, `have to`, contraste presente simple/continuo, `will`, cuantificadores, comparativos/superlativos, presente perfecto básico, infinitivo de propósito, relativas básicas, `must/have to`, pasado continuo. | Presente perfecto vs pasado simple (`for/since`), contraste de futuros + cláusulas temporales, conectores argumentativos, gerundio vs infinitivo, relativas completas, `used to`, tiempos narrativos (+ *past perfect*), condicionales 0/1/2, voz pasiva, estilo indirecto básico, deducción modal, preguntas indirectas, *question tags* y registro. |
| **Pronunciación e inteligibilidad** | Contracciones, `/h/`, `s+C` inicial, `/ɪ/ vs /iː/`, `/b/ vs /v/`, terminaciones `-s`, acento en números (`13/30`), `can/can't`, entonación básica de preguntas. | Terminaciones `-ed`, formas débiles (`was/were`, `to`, `than`, `have`), enlaces consonante-vocal, ritmo de `going to`, `want/won't`, `mustn't`, pausas narrativas. | Entonación de cláusulas compuestas, acento en familias de palabras, acento contrastivo en opiniones, `used to`, `'d` (*had/would*), entonación cortés, *question tags* y comprensión de habla conectada. |
| **Evaluación y evidencias** | Comprobaciones formativas por lección + examen de unidad (hipótesis 80 %) + examen integrador de nivel A1 (hipótesis 70 %). | Comprobaciones formativas + examen de unidad con lectura/escucha y producción guiada (80 %) + examen de nivel A2 (70 %). | Comprobaciones formativas + examen de unidad con discurso conectado e inferencia básica (80 %) + examen integrador de nivel B1 (70 %). |

### 2.3 Aviso de trazabilidad MCER / CEFR

- Todas las referencias al MCER (*CEFR Companion Volume*, Council of Europe, 2020) en las fichas de unidad se presentan como **orientación parafraseada de escala y nivel** (`Orientación CEFR — pendiente de validación experta`).
- En cumplimiento estricto de las reglas de integridad académica del proyecto, **no se inventan códigos oficiales de descriptores** ni se declara acreditación externa. La matriz completa de trazabilidad con citas verificadas por sección/página se entregará en la Fase 5 (`07_CEFR_TRACEABILITY_MATRIX.md`).

---

## 3. Mapa General de las 36 Unidades (Resumen Ejecutivo)

> Las 3 unidades marcadas con **[PILOTO]** (`A1-U01`, `A2-U01`, `B1-U01`) conforman la muestra representativa de validación (Bloque 2). Además, `A1-U01-L01` es la lección inaugural del *Vertical Slice* técnico.

| Unit ID | Nivel | Título (EN / ES) | Contexto real principal | Gramática (`GRM-*`) | Vocabulario (`VOC-*`) | Estado |
|---|---|---|---|---|---|---|
| **A1-U01** | A1 | Introductions / Presentaciones y saludos | Primer contacto social y profesional básico | `GRM-A1-01`, `02`, `03`, `04` | `VOC-A1-01` | **[PILOTO / SLICE]** |
| **A1-U02** | A1 | Personal Information / Información personal | Registro, formularios y datos de contacto | `GRM-A1-02`, `03`, `05` | `VOC-A1-02` | Planificada |
| **A1-U03** | A1 | Family & Relationships / Familia y relaciones | Presentar familia, pareja y amistades cercanas | `GRM-A1-06`, `07`, `08` | `VOC-A1-03` | Planificada |
| **A1-U04** | A1 | Everyday Life / Vida cotidiana y rutinas | Describir jornadas laborales, de estudio y hábitos | `GRM-A1-09`, `10`, `11` | `VOC-A1-04` | Planificada |
| **A1-U05** | A1 | Time & Dates / Horas, fechas y horarios | Consultar citas, horarios de transporte y calendarios | `GRM-A1-12` (+ rec. `09`, `10`) | `VOC-A1-05` | Planificada |
| **A1-U06** | A1 | Home & Places / Hogar y espacios | Describir vivienda, habitaciones y ubicación de objetos | `GRM-A1-13`, `14`, `15` | `VOC-A1-06` | Planificada |
| **A1-U07** | A1 | Food & Drinks / Comida y bebidas | Leer menús simples y pedir en cafetería/mercado | `GRM-A1-16`, `17` (+ rec. `04`) | `VOC-A1-07` | Planificada |
| **A1-U08** | A1 | Around Town / Por la ciudad y direcciones | Orientarse en ciudad y pedir/dar indicaciones simples | `GRM-A1-18`, `20` (+ rec. `15`) | `VOC-A1-08` | Planificada |
| **A1-U09** | A1 | Shopping / Compras cotidianas | Preguntar precios, tallas y comprar artículos básicos | `GRM-A1-19` (+ rec. `08`, `14`) | `VOC-A1-09` | Planificada |
| **A1-U10** | A1 | Free Time / Tiempo libre y habilidades | Conversar sobre pasatiempos, deportes y habilidades | `GRM-A1-20`, `21` (+ rec. `09`, `11`) | `VOC-A1-10` | Planificada |
| **A1-U11** | A1 | People & Descriptions / Personas y descripciones | Describir aspecto, carácter, ropa y acciones actuales | `GRM-A1-22` (+ rec. `02`, `06`, `08`) | `VOC-A1-11` | Planificada |
| **A1-U12** | A1 | Everyday Communication / Comunicación diaria | Integrar recursos A1 y resolver bloqueos básicos | Consolidación `GRM-A1-01..22` | `VOC-A1-12` | Planificada |
| **A2-U01** | A2 | Past Experiences / Experiencias pasadas | Contar actividades recientes y fin de semana | `GRM-A2-01`, `02`, `03` | `VOC-A2-01` | **[PILOTO]** |
| **A2-U02** | A2 | Travel & Holidays / Viajes y vacaciones | Organizar viajes, reservas, transporte e itinerarios | `GRM-A2-04`, `05` (+ rec. `02`) | `VOC-A2-02` | Planificada |
| **A2-U03** | A2 | Health & Lifestyle / Salud y estilo de vida | Explicar síntomas, hábitos y dar consejos sencillos | `GRM-A2-06`, `07` | `VOC-A2-03` | Planificada |
| **A2-U04** | A2 | Work & Professions / Trabajo y profesiones | Hablar de empleo, tareas actuales y habilidades | `GRM-A2-08`, `09` | `VOC-A2-04` | Planificada |
| **A2-U05** | A2 | Plans & Arrangements / Planes y acuerdos | Coordinar agendas, citas, invitaciones y clima | `GRM-A2-05`, `10`, `11` | `VOC-A2-05` | Planificada |
| **A2-U06** | A2 | Food & Restaurants / Comida y restaurantes | Pedir comidas completas y seguir/explicar recetas | `GRM-A2-12`, `13` | `VOC-A2-06` | Planificada |
| **A2-U07** | A2 | Comparisons / Comparaciones y decisiones | Comparar ciudades, productos, precios y servicios | `GRM-A2-14`, `15` | `VOC-A2-07` | Planificada |
| **A2-U08** | A2 | Communication & Experiences / Comunicación y experiencias | Compartir logros, vivencias y noticias recientes | `GRM-A2-16`, `17` | `VOC-A2-08` | Planificada |
| **A2-U09** | A2 | Technology & Media / Tecnología y medios | Explicar uso de dispositivos, apps y hábitos digitales | `GRM-A2-18`, `19` (+ rec. `08`) | `VOC-A2-09` | Planificada |
| **A2-U10** | A2 | Rules & Obligations / Normas y obligaciones | Interpretar avisos y explicar reglas laborales/públicas | `GRM-A2-20` (+ rec. `06`, `07`) | `VOC-A2-10` | Planificada |
| **A2-U11** | A2 | Stories & Events / Relatos y acontecimientos | Narrar anécdotas con contexto de fondo y secuencia | `GRM-A2-21` (+ rec. `02`, `13`) | `VOC-A2-11` | Planificada |
| **A2-U12** | A2 | Practical English / Inglés práctico cotidiano | Gestionar trámites, servicios y peticiones corteses | `GRM-A2-22` + Cons. `A2-01..21` | `VOC-A2-12` | Planificada |
| **B1-U01** | B1 | Life Experiences / Experiencias de vida | Relatar hitos personales conectando pasado y presente | `GRM-B1-01`, `02` | `VOC-B1-01` | **[PILOTO]** |
| **B1-U02** | B1 | Future Perspectives / Perspectivas futuras | Analizar metas personales, planes y tendencias futuras | `GRM-B1-03`, `04` | `VOC-B1-02` | Planificada |
| **B1-U03** | B1 | Work & Career / Trabajo y trayectoria profesional | Entrevistas, perfiles laborales y responsabilidades | `GRM-B1-05` (+ rec. `01`, `02`) | `VOC-B1-03` | Planificada |
| **B1-U04** | B1 | Opinions & Arguments / Opiniones y argumentos | Defender posturas cotidianas y responder a otros puntos de vista | `GRM-B1-06`, `07` | `VOC-B1-04` | Planificada |
| **B1-U05** | B1 | Relationships & Society / Relaciones y sociedad | Debatir normas sociales, comunidad y cambios de hábitos | `GRM-B1-08`, `09` (+ rec. `05`) | `VOC-B1-05` | Planificada |
| **B1-U06** | B1 | Storytelling / Narración estructurada | Contar historias completas con antecedente y clímax | `GRM-B1-10`, `11` | `VOC-B1-06` | Planificada |
| **B1-U07** | B1 | Decisions & Possibilities / Decisiones y posibilidades | Evaluar escenarios reales, hipotéticos y consecuencias | `GRM-B1-12`, `13`, `14` | `VOC-B1-07` | Planificada |
| **B1-U08** | B1 | Media & Information / Medios e información | Resumir noticias, citar fuentes y evaluar afirmaciones | `GRM-B1-15`, `16` | `VOC-B1-08` | Planificada |
| **B1-U09** | B1 | Problems & Solutions / Problemas y soluciones | Diagnosticar incidencias y proponer soluciones viables | `GRM-B1-17`, `18` (+ rec. `07`) | `VOC-B1-09` | Planificada |
| **B1-U10** | B1 | Culture & Travel / Cultura y viajes internacionales | Resolver imprevistos de viaje y normas interculturales | `GRM-B1-19`, `20` (+ rec. `10`) | `VOC-B1-10` | Planificada |
| **B1-U11** | B1 | Communication Skills / Habilidades de comunicación | Sostener conversaciones fluidas, aclarar y enfatizar | `GRM-B1-21` (+ rec. `06`, `19`) | `VOC-B1-11` | Planificada |
| **B1-U12** | B1 | Independent English / Inglés independiente | Integrar habilidades B1 con control de registro y autocorrección | `GRM-B1-22` + Cons. `B1-01..21` | `VOC-B1-12` | Planificada |

---

## 4. Especificación Detallada de Unidades — Nivel A1 (Principiante)

---

### A1-U01 — Introductions / Presentaciones y saludos `[PILOTO / VERTICAL SLICE]`

- **Unit ID:** `A1-U01` · **Level:** `A1`
- **Title:** Introductions (*Presentaciones y saludos*)
- **Main theme:** Saludar, despedirse, presentarse y presentar a una tercera persona indicando origen y ocupación básica.
- **Real-world communication context:** Primer día en un curso internacional en línea, evento de bienvenida o encuentro inicial con compañeros y colegas de distintos países.
- **Prerequisite knowledge:** Ninguno (punto de entrada absoluto para adultos hispanohablantes; alfabeto latino compartido).
- **Unit learning outcomes (observables):**
  1. El estudiante puede saludar y despedirse adecuadamente según el momento del día y el grado de cercanía.
  2. El estudiante puede presentarse indicando su nombre, país de origen y ocupación básica usando oraciones afirmativas y negativas con *be*.
  3. El estudiante puede formular y responder preguntas simples sobre el nombre, origen y ocupación de otra persona (`What's your name?`, `Where are you from?`, `Are you a student?`).
  4. El estudiante puede presentar brevemente a una tercera persona (`This is Daniel. He's from Peru. He's an engineer.`).
- **Grammar content:** `GRM-A1-01` (Subject pronouns), `GRM-A1-02` (Verb *be*: affirmative, negative, yes/no questions & contractions), `GRM-A1-03` (Basic *Wh-* questions: `What`, `Where`), `GRM-A1-04` (Indefinite articles `a/an` with jobs).
- **Vocabulary categories:** `VOC-A1-01` — Saludos/despedidas, cortesía básica, países frecuentes, ocupaciones cotidianas.
- **Useful expressions:** `Hello / Hi`, `Good morning / afternoon / evening`, `Nice to meet you.`, `Nice to meet you, too.`, `How are you?`, `I'm fine, thanks.`, `See you later.`, `Have a nice day.`
- **Collocations and lexical chunks:** `My name is… / I'm…`, `I'm from [country].`, `Where are you from?`, `This is [name].`, `What do you do?` *(bloque receptivo)* / `I'm a(n) [job].`
- **Communicative functions:** `FUN-A1-01` (Saludar, despedirse y presentarse/presentar a otros).
- **Pronunciation focus:** `PRO-A1-01` — Ritmo de contracciones (`I'm, you're, he's, she's, it's, we're, they're`) y claridad de `/h/` aspirada en `hello, hi, he` (evitar omitirla o pronunciarla como `/x/` fuerte).
- **Listening objectives** *(audio diferido en Vertical Slice; activo en fase multimedia)*: Identificar nombres, países, saludos y ocupaciones en presentaciones breves y lentas de 2 hablantes.
- **Reading objectives:** Comprender perfiles cortos de presentación (30–60 palabras) en un foro internacional o tarjeta de identificación, extrayendo nombre, país y ocupación.
- **Writing objectives:** Redactar una autopresentación breve y guiada (4–5 oraciones) con nombre, origen, ocupación y una frase sobre un compañero/colega.
- **Spoken production objectives** *(autoguiada)*: Producir en voz alta una presentación personal de 30 segundos siguiendo un guion y lista de autoevaluación.
- **Spoken interaction objectives:** Completar y ensayar un diálogo breve de primer encuentro respondiendo preguntas sobre nombre, origen y ocupación.
- **Assessment evidence:**
  - Ejercicios objetivos (opción múltiple, completar espacios, ordenar palabras) sobre *be*, pronombres sujeto y `a/an` en contexto.
  - Comprensión lectora de 3 perfiles cortos (emparejamiento + verdadero/falso).
  - Tarea de escritura guiada de 40 palabras con respuesta modelo y rúbrica de autoevaluación.
  - Umbral provisional de unidad: 80 % en ítems objetivos.
- **Connections with previous and future units:**
  - *Recycles from:* Punto de partida (`—`).
  - *Prepares for:* `A1-U02` (amplía *be* con edad, nacionalidad y posesivos), `A1-U03` (presentar familia con `This is…`), `A1-U11` (*be* para descripciones).
- **CEFR reference orientation (provisional):** Escalas de *Overall Spoken Interaction* y *Giving Personal Information* en A1 (saludar, presentarse y hacer/responder preguntas elementales sobre identidad).

---

### A1-U02 — Personal Information / Información personal

- **Unit ID:** `A1-U02` · **Level:** `A1`
- **Title:** Personal Information (*Información personal*)
- **Main theme:** Intercambiar datos personales básicos: edad, nacionalidad, idiomas, correo electrónico, número de teléfono y deletreo de nombres.
- **Real-world communication context:** Completar un formulario de inscripción a un curso, registrarse en un hotel o compartir datos de contacto con un compañero internacional.
- **Prerequisite knowledge:** `A1-U01` (`be` presente, pronombres sujeto, preguntas con `What`/`Where`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede pedir y dar información personal sobre edad, nacionalidad, ciudad, idiomas y datos de contacto.
  2. El estudiante puede deletrear su nombre, apellido y dirección de correo electrónico usando el alfabeto en inglés.
  3. El estudiante puede comprender y escribir números del 0 al 100 en contextos de edad, teléfono y direcciones.
  4. El estudiante puede distinguir entre países y nacionalidades y usar adjetivos posesivos (`my, your, his, her, our, their`) al hablar de datos propios y de terceros.
- **Grammar content:** `GRM-A1-02` (consolidación *be* todas las personas), `GRM-A1-03` (`How old`, `Who`, `What`, `Where`), `GRM-A1-05` (Possessive adjectives).
- **Vocabulary categories:** `VOC-A1-02` — Países y nacionalidades, idiomas, números 0–100, alfabeto, campos de formulario (`first name, last name, email, phone number, address`).
- **Useful expressions:** `How do you spell your last name?`, `What's your phone number?`, `What's your email address?`, `It's [name] at [domain] dot com.`, `How old are you?`, `I'm 28 (years old).` *(nota de error típico: nunca "I have 28 years")*.
- **Collocations and lexical chunks:** `first name / last name (US) / surname (UK)`, `cell phone number (US) / mobile number (UK)`, `speak Spanish / English`, `zip code (US) / postcode (UK)`.
- **Communicative functions:** `FUN-A1-02` (Pedir y dar información personal y deletrear).
- **Pronunciation focus:** `PRO-A1-02` — Pares conflictivos del alfabeto para hispanohablantes (`A/E/I`, `G/J`, `B/V`, `C/Z` — anotando `zee` US / `zed` UK) y contraste de acento en números (`thirTEEN` vs `THIRty`).
- **Listening objectives** *(fase audio)*: Anotar nombres deletreados, edades y números telefónicos en un diálogo breve de recepción o registro.
- **Reading objectives:** Extraer datos específicos de formularios de inscripción, tarjetas de contacto y perfiles breves (50–80 palabras).
- **Writing objectives:** Completar un formulario de registro en inglés y redactar un perfil breve (40–50 palabras) sobre sí mismo o un contacto usando adjetivos posesivos.
- **Spoken production objectives:** Dictar sus propios datos de contacto ficticios o reales (nombre deletreado, edad, ciudad, idiomas y teléfono) a ritmo claro.
- **Spoken interaction objectives:** Realizar un intercambio guiado de registro donde confirma o corrige el deletreo de un apellido o número.
- **Assessment evidence:** Ejercicios objetivos (posesivos, *be* para edad, países vs nacionalidades, `Wh-` questions), lectura de formulario con preguntas de detalle y redacción guiada de tarjeta de perfil.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U01` (`be`, países, presentaciones).
  - *Prepares for:* `A1-U03` (posesivos + `'s`), `A1-U05` (números para horas y fechas), `A1-U09` (números para precios), `A1-U12` (pedir deletreo y repetición).
- **CEFR reference orientation (provisional):** *Asking for and Giving Personal Details* y *Filling in Forms* en A1.

---

### A1-U03 — Family & Relationships / Familia y relaciones

- **Unit ID:** `A1-U03` · **Level:** `A1`
- **Title:** Family & Relationships (*Familia y relaciones*)
- **Main theme:** Presentar a los miembros de la familia y personas cercanas, describir vínculos y dar características generales simples.
- **Real-world communication context:** Mostrar fotos familiares o hablar con amigos/colegas sobre la familia, pareja, compañeros de vivienda o mascotas.
- **Prerequisite knowledge:** `A1-U01`, `A1-U02` (*be*, adjetivos posesivos, números para edades).
- **Unit learning outcomes (observables):**
  1. El estudiante puede identificar y nombrar miembros de la familia nuclear y extendida básica en un árbol familiar o fotografía.
  2. El estudiante puede expresar relaciones familiares y pertenencia usando `have / has` (base `US`; reconocimiento de `have got` `UK`) y el genitivo sajón (`'s`).
  3. El estudiante puede señalar y presentar personas usando `this / that` y adjetivos descriptivos básicos en la posición correcta (`an older brother`, `My sister is very friendly`).
  4. El estudiante puede responder preguntas sencillas sobre su familia (`Do you have any brothers or sisters?`).
- **Grammar content:** `GRM-A1-06` (Verb *have* — US base `have/has` + bloque `Do you have / I don't have`, nota `UK` `have got`), `GRM-A1-07` (Possessive `'s` / `s'`), `GRM-A1-08` (Basic adjective placement & invariability; preview `this/that`).
- **Vocabulary categories:** `VOC-A1-03` — Familia nuclear y extendida, pareja/amigos/compañeros de cuarto (`roommate` US / `flatmate` UK), adjetivos básicos (`young, old, tall, friendly, married, single`).
- **Useful expressions:** `Do you have any brothers or sisters?`, `I have an older sister and a younger brother.`, `I'm an only child.`, `This is my mom's sister.`, `He's married / single.`
- **Collocations and lexical chunks:** `older/younger brother`, `best friend`, `extended family`, `a big/small family`, `my parents' house`.
- **Communicative functions:** `FUN-A1-03` (Identificar familiares y expresar vínculos/posesión).
- **Pronunciation focus:** `PRO-A1-03` — Pronunciación de `'s` posesivo y plural `-s` (`/s/ /z/ /ɪz/`) y sonido `/ð/` en `this, that, mother, father, brother`.
- **Listening objectives** *(fase audio)*: Identificar quién es cada persona y su relación en una conversación lenta sobre una foto familiar.
- **Reading objectives:** Leer descripciones familiares breves (60–90 palabras) y completar un árbol genealógico simple.
- **Writing objectives:** Escribir un párrafo corto (45–60 palabras) describiendo a 3–4 personas de su familia o círculo cercano usando `have`, `'s` y adjetivos básicos.
- **Spoken production objectives:** Presentar a 3 personas cercanas indicando parentesco, edad, ocupación y un adjetivo descriptivo.
- **Spoken interaction objectives:** Preguntar y responder en un diálogo guiado sobre tamaño de familia y vínculos básicos.
- **Assessment evidence:** Ejercicios objetivos (`have/has`, `'s` vs contracción `'s = is`, orden adjetivo+sustantivo), comprensión de un texto con árbol familiar y párrafo guiado con lista de control.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U01` (ocupaciones, *be*), `A1-U02` (edades, posesivos).
  - *Prepares for:* `A1-U04` (sistematiza `do/does` en presente simple), `A1-U09` (demostrativos completos `this/that/these/those`), `A1-U11` (descripción detallada con `be` vs `have`).
- **CEFR reference orientation (provisional):** *Describing People and Relationships* en A1 (frases simples sobre familia y entorno personal inmediato).

---

### A1-U04 — Everyday Life / Vida cotidiana y rutinas

- **Unit ID:** `A1-U04` · **Level:** `A1`
- **Title:** Everyday Life (*Vida cotidiana y rutinas*)
- **Main theme:** Describir rutinas diarias de trabajo, estudio y hogar, así como la frecuencia con que ocurren.
- **Real-world communication context:** Conversar con un compañero de clase o trabajo internacional sobre cómo es un día normal entre semana frente al fin de semana.
- **Prerequisite knowledge:** `A1-U01`–`A1-U03` (pronombres sujeto, *be*, uso inicial de `have`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede describir su rutina diaria y la de otra persona usando el presente simple en afirmativo y negativo (incluyendo `-s/-es/-ies` en 3.ª persona singular).
  2. El estudiante puede formular y responder preguntas cerradas (`Do/Does…?`) y abiertas (`What time do you…?`, `Where does she work?`) sobre hábitos cotidianos.
  3. El estudiante puede indicar con qué frecuencia realiza actividades usando adverbios de frecuencia en la posición correcta (`I always drink coffee`, `She is never late`).
  4. El estudiante puede contrastar su rutina de lunes a viernes con la del fin de semana en un texto breve.
- **Grammar content:** `GRM-A1-09` (Present simple affirmative/negative & 3rd-person `-s`), `GRM-A1-10` (Present simple yes/no & *Wh-* questions), `GRM-A1-11` (Adverbs of frequency & position).
- **Vocabulary categories:** `VOC-A1-04` — Verbos de rutina diaria (`wake up, get up, take a shower, have breakfast, commute, start work, study, cook, go to bed`), partes del día, adverbios de frecuencia.
- **Useful expressions:** `What time do you usually get up?`, `I work from home.`, `I commute by bus.`, `On weekends (US) / At the weekend (UK), I relax.`, `I rarely watch TV.`
- **Collocations and lexical chunks:** `take a shower (US) / have a shower (UK)`, `have breakfast/lunch/dinner`, `go to work / go home`, `do housework`, `check emails`, `every day / in the morning`.
- **Communicative functions:** `FUN-A1-04` (Describir rutinas y preguntar por hábitos y frecuencia).
- **Pronunciation focus:** `PRO-A1-04` — Terminaciones `-s/-es` en 3.ª persona (`/s/` *works*, `/z/` *lives*, `/ɪz/` *watches*) y reducción natural de `do you` (`/dəjə/`) en preguntas.
- **Listening objectives** *(fase audio)*: Identificar actividades diarias y frecuencia en dos testimonios cortos sobre rutinas laborales distintas (turno de mañana vs trabajo remoto).
- **Reading objectives:** Comprender un artículo breve o perfil de rutina diaria (80–110 palabras) e identificar horarios, actividades y hábitos de dos personas.
- **Writing objectives:** Redactar un párrafo corto (50–70 palabras) describiendo un día típico entre semana usando al menos 3 adverbios de frecuencia y 1 oración negativa.
- **Spoken production objectives:** Explicar oralmente su rutina matutina y nocturna en 4–6 oraciones encadenadas.
- **Spoken interaction objectives:** Entrevistar (en formato guiado) a un compañero sobre sus hábitos diarios y responder preguntas sobre los propios.
- **Assessment evidence:** Ejercicios de 3.ª persona `-s`, `do/does` vs *be*, posición de adverbios de frecuencia, lectura de tabla comparativa de rutinas y párrafo guiado con autoevaluación.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U01`–`A1-U03` (*be*, ocupaciones, familia, `have`).
  - *Prepares for:* `A1-U05` (añade horas exactas y preposiciones de tiempo `at/on/in`), `A1-U10` (`How often…?` y tiempo libre), `A2-U04` (contraste con presente continuo).
- **CEFR reference orientation (provisional):** *Describing Daily Routines and Habits* en A1.

---

### A1-U05 — Time & Dates / Horas, fechas y horarios

- **Unit ID:** `A1-U05` · **Level:** `A1`
- **Title:** Time & Dates (*Horas, fechas y horarios*)
- **Main theme:** Decir y entender la hora, los días de la semana, los meses, las fechas y horarios básicos de clases, citas o servicios.
- **Real-world communication context:** Consultar el horario de apertura de una oficina o clínica, confirmar una cita o leer el calendario de sesiones de un curso.
- **Prerequisite knowledge:** `A1-U02` (números 0–100), `A1-U04` (presente simple y rutinas).
- **Unit learning outcomes (observables):**
  1. El estudiante puede preguntar y decir la hora en formato digital y analógico cotidiano (`It's 3:15` / `a quarter after three` US, reconociendo `quarter past` UK).
  2. El estudiante puede nombrar días de la semana, meses, estaciones y fechas con números ordinales (`March 15th` US / `15th March` UK).
  3. El estudiante puede usar correctamente las preposiciones de tiempo `at`, `on` e `in` al hablar de horarios, citas y eventos periódicos.
  4. El estudiante puede leer un horario sencillo (clases, transporte o atención al cliente) y extraer días y horas clave.
- **Grammar content:** `GRM-A1-12` (Prepositions of time `at / on / in`, telling time & dates); reciclaje de `GRM-A1-02`, `GRM-A1-09`, `GRM-A1-10` (`What time does it open?`, `When is the meeting?`).
- **Vocabulary categories:** `VOC-A1-05` — Días, meses, estaciones (`fall` US / `autumn` UK), ordinales (1st–31st), expresiones horarias (`o'clock, noon, midnight, a.m./p.m.`), horarios (`schedule` US / `timetable` UK, `appointment`).
- **Useful expressions:** `What time is it?`, `It's seven thirty.`, `What time does the bank open?`, `The class starts at 6:00 p.m.`, `My birthday is on May 12th.`, `See you on Monday.`
- **Collocations and lexical chunks:** `at night / at noon / at 8:30`, `on Monday / on weekends (US)`, `in the morning / in July / in winter`, `from 9 to 5`, `open/close at…`, `make an appointment`.
- **Communicative functions:** `FUN-A1-05` (Decir la hora, expresar fechas y consultar horarios).
- **Pronunciation focus:** `PRO-A1-05` — Sonido `/θ/` en ordinales (`fourth, fifth, twelfth, thirtieth`), sílaba tónica en días y meses problemáticos (`WEDnesday`, `TUESday`, `FEBruary`, `auGUST`→`AUgust`) y ritmo de horas.
- **Listening objectives** *(fase audio)*: Extraer horas de apertura, fechas de citas y días de clase en mensajes telefónicos o anuncios breves.
- **Reading objectives:** Interpretar horarios de atención, calendarios de curso y correos breves de confirmación de cita (60–100 palabras).
- **Writing objectives:** Escribir un mensaje breve confirmando una cita o describiendo su horario semanal de trabajo/estudio (45–65 palabras).
- **Spoken production objectives:** Leer en voz alta un horario de 4 eventos usando `at / on / in` y fechas claras.
- **Spoken interaction objectives:** Preguntar y responder sobre horarios de apertura y disponibilidad básica en un diálogo guiado.
- **Assessment evidence:** Ejercicios de `at/on/in`, transformación de horas/fechas, comprensión de un horario semanal y redacción breve de confirmación de cita.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U02` (números), `A1-U04` (rutinas en presente simple).
  - *Prepares for:* `A1-U10` (frecuencia semanal), `A2-U01` (fechas en pasado), `A2-U02` (itinerarios de viaje), `A2-U05` (negociar citas y agenda futura).
- **CEFR reference orientation (provisional):** *Understanding Numbers, Prices, Dates and Times* y *Reading Timetables/Notices* en A1.

---

### A1-U06 — Home & Places / Hogar y espacios

- **Unit ID:** `A1-U06` · **Level:** `A1`
- **Title:** Home & Places (*Hogar y espacios*)
- **Main theme:** Describir una vivienda, sus habitaciones, el mobiliario esencial y la ubicación exacta de objetos.
- **Real-world communication context:** Leer un anuncio breve de alquiler de apartamento, describir el lugar donde vive o indicar dónde está un objeto en casa u oficina.
- **Prerequisite knowledge:** `A1-U01`–`A1-U03` (*be*, `a/an`, adjetivos básicos), `A1-U05` (preposiciones básicas).
- **Unit learning outcomes (observables):**
  1. El estudiante puede describir qué hay y qué no hay en una casa o habitación usando `There is / There are` en afirmativo, negativo e interrogativo.
  2. El estudiante puede usar correctamente `a/an` frente a `the` en descripciones básicas y formar plurales regulares e irregulares frecuentes.
  3. El estudiante puede ubicar muebles y objetos cotidianos usando preposiciones de lugar (`in, on, under, next to, behind, in front of, between`).
  4. El estudiante puede comprender un anuncio sencillo de alojamiento e identificar características básicas (número de habitaciones, muebles, ubicación).
- **Grammar content:** `GRM-A1-13` (`There is / There are`), `GRM-A1-14` (Regular/irregular plurals & basic `a/an/the`), `GRM-A1-15` (Prepositions of place).
- **Vocabulary categories:** `VOC-A1-06` — Tipos de vivienda (`apartment` US / `flat` UK, `house`), habitaciones (`living room, kitchen, bedroom, bathroom`), muebles (`desk, sofa, bed, table, chair, closet` US / `wardrobe` UK), objetos de casa.
- **Useful expressions:** `There's a small kitchen and a bright living room.`, `There aren't any chairs in the hallway.`, `Is there a desk in your bedroom?`, `The keys are on the table, next to the lamp.`
- **Collocations and lexical chunks:** `live in an apartment`, `first floor (US) / ground floor (UK)`, `next to / in front of / on the left / on the right`, `a quiet neighborhood`.
- **Communicative functions:** `FUN-A1-06` (Describir viviendas/habitaciones y ubicar objetos).
- **Pronunciation focus:** `PRO-A1-06` — Contracción y forma débil `there's` (`/ðerz/`) y `there are` (`/ðerər/`), evitar vocal epentética `/e/` antes de `s+C` (`stairs, stove, small`), contraste `/ɪ/` vs `/iː/` (`live/leave`).
- **Listening objectives** *(fase audio)*: Seguir una descripción oral lenta de una habitación para ubicar 4–5 objetos en un plano sencillo.
- **Reading objectives:** Leer dos anuncios cortos de apartamentos (70–110 palabras) y comparar qué incluye cada uno.
- **Writing objectives:** Describir su habitación, espacio de trabajo o vivienda ideal en un párrafo guiado (55–75 palabras) usando `there is/are` y al menos 4 preposiciones de lugar.
- **Spoken production objectives:** Describir oralmente un espacio conocido (oficina o habitación) situando 5 elementos clave.
- **Spoken interaction objectives:** Hacer y responder preguntas sobre un apartamento de alquiler (`Is there a balcony?`, `How many bedrooms are there?`).
- **Assessment evidence:** Ejercicios de `there is/are`, plurales, `a/an/the` y preposiciones de lugar; lectura de anuncios de vivienda; párrafo descriptivo guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U01` (`a/an`), `A1-U03` (adjetivos descriptivos, `have`).
  - *Prepares for:* `A1-U07` (sustantivos contables/incontables y `some/any`), `A1-U08` (preposiciones en el mapa urbano), `A2-U07` (comparar viviendas y barrios).
- **CEFR reference orientation (provisional):** *Describing Places and Immediate Environment* en A1.

---

### A1-U07 — Food & Drinks / Comida y bebidas

- **Unit ID:** `A1-U07` · **Level:** `A1`
- **Title:** Food & Drinks (*Comida y bebidas*)
- **Main theme:** Identificar alimentos y bebidas comunes, expresar gustos alimentarios, hablar de cantidades básicas y hacer pedidos sencillos.
- **Real-world communication context:** Pedir desayuno o café en una cafetería, hacer una lista de compras básica o leer un menú simple.
- **Prerequisite knowledge:** `A1-U04` (presente simple), `A1-U06` (`there is/are`, plurales, `a/an`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede distinguir sustantivos contables e incontables comunes de comida y bebida (`an apple, two eggs` vs `water, rice, bread`).
  2. El estudiante puede expresar existencia y necesidad básica usando `some` y `any` (`There is some milk`, `We don't have any bread`, `Do you have any tea?`).
  3. El estudiante puede hacer pedidos y ofrecer comida o bebida de forma cortés usando `I'd like…`, `Can I have…?` y `Would you like…?`.
  4. El estudiante puede comprender un menú sencillo y expresar preferencias básicas sobre las comidas del día.
- **Grammar content:** `GRM-A1-16` (Countable/uncountable nouns + `some / any`), `GRM-A1-17` (`would like` for polite requests & offers); reciclaje `GRM-A1-04`, `GRM-A1-13`.
- **Vocabulary categories:** `VOC-A1-07` — Alimentos básicos (frutas, verduras, proteínas, granos), bebidas, comidas del día (`breakfast, lunch, dinner, snack`), envases básicos (`a cup of, a glass of, a bottle of, a slice of`).
- **Useful expressions:** `I'd like a coffee and a cheese sandwich, please.`, `Would you like anything to drink?`, `Yes, please. / No, thank you.`, `Can I get the check, please? (US) / bill (UK)`, `For here or to go? (US) / Eat in or take away? (UK)`.
- **Collocations and lexical chunks:** `a cup of coffee`, `a glass of water`, `a bottle of juice`, `a piece of cake`, `have lunch`, `black coffee / green tea`, `on the menu`.
- **Communicative functions:** `FUN-A1-07` (Expresar gustos de comida, pedir en cafetería y ofrecer cortésmente).
- **Pronunciation focus:** `PRO-A1-07` — Entonación amable en pedidos y ofrecimientos (`Would you like…?`, `please`), forma débil de `of` (`/əv/` en `a cup of tea`) y letras mudas frecuentes (`VEG-table`, `CHOC-late`, `salmon`).
- **Listening objectives** *(fase audio)*: Identificar qué piden dos clientes y qué productos faltan en un diálogo breve de cafetería.
- **Reading objectives:** Leer un menú sencillo de cafetería y un mensaje corto con lista de compras (70–100 palabras) respondiendo preguntas de detalle.
- **Writing objectives:** Escribir una lista de compras breve y un párrafo corto (50–65 palabras) sobre lo que suele comer en el desayuno y el almuerzo.
- **Spoken production objectives:** Expresar sus comidas favoritas y lo que normalmente desayuna en 4–5 oraciones.
- **Spoken interaction objectives:** Simular un diálogo completo de cafetería (saludar, pedir bebida y comida, responder a una oferta adicional y pedir la cuenta).
- **Assessment evidence:** Ejercicios de contables/incontables, `a/an/some/any`, `would like` vs `like`; comprensión de menú; diálogo guiado de pedido.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U04` (rutinas de comidas), `A1-U06` (`there is/are`, plurales).
  - *Prepares for:* `A1-U09` (`How much/How many` y precios), `A2-U06` (cuantificadores avanzados, recetas y restaurantes completos).
- **CEFR reference orientation (provisional):** *Goods and Services (Ordering Food/Drink)* en A1.

---

### A1-U08 — Around Town / Por la ciudad y direcciones

- **Unit ID:** `A1-U08` · **Level:** `A1`
- **Title:** Around Town (*Por la ciudad y direcciones*)
- **Main theme:** Nombrar lugares urbanos y transporte local, preguntar cómo llegar a un sitio y comprender o dar indicaciones simples.
- **Real-world communication context:** Caminar por una ciudad nueva, preguntar a un transeúnte o recepcionista dónde queda la estación, la farmacia o un banco, y seguir un mapa sencillo.
- **Prerequisite knowledge:** `A1-U06` (`there is/are`, preposiciones de lugar básicas), `A1-U07` (fórmulas de cortesía).
- **Unit learning outcomes (observables):**
  1. El estudiante puede identificar lugares públicos comunes en la ciudad y decir dónde se encuentran usando preposiciones de ubicación urbana (`across from, on the corner of, between`).
  2. El estudiante puede formular preguntas corteses para pedir direcciones (`Excuse me, where is…?`, `How do I get to…?`, `Is there a pharmacy near here?`).
  3. El estudiante puede comprender y dar instrucciones simples de ruta usando el imperativo afirmativo y negativo (`Go straight`, `Turn left`, `Don't cross there`).
  4. El estudiante puede hacer peticiones o pedir permiso básico con `Can I…? / Can you…?` en situaciones urbanas.
- **Grammar content:** `GRM-A1-18` (Imperatives: affirmative & negative), `GRM-A1-20` (Modal `can` intro for basic requests/permission), expansión de `GRM-A1-15` (Urban prepositions of place & movement).
- **Vocabulary categories:** `VOC-A1-08` — Lugares urbanos (`bank, pharmacy` US / `chemist` UK, `supermarket, hospital, subway station` US / `underground` UK, `post office, library, park`), transporte local, verbos de dirección.
- **Useful expressions:** `Excuse me, is there a subway station near here?`, `How do I get to the museum?`, `Go straight for two blocks.`, `Turn right at the traffic light.`, `It's across from the park (US) / opposite the park (UK).`, `You can't miss it.`
- **Collocations and lexical chunks:** `go straight ahead`, `turn left / turn right`, `on the left / on the right`, `on the corner of`, `cross the street`, `take the bus / walk for five minutes`.
- **Communicative functions:** `FUN-A1-08` (Pedir y dar indicaciones simples y hacer peticiones básicas).
- **Pronunciation focus:** `PRO-A1-08` — Acento claro en verbos de dirección (`TURN LEFT`, `GO STRAIGHT`), entonación ascendente/descendente en preguntas (`Excuse me…`, `Where is…?`) y forma débil `/kən/` en peticiones con `Can you…?`.
- **Listening objectives** *(fase audio)*: Seguir indicaciones cortas de 3–4 pasos sobre un mapa urbano simple para localizar un destino.
- **Reading objectives:** Leer instrucciones breves para llegar a una oficina o evento (70–110 palabras) y ubicar lugares en un plano esquemático.
- **Writing objectives:** Escribir un mensaje breve (50–70 palabras) explicando a un visitante cómo llegar desde la estación hasta un hotel o punto de encuentro.
- **Spoken production objectives:** Dar oralmente una ruta de 4 pasos desde un punto A hasta un punto B usando un mapa de apoyo.
- **Spoken interaction objectives:** Mantener un intercambio breve en la calle pidiendo una dirección, confirmando la distancia y agradeciendo.
- **Assessment evidence:** Ejercicios de imperativos, preposiciones urbanas y preguntas de dirección; lectura de ruta con mapa; redacción guiada de indicaciones.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U06` (`there is/are`, preposiciones de lugar).
  - *Prepares for:* `A1-U10` (`can/can't` para habilidades), `A2-U02` (viajes y transporte interurbano), `B1-U10` (preguntas indirectas corteses en viajes).
- **CEFR reference orientation (provisional):** *Asking for and Giving Simple Directions* y *Understanding Simple Instructions* en A1.

---

### A1-U09 — Shopping / Compras cotidianas

- **Unit ID:** `A1-U09` · **Level:** `A1`
- **Title:** Shopping (*Compras cotidianas*)
- **Main theme:** Identificar ropa y artículos cotidianos, preguntar por precios, tallas y colores, y realizar una compra básica.
- **Real-world communication context:** Comprar ropa o artículos de uso diario en una tienda física o consultar una ficha de producto sencilla en línea.
- **Prerequisite knowledge:** `A1-U02` (números), `A1-U03` (orden de adjetivos), `A1-U06` (plurales), `A1-U07` (contables/incontables, peticiones corteses).
- **Unit learning outcomes (observables):**
  1. El estudiante puede señalar e identificar artículos cercanos o lejanos en singular y plural usando `this, that, these, those`.
  2. El estudiante puede preguntar precios y cantidades básicas usando `How much is/are…?` y `How many…?`.
  3. El estudiante puede nombrar prendas comunes, colores, tallas y describir un artículo con orden correcto de adjetivos (`a warm blue jacket`, `these black shoes`).
  4. El estudiante puede desenvolverse en una interacción básica de compra (preguntar talla/precio, probarse algo, decidir si compra y pagar).
- **Grammar content:** `GRM-A1-19` (Demonstratives `this/that/these/those` + `How much / How many` basic + `one/ones` intro); reciclaje `GRM-A1-08` (adjective order), `GRM-A1-14` (plurals).
- **Vocabulary categories:** `VOC-A1-09` — Ropa y calzado (`shirt, pants` US / `trousers` UK, `sweater` US / `jumper` UK, `sneakers` US / `trainers` UK, `coat, dress`), colores, tallas (`small, medium, large`), precios y pago (`cash, card, receipt, on sale`).
- **Useful expressions:** `Can I help you?`, `I'm just looking, thanks.`, `How much is this jacket?`, `How much are those shoes?`, `Do you have this in medium?`, `Can I try it on?`, `I'll take it.` *(bloque funcional)*, `Can I pay by card?`
- **Collocations and lexical chunks:** `try something on`, `pay by card / pay in cash`, `on sale`, `the fitting room (US) / changing room (UK)`, `too big / too small`, `the blue one / the black ones`.
- **Communicative functions:** `FUN-A1-09` (Preguntar precios, identificar artículos y hacer compras básicas).
- **Pronunciation focus:** `PRO-A1-09` — Contraste vocálico crítico `this` (`/ðɪs/`) vs `these` (`/ðiːz/`), claridad en precios (`$15.50` vs `$50.15`) y contraste `/ʃ/` vs `/tʃ/` (`shirt, shoes` vs `cheap, check`).
- **Listening objectives** *(fase audio)*: Captar precios, tallas, colores y decisiones de compra en diálogos breves entre cliente y dependiente.
- **Reading objectives:** Leer etiquetas de precios, ofertas simples y descripciones cortas de productos en tienda en línea (70–110 palabras).
- **Writing objectives:** Escribir un mensaje breve a una tienda consultando disponibilidad, color, talla y precio de dos artículos (45–65 palabras).
- **Spoken production objectives:** Describir 3 prendas u objetos que usa frecuentemente indicando color, precio aproximado y si son cómodos o caros.
- **Spoken interaction objectives:** Realizar un juego de rol guiado de compra en tienda preguntando precio, pidiendo otra talla y pagando.
- **Assessment evidence:** Ejercicios de demostrativos, `How much/How many`, `one/ones` y plurales; lectura de catálogo con precios; diálogo de compra guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U02` (números), `A1-U03` (adjetivos), `A1-U07` (contables/incontables, pedidos corteses).
  - *Prepares for:* `A1-U11` (describir qué ropa lleva alguien), `A2-U06` (cuantificadores), `A2-U07` (comparar precios y productos).
- **CEFR reference orientation (provisional):** *Transactions to Obtain Goods and Services (Shopping)* en A1.

---

### A1-U10 — Free Time / Tiempo libre y habilidades

- **Unit ID:** `A1-U10` · **Level:** `A1`
- **Title:** Free Time (*Tiempo libre y habilidades*)
- **Main theme:** Hablar sobre pasatiempos, deportes, gustos, frecuencia y habilidades personales.
- **Real-world communication context:** Conversar en un entorno social o club de actividades sobre qué hace en su tiempo libre y qué sabe o no sabe hacer.
- **Prerequisite knowledge:** `A1-U04` (presente simple, adverbios de frecuencia), `A1-U05` (días y horarios), `A1-U08` (introducción de `can`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede expresar habilidades y limitaciones personales usando `can / can't` en afirmativo, negativo e interrogativo (`I can cook well, but I can't swim`).
  2. El estudiante puede expresar gustos y rechazos usando `like / love / enjoy / don't like / hate` seguidos de sustantivo o verbo con `-ing`.
  3. El estudiante puede preguntar y responder con qué frecuencia practica actividades de ocio (`How often do you exercise? — Twice a week.`).
  4. El estudiante puede comprender perfiles breves de intereses y redactar una presentación de sus pasatiempos.
- **Grammar content:** `GRM-A1-20` (`can / can't` paradigma completo para habilidad y posibilidad), `GRM-A1-21` (`like / love / hate` + sustantivo o `V-ing`); reciclaje `GRM-A1-09`, `GRM-A1-10`, `GRM-A1-11`.
- **Vocabulary categories:** `VOC-A1-10` — Pasatiempos (`reading, cooking, hiking, listening to music, playing guitar`), deportes (`soccer` US / `football` UK, `swimming, running`), expresiones de frecuencia (`once a week, twice a month, every weekend`).
- **Useful expressions:** `What do you do in your free time?`, `I love cooking, but I hate cleaning.`, `Can you play any musical instruments?`, `Yes, I can — a little.`, `How often do you go to the gym?`
- **Collocations and lexical chunks:** `play soccer/tennis/the guitar`, `go swimming/running/hiking`, `do yoga/exercise`, `listen to music/podcasts`, `watch movies (US) / films (UK)`, `in my free time`.
- **Communicative functions:** `FUN-A1-10` (Hablar de habilidades, intereses y preferencias simples).
- **Pronunciation focus:** `PRO-A1-10` — Distinción auditiva y productiva entre `can` débil (`/kən/`) y `can't` acentuado (`/kænt/` US; nota `/kɑːnt/` UK), más terminación `-ing` (`/ŋ/` sin pronunciar una `/g/` final dura).
- **Listening objectives** *(fase audio)*: Identificar qué actividades le gustan a cada hablante, qué habilidades tiene y con qué frecuencia las realiza.
- **Reading objectives:** Leer anuncios breves de clubes/talleres locales y perfiles de intereses (80–120 palabras) para emparejar personas con actividades adecuadas.
- **Writing objectives:** Redactar un texto corto (55–75 palabras) sobre sus actividades favoritas de fin de semana y 2 habilidades que tiene o quiere mejorar.
- **Spoken production objectives:** Hablar durante 45 segundos sobre su tiempo libre combinando `like + -ing`, frecuencia y `can/can't`.
- **Spoken interaction objectives:** Intercambiar preguntas y respuestas sobre gustos y habilidades para encontrar una actividad en común.
- **Assessment evidence:** Ejercicios de `can/can't` (sin `to` después de `can`), `like + V-ing` y colocaciones `play/go/do`; lectura de talleres; párrafo guiado sobre tiempo libre.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U04` (presente simple, frecuencia), `A1-U05` (días), `A1-U08` (`can`).
  - *Prepares for:* `A2-U03` (hábitos de ejercicio y salud), `A2-U04` (habilidades laborales), `B1-U04` y `B1-U09` (patrones verbales gerundio vs infinitivo).
- **CEFR reference orientation (provisional):** *Expressing Likes, Dislikes and Basic Abilities* en A1.

---

### A1-U11 — People & Descriptions / Personas y descripciones

- **Unit ID:** `A1-U11` · **Level:** `A1`
- **Title:** People & Descriptions (*Personas y descripciones*)
- **Main theme:** Describir el aspecto físico, la personalidad, la ropa que alguien lleva puesta en este momento y objetos familiares.
- **Real-world communication context:** Identificar a un colega o conocido en una reunión o aeropuerto, describir a un amigo o comentar una fotografía de un evento.
- **Prerequisite knowledge:** `A1-U01`–`A1-U03` (*be*, `have`, adjetivos), `A1-U09` (ropa y colores), `A1-U10` (ortografía básica de `-ing`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede distinguir el uso de `be` (estatura, edad, carácter) frente a `have` (cabello, ojos, barba, gafas) al describir a una persona.
  2. El estudiante puede describir qué ropa lleva puesta alguien y qué está haciendo en una escena actual usando el presente continuo básico (`She's wearing a red coat`, `He's holding a bag`).
  3. El estudiante puede conectar ideas simples con `and, but, because, so` y usar pronombres objeto básicos (`me, you, him, her, it, us, them`) para evitar repeticiones.
  4. El estudiante puede identificar a una persona o un objeto a partir de pistas descriptivas escritas u orales.
- **Grammar content:** `GRM-A1-22` (Present continuous básico para ropa/acciones inmediatas + object pronouns + conectores básicos `and, but, because, so`); contraste y reciclaje de `GRM-A1-02`, `GRM-A1-06`, `GRM-A1-08`. *(Ajuste documentado en §1.2 para preparar `A2-U04`.)*
- **Vocabulary categories:** `VOC-A1-11` — Aspecto físico (`tall, short, average height, short/long/curly/straight hair, glasses, beard`), personalidad (`friendly, quiet, funny, serious, patient, hardworking`), objetos cotidianos (`backpack, umbrella, wallet`).
- **Useful expressions:** `What does she look like?`, `What is he like?` *(distinción clave aspecto vs carácter)*, `He's tall and has short dark hair.`, `She's wearing glasses and a green jacket.`, `Do you know him?`
- **Collocations and lexical chunks:** `short dark hair`, `brown eyes`, `wear glasses`, `a kind person`, `average height`, `medium length`, `look like`.
- **Communicative functions:** `FUN-A1-11` (Describir aspecto físico, carácter, vestimenta y acciones del momento).
- **Pronunciation focus:** `PRO-A1-11` — Acento léxico en adjetivos de personalidad (`FRIENDly`, `SErious`, `PA-tient`, `HARD-WORKing`) y contraste `/b/` vs `/v/` (`beard/very`, `boat/vote`).
- **Listening objectives** *(fase audio)*: Identificar a 3 personas en una descripción de escena (punto de encuentro en un aeropuerto o café) según aspecto, ropa y acción actual.
- **Reading objectives:** Leer mensajes cortos de encuentro y perfiles descriptivos (80–120 palabras) relacionando cada descripción con la persona u objeto correcto.
- **Writing objectives:** Redactar una descripción de 60–80 palabras sobre una persona cercana (aspecto, personalidad y ropa típica o en una foto) usando `and/but/because`.
- **Spoken production objectives:** Describir oralmente a una persona de una foto indicando aspecto, vestimenta actual y 2 rasgos de personalidad.
- **Spoken interaction objectives:** Formular y responder preguntas descriptivas para identificar a alguien en un punto de encuentro (`What is he wearing?`, `Does he have glasses?`).
- **Assessment evidence:** Ejercicios de `be` vs `have` en descripciones, presente continuo básico (`wear/hold/sit/talk`), pronombres objeto y conectores; lectura de identificación; descripción guiada.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U03` (familia, `have`, adjetivos), `A1-U09` (ropa y colores), `A1-U10` (`-ing`).
  - *Prepares for:* `A1-U12` (comunicación diaria integrada), `A2-U04` (contraste completo Present Simple vs Present Continuous), `A2-U07` (comparar personas y objetos).
- **CEFR reference orientation (provisional):** *Describing People, Appearance and Immediate Scenes* en A1.

---

### A1-U12 — Everyday Communication / Comunicación diaria (Cierre A1)

- **Unit ID:** `A1-U12` · **Level:** `A1`
- **Title:** Everyday Communication (*Comunicación diaria*)
- **Main theme:** Integrar todos los recursos comunicativos de A1 en interacciones cotidianas completas y usar frases de reparación cuando algo no se entiende.
- **Real-world communication context:** Un día completo en un entorno internacional (registro breve, café, orientación en la ciudad, llamada o mensaje corto, pedir que hablen más despacio o repitan).
- **Prerequisite knowledge:** `A1-U01`–`A1-U11` (todo el repertorio A1).
- **Unit learning outcomes (observables):**
  1. El estudiante puede sostener intercambios cotidianos breves combinando presentaciones, horarios, pedidos, direcciones, compras y descripciones simples.
  2. El estudiante puede pedir aclaración, repetición o que hablen más despacio de manera cortés (`Sorry, could you repeat that?`, `Please speak slowly.`, `What does … mean?`).
  3. El estudiante puede formular preguntas variadas correctamente (`be`, `do/does`, `can`, `is there/are there`, presente continuo básico) y responder con naturalidad.
  4. El estudiante puede comprender mensajes cortos realistas (correos, notas, anuncios) y redactar respuestas claras y coherentes de nivel A1.
- **Grammar content:** Consolidación integradora de `GRM-A1-01` a `GRM-A1-22`, con foco en elección correcta del auxiliar en preguntas (`be` vs `do/does` vs `can`) y conectores (`and, but, because, so`).
- **Vocabulary categories:** `VOC-A1-12` — Lenguaje funcional de cortesía y reparación comunicativa, señales cotidianas y repaso transversal del léxico nuclear A1.
- **Useful expressions:** `Excuse me.`, `I'm sorry, I don't understand.`, `Could you repeat that, please?`, `Could you speak more slowly?`, `How do you say … in English?`, `What does … mean?`, `Thank you so much. — You're welcome.`
- **Collocations and lexical chunks:** `no problem`, `just a moment`, `of course`, `I'm not sure`, `let me check`, `have a good weekend`.
- **Communicative functions:** `FUN-A1-12` (Reparar fallos de comprensión y combinar funciones básicas en situaciones reales).
- **Pronunciation focus:** `PRO-A1-12` — Entonación ascendente amable en frases de reparación (`Sorry?`, `Excuse me?`, `Could you say that again?`) y repaso de inteligibilidad A1.
- **Listening objectives** *(fase audio)*: Comprender 3 minidiálogos cotidianos realistas (recepción, cafetería, direcciones) identificando propósito y datos clave.
- **Reading objectives:** Comprender una secuencia de 3 textos breves interconectados (correo de bienvenida, horario y nota con indicaciones; ~120 palabras total).
- **Writing objectives:** Redactar un correo o mensaje personal integrado (65–85 palabras) presentándose, describiendo su rutina/ciudad y haciendo 2 preguntas a un nuevo contacto.
- **Spoken production objectives:** Realizar un resumen oral guiado de 1 minuto sobre sí mismo, su hogar, su rutina y su tiempo libre.
- **Spoken interaction objectives:** Resolver 3 microescenarios cotidianos aplicando al menos una estrategia de reparación cuando falte un dato.
- **Assessment evidence:**
  - Evaluación de unidad A1-U12 (80 % hipótesis) integrando gramática, vocabulario, lectura y respuesta guiada.
  - Prepara y da acceso a la **Evaluación integradora de Nivel A1** (muestreo acumulativo `A1-U01..U12`; umbral provisional 70 %).
- **Connections with previous and future units:**
  - *Recycles from:* Todo el nivel A1 (`A1-U01`–`A1-U11`).
  - *Prepares for:* Transición sólida hacia `A2-U01` (introducción del pasado simple).
- **CEFR reference orientation (provisional):** *Overall A1 Interaction, Reception and Production* + *Asking for Clarification/Repetition* en A1.

---

## 5. Especificación Detallada de Unidades — Nivel A2 (Elemental)

---

### A2-U01 — Past Experiences / Experiencias pasadas `[PILOTO]`

- **Unit ID:** `A2-U01` · **Level:** `A2`
- **Title:** Past Experiences (*Experiencias pasadas*)
- **Main theme:** Contar hechos terminados del pasado reciente (fin de semana, eventos personales, viajes breves) y hacer preguntas de seguimiento.
- **Real-world communication context:** Conversación del lunes con compañeros de trabajo o amigos internacionales contando qué hicieron el fin de semana o en unas vacaciones recientes.
- **Prerequisite knowledge:** Nivel `A1` completo (`be` presente, presente simple, `there is/are`, expresiones de tiempo y conectores `and/but/because/so`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede describir estados, lugares y situaciones pasadas usando `was / were` y `there was / there were` en afirmativo, negativo e interrogativo.
  2. El estudiante puede narrar actividades terminadas del pasado usando verbos regulares (`-ed`) e irregulares de alta frecuencia (`went, had, saw, did, got, made, ate, met, took, came`) junto con `didn't` y `Did…?`.
  3. El estudiante puede situar acontecimientos pasados con marcadores temporales precisos (`yesterday, last night, two days ago, in 2022`).
  4. El estudiante puede mostrar interés y hacer preguntas de seguimiento sencillas sobre la experiencia pasada de otra persona (`How was it?`, `Where did you go?`, `Who did you go with?`).
- **Grammar content:** `GRM-A2-01` (Past simple of *be* `was/were` & `there was/were`), `GRM-A2-02` (Past simple: regular `-ed` & core irregular verbs, negatives `didn't`, questions `Did…?`), `GRM-A2-03` (Past time expressions). *(Ajuste documentado en §1.2: `was/were` explícito como base de A2-U01.)*
- **Vocabulary categories:** `VOC-A2-01` — Actividades de fin de semana y ocio pasado, verbos irregulares nucleares, adjetivos de valoración (`great, relaxing, tiring, crowded, fun, boring`), marcadores de pasado.
- **Useful expressions:** `How was your weekend?`, `It was great / pretty quiet.`, `What did you do on Saturday?`, `I went out with some friends.`, `Really? How was the concert?`, `That sounds fun / tiring.`
- **Collocations and lexical chunks:** `last weekend / last night / last month`, `two weeks ago`, `have a good time`, `go out for dinner`, `stay home (US) / stay at home (UK)`, `take photos`, `meet up with friends`.
- **Communicative functions:** `FUN-A2-01` (Narrar hechos pasados terminados y hacer preguntas de seguimiento).
- **Pronunciation focus:** `PRO-A2-01` — Tres pronunciaciones de `-ed` (`/t/` *worked*, `/d/` *played*, `/ɪd/` *visited*, evitando añadir una sílaba extra cuando no corresponde) y formas débiles vs fuertes de `was/were` (`/wəz/` vs `/wʌz/`).
- **Listening objectives** *(fase audio)*: Comprender dos relatos cortos de fin de semana identificando actividades realizadas, personas involucradas y valoración general.
- **Reading objectives:** Leer una entrada breve de diario o correo personal sobre un viaje de fin de semana (110–150 palabras), identificando secuencia de hechos y detalles específicos.
- **Writing objectives:** Redactar un correo o publicación corta (70–95 palabras) narrando un fin de semana o evento reciente usando `was/were`, al menos 5 verbos en pasado simple (regulares e irregulares) y 2 marcadores de tiempo.
- **Spoken production objectives** *(autoguiada)*: Relatar en voz alta durante 45–60 segundos qué hizo el último fin de semana o en su último día libre siguiendo una guía de 4 preguntas.
- **Spoken interaction objectives:** Mantener un intercambio guiado preguntando por el fin de semana del interlocutor, reaccionando y haciendo dos preguntas de seguimiento.
- **Assessment evidence:** Ejercicios objetivos (`was/were` vs `did/didn't`, forma base tras `didn't/Did`, verbos regulares/irregulares, marcadores temporales), comprensión lectora de correo narrativo y escritura guiada con lista de verificación.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U01` (`be`), `A1-U04` (rutinas), `A1-U05` (fechas), `A1-U10` (tiempo libre).
  - *Prepares for:* `A2-U02` (ampliación de pasado en viajes), `A2-U08` (contraste *Present Perfect* vs *Past Simple*), `A2-U11` (pasado continuo + pasado simple), `B1-U01` y `B1-U06`.
- **CEFR reference orientation (provisional):** *Describing Past Activities and Personal Experiences* en A2.

---

### A2-U02 — Travel & Holidays / Viajes y vacaciones

- **Unit ID:** `A2-U02` · **Level:** `A2`
- **Title:** Travel & Holidays (*Viajes y vacaciones*)
- **Main theme:** Planificar un viaje, hablar de medios de transporte y alojamiento, contar un viaje pasado y resolver situaciones habituales en aeropuertos u hoteles.
- **Real-world communication context:** Comprar un boleto, registrarse en un hotel, leer un itinerario de viaje o comentar planes de vacaciones (`vacation` US / `holiday` UK).
- **Prerequisite knowledge:** `A1-U05` (horarios), `A1-U08` (direcciones), `A2-U01` (pasado simple).
- **Unit learning outcomes (observables):**
  1. El estudiante puede describir un viaje pasado y preguntar detalles prácticos sobre transporte, alojamiento y actividades usando un rango ampliado de verbos en pasado simple.
  2. El estudiante puede expresar intenciones y planes de viaje básicos usando `be going to` (`We're going to visit Lisbon in October`).
  3. El estudiante puede usar correctamente preposiciones de transporte y desplazamiento (`by train, on foot, get on/off, arrive in/at`).
  4. El estudiante puede gestionar interacciones cotidianas de viaje (registro en hotel, compra de billete, consulta de horarios y andenes).
- **Grammar content:** `GRM-A2-04` (Prepositions of transport, movement & travel), `GRM-A2-05` (`be going to` intro for future intentions); reciclaje y ampliación de `GRM-A2-02` (past simple irregular verbs: *flew, drove, bought, left, spent, stayed*).
- **Vocabulary categories:** `VOC-A2-02` — Transporte (`flight, train, rental car, boarding pass, luggage/baggage`), alojamiento (`reservation, check-in, single/double room`), documentos (`passport, ticket, itinerary`), vacaciones (`vacation` US / `holiday` UK, `sightseeing`).
- **Useful expressions:** `I have a reservation under the name…`, `What time is check-out?`, `A round-trip ticket (US) / return ticket (UK), please.`, `How long does the flight take?`, `We're going to stay near the downtown area.`
- **Collocations and lexical chunks:** `book a hotel/flight`, `pack a suitcase`, `miss a flight/train`, `go sightseeing`, `check in / check out`, `by plane/train / on foot`, `arrive in [city] / arrive at [airport]`.
- **Communicative functions:** `FUN-A2-02` (Planificar viajes, consultar detalles de reserva y resolver trámites básicos de viaje).
- **Pronunciation focus:** `PRO-A2-02` — Enlace consonante-vocal en verbos de viaje (`check_in`, `get_on`, `get_off`, `pick_up`) y acento en sustantivos compuestos (`AIRport`, `PASSport`, `SUITcase`, `BOARDing pass`).
- **Listening objectives** *(fase audio)*: Comprender anuncios cortos de estación/aeropuerto y un diálogo de registro en hotel identificando horarios, puertas y requisitos.
- **Reading objectives:** Leer un itinerario de viaje de 3 días y una reseña de hotel (120–170 palabras) para extraer horarios, servicios incluidos y puntos clave.
- **Writing objectives:** Redactar un correo breve (75–100 palabras) a un hotel confirmando una reserva o contando a un amigo un plan de viaje con `going to`.
- **Spoken production objectives:** Describir un viaje memorable del pasado o un próximo viaje planeado indicando transporte, alojamiento y 3 actividades.
- **Spoken interaction objectives:** Simular un diálogo de recepción de hotel (confirmar reserva, preguntar por desayuno/Wi-Fi y hora de salida).
- **Assessment evidence:** Ejercicios de preposiciones de viaje, `going to` y pasado simple de verbos de viaje; lectura de itinerario; correo guiado de reserva/plan.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U05` (horarios/fechas), `A1-U08` (ciudad/direcciones), `A2-U01` (pasado simple).
  - *Prepares for:* `A2-U05` (contraste de formas futuras), `A2-U07` (comparar destinos), `B1-U10` (imprevistos de viaje y cultura).
- **CEFR reference orientation (provisional):** *Transactions in Travel and Accommodation* y *Planning Simple Trips* en A2.

---

### A2-U03 — Health & Lifestyle / Salud y estilo de vida

- **Unit ID:** `A2-U03` · **Level:** `A2`
- **Title:** Health & Lifestyle (*Salud y estilo de vida*)
- **Main theme:** Nombrar partes del cuerpo, describir síntomas comunes y hábitos de bienestar, y dar o comprender consejos sencillos de salud.
- **Real-world communication context:** Explicar un malestar leve en una farmacia o consulta médica básica, o conversar con un amigo sobre descanso, alimentación y ejercicio.
- **Prerequisite knowledge:** `A1-U04` (rutinas y frecuencia), `A1-U07` (comida), `A1-U08` (imperativos).
- **Unit learning outcomes (observables):**
  1. El estudiante puede nombrar partes básicas del cuerpo y describir síntomas cotidianos (`I have a headache`, `My back hurts`, `I feel tired`).
  2. El estudiante puede dar y responder consejos de salud y hábitos usando `should / shouldn't` (`You should drink more water`, `You shouldn't stay up so late`).
  3. El estudiante puede expresar necesidades cotidianas básicas usando `have to / don't have to` (`I have to take this medicine twice a day`).
  4. El estudiante puede comprender recomendaciones breves de bienestar o indicaciones básicas de un envase/prospecto simplificado.
- **Grammar content:** `GRM-A2-06` (`should / shouldn't` for advice), `GRM-A2-07` (`have to / don't have to` intro for necessity); reciclaje `GRM-A1-11` (frequency expressions) y `GRM-A1-18` (imperatives).
- **Vocabulary categories:** `VOC-A2-03` — Partes del cuerpo, síntomas comunes (`headache, sore throat, cough, fever, stomachache, cold, flu`), farmacia/consulta (`appointment, prescription, medicine, pharmacy`), hábitos saludables (`sleep well, stay hydrated, stretch, stress`).
- **Useful expressions:** `What's wrong? / What's the matter?`, `I don't feel well.`, `I have a sore throat and a slight fever.`, `You should get some rest.`, `Take one tablet after meals.`, `I hope you feel better soon.`
- **Collocations and lexical chunks:** `catch a cold`, `take medicine`, `see a doctor`, `get enough sleep`, `work out / exercise regularly`, `feel sick / feel dizzy`, `eat a balanced diet`.
- **Communicative functions:** `FUN-A2-03` (Describir síntomas/hábitos y dar consejos sencillos de salud).
- **Pronunciation focus:** `PRO-A2-03` — Letra `l` muda en `should / shouldn't` (`/ʃʊd/`), asimilación natural de `have to` (`/ˈhæftə/`) y acento en términos de salud (`HEADache`, `STOmachache`, `MEDicine`, `PHARmacy`).
- **Listening objectives** *(fase audio)*: Identificar síntomas, duración y 2 recomendaciones dadas en una conversación breve en farmacia o consulta.
- **Reading objectives:** Leer una guía corta de hábitos saludables o preguntas frecuentes de clínica (120–170 palabras) y distinguir recomendaciones obligatorias de consejos opcionales.
- **Writing objectives:** Responder un mensaje corto de un amigo que está estresado o resfriado dando 4 consejos claros con `should / shouldn't` y `have to` (70–95 palabras).
- **Spoken production objectives:** Describir sus propios hábitos actuales de descanso, alimentación y actividad física e identificar un hábito que debería mejorar.
- **Spoken interaction objectives:** Simular una consulta breve en farmacia describiendo 2 síntomas y confirmando cómo tomar un medicamento sin receta.
- **Assessment evidence:** Ejercicios de `should/shouldn't` (sin `to`), `have to` vs `should`, vocabulario de síntomas (`have a…` vs `my … hurts`); lectura de guía de bienestar; mensaje guiado de consejos.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U04` (rutinas), `A1-U07` (alimentos), `A1-U08` (imperativos), `A1-U10` (deportes).
  - *Prepares for:* `A2-U10` (contraste completo `must / mustn't / have to / don't have to / should`), `B1-U09` (problemas y soluciones más complejos).
- **CEFR reference orientation (provisional):** *Describing Health/Symptoms Simply* y *Giving Simple Advice* en A2.

---

### A2-U04 — Work & Professions / Trabajo y profesiones

- **Unit ID:** `A2-U04` · **Level:** `A2`
- **Title:** Work & Professions (*Trabajo y profesiones*)
- **Main theme:** Describir empleos, entornos laborales, tareas habituales frente a proyectos actuales en curso, horarios y maneras de trabajar.
- **Real-world communication context:** Presentar el propio trabajo en una reunión de equipo o evento de networking, o comprender una oferta laboral sencilla.
- **Prerequisite knowledge:** `A1-U01` (ocupaciones), `A1-U04` (presente simple), `A1-U10` (`can`), `A1-U11` (introducción de presente continuo y pronombres objeto).
- **Unit learning outcomes (observables):**
  1. El estudiante puede contrastar sus responsabilidades laborales habituales (presente simple) con lo que está haciendo temporalmente hoy o esta semana (presente continuo).
  2. El estudiante puede reconocer verbos de estado comunes que normalmente no se usan en continuo (`know, need, want, like, understand, prefer`).
  3. El estudiante puede describir cómo realiza tareas laborales usando adverbios de modo regulares e irregulares (`carefully, quickly, well, hard, fast`) y pronombres objeto con fluidez.
  4. El estudiante puede leer un perfil profesional u oferta de trabajo sencilla identificando requisitos, horarios y responsabilidades.
- **Grammar content:** `GRM-A2-08` (Present simple vs. Present continuous + intro stative verbs), `GRM-A2-09` (Adverbs of manner + consolidation of object pronouns).
- **Vocabulary categories:** `VOC-A2-04` — Profesiones ampliadas (`accountant, designer, nurse, developer, manager, technician, customer support`), lugares de trabajo (`office, warehouse, clinic, remote/hybrid`), tareas (`attend meetings, manage projects, write reports, deal with clients`), cualidades.
- **Useful expressions:** `What do you do for a living?`, `I work as a [job] at [company].`, `Normally I manage budgets, but this week I'm training a new colleague.`, `I work full-time / part-time / remotely.`, `Could you send it to me?`
- **Collocations and lexical chunks:** `work from home / work shifts`, `attend a meeting`, `meet a deadline`, `deal with customers`, `be responsible for`, `work well under pressure`, `take a break`.
- **Communicative functions:** `FUN-A2-04` (Describir empleos, tareas habituales vs temporales y manera de trabajar).
- **Pronunciation focus:** `PRO-A2-04` — Acento de oración en palabras de contenido vs funcionales en contrastes (`I USually WORK from HOME, but toDAY I'm AT the OFFice`) y sufijos de profesiones con schwa `/ə/` (`DOCtor`, `TEACHer`, `MANager`, `ACCOUNtant`).
- **Listening objectives** *(fase audio)*: Distinguir en dos entrevistas breves qué tareas hacen los hablantes normalmente y qué proyecto especial están desarrollando esta semana.
- **Reading objectives:** Leer dos perfiles laborales o anuncios de empleo breves (130–180 palabras) identificando modalidad, horario, funciones y habilidades requeridas.
- **Writing objectives:** Redactar un perfil profesional corto (80–105 palabras) explicando su ocupación (o profesión de interés), tareas habituales, un proyecto actual y cómo trabaja.
- **Spoken production objectives:** Presentar su trabajo o área de estudio durante 1 minuto contrastando rutina laboral con actividades de esta semana.
- **Spoken interaction objectives:** Mantener una conversación guiada de presentación laboral respondiendo sobre lugar de trabajo, horario, colegas y proyecto actual.
- **Assessment evidence:** Ejercicios de contraste presente simple vs continuo (incluyendo verbos de estado), adjetivo vs adverbio de modo (`good` vs `well`) y pronombres objeto; lectura de oferta laboral; perfil escrito guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U01` (trabajos), `A1-U04` (presente simple), `A1-U11` (presente continuo básico y pronombres objeto).
  - *Prepares for:* `A2-U05` (presente continuo para citas futuras), `A2-U10` (normas laborales), `B1-U03` (entrevistas y carrera profesional).
- **CEFR reference orientation (provisional):** *Describing Work, Routine Duties and Current Activities* en A2.

---

### A2-U05 — Plans & Arrangements / Planes y acuerdos

- **Unit ID:** `A2-U05` · **Level:** `A2`
- **Title:** Plans & Arrangements (*Planes y acuerdos*)
- **Main theme:** Hablar de planes futuros, citas confirmadas, decisiones espontáneas, invitaciones y pronóstico del tiempo para coordinar actividades.
- **Real-world communication context:** Coordinar por chat o correo una reunión, cena o salida de fin de semana con amigos o compañeros ajustando horarios y clima.
- **Prerequisite knowledge:** `A1-U05` (horas y fechas), `A2-U02` (introducción a `going to`), `A2-U04` (presente continuo).
- **Unit learning outcomes (observables):**
  1. El estudiante puede distinguir entre intenciones generales (`be going to`) y citas o acuerdos ya fijados en agenda (presente continuo con valor de futuro).
  2. El estudiante puede usar `will / won't` para decisiones espontáneas, ofrecimientos breves, promesas y predicciones sencillas (`I'll call you later`, `It will probably rain`).
  3. El estudiante puede invitar, aceptar o rechazar un plan cortésmente y proponer una alternativa horaria.
  4. El estudiante puede interpretar un pronóstico del clima sencillo y adaptar un plan en consecuencia.
- **Grammar content:** `GRM-A2-05` (`be going to` consolidación), `GRM-A2-10` (Present continuous for fixed future arrangements), `GRM-A2-11` (`will / won't` for spontaneous decisions, offers, promises & simple predictions).
- **Vocabulary categories:** `VOC-A2-05` — Expresiones de tiempo futuro (`tomorrow, next week, this Friday, in two days`), citas y eventos (`meeting, dinner, concert, wedding, appointment`), clima básico (`sunny, cloudy, rainy, windy, warm, freezing, forecast`), invitaciones.
- **Useful expressions:** `What are you doing this Saturday?`, `I'm meeting Sara at 4:00.`, `Are you free on Thursday evening?`, `Would you like to grab coffee?`, `I'd love to! / I'm sorry, I can't — I'm working.`, `How about Sunday instead?`, `Don't worry, I'll bring an umbrella.`
- **Collocations and lexical chunks:** `make plans`, `cancel/reschedule an appointment`, `check the weather forecast`, `be free / be busy`, `pick someone up`, `keep a promise`, `grab lunch/coffee`.
- **Communicative functions:** `FUN-A2-05` (Hacer planes, invitar, aceptar/rechazar cortésmente y negociar horarios).
- **Pronunciation focus:** `PRO-A2-05` — Ritmo de `going to` (reconocimiento receptivo de `gonna` en habla informal, producción clara de `going to`), contracción `'ll` (`I'll, we'll`) y contraste vocálico clave `want` (`/wɑːnt/`) vs `won't` (`/woʊnt/`).
- **Listening objectives** *(fase audio)*: Seguir un diálogo telefónico o mensaje de voz donde dos personas negocian el día, hora y lugar de un encuentro revisando el clima.
- **Reading objectives:** Leer un hilo de mensajes de coordinación (130–180 palabras) y determinar el plan final acordado, los cambios realizados y el motivo.
- **Writing objectives:** Escribir un correo o serie de mensajes (80–105 palabras) invitando a alguien a una actividad, indicando planes ya fijados y proponiendo un horario alternativo.
- **Spoken production objectives:** Explicar su agenda real o imaginaria para los próximos 3 días combinando planes (`going to`) y compromisos cerrados (presente continuo).
- **Spoken interaction objectives:** Negociar un horario de encuentro en un diálogo guiado (proponer, rechazar un día ocupado, aceptar otro y ofrecer llevar algo con `I'll…`).
- **Assessment evidence:** Ejercicios de elección entre `going to`, presente continuo futuro y `will` en contexto; comprensión de agenda/chat; redacción guiada de invitación y respuesta.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U05` (horas/fechas), `A2-U02` (`going to` inicial), `A2-U04` (presente continuo).
  - *Prepares for:* `B1-U02` (contraste completo de futuros + cláusulas temporales futuras), `B1-U07` (primer condicional con `will`).
- **CEFR reference orientation (provisional):** *Discussing Plans, Making Arrangements and Simple Invitations* en A2.

---

### A2-U06 — Food & Restaurants / Comida y restaurantes

- **Unit ID:** `A2-U06` · **Level:** `A2`
- **Title:** Food & Restaurants (*Comida y restaurantes*)
- **Main theme:** Pedir comidas completas en un restaurante expresando preferencias o restricciones alimentarias, cuantificar ingredientes y explicar recetas simples paso a paso.
- **Real-world communication context:** Cenar en un restaurante internacional (preguntar por ingredientes, alergias o platos del día) o compartir una receta casera sencilla.
- **Prerequisite knowledge:** `A1-U07` (alimentos, contables/incontables, `some/any`, `would like`), `A1-U08` (imperativos).
- **Unit learning outcomes (observables):**
  1. El estudiante puede expresar cantidades precisas y aproximadas con cuantificadores (`much, many, a lot of, a few, a little, too much/many, enough`) respetando sustantivos contables e incontables.
  2. El estudiante puede pedir una comida completa en restaurante, preguntar por ingredientes o restricciones (`Does this contain nuts?`, `I'm vegetarian`) y comentar el sabor de un plato.
  3. El estudiante puede comprender y escribir instrucciones ordenadas de una receta simple usando verbos de cocina y conectores de secuencia (`First, Then, Next, After that, Finally`).
  4. El estudiante puede resolver incidencias sencillas en un restaurante (pedir agua extra, cambiar una guarnición, preguntar por el servicio/propina).
- **Grammar content:** `GRM-A2-12` (Quantifiers: `much, many, a lot of, a few, a little, too much/many, enough`), `GRM-A2-13` (Sequence connectors); consolidación de `GRM-A1-16` y `GRM-A1-18`.
- **Vocabulary categories:** `VOC-A2-06` — Categorías de menú (`appetizer` US / `starter` UK, `main course / entree` US, `side dish, dessert`), sabores (`spicy, salty, sweet, sour, bitter, fresh, bland`), verbos de cocina (`chop, boil, fry, bake, mix, add, serve`), medidas y alergias.
- **Useful expressions:** `A table for two, please.`, `What do you recommend?`, `Does this dish have dairy/gluten?`, `Could I have the sauce on the side?`, `It's delicious, but a little too salty.`, `Could we get the check, please? (US) / bill (UK)`
- **Collocations and lexical chunks:** `book a table`, `order a starter/main course`, `dietary restrictions`, `a pinch of salt`, `a tablespoon of oil`, `boil for ten minutes`, `leave a tip`.
- **Communicative functions:** `FUN-A2-06` (Pedir en restaurante con detalle, describir platos y dar instrucciones secuenciadas).
- **Pronunciation focus:** `PRO-A2-06` — Enlace fluido en cuantificadores (`a lot_of`, `a few_apples`, `a bowl_of soup`) y entonación de enumeración (ascendente en cada elemento y descendente en el último).
- **Listening objectives** *(fase audio)*: Comprender un diálogo completo en restaurante (pedido con restricción alimentaria y recomendación del camarero) y seguir los pasos de una receta corta.
- **Reading objectives:** Leer un menú detallado con notas de ingredientes y una receta sencilla (140–190 palabras) ordenando pasos y verificando cantidades.
- **Writing objectives:** Redactar una receta breve paso a paso o una reseña de restaurante (80–110 palabras) usando cuantificadores y 4 conectores de secuencia.
- **Spoken production objectives:** Explicar en 45–60 segundos cómo preparar su plato o bebida sencilla favorita usando `First, Then, Next, Finally`.
- **Spoken interaction objectives:** Mantener un diálogo de restaurante preguntando por el plato del día, aclarando una restricción y pidiendo la cuenta.
- **Assessment evidence:** Ejercicios de cuantificadores (`much/many/a few/a little/too/enough`), conectores de secuencia y léxico culinario; lectura de menú/receta; escritura guiada de receta o reseña.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U07` (comida, `some/any`, `would like`), `A1-U08` (imperativos), `A1-U09` (`How much/How many`).
  - *Prepares for:* `A2-U07` (comparar restaurantes y precios), `A2-U11` (conectores de secuencia en relatos), `A2-U12` (peticiones corteses en servicios).
- **CEFR reference orientation (provisional):** *Ordering Meals in Detail* y *Understanding/Giving Simple Step-by-Step Instructions* en A2.

---

### A2-U07 — Comparisons / Comparaciones y decisiones

- **Unit ID:** `A2-U07` · **Level:** `A2`
- **Title:** Comparisons (*Comparaciones y decisiones*)
- **Main theme:** Comparar ciudades, viviendas, productos, servicios y experiencias para expresar preferencias y justificar una elección cotidiana.
- **Real-world communication context:** Decidir entre dos hoteles, dos teléfonos, dos barrios para vivir o dos medios de transporte comparando precio, calidad y conveniencia.
- **Prerequisite knowledge:** `A1-U06` (vivienda), `A1-U09` (compras/adjetivos), `A2-U02` (viajes), `A2-U06` (restaurantes).
- **Unit learning outcomes (observables):**
  1. El estudiante puede comparar dos elementos usando adjetivos comparativos regulares e irregulares (`cheaper than, more reliable than, better/worse/farther than`) y modificadores de grado (`a bit, a little, much`).
  2. El estudiante puede expresar grados máximos con superlativos (`the fastest, the most comfortable, the best`) dentro de un grupo o contexto (`in the city, of the three`).
  3. El estudiante puede expresar igualdad o desigualdad usando `(not) as … as` (`The train isn't as expensive as the flight`).
  4. El estudiante puede evaluar dos opciones a partir de reseñas o fichas técnicas simples y justificar cuál prefiere.
- **Grammar content:** `GRM-A2-14` (Comparative adjectives + irregulars + modifiers `a bit / much`), `GRM-A2-15` (Superlative adjectives + `(not) as…as`).
- **Vocabulary categories:** `VOC-A2-07` — Adjetivos descriptivos y antónimos para lugares y productos (`quiet/noisy, safe/crowded, convenient, affordable, reliable, lightweight, spacious, modern, traditional, fast/slow`).
- **Useful expressions:** `Option A is much cheaper than Option B.`, `It's not as spacious as the other apartment, but it's closer to downtown.`, `This is the most practical choice for me.`, `Which one is better value for money?`
- **Collocations and lexical chunks:** `a bit more expensive`, `much easier than`, `the best option`, `better value`, `closer to / farther from (US) / further from (UK)`, `compared to`.
- **Communicative functions:** `FUN-A2-07` (Comparar opciones y justificar una elección sencilla).
- **Pronunciation focus:** `PRO-A2-07` — Vocal schwa `/ə/` en terminación `-er` y formas débiles de `than` (`/ðən/`) y `as` (`/əz/`), más acento contrastivo en el modificador (`It's MUCH faster`, `NOT as cheap`).
- **Listening objectives** *(fase audio)*: Comprender una conversación donde dos personas comparan dos opciones de alojamiento o dispositivo y llegan a una decisión.
- **Reading objectives:** Leer dos reseñas comparativas o una tabla de dos ciudades/productos (140–200 palabras) identificando ventajas, desventajas y superlativos.
- **Writing objectives:** Redactar un párrafo comparativo (85–115 palabras) contrastando dos lugares, productos o medios de transporte y justificando su recomendación final.
- **Spoken production objectives:** Comparar oralmente su ciudad actual con otra ciudad que conoce (o dos herramientas que usa) en 5–6 oraciones.
- **Spoken interaction objectives:** Dialogar sobre dos ofertas de viaje o producto sopesando precio, comodidad y tiempo hasta acordar la mejor opción.
- **Assessment evidence:** Ejercicios de reglas ortográficas comparativas/superlativas (evitar *"more better"* o *"more cheaper"*), `than` vs `as…as`; lectura comparativa; párrafo de decisión guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U06` (hogar), `A1-U09` (compras/precios), `A2-U02` (viajes).
  - *Prepares for:* `B1-U04` (argumentar preferencias), `B1-U07` (evaluar alternativas hipotéticas), `B1-U10` (comparativos avanzados e intensificadores).
- **CEFR reference orientation (provisional):** *Making Simple Comparisons and Stating Preferences* en A2.

---

### A2-U08 — Communication & Experiences / Comunicación y experiencias

- **Unit ID:** `A2-U08` · **Level:** `A2`
- **Title:** Communication & Experiences (*Comunicación y experiencias*) *(Título unificado — ver §1.2)*
- **Main theme:** Compartir experiencias de vida, logros personales y novedades recientes en conversaciones o mensajes cotidianos.
- **Real-world communication context:** Ponerse al día con un amigo o colega, responder una encuesta de experiencias culturales/de viaje o confirmar tareas recién terminadas por mensaje.
- **Prerequisite knowledge:** `A2-U01` (pasado simple y verbos irregulares), `A2-U02` (viajes), `A2-U04` (trabajo).
- **Unit learning outcomes (observables):**
  1. El estudiante puede preguntar y hablar sobre experiencias de vida sin especificar cuándo ocurrieron usando el presente perfecto (`have/has + past participle`) con `ever` y `never`.
  2. El estudiante puede informar sobre hechos o mensajes muy recientes usando `just`, `already` y `yet` (conociendo también el uso coloquial `US` con pasado simple como variante informativa).
  3. El estudiante puede iniciar una conversación sobre una experiencia en presente perfecto y cambiar correctamente a pasado simple al añadir un momento específico (`Have you ever visited Japan? — Yes, I went in 2023.`).
  4. El estudiante puede comprender mensajes cortos de actualización personal o laboral identificando qué ya se completó y qué sigue pendiente.
- **Grammar content:** `GRM-A2-16` (Present perfect form + `ever / never` for life experiences), `GRM-A2-17` (Present perfect with `just / already / yet` + initial contrast with Past simple; nota `US` vs `UK`).
- **Vocabulary categories:** `VOC-A2-08` — Participios pasados irregulares esenciales (`been, done, seen, eaten, driven, flown, written, met, read, spoken, taken, sent`), experiencias/logros (`try new food, travel abroad, give a presentation, run a race`), comunicación cotidiana (`reply, message, update, news, invite`).
- **Useful expressions:** `Have you ever tried Vietnamese food?`, `I've never been to Canada.`, `I've just sent you the file.`, `Have you finished the report yet?`, `Yes, I've already sent it. / No, not yet.`, `When did you go?`
- **Collocations and lexical chunks:** `travel abroad`, `stay in touch`, `send a message / reply to an email`, `give a talk/presentation`, `make a mistake`, `not yet / just arrived`, `so far`.
- **Communicative functions:** `FUN-A2-08` (Preguntar y compartir experiencias de vida y novedades recientes).
- **Pronunciation focus:** `PRO-A2-08` — Formas débiles y contraídas de `have/has` (`I've` `/aɪv/`, `she's` `/ʃiːz/`, `Have you ever…?` `/həvjə/`) frente a la forma fuerte en respuestas cortas (`Yes, I HAVE.`).
- **Listening objectives** *(fase audio)*: Identificar en una charla entre colegas qué experiencias han tenido, cuándo ocurrieron y qué tareas de un proyecto ya están listas o pendientes.
- **Reading objectives:** Leer un correo de puesta al día o una lista de verificación de tareas compartidas (140–200 palabras) distinguiendo lo ya realizado (`already/just`) de lo pendiente (`yet`).
- **Writing objectives:** Redactar un mensaje de actualización (85–115 palabras) contando 2 experiencias relevantes y 3 tareas que acaba de hacer o aún no ha terminado.
- **Spoken production objectives:** Compartir 3 experiencias personales destacadas (1 con `never`, 2 con `ever/experience` + detalle en pasado simple).
- **Spoken interaction objectives:** Realizar una breve encuesta guiada de experiencias (`Have you ever…?`) añadiendo siempre una pregunta de seguimiento en pasado simple cuando la respuesta es sí.
- **Assessment evidence:** Ejercicios de participios irregulares, posición de `ever/never/just/already/yet`, cambio de presente perfecto a pasado simple; lectura de actualización; mensaje escrito guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U01` (pasado simple), `A2-U02` (viajes), `A2-U04` (trabajo).
  - *Prepares for:* `B1-U01` (profundización de *Present Perfect vs Past Simple* con `for/since` y `been/gone`), `B1-U03` (experiencia laboral en entrevistas).
- **CEFR reference orientation (provisional):** *Exchanging News and Talking About Personal Experiences* en A2.

---

### A2-U09 — Technology & Media / Tecnología y medios

- **Unit ID:** `A2-U09` · **Level:** `A2`
- **Title:** Technology & Media (*Tecnología y medios*)
- **Main theme:** Describir dispositivos, aplicaciones y hábitos digitales cotidianos, explicar para qué se usan herramientas y definir objetos o personas de forma simple.
- **Real-world communication context:** Recomendar una aplicación útil para estudiar o trabajar, describir un problema técnico básico o comentar cómo consume noticias, podcasts y videos.
- **Prerequisite knowledge:** `A2-U04` (presente simple vs continuo), `A2-U07` (comparaciones).
- **Unit learning outcomes (observables):**
  1. El estudiante puede explicar para qué usa un dispositivo, aplicación o sitio web empleando el infinitivo de propósito (`I use this app to practice English`, `Click here to download the file`).
  2. El estudiante puede definir o describir personas, objetos y herramientas tecnológicas usando cláusulas relativas básicas con `who`, `which` y `that` (`It's an app that translates menus`).
  3. El estudiante puede describir hábitos cotidianos de uso de tecnología y medios digitales reciclando presente simple y continuo.
  4. El estudiante puede comprender instrucciones técnicas simples o una reseña breve de una aplicación/dispositivo.
- **Grammar content:** `GRM-A2-18` (Infinitive of purpose `to + base verb`), `GRM-A2-19` (Basic defining relative clauses with `who / which / that`); reciclaje `GRM-A2-08` (Present simple/continuous).
- **Vocabulary categories:** `VOC-A2-09` — Dispositivos (`laptop, smartphone, headphones, charger, screen, keyboard`), acciones digitales (`download, upload, log in, sign out, search, share, back up, update, stream`), medios (`podcast, newsletter, social media, password, Wi-Fi`).
- **Useful expressions:** `I use my tablet to take notes.`, `It's a website that helps you organize tasks.`, `I'm trying to reset my password.`, `The screen froze / The battery died.`, `Do you listen to podcasts in English?`
- **Collocations and lexical chunks:** `connect to Wi-Fi`, `charge your phone`, `click on a link`, `create an account`, `set a password`, `spend time online`, `turn on / turn off`, `scroll through`.
- **Communicative functions:** `FUN-A2-09` (Explicar finalidad/uso de herramientas y describir hábitos tecnológicos/mediáticos).
- **Pronunciation focus:** `PRO-A2-09` — Forma débil de `to` (`/tə/`) en infinitivos de propósito (`to check`, `to save`) y acento en compuestos y siglas tecnológicas (`WEBsite`, `LAPtop`, `PASSword`, `WI-Fi`, `DOWNload`).
- **Listening objectives** *(fase audio)*: Comprender dos recomendaciones cortas de aplicaciones útiles identificando qué hacen, para quién sirven y qué ventaja principal tienen.
- **Reading objectives:** Leer una reseña breve de una aplicación o guía rápida de configuración (140–200 palabras) identificando funciones, requisitos y pasos.
- **Writing objectives:** Escribir una reseña breve (85–115 palabras) recomendando una herramienta digital o recurso de estudio, usando al menos 2 infinitivos de propósito y 2 cláusulas con `that/which/who`.
- **Spoken production objectives:** Explicar en 1 minuto qué 3 dispositivos o aplicaciones usa cada día y con qué finalidad.
- **Spoken interaction objectives:** Recomendar una aplicación a un compañero respondiendo preguntas sobre cómo funciona y por qué resulta práctica.
- **Assessment evidence:** Ejercicios de infinitivo de propósito (evitar *"for to study"* o *"for study"* en español→inglés) y `who/which/that`; lectura de ficha técnica/reseña; reseña guiada escrita.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U04` (presente simple/continuo), `A2-U07` (comparar productos).
  - *Prepares for:* `B1-U05` (cláusulas relativas ampliadas con `where/whose` y omisión), `B1-U08` (medios e información crítica), `B1-U09` (resolver problemas técnicos).
- **CEFR reference orientation (provisional):** *Describing Everyday Tools, Media Habits and Purpose* en A2.

---

### A2-U10 — Rules & Obligations / Normas y obligaciones

- **Unit ID:** `A2-U10` · **Level:** `A2`
- **Title:** Rules & Obligations (*Normas y obligaciones*)
- **Main theme:** Interpretar carteles, políticas y normas en lugares públicos, transporte o trabajo, diferenciando obligación, prohibición, ausencia de obligación y consejo.
- **Real-world communication context:** Leer las normas de un coworking, biblioteca, gimnasio, aeropuerto o reglamento básico de seguridad laboral y explicárselas a un visitante.
- **Prerequisite knowledge:** `A1-U08` (imperativos, `can`), `A2-U03` (`should`, introducción a `have to`).
- **Unit learning outcomes (observables):**
  1. El estudiante puede distinguir claramente entre prohibición (`mustn't` / `can't`) y falta de obligación (`don't have to` / `doesn't have to`), evitando el error clásico de confundirlos.
  2. El estudiante puede expresar obligaciones y normas externas o internas usando `have to` y `must`, y contrastarlas con consejos suaves (`should`).
  3. El estudiante puede interpretar avisos públicos, señales y reglamentos breves en inglés reformulándolos en oraciones completas.
  4. El estudiante puede explicar las reglas principales de su lugar de trabajo, edificio o actividad habitual.
- **Grammar content:** `GRM-A2-20` (`must / mustn't` vs `have to / don't have to` vs `should` contrast); consolidación de `GRM-A2-06` y `GRM-A2-07`.
- **Vocabulary categories:** `VOC-A2-10` — Normas y avisos (`rule, policy, sign, entrance, exit, emergency, fine, ID badge, helmet, seat belt`), verbos de permiso/prohibición (`allow, forbid/prohibit, require, wear, respect, follow`), seguridad y convivencia.
- **Useful expressions:** `You have to wear an ID badge inside the building.`, `You don't have to print your ticket — a digital copy is fine.`, `You mustn't block the emergency exit.`, `Passengers must fasten their seat belts.`, `You should arrive 15 minutes early.`
- **Collocations and lexical chunks:** `follow the rules`, `wear a seat belt`, `keep quiet`, `show your ID`, `no smoking / no parking`, `be allowed to` *(receptivo)*, `pay a fine`.
- **Communicative functions:** `FUN-A2-10` (Explicar normas, obligaciones, prohibiciones y exenciones).
- **Pronunciation focus:** `PRO-A2-10` — Letra `t` muda en `mustn't` (`/ˈmʌsnt/`), pronunciación `/ˈhæftə/` y `/ˈhæstə/`, y contraste de acento para claridad de significado (`You DON'T have to pay` vs `You MUSTN'T enter`).
- **Listening objectives** *(fase audio)*: Comprender una breve inducción de bienvenida a un espacio de trabajo o visita guiada clasificando qué es obligatorio, qué está prohibido y qué es opcional.
- **Reading objectives:** Interpretar 6 carteles reales simulados y un reglamento breve de huéspedes o coworking (150–210 palabras).
- **Writing objectives:** Redactar una guía corta de 6 normas claras para un nuevo miembro de su equipo, gimnasio o edificio (85–115 palabras) combinando obligación, prohibición, exención y consejo.
- **Spoken production objectives:** Explicar oralmente las reglas de un lugar o deporte conocido en 5–6 oraciones diferenciando lo obligatorio de lo opcional.
- **Spoken interaction objectives:** Responder preguntas de un recién llegado sobre horarios, vestimenta, acceso y normas de un lugar.
- **Assessment evidence:** Ejercicios clave de contraste `mustn't` vs `don't have to` y `have to` vs `should`; interpretación de avisos; redacción guiada de guía de normas.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U08` (`can`, imperativos), `A2-U03` (`should`, `have to` inicial).
  - *Prepares for:* `B1-U03` (obligaciones laborales en pasado `had to` y `need to`), `B1-U05` (expectativas sociales y modales ampliados).
- **CEFR reference orientation (provisional):** *Understanding Notices/Signs and Explaining Basic Rules and Obligations* en A2.

---

### A2-U11 — Stories & Events / Relatos y acontecimientos

- **Unit ID:** `A2-U11` · **Level:** `A2`
- **Title:** Stories & Events (*Relatos y acontecimientos*)
- **Main theme:** Narrar anécdotas, imprevistos, pequeños accidentes o celebraciones combinando acciones de fondo en progreso con hechos puntuales que las interrumpen.
- **Real-world communication context:** Contar una anécdota curiosa, explicar cómo ocurrió un retraso o un pequeño contratiempo en un viaje o celebración.
- **Prerequisite knowledge:** `A2-U01` (`was/were`, pasado simple), `A2-U04` (forma `-ing`), `A2-U06` (conectores de secuencia).
- **Unit learning outcomes (observables):**
  1. El estudiante puede describir acciones en progreso en un momento específico del pasado usando el pasado continuo (`was/were + verb-ing`).
  2. El estudiante puede combinar pasado continuo (escena de fondo) y pasado simple (acción principal o interrupción) con `when` y `while`.
  3. El estudiante puede organizar una anécdota breve de principio a fin usando conectores narrativos (`First, Suddenly, While, After that, Luckily, In the end`).
  4. El estudiante puede expresar reacciones y sentimientos básicos al narrar o escuchar una historia (`surprised, relieved, worried, embarrassed`).
- **Grammar content:** `GRM-A2-21` (Past continuous + Past simple vs. Past continuous with `when / while`); expansión de `GRM-A2-13` (narrative sequencing & linking words) y reciclaje `GRM-A2-01`, `GRM-A2-02`.
- **Vocabulary categories:** `VOC-A2-11` — Acontecimientos e imprevistos (`get lost, miss the bus, drop, break, power outage, traffic jam, celebration`), emociones/reacciones (`surprised, nervous, relieved, excited, frustrated, embarrassed` — *falso amigo clave*), conectores (`suddenly, luckily, unfortunately, in the end`).
- **Useful expressions:** `Guess what happened yesterday!`, `I was walking to the station when it started to pour.`, `While we were waiting, the train arrived on another platform.`, `Luckily, nobody was hurt.`, `In the end, everything worked out.`
- **Collocations and lexical chunks:** `in the middle of`, `all of a sudden`, `get stuck in traffic`, `lose your keys`, `run into someone`, `feel relieved`, `turn out well`.
- **Communicative functions:** `FUN-A2-11` (Narrar anécdotas con escena de fondo, secuencia y reacción).
- **Pronunciation focus:** `PRO-A2-11` — Pausas rítmicas y entonación de suspenso/continuación tras la cláusula inicial (`While I was WAIting [↗], SUDdenly the lights went OUT [↘]`) y formas débiles `was/were` + `-ing`.
- **Listening objectives** *(fase audio)*: Seguir dos anécdotas cotidianas breves ordenando los acontecimientos e identificando qué ocurría de fondo cuando sucedió el giro principal.
- **Reading objectives:** Leer una anécdota o relato breve (160–220 palabras) identificando ambientación, problema, reacción y desenlace.
- **Writing objectives:** Escribir una anécdota breve (90–120 palabras) sobre un imprevisto real o inventado usando al menos 2 contrastes de pasado continuo + pasado simple y 3 conectores narrativos.
- **Spoken production objectives:** Narrar oralmente una historia breve de 1 minuto siguiendo un esquema de 4 etapas (contexto → acción en curso → imprevisto → desenlace).
- **Spoken interaction objectives:** Contar una anécdota y responder reacciones y preguntas de aclaración del interlocutor (`What were you doing?`, `What happened next?`).
- **Assessment evidence:** Ejercicios de pasado continuo vs pasado simple (`when/while`), orden narrativo y vocabulario de reacciones; lectura de relato; anécdota escrita guiada.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U01` (pasado simple), `A2-U06` (secuencia), `A2-U02` (viajes).
  - *Prepares for:* `B1-U06` (narración extendida incorporando *Past Perfect*), `B1-U10` (relatar imprevistos de viaje).
- **CEFR reference orientation (provisional):** *Narrating a Simple Story or Sequence of Past Events* en A2.

---

### A2-U12 — Practical English / Inglés práctico cotidiano (Cierre A2)

- **Unit ID:** `A2-U12` · **Level:** `A2`
- **Title:** Practical English (*Inglés práctico cotidiano*)
- **Main theme:** Gestionar intercambios prácticos habituales en servicios, viajes, trabajo y trato social con mayor autonomía, cortesía y capacidad de aclaración.
- **Real-world communication context:** Resolver trámites diarios encadenados: llamar o escribir a soporte/recepción, cambiar una cita, pedir un favor cortés a un colega y aclarar un malentendido.
- **Prerequisite knowledge:** `A2-U01`–`A2-U11` (todo el repertorio A2).
- **Unit learning outcomes (observables):**
  1. El estudiante puede formular peticiones, ofrecimientos y permisos con mayor cortesía usando `Could you…?`, `Would you mind + -ing?` *(bloque)*, `Can I…?` y `Shall I / Would you like me to…?`.
  2. El estudiante puede aclarar malentendidos cotidianos, confirmar datos y pedir que reformulen algo en interacciones de servicio o trabajo.
  3. El estudiante puede integrar los tiempos y estructuras nucleares de A2 (pasado simple/continuo, presente perfecto básico, futuros, comparativos y modales) en tareas prácticas realistas.
  4. El estudiante puede comprender mensajes y textos cotidianos variados (correos, avisos, reseñas) y producir respuestas funcionales completas.
- **Grammar content:** `GRM-A2-22` (Polite requests, offers & functional repair structures) + consolidación transversal de `GRM-A2-01` a `GRM-A2-21`.
- **Vocabulary categories:** `VOC-A2-12` — Lenguaje de atención al cliente y servicios (`receipt, refund, exchange, confirmation number, delivery, customer service`), fórmulas de cortesía y reparación A2, revisión transversal A2.
- **Useful expressions:** `Could you help me with this, please?`, `Would you mind checking my booking?`, `I'm afraid there's a small problem with…`, `Just to confirm, do you mean…?`, `Sorry, I didn't catch that.`, `I really appreciate your help.`
- **Collocations and lexical chunks:** `make a complaint` *(cortés)*, `ask for a refund/exchange`, `change a reservation`, `confirm the details`, `get back to someone`, `take care of it`.
- **Communicative functions:** `FUN-A2-12` (Gestionar peticiones corteses de servicio y reparar malentendidos cotidianos).
- **Pronunciation focus:** `PRO-A2-12` — Amplitud entonativa para sonar cortés (evitar tono plano o brusco en `Could you…?` / `Excuse me`) y repaso de inteligibilidad A2 (`-ed`, formas débiles, enlaces).
- **Listening objectives** *(fase audio)*: Comprender 3 intercambios prácticos (cambio de reserva, consulta en tienda, reprogramación laboral) identificando el problema y la solución acordada.
- **Reading objectives:** Leer un conjunto integrado de correo de servicio + política breve de cambios (160–220 palabras) verificando opciones y plazos.
- **Writing objectives:** Redactar un correo práctico claro (90–120 palabras) reportando un pequeño problema con un pedido o reserva y solicitando una solución cortésmente.
- **Spoken production objectives:** Resumir oralmente una situación práctica reciente (problema + qué hizo + resultado) en 1 minuto.
- **Spoken interaction objectives:** Resolver dos escenarios de servicio guiados usando peticiones corteses y al menos una frase de confirmación/aclaración.
- **Assessment evidence:**
  - Evaluación de unidad A2-U12 (80 % hipótesis) con tareas integradas.
  - Prepara y da acceso a la **Evaluación integradora de Nivel A2** (muestreo acumulativo `A2-U01..U12`; umbral provisional 70 %).
- **Connections with previous and future units:**
  - *Recycles from:* Todo el nivel A2 (`A2-U01`–`A2-U11`).
  - *Prepares for:* Transición sólida hacia `B1-U01` (discurso conectado y contraste fino pasado/presente perfecto).
- **CEFR reference orientation (provisional):** *Overall A2 Routine Transactions, Service Exchanges and Clarification* en A2.

---

## 6. Especificación Detallada de Unidades — Nivel B1 (Intermedio)

---

### B1-U01 — Life Experiences / Experiencias de vida `[PILOTO]`

- **Unit ID:** `B1-U01` · **Level:** `B1`
- **Title:** Life Experiences (*Experiencias de vida*)
- **Main theme:** Hablar de hitos personales, cambios de etapa, logros y experiencias conectando situaciones que comenzaron en el pasado y continúan en el presente con episodios concretos ya concluidos.
- **Real-world communication context:** Entrevista personal o profesional, presentación biográfica detallada o conversación profunda con un conocido internacional sobre trayectoria vital y aprendizajes.
- **Prerequisite knowledge:** Nivel `A2` completo, especialmente `A2-U01` (pasado simple) y `A2-U08` (presente perfecto introductorio).
- **Unit learning outcomes (observables):**
  1. El estudiante puede elegir con precisión entre presente perfecto (tiempo no terminado o relevancia presente) y pasado simple (tiempo concluido y específico) dentro de un relato conectado.
  2. El estudiante puede expresar duración desde un punto de inicio o por un periodo hasta hoy usando `for`, `since` y `How long have you…?` (evitando traducir literalmente *"I live here since 2020"*).
  3. El estudiante puede distinguir el uso y significado de `been to` (fue y volvió / experiencia) frente a `gone to` (está allí todavía o en camino).
  4. El estudiante puede redactar y exponer una biografía personal conectada explicando hitos, aprendizajes y cómo una experiencia pasada influye en su presente.
- **Grammar content:** `GRM-B1-01` (Present perfect vs. Past simple — finished vs. unfinished time & narrative shift), `GRM-B1-02` (Present perfect with `for / since` + `How long…?` & `been to` vs `gone to`).
- **Vocabulary categories:** `VOC-B1-01` — Hitos vitales y logros (`milestone, turning point, graduate, move abroad, switch careers, overcome a challenge, gain experience, set up a business`), expresiones de tiempo acabado vs inacabado (`so far, over the last few years, up to now, back in 2019, ever since`).
- **Useful expressions:** `How long have you lived in Madrid?`, `I've worked in design for six years / since 2020.`, `That experience really changed my perspective.`, `I've been to Colombia twice, and I loved it.`, `She isn't here right now — she's gone to a conference.`
- **Collocations and lexical chunks:** `reach a milestone`, `take a big risk`, `learn a valuable lesson`, `move to another city`, `so far this year`, `for the past five years`, `ever since then`.
- **Communicative functions:** `FUN-B1-01` (Conectar hitos pasados con el presente y expresar duración acumulada).
- **Pronunciation focus:** `PRO-B1-01` — Forma débil de `for` (`/fər/`) y contracción natural de `have/has` en `I've lived here for…` frente a la claridad temporal del pasado simple (`I MOVED here in…`).
- **Listening objectives** *(fase audio)*: Comprender una entrevista biográfica de 2 minutos identificando hitos fechados, duración de etapas vigentes y reflexiones del hablante.
- **Reading objectives:** Leer un perfil biográfico o entrevista escrita de varios párrafos (220–300 palabras) distinguiendo hechos pasados cerrados de estados actuales continuados e infiriendo la actitud del protagonista.
- **Writing objectives:** Redactar un relato personal estructurado en 2–3 párrafos (120–160 palabras) sobre un hito importante (cambio de ciudad, estudios, proyecto), combinando presente perfecto (`for/since`, logros) con pasado simple (detalles del evento).
- **Spoken production objectives** *(autoguiada)*: Exponer durante 90 segundos un logro o cambio importante en su vida explicando cuándo comenzó, qué ocurrió y qué ha aprendido desde entonces.
- **Spoken interaction objectives:** Mantener una entrevista guiada de trayectoria personal alternando preguntas `How long…? / Have you ever…?` con preguntas de profundización en pasado simple.
- **Assessment evidence:** Ejercicios de contraste presente perfecto vs pasado simple en discurso continuo, `for` vs `since`, `been` vs `gone`; lectura biográfica con inferencia básica; redacción estructurada con rúbrica de autoevaluación.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U01` (pasado simple), `A2-U08` (presente perfecto inicial).
  - *Prepares for:* `B1-U03` (experiencia laboral en entrevistas), `B1-U06` (tiempos narrativos con *past perfect*).
- **CEFR reference orientation (provisional):** *Describing Personal Experiences and Milestones with Connected Time Reference* en B1.

---

### B1-U02 — Future Perspectives / Perspectivas futuras

- **Unit ID:** `B1-U02` · **Level:** `B1`
- **Title:** Future Perspectives (*Perspectivas futuras*)
- **Main theme:** Analizar metas personales y profesionales, planes estructurados, predicciones fundamentadas y tendencias sociales o tecnológicas futuras.
- **Real-world communication context:** Planificar metas a mediano plazo, redactar una propuesta breve de proyecto o conversar sobre cómo cambiarán el trabajo, el estudio o las ciudades en los próximos años.
- **Prerequisite knowledge:** `A2-U05` (`going to`, presente continuo futuro, `will`), `A2-U07` (comparaciones).
- **Unit learning outcomes (observables):**
  1. El estudiante puede contrastar las cuatro formas futuras clave según intención y contexto (`will`, `be going to`, presente continuo para citas y presente simple para horarios fijos de transporte/programas).
  2. El estudiante puede construir oraciones complejas sobre el futuro con cláusulas temporales (`when, as soon as, before, after, until`) usando correctamente presente simple tras el conector (evitando *"when I will finish"*).
  3. El estudiante puede expresar distintos grados de certeza en predicciones (`will definitely / probably`, `might / may`, `unlikely to`).
  4. El estudiante puede presentar un plan de acción con pasos condicionados en el tiempo y responder a preguntas sobre su viabilidad.
- **Grammar content:** `GRM-B1-03` (Future forms full contrast: `will`, `going to`, present continuous, present simple for schedules), `GRM-B1-04` (Future time clauses with `when, as soon as, before, after, until` + present simple).
- **Vocabulary categories:** `VOC-B1-02` — Metas y planificación (`long-term goal, priority, deadline, budget, strategy, step by step, realistic, achievable`), tendencias y cambio (`remote work, automation, sustainability, trend, forecast, demand, shift`).
- **Useful expressions:** `As soon as I finish this course, I'm going to apply for a new role.`, `I'll let you know before I make a final decision.`, `The flight leaves at 7:15, and I'm meeting the team at 10:00.`, `Remote work will probably continue to grow.`, `I'm not sure yet — it might take longer than expected.`
- **Collocations and lexical chunks:** `set a goal`, `achieve a target`, `in the near future`, `in the long run`, `make progress`, `stick to a plan`, `as soon as possible`.
- **Communicative functions:** `FUN-B1-02` (Exponer metas, contrastar tipos de planes, predecir con matices y encadenar secuencias futuras).
- **Pronunciation focus:** `PRO-B1-02` — Patrón entonativo en oraciones futuras de dos cláusulas (tono ascendente/continuativo al cerrar la cláusula temporal `As soon as I get HOME [↗],` y descendente en la principal `I'll send you the LINK [↘]`).
- **Listening objectives** *(fase audio)*: Identificar planes concretos, predicciones inciertas y condiciones temporales en dos entrevistas sobre metas profesionales y tendencias urbanas.
- **Reading objectives:** Leer un artículo informativo corto sobre tendencias del trabajo o educación (240–320 palabras), distinguiendo hechos actuales, predicciones probables y planes confirmados.
- **Writing objectives:** Redactar una propuesta breve o plan personal a 12 meses (130–170 palabras) integrando al menos 3 formas futuras distintas y 3 cláusulas temporales (`when/as soon as/until`).
- **Spoken production objectives:** Exponer un plan de acción de 90 segundos explicando una meta personal y los pasos ordenados para lograrla.
- **Spoken interaction objectives:** Conversar sobre dos escenarios futuros (ej. estudio o cambio de carrera), evaluando planes y reaccionando con grados de certeza.
- **Assessment evidence:** Ejercicios de selección de forma futura en contexto y cláusulas temporales sin `will`; lectura de artículo de tendencias; plan escrito guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U05` (futuros básicos), `A1-U05` (horarios).
  - *Prepares for:* `B1-U03` (metas de carrera), `B1-U07` (primer y segundo condicional).
- **CEFR reference orientation (provisional):** *Explaining Future Plans, Goals and Predictions* en B1.

---

### B1-U03 — Work & Career / Trabajo y trayectoria profesional

- **Unit ID:** `B1-U03` · **Level:** `B1`
- **Title:** Work & Career (*Trabajo y trayectoria profesional*)
- **Main theme:** Comunicar experiencia laboral, responsabilidades, fortalezas, formación y aspiraciones profesionales en entrevistas y documentos de trabajo.
- **Real-world communication context:** Preparar una entrevista de empleo en inglés, redactar un resumen profesional (`resume` US / `CV` UK) o describir procesos y responsabilidades de un equipo.
- **Prerequisite knowledge:** `A2-U04` (trabajo), `A2-U10` (obligaciones), `B1-U01` (presente perfecto vs pasado simple), `B1-U02` (metas futuras).
- **Unit learning outcomes (observables):**
  1. El estudiante puede presentar su trayectoria y logros laborales combinando presente perfecto (experiencia acumulada) y pasado simple (proyectos o puestos anteriores específicos).
  2. El estudiante puede expresar capacidades, requisitos y obligaciones laborales en presente y pasado usando `be able to`, `need to / don't need to`, `ought to` y las formas pasadas `had to / could`.
  3. El estudiante puede formular preguntas formales apropiadas para una entrevista laboral y responder preguntas frecuentes sobre fortalezas, retos y motivación.
  4. El estudiante puede leer descripciones de puestos y perfiles profesionales distinguiendo requisitos obligatorios de competencias deseables.
- **Grammar content:** `GRM-B1-05` (Modals of ability, obligation & advice in workplace/formal contexts: `be able to`, `need to`, `ought to`, past `had to / couldn't`); reciclaje dirigido de `GRM-B1-01`, `GRM-B1-02`, `GRM-B1-03`.
- **Vocabulary categories:** `VOC-B1-03` — Búsqueda de empleo y carrera (`resume` US / `CV` UK, `cover letter, candidate, interview, promotion, salary, benefits, intern, freelance`), competencias (`problem-solving, teamwork, leadership, time management, adaptable, detail-oriented`), verbos de acción laboral (`coordinate, develop, implement, lead, train, resolve`).
- **Useful expressions:** `I've been working in logistics for four years.`, `In my previous role, I had to coordinate three regional teams.`, `One of my main strengths is…`, `I'm looking for a role where I can grow.`, `Could you tell me more about the team structure?`
- **Collocations and lexical chunks:** `apply for a job`, `gain hands-on experience`, `meet tight deadlines`, `take responsibility for`, `career path`, `work-life balance`, `a steep learning curve`.
- **Communicative functions:** `FUN-B1-03` (Presentar experiencia, competencias, obligaciones laborales y metas en registro profesional).
- **Pronunciation focus:** `PRO-B1-03` — Desplazamiento de acento en familias léxicas profesionales (`REsponsible / responsiBIlity`, `eCOnomy / ecoNOmic`, `MANage / MANagement`, `COMmunicate / communiCAtion`).
- **Listening objectives** *(fase audio)*: Comprender fragmentos de una entrevista laboral identificando fortalezas del candidato, un reto que resolvió y las preguntas que formula al entrevistador.
- **Reading objectives:** Leer una oferta laboral real simulada y una carta de presentación modelo (250–340 palabras), verificando qué requisitos cumple el candidato y cuáles no.
- **Writing objectives:** Redactar un perfil profesional o borrador de carta de presentación/correo de postulación (140–180 palabras) en registro semiforma/formal.
- **Spoken production objectives:** Responder oralmente a 3 preguntas clásicas de entrevista (*Tell me about yourself / Describe a challenge you solved / Where do you see yourself in two years?*) usando una rúbrica de autoevaluación.
- **Spoken interaction objectives:** Simular una mini-entrevista guiada respondiendo sobre responsabilidades pasadas y formulando 2 preguntas pertinentes al reclutador.
- **Assessment evidence:** Ejercicios de `had to / be able to / need to`, presente perfecto vs pasado simple en contexto laboral y léxico profesional (incluyendo falso amigo `career ≠ carrera universitaria`); lectura de oferta; correo/perfil profesional guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U04` (trabajo), `A2-U10` (normas), `B1-U01` (experiencia/duración), `B1-U02` (metas).
  - *Prepares for:* `B1-U04` (argumentar posturas laborales), `B1-U09` (resolver problemas en el trabajo), `B1-U12` (control de registro formal).
- **CEFR reference orientation (provisional):** *Work Interviews, Professional Profiles and Formal Information Exchange* en B1.

---

### B1-U04 — Opinions & Arguments / Opiniones y argumentos

- **Unit ID:** `B1-U04` · **Level:** `B1`
- **Title:** Opinions & Arguments (*Opiniones y argumentos*)
- **Main theme:** Expresar opiniones personales sobre temas cotidianos y sociales accesibles, respaldarlas con razones y ejemplos, y responder cortésmente a puntos de vista opuestos.
- **Real-world communication context:** Debatir en un grupo de estudio, foro o reunión laboral sobre trabajo remoto vs presencial, transporte público, hábitos de consumo o aprendizaje en línea.
- **Prerequisite knowledge:** `A1-U10` (`like + -ing`), `A2-U07` (comparaciones), `A2-U09` (infinitivo de propósito).
- **Unit learning outcomes (observables):**
  1. El estudiante puede enunciar opiniones con claridad y matiz (`In my view…`, `From my perspective…`, `I tend to think that…`) evitando errores literales del español (*"I am agree"* → `I agree`).
  2. El estudiante puede enlazar argumentos, causas, consecuencias y concesiones usando conectores de discurso (`although, even though, however, despite, therefore, so that, on the other hand`).
  3. El estudiante puede emplear con precisión los patrones verbales frecuentes de gerundio frente a infinitivo con `to` (`suggest doing, avoid making, consider moving` vs `decide to, manage to, afford to, expect to`).
  4. El estudiante puede manifestar acuerdo parcial o desacuerdo cortés reconociendo el argumento del interlocutor antes de presentar el propio.
- **Grammar content:** `GRM-B1-06` (Opinion, reason, result & contrast linkers: `although, even though, however, despite, therefore, so that`), `GRM-B1-07` (Verb patterns I: Gerund vs. `to`-infinitive).
- **Vocabulary categories:** `VOC-B1-04` — Argumentación y evidencia (`advantage, drawback, benefit, issue, evidence, factor, impact, point of view, perspective`), acuerdo/desacuerdo cortés (`partially agree, valid point, disagree, convince, support, oppose`), temas cotidianos abstractos (`productivity, privacy, quality of life, affordability`).
- **Useful expressions:** `In my opinion, the main advantage is…`, `I see your point, but…`, `That's a fair argument; however, we should also consider…`, `Although remote work saves time, it can feel isolating.`, `Despite the higher cost, it's worth it in the long run.`
- **Collocations and lexical chunks:** `make a strong point`, `pros and cons`, `on the one hand … on the other hand`, `take something into account`, `reach a compromise`, `strongly agree / completely disagree`.
- **Communicative functions:** `FUN-B1-04` (Expresar opiniones, justificar con razones/contraste y discrepar cortésmente).
- **Pronunciation focus:** `PRO-B1-04` — Acento contrastivo y enfático (`I DO understand your point, HOWever…`) y entonación descendente-ascendente (fall-rise) para expresar acuerdo parcial o matiz cortés (`That's TRUE [↘↗], but…`).
- **Listening objectives** *(fase audio)*: Identificar la postura principal, dos argumentos a favor/en contra y los puntos de acuerdo en un diálogo de opinión entre dos hablantes.
- **Reading objectives:** Leer un texto corto de opinión o dos comentarios enfrentados (250–350 palabras), diferenciando tesis, argumentos de apoyo, contraargumentos y conclusión.
- **Writing objectives:** Redactar un texto breve de opinión bien estructurado (140–190 palabras: postura + 2 razones/ejemplos + concesión con `although/however` + conclusión).
- **Spoken production objectives:** Exponer durante 90 segundos su postura sobre un tema cotidiano (ej. estudiar en línea vs presencial) presentando una ventaja, una desventaja y su conclusión.
- **Spoken interaction objectives:** Responder a dos afirmaciones controvertidas cotidianas usando fórmulas de acuerdo parcial y contraargumento cortés.
- **Assessment evidence:** Ejercicios de conectores de contraste (`although + cláusula` vs `despite + sustantivo/-ing`), patrones gerundio/infinitivo y precisión léxica (`agree` verbo, no adjetivo); lectura argumentativa; texto de opinión con rúbrica.
- **Connections with previous and future units:**
  - *Recycles from:* `A1-U10` (`like + -ing`), `A2-U07` (comparar), `A2-U09` (infinitivo).
  - *Prepares for:* `B1-U05` (debatir normas sociales), `B1-U08` (evaluar información mediática), `B1-U09` (patrones verbales con cambio de significado), `B1-U11` (marcadores de conversación).
- **CEFR reference orientation (provisional):** *Giving Reasons and Explanations for Opinions and Plans* y *Informal Discussion* en B1.

---

### B1-U05 — Relationships & Society / Relaciones y sociedad

- **Unit ID:** `B1-U05` · **Level:** `B1`
- **Title:** Relationships & Society (*Relaciones y sociedad*)
- **Main theme:** Hablar sobre relaciones personales y comunitarias, expectativas sociales, convivencia y cómo han cambiado los hábitos sociales con el tiempo.
- **Real-world communication context:** Conversar con amigos o colegas internacionales sobre convivencia vecinal, amistad en la edad adulta, expectativas familiares o cambios en la vida en comunidad.
- **Prerequisite knowledge:** `A2-U09` (relativas básicas `who/which/that`), `A2-U10` (obligaciones), `B1-U03` (modales ampliados), `B1-U04` (expresar opiniones).
- **Unit learning outcomes (observables):**
  1. El estudiante puede definir con precisión personas, lugares, posesiones y conceptos sociales usando cláusulas relativas especificativas ampliadas (`who, which, that, where, whose`) y reconociendo cuándo puede omitirse el pronombre objeto.
  2. El estudiante puede contrastar hábitos y estados sociales del pasado con la actualidad usando `used to / didn't use to / Did … use to?` (evitando confundirlo con el presente *usually*).
  3. El estudiante puede discutir expectativas sociales, dilemas de convivencia y dar consejos equilibrados reciclando modales de consejo, obligación y posibilidad.
  4. El estudiante puede analizar escenarios breves de convivencia o relaciones y ofrecer recomendaciones razonadas.
- **Grammar content:** `GRM-B1-08` (Defining relative clauses expanded: `who, which, that, where, whose` + object pronoun omission), `GRM-B1-09` (`used to + infinitive` for past habits/states vs present habits); reciclaje `GRM-B1-05` (modals of advice/obligation/possibility). *(Ajuste documentado en §1.2: `used to` en B1-U05; estilo indirecto concentrado en B1-U08.)*
- **Vocabulary categories:** `VOC-B1-05` — Relaciones y comunidad (`acquaintance, colleague, neighbor, close friend, generation, community, trust, respect, expectation, boundary, volunteer`), verbos frasales frecuentes de relación (`get along with, keep in touch with, grow apart, catch up with, rely on, look after`).
- **Useful expressions:** `She's the kind of person you can always rely on.`, `That's the neighborhood where I grew up.`, `People used to visit neighbors without calling first.`, `I didn't use to enjoy networking, but now I find it useful.`, `In a situation like that, you might want to talk openly.`
- **Collocations and lexical chunks:** `get along well with`, `build trust`, `set healthy boundaries`, `stay connected`, `mutual respect`, `sense of community`, `used to be`.
- **Communicative functions:** `FUN-B1-05` (Definir conceptos/personas con precisión, comparar hábitos pasados y presentes, y aconsejar en dilemas sociales).
- **Pronunciation focus:** `PRO-B1-05` — Pronunciación de `used to` (`/ˈjuːstə/` con `/s/` sorda) frente al verbo `use` (`/juːz/` con `/z/` sonora), y fraseo continuo sin pausa artificial en cláusulas relativas especificativas.
- **Listening objectives** *(fase audio)*: Comprender una charla entre dos generaciones o amigos sobre cómo han cambiado las amistades y la vida de barrio, identificando contrastes pasado/presente y posturas.
- **Reading objectives:** Leer un artículo sobre relaciones sociales o una columna de consejos de convivencia (250–350 palabras) respondiendo preguntas de idea principal, detalle y referencia pronominal.
- **Writing objectives:** Redactar una respuesta razonada a un dilema de convivencia o un texto comparando cómo era la vida social hace 20 años frente a hoy (140–180 palabras).
- **Spoken production objectives:** Describir en 90 segundos cómo ha cambiado un hábito social o personal suyo usando `used to / didn't use to` y al menos 2 cláusulas relativas.
- **Spoken interaction objectives:** Analizar un dilema de convivencia o amistad en un intercambio guiado, sopesando expectativas y proponiendo una salida respetuosa.
- **Assessment evidence:** Ejercicios de `who/which/where/whose` (evitando pronombre redundante *"the friend who I called him"*), `used to` (afirmativo/negativo `didn't use to` sin `-d`) vs `usually`; lectura social; respuesta guiada a dilema.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U09` (relativas básicas), `B1-U03` (modales), `B1-U04` (opiniones).
  - *Prepares for:* `B1-U06` (narración del pasado), `B1-U10` (normas culturales y costumbres).
- **CEFR reference orientation (provisional):** *Discussing Social Issues, Defining Concepts and Comparing Past vs. Present Habits* en B1.

---

### B1-U06 — Storytelling / Narración estructurada

- **Unit ID:** `B1-U06` · **Level:** `B1`
- **Title:** Storytelling (*Narración estructurada*)
- **Main theme:** Contar historias personales, anécdotas memorables o hechos reales con estructura clara (ambientación, antecedente previo, desarrollo, clímax y reflexión final).
- **Real-world communication context:** Relatar una experiencia inolvidable de viaje, trabajo o vida cotidiana manteniendo el interés del oyente o lector con claridad cronológica.
- **Prerequisite knowledge:** `A2-U01` (pasado simple), `A2-U11` (pasado continuo y conectores narrativos), `B1-U01` (participios pasados).
- **Unit learning outcomes (observables):**
  1. El estudiante puede usar el *Past Perfect* (`had + past participle`) para indicar claramente qué ocurrió antes de otro acontecimiento pasado (`When I arrived at the station, the train had already left`).
  2. El estudiante puede integrar los tres tiempos narrativos (pasado simple, pasado continuo y *past perfect*) de forma coherente dentro de un mismo relato.
  3. El estudiante puede enriquecer una narración con conectores de tiempo/giro (`by the time, meanwhile, at first, eventually, as soon as, suddenly`) y adjetivos precisos de emoción y reacción (`exhausted, thrilled, stunned, relieved`).
  4. El estudiante puede redactar y narrar una historia conectada de varios párrafos con principio, nudo y desenlace claro.
- **Grammar content:** `GRM-B1-10` (Narrative tenses integration: Past simple, Past continuous & Past perfect), `GRM-B1-11` (Narrative linkers & adverbials).
- **Vocabulary categories:** `VOC-B1-06` — Narración y giros (`background, coincidence, turning point, misunderstanding, delay, rescue, realization`), emociones graduables vs extremas (`tired/exhausted, surprised/amazed, scared/terrified, happy/thrilled, angry/furious`), adverbios de modo/actitud (`fortunately, unexpectedly, calmly, immediately`).
- **Useful expressions:** `At first, everything seemed completely normal.`, `By the time we realized our mistake, the office had closed.`, `Meanwhile, the weather was getting worse.`, `To my surprise, a stranger offered to help.`, `Looking back, it was one of the funniest days of my life.`
- **Collocations and lexical chunks:** `by the time`, `at first … but eventually`, `out of nowhere`, `to my relief / to my surprise`, `realize too late`, `turn into a disaster`, `learn the hard way`.
- **Communicative functions:** `FUN-B1-06` (Estructurar narraciones complejas con antecedentes previos, ambiente, giro y cierre).
- **Pronunciation focus:** `PRO-B1-06` — Contracción `'d` de `had` (`I'd forgotten`, `she'd already left`) diferenciada por contexto de `would`, más ritmo narrativo (pausas intencionales y énfasis en adverbios de giro como `SUDdenly` y `eVENtually`).
- **Listening objectives** *(fase audio)*: Seguir un relato oral de 2–3 minutos reconstruyendo el orden cronológico real de los hechos (incluyendo antecedentes en *past perfect*) y la emoción del narrador.
- **Reading objectives:** Leer una narración realista de 3–4 párrafos (280–380 palabras) identificando el evento cronológicamente anterior, relaciones causa-efecto e inferencias sobre los personajes.
- **Writing objectives:** Redactar un relato estructurado de 3 párrafos (150–200 palabras: contexto → antecedente/problema → resolución y aprendizaje) integrando los tres tiempos narrativos y al menos 4 conectores.
- **Spoken production objectives:** Contar oralmente durante 2 minutos una historia personal memorable marcando claramente el contexto, el problema previo y el desenlace.
- **Spoken interaction objectives:** Mantener una conversación de anécdotas reaccionando con empatía/sorpresa (`No way!`, `What a relief!`, `Had you ever seen anything like that?`) y pidiendo detalles.
- **Assessment evidence:** Ejercicios de línea temporal con *Past Perfect* vs *Past Simple* vs *Past Continuous*, falso amigo `eventually ≠ eventualmente` ("finalmente"), conectores narrativos; lectura de relato; historia escrita de 3 párrafos con rúbrica.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U01`, `A2-U11` (pasado simple/continuo), `B1-U01` (participios).
  - *Prepares for:* `B1-U08` (reportar sucesos y noticias), `B1-U10` (narrar imprevistos de viaje).
- **CEFR reference orientation (provisional):** *Narrating Detailed Events and Coherent Stories* en B1.

---

### B1-U07 — Decisions & Possibilities / Decisiones y posibilidades

- **Unit ID:** `B1-U07` · **Level:** `B1`
- **Title:** Decisions & Possibilities (*Decisiones y posibilidades*)
- **Main theme:** Analizar decisiones personales o profesionales, evaluar riesgos y consecuencias reales frente a escenarios hipotéticos o imaginarios.
- **Real-world communication context:** Decidir si aceptar una oferta laboral en otra ciudad, cambiar de carrera, invertir en un curso o resolver un dilema cotidiano sopesando opciones.
- **Prerequisite knowledge:** `B1-U02` (futuros y cláusulas temporales), `B1-U04` (argumentación), `A2-U01` (pasado simple para formar el 2.º condicional).
- **Unit learning outcomes (observables):**
  1. El estudiante puede distinguir entre hechos generales (condicional cero), consecuencias reales y probables (primer condicional) y situaciones hipotéticas o improbables (segundo condicional).
  2. El estudiante puede matizar condiciones reales usando `unless`, `as long as` e `in case` con la estructura verbal adecuada.
  3. El estudiante puede expresar posibilidad e incertidumbre en escenarios futuros o hipotéticos usando `might, may, could` y `be likely/unlikely to`.
  4. El estudiante puede deliberar sobre una decisión importante explicando riesgos, oportunidades y qué haría en el lugar de otra persona (`If I were you, I'd…`).
- **Grammar content:** `GRM-B1-12` (Zero & First conditionals + `unless, as long as, in case`), `GRM-B1-13` (Second conditional `If + past simple, would/could/might + base verb`), `GRM-B1-14` (Modals of possibility & probability).
- **Vocabulary categories:** `VOC-B1-07` — Toma de decisiones (`choice, option, priority, risk, consequence, opportunity, compromise, trade-off, backup plan, regret`), verbos de evaluación (`weigh, consider, hesitate, afford, risk, guarantee, turn down, accept`).
- **Useful expressions:** `If we leave now, we'll make the 6:00 train.`, `I won't sign the contract unless the terms are clear.`, `Take a jacket in case it gets cold.`, `If I had more free time, I'd learn another language.`, `If I were you, I'd ask for a couple of days to think.`, `It might be risky, but it could open new doors.`
- **Collocations and lexical chunks:** `make a tough decision`, `weigh the pros and cons`, `take a calculated risk`, `have a backup plan`, `as long as`, `in the worst-case scenario`, `change your mind`.
- **Communicative functions:** `FUN-B1-07` (Evaluar opciones, expresar condiciones reales e hipotéticas y aconsejar ante dilemas).
- **Pronunciation focus:** `PRO-B1-07` — Contracciones naturales en condicionales (`I'd`, `you'd`, `we'd`, `wouldn't`) y entonación de dos partes diferenciando cláusula condicional (`If I HAD the chance [↗],`) y resultado (`I'd MOVE tomorrow [↘]`).
- **Listening objectives** *(fase audio)*: Comprender una conversación donde una persona sopesa una decisión importante (cambio de empleo o mudanza), identificando las condiciones reales, los riesgos hipotéticos y el consejo recibido.
- **Reading objectives:** Leer un estudio de caso breve o dos escenarios de decisión (260–350 palabras) evaluando consecuencias condicionales e identificando requisitos con `unless / as long as`.
- **Writing objectives:** Redactar un correo de consejo o reflexión sobre una decisión (140–185 palabras) combinando al menos 2 oraciones de primer condicional, 2 de segundo condicional y 1 conector condicional (`unless/as long as/in case`).
- **Spoken production objectives:** Responder durante 90 segundos a un escenario de decisión explicando qué haría, qué riesgos prevé y bajo qué condiciones aceptaría.
- **Spoken interaction objectives:** Deliberar en un diálogo guiado de toma de decisiones proponiendo condiciones (`We can do it as long as…`) y consejos con `If I were you…`.
- **Assessment evidence:** Ejercicios de contraste 1.º vs 2.º condicional (evitar `would` dentro de la cláusula `if`), transformación con `unless` y `in case`; lectura de caso; texto de consejo/decisión guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `B1-U02` (futuros y cláusulas temporales sin `will`), `B1-U04` (argumentación).
  - *Prepares for:* `B1-U09` (evaluar soluciones y deducciones ante problemas).
- **CEFR reference orientation (provisional):** *Discussing Possibilities, Hypothetical Situations and Consequences* en B1.

---

### B1-U08 — Media & Information / Medios e información

- **Unit ID:** `B1-U08` · **Level:** `B1`
- **Title:** Media & Information (*Medios e información*)
- **Main theme:** Comprender y resumir noticias, artículos informativos y reportes, distinguir hechos verificables de afirmaciones de terceros y atribuir información a su fuente.
- **Real-world communication context:** Leer titulares y notas breves de prensa internacional, compartir un resumen de una noticia con un colega o verificar si una afirmación en redes proviene de una fuente confiable.
- **Prerequisite knowledge:** `A2-U09` (medios y tecnología), `B1-U01` y `B1-U06` (tiempos verbales y participios pasados).
- **Unit learning outcomes (observables):**
  1. El estudiante puede comprender y formar la voz pasiva en presente simple, pasado simple y presente perfecto (`The report was published yesterday`, `Millions of articles are shared daily`) cuando importa la acción o el objeto más que el agente.
  2. El estudiante puede reportar declaraciones y preguntas sencillas de otras personas usando estilo indirecto básico (`say, tell, ask`) con ajustes coherentes de pronombres, tiempos y referencias temporales.
  3. El estudiante puede utilizar lenguaje de atribución y cautela (*hedging*) para diferenciar hechos confirmados de reportes no verificados (`According to…`, `It seems that…`, `The study suggests…`).
  4. El estudiante puede comparar dos versiones breves de una misma noticia y resumir los puntos clave de forma objetiva.
- **Grammar content:** `GRM-B1-15` (Passive voice: Present simple, Past simple & Present perfect passive + `by` agent), `GRM-B1-16` (Reported speech basics: statements & questions with `say / tell / ask`, backshift & pronoun/time shifts).
- **Vocabulary categories:** `VOC-B1-08` — Medios y periodismo (`headline, article, broadcast, journalist, source, survey, report, update, press release`), verificación y postura (`claim, fact, rumor, bias, reliable, misleading, verify, confirm, deny`), verbos de reporte (`state, explain, announce, mention, warn, suggest`).
- **Useful expressions:** `According to the latest report, energy costs have dropped.`, `The new station was opened last month.`, `She told me (that) the meeting had been moved.`, `He asked if the data had been verified.`, `It appears to be a reliable source, though we should double-check.`
- **Collocations and lexical chunks:** `according to`, `breaking news`, `a reliable source`, `check the facts`, `spread misinformation`, `conduct a survey`, `be based on`.
- **Communicative functions:** `FUN-B1-08` (Resumir informes/noticias, reportar lo dicho por terceros y atribuir fuentes con cautela).
- **Pronunciation focus:** `PRO-B1-08` — Formas débiles de auxiliares en pasiva (`was built` `/wəz ˈbɪlt/`, `are made` `/ər ˈmeɪd/`, `has been reported` `/həzbɪn rɪˈpɔːrtɪd/`) y entonación neutra e informativa al leer o resumir noticias.
- **Listening objectives** *(fase audio)*: Comprender un boletín breve de 2 noticias identificando qué ocurrió, quién lo reportó y qué datos siguen sin confirmarse.
- **Reading objectives:** Comparar dos notas informativas cortas sobre un mismo acontecimiento (280–380 palabras total), identificando uso de pasiva, fuentes citadas y diferencias de enfoque.
- **Writing objectives:** Redactar un resumen objetivo de una noticia o informe breve (140–185 palabras) utilizando voz pasiva, al menos 2 oraciones en estilo indirecto y lenguaje de atribución (`According to…`).
- **Spoken production objectives:** Resumir oralmente en 90 segundos una noticia reciente o artículo informativo indicando fuente, hecho principal e impacto.
- **Spoken interaction objectives:** Conversar sobre una noticia o publicación viral, reportando qué dice la fuente y cuestionando cortésmente su fiabilidad.
- **Assessment evidence:** Ejercicios de activa→pasiva (manteniendo coherencia temporal), `say` vs `tell` (evitar *"He said me"*), estilo indirecto en enunciados y preguntas; comparación lectora de fuentes; resumen escrito guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U09` (medios digitales), `B1-U01` / `B1-U06` (participios y pasado).
  - *Prepares for:* `B1-U09` (evaluar datos de un problema), `B1-U11` (referencia y claridad discursiva).
- **CEFR reference orientation (provisional):** *Understanding Straightforward News Reports, Summarizing Information and Reporting Speech* en B1.

---

### B1-U09 — Problems & Solutions / Problemas y soluciones

- **Unit ID:** `B1-U09` · **Level:** `B1`
- **Title:** Problems & Solutions (*Problemas y soluciones*)
- **Main theme:** Describir problemas cotidianos, de servicios, tecnología o entorno urbano, deducir posibles causas, proponer soluciones prácticas y evaluar su eficacia.
- **Real-world communication context:** Resolver una incidencia en el trabajo o en casa, responder a un problema de servicio/tecnología o proponer mejoras prácticas para un problema local (tráfico, residuos, ruido).
- **Prerequisite knowledge:** `A2-U09` (tecnología), `B1-U04` (gerundio/infinitivo I y argumentación), `B1-U07` (condicionales y posibilidad).
- **Unit learning outcomes (observables):**
  1. El estudiante puede expresar deducciones lógicas en presente sobre la causa de un problema usando `must be` (certeza positiva), `might / may / could be` (posibilidad) y `can't be` (imposibilidad lógica; nunca *"mustn't be"*).
  2. El estudiante puede conectar causas, efectos y soluciones usando conectores precisos (`due to, because of, as a result, therefore, lead to, result in`).
  3. El estudiante puede diferenciar verbos clave cuyo significado cambia según lleven gerundio o infinitivo (`stop doing` vs `stop to do`, `remember doing` vs `remember to do`, `try doing` vs `try to do`) al diagnosticar y resolver problemas.
  4. El estudiante puede redactar una propuesta estructurada de problema-solución evaluando pros, contras y pasos concretos.
- **Grammar content:** `GRM-B1-17` (Modals of present deduction `must / might / could / can't` + suggestion frames), `GRM-B1-18` (Cause-and-effect linkers + Verb patterns II: meaning-change verbs `stop, remember, try` + `-ing` vs `to`).
- **Vocabulary categories:** `VOC-B1-09` — Problemas y diagnóstico (`issue, fault, glitch, shortage, delay, congestion, pollution, waste, maintenance, root cause`), soluciones y acción (`fix, resolve, replace, prevent, reduce, improve, troubleshoot, workaround, practical, effective`).
- **Useful expressions:** `The battery can't be dead — I just charged it.`, `There must be a loose connection.`, `Have you tried restarting the router?`, `Remember to save a backup before updating.`, `Due to heavy traffic, deliveries were delayed; as a result, we need to adjust the schedule.`, `One practical solution would be to…`
- **Collocations and lexical chunks:** `identify the root cause`, `come up with a solution`, `solve a problem`, `run out of`, `break down`, `due to / because of`, `as a result`, `try + -ing (experimentar)`.
- **Communicative functions:** `FUN-B1-09` (Diagnosticar causas mediante deducción, proponer soluciones y evaluar su viabilidad).
- **Pronunciation focus:** `PRO-B1-09` — Acento tonal en el modal de deducción para transmitir grado de convicción (`It MUST be a software bug`, `It CAN'T be the password`, `It MIGHT be the Wi-Fi`).
- **Listening objectives** *(fase audio)*: Comprender una conversación de resolución de problemas (soporte técnico o reunión vecinal/laboral) identificando el síntoma, las hipótesis descartadas y la solución acordada.
- **Reading objectives:** Leer un texto de problema-solución sobre un asunto urbano o laboral (260–360 palabras), identificando causas principales, consecuencias y medidas propuestas.
- **Writing objectives:** Redactar un informe breve o correo de problema-solución (150–200 palabras: descripción del problema → causas/efectos → 2 soluciones concretas → recomendación).
- **Spoken production objectives:** Explicar en 90 segundos un problema práctico cotidiano o laboral, deducir su causa más probable y proponer dos soluciones realistas.
- **Spoken interaction objectives:** Colaborar en un diálogo guiado de diagnóstico haciendo deducciones (`It might be…`) y probando sugerencias (`Try checking… / Why don't we…?`).
- **Assessment evidence:** Ejercicios de `must/might/can't` para deducción, `because` vs `because of/due to`, contraste `stop/remember/try + -ing vs to`; lectura de caso problema-solución; propuesta escrita con rúbrica.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U09` (tech), `B1-U04` (gerundio/infinitivo I), `B1-U07` (posibilidad/condicionales).
  - *Prepares for:* `B1-U10` (resolver incidencias imprevistas en viaje), `B1-U12` (tareas integradas de resolución autónoma).
- **CEFR reference orientation (provisional):** *Explaining Problems, Making Deductions and Proposing Practical Solutions* en B1.

---

### B1-U10 — Culture & Travel / Cultura y viajes internacionales

- **Unit ID:** `B1-U10` · **Level:** `B1`
- **Title:** Culture & Travel (*Cultura y viajes internacionales*)
- **Main theme:** Desenvolverse en situaciones de viaje menos predecibles (retrasos, equipaje perdido, cambios de reserva, reclamaciones corteses) y conversar con respeto sobre costumbres y diferencias culturales.
- **Real-world communication context:** Resolver una cancelación de vuelo o error de hotel en el extranjero, pedir información delicada con cortesía o intercambiar consejos sobre etiqueta cultural internacional.
- **Prerequisite knowledge:** `A2-U02` (viajes), `A2-U07` (comparativos), `A2-U12` (peticiones corteses), `B1-U06` (narración), `B1-U09` (problemas y soluciones).
- **Unit learning outcomes (observables):**
  1. El estudiante puede formular preguntas indirectas y corteses manteniendo el orden afirmativo en la cláusula incrustada (`Could you tell me where the gate is?`, `Do you know if breakfast is included?` — evitando invertir el auxiliar *"where is the gate"*).
  2. El estudiante puede gestionar imprevistos de viaje con calma y claridad (reclamar equipaje, solicitar cambio de habitación o reembolso, explicar una cancelación).
  3. El estudiante puede comparar costumbres, etiquetas y experiencias culturales usando comparativos ampliados e intensificadores (`far more formal, slightly different, much less common, the more you travel, the easier it gets`).
  4. El estudiante puede comprender textos sobre consejos interculturales e incidencias de viaje y redactar una reclamación o reseña detallada y equilibrada.
- **Grammar content:** `GRM-B1-19` (Indirect / polite embedded questions with `Wh-` & `if/whether`), `GRM-B1-20` (Expanded comparatives & intensifying modifiers + intro `the more…, the more…`); reciclaje `GRM-B1-10` (narrar una incidencia) y `GRM-B1-06` (marcadores discursivos).
- **Vocabulary categories:** `VOC-B1-10` — Imprevistos de viaje (`cancellation, overbooking, missed connection, delayed flight, lost luggage, compensation, voucher, complaint, travel insurance`), cultura y etiqueta (`custom, etiquette, tipping, punctuality, personal space, host, polite, rude, adapt, stereotype`).
- **Useful expressions:** `Could you tell me if my flight has been rescheduled?`, `I was wondering whether a quieter room is available.`, `I understand you're busy, but we've been waiting for an hour.`, `In some countries, tipping is much more common than in others.`, `It's considered polite to…`
- **Collocations and lexical chunks:** `file a claim`, `be entitled to compensation`, `make alternative arrangements`, `cultural norm`, `body language`, `small talk`, `adapt to local customs`.
- **Communicative functions:** `FUN-B1-10` (Resolver incidencias de viaje con preguntas indirectas corteses y comparar costumbres culturales).
- **Pronunciation focus:** `PRO-B1-10` — Entonación suavizada en preguntas indirectas y quejas firmes pero corteses (inicio más alto y modulaciones suaves en `Excuse me, I was wondering if…` para evitar sonar brusco).
- **Listening objectives** *(fase audio)*: Comprender un diálogo de reclamación en mostrador de aerolínea/hotel y una charla corta sobre etiqueta laboral internacional, captando actitudes y soluciones ofrecidas.
- **Reading objectives:** Leer una guía de etiqueta intercultural o un intercambio de correos sobre una incidencia de viaje (280–380 palabras), identificando normas implícitas y derechos del viajero.
- **Writing objectives:** Redactar un correo formal/semiformal de reclamación cortés por una incidencia de viaje o una guía breve de consejos culturales para visitantes (150–200 palabras).
- **Spoken production objectives:** Explicar en 90 segundos una costumbre cotidiana de su cultura o país comparándola respetuosamente con otro contexto internacional.
- **Spoken interaction objectives:** Resolver una incidencia simulada en recepción o aerolínea utilizando al menos 3 preguntas indirectas corteses y negociando una compensación o alternativa.
- **Assessment evidence:** Ejercicios de orden de palabras en preguntas indirectas (`if/whether`, sin inversión), intensificadores comparativos y léxico de viaje/etiqueta; lectura intercultural; correo formal de reclamación guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `A2-U02` (viajes), `A2-U07` (comparativos), `A2-U12` (cortesía), `B1-U06` (relato), `B1-U09` (soluciones).
  - *Prepares for:* `B1-U11` (gestión avanzada de conversación), `B1-U12` (control de registro e integración B1).
- **CEFR reference orientation (provisional):** *Dealing with Most Situations Likely to Arise While Traveling* y *Sociolinguistic Appropriateness / Intercultural Awareness* en B1.

---

### B1-U11 — Communication Skills / Habilidades de comunicación

- **Unit ID:** `B1-U11` · **Level:** `B1`
- **Title:** Communication Skills (*Habilidades de comunicación*)
- **Main theme:** Sostener conversaciones fluidas y organizadas, tomar y ceder el turno, verificar comprensión, enfatizar ideas y evitar repeticiones mediante cohesión y sustitución.
- **Real-world communication context:** Participar activamente en una reunión en línea, debate grupal o conversación larga donde hace falta aclarar, retomar un punto, confirmar información y mostrar escucha activa.
- **Prerequisite knowledge:** `B1-U04` (opiniones y conectores), `B1-U08` (reportar), `B1-U10` (preguntas indirectas y cortesía).
- **Unit learning outcomes (observables):**
  1. El estudiante puede confirmar información o buscar acuerdo usando *question tags* correctamente (`You've met Clara, haven't you?`, `It isn't too late, is it?`) y responder de forma natural con respuestas cortas de coincidencia (`So do I / Neither have I`).
  2. El estudiante puede organizar su discurso oral y escrito usando marcadores de estructuración, aclaración, cambio de tema y énfasis (`First of all, By the way, What I mean is, Actually, In other words, Basically, To sum up`).
  3. El estudiante puede cohesionar textos y diálogos usando sustitución y referencia (`one/ones, so, do/does/did, this/that`) para evitar repeticiones innecesarias.
  4. El estudiante puede mantener el flujo de una conversación pidiendo aclaraciones precisas, reformulando lo que entendió y ganando tiempo naturalmente para pensar (`Let me think about that for a second…`).
- **Grammar content:** `GRM-B1-21` (Question tags, short agreement responses `So do I / Neither do I` & cohesion via referencing/substitution); consolidación de `GRM-B1-06` (discourse markers) y `GRM-B1-19` (indirect questions).
- **Vocabulary categories:** `VOC-B1-11` — Gestión conversacional (`clarify, rephrase, summarize, interrupt politely, emphasize, confirm, assume, get the point, on the same page`), marcadores de discurso (`actually` — *falso amigo clave*, `anyway, by the way, meanwhile, in short, as a matter of fact`), escucha activa.
- **Useful expressions:** `Wait — what I mean is…`, `In other words, we need to confirm by Friday.`, `Sorry to interrupt, may I add something?`, `Let me make sure I understood correctly…`, `By the way, did you get my note?`, `You're based in Lisbon, aren't you?`, `I loved the workshop. — So did I!`
- **Collocations and lexical chunks:** `get your point across`, `be on the same page`, `keep in mind`, `bring up a topic`, `go back to an earlier point`, `in a nutshell`, `make sense`.
- **Communicative functions:** `FUN-B1-11` (Sostener conversaciones, gestionar turnos, aclarar, reformular y cohesionar el discurso).
- **Pronunciation focus:** `PRO-B1-11` — Entonación significativa en *question tags* (ascendente `↗` = pregunta real con duda vs descendente `↘` = confirmación esperando acuerdo) y pausas de turno y énfasis en marcadores (`ACtually…`, `In OTHer words…`).
- **Listening objectives** *(fase audio)*: Analizar una reunión o charla grupal de 3 minutos identificando cuándo los hablantes confirman datos, corrigen un malentendido, cambian de tema o retoman el punto principal.
- **Reading objectives:** Leer una transcripción anotada de reunión o guía de comunicación efectiva (280–380 palabras) identificando a qué se refiere cada elemento de sustitución (`this, one, so`) y la función de los marcadores discursivos.
- **Writing objectives:** Redactar un correo o resumen estructurado de reunión/acuerdos (150–200 palabras) usando marcadores de organización, reformulación y referencia cohesiva limpia.
- **Spoken production objectives:** Presentar un tema familiar durante 2 minutos usando marcadores claros de apertura, desarrollo, ejemplo, reformulación y cierre (`First of all…`, `For instance…`, `To sum up…`).
- **Spoken interaction objectives:** Conducir un intercambio guiado donde verifica 2 datos con *question tags*, parafrasea una idea compleja y reacciona con `So/Neither…`.
- **Assessment evidence:** Ejercicios de *question tags* (polaridad y auxiliar correcto), `So/Neither` + auxiliar, marcadores discursivos (`actually` vs `currently`) y sustitución cohesiva; lectura de reunión; resumen estructurado guiado.
- **Connections with previous and future units:**
  - *Recycles from:* `B1-U04` (argumentación), `B1-U08` (reporte), `B1-U10` (cortesía).
  - *Prepares for:* `B1-U12` (cierre integrador de nivel B1 y autoevaluación de fluidez/registro).
- **CEFR reference orientation (provisional):** *Turn-Taking, Cooperating, Asking for Clarification and Coherence/Cohesion* en B1.

---

### B1-U12 — Independent English / Inglés independiente (Cierre B1)

- **Unit ID:** `B1-U12` · **Level:** `B1`
- **Title:** Independent English (*Inglés independiente*)
- **Main theme:** Integrar todos los recursos del programa A1–B1 en contextos personales, sociales y laborales realistas, ajustando el registro (formal vs informal) y aplicando estrategias de autocorrección y aprendizaje autónomo.
- **Real-world communication context:** Un escenario profesional y personal completo de uso independiente: leer un informe o noticia, analizar un problema, escribir un correo formal y otro informal sobre el mismo asunto, y presentar una recomendación razonada.
- **Prerequisite knowledge:** `B1-U01`–`B1-U11` (todo el repertorio A1–B1).
- **Unit learning outcomes (observables):**
  1. El estudiante puede adaptar conscientemente el registro, el vocabulario y la estructura de un mismo mensaje entre contexto informal (amigo/colega cercano) y contexto formal (cliente/empresa/institución).
  2. El estudiante puede detectar y corregir errores recurrentes propios de hispanohablantes en nivel B1 (falsos amigos, tiempos pasados/perfectos, condicionales, preposiciones, orden en preguntas indirectas y concordancia).
  3. El estudiante puede integrar comprensión lectora, comprensión auditiva *(fase audio)*, redacción estructurada e interacción guiada para resolver una tarea compleja realista de nivel B1.
  4. El estudiante puede planificar su propia continuidad de estudio autónomo identificando fortalezas y brechas concretas mediante su historial de *Smart Review*.
- **Grammar content:** `GRM-B1-22` (Register adaptation, discourse cohesion & systematic self-editing across B1 grammar systems) + consolidación transversal de `GRM-B1-01` a `GRM-B1-21`.
- **Vocabulary categories:** `VOC-B1-12` — Pares de registro formal vs informal (`ask/inquire`, `help/assist`, `check/verify`, `fix/resolve`, `sorry/apologize`, `get/receive`), lenguaje de autoevaluación y repaso transversal de falsos amigos de alto impacto A1–B1.
- **Useful expressions:** `I am writing to inquire about…` vs `Just wanted to ask about…`, `Please let me know at your earliest convenience.` vs `Let me know when you can.`, `Looking forward to hearing from you.`, `On reflection, I realized…`
- **Collocations and lexical chunks:** `formal vs informal tone`, `at your earliest convenience`, `with regard to`, `double-check your work`, `independent learner`, `next steps`.
- **Communicative functions:** `FUN-B1-12` (Ajustar registro sociolingüístico, autocorregir producción y resolver tareas integradas con autonomía).
- **Pronunciation focus:** `PRO-B1-12` — Comprensión de habla conectada natural (elisión, asimilación y enlaces en inglés internacional/US a velocidad moderada) y revisión integral de inteligibilidad A1–B1.
- **Listening objectives** *(fase audio)*: Comprender dos piezas integradas de ~2–3 minutos (una entrevista informal y un mensaje/presentación semiformal) identificando propósito, tono, detalles e inferencias básicas.
- **Reading objectives:** Leer un paquete integrado de 2 textos complementarios (ej. artículo informativo + correo formal de caso; 320–420 palabras) sintetizando información clave para responder una tarea.
- **Writing objectives:** Producir dos mensajes breves sobre una misma situación (1 correo formal de 120–150 palabras + 1 mensaje informal de 60–80 palabras) demostrando control de registro, cohesión y autocorrección.
- **Spoken production objectives:** Realizar una exposición estructurada de 2 minutos sintetizando una experiencia, una postura u opción recomendada y respondiendo con lista de verificación B1.
- **Spoken interaction objectives:** Resolver una simulación integrada (ej. situación laboral o de viaje con imprevisto) aplicando cortesía, aclaración, argumentos y cierre profesional.
- **Assessment evidence:**
  - Evaluación de unidad B1-U12 (80 % hipótesis) centrada en integración, registro y corrección de errores.
  - Prepara y da acceso a la **Evaluación integradora de Nivel B1** (muestreo acumulativo `B1-U01..U12` con comprensión, gramática/léxico en contexto y producción guiada con rúbrica transparente; umbral provisional 70 % — sin afirmar certificación CEFR oficial).
- **Connections with previous and future units:**
  - *Recycles from:* Todo el currículo A1–B1 (`A1-U01` a `B1-U11`).
  - *Prepares for:* Autonomía comunicativa en situaciones familiares y eventual futura extensión B2 (fuera del alcance inicial).
- **CEFR reference orientation (provisional):** *Overall B1 Independent Reception, Production, Interaction and Register Awareness* en B1.

---

## 7. Mapa Transversal de Reciclaje en Espiral (A1 → A2 → B1)

| Eje lingüístico | Introducción (A1) | Expansión (A2) | Consolidación y matiz (B1) |
|---|---|---|---|
| **Tiempo presente y hábitos** | `A1-U01`, `U04`, `U05`, `U11` (`be`, presente simple, frecuencia, continuo básico) | `A2-U04`, `U09` (contraste simple vs continuo, verbos de estado) | `B1-U02`, `U05`, `U12` (presente en cláusulas futuras, contraste con `used to`) |
| **Pasado y narración** | `A1-U05` (fechas básicas) | `A2-U01`, `U02`, `U11` (`was/were`, pasado simple reg/irreg, pasado continuo) | `B1-U01`, `U06`, `U08`, `U10` (*Past Perfect*, tiempos narrativos, pasiva/reporte en pasado) |
| **Presente perfecto y experiencia** | — | `A2-U08` (`ever/never`, `just/already/yet`, contraste inicial) | `B1-U01`, `U03`, `U08` (`for/since`, `been/gone`, contraste fino en discurso, pasiva perfecta) |
| **Futuro y condicionalidad** | `A1-U05` (horarios presentes) | `A2-U02`, `U05` (`going to`, continuo para citas, `will` básico) | `B1-U02`, `U07` (4 futuros, cláusulas temporales, condicionales 0/1/2, `unless/in case`) |
| **Modales y cortesía** | `A1-U07`, `U08`, `U10` (`would like`, `can/can't`) | `A2-U03`, `U10`, `U12` (`should`, `have to`, `must/mustn't`, `Could you…?`) | `B1-U03`, `U05`, `U07`, `U09`, `U10` (`be able to`, `had to`, posibilidad, deducción, preguntas indirectas) |
| **Sustantivos, cantidad y comparación** | `A1-U06`, `U07`, `U09` (plurales, `a/an/the`, contables, `some/any`, `how much/many`) | `A2-U06`, `U07` (cuantificadores completos, comparativos, superlativos, `as…as`) | `B1-U10`, `U11` (intensificadores comparativos, sustitución `one/ones`) |
| **Cohesión y discurso complejo** | `A1-U11`, `U12` (`and, but, because, so`, pronombres objeto) | `A2-U06`, `U09`, `U11` (secuencia, infinitivo propósito, relativas básicas) | `B1-U04`, `U05`, `U08`, `U09`, `U11`, `U12` (conectores argumentativos, relativas completas, pasiva, reporte, *question tags*, registro) |

---

## 8. Registro de Estado, Dependencias y Validación Pendiente

| Elemento | Estado actual | Responsable requerido para aprobación |
|---|---|---|
| Marco Académico Maestro (Sección 2) | `DRAFT` — Completo y alineado con `ADR 0001` y `docs/spec/` | Especialista académico EFL / Dirección de producto |
| 36 Unidades del Sílabo (`A1-U01`–`B1-U12`) | `DRAFT` — 36/36 especificadas con 20 campos y IDs trazables | Revisión lingüística + Revisión académica/CEFR externa |
| 5 Refinamientos de auditoría (§1.2) | `PROPUESTA ACADÉMICA` — Documentados transparentemente | Validación explícita antes de escalar a 180 lecciones |
| Alineación CEFR de cada unidad | `ORIENTACIÓN PROVISIONAL` — Sin códigos inventados ni acreditación | Mapeo formal contra *CEFR Companion Volume (2020)* en Fase 5 |
| Activos de audio para objetivos de Listening | `DIFERIDO EN VERTICAL SLICE` — Especificados para fase multimedia | Decisión de producción/licencia de audio y modelo de costos |
| Unidades piloto (`A1-U01`, `A2-U01`, `B1-U01`) | `PENDIENTE — BLOQUE 2` | Autoría completa de 15 lecciones + banco de ejercicios + prueba piloto con estudiantes adultos |
