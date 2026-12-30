# Changelog

Todos los cambios relevantes de **English Academy** se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto sigue [Semantic Versioning (SemVer)](https://semver.org/lang/es/).

## [Unreleased]

- Próximas fases tras la validación de `v0.8.0` (ampliación de nuevas unidades `U04+`, revisión legal previa a apertura pública y sección extra futura de prácticas con canciones/videos de YouTube).

## [0.8.0] - 2026-12-30

Cierre de la **Fase 8 — Migración de audios a Cloudflare R2, terceras unidades `A1-U03`, `A2-U03` y `B1-U03`, y corpus neural completo en CDN** (ampliación del catálogo publicado a 9 unidades, 45 lecciones, 270 ejercicios, 81 ítems de *Smart Review*, 9 evaluaciones de unidad y 1,706 clips MP3 neurales Kokoro-82M servidos desde Cloudflare R2 con 0 MP3 en Git, progresión encadenada `U01 → U02 → U03` y salto de nivel actualizado a `U03`, manteniendo piloto `+18` sin fecha de nacimiento, sin cobros ni certificación CEFR oficial).

### Added
- **Alojamiento de audios neurales en Cloudflare R2 y limpieza de Git (`T-38`):** soporte configurable mediante `VITE_AUDIO_BASE_URL` y validador seguro `resolveConfiguredNeuralAudioBasePath()` en `src/domain/neuralAudioManifest.ts` (respaldo automático a `'/audio'`), actualización de CSP `media-src` en `public/_headers` para autorizar el bucket público de Cloudflare R2 (`english-academy-audio`), retirada de los 1,167 archivos MP3 (`24.53 MB`) del repositorio Git (`public/audio/*.mp3` ignorado + guarda en `neuralAudioManifest.test.ts`) y salida de `scripts/generate_neural_audio.py` movida fuera del repo (`%TEMP%/english_academy_audio_out`).
- **Paquete curricular completo `A1-U03` (`T-39`):** creación y validación automatizada de `docs/curriculum/pilot_A1_U03.json` (*Family & Relationships* / *Familia y relaciones*: 4 objetivos comunicativos, banco de vocabulario US/UK con variantes `mum`, `gran`, `flatmate`, `neighbour`, 5 lecciones `A1-U03-L01`–`L05`, 30 ejercicios en los 8 tipos soportados, 9 ítems de *Smart Review* y evaluación `A1-U03-ASSESS` con 10 ítems objetivos + tarea productiva guiada autoevaluada).
- **Paquetes curriculares completos `A2-U03` y `B1-U03` (`T-40`):** creación y validación automatizada de `docs/curriculum/pilot_A2_U03.json` (*Health & Lifestyle* / *Salud y estilo de vida*, con variantes UK `chemist`, `surgery`, `plaster`, `paracetamol`) y `docs/curriculum/pilot_B1_U03.json` (*Work & Career* / *Trabajo y carrera profesional*, con variantes UK `CV`, `pay rise`, `annual leave`, `trainee`), aportando 10 lecciones adicionales (`L01`–`L05` por unidad), 60 ejercicios, 18 ítems de *Smart Review* y las evaluaciones `A2-U03-ASSESS` y `B1-U03-ASSESS`.
- **Semillas idempotentes `U03` y prerrequisitos actualizados (`T-41`):** migraciones `20261230000500_seed_a1_u03_full.sql`, `20261230000600_seed_a2_u03_full.sql`, `20261230000700_seed_b1_u03_full.sql` y `20261230000800_u03_unit_and_level_prerequisites.sql` añadiendo las 3 unidades `U03` (15 lecciones, 90 ejercicios/claves, 27 `review_items`, 3 evaluaciones con 30 ítems/claves), 3 nuevos enlaces en `public.unit_prerequisites` (`A1-U03 ← A1-U02-ASSESS`, `A2-U03 ← A2-U02-ASSESS`, `B1-U03 ← B1-U02-ASSESS`) y actualización de `public.level_prerequisites` (`A2 ← A1-U03-ASSESS`, `B1 ← A2-U03-ASSESS`).
- **Audios MP3 neurales `U03` para Cloudflare R2 y modo `--only-new` (`T-42`):** ampliación de `CURRICULUM_FILES` en `scripts/generate_neural_audio.py` a los 9 paquetes (`pilot_A1_U01.json`–`pilot_B1_U03.json`), incorporación de la bandera `--only-new` para sintetizar únicamente clips nuevos fuera del repositorio, generación de los 539 nuevos MP3 neurales de `A1-U03`, `A2-U03` y `B1-U03` (total **1,706 clips únicos** en `src/domain/neuralAudioManifest.ts`, 0 MP3 en Git) y ampliación de `src/domain/neuralAudioManifest.test.ts` (`>= 1706` hashes, frases públicas, turnos `'alt'` y variantes `en-GB` de `U03`).

### Security
- **CSP estricta para R2, aislamiento de claves `U03` y cero binarios/fugas (`T-38`, `T-39`, `T-40`, `T-41`, `T-42`):** `resolveConfiguredNeuralAudioBasePath()` rechaza esquemas/credenciales/queries inseguros degradando a `'/audio'`; `public/_headers` restringe `media-src` exclusivamente a `'self'` y el origen público de R2; las 120 nuevas claves de `A1-U03`, `A2-U03` y `B1-U03` (90 en `exercise_answer_keys` + 30 en `assessment_answer_keys`) mantienen 0 `GRANT` para clientes; `public.submit_level_placement_assessment` valida el prerrequisito actualizado (`A1-U03-ASSESS`/`A2-U03-ASSESS`) en servidor; y `src/domain/neuralAudioManifest.ts` expone únicamente hashes FNV-1a 64-bit con 0 MP3 en Git.

### Documentation
- **Cierre documental de Fase 8 (`T-42`):** actualización de `CHANGELOG.md` (`v0.8.0`), incorporación de la guía de prueba funcional de Fase 8 en `docs/PRUEBAS.md`, actualización del conteo del manifiesto R2 (1,706 clips) y corrección cosmética de título (`*Work & Career*`) en `docs/ARQUITECTURA.md`, y ampliación de `src/test/releaseDocs.test.ts`.

## [0.7.0] - 2026-12-30

Cierre de la **Fase 7 — Segundas unidades `A1-U02`, `A2-U02` y `B1-U02`, bloqueo secuencial entre unidades y audio neural completo** (duplicación del catálogo publicado a 6 unidades, 30 lecciones, 180 ejercicios, 54 ítems de *Smart Review*, 6 evaluaciones de unidad y 1,167 clips MP3 neurales Kokoro-82M servidos desde Cloudflare Pages, con progresión validada entre unidades mediante `unit_prerequisites` e `is_unit_unlocked`, manteniendo piloto `+18` sin fecha de nacimiento, sin cobros ni certificación CEFR oficial).

### Added
- **Paquete curricular completo `A1-U02` (`T-34`):** creación y validación automatizada de `docs/curriculum/pilot_A1_U02.json` (*Personal Information* / *Información personal*: 4 objetivos comunicativos, banco de vocabulario US/UK, 5 lecciones `A1-U02-L01`–`L05`, 30 ejercicios en los 8 tipos soportados, 9 ítems de *Smart Review* y evaluación `A1-U02-ASSESS` con 10 ítems objetivos + tarea productiva guiada autoevaluada).
- **Paquetes curriculares completos `A2-U02` y `B1-U02` (`T-35`):** creación y validación automatizada de `docs/curriculum/pilot_A2_U02.json` (*Travel & Holidays* / *Viajes y vacaciones*) y `docs/curriculum/pilot_B1_U02.json` (*Future Perspectives* / *Perspectivas futuras*), aportando 10 lecciones adicionales (`L01`–`L05` por unidad), 60 ejercicios, 18 ítems de *Smart Review* y las evaluaciones `A2-U02-ASSESS` y `B1-U02-ASSESS`.
- **Semillas idempotentes `U02` y desbloqueo secuencial de unidades (`T-36`):** migraciones `20261230000100_seed_a1_u02_full.sql`, `20261230000200_seed_a2_u02_full.sql`, `20261230000300_seed_b1_u02_full.sql` y `20261230000400_unit_prerequisites_and_unlock.sql` con tabla `public.unit_prerequisites` (`A1-U02 ← A1-U01-ASSESS`, `A2-U02 ← A2-U01-ASSESS`, `B1-U02 ← B1-U01-ASSESS`), función `private.is_unit_unlocked`, actualización de `private.is_lesson_unlocked`, `private.is_unit_assessment_unlocked` y `public.level_prerequisites` (`A2 ← A1-U02-ASSESS`, `B1 ← A2-U02-ASSESS`), más estado **Unidad bloqueada** en `LearnerDashboardView` y `UnitDetailView`.
- **Corpus de audio neural Kokoro-82M ampliado a los 6 paquetes (`T-37`):** ampliación de `CURRICULUM_FILES` en `scripts/generate_neural_audio.py` (`pilot_A1_U01.json`–`pilot_B1_U02.json`), generación incremental de 609 nuevos clips MP3 en `public/audio/` (total **1,167 MP3 válidos**, **24.53 MB**, 0 huérfanos, incluyendo voces `en-US` default/alt y variantes `en-GB` de `U02`), regeneración del manifiesto estático `src/domain/neuralAudioManifest.ts` y ampliación de `src/domain/neuralAudioManifest.test.ts` (`>= 950` clips, tope 40 MB y resolución de frases, diálogos `'alt'` y variantes UK de `A1-U02`, `A2-U02` y `B1-U02`).

### Security
- **Aislamiento de claves, RLS de prerrequisitos de unidad y cero fugas en audio (`T-34`, `T-35`, `T-36`, `T-37`):** las 120 nuevas claves de `A1-U02`, `A2-U02` y `B1-U02` (90 en `exercise_answer_keys` + 30 en `assessment_answer_keys`) mantienen 0 `GRANT` para clientes; `public.unit_prerequisites` aplica mínimo privilegio (`SELECT` solo a `authenticated`, 0 acceso `anon`, 0 escritura directa) y política RLS `unit_prerequisites_select_published_or_admin`, con desbloqueo obligatorio verificado en servidor (`private.is_unit_unlocked`); `scripts/generate_neural_audio.py` descarta explícitamente `server_only_answer_keys` y `src/domain/neuralAudioManifest.ts` expone únicamente hashes FNV-1a 64-bit sin textos ni claves.

### Documentation
- **Cierre documental de Fase 7 (`T-37`):** actualización de `CHANGELOG.md` (`v0.7.0`), incorporación de la guía de prueba funcional de Fase 7 en `docs/PRUEBAS.md`, actualización del conteo del corpus de audio neural en `docs/ARQUITECTURA.md` y ampliación de las pruebas automatizadas de documentación de release en `src/test/releaseDocs.test.ts`.

## [0.6.0] - 2026-12-29

Cierre de la **Fase 6 — Audio neural natural `$0` (Kokoro-82M) y cobertura del 100 % del inglés** (558 clips MP3 pre-generados servidos desde Cloudflare Pages con caché inmutable, motor híbrido MP3 neural + respaldo automático Web Speech API, voces alternas por hablante y controles de audio accesibles en práctica, `/review`, evaluaciones de unidad, títulos, objetivos, glosarios y respuestas modelo, manteniendo piloto `+18` sin fecha de nacimiento, sin cobros ni certificación CEFR oficial).

### Added
- **Corpus estático de 558 MP3 neurales Kokoro-82M y manifiesto por hash (`T-31`):** script reproducible de generación offline (`scripts/generate_neural_audio.py`) y manifiesto público `src/domain/neuralAudioManifest.ts` (`NEURAL_AUDIO_CLIP_IDS`, `resolveNeuralAudioUrl`) indexado por hash determinista FNV-1a 64-bit (`computeSpeechAudioClipId`) que cubre el 100 % de los textos públicos en inglés de `A1-U01`, `A2-U01` y `B1-U01` (vocabulario US `af_heart` y UK `bf_emma`, diálogos/escuchas con voz alterna `am_michael`, lecturas, títulos, objetivos, glosarios, opciones/enunciados de ejercicios y respuestas modelo), sin leer jamás `server_only_answer_keys`.
- **Motor híbrido MP3 neural + respaldo automático Web Speech (`T-32`):** ampliación de `src/domain/speechAudio.ts` (`SpeechVoiceVariant`, `resolveSpeakerVoiceVariant`) y actualización de `src/services/speechAudioService.ts` para reproducir primero el MP3 neural en `public/audio/<hash>.mp3` con control de velocidad (`0.75x`/`1x`/`1.15x`), pausa/reanudación, anti-solapamiento (`sessionToken`) y respaldo transparente a la Web Speech API del navegador cuando falta un MP3 o falla la reproducción, más alternancia automática de voz por hablante en secciones `dialogue` y `listening`.
- **Cobertura del 100 % del inglés en ejercicios, `/review`, evaluaciones y respuestas modelo (`T-33`):** propagación de `speechAudioService` desde `AppShell` hacia `ReviewCenterView` y `UnitAssessmentView`; integración de `<SpeakButton>` en `PracticeBatchSection`, `ExerciseFeedbackPanel` (`example_en` y `correct_answer_display` únicamente cuando `is_correct === true`), `ExerciseRenderer` y sus 4 ejercicios (`MultipleChoiceExercise`, `FillInTheBlankExercise`, `MatchingExercise`, `WordOrderingExercise`), `ReviewCenterView`, `AssessmentItemField`, `GuidedProductiveTaskCard` (`model_answer_en`), `AssessmentResultsPanel` (`example_en` y respuesta esperada solo al acertar), `LessonSectionRenderer` (`reading` título/glosario y `production` respuesta modelo), `UnitDetailView` (títulos y objetivos) y `LessonPlayerView` (título en inglés); además de `<LessonAudioPlayer>` párrafo por párrafo con resaltado activo en la lectura de referencia de `UnitAssessmentView`.

### Security
- **Audio estático 100 % first-party, CSP estricta y cero fugas de respuestas (`T-31`, `T-32`, `T-33`):** `public/_headers` añade `media-src 'self'` (sin habilitar orígenes externos) y caché inmutable para `/audio/*`; `src/domain/neuralAudioManifest.ts` contiene únicamente hashes FNV-1a sin textos ni claves privadas; `<SpeakButton>` nunca se anida dentro de `<label>` para no alterar selecciones de radio y jamás muestra ni enlaza audio de `correct_answer_display` o `evidence_span` en respuestas incorrectas.

### Documentation
- **Cierre documental de Fase 6 (`T-33`):** actualización de `CHANGELOG.md` (`v0.6.0`), guía QA de Fase 6 en `docs/PRUEBAS.md`, actualización de la sección de audio híbrido en `docs/ARQUITECTURA.md` y pruebas automatizadas de documentación de release en `src/test/releaseDocs.test.ts`.

## [0.5.0] - 2026-12-29

Cierre de la **Fase 5 — Endurecimiento pedagógico/evaluativo y audio accesible `$0`** (exigencia de acierto mínimo `>= 80 %` en servidor, práctica en bloque con corrección de errores, puerta mínima en *Aplicación guiada*, bloqueo estricto de niveles con examen de salto y audio sintetizado accesible en lecciones y vocabulario US/UK sin llamadas externas, manteniendo piloto `+18` sin fecha de nacimiento, sin cobros ni certificación CEFR oficial).

### Added
- **Acierto mínimo del `80 %` para completar lecciones (`T-24`):** migración `20261229000100_complete_lesson_min_accuracy_80.sql` que endurece `public.complete_lesson` exigiendo `>= 80 %` de ejercicios obligatorios distintos acertados (`INSUFFICIENT_CORRECT_EXERCISES`) preservando la idempotencia de filas históricas ya completadas, junto con helpers de dominio en `src/domain/lessonProgress.ts`, `hasEverBeenCorrect` en `src/domain/lessonPlayer.ts` y contador de aciertos requeridos en el cierre de `LessonPlayerView`.
- **Práctica de lección en bloque con corrección de errores (`T-25`):** dominio puro `src/domain/practiceSession.ts` y componente `PracticeBatchSection` con un único botón final (**Revisar respuestas** / **Revisar correcciones**), bloqueo de ejercicios acertados para corregir únicamente los errores y aviso empático tras 2 intentos seguidos `< 80 %` con opciones para repasar la explicación o reiniciar la práctica desde cero.
- **Requisito mínimo en pantalla para *Aplicación guiada* (`T-26`):** compuerta pura `evaluateProductionSectionGate` en `src/domain/lessonPlayer.ts` para secciones `production` (`>= 20` caracteres limpios, `>= 4` palabras y `100 %` de casillas de autoevaluación/rúbrica marcadas), conservando borrador y casillas al navegar atrás y manteniendo repaso 100 % libre en lecciones ya completadas.
- **Bloqueo estricto por nivel y examen de salto de nivel (`T-27`):** migración `20261229000200_level_prerequisites_and_placement_rpc.sql` con tabla `public.level_prerequisites` (`A2 ← A1-U01-ASSESS`, `B1 ← A2-U01-ASSESS`), función `private.is_level_unlocked`, helper compartido `private.grade_and_record_unit_assessment`, RPC `public.submit_level_placement_assessment` y flujo `?mode=placement` integrado en el Dashboard (`LevelSelectorBar`, tarjeta **Nivel bloqueado**), `UnitDetailView` y `UnitAssessmentView`.
- **Motor de audio accesible `$0` y reproductor en lecciones (`T-28`):** dominio puro `src/domain/speechAudio.ts`, wrapper agnóstico `src/services/speechAudioService.ts` sobre la Web Speech API del navegador (sin llamadas externas ni elementos `<audio>`) y reproductor accesible `<LessonAudioPlayer>` integrado en `listening` (velocidad sugerida desde `planned_speech_rate_wpm` y botón ocultar/mostrar transcripción), `dialogue` (reproducción completa y por turno) y `reading`.
- **Pronunciación US/UK en vocabulario y ejemplos (`T-29`):** componente reutilizable `<SpeakButton>` y callback `onCancel` en `speechAudioService` para escuchar pronunciación US (`en-US`), UK (`en-GB` cuando exista `uk_form`) y oraciones de ejemplo en lecciones (`vocabulary` y `examples`), `UnitDetailView` y `/vocabulary` (`VocabularyTermCard`), con ocultación limpia en navegadores sin síntesis de voz.

### Security
- **Progresión y evaluación exclusivamente en servidor y audio sin fugas (`T-24`, `T-27`, `T-28`, `T-29`):** `public.complete_lesson` valida `>= 80 %` en servidor; `public.level_prerequisites` opera con RLS de solo lectura publicada (`SELECT` solo a `authenticated`, 0 acceso `anon` y 0 escritura directa); `public.submit_level_placement_assessment` impide saltar directamente de `A1` a `B1` (`LEVEL_LOCKED`) y exige elegibilidad publicada (`PLACEMENT_NOT_AVAILABLE`); se preserva 0 exposición de claves de respuestas y el motor de audio funciona 100 % local en el navegador sin llamadas externas ni relajación de `Content-Security-Policy`.

### Documentation
- **Cierre documental de Fase 5 (`T-30`):** actualización de `CHANGELOG.md` (`v0.5.0`), guía QA de `T-29` y aclaraciones históricas en `docs/PRUEBAS.md`, revisión de coherencia de `docs/ARQUITECTURA.md` y pruebas automatizadas de documentación de release en `src/test/releaseDocs.test.ts`.

## [0.4.0] - 2026-12-28

Cierre de la **Fase 4 — Calidad del piloto y experiencia del estudiante** (reportes de errores de contenido con triaje en `/admin`, perfil editable del estudiante en `/profile` y filtros multi-nivel `A1`/`A2`/`B1` en el Centro de Repaso `/review`, manteniendo piloto `+18` sin fecha de nacimiento, sin cobros ni certificación CEFR oficial).

### Added
- **Reportes de errores de contenido y triaje administrativo (`T-21`):** migración `20261228000300_content_reports_rls_and_rpcs.sql` con tabla `public.content_reports`, RPCs `public.submit_content_report` y `public.resolve_content_report`, panel accesible `<ContentReportPanel>` integrado en `LessonPlayerView` y `UnitAssessmentView`, y sección de triaje administrativo en `/admin` (`<AdminContentReportsSection>`).
- **Perfil editable del estudiante (`/profile`, `T-22`):** ruta protegida `/profile` (`returnTo=%2Fprofile`) accesible desde la barra de navegación autenticada, dominio puro `src/domain/profile.ts`, servicio `src/services/profileService.ts` reutilizando la política RLS existente `profiles_update_own` (sin migración nueva) y vista `ProfileView` para consultar datos de cuenta (`+18`, sin fecha de nacimiento) y actualizar el nombre visible con sincronización inmediata en sesión.
- **Filtros por nivel en el Centro de Repaso (`/review`, `T-23`):** funciones puras `deriveReviewItemLevelId`, `resolveReviewItemLevelId`, `filterReviewItemsByLevel` y `countReviewItemsByLevel` en `src/domain/smartReview.ts`, población automática de `levelId` en `smartReviewService.ts` sin añadir consultas nuevas a Supabase, barra accesible `ReviewLevelFilterBar` (`Todos`, `A1`, `A2`, `B1` con `aria-pressed` y contadores por nivel), insignias de nivel y unidad en ítems vencidos y próximos, limpieza de estado transitorio al cambiar de filtro y estados vacíos claros con botón **Ver todos los niveles**.

### Security
- **RLS, derivación en servidor y anti-spam en reportes (`T-21`, `T-22`, `T-23`):** `public.content_reports` expone únicamente `SELECT` bajo RLS (`reporter_user_id = auth.uid()` o `private.is_admin()`) con 0 escritura directa para clientes; `submit_content_report` deriva FKs en servidor, exige contenido publicado vigente y aplica límite atómico anti-spam de 20 reportes pendientes mediante `pg_advisory_xact_lock`; `resolve_content_report` restringe el triaje a rol `admin`; `profileService` actualiza únicamente `display_name` del propio usuario y el filtrado de `/review` mantiene el aislamiento sin exponer claves privadas.

### Documentation
- **Cierre documental de Fase 4 (`T-21`–`T-23`):** actualización de `CHANGELOG.md` (`v0.4.0`), `docs/PRIVACIDAD_Y_TERMINOS.md` (inclusión de `public.content_reports` en §2.1 manteniendo intactas las advertencias de borrador `+18`), `docs/ARQUITECTURA.md` (filtrado puro por nivel en Smart Review), `docs/PRUEBAS.md` (guía QA de Fase 4 para reportes, `/profile` y filtros en `/review`) y `src/test/releaseDocs.test.ts`.

## [0.3.0] - 2026-12-28

Cierre de la **Fase 3 — Niveles piloto `A2-U01` y `B1-U01` + Dashboard multi-nivel y banco de vocabulario** (activación completa de `A2-U01` y `B1-U01` con 10 lecciones, 60 ejercicios, 18 ítems de *Smart Review* y evaluaciones `A2-U01-ASSESS` / `B1-U01-ASSESS`, selector multi-nivel en el Dashboard, resultados recientes de evaluaciones y buscador de vocabulario US/UK en `/vocabulary`, manteniendo `+18`, sin cobros ni certificación CEFR oficial).

### Added
- **Semilla completa de `A2-U01` y `B1-U01` + soporte dual `rubric_self_assessment` (`T-18`):** migraciones idempotentes (`20261228000100_seed_a2_u01_full.sql` y `20261228000200_seed_b1_u01_full.sql`) que publican los niveles `A2` y `B1`, unidades `A2-U01` y `B1-U01`, 10 lecciones (`L01`–`L05` por unidad con `L01` abierta de entrada y desbloqueo secuencial intra-unidad), 60 ejercicios con 60 claves aisladas en `exercise_answer_keys`, 18 ítems publicados de *Smart Review* y las evaluaciones `A2-U01-ASSESS` y `B1-U01-ASSESS` (20 ítems + 20 claves aisladas en `assessment_answer_keys`); `ProductionSectionSchema` y `LessonSectionRenderer` soportan `rubric_self_assessment` tanto en formato estructurado como `string[]`.
- **Dashboard multi-nivel `A1`/`A2`/`B1` y resultados recientes de evaluaciones (`T-19`):** ampliación de `catalogService` y `LearnerDashboardView` con selector accesible de nivel publicado (`LevelSelectorBar`), avance honesto por nivel y global, recomendación de siguiente lección adaptada al nivel activo y tarjeta de **Resultados recientes de evaluaciones** (`RecentAssessmentsCard`) consultando `assessment_attempts` filtrado por `user_id` y unidades publicadas.
- **Banco de vocabulario buscable por nivel US/UK (`/vocabulary`, `T-20`):** ruta protegida `/vocabulary` (`returnTo=%2Fvocabulary`) accesible desde la barra de navegación autenticada, dominio puro `vocabularyBank.ts` con búsqueda insensible a tildes/mayúsculas, servicio de solo lectura `vocabularyService.ts` sobre `levels` y `units` publicados con validación `PublicUnitSchema` y vista accesible `VocabularyBankView` con filtros por nivel (`Todos`, `A1`, `A2`, `B1`), prioridad (`Todas`, `Alta`, `Media`, `Baja`), variantes US/UK, pronunciación orientativa, ejemplos bilingües y acceso directo a la unidad de origen.

### Security
- **Aislamiento preservado en multi-nivel y vocabulario (`T-18`, `T-19`, `T-20`):** las 80 nuevas claves de `A2-U01` y `B1-U01` permanecen aisladas en `exercise_answer_keys` y `assessment_answer_keys` con 0 `GRANT` para clientes; `catalogService` filtra explícitamente datos personales por `user_id` y `status = 'published'`; `vocabularyService` verifica `hasForbiddenCurriculumKeys` y `PublicUnitSchema` sin consultar tablas de claves de respuestas.

### Documentation
- **Cierre documental de Fase 3 (`T-18`–`T-20`):** actualización de `CHANGELOG.md` (`v0.3.0`), `docs/ARQUITECTURA.md` (ruta `/vocabulary` y flujo de lectura del banco publicado), `docs/PRUEBAS.md` (guía QA de Fase 3 para multi-nivel, evaluaciones recientes y `/vocabulary`) y `src/test/releaseDocs.test.ts`.

## [0.2.0] - 2026-12-26

Cierre de la **Fase 2 — Unidad `A1-U01` completa + Rediseño visual académico** (5 lecciones `L01`–`L05`, 8 tipos de ejercicios validados en servidor, desbloqueo secuencial, banco de *Smart Review* completo y evaluación de unidad `A1-U01-ASSESS` con umbral configurable del `80 %`, sin cobros ni certificación CEFR oficial).

### Added
- **Rediseño visual académico y portada pública (`T-13`):** portada pública honesta en `/` para visitantes sin sesión, iconografía SVG semántica, barras `<progress>` de contenido completado y refinamiento tipográfico/editorial mobile-first sobre `tokens.css` y `styles.css`.
- **Motor de servidor para 8 tipos de ejercicios (`T-14`):** ampliación de `exercise_versions` y `submit_exercise_attempt` (con delegación en `submit_review_attempt`) para `matching` (1-a-1 sin coerción), `sentence_transformation`, `short_answer`, `reading_comprehension` y `true_false`, devolviendo `evidence_span_display` únicamente tras acierto.
- **Unidad `A1-U01` completa y desbloqueo secuencial (`T-15`):** semilla idempotente de `A1-U01-L02` a `A1-U01-L05` (30 ejercicios totales, 30 claves aisladas y 9 ítems publicados de *Smart Review*), tabla `lesson_prerequisites` y función `private.is_lesson_unlocked` con invariante de repaso permanente.
- **Ejercicios accesibles y secciones `reading`/`listening` en UI (`T-16`):** componentes accesibles por teclado `MatchingExercise` (sin drag-and-drop), `TextTransformExercise`, `ChoiceReadingExercise` con `EvidenceSpanCallout` post-acierto, tarjetas de lectura y escucha guiada (modo lectura con transcripción) y estado bloqueado en catálogo/Lesson Player.
- **Evaluación de unidad `A1-U01-ASSESS` (`T-17`):** tablas versionadas e inmutables `unit_assessments`, `assessment_versions`, `assessment_items`, `assessment_answer_keys` y `assessment_attempts`, RPC atómica `submit_unit_assessment`, desbloqueo `private.is_unit_assessment_unlocked` con invariante de repetición, ruta protegida `/units/:unitId/assessment`, desglose de resultados con historial de intentos y tarea productiva guiada autoevaluada (`A1-U01-ASSESS-PROD`, `scored_automatically: false`).

### Security
- **Ampliación anti-fuga a 11 claves privadas (`T-14`, `T-17`):** incorporación de `evidence_span` en las restricciones `CHECK` recursivas JSONB (incluidas todas las columnas JSONB públicas de evaluación e `item_results`) y en `FORBIDDEN_PUBLIC_CURRICULUM_KEYS`.
- **Aislamiento de `assessment_answer_keys` y control en servidor (`T-17`):** 0 `GRANT` y 0 políticas RLS sobre claves de evaluación (bloqueo `42501` incluso para `admin`), verificación de prerrequisitos `ASSESSMENT_LOCKED` antes de validar respuestas, `pg_advisory_xact_lock` para `attempt_number`, inmutabilidad `BEFORE INSERT/UPDATE/DELETE` y supresión estricta de `correct_answer_display`/`evidence_span_display` en ítems fallados.

### Documentation
- **Actualización técnica y QA de Fase 2 (`T-13`–`T-17`):** actualización de `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md` (recorrido completo de `A1-U01` y `A1-U01-ASSESS`), `docs/PRIVACIDAD_Y_TERMINOS.md` (inclusión de `assessment_attempts`) y `CHANGELOG.md` (`v0.2.0`).

## [0.1.0] - 2026-12-23

Primera versión completa del **Vertical Slice del Piloto A1** (solo adultos `+18`, inglés internacional base estadounidense US con notas británicas UK, sin cobros ni certificación CEFR oficial).

### Added
- **Base modular y sistema de diseño (`T-01`):** aplicación React + TypeScript estricto + Vite + Tailwind CSS v4 con separación de capas (`src/ui/`, `src/domain/`, `src/services/`, `src/i18n/es.ts`), tokens semánticos WCAG 2.2 AA, estados reutilizables (`loading`, `error`, `empty`) y comando `npm run verify`.
- **Autenticación completa `+18` (`T-03`):** flujos de registro, inicio de sesión, cierre de sesión y recuperación de contraseña sobre Supabase Auth PKCE, con confirmación explícita de mayoría de edad `+18` (sin solicitar ni guardar fecha de nacimiento) y rutas protegidas.
- **Catálogo curricular versionado y semilla real (`T-04`):** modelo de `programs`, `levels`, `units`, `lessons`, `lesson_versions`, `exercises` y `exercise_versions` con validación Zod y semilla publicada de la unidad `A1-U01` (*Introductions*) y lección `A1-U01-L01` (*Saludos y presentaciones*).
- **Motor de corrección en servidor (`T-05`):** normalización conservadora y RPC `submit_exercise_attempt` para 3 tipos de ejercicios de texto (opción múltiple, completar espacios y ordenar palabras) con registro append-only en `exercise_attempts` y explicación inmediata en español.
- **Dashboard del estudiante y catálogo `A1-U01` (`T-06`):** panel principal mobile-first con acceso directo a *Continuar aprendiendo*, avance de contenido publicado completado, contador de repasos pendientes y vista detallada de unidad con vocabulario US/UK.
- **Reproductor dinámico de lección (`T-07`):** ciclo pedagógico completo (*Understand → Observe → Practice → Apply → Reflect*) renderizado 100 % desde datos estructurados, con 3 ejercicios accesibles por teclado y autoevaluación guiada sin calificación automática por IA.
- **Persistencia de progreso y finalización validada (`T-08`):** tabla `lesson_progress`, sincronización automática por trigger y RPC idempotente `complete_lesson` que exige haber enviado todos los ejercicios obligatorios antes de marcar la lección como completada.
- **Smart Review determinista (`T-09`):** tablas `review_items` y `user_review_schedule`, planificador determinista (`0 → 1 → 3 → 7 → 14 → 30` días), RPC `submit_review_attempt` y pantalla del Centro de Repaso (`/review`).
- **Publicación administrativa inmutable (`T-10`):** registro `audit_logs` append-only, RPCs `create_lesson_draft_from_published` y `publish_lesson_version` con preservación histórica de intentos/progreso, y panel protegido `/admin`.
- **Despliegue en Cloudflare Pages (`T-11`):** enrutamiento SPA (`public/_redirects`) y cabeceras HTTP de seguridad y caché (`public/_headers`).
- **Vistas legales públicas del piloto (`T-12`):** rutas públicas accesibles `/privacy` y `/terms` (disponibles con y sin sesión) con enlaces visibles en el pie de página y en el formulario de registro.

### Security
- **Perfiles, roles y RLS estricto (`T-02`):** migración inicial de `profiles`, `roles` (`learner`, `editor`, `reviewer`, `admin`) y `user_roles` con aislamiento RLS y suite automatizada de verificación en PGlite (`npm run verify:db`).
- **Protección anti-open-redirect (`T-03`):** saneamiento estricto de `returnTo` y validación de rutas internas en el cliente.
- **Aislamiento total de claves de respuesta (`T-04`, `T-05`):** tabla `exercise_answer_keys` con 0 permisos para clientes, restricciones `CHECK` recursivas en JSONB y regla ESLint bloqueando la importación de archivos de currículo fuente desde `src/`.
- **Inmutabilidad y auditoría administrativa (`T-04`, `T-10`):** triggers de inmutabilidad en versiones publicadas/retiradas y `audit_logs` append-only con verificación de rol `admin` exclusivamente en servidor (`private.is_admin()`).
- **Cabeceras de seguridad en producción (`T-11`):** `Content-Security-Policy` sin `unsafe-inline`/`unsafe-eval` en `script-src`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS.

### Documentation
- **Guía de despliegue y QA (`T-11`):** creación de `docs/DEPLOY.md` (entornos local/preview/prod, Cloudflare Pages, Supabase Auth, migraciones, rollback y límites gratuitos) y guía QA completa del Vertical Slice en `docs/PRUEBAS.md`.
- **Borrador legal y registro de cambios (`T-12`):** creación de `docs/PRIVACIDAD_Y_TERMINOS.md` (borrador del piloto `+18`, minimización de datos, sin cobros ni certificación CEFR oficial) y `CHANGELOG.md` (`v0.1.0`).

[Unreleased]: https://github.com/augustoalr/english-academy/compare/v0.8.0...HEAD
[0.8.0]: https://github.com/augustoalr/english-academy/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/augustoalr/english-academy/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/augustoalr/english-academy/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/augustoalr/english-academy/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/augustoalr/english-academy/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/augustoalr/english-academy/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/augustoalr/english-academy/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/augustoalr/english-academy/releases/tag/v0.1.0
