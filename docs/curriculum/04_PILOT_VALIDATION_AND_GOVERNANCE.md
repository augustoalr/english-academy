# 04 — Content Governance, Pilot Validation Protocol & Risk Register

**Proyecto:** English Academy  
**Versión:** 1.0  
**Estado editorial:** `DRAFT` — Procedimiento operativo de gobierno editorial y validación del piloto de 3 unidades (`A1-U01`, `A2-U01`, `B1-U01`).  
**Documentos relacionados:** [`INDEX.md`](./INDEX.md), [`01_MASTER_SYLLABUS.md`](./01_MASTER_SYLLABUS.md), [`03_CEFR_TRACEABILITY_AND_SOURCES.md`](./03_CEFR_TRACEABILITY_AND_SOURCES.md), `docs/spec/02`, `04`, `06`, `11` y `docs/adr/0001-stack-y-decisiones-piloto.md`.

---

## 1. Gobierno Editorial y Flujo de Publicación (Fase 10)

### 1.1 Máquina de estados editoriales

Toda lección, banco de ejercicios y evaluación de unidad sigue obligatoriamente esta secuencia de estados (sin saltarse compuertas):

```text
OUTLINE → DRAFT → LANGUAGE_REVIEW → ACADEMIC_REVIEW → QA_REVIEW → APPROVED → PUBLISHED → RETIRED
```

| Estado | Significado | Quién puede pasar al siguiente estado | Requisitos de salida |
|---|---|---|---|
| `OUTLINE` | Ficha en `01_MASTER_SYLLABUS.md` / brief de lección con IDs estables y prerrequisitos. | Autor curricular | Resultados observables definidos y prerrequisitos sin ciclos. |
| `DRAFT` | Contenido completo redactado (explicaciones, ejemplos, ejercicios, claves aisladas). | Autor (humano o IA) + validación automática de esquema | Esquema JSON válido, 0 fugas de claves en payload cliente, 100 % etiquetas en `02_GRAMMAR_VOCAB_INVENTORY.md`. |
| `LANGUAGE_REVIEW` | Revisión de naturalidad del inglés (`US` base + notas `UK`) y claridad del español neutro internacional. | **Revisor lingüístico humano** *(nunca la misma IA autora)* | 0 errores gramaticales/ortográficos; sin modismos locales sin etiquetar. |
| `ACADEMIC_REVIEW` | Revisión de nivel A1/A2/B1, progresión de prerrequisitos, trazabilidad CEFR y calidad de distractores/claves. | **Especialista académico EFL humano** | Todas las respuestas resueltas de forma independiente; 0 ambigüedades; puntaje ≥ 1 en todos los criterios de la rúbrica (§1.3). |
| `QA_REVIEW` | Verificación técnica, accesibilidad (teclado, contraste, lectura sin audio) y prueba en entorno preview. | QA / Ingeniería | Carga limpia en BD, validación en servidor probada, `server_only_answer_keys` bloqueado por RLS, vista móvil validada. |
| `APPROVED` | Listo para publicación inmutable; congelado sin cambios posteriores. | Responsable académico / Admin | Firma de aprobación registrada con usuario, fecha y `content_version`. |
| `PUBLISHED` | Visible para estudiantes bajo una versión **inmutable** (`content_version = N`). | Admin (`publish_content_version` con registro en `audit_logs`) | Registro de auditoría creado; intentos previos preservan su versión exacta. |
| `RETIRED` | Versión sustituida por corrección o actualización curricular; ya no se asigna a nuevos intentos pero se mantiene legible para historial. | Admin | Motivo registrado en changelog y nueva versión `N+1` publicada (si aplica). |

> **Regla inviolable:** **Una IA nunca aprueba su propio contenido.** Que dos modelos de IA coincidan tampoco constituye prueba de corrección académica. El paso `DRAFT → APPROVED` exige siempre revisión humana cualificada.

### 1.2 Roles, permisos y versionado inmutable

| Rol | Puede leer borradores | Puede leer claves (`server_only_answer_keys`) | Puede editar borradores | Puede aprobar (`APPROVED`) | Puede publicar/retirar (`PUBLISHED`/`RETIRED`) |
|---|---|---|---|---|---|
| `learner` | No | **Nunca** | No | No | No |
| `author` | Sí | Solo en borrador de autoría | Sí (`OUTLINE`/`DRAFT`) | No | No |
| `reviewer` (lingüístico / académico) | Sí | Sí (solo en revisión) | Comentarios/sugerencias | Sí (su compuerta) | No |
| `admin` | Sí | Sí (en panel seguro, con auditoría) | Sí | Sí (tras compuertas) | Sí (con `audit_logs`) |

