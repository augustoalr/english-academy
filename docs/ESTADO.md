# ESTADO del proyecto — English Academy

Última actualización: 2026-12-30 13:50 (+04:00) por Manager
Nivel de riesgo del proyecto: 2 · Modo profesor: SÍ · Modo subagentes automático: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- **Fase 7 (`v0.7.0`) validada `PASÓ` por Augusto** en `https://english-academy-9xa.pages.dev` (etiqueta SemVer `v0.7.0` pendiente de autorización explícita).
- **Fase 8 (`v0.8.0` — Opción A: Cloudflare R2 + terceras unidades `A1-U03`, `A2-U03`, `B1-U03`) en recta final:**
  - **`T-38` ✅ (`2181deb`)**, **`T-39` ✅ (`17ccfba`)**, **`T-40` ✅ (`09ae67e`)** y **`T-41` `[DELICADA]` ✅ (`65b74cb`, PR #110, Revisor `APROBADO` a la 1.ª ronda, desplegada `DEPLOY OK` en Supabase `english-academy-dev`: 9 unidades / 45 lecciones / 270 ejercicios / 81 repasos / 9 evaluaciones, 0 alertas nuevas; `41 / 41` CI verde a la primera).**
  - En ejecución: **`T-42`** (generación incremental de audios MP3 neurales Kokoro-82M para `U03`, subida a Cloudflare R2 y cierre documental `v0.8.0`).
- Pendiente del humano: Revisar/aprobar legalmente `docs/PRIVACIDAD_Y_TERMINOS.md` antes de abrir a usuarios reales externos.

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
| T-23 Filtros por nivel en Smart Review y cierre `v0.4.0` | Subagente Coder T-23 | `t-23-filtros-repaso-v040` | local | #64 | ✅ Fusionada | 2026-12-28 | `b2e8089` | 1 | 0 | CI verde a la primera; filtros `Todos`/`A1`/`A2`/`B1` en `/review`, cierre documental `v0.4.0`; `v0.4.0` validada (`PASÓ`) y etiquetada |

## Tabla de tareas (Fase 5 — Endurecimiento de evaluación en servidor)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-24 Acierto mínimo (`>= 80 %`) en `complete_lesson` | Subagente Coder T-24 | `t-24-acierto-minimo-leccion` | local | #68 | ✅ Fusionada | 2026-12-29 | `5a00f6d` | 1 | 0 | `[DELICADA]` Prompt `APTO` y PR `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (`DEPLOY OK`, 2 filas históricas intactas, 0 alertas nuevas) |
| T-25 Práctica en bloque, corrección de errores y aviso 2 fallos | Subagente Coder T-25 | `t-25-practica-en-bloque` | local | #71 | ✅ Fusionada | 2026-12-29 | `848f764` | 1 | 0 | CI verde a la primera; `practiceSession.ts` + `PracticeBatchSection.tsx` (0 cambios BD, `PASÓ` validado por Augusto) |
| T-26 Requisito mínimo en Aplicación guiada (`production`) | Subagente Coder T-26 | `t-26-produccion-guiada` | local | #74 | ✅ Fusionada | 2026-12-29 | `a64934e` | 1 | 0 | CI verde a la primera; `evaluateProductionSectionGate`, estado elevado y repaso libre (0 cambios BD, `PASÓ` validado por Augusto) |
| T-27 Bloqueo por nivel + examen de salto de nivel | Subagente Coder T-27 | `t-27-desbloqueo-niveles` | local | #77 | ✅ Fusionada | 2026-12-29 | `90fddff` | 1 | 6 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; aplicada en `english-academy-dev` (`DEPLOY OK`, `PASÓ` validado por Augusto) |

## Tabla de tareas (Fase 5 — Audio accesible en lecciones y cierre `v0.5.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-28 Motor de audio (`speechAudioService`) y reproductor en lecciones | Subagente Coder T-28 | `t-28-audio-lecciones` | local | #80 | ✅ Fusionada | 2026-12-29 | `416eb2d` | 1 | 0 | CI verde a la primera; `speechAudio.ts`, `speechAudioService.ts` y `<LessonAudioPlayer>` en `listening`/`dialogue`/`reading` (`$0`, 0 cambios BD) |
| T-29 Pronunciación US/UK en vocabulario y ejemplos | Subagente Coder T-29 | `t-29-audio-vocabulario` | local | #82 | ✅ Fusionada | 2026-12-29 | `3bafe8b` | 1 | 0 | CI verde a la primera; `<SpeakButton>` US/UK + `onCancel` en lecciones, unidad y `/vocabulary` (`$0`, 0 cambios BD) |
| T-30 Cierre documental `v0.5.0` (`T-24`–`T-29`) | Subagente Coder T-30 | `t-30-cierre-v050` | local | #84 | ✅ Fusionada | 2026-12-29 | `ac9f163` | 1 | 0 | CI verde a la primera; `CHANGELOG.md` `v0.5.0`, `docs/PRUEBAS.md` y `releaseDocs.test.ts` (pendiente validación `PASÓ` y autorización de etiqueta `v0.5.0`) |

## Tabla de tareas (Fase 6 — Audio neural natural `$0` Kokoro-82M y cobertura total `v0.6.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-31 Corpus MP3 neurales US/UK (`Kokoro-82M`) y manifiesto | Subagente Coder T-31 | `t-31-audio-neural-corpus` | local | #87 | ✅ Fusionada | 2026-12-29 | `2414a8d` | 1 | 0 | CI verde a la primera; **558 MP3** (`11.10 MB`) US/UK + 2 voces diálogos, paridad 1:1 en `neuralAudioManifest.test.ts` |
| T-32 Motor híbrido `speechAudioService` (MP3 + Web Speech) y CSP | Subagente Coder T-32 | `t-32-motor-audio-hibrido` | local | #89 | ✅ Fusionada | 2026-12-29 | `ad9e62b` | 1 | 0 | CI verde a la primera; motor híbrido MP3 neural + Web Speech, voces alternas y `media-src 'self'` + `/audio/*` inmutable |
| T-33 Cobertura 100 % inglés (ejercicios, `/review`, evaluación) y `v0.6.0` | Subagente Coder T-33 | `t-33-cobertura-audio-v060` | local | #91 | ✅ Fusionada | 2026-12-29 | `1336637` | 1 | 0 | CI verde a la primera; `<SpeakButton>` y `<LessonAudioPlayer>` en todo inglés + cierre documental; `v0.6.0` validada (`PASÓ`) y etiquetada |

## Tabla de tareas (Fase 7 — Ampliación curricular `A1-U02`, `A2-U02`, `B1-U02` y `unit_prerequisites` `v0.7.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-34 Paquete `A1-U02` (*Información personal*) + validador JSON | Subagente Coder T-34 | `t-34-paquete-a1-u02` | local | #95 | ✅ Fusionada | 2026-12-30 | `d54cb81` | 1 | 0 | CI verde a la primera; `pilot_A1_U02.json` (5 lecciones, 16 vocablos US/UK, 40 claves aisladas) + `curriculumPackages.test.ts` (24 tests) |
| T-35 Paquetes `A2-U02` (*Viajes*) y `B1-U02` (*Futuro*) | Subagente Coder T-35 | `t-35-paquetes-a2-b1-u02` | local | #97 | ✅ Fusionada | 2026-12-30 | `9a3d821` | 1 | 0 | CI verde a la primera; `pilot_A2_U02.json` + `pilot_B1_U02.json` (10 lecciones, 80 claves aisladas, `40 / 40` tests en `curriculumPackages.test.ts`) |
| T-36 Semilla BD `U02` (A1–B1) + `unit_prerequisites` `[DELICADA]` | Subagente Coder T-36 | `t-36-semilla-u02-unit-unlock` | local | #99 | ✅ Fusionada | 2026-12-30 | `ba43e47` | 1 | 4 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; desplegada en `english-academy-dev` (`DEPLOY OK`, 6 unidades / 30 lecciones / 180 ejercicios, 0 alertas seguridad nuevas) |
| T-37 Audios MP3 neurales (`Kokoro-82M`) `U02` y cierre `v0.7.0` | Subagente Coder T-37 | `t-37-audio-u02-cierre-v070` | local | #101 | ✅ Fusionada | 2026-12-30 | `5c08bdd` | 1 | 0 | CI verde a la primera; **609 nuevos MP3** (**1,167 totales**, `24.53 MB`, 0 huérfanos) + cierre documental `v0.7.0` (validada `PASÓ` por Augusto) |

## Tabla de tareas (Fase 8 — Audio CDN en Cloudflare R2 + terceras unidades `A1-U03`, `A2-U03`, `B1-U03` `v0.8.0`)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-38 Migración de audios neurales a Cloudflare R2 y limpieza de Git | Subagente Coder T-38 | `t-38-audio-r2-cdn` | local | #104 | ✅ Fusionada | 2026-12-30 | `2181deb` | 1 | 0 | CI verde a la primera; `VITE_AUDIO_BASE_URL` validada, CSP `media-src` R2 exacto y 1,167 MP3 (24.53 MB) eliminados de Git |
| T-39 Paquete `A1-U03` (*Familia y relaciones*) | Subagente Coder T-39 | `t-39-paquete-a1-u03` | local | #106 | ✅ Fusionada | 2026-12-30 | `17ccfba` | 1 | 0 | CI verde a la primera; `pilot_A1_U03.json` (5 lecciones, 16 vocablos con 4 UK limpias, 40 claves aisladas, `48 / 48` tests) |
| T-40 Paquetes `A2-U03` (*Salud y estilo de vida*) y `B1-U03` (*Trabajo y trayectoria*) | Subagente Coder T-40 | `t-40-paquetes-a2-b1-u03` | local | #108 | ✅ Fusionada | 2026-12-30 | `09ae67e` | 1 | 0 | CI verde a la primera; `pilot_A2_U03.json` + `pilot_B1_U03.json` (10 lecciones, 80 claves aisladas, `64 / 64` tests en `curriculumPackages.test.ts`) |
| T-41 Semilla BD `U03` (A1–B1) + `unit_prerequisites` / `level_prerequisites` `[DELICADA]` | Subagente Coder T-41 | `t-41-semilla-u03-prerequisites` | local | #110 | ✅ Fusionada | 2026-12-30 | `65b74cb` | 1 | 1 | `[DELICADA]` Revisor `APROBADO` a la 1.ª ronda; desplegada en `english-academy-dev` (`DEPLOY OK`, 9 unidades / 45 lecciones / 270 ejercicios, 0 alertas nuevas) |
| T-42 Audios MP3 neurales `U03` en R2 y cierre documental `v0.8.0` | Subagente Coder T-42 | `t-42-audio-u03-r2-v080` | local | — | 🛠️ En curso | 2026-12-30 | — | 0 | 0 | Generación incremental Kokoro-82M (`--only-new`) + `neuralAudioManifest.ts` + cierre `v0.8.0` |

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
- Lead time medio: ~35 min · Bugs en producción este mes: 0 · CAMBIOS NECESARIOS del Revisor: 14
- CI verde al primer intento: 41 / 41 · Lecciones anotadas: 41
