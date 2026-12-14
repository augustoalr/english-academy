# ARQUITECTURA — English Academy (Vertical Slice)

Última actualización: 2026-12-14
Referencia técnica completa: `docs/spec/07_TECHNICAL_ARCHITECTURE_AND_DATA_MODEL.md`.

## Diagrama

```mermaid
flowchart LR
    U[Estudiante / Admin en navegador móvil o escritorio] --> CF[Cloudflare Pages: React + TS + Vite + Tailwind]
    CF --> WRAP[Wrapper de servicios src/services]
    WRAP --> AUTH[Supabase Auth]
    WRAP --> DB[(Supabase PostgreSQL + RLS)]
    WRAP --> RPC[Supabase RPC / Funciones de servidor: validación y publicación]
    RPC --> DB
```

## Principios arquitectónicos
- **Monolito modular:** sin microservicios ni dependencias innecesarias.
- **Separación estricta de responsabilidades:**
  - `src/ui/` — Componentes visuales "tontos" (tokens de diseño, accesibilidad, estados `loading`/`error`/`empty`/overflow).
  - `src/domain/` — Lógica pura de negocio (tipos, validadores Zod, normalización, planificador determinista de Smart Review).
  - `src/services/` — Wrappers intermedios hacia Supabase Auth/DB/RPC (la UI nunca importa `@supabase/supabase-js` directamente).
  - `src/i18n/` — Todos los textos visibles al usuario en español neutro.
- **Contenido separado del código:** lecciones y ejercicios se almacenan en BD con versiones inmutables; no se hardcodean lecciones dentro de JSX.
- **Evaluación en servidor:** las claves de respuestas (`answer_spec`) nunca viajan al navegador; la corrección corre en servidor/RPC.

## Componentes planificados (Vertical Slice)

| Pieza | Qué hace | Dónde estará |
|---|---|---|
| Interfaz web (`src/ui`) | Pantallas de Auth, Dashboard, Catálogo A1, Lesson Player, 3 Ejercicios, Repaso y Admin | `src/ui/` (desde `T-01`) |
| Dominio puro (`src/domain`) | Esquemas Zod, normalización de respuestas y reglas deterministas de Smart Review | `src/domain/` (desde `T-01`) |
| Servicios (`src/services`) | Wrappers de Supabase Auth, catálogo, intentos, progreso, repaso y publicación | `src/services/` (desde `T-01`) |
| Migraciones y RPC (`supabase/`) | Tablas, índices, políticas RLS y funciones de servidor | `supabase/migrations/` (desde `T-02`) |

## Modelo de datos del Vertical Slice (resumen)

*(El esquema exacto de columnas y restricciones se actualizará aquí al completar `T-02`, `T-04`, `T-05`, `T-08`, `T-09` y `T-10`.)*

| Tabla | Clave | Propósito | Quién puede leer/escribir (RLS) |
|---|---|---|---|
| `profiles` | `id` (ref `auth.users`) | Perfil básico adulto (`+18`, sin fecha de nacimiento) | Solo el dueño (`auth.uid()`); admin solo lectura autorizada |
| `roles` / `user_roles` | `id` / `(user_id, role_id)` | Roles `learner`, `editor`, `reviewer`, `admin` | Lectura propia controlada; escritura prohibida a estudiantes |
| `programs`, `levels`, `units`, `lessons` | `id` | Estructura curricular (`A1`, `A1-U01`, `A1-U01-L01`) | Lectura de publicados para autenticados; escritura solo admin |
| `lesson_versions` | `id` | Contenido estructurado inmutable por versión | Estudiantes solo `status = 'published'`; borradores solo admin |
| `exercises`, `exercise_versions` | `id` | Enunciados y opciones visibles al estudiante | Estudiantes solo publicados (sin claves de respuesta) |
| `exercise_answer_keys` | `exercise_version_id` | Claves `answer_spec` y variantes aceptadas | **0 acceso para estudiantes**; solo servidor/RPC y admin |
| `exercise_attempts` | `id` | Historial de respuestas, puntaje y feedback | Dueño lee los suyos; inserción validada en servidor |
| `lesson_progress` | `(user_id, lesson_id)` | Estado de avance y finalización de lección | Dueño lee lo suyo; cierre validado por servidor (`complete_lesson`) |
| `review_items`, `user_review_schedule` | `id` | Ítems y fechas de Smart Review determinista | Dueño lee/actualiza los suyos vía servidor |
| `audit_logs` | `id` | Registro inmutable de publicaciones y acciones admin | Solo lectura admin; escritura vía servidor |

## Flujos críticos
1. **Registro y acceso (`+18`):** UI → Wrapper Auth → Supabase Auth → trigger crea `profiles` → RLS aísla datos del usuario.
2. **Responder un ejercicio:** UI envía respuesta cruda → RPC `submit_exercise_attempt` lee `exercise_answer_keys` en servidor → normaliza y evalúa → guarda `exercise_attempts` → devuelve resultado + explicación en español (sin filtrar otras claves).
3. **Completar lección y programar repaso:** UI solicita cierre → RPC `complete_lesson` verifica ejercicios enviados → guarda `lesson_progress` → actualiza `user_review_schedule`.
4. **Publicación admin inmutable:** Admin solicita publicar borrador → RPC `publish_lesson_version` verifica rol `admin` → marca versión publicada inmutable → registra `audit_logs`.

## Decisiones registradas
- Ver `docs/adr/0001-stack-y-decisiones-piloto.md`.