**Reglas de versionado y corrección:**
1. **Inmutabilidad:** Una versión publicada (`content_version = 1`) **jamás se edita en sitio**.
2. **Corrección de errores detectados tras publicar:**
   - Error menor o tipográfico en explicación → crear `content_version = 2` en `DRAFT`, pasar revisión rápida (`LANGUAGE_REVIEW` + `QA_REVIEW`), publicar `v2` y retirar `v1`.
   - Error en clave de respuesta o pregunta ambigua → suspender/retirar inmediatamente la versión defectuosa (`RETIRED`), crear `v2` con clave corregida, documentar en `changelog` y evaluar si los intentos previos afectados deben marcarse para revisión.
3. **Preservación de intentos:** Cada registro en `exercise_attempts` y `assessment_attempts` guarda `content_version`, garantizando auditoría y reproducibilidad histórica.
4. **Registro de fuentes y derechos:** Ningún texto, imagen ni audio puede pasar a `APPROVED` sin campo explícito `source_marker` (`original_content` o licencia documentada en `03_CEFR_TRACEABILITY_AND_SOURCES.md`).

### 1.3 Rúbrica de calidad editorial (0–2 por criterio)

Adaptada de `docs/spec/02_ACADEMIC_FRAMEWORK_AND_CEFR.md §7`. **Bloqueo automático:** Ninguna lección puede aprobarse con **0** en los criterios marcados con `[BLOQUEANTE]`:

| # | Criterio | 0 (Inaceptable) | 1 (Aceptable con mejoras) | 2 (Estándar objetivo) |
|---|---|---|---|---|
| 1 | Alineación con el objetivo `[BLOQUEANTE]` | La actividad no mide el objetivo declarado. | Relación parcial o indirecta. | Trazabilidad exacta objetivo → explicación → práctica → evaluación. |
| 2 | Precisión lingüística EN `[BLOQUEANTE]` | Error gramatical o inglés artificial. | Correcto pero ligeramente rígido. | Inglés contemporáneo natural (`US` base + notas `UK`). |
| 3 | Exactitud de claves y variantes `[BLOQUEANTE]` | Clave errónea, ambigua o falta variante válida. | Clave correcta pero falta 1 variante coloquial razonable. | Clave verificada independientemente; acepta contracciones/formas completas válidas. |
| 4 | Adecuación de nivel (A1/A2/B1) | Estructura sin prerrequisito o carga léxica excesiva. | Ligero pico de dificultad manejable. | Carga calibrada, andamiaje claro y reciclaje activo. |
| 5 | Claridad de explicaciones en español | Confusa, técnica en exceso o con regionalismos. | Clara pero mejorable en concisión. | Español neutro internacional, directo, orientado a errores L1. |
| 6 | Utilidad de la retroalimentación | Genérica ("Intenta de nuevo"). | Indica la respuesta correcta sin explicar el error. | Explica *por qué* falló el distractor y refuerza la regla con un ejemplo. |
| 7 | Relevancia y respeto inclusivo | Estereotipos, tono infantil o dependencia cultural de un país. | Neutro pero poco práctico. | Contextos adultos internacionales (`+18`), realistas y útiles. |
| 8 | Accesibilidad y resiliencia visual `[BLOQUEANTE]` | Depende solo de color, texto bloqueado o audio sin alternativa. | Accesible con ajustes menores. | Operable por teclado, etiquetas claras, alternativa textual completa. |

---

## 2. Protocolo de Validación del Piloto de 3 Unidades (Fase 12)

### 2.1 Alcance del piloto y cohorte de prueba

- **Unidades bajo prueba:** `A1-U01` ([`pilot_A1_U01.json`](./pilot_A1_U01.json)), `A2-U01` ([`pilot_A2_U01.json`](./pilot_A2_U01.json)) y `B1-U01` ([`pilot_B1_U01.json`](./pilot_B1_U01.json)) — **15 lecciones, 120 ítems objetivos y 3 evaluaciones de unidad**.
- **Participantes:** Adultos hispanohablantes **`+18`** exclusivamente (conforme a `ADR 0001`; sin menores ni recolección de fecha de nacimiento).
  - Muestra mínima recomendada: **5–8 estudiantes adultos por nivel** (15–24 participantes totales), con acceso en **móvil y escritorio**.
