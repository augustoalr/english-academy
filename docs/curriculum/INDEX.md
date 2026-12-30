# Índice Curricular y Traspaso a Ingeniería (*Programmer Handoff*) — English Academy

**Carpeta:** `docs/curriculum/`  
**Versión:** 1.0  
**Estado general del paquete:** `DRAFT` — Bloques 1, 2 y 3 completos y verificados estructuralmente; **pendiente de revisión académica humana y prueba piloto con adultos (`+18`)** antes de escalar a 180 lecciones.  
**Stack de destino (`ADR 0001`):** React + TypeScript estricto + Vite + Tailwind CSS + Supabase (PostgreSQL, Auth, RLS, RPC) + Cloudflare Pages.

---

## 1. Mapa de Documentos y Registro de Avance (*Completion Tracker*)

| Archivo | Audiencia principal | Qué contiene | Dependencias | Estado actual | Revisión humana | Siguiente acción |
|---|---|---|---|---|---|---|
| [`INDEX.md`](./INDEX.md) *(este archivo)* | **Programadores + Equipo Académico** | Índice general, guía de lectura por rol y contrato técnico autocontenido para `T-04`–`T-10`. | Todos los archivos de `docs/curriculum/` | `DRAFT — COMPLETO` | Pendiente | Usar como entrada de `T-04` / `T-05`. |
| [`01_MASTER_SYLLABUS.md`](./01_MASTER_SYLLABUS.md) | Equipo Académico + Producto | Auditoría del baseline, Marco Académico A1–B1, 36 unidades detalladas (`A1-U01`–`B1-U12`) y mapa de reciclaje. | `docs/spec/02`, `03`, `ADR 0001` | `DRAFT — COMPLETO` | `PENDIENTE` | Revisión EFL externa + validar 5 refinamientos (§1.2). |
| [`02_GRAMMAR_VOCAB_INVENTORY.md`](./02_GRAMMAR_VOCAB_INVENTORY.md) | Equipo Académico + Programadores (tags) | 4 inventarios interconectados: `66 GRM`, `36 VOC`, `36 FUN`, `36 PRO` + tablas US/UK y falsos amigos. | `01_MASTER_SYLLABUS.md` | `DRAFT — COMPLETO` | `PENDIENTE` | Revisión lingüística y carga de catálogo de tags. |
| [`03_CEFR_TRACEABILITY_AND_SOURCES.md`](./03_CEFR_TRACEABILITY_AND_SOURCES.md) | Equipo Académico + Auditoría | Trazabilidad CEFR honesta (sin códigos inventados) para las 3 unidades piloto + mapa 36 unidades + registro de fuentes y licencias. | `01`, `02`, 3 JSON piloto | `DRAFT — COMPLETO` | `PENDIENTE` | Verificación contra PDF oficial CEFR CV 2020. |
| [`04_PILOT_VALIDATION_AND_GOVERNANCE.md`](./04_PILOT_VALIDATION_AND_GOVERNANCE.md) | Producto + Equipo Académico + QA | Flujo editorial `OUTLINE→RETIRED`, roles, versionado inmutable, protocolo de piloto (9 dimensiones), *Exit Gate* y registro de riesgos. | `01`–`03`, `docs/spec/04`, `06`, `11` | `DRAFT — COMPLETO` | `PENDIENTE` | Ejecutar revisión humana y piloto con cohorte `+18`. |
| [`pilot_A1_U01.json`](./pilot_A1_U01.json) | **Programadores (`T-04`–`T-10`)** + Revisor | Unidad piloto A1 completa: 5 lecciones (`A1-U01-L01` ancla del *Vertical Slice*), 15 vocab, evaluación y **40 claves aisladas**. | `01`, `02`, `docs/spec/04`, `05` | `DRAFT — VERIFICADO JSON` | `PENDIENTE` | **Seed inmediato de `A1-U01-L01` en `T-04`.** |
| [`pilot_A1_U02.json`](./pilot_A1_U02.json) | Programadores (Fase 7) + Revisor | Unidad A1-U02 (*Personal Information*): 5 lecciones, 16 vocab con notas US/UK, evaluación y **40 claves aisladas**. | `01`, `02`, `docs/spec/04`, `05` | `DRAFT — VERIFICADO JSON` | `PENDIENTE` | Revisión académica + seed en `T-36` y audio neural en `T-37`. |
| [`pilot_A2_U01.json`](./pilot_A2_U01.json) | Programadores (Fase 2) + Revisor | Unidad piloto A2 completa: 5 lecciones, 16 vocab, evaluación y **40 claves aisladas**. | `01`, `02`, `docs/spec/04`, `05` | `DRAFT — VERIFICADO JSON` | `PENDIENTE` | Revisión académica + prueba piloto A2. |
| [`pilot_A2_U02.json`](./pilot_A2_U02.json) | Programadores (Fase 7) + Revisor | Unidad A2-U02 (*Travel & Holidays*): 5 lecciones, 16 vocab con notas US/UK, evaluación y **40 claves aisladas**. | `01`, `02`, `docs/spec/04`, `05` | `DRAFT — VERIFICADO JSON` | `PENDIENTE` | Revisión académica + seed en `T-36` y audio neural en `T-37`. |
| [`pilot_B1_U01.json`](./pilot_B1_U01.json) | Programadores (Fase 2) + Revisor | Unidad piloto B1 completa: 5 lecciones, 16 vocab, evaluación y **40 claves aisladas**. | `01`, `02`, `docs/spec/04`, `05` | `DRAFT — VERIFICADO JSON` | `PENDIENTE` | Revisión académica + prueba piloto B1. |
| [`pilot_B1_U02.json`](./pilot_B1_U02.json) | Programadores (Fase 7) + Revisor | Unidad B1-U02 (*Future Perspectives*): 5 lecciones, 16 vocab con notas US/UK, evaluación y **40 claves aisladas**. | `01`, `02`, `docs/spec/04`, `05` | `DRAFT — VERIFICADO JSON` | `PENDIENTE` | Revisión académica + seed en `T-36` y audio neural en `T-37`. |

