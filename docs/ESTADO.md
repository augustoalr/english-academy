# ESTADO del proyecto — English Academy

Última actualización: 2026-12-28 11:18 (+04:00) por Manager
Nivel de riesgo del proyecto: 2 · Modo profesor: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- Recién fusionada: `T-16` (PR #45, `b5afebc`) — Nuevas secciones (`reading`, `listening` en fallback textual sin `<audio>`), los 5 nuevos tipos de ejercicio accesibles (`MatchingExercise`, `sentence_transformation`, `short_answer`, `reading_comprehension`, `true_false`), evidencia post-acierto y estado bloqueado con prerrequisito en `UnitDetailView` (CI `verify` verde a la 1.ª ronda; desplegado en `https://english-academy-9xa.pages.dev`).
- En curso (Fase 2 — `v0.2.0`): `T-17` (`[DELICADA]`) — Evaluación de unidad `A1-U01-ASSESS` (10 preguntas en servidor + umbral configurable `80 %` + tarea productiva guiada sin IA) y cierre `v0.2.0` (prompt validado `APTO` por el Revisor, guardado en `docs/prompts/T-17.md`, conversación `"T-17 evaluacion-unidad"`, rama `t-17-evaluacion-unidad-v020`).
- Pendiente del humano: Probar `T-16` en vivo (`PASÓ` / `FALLÓ` / `NO PUDE PROBAR`) y revisar/aprobar legalmente `docs/PRIVACIDAD_Y_TERMINOS.md` antes de invitar usuarios reales externos.
- Próximo hito tras `T-17`: cierre completo de Fase 2 (`A1-U01` 5 lecciones + evaluación `A1-U01-ASSESS`), migración en `english-academy-dev` y etiquetado SemVer `v0.2.0` con aprobación de Augusto.

## Tabla de tareas (Vertical Slice — Piloto A1)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-01 Base del proyecto y `verify` | T-01 base | `t-01-base-proyecto` | local | #4 | ✅ Fusionada | 2026-12-14 | `070340b` | 1 | 0 | CI verde a la primera; prueba funcional pendiente |
| T-02 Esquema BD, perfiles, roles y RLS | T-02 esquema-rls | `t-02-esquema-rls` | local | #8 | ✅ Fusionada | 2026-12-15 | `bbffc34` | 1 | 4 | `[DELICADA]` Revisor `APROBADO`; aplicada en `english-academy-dev` (0 alertas seguridad) |
| T-03 Auth cuenta A1 (+18) y rutas protegidas | T-03 auth-rutas | `t-03-auth-rutas` | local | #11 | ✅ Fusionada | 2026-12-15 | `17409e6` | 1 | 4 | `[DELICADA]` Revisor `APROBADO`; prueba funcional pendiente |
| T-04 Currículo versionado y seed `A1-U01-L01` | T-04 curriculo-seed | `t-04-curriculo-seed` | local | #14 | ✅ Fusionada | 2026-12-15 | `3ac103c` | 1 | 4 | `[DELICADA]` Revisor `APROBADO`; aplicada en `english-academy-dev` (0 alertas seguridad) |
| T-05 Validación de 3 ejercicios en servidor | T-05 validacion-servidor | `t-05-validacion-servidor` | local | #17 | ✅ Fusionada | 2026-12-15 | `666c7f5` | 1 | 4 | `[DELICADA]` Revisor `APROBADO`; aplicada en `english-academy-dev` (Security Advisor OK) |
| T-06 Dashboard y catálogo `A1-U01` | T-06 dashboard-catalogo | `t-06-dashboard-catalogo` | local | #19 | ✅ Fusionada | 2026-12-15 | `7d7078e` | 1 | 0 | CI verde a la primera; prueba funcional entregada |
| T-07 Lesson player y 3 ejercicios accesibles | T-07 lesson-player | `t-07-lesson-player` | local | #21 | ✅ Fusionada | 2026-12-17 | `b1a7bf7` | 1 | 0 | CI verde a la primera; prueba funcional entregada |
| T-08 Persistencia de progreso y cierre lección | T-08 progreso-leccion | `t-08-progreso-leccion` | local | #24 | ✅ Fusionada | 2026-12-22 | `e4155a5` | 1 | 0 | `[DELICADA]` Prompt `APTO` y PR `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (Security Advisor OK) |
| T-09 Smart Review determinista (1 ítem) | T-09 smart-review | `t-09-smart-review` | local | #27 | ✅ Fusionada | 2026-12-22 | `eddd341` | 1 | 2 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (Security Advisor OK) |
| T-10 Publicación admin (versión inmutable) | T-10 admin-publicacion | `t-10-admin-publicacion` | local | #30 | ✅ Fusionada | 2026-12-23 | `193a4ea` | 1 | 4 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (Security Advisor OK) |
| T-11 Preparación Cloudflare Pages y `DEPLOY.md` | T-11 deploy-cloudflare | `t-11-deploy-cloudflare` | local | #32 | ✅ Fusionada | 2026-12-23 | `45f1196` | 1 | 0 | CI verde a la primera; `_redirects`, `_headers`, `DEPLOY.md` y guía QA en `PRUEBAS.md` listos |
| T-12 Privacidad/Términos (+18) y `CHANGELOG.md` | T-12 privacidad-changelog | `t-12-privacidad-changelog` | local | #34 | ✅ Fusionada | 2026-12-23 | `efce52a` | 1 | 0 | CI verde a la primera; `/privacy`, `/terms`, `PRIVACIDAD_Y_TERMINOS.md` (borrador) y `CHANGELOG.md` (`v0.1.0`) listos |

## Tabla de tareas (Fase 2 — Unidad `A1-U01` completa + Rediseño visual `v0.2.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-13 Rediseño visual académico y Landing pública | T-13 rediseño-visual | `t-13-rediseno-visual` | local | #37 | ✅ Fusionada | 2026-12-23 | `1579197` | 1 | 0 | CI verde a la primera; portada pública `/`, tokens editoriales, `Icons`, `ProgressBar` y vistas elevadas |
| T-14 Motor servidor 5 nuevos tipos de ejercicio | T-14 motor-ejercicios | `t-14-motor-ejercicios-fase2` | local | #40 | ✅ Fusionada | 2026-12-26 | `1bbe8a9` | 1 | 2 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (Security Advisor OK) |
| T-15 Semilla completa `A1-U01` (`L02`–`L05`) y desbloqueo | T-15 semilla-a1-u01 | `t-15-semilla-a1-u01-desbloqueo` | local | #43 | ✅ Fusionada | 2026-12-26 | `061092b` | 1 | 4 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (5 lecciones, 30 ejercicios, 9 `review_items`, Security Advisor OK) |
| T-16 Nuevas secciones y ejercicios accesibles en UI | T-16 ui-ejercicios-fase2 | `t-16-ui-ejercicios-fase2` | local | #45 | ✅ Fusionada | 2026-12-26 | `b5afebc` | 1 | 0 | CI verde a la primera; 8 tipos en `ExerciseRenderer`, `MatchingExercise` accesible, evidencia post-acierto, `reading`/`listening` y bloqueo visual |
| T-17 Evaluación de unidad `A1-U01-ASSESS` y cierre `v0.2.0` | T-17 evaluacion-unidad | `t-17-evaluacion-unidad-v020` | local | — | 🛠️ En curso | 2026-12-28 | | | | `[DELICADA]` Prompt `APTO` en `docs/prompts/T-17.md` (10 preguntas en servidor + umbral `80 %` + `CHANGELOG.md` `v0.2.0`) |

Estados: ⏳ Pendiente · 🛠️ En curso · 🔍 En revisión · 🔁 Cambios pedidos · ✅ Fusionada · ⛔ Bloqueada

## Pendiente del humano
- [x] Inicializar Git, crear repositorio en GitHub y subir la estructura inicial a `main`.
- [x] Activar la protección de `main` en GitHub (PR obligatorio + check `verify` obligatorio) y verificarla con un PR de prueba que falle.
- [x] Confirmar el proyecto de Supabase (`english-academy-dev`, Postgres 17, activo) y variables públicas en `.env.local`.
- [x] Crear el proyecto en Cloudflare Pages (`https://english-academy-9xa.pages.dev`) y validar la prueba funcional de `v0.1.0` (`PASÓ`).
- [x] Autorizar y publicar el tag SemVer `v0.1.0` en Git.
- [ ] Revisar/aprobar `docs/PRIVACIDAD_Y_TERMINOS.md` (borrador +18) antes de abrir a usuarios reales externos.

## Problemas abiertos conocidos
- Ninguno por ahora (Vertical Slice Piloto A1 `T-01`–`T-12` completado en `main`).

## Documentos pendientes
- Ninguno pendiente del Vertical Slice (`docs/DEPLOY.md`, `docs/PRIVACIDAD_Y_TERMINOS.md` y `CHANGELOG.md` creados y fusionados en `main`).

## Métricas (actualizar al cerrar cada tarea)
- Lead time medio: ~35 min · Bugs en producción este mes: 0 · CAMBIOS NECESARIOS del Revisor: 9
- CI verde al primer intento: 16 / 16 · Lecciones anotadas: 16