- **Aclaración honesta:** La existencia de los archivos JSON del piloto **no** significa que el curso esté validado. La validación requiere completar primero la revisión académica humana y después recoger evidencia real con estudiantes.

### 2.2 Las 9 dimensiones del protocolo de prueba con estudiantes

Para cada unidad piloto se miden y registran sistemáticamente las 9 dimensiones exigidas en `ACADEMIC_MASTER_PROMPT.md`:

| # | Dimensión | Qué se observa / pregunta al estudiante | Métrica / evidencia recolectada |
|---|---|---|---|
| 1 | **Claridad de instrucciones** | ¿Entendió qué debía hacer en cada ejercicio sin pedir ayuda externa? | % de intentos abandonados o con error de formato (ej. escribir frase entera donde pedía 1 palabra). |
| 2 | **Naturalidad de ejemplos y diálogos** | ¿Las situaciones resultan creíbles y útiles para un adulto internacional? | Encuesta breve (escala 1–5) + revisión lingüística humana. |
| 3 | **Adecuación de nivel** | ¿La unidad resultó demasiado fácil, justa o abrumadora para su nivel? | Autopercepción (escala 1–5) + tasa de acierto en el primer intento. |
| 4 | **Dificultad y justicia de ejercicios** | ¿Hubo respuestas válidas rechazadas por el validador o distractores confusos? | Análisis de respuestas crudas (`raw_response`) marcadas como incorrectas; detección de falsos negativos. |
| 5 | **Duración real por lección** | ¿Cuánto tardó realmente frente al `estimated_minutes` (15–22 min)? | Mediana de tiempo de sesión entre inicio y cierre de lección. |
| 6 | **Utilidad de la retroalimentación** | Cuando falló, ¿la explicación en español le ayudó a acertar en el siguiente intento? | Tasa de recuperación en el 2.º intento + valoración cualitativa (1–5). |
| 7 | **Progresión de aprendizaje** | ¿El paso `L01 → L05 → Evaluación` se sintió lógico y sin saltos bruscos? | Comparación de precisión entre `L01–L05` y desempeño en la evaluación de unidad (`ASSESS`). |
| 8 | **Usabilidad móvil** | ¿Es cómodo ordenar tokens (*word ordering*), escribir en campos y leer tablas en pantalla pequeña? | Tasa de finalización en móvil + incidencias visuales/táctiles reportadas. |
| 9 | **Accesibilidad** | ¿Funciona la navegación por teclado, foco visible, contraste y feedback sin depender solo del color? | Verificación con lista WCAG 2.2 AA en teclado y lector de pantalla básico. |

### 2.3 Registro de hallazgos y correcciones del piloto (plantilla)

| ID Hallazgo | Unidad / Ejercicio | Dimensión (1–9) | Severidad (`Alta/Media/Baja`) | Descripción del problema | Acción correctiva (nueva `content_version`) | Estado |
|---|---|---|---|---|---|---|
| *(ej. PIL-01)* | `A1-U01-L01-EX03` | 4 — Justicia de ejercicios | Alta | Varios estudiantes escribieron `"I am Elena"` completo en el campo que esperaba solo `"I'm"` | Añadir nota visual clara en el estímulo o evaluar variante en `accepted_answers` (`v2`) | `Abierto` |

### 2.4 Compuerta Formal de Salida del Piloto (*Formal Exit Gate*)

**NO se escalará la producción a las 36 unidades / 180 lecciones** hasta cumplir TODAS las condiciones de esta compuerta:

1. **Aprobación académica humana (`100 %`):** Las 3 unidades piloto (`A1-U01`, `A2-U01`, `B1-U01`) superan `LANGUAGE_REVIEW` y `ACADEMIC_REVIEW` humano con **0 criterios bloqueantes en puntaje 0**.
2. **Integridad técnica y de seguridad (`100 %`):** 0 filtraciones de `server_only_answer_keys` al navegador; 0 errores de normalización o falsos negativos sistemáticos sin corregir.
3. **Evidencia con estudiantes adultos (`+18`):** Al menos 5 estudiantes por nivel completan las 5 lecciones + evaluación de su unidad piloto.
4. **Umbrales de calidad observada (criterios de salida propuestos):**
   - Tasa de finalización de unidad ≥ `70 %` entre participantes activos.
   - Claridad de instrucciones y utilidad de feedback ≥ `4.0 / 5.0` en promedio.
   - Tasa de falsos negativos por normalización estricta < `2 %` de los intentos totales (y corregidos antes de escalar).
   - Duración mediana por lección dentro de `±35 %` del `estimated_minutes` declarado (o ajuste de estimaciones).
   - Calibración documentada del umbral provisional de evaluación (`80 %`) con datos reales del piloto.