> **Fuera de este paquete (intencionalmente diferido hasta superar el *Exit Gate* del piloto):** los 165 briefs y cuerpos de lección restantes (`U02`–`U12` de cada nivel) y la producción/licencia de archivos de audio (`media_assets`).

---

## 2. Guía Rápida de Lectura por Rol

- **Si eres Programador implementando el Vertical Slice (`T-04` a `T-10`):**
  1. Lee la **Sección 3 de este archivo** (*Traspaso a Ingeniería*).
  2. Inspecciona [`pilot_A1_U01.json`](./pilot_A1_U01.json) (en especial `unit`, `lessons[0]` = `A1-U01-L01`, y `server_only_answer_keys`).
  3. Consulta `docs/spec/04`, `05`, `06` y `07` para el esquema relacional y RLS. **No necesitas interpretar teoría EFL.**
- **Si eres Revisor Lingüístico o Especialista Académico EFL/CEFR:**
  1. Revisa [`01_MASTER_SYLLABUS.md`](./01_MASTER_SYLLABUS.md) (en particular los 5 refinamientos de §1.2) y [`02_GRAMMAR_VOCAB_INVENTORY.md`](./02_GRAMMAR_VOCAB_INVENTORY.md).
  2. Audita las 3 unidades piloto JSON aplicando la rúbrica 0–2 de [`04_PILOT_VALIDATION_AND_GOVERNANCE.md`](./04_PILOT_VALIDATION_AND_GOVERNANCE.md) §1.3.
  3. Completa la columna de verificación oficial en [`03_CEFR_TRACEABILITY_AND_SOURCES.md`](./03_CEFR_TRACEABILITY_AND_SOURCES.md).

---

## 3. Traspaso a Ingeniería (*Self-Contained Programmer Handoff* — Fase 11)

Esta sección traduce los requisitos académicos en reglas ejecutables y criterios de aceptación para el equipo de software.

### 3.1 Jerarquía curricular e IDs estables

```text
program (english-academy-a1-b1)
 └─ level (A1 | A2 | B1)
     └─ unit (A1-U01 .. B1-U12)
         ├─ unit_vocabulary_bank (VOC-A1-01-01 ..)
         ├─ lesson (A1-U01-L01 .. B1-U12-L05) — 1..N lesson_versions inmutables
         │   └─ sections[] (ordered; cycle_stage: understand|observe|practice|apply|reflect)
         │       └─ practice.exercises[] (A1-U01-L01-EX01 ..)
         └─ unit_assessment (A1-U01-ASSESS)
             └─ items[] (A1-U01-ASSESS-Q01 .. Q10) + guided_productive_task
```

