# ESTADO del proyecto — English Academy

Última actualización: 2026-12-28 16:45 (+04:00) por Manager
Nivel de riesgo del proyecto: 2 · Modo profesor: SÍ · Modo subagentes automático: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- **Fase 4 (`v0.4.0`) completada al 100 % en `main` (`T-21`, `T-22`, `T-23` — 23/23 tareas con CI verde al primer intento):**
  - `T-21` (`#60`, `d9bb42b`, `[DELICADA]`): reportes de errores de contenido (`public.content_reports`, RLS, `submit_content_report`, `resolve_content_report`, `<ContentReportPanel>` y triaje en `/admin`) aplicada en `english-academy-dev` (`DEPLOY OK`, 0 alertas nuevas).
  - `T-22` (`#62`, `3db8a0b`): perfil editable del estudiante (`/profile`, `profileService.ts`, actualización inmediata en sesión, 0 cambios BD).
  - `T-23` (`#64`, `b2e8089`): filtros por nivel (`Todos`/`A1`/`A2`/`B1`) en Centro de Repaso (`/review`) + cierre documental `v0.4.0` (`CHANGELOG.md`, `docs/PRIVACIDAD_Y_TERMINOS.md`, `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md`, `releaseDocs.test.ts`).
- Pendiente del humano:
  1. Ejecutar la prueba funcional de `v0.4.0` (`PASÓ` / `FALLÓ`) en `https://english-academy-9xa.pages.dev` y autorizar la etiqueta SemVer `v0.4.0` (`package.json` → `0.4.0`).
  2. Revisar/aprobar legalmente `docs/PRIVACIDAD_Y_TERMINOS.md` antes de abrir a usuarios reales externos.
  3. Decidir el siguiente paso (abrir piloto con adultos reales tras revisión legal vs. Fase 5 de audio/listening o nuevas unidades).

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
| T-17 Evaluación de unidad `A1-U01-ASSESS` y cierre `v0.2.0` | T-17 evaluacion-unidad | `t-17-evaluacion-unidad-v020` | local | #48 | ✅ Fusionada | 2026-12-28 | `d79f1d2` | 1 | 4 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; migración aplicada en `english-academy-dev` (10 ítems, 10 claves aisladas, Security Advisor OK); `v0.2.0` validada (`PASÓ`) y etiquetada |

## Tabla de tareas (Fase 3 — Niveles piloto `A2-U01` y `B1-U01` + Dashboard multi-nivel `v0.3.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-18 Semilla completa `A2-U01` y `B1-U01` + `rubric_self_assessment` | Subagente Coder T-18 | `t-18-semilla-a2-b1-u01` | local | #52 | ✅ Fusionada | 2026-12-28 | `c0af622` | 1 | 0 | `[DELICADA]` Prompt `APTO` y PR `APROBADO` a la 1.ª ronda (subagentes limpios); aplicada y verificada en `english-academy-dev` (3 niveles, 15 lecciones, 90 ejercicios, 27 `review_items`, 3 evaluaciones, Security Advisor OK) |
| T-19 Dashboard y catálogo multi-nivel (`A1`/`A2`/`B1`) + resultados | Subagente Coder T-19 | `t-19-dashboard-multinivel` | local | #54 | ✅ Fusionada | 2026-12-28 | `0992342` | 1 | 0 | CI verde a la primera; selector `A1`/`A2`/`B1`, orden determinista, `RecentAssessmentsCard` y nav dinámico |
| T-20 Banco de vocabulario buscable (`/vocabulary`) y cierre `v0.3.0` | Subagente Coder T-20 | `t-20-vocabulario-cierre-v030` | local | #56 | ✅ Fusionada | 2026-12-28 | `40353f8` | 1 | 0 | CI verde a la primera; ruta `/vocabulary` (47 términos US/UK buscables), `CHANGELOG.md` `v0.3.0`; `v0.3.0` validada (`PASÓ`) y etiquetada |

## Tabla de tareas (Fase 4 — Preparación para piloto real `v0.4.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-21 Reportes de contenido (`content_reports`, RLS, RPC y `/admin`) | Subagente Coder T-21 | `t-21-reportes-contenido` | local | #60 | ✅ Fusionada | 2026-12-28 | `d9bb42b` | 1 | 3 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (`DEPLOY OK`, 0 alertas nuevas) |
| T-22 Perfil editable del estudiante (`/profile`) | Subagente Coder T-22 | `t-22-perfil-estudiante` | local | #62 | ✅ Fusionada | 2026-12-28 | `3db8a0b` | 1 | 0 | CI verde a la primera; `/profile`, `profileService.ts`, actualización inmediata en sesión y 0 cambios BD |
| T-23 Filtros por nivel en Smart Review y cierre `v0.4.0` | Subagente Coder T-23 | `t-23-filtros-repaso-v040` | local | #64 | ✅ Fusionada | 2026-12-28 | `b2e8089` | 1 | 0 | CI verde a la primera; filtros `Todos`/`A1`/`A2`/`B1` en `/review`, cierre documental `v0.4.0` (pendiente UAT `PASÓ` + autorización tag `v0.4.0`) |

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
- Lead time medio: ~35 min · Bugs en producción este mes: 0 · CAMBIOS NECESARIOS del Revisor: 11
- CI verde al primer intento: 23 / 23 · Lecciones anotadas: 23