5. **Decisión formal de Augusto (Dueño del Producto):** Revisión del informe del piloto y aprobación explícita para pasar a producción de las unidades restantes (`U02`–`U12`).

---

## 3. Decisiones Abiertas del Dueño del Producto y Registro de Riesgos Académicos

### 3.1 Decisiones ya resueltas vs. pendientes de decisión humana

| Tema | Estado | Situación actual / Qué decide Augusto |
|---|---|---|
| Piloto solo adultos (`+18`) sin fecha de nacimiento | **RESUELTA (`ADR 0001`)** | Activa para piloto/MVP. Incluir menores en el futuro requerirá nuevo ADR + revisión legal. |
| Inglés internacional base `US` + notas `UK` | **RESUELTA (`ADR 0001`)** | Aplicada en los 5 archivos de `docs/curriculum/`. |
| Audio diferido en el *Vertical Slice* | **RESUELTA (`ADR 0001`)** | Guiones preparados en `L04` con `asset_status: deferred_in_vertical_slice`. |
| **Producción y licencias de audio (Fase 2)** | **PENDIENTE (Dueño de producto)** | Decidir si se contratan locutores originales, licencias o modelo de costo antes de activar audio en las 36 unidades. |
| **Prueba de nivel / Onboarding (*Placement*)** | **PENDIENTE (Dueño de producto)** | Elegir entre autoselección guiada (con aviso provisional), prueba diagnóstica breve o combinación de ambas. |
| **Certificado interno vs. sin certificado** | **PENDIENTE (Dueño de producto)** | Confirmar si al completar un nivel se entrega constancia interna de finalización (nunca certificación CEFR oficial). |
| **Revisor académico humano externo** | **BLOQUEANTE ANTES DE PUBLICACIÓN PÚBLICA** | Designar especialista EFL/CEFR para revisar y aprobar `01`–`04` y los 3 archivos piloto JSON. |
| **Modelo comercial / Suscripción (Fase 8)** | **DIFERIDA (Post-piloto)** | Validar costos reales de infraestructura/pasarela antes de fijar precio (USD 1/mes sigue siendo hipótesis). |

### 3.2 Registro de riesgos académicos y mitigaciones

| ID | Riesgo | Impacto | Probabilidad | Mitigación estructural |
|---|---|---|---|---|
| `RSK-AC-01` | **Falsos negativos en validación de texto** (rechazar respuestas gramaticalmente correctas no listadas). | Alto (frustración del estudiante) | Media | `accepted_answers` amplias (contracciones + formas completas), normalización documentada en `05_EXERCISE_ENGINE` y revisión de `raw_response` en el piloto. |
| `RSK-AC-02` | **Falta de evidencia real en producción oral/escrita libre** al no tener profesores ni IA/ASR en MVP. | Medio (expectativas desalineadas) | Alta | Etiquetar explícitamente `grading_mode: self_assessed_no_automated_ai_scoring`, incluir respuestas modelo y rúbricas transparentes; no prometer certificación CEFR. |
| `RSK-AC-03` | **Escalar a 180 lecciones con fallos estructurales del molde** si se omite el piloto. | Muy alto (retrabajo masivo) | Media | Compuerta formal de salida (§2.4) obligatoria tras validar `A1-U01`, `A2-U01` y `B1-U01`. |
| `RSK-AC-04` | **Filtración accidental de claves al cliente** al importar los JSON en Supabase o en el frontend. | Crítico (seguridad y validez) | Baja | Separación física en raíz (`server_only_answer_keys`) + verificación automática + tests de RLS por rol (`T-04`/`T-05`). |
| `RSK-AC-05` | **Desalineación de acento o nivel al añadir audio en Fase 2** si se graban sin guía. | Medio | Media | Metadatos de guion ya definidos en cada `L04` (`planned_variety`, `planned_speech_rate_wpm`, `pronunciation_reading_cue_es`). |
| `RSK-AC-06` | **Cobertura insuficiente para equivalencia de horas CEFR reales.** | Alto (credibilidad académica) | Media | Comunicar honestamente que el programa es *CEFR-informed*, medir tiempo real en el piloto y complementar con *Smart Review* y práctica extendida antes de afirmar cobertura completa. |