- **Regla de inmutabilidad de IDs:** Todos los IDs (`A1-U01`, `A1-U01-L01`, `A1-U01-L01-EX01`, `GRM-A1-01`, `VOC-A1-01`, `REV-A1-U01-L01-01`) son estables y nunca se reutilizan para otro concepto.
- **Versionado inmutable (`T-04`, `T-10`):** Publicar crea una fila inmutable en `lesson_versions` / `exercise_versions` con `content_version = N` y `status = 'published'`. Corregir crea `N + 1` y marca `N` como `'retired'`. Toda fila de `exercise_attempts`, `lesson_progress` y `assessment_attempts` conserva `content_version`.

### 3.2 Contrato de seguridad: separación estricta de claves de respuesta (NO NEGOCIABLE)

Cada archivo `pilot_*.json` separa físicamente dos mundos:

1. **Payload apto para el navegador del estudiante (lectura autenticada tras desbloqueo):**
   - `unit` (metadatos, objetivos, `unit_vocabulary_bank`)
   - `lessons[]` (secciones, explicaciones, ejemplos, diálogos, lecturas, enunciados y opciones de `exercises[]`, `production`, `lesson_review`)
   - `unit_assessment` (`blueprint`, `reading_stimulus`, `items[]`, `guided_productive_task`)
   - **Verificado automáticamente:** contiene **0** claves (`correct_option_id`, `expected_answer`, `accepted_answers`, `expected_pairs`, `expected_token_order`).
2. **Payload exclusivo de servidor (`server_only_answer_keys`):**
   - Diccionario indexado por `exercise_id` (`40` claves por unidad piloto).
   - **Requisito obligatorio en BD (`T-04` / `T-05`):** Insertar en una tabla dedicada (ej. `exercise_answer_keys` o columna/tabla restringida) con **RLS denegando `SELECT` al rol `learner`**. La validación ocurre exclusivamente vía función SQL/RPC (`SECURITY DEFINER` con validación de `auth.uid()` y permisos mínimos) o Edge Function.
   - **Qué devuelve el servidor tras `submit_exercise_attempt`:** `{ is_correct, outcome, score, feedback_es, explanation_es, example_en, correct_answer_display }` — nunca el diccionario completo por adelantado.

### 3.3 Tipos de ejercicios y reglas de validación determinista (`T-05` y Fase 2)

#### A. Tipos activos en el Vertical Slice (`A1-U01-L01` — `mvp_slice_compatible: true`)

| Tipo (`type`) | Payload enviado al cliente | Payload que envía el cliente al servidor | Lógica de validación en servidor |
|---|---|---|---|
| `multiple_choice` | `prompt`, `instruction_es`, `options: [{id, text}]` | `{ selected_option_id: string }` | Coincidencia exacta `selected_option_id === key.correct_option_id`. Si falla, devolver `key.feedback_by_distractor[selected_option_id] ?? key.feedback_incorrect_es`. |
| `fill_in_the_blank` | `prompt`, `stimulus`, `input_hint_es` | `{ text: string }` | Normalizar `text` con `key.normalization_rules` y comparar contra `key.accepted_answers[]` (normalizados igual). Si falla, buscar coincidencia en `key.common_error_feedback[normalized]` antes de caer en `key.feedback_incorrect_es`. |
| `word_ordering` | `prompt`, `tokens: string[]` | `{ ordered_tokens: string[] }` | Unir `ordered_tokens.join(" ")` (y verificar que contiene exactamente el mismo multiset que `tokens`), normalizar según `key.normalization_rules` y comparar contra `key.accepted_answers[]`. |

#### B. Tipos preparados en los JSON piloto para Fase 2

| Tipo (`type`) | Validación esperada en servidor |
|---|---|
| `reading_comprehension` / `true_false` | Idéntica a `multiple_choice` (`selected_option_id === key.correct_option_id`), con `evidence_span` opcional en el feedback post-envío. |
| `matching` | Comparar mapa `{ [left_id]: right_id }` contra `key.expected_pairs` (crédito total o parcial solo si se configura explícitamente). |
| `sentence_transformation` / `short_answer` | Idéntica a `fill_in_the_blank` usando `key.normalization_rules` y `key.accepted_answers[]`. |
| `production` (`guided_writing` / oral) | **NO se califica automáticamente en MVP (`grading_mode: "self_assessed_no_automated_ai_scoring"`).** Mostrar `task_es`, `required_elements_es`, guardar borrador/checks de `self_assessment_checklist_es` o `rubric_self_assessment` y revelar `model_response_en` / `model_response_es` tras envío o confirmación del estudiante. |

### 3.4 Pipeline conservador de normalización de respuestas (`T-05`)

Implementar exactamente en este orden (alineado con `docs/spec/05 §4`) respetando los booleanos de `key.normalization_rules`:

1. `unicode_nfc: true` → `input.normalize("NFC")`.
2. `trim_whitespace: true` → eliminar espacios al inicio y final.
3. `collapse_internal_whitespace: true` → reemplazar `\s+` por un solo espacio `" "`.
4. `normalize_typographic_apostrophe: true` → reemplazar `’` (`U+2019`), `‘` (`U+2018`) y `` ` `` por `'` (`U+0027`).
5. `strip_terminal_punctuation: true` → eliminar `.`, `!`, `?` únicamente al final de la cadena (nunca dentro ni cuando la puntuación sea el objetivo).
6. `case_insensitive: true` → convertir a minúsculas (`toLowerCase()`).

> **Prohibido:** usar coincidencia difusa (*fuzzy matching* / Levenshtein) que acepte errores gramaticales reales (por ejemplo, aceptar `"is"` donde se exige `"isn't"` o `"a"` donde se exige `"an"`). Guardar siempre `raw_response` y `normalized_response` en `exercise_attempts` para auditoría del piloto.

### 3.5 Reglas de progreso, desbloqueo y *Smart Review* determinista (`T-08`, `T-09`)

1. **Separación progreso vs. dominio:** Completar una lección exige completar sus secciones interactivas requeridas (`practice` enviados + `production` marcada como revisada + `lesson_review`), **no** basta con hacer scroll pasivo.
2. **Desbloqueo secuencial:**
   - Primera lección del nivel de entrada desbloqueada (`A1-U01-L01` en el *Vertical Slice*).
   - `L02`..`L05` se desbloquean al completar la lección anterior en `prerequisites[]`.
   - `unit_assessment` se desbloquea al completar `L01`–`L05`.
   - Siguiente unidad (`U02`) se desbloquea al alcanzar el umbral configurable de `unit_assessment` (`pass_threshold_percent = 80`, almacenado como configuración de unidad, nunca hardcodeado en UI).
   - Lecciones completadas permanecen siempre accesibles para repaso; un intento fallido **nunca** borra progreso previo.
3. ***Smart Review* determinista (`T-09` — sin IA):**
   - Al completar una lección, sembrar los `smart_review_seed_items[]` en `user_review_schedule` y añadir automáticamente cualquier `exercise_id` respondido incorrectamente (`due_at = now() + 1 day` o siguiente sesión).
   - Intervalos iniciales configurables (`docs/spec/06 §5`): error → `1 día`; 1 acierto tras error → `1 día`; 2 aciertos consecutivos → `3 días`; 3 aciertos → `7 días`; ≥ 4 aciertos → `14–30 días`.

### 3.6 Accesibilidad, localización y multimedia diferida (`T-07`)

- **UI en español neutro:** Todos los textos de interfaz viven en `src/i18n/es.ts` (o módulos i18n); el contenido académico llega exclusivamente desde BD/JSON.
- **Accesibilidad (meta WCAG 2.2 AA):**
  - `word_ordering` debe poder operarse **100 % con teclado** (botones seleccionables/reordenables, nunca solo *drag-and-drop* con ratón).
  - Retroalimentación correcta/incorrecta debe combinar **icono + etiqueta textual + color** (nunca solo color verde/rojo).
  - En secciones `listening` con `asset_status: "deferred_in_vertical_slice"`, renderizar el bloque en modo lectura en voz alta usando `fallback_note_es`, `transcript_en` y `pronunciation_reading_cue_es` sin mostrar reproductores rotos ni errores de carga.
- **No inventar métricas engañosas:** Nunca mostrar barras de "% de dominio CEFR" basadas únicamente en lecciones leídas; distinguir claramente *lecciones completadas* de *ítems repasados / evaluaciones aprobadas*.
