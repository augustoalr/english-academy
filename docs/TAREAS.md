# TAREAS (backlog — Vertical Slice Piloto A1)

Reglas: tareas pequeñas (1–2 días como máximo). Marca `[DELICADA]` si toca BD, auth, seguridad, dinero, migraciones, permisos o validación en servidor.
Baseline técnico y pedagógico completo: `docs/spec/` (`00` al `11`).
Alcance de esta fase: **Vertical Slice A1** (piloto solo adultos `+18`, inglés internacional base `US` con variantes `UK` anotadas, 3 tipos de ejercicios de texto sin audio aún, hosting en Cloudflare Pages).

---

## T-01 — Base del proyecto, tokens de diseño y verificación automática (`verify`)
- Historia de usuario: Como desarrollador/Manager quiero tener la base de la app React + TypeScript + Vite + Tailwind y el comando `verify` funcionando para construir cada pieza con calidad comprobada desde el primer PR.
- Objetivo: Inicializar la aplicación web modular con capas separadas (`ui/`, `domain/`, `services/`, `i18n/`), tokens de diseño según `docs/spec/09_DESIGN_SYSTEM_AND_UX.md`, wrapper mínimo para Supabase y pruebas automatizadas en el check `verify`.
- Criterios de aceptación:
  - [ ] App React + TypeScript estricto + Vite + Tailwind CSS configurada y compilando (`npm run build`).
  - [ ] Tokens de diseño semánticos (paleta académica, tipografía, espaciados) definidos en una capa única sin colores ni tamaños sueltos hardcodeados.
  - [ ] Estructura de carpetas separada por responsabilidades (`src/ui`, `src/domain`, `src/services`, `src/i18n/es.ts`) y wrapper de cliente Supabase leyendo solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
  - [ ] Script `npm run verify` ejecuta lint, typecheck (`tsc --noEmit`), tests unitarios (Vitest) y build, y pasa en verde tanto en local como en el check `verify` de GitHub Actions.
  - [ ] Pantalla base accesible con estados de ejemplo `loading` / `error` / `empty` reutilizables y textos 100 % en `i18n` español.
- Depende de: ninguna
- Marca: —
- Estado: ⏳

## T-02 — Esquema inicial de BD, perfiles, roles y RLS `[DELICADA]`
- Historia de usuario: Como plataforma quiero guardar perfiles y roles en Supabase con reglas de seguridad en la base de datos para que ningún estudiante pueda ver ni alterar datos ajenos ni asignarse permisos de administrador.
- Objetivo: Crear las migraciones SQL iniciales de `profiles`, `roles` (`learner`, `editor`, `reviewer`, `admin`) y `user_roles`, con políticas RLS estrictas y pruebas automatizadas por rol.
- Criterios de aceptación:
  - [ ] Migraciones en `supabase/migrations/` crean `profiles`, `roles`, `user_roles` y trigger de creación automática de perfil al registrarse en `auth.users` (sin columna de fecha de nacimiento en el piloto `+18`).
  - [ ] RLS activado en todas las tablas; un estudiante solo lee y actualiza su propio perfil y **no puede** insertar ni modificar `user_roles`.
  - [ ] Plan de vuelta atrás documentado en la descripción del PR y `docs/ARQUITECTURA.md` actualizado con el esquema real.
  - [ ] Pruebas automatizadas verifican acceso permitido y acceso denegado (estudiante A vs. estudiante B vs. intento de auto-asignación de rol admin).
  - [ ] CI `verify` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-01
- Marca: `[DELICADA]`
- Estado: ⏳

## T-03 — Autenticación de cuenta A1 (+18) y rutas protegidas `[DELICADA]`
- Historia de usuario: Como estudiante adulto quiero crear mi cuenta, iniciar sesión, cerrar sesión y recuperar mi contraseña para acceder de forma segura a mi curso A1.
- Objetivo: Implementar el flujo completo de autenticación con Supabase Auth detrás del wrapper de servicios, con confirmación de mayoría de edad `+18` (sin almacenar fecha de nacimiento) y rutas protegidas.
- Criterios de aceptación:
  - [ ] Registro, inicio de sesión, cierre de sesión y recuperación de contraseña funcionando contra Supabase Auth real (sin datos mock en producción).
  - [ ] El registro exige aceptar confirmación de mayoría de edad (`+18`) y no solicita fecha de nacimiento ni datos innecesarios (`docs/spec/08`).
  - [ ] Las rutas privadas redirigen a inicio de sesión si no hay sesión válida; los estados de carga y error muestran mensajes claros en español (`i18n`), nunca códigos técnicos crudos.
  - [ ] Tests cubren validación de formularios, protección de rutas y wrapper de autenticación.
  - [ ] CI `verify` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-02
- Marca: `[DELICADA]`
- Estado: ⏳

## T-04 — Esquema de currículo, versiones inmutables y semilla de `A1-U01-L01` `[DELICADA]`
- Historia de usuario: Como academia quiero almacenar niveles, unidades, lecciones versionadas y ejercicios en formato estructurado para separar el contenido del código y mantener intacto el historial del estudiante.
- Objetivo: Crear migraciones del catálogo (`programs`, `levels`, `units`, `lessons`, `lesson_versions`, `exercises`, `exercise_versions`) aislando las claves de respuestas en una tabla/capa inaccesible al cliente por RLS, con validación Zod y semilla de la unidad `A1-U01` y lección `A1-U01-L01`.
- Criterios de aceptación:
  - [ ] Migraciones crean las tablas del catálogo y `exercise_answer_keys` (o equivalente aislado) donde el rol estudiante tiene **0 permisos de lectura** (ni SELECT ni exposición en vistas públicas).
  - [ ] Restricción de inmutabilidad en versiones publicadas (`status = 'published'` no se sobrescribe; editar crea nueva versión).
  - [ ] Esquema Zod valida la estructura de lección (`A1-U01-L01`: *Saludos y presentaciones*, inglés internacional base US con nota UK) y sus 3 ejercicios (opción múltiple, completar espacios, ordenar palabras).
  - [ ] Tests de RLS y consulta verifican que un estudiante autenticado recibe el enunciado/opciones de `A1-U01-L01`, **nunca** `answer_spec` ni borradores (`draft`).
  - [ ] CI `verify` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-02
- Marca: `[DELICADA]`
- Estado: ⏳

## T-05 — Motor de normalización y validación de respuestas en servidor (3 tipos) `[DELICADA]`
- Historia de usuario: Como estudiante quiero enviar mis respuestas y recibir corrección inmediata con explicación clara en español sin que las respuestas correctas queden expuestas en el navegador.
- Objetivo: Implementar la normalización conservadora (`docs/spec/05` §4) y la función/RPC de servidor `submit_exercise_attempt` para opción múltiple, completar espacios y ordenar palabras, registrando cada intento en `exercise_attempts`.
- Criterios de aceptación:
  - [ ] Migración crea `exercise_attempts` (con RLS por `auth.uid()`, nunca confiando en un `user_id` enviado por el cliente) y la operación en servidor `submit_exercise_attempt`.
  - [ ] Normalización conservadora implementada y testeada: NFC, trim, espacios internos, mayúsculas/minúsculas según ejercicio, apóstrofos tipográficos y variantes curadas (sin aceptar errores gramaticales).
  - [ ] La respuesta del servidor devuelve resultado (`correct` / `incorrect`), explicación en español, ejemplo en inglés y etiquetas de repaso, sin filtrar claves de otros ejercicios.
  - [ ] Tests unitarios y de integración cubren casos felices, variantes aceptadas, errores comunes y rechazo de acceso no autorizado.
  - [ ] CI `verify` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-04
- Marca: `[DELICADA]`
- Estado: ⏳

## T-06 — Dashboard del estudiante y catálogo de `A1-U01`
- Historia de usuario: Como estudiante A1 quiero ver mi panel principal y la unidad `A1-U01` con sus objetivos para saber exactamente qué lección continuar.
- Objetivo: Construir el Dashboard del estudiante y la vista de unidad `A1-U01` siguiendo `docs/spec/09_DESIGN_SYSTEM_AND_UX.md` (sobrio, académico, mobile-first).
- Criterios de aceptación:
  - [ ] Dashboard prioriza: botón "Continuar aprendiendo" (`A1-U01-L01`), nivel/unidad actual, contador de repasos pendientes y avance etiquetado como contenido completado (sin barras engañosas de dominio CEFR).
  - [ ] Vista de unidad `A1-U01` lista objetivos comunicativos y estado de `A1-U01-L01` desde Supabase real (sin datos mock en producción).
  - [ ] Navegable con teclado, sin scroll horizontal en móvil (360 px), con estados `loading`, `error` y `empty`.
  - [ ] Todos los textos visibles provienen de `src/i18n/`.
  - [ ] CI `verify` en verde.
- Depende de: T-03, T-04
- Marca: —
- Estado: ⏳

## T-07 — Reproductor de lección (`A1-U01-L01`) y 3 ejercicios interactivos
- Historia de usuario: Como estudiante A1 quiero estudiar la lección `A1-U01-L01` paso a paso y resolver los 3 tipos de ejercicios con feedback explicativo inmediato en móvil y escritorio.
- Objetivo: Implementar el Lesson Player siguiendo el ciclo *Understand → Observe → Practice → Apply → Reflect* y los 3 componentes accesibles de ejercicio (opción múltiple, completar espacios, ordenar palabras) conectados a `submit_exercise_attempt`.
- Criterios de aceptación:
  - [ ] La lección se renderiza 100 % desde los datos estructurados publicados (ninguna lección hardcodeada en JSX).
  - [ ] Los 3 ejercicios funcionan por teclado (ordenar palabras con selección/botones accesibles sin depender solo de drag-and-drop) y muestran feedback explícito (`Correcto`, `Casi`, `Repasa este punto`) sin depender solo del color.
  - [ ] Ninguna llamada de red ni bundle del cliente contiene claves de respuestas.
  - [ ] Tests de componentes cubren envío de respuestas, renderizado de feedback y estados de error/carga.
  - [ ] CI `verify` en verde.
- Depende de: T-05, T-06
- Marca: —
- Estado: ⏳

## T-08 — Persistencia de progreso y finalización de lección `[DELICADA]`
- Historia de usuario: Como estudiante quiero que mi progreso y la finalización de `A1-U01-L01` queden guardados para no perder mi avance al cerrar sesión o cambiar de dispositivo.
- Objetivo: Crear la migración de `lesson_progress` con RLS y la operación idempotente `complete_lesson` en servidor que valida que los ejercicios obligatorios fueron enviados (nunca solo scroll pasivo).
- Criterios de aceptación:
  - [ ] Migración crea `lesson_progress` con RLS estricto (solo lectura/escritura vía servidor para el propio `auth.uid()`).
  - [ ] `complete_lesson` es idempotente y rechaza marcar completa una lección si faltan ejercicios obligatorios enviados.
  - [ ] El progreso persiste tras cerrar sesión y volver a entrar, y el Dashboard refleja `A1-U01-L01` completada manteniendo acceso para repasar.
  - [ ] Tests verifican idempotencia, rechazo de finalización prematura y aislamiento entre usuarios.
  - [ ] CI `verify` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-05, T-07
- Marca: `[DELICADA]`
- Estado: ⏳

## T-09 — Smart Review determinista (1 ítem programado) `[DELICADA]`
- Historia de usuario: Como estudiante quiero que los puntos que practico o fallo aparezcan en mi Centro de Repaso en la fecha correcta para reforzar lo aprendido.
- Objetivo: Implementar el modelo de `review_items` y `user_review_schedule` con reglas deterministas de intervalos (`docs/spec/06` §5) y la pantalla básica del Centro de Repaso.
- Criterios de aceptación:
  - [ ] Migración crea `review_items` y `user_review_schedule` con RLS por dueño y operación en servidor para registrar resultados de repaso.
  - [ ] Reglas deterministas puras y testeadas: error → siguiente sesión / 1 día; acierto tras error → 1 día; 2 aciertos → 3 días; aciertos repetidos → 7 días; dominio estable → 14–30 días.
  - [ ] Al completar `A1-U01-L01` (o fallar un ejercicio), se programa al menos 1 ítem de repaso visible en el Centro de Repaso y contado en el Dashboard.
  - [ ] Tests unitarios del planificador + tests de RLS y CI `verify` en verde + `APROBADO` del Revisor.
- Depende de: T-08
- Marca: `[DELICADA]`
- Estado: ⏳

## T-10 — Flujo mínimo de publicación administrativa (versión inmutable) `[DELICADA]`
- Historia de usuario: Como administrador académico quiero publicar un borrador de lección como versión inmutable y crear nuevas versiones al corregir para mantener la trazabilidad académica.
- Objetivo: Implementar la operación `publish_lesson_version` con verificación de rol `admin` en servidor, registro en `audit_logs` y pantalla mínima de administración protegida.
- Criterios de aceptación:
  - [ ] Migración crea `audit_logs` y la función `publish_lesson_version` que rechaza a cualquier usuario sin rol `admin` en `user_roles` (error de permisos en servidor).
  - [ ] Publicar marca la nueva versión como `published` inmutable y actualiza el puntero actual de la lección sin alterar intentos previos asociados a la versión anterior.
  - [ ] Toda publicación queda registrada en `audit_logs` (quién, qué versión, cuándo).
  - [ ] Tests confirman bloqueo a rol `learner`, publicación exitosa con rol `admin` e integridad histórica.
  - [ ] CI `verify` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-04, T-08
- Marca: `[DELICADA]`
- Estado: ⏳

## T-11 — Despliegue en Cloudflare Pages y creación de `docs/DEPLOY.md`
- Historia de usuario: Como dueño del producto quiero tener la app desplegada en Cloudflare Pages con guía clara de entornos y vuelta atrás para probar el Vertical Slice desde cualquier dispositivo.
- Objetivo: Documentar `docs/DEPLOY.md` (entornos local/preview/prod, migraciones, rollback, backups y límites gratuitos) y verificar el build y las cabeceras de seguridad básicas en Cloudflare Pages.
- Criterios de aceptación:
  - [ ] `docs/DEPLOY.md` creado siguiendo la plantilla del manual, detallando Cloudflare Pages + Supabase y procedimiento de rollback.
  - [ ] Configuración de SPA routing (`_redirects` o equivalente Cloudflare Pages) y cabeceras básicas de seguridad (`_headers`) verificadas.
  - [ ] Prueba funcional completa del Vertical Slice documentada en `docs/PRUEBAS.md` (registro → `A1-U01-L01` → 3 ejercicios → progreso → repaso).
  - [ ] CI `verify` en verde.
- Depende de: T-09, T-10
- Marca: —
- Estado: ⏳

## T-12 — Borrador de Privacidad y Términos (+18) y `CHANGELOG.md` (v0.1.0)
- Historia de usuario: Como dueño del producto quiero contar con el borrador de privacidad/términos para adultos y el registro de cambios `v0.1.0` antes de invitar a los primeros usuarios piloto.
- Objetivo: Crear `docs/PRIVACIDAD_Y_TERMINOS.md` (borrador para aprobación de Augusto y futura revisión legal, reflejando piloto `+18` sin pagos) y `CHANGELOG.md` con el resumen de `v0.1.0`.
- Criterios de aceptación:
  - [x] `docs/PRIVACIDAD_Y_TERMINOS.md` detalla datos mínimos recolectados (correo, nombre opcional, progreso), exclusión de menores en piloto y ausencia de certificación CEFR oficial o cobros todavía.
  - [x] `CHANGELOG.md` creado en formato Keep a Changelog + SemVer documentando el Vertical Slice `v0.1.0`.
  - [x] Enlaces visibles en el pie de página/registro de la app apuntando a privacidad y términos.
  - [x] CI `verify` en verde.
- Depende de: T-11
- Marca: —
- Estado: ✅ (`v0.1.0` etiquetada)

---

# Fase 2 — Unidad `A1-U01` completa + Rediseño visual académico (`v0.2.0`)

Alcance aprobado por Augusto (2026-12-23): elevar la experiencia visual y UX a una plataforma académica moderna, editorial y sobria (`docs/spec/09_DESIGN_SYSTEM_AND_UX.md`), y completar toda la unidad piloto `A1-U01` (`L01`–`L05`, 30 ejercicios, banco de *Smart Review* y evaluación de unidad `A1-U01-ASSESS`) manteniendo `+18`, inglés internacional base US con notas UK, cero APIs de pago y validación 100 % en servidor.

## T-13 — Rediseño visual académico, Landing pública y mejoras de UX (Shell, Dashboard, Unidad y Lección)
- Historia de usuario: Como estudiante adulto quiero entrar a una academia online con diseño moderno, claro y editorial (tanto al visitar la portada sin cuenta como al estudiar mi unidad y lección) para sentir una experiencia seria y fácil de seguir en móvil y escritorio.
- Objetivo: Refinar el sistema de diseño (`tokens.css` y `styles.css`), añadir la portada pública académica en `/` para visitantes sin sesión (manteniendo protegidas todas las rutas privadas), incorporar iconografía SVG semántica sin dependencias extra y barras de progreso honestas (`<progress>`), y elevar visualmente `AppShell`, `LearnerDashboardView`, `UnitDetailView`, `LessonPlayerView` y `AuthCardLayout`.
- Criterios de aceptación:
  - [ ] Portada pública académica en `/` para visitantes sin sesión con propuesta de valor honesta (`+18`, sin pagos, sin promesas CEFR oficiales) y accesos a `/register` y `/login`; `/units/*`, `/lessons/*`, `/review` y `/admin` siguen redirigiendo a `/login?returnTo=...`.
  - [ ] Sistema de diseño refinado en `tokens.css` / `styles.css` manteniendo contraste WCAG 2.2 AA, cero colores hardcodeados en TSX, cero dependencias nuevas y soporte `prefers-reduced-motion`.
  - [ ] Navegación, Dashboard, Vista de Unidad (roadmap de lecciones + tarjetas de vocabulario US/UK) y Lesson Player (barra de progreso de secciones + vista móvil sin scroll horizontal a 360 px) actualizados con jerarquía visual editorial y progreso etiquetado honestamente como contenido completado.
  - [ ] `npm run verify` y `npm run verify:db` en verde (actualizando pruebas de `/` anónimo y `docs/DEPLOY.md` smoke test #1).
- Depende de: T-12 (`v0.1.0`)
- Marca: —
- Estado: 🛠️

## T-14 — Motor de servidor para 5 nuevos tipos de ejercicio de `A1-U01` `[DELICADA]`
- Historia de usuario: Como plataforma quiero corregir en el servidor los ejercicios de emparejar (`matching`), transformación de oraciones (`sentence_transformation`), respuesta corta (`short_answer`), comprensión lectora (`reading_comprehension`) y verdadero/falso (`true_false`) para soportar las lecciones `L02`–`L05` sin exponer claves de respuesta.
- Objetivo: Extender las restricciones de esquema, los esquemas Zod (`curriculumSchema.ts`), las RPCs `submit_exercise_attempt` y `submit_review_attempt` (incluyendo validación estricta de pares en `matching` y retorno de `evidence_span` post-envío), y añadir pruebas PGlite de RLS y paridad.
- Depende de: T-13
- Marca: `[DELICADA]`
- Estado: ⏳

## T-15 — Semilla completa de `A1-U01` (`L02`–`L05` + banco de Smart Review) y desbloqueo secuencial `[DELICADA]`
- Historia de usuario: Como estudiante A1 quiero recorrer las 5 lecciones completas de la unidad `A1-U01` en orden progresivo con su banco de *Smart Review* para construir fluidez paso a paso.
- Objetivo: Crear la migración idempotente que siembra `A1-U01-L02` a `A1-U01-L05` (24 ejercicios nuevos, 24 `exercise_answer_keys` aisladas y los `smart_review_seed_items` de cada lección) y aplica desbloqueo secuencial por `prerequisites` en servidor/catálogo sin afectar el progreso previo de `L01`.
- Depende de: T-14
- Marca: `[DELICADA]`
- Estado: ⏳

## T-16 — Nuevas secciones (`reading`, `listening` fallback) y ejercicios accesibles en Lesson Player y Smart Review
- Historia de usuario: Como estudiante A1 quiero resolver todos los nuevos tipos de ejercicio de `L02`–`L05` y leer las secciones de lectura y escucha guiada desde teclado o móvil con feedback claro.
- Objetivo: Implementar `MatchingExercise` (100 % accesible por teclado sin drag-and-drop), `TextTransformExercise` (`sentence_transformation`/`short_answer`), `ChoiceReadingExercise` (`reading_comprehension`/`true_false` con `evidence_span` post-envío), las secciones `reading` y `listening` (modo lectura con transcripción y guía de pronunciación), y el estado de lección bloqueada con prerrequisito en `UnitDetailView`.
- Depende de: T-15
- Marca: —
- Estado: ⏳

## T-17 — Evaluación de unidad `A1-U01-ASSESS` (servidor + UI) y cierre `v0.2.0` `[DELICADA]`
- Historia de usuario: Como estudiante A1 quiero realizar la evaluación final de la unidad `A1-U01` tras completar las 5 lecciones para comprobar mi avance real y recibir retroalimentación detallada.
- Objetivo: Crear migración de `unit_assessments` y `assessment_attempts` con RLS, semilla de `A1-U01-ASSESS` (10 preguntas con umbral configurable `80 %` y tarea productiva guiada sin calificación automática de IA), vista de evaluación y resultados en UI, y actualizar `CHANGELOG.md` para `v0.2.0`.
- Depende de: T-16
- Marca: `[DELICADA]`
- Estado: ✅ (`v0.2.0` etiquetada)

---

# Fase 3 — Niveles piloto `A2-U01` y `B1-U01` + Dashboard multi-nivel (`v0.3.0`)

Alcance aprobado por Augusto (2026-12-28, Opción 1, ejecutada en modo automático con subagentes internos): activar las dos unidades piloto restantes del paquete curricular (`pilot_A2_U01.json` y `pilot_B1_U01.json`) con sus 10 lecciones, 60 ejercicios, 18 ítems de *Smart Review* y 2 evaluaciones de unidad (`A2-U01-ASSESS` y `B1-U01-ASSESS`), elevar el Dashboard y Catálogo a multi-nivel (`A1` / `A2` / `B1`) con resultados recientes de evaluaciones (`docs/spec/06` §7), e incorporar un banco de vocabulario buscable/filtrable por nivel antes de cerrar `v0.3.0`.

## T-18 — Semilla completa de `A2-U01` y `B1-U01` (lecciones, ejercicios, Smart Review y evaluaciones) `[DELICADA]`
- Historia de usuario: Como estudiante adulto de nivel intermedio quiero acceder a las unidades piloto `A2-U01` y `B1-U01` completas (5 lecciones, 30 ejercicios, banco de repaso y evaluación de unidad en cada nivel) con la misma seguridad RLS y calificación en servidor que `A1-U01`.
- Objetivo: Crear la migración idempotente que siembra niveles `A2` y `B1`, unidades `A2-U01` y `B1-U01`, 10 lecciones (`A2-U01-L01..L05`, `B1-U01-L01..L05`), 60 ejercicios + 60 claves aisladas, 8 prerrequisitos intra-unidad (manteniendo `L01` de cada nivel desbloqueada de entrada según `docs/spec/06` §2), 18 ítems de *Smart Review* y las 2 evaluaciones `A2-U01-ASSESS` y `B1-U01-ASSESS` (20 ítems + 20 claves aisladas), actualizando `ProductionSectionSchema` y `LessonSectionRenderer.tsx` para soportar `rubric_self_assessment` en formato `string[]` usado en `A2-U01-L05` y `B1-U01-L05`.
- Criterios de aceptación:
  - [ ] Migración 100 % idempotente (`DO $$ IF NOT EXISTS` / `ON CONFLICT DO NOTHING`) siembra `A2` y `B1` completos con 0 claves privadas en payloads públicos y 80 claves aisladas en `exercise_answer_keys` / `assessment_answer_keys`.
  - [ ] `A1-U01-L01`, `A2-U01-L01` y `B1-U01-L01` quedan desbloqueadas de entrada; `L02`–`L05` de cada unidad requieren la lección anterior en `lesson_prerequisites`, y cada evaluación (`A2-U01-ASSESS`, `B1-U01-ASSESS`) exige completar sus 5 lecciones.
  - [ ] `ProductionSectionSchema` (`curriculumSchema.ts`) y `LessonSectionRenderer.tsx` soportan `rubric_self_assessment` tanto en formato `{ criterion_es, check_es }[]` como `string[]`.
  - [ ] Nueva suite PGlite `supabase/tests/multiLevelA2B1Seed.rls.test.ts` + actualización limpia de suites de BD existentes; `npm run verify` y `npm run verify:db` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-17 (`v0.2.0`)
- Marca: `[DELICADA]`
- Estado: ⏳

## T-19 — Dashboard y catálogo multi-nivel (`A1`/`A2`/`B1`) + resultados recientes de evaluaciones
- Historia de usuario: Como estudiante adulto quiero cambiar entre los niveles publicados (`A1`, `A2`, `B1`) desde el Dashboard, ver mi avance por nivel/unidad y consultar mis resultados recientes de evaluaciones de unidad sin confundir contenido completado con dominio CEFR.
- Objetivo: Extender `catalogService.ts` y `src/domain/catalog.ts` para devolver todos los niveles publicados (`levels[]`), sus unidades agrupadas por nivel, la recomendación de siguiente lección por nivel seleccionado y los resultados recientes de `assessment_attempts` del usuario (filtrados por `user_id`), y actualizar `LearnerDashboardView.tsx` y `AppShell.tsx` con navegación/selector multi-nivel accesible y tarjeta de evaluaciones recientes (`docs/spec/06` §7).
- Criterios de aceptación:
  - [ ] Dashboard muestra selector accesible de nivel (`A1`, `A2`, `B1`), avance honesto por nivel/unidad, botón "Continuar aprendiendo" adaptado al nivel activo y sección de **Resultados recientes de evaluaciones** (puntaje, fecha, umbral `80 %` sin promesas CEFR y enlace directo a repetir o ver unidad).
  - [ ] Barra superior de `AppShell.tsx` permite navegar limpiamente al Dashboard, Unidades/Catálogo y Centro de Repaso sin quedarse fija solo en `A1-U01`.
  - [ ] `catalogService.ts` filtra `assessment_attempts`, `lesson_progress`, `exercise_attempts` y `user_review_schedule` explícitamente por `user_id` y `status = 'published'` (seguro para cuentas `admin`).
  - [ ] Todos los textos en `src/i18n/es.ts`, 0 hex/inline styles, estados `loading`/`error`/`empty` cubiertos y tests unitarios + flujo en `npm run verify` en verde.
- Depende de: T-18
- Marca: —
- Estado: ⏳

## T-20 — Banco de vocabulario buscable por nivel (US/UK) y cierre `v0.3.0`
- Historia de usuario: Como estudiante adulto quiero buscar y filtrar el vocabulario de `A1`, `A2` y `B1` (con formas US/UK, pronunciación orientativa y ejemplos en contexto) en una vista dedicada para repasar rápidamente términos de cualquier unidad publicada.
- Objetivo: Crear la ruta protegida `/vocabulary` (`VocabularyBankView.tsx` + servicio de lectura del catálogo publicado) con búsqueda en tiempo real en cliente y filtros por nivel (`Todos`, `A1`, `A2`, `B1`) y prioridad de repaso, además de actualizar `CHANGELOG.md` (`v0.3.0`), `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md` y `src/test/releaseDocs.test.ts`.
- Criterios de aceptación:
  - [x] Ruta privada `/vocabulary` protegida con `returnTo` en `authRoutes.ts` y accesible desde la navegación autenticada en `AppShell.tsx`.
  - [x] Vista accesible de banco de vocabulario con búsqueda por palabra en inglés o significado en español, filtro por nivel (`A1`/`A2`/`B1`) y visualización clara de `us_form`, `uk_form` (cuando exista), `pronunciation_hint` y `example_en`/`example_translation_es`.
  - [x] `CHANGELOG.md` actualizado con sección `## [0.3.0]` (`T-18`–`T-20`) preservando `v0.1.0` y `v0.2.0`, más tests en `releaseDocs.test.ts` y guía QA en `docs/PRUEBAS.md`.
  - [x] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-19
- Marca: —
- Estado: ✅ (`v0.3.0` etiquetada)

---

# Fase 4 — Preparación para piloto real con usuarios externos (`v0.4.0`)

Alcance aprobado por Augusto (2026-12-28, Opción 1, ejecutada en modo automático con subagentes internos): equipar la academia para recibir primeros testers adultos `+18` con canal real de reporte de errores de contenido (`content_reports` + triaje en `/admin`), perfil editable del estudiante (`/profile`), filtros por nivel en el Centro de Repaso y cierre documental `v0.4.0`.

## T-21 — Reportes de errores de contenido (`content_reports`, RLS, RPC y triaje en `/admin`) `[DELICADA]`
- Historia de usuario: Como estudiante piloto quiero reportar un error o sugerencia en una lección o evaluación de unidad, y como administrador quiero ver y resolver esos reportes en `/admin` de forma segura.
- Objetivo: Crear la migración `public.content_reports` con RLS estricto, las RPCs `submit_content_report` (anti-spam atómico por usuario y derivación de `unit_id` en servidor) y `resolve_content_report` (solo `admin`), el formulario accesible desplegable en `LessonPlayerView` y `UnitAssessmentView`, y la sección de triaje en `AdminPublishingView` (`/admin`).
- Criterios de aceptación:
  - [ ] Migración crea `public.content_reports` con mínimo privilegio (`SELECT` propio o admin, 0 escritura directa), `submit_content_report` y `resolve_content_report` con tests PGlite exhaustivos.
  - [ ] El estudiante puede enviar reportes desde una lección o evaluación publicada; el administrador puede pasar reportes a `in_review`, `resolved` o `dismissed` con nota desde `/admin`.
  - [ ] `npm run verify` y `npm run verify:db` en verde y veredicto `APROBADO` del Revisor.
- Depende de: T-20 (`v0.3.0`)
- Marca: `[DELICADA]`
- Estado: ⏳

## T-22 — Perfil editable del estudiante (`/profile`)
- Historia de usuario: Como estudiante adulto quiero ver los datos de mi cuenta y actualizar mi nombre visible sin salir de la plataforma.
- Objetivo: Añadir la ruta privada `/profile`, el servicio `profileService.ts` usando los permisos RLS existentes en `public.profiles` (`display_name`, cero cambios en BD), actualización inmediata de sesión en `AppShell`, y la vista accesible `ProfileView.tsx`.
- Criterios de aceptación:
  - [ ] Ruta privada `/profile` protegida con `returnTo` y accesible desde la barra de navegación autenticada.
  - [ ] Permite editar/limpiar `display_name` (`1..100` chars) y refleja el cambio al instante en el saludo del Dashboard, manteniendo correo y estado `+18` en solo lectura (sin fecha de nacimiento).
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-21
- Marca: —
- Estado: ⏳

## T-23 — Filtros por nivel en Centro de Repaso y cierre documental `v0.4.0`
- Historia de usuario: Como estudiante de varios niveles (`A1`, `A2`, `B1`) quiero filtrar mis ítems de Smart Review por nivel para enfocar mi sesión de repaso.
- Objetivo: Enriquecer `smartReviewService.ts` y `ReviewCenterView.tsx` con nivel y unidad por ítem + filtro accesible (`Todos`, `A1`, `A2`, `B1`) manteniendo el orden determinista por vencimiento, y actualizar `CHANGELOG.md` (`v0.4.0`), `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md`, `docs/PRIVACIDAD_Y_TERMINOS.md` y `src/test/releaseDocs.test.ts`.
- Criterios de aceptación:
  - [ ] El Centro de Repaso muestra nivel/unidad por ítem y permite filtrar por `Todos`, `A1`, `A2` o `B1` con contador honesto y estado vacío específico por filtro.
  - [ ] `CHANGELOG.md` (`v0.4.0`), `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md`, `docs/PRIVACIDAD_Y_TERMINOS.md` (`content_reports`) y `releaseDocs.test.ts` actualizados.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-22
- Marca: —
- Estado: ✅ (`v0.4.0` etiquetada)

---

# Fase 5 — Endurecimiento de evaluación en servidor (`T-24`)

Decisión de producto aprobada por Augusto (2026-12-29, Opción A): impedir que un estudiante complete una lección (y desbloquee la siguiente) fallando la mayoría de sus ejercicios; exigir un umbral mínimo real de acierto (`>= 80 %`, ej. 5 de 6 ejercicios acertados) validado en PostgreSQL, manteniendo intacto el progreso histórico de lecciones ya completadas.

## T-24 — Acierto mínimo en servidor (`>= 80 %`) para completar lecciones `[DELICADA]`
- Historia de usuario: Como dueño del producto quiero que un estudiante deba acertar al menos el `80 %` de los ejercicios obligatorios de una lección antes de poder marcarla como completada y desbloquear la siguiente, evitando avanzar por mero envío con fallos.
- Objetivo: Crear una migración idempotente que actualice `public.complete_lesson(uuid)` para exigir `v_correct_count * 100 >= v_required_count * 80` (lanzando `P0001` con `hint = 'INSUFFICIENT_CORRECT_EXERCISES'` tras comprobar que todos los obligatorios fueron enviados y preservando idempotencia para lecciones ya completadas), mapear el nuevo código de error en dominio/servicio (`INSUFFICIENT_CORRECT_EXERCISES`), mostrar progreso de aciertos requeridos y aviso accionable con vuelta a práctica en `LessonPlayerView`/`LessonSectionRenderer`, y cubrir todos los casos límite con pruebas PGlite y Vitest.
- Criterios de aceptación:
  - [ ] Migración idempotente actualiza `public.complete_lesson(uuid)` (`SECURITY DEFINER`, `set search_path = ''`, sin `service_role`) exigiendo `v_correct_count * 100 >= v_required_count * 80` (`>= 5/6` en lecciones de 6 ejercicios) y devolviendo `P0001` + `hint = 'INSUFFICIENT_CORRECT_EXERCISES'` sin cambiar `lesson_progress.status` de `'in_progress'`.
  - [ ] Las lecciones ya completadas previamente siguen siendo idempotentes (`already_completed = true`) y nunca pierden su estado ni se bloquean retroactivamente.
  - [ ] `LessonProgressErrorCode`, `lessonProgressService.ts`, `LessonPlayerView.tsx` y `LessonSectionRenderer.tsx` reflejan el requisito de acierto mínimo (`80 %`), cuentan aciertos reales por ejercicio y ofrecen el botón **Ir a la sección de práctica** cuando falta precisión.
  - [ ] `npm run verify` y `npm run verify:db` en verde y veredicto `APROBADO` del Revisor independiente.
- Depende de: T-23 (`v0.4.0`)
- Marca: `[DELICADA]`
- Estado: ✅ (`5a00f6d`)

## T-25 — Práctica de lección en bloque, corrección de errores y aviso tras 2 fallos (Opción A)
- Historia de usuario: Como estudiante adulto quiero responder todos los ejercicios de la sección de práctica de una lección antes de ver el resultado, poder corregir únicamente los errores sin repetir lo que ya acerté, y recibir una recomendación clara para repasar o reiniciar la práctica si no alcanzo el `80 %` dos veces seguidas.
- Objetivo: Reemplazar los botones individuales de *Comprobar respuesta* dentro de la sección `practice` del `LessonPlayerView` por una revisión en bloque (`PracticeBatchSection` + dominio puro `practiceSession.ts`), bloqueando los ejercicios acertados para corregir solo los fallados y mostrando un aviso empático con acciones **Repasar explicación** y **Reiniciar práctica desde cero** tras 2 rondas seguidas `< 80 %` (Opción A, sin cambios en BD ni regresiones en `/review` o `/units/:unitId/assessment`).
- Criterios de aceptación:
  - [ ] La sección `practice` evalúa las respuestas en bloque al final (**Revisar respuestas**), validando que no falten preguntas sin responder antes de enviar al servidor.
  - [ ] Los ejercicios acertados quedan bloqueados como **Acertada** y en el siguiente intento (**Revisar correcciones**) solo se editan y reenvían los fallados.
  - [ ] Tras 2 rondas seguidas `< 80 %`, se muestra la recomendación de repasar la explicación o reiniciar la práctica desde cero (sin bloqueo forzado).
  - [ ] `/review` y `/units/:unitId/assessment` siguen intactos; `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-24
- Marca: —
- Estado: ✅ (`848f764`)

## T-26 — Requisito mínimo en pantalla para avanzar en Aplicación guiada (`production`, Opción A)
- Historia de usuario: Como dueño del producto quiero que el estudiante no pueda saltarse en blanco la sección *Aplicación guiada* de una lección sin antes escribir un borrador real y marcar su lista de autoevaluación, manteniendo libre el repaso de lecciones ya completadas.
- Objetivo: Elevar el estado del borrador y casillas de autoevaluación de `production` a `LessonPlayerView` (conservándolo al volver a secciones previas), validar con función pura `evaluateProductionSectionGate` (`>= 20` caracteres limpios, `>= 4` palabras y 100 % casillas marcadas) y deshabilitar el avance a secciones posteriores mientras esté pendiente en lecciones no completadas (0 cambios en BD).
- Criterios de aceptación:
  - [ ] En lecciones no completadas, no se puede avanzar más allá de una sección `production` (ni con **Siguiente** ni por el índice lateral) hasta cumplir `>= 20` caracteres, `>= 4` palabras y marcar todas las casillas de autoevaluación.
  - [ ] Volver a secciones anteriores y regresar conserva intactos borrador y casillas marcadas.
  - [ ] Las lecciones ya completadas mantienen navegación 100 % libre para repasar.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-25
- Marca: —
- Estado: ✅ (`a64934e`)

## T-27 — Bloqueo estricto por nivel + examen de salto de nivel en servidor (Opción B) `[DELICADA]`
- Historia de usuario: Como dueño del producto quiero que `A2` y `B1` arranquen bloqueados en el servidor hasta aprobar la evaluación del nivel anterior (`>= 80 %`), permitiendo a un adulto con base previa presentar directamente el examen de ubicación del nivel anterior para desbloquear el siguiente sin cursar las lecciones básicas.
- Objetivo: Crear la migración idempotente `public.level_prerequisites` (RLS + semilla `A2 ← A1-U01-ASSESS`, `B1 ← A2-U01-ASSESS`), `private.is_level_unlocked` (con invariante histórico), actualizar `private.is_lesson_unlocked` y `private.is_unit_assessment_unlocked`, extraer `private.grade_and_record_unit_assessment` y añadir el RPC `public.submit_level_placement_assessment(uuid, jsonb)`, conectando el bloqueo visual y el flujo `?mode=placement` en Dashboard, `UnitDetailView` y `UnitAssessmentView`.
- Criterios de aceptación:
  - [ ] `A2` y `B1` bloqueados en servidor (`LESSON_LOCKED` / `LEVEL_LOCKED`) hasta aprobar la evaluación requerida (`>= 80 %`); no se puede saltar de `A1` directo a `B1` sin desbloquear `A2`.
  - [ ] `submit_level_placement_assessment` permite desbloquear `A2` aprobando `A1-U01-ASSESS` (y `B1` aprobando `A2-U01-ASSESS` una vez desbloqueado `A2`), manteniendo `submit_unit_assessment` estricto y preservando usuarios históricos.
  - [ ] Dashboard, `UnitDetailView` y `UnitAssessmentView` muestran el candado por nivel y el botón **Hacer examen para desbloquear [NIVEL]** con acceso directo al nivel desbloqueado tras aprobar.
  - [ ] `npm run verify` y `npm run verify:db` en verde y veredicto `APROBADO` del Revisor independiente.
- Depende de: T-26
- Marca: `[DELICADA]`
- Estado: ✅ (`90fddff`)

---

# Fase 5 — Audio accesible en lecciones y pronunciación US/UK (`v0.5.0`)

Alcance aprobado por Augusto (2026-12-29): priorizar el **audio dentro de las lecciones** (escucha, diálogos, lectura y vocabulario US/UK) con costo `$0` (wrapper agnóstico sobre Web Speech API nativa del navegador, listo para evolucionar a archivos grabados `audio_asset_id` sin tocar la UI), dejando las prácticas extra con videos/canciones de YouTube documentadas en el backlog de mejoras futuras.

## T-28 — Motor de audio accesible (`speechAudioService`) y reproductor en lecciones (`listening`, `dialogue`, `reading`)
- Historia de usuario: Como estudiante adulto quiero escuchar en inglés estadounidense (`en-US`) los guiones de escucha, diálogos y lecturas dentro de cada lección, ajustar la velocidad (`0.75x`, `1x`, `1.15x`) y ocultar la transcripción mientras entreno mi oído.
- Objetivo: Implementar el dominio puro `speechAudio.ts`, el wrapper agnóstico `speechAudioService.ts`, el componente accesible `LessonAudioPlayer.tsx` y conectarlo en `LessonSectionRenderer.tsx` (`listening` con botón ocultar/mostrar transcripción, `dialogue` con reproducción completa y por turno, y `reading`), con degradación honesta en navegadores sin voces y auto-detención al cambiar de sección.
- Criterios de aceptación:
  - [ ] Wrapper `speechAudioService` sin dependencias externas ni llamadas de pago, con selección de voz `en-US`/`en-GB`, velocidades `0.75x`/`1x`/`1.15x`, pausa/reanudar/detener y manejo seguro en entornos sin soporte.
  - [ ] `LessonAudioPlayer` integrado en `listening` (con toggle ocultar/mostrar transcripción y resaltado de línea activa), `dialogue` y `reading`.
  - [ ] `npm run verify` y `npm run verify:db` en verde (0 regresiones en tests existentes).
- Depende de: T-27
- Marca: —
- Estado: ✅ (`416eb2d`)

## T-29 — Pronunciación en audio US/UK para vocabulario y ejemplos (Lecciones, Unidad y `/vocabulary`)
- Historia de usuario: Como estudiante adulto quiero escuchar la pronunciación en inglés estadounidense (`US`) —y británica (`UK`) cuando exista variante— de cada palabra de vocabulario y ejemplo tanto dentro de la lección como en el banco `/vocabulary`.
- Objetivo: Crear un botón compacto accesible `<SpeakButton>` sobre `speechAudioService` e integrarlo en `LessonSectionRenderer.tsx` (`vocabulary` y `examples`), `UnitDetailView.tsx` (vocabulario de la unidad) y `VocabularyTermCard.tsx` (`/vocabulary`).
- Criterios de aceptación:
  - [ ] Botón accesible para escuchar `us_form` (`en-US`) y, cuando exista, `uk_form` (`en-GB`) en lecciones, vista de unidad y `/vocabulary`.
  - [ ] Auto-detención al navegar/desmontar y degradación limpia si el navegador no soporta síntesis de voz.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-28
- Marca: —
- Estado: ✅ (`3bafe8b`)

## T-30 — Cierre documental de `v0.5.0` (`T-24`–`T-29`) y backlog futuro
- Historia de usuario: Como dueño del producto quiero dejar documentados todos los avances de evaluación estricta, bloqueo por nivel y audio en lecciones (`v0.5.0`), además del backlog de mejoras futuras (práctica extra con canciones/videos de YouTube y nuevas unidades `U02`).
- Objetivo: Actualizar `CHANGELOG.md` (`## [0.5.0]`), `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md` (guía QA de Fase 5), `src/test/releaseDocs.test.ts` y la sección de mejoras futuras en `docs/TAREAS.md`.
- Criterios de aceptación:
  - [ ] `CHANGELOG.md` (`v0.5.0` cubriendo `T-24`–`T-29`), `docs/PRUEBAS.md` y `src/test/releaseDocs.test.ts` actualizados y en verde.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-29
- Marca: —
- Estado: ✅ (`ac9f163`)

---

# Fase 6 — Audio neural natural `$0` (Kokoro-82M) y cobertura total de inglés (`v0.6.0`)

Alcance autorizado por Augusto (2026-12-29, Opción A): reemplazar la voz robótica del navegador por **audios MP3 neurales naturales US/UK pre-generados** con motor open-source **Kokoro-82M** (Apache 2.0, costo `$0`, alojados en Cloudflare Pages `public/audio/` con caché inmutable) y llevar botones de audio al **100 % de los textos en inglés** de la academia (ejercicios, `/review`, evaluaciones de unidad y respuestas modelo), sin tocar la base de datos ni exponer claves privadas.

## T-31 — Corpus de audios MP3 neurales US/UK (`Kokoro-82M`) y manifiesto estático (`public/audio/`)
- Historia de usuario: Como estudiante adulto quiero escuchar voces naturales y claras en inglés estadounidense (`US`) y británico (`UK`) —y voces distintas en diálogos— que suenen igual de bien en cualquier teléfono o navegador sin costos de API.
- Objetivo: Añadir identificador determinista FNV-1a 64-bit (`computeSpeechAudioClipId`) y `voiceVariant` en `src/domain/speechAudio.ts`, crear `scripts/generate_neural_audio.py` (Kokoro-82M Apache 2.0 + `ffmpeg`, leyendo solo campos públicos), generar los ~520–560 MP3 comprimidos en `public/audio/` junto a `src/domain/neuralAudioManifest.ts`, y cubrir la integridad 1:1 con tests.
- Criterios de aceptación:
  - [ ] Todos los textos públicos en inglés de `A1-U01`, `A2-U01` y `B1-U01` (vocabulario US/UK, ejemplos, diálogos con 2 voces, lecturas, escuchas, ejercicios, respuestas modelo y evaluaciones) cuentan con MP3 neural verificado en `public/audio/`.
  - [ ] Cero exposición de `server_only_answer_keys`, cero modelos `.onnx`/`.venv` en Git y 0 cambios en BD o `package.json`.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-30
- Marca: —
- Estado: ✅ (`2414a8d`)

## T-32 — Motor híbrido `speechAudioService` (MP3 neural + respaldo Web Speech) y `media-src 'self'`
- Historia de usuario: Como estudiante quiero que la academia reproduzca automáticamente las voces neurales naturales con control de velocidad (`0.75x`, `1x`, `1.15x`), pausa y detención, manteniendo la voz del navegador solo como respaldo.
- Objetivo: Actualizar `speechAudioService.ts` para reproducir MP3 del manifiesto neural vía `<audio>`/`HTMLAudioElement` con fallback automático a Web Speech API, asignar voces alternas por hablante en `LessonSectionRenderer.tsx` (`dialogue` y `listening`), y añadir `media-src 'self'` + caché inmutable `/audio/*` en `public/_headers` y `cloudflareDeployConfig.test.ts`.
- Criterios de aceptación:
  - [ ] Reproducción de MP3 neural con velocidad, pausa/reanudar, detención, `onCancel`, transición fluida entre segmentos y fallback a Web Speech si falla la carga.
  - [ ] Voces alternas por hablante en diálogos y escuchas multi-hablante; `public/_headers` actualizado con `media-src 'self'` y `/audio/*`.
  - [ ] `npm run verify` y `npm run verify:db` en verde sin romper tests existentes en `jsdom`.
- Depende de: T-31
- Marca: —
- Estado: ✅ (`ad9e62b`)

## T-33 — Cobertura del 100 % del inglés en ejercicios, `/review` y evaluaciones + cierre `v0.6.0`
- Historia de usuario: Como estudiante adulto quiero poder escuchar cualquier texto en inglés de la academia —incluidos enunciados y opciones de ejercicios, respuestas modelo, Centro de Repaso (`/review`) y evaluaciones de unidad— sin revelar respuestas secretas.
- Objetivo: Integrar `<SpeakButton>` y `<LessonAudioPlayer>` en los componentes de ejercicios (`ExerciseRenderer` y sus 6 implementaciones), `ExerciseFeedbackPanel` (`example_en`), `production` (`model_response_en`), `reading` (`glossary`), `ReviewCenterView`, `UnitAssessmentView` (lectura, ítems y `model_answer_en`) y títulos/objetivos en inglés, cerrando `CHANGELOG.md` (`v0.6.0`), `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md` y `releaseDocs.test.ts`.
- Criterios de aceptación:
  - [ ] Todo texto público en inglés en lecciones, ejercicios, `/review`, `/units/:unitId`, `/units/:unitId/assessment` y `/vocabulary` cuenta con audio accesible sin revelar claves privadas.
  - [ ] `CHANGELOG.md` (`v0.6.0`), `docs/PRUEBAS.md` y `src/test/releaseDocs.test.ts` actualizados y en verde.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-32
- Marca: —
- Estado: ✅ (`1336637`)

---

# Fase 7 — Ampliación curricular `A1-U02`, `A2-U02` y `B1-U02` + desbloqueo de unidades (`v0.7.0`)

Alcance autorizado por Augusto (2026-12-30, Opción 1 tras validar `PASÓ` y etiquetar `v0.6.0`): duplicar el contenido académico publicado en los 3 niveles (`A1`, `A2`, `B1`) incorporando las segundas unidades del temario maestro (`01_MASTER_SYLLABUS.md`) —**`A1-U02`** (*Información personal*), **`A2-U02`** (*Viajes y vacaciones*) y **`B1-U02`** (*Perspectivas futuras*)— con 15 lecciones nuevas, 90 ejercicios, 27 ítems de *Smart Review*, 3 evaluaciones de unidad, desbloqueo secuencial entre unidades (`U02 ← U01-ASSESS`) y generación completa de audios MP3 neurales Kokoro-82M.

## T-34 — Paquete curricular `A1-U02` (*Información personal*) y validador estricto de paquetes JSON
- Historia de usuario: Como estudiante A1 quiero una segunda unidad completa sobre información personal, deletreo, números y posesivos (`A1-U02`), validada automáticamente antes de pasar a base de datos.
- Objetivo: Crear `docs/curriculum/pilot_A1_U02.json` (5 lecciones, 15–16 vocablos US/UK, 30 ejercicios, 9 `review_items`, evaluación `A1-U02-ASSESS` y 40 claves aisladas) y la suite `supabase/tests/curriculumPackages.test.ts` validando los esquemas Zod, aislamiento de claves y coherencia de normalización de todos los paquetes `pilot_*.json`.
- Criterios de aceptación:
  - [ ] `docs/curriculum/pilot_A1_U02.json` alineado 100 % con `01_MASTER_SYLLABUS.md` y 0 claves privadas en payloads públicos.
  - [ ] `supabase/tests/curriculumPackages.test.ts` valida en verde `pilot_A1_U01`, `pilot_A2_U01`, `pilot_B1_U01` y `pilot_A1_U02`.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-33 (`v0.6.0`)
- Marca: —
- Estado: ✅ (`d54cb81`)

## T-35 — Paquetes curriculares `A2-U02` (*Viajes y vacaciones*) y `B1-U02` (*Perspectivas futuras*)
- Historia de usuario: Como estudiante A2 o B1 quiero una segunda unidad completa en mi nivel (`A2-U02` sobre viajes/vacaciones y `B1-U02` sobre metas, planes futuros y cláusulas temporales) con la misma calidad académica y seguridad que las unidades `U01`.
- Objetivo: Crear `docs/curriculum/pilot_A2_U02.json` y `docs/curriculum/pilot_B1_U02.json` (10 lecciones, 30–32 vocablos US/UK, 60 ejercicios, 18 `review_items`, evaluaciones `A2-U02-ASSESS` / `B1-U02-ASSESS` y 80 claves aisladas) verificados automáticamente por `supabase/tests/curriculumPackages.test.ts`.
- Criterios de aceptación:
  - [ ] `pilot_A2_U02.json` y `pilot_B1_U02.json` pasan el 100 % de las aserciones de `curriculumPackages.test.ts` (0 claves privadas filtradas, 8 tipos de ejercicios y variantes US/UK).
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-34
- Marca: —
- Estado: ✅ (`9a3d821`)

## T-36 — Semilla BD de `A1-U02`, `A2-U02`, `B1-U02` + desbloqueo de unidades (`unit_prerequisites`) `[DELICADA]`
- Historia de usuario: Como dueño del producto quiero publicar en Supabase las 3 nuevas unidades con bloqueo secuencial en servidor (`U02` se desbloquea al aprobar `U01-ASSESS`, y saltar de nivel exige aprobar la unidad de cierre `U02-ASSESS` o su examen de salto) preservando cuentas históricas.
- Objetivo: Crear migraciones idempotentes para `public.unit_prerequisites` (RLS + `private.is_unit_unlocked`), sembrar `A1-U02`, `A2-U02` y `B1-U02` (15 lecciones, 90 ejercicios, 27 `review_items`, 3 evaluaciones, 120 claves aisladas), actualizar `private.is_lesson_unlocked`, `private.is_unit_assessment_unlocked` y `level_prerequisites`, reflejar unidades bloqueadas en Dashboard/`UnitDetailView`/`LessonPlayerView`, validar con Revisor independiente (antes y después) y desplegar en `english-academy-dev`.
- Criterios de aceptación:
  - [ ] Migraciones 100 % idempotentes, RLS probado en PGlite (0 acceso a claves, bloqueo de `U02` hasta aprobar `U01-ASSESS`, invariante histórico preservado) y Security Advisor sin alertas nuevas.
  - [ ] UI muestra claramente unidad bloqueada con enlace a la evaluación previa requerida.
  - [ ] `npm run verify` y `npm run verify:db` en verde y veredicto `APROBADO` del Revisor independiente.
- Depende de: T-35
- Marca: `[DELICADA]`
- Estado: ✅ (`ba43e47`)

## T-37 — Audios MP3 neurales (`Kokoro-82M`) para `U02` (A1–B1) y cierre documental `v0.7.0`
- Historia de usuario: Como estudiante quiero escuchar con la misma voz neural natural US/UK (y 2 voces en diálogos) el 100 % del inglés de las nuevas unidades `A1-U02`, `A2-U02` y `B1-U02`.
- Objetivo: Ampliar `scripts/generate_neural_audio.py` para incluir `pilot_A1_U02.json`, `pilot_A2_U02.json` y `pilot_B1_U02.json`, generar incrementalmente sus MP3 neurales en `public/audio/`, actualizar `src/domain/neuralAudioManifest.ts` y cerrar la documentación de `v0.7.0` (`CHANGELOG.md`, `docs/PRUEBAS.md`, `docs/ARQUITECTURA.md`, `src/test/releaseDocs.test.ts`).
- Criterios de aceptación:
  - [ ] Paridad 1:1 en `neuralAudioManifest.test.ts` cubriendo los 6 paquetes (`U01` + `U02` de A1, A2 y B1) sin archivos huérfanos ni modelos en git.
  - [ ] `CHANGELOG.md` (`v0.7.0`), `docs/PRUEBAS.md` y `releaseDocs.test.ts` actualizados y en verde.
  - [ ] `npm run verify` y `npm run verify:db` en verde.
- Depende de: T-36
- Marca: —
- Estado: ✅ (`5c08bdd`)

---

# Fase 8 — Audio CDN en Cloudflare R2 + Terceras unidades `A1-U03`, `A2-U03` y `B1-U03` (`v0.8.0`)

Alcance autorizado por Augusto (2026-12-30, Opción 2 + Opción A tras validar `PASÓ` en `v0.7.0`): mover los audios MP3 neurales pre-generados a **Cloudflare R2** (capa gratuita 10 GB/mes + 0 egress) para aligerar el repositorio Git y escalar limpiamente, y publicar las terceras unidades del temario maestro (`01_MASTER_SYLLABUS.md`) —**`A1-U03`** (*Familia y relaciones*), **`A2-U03`** (*Salud y estilo de vida*) y **`B1-U03`** (*Trabajo y trayectoria profesional*)— con 15 lecciones nuevas, 90 ejercicios, 27 ítems de *Smart Review*, 3 evaluaciones de unidad y audios MP3 neurales servidos desde R2.

## T-38 — Migración de audios MP3 neurales a Cloudflare R2 (`VITE_AUDIO_BASE_URL`, CSP y limpieza de Git)
- Historia de usuario: Como dueño del producto quiero servir los audios MP3 neurales desde Cloudflare R2 (gratis hasta 10 GB) y sacar los binarios MP3 de Git para que el repositorio siga ligero al crecer en unidades.
- Objetivo: Configurar `VITE_AUDIO_BASE_URL` con validación segura en `neuralAudioManifest.ts` y `scripts/generate_neural_audio.py`, autorizar el origen R2 exacto en `media-src` (`public/_headers`), eliminar los 1,167 MP3 trackeados en `public/audio/` (ya verificados en R2), añadir `public/audio/*.mp3` a `.gitignore` y actualizar `neuralAudioManifest.test.ts`, `cloudflareDeployConfig.test.ts`, `.env.example`, `docs/DEPLOY.md` y `docs/ARQUITECTURA.md`.
- Criterios de aceptación:
  - [ ] `resolveConfiguredNeuralAudioBasePath` lee `VITE_AUDIO_BASE_URL` con validación segura (`https://` o ruta relativa `/...`, fallback `'/audio'`) y `scripts/generate_neural_audio.py` preserva esa lógica y escribe por defecto fuera del repo.
  - [ ] `public/_headers` incluye `media-src 'self' https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev` y `cloudflareDeployConfig.test.ts` lo verifica.
  - [ ] `public/audio/` queda sin MP3 trackeados en Git (`public/audio/*.mp3` en `.gitignore`) y `npm run verify` + `npm run verify:db` pasan en verde.
- Depende de: T-37 (`v0.7.0`)
- Marca: —
- Estado: ✅ (`2181deb`)

## T-39 — Paquete curricular `A1-U03` (*Familia y relaciones*)
- Historia de usuario: Como estudiante A1 quiero una tercera unidad completa sobre familia y relaciones (`have/has` + nota UK `have got`, posesivo `'s`/`s'`, adjetivos y `this/that`) validada automáticamente.
- Objetivo: Crear `docs/curriculum/pilot_A1_U03.json` (5 lecciones, 15–16 vocablos US/UK, 30 ejercicios, 9 `review_items`, evaluación `A1-U03-ASSESS` y 40 claves aisladas) y registrarlo en `supabase/tests/curriculumPackages.test.ts`.
- Depende de: T-38
- Marca: —
- Estado: ✅ (`17ccfba`)

## T-40 — Paquetes curriculares `A2-U03` (*Salud y estilo de vida*) y `B1-U03` (*Trabajo y trayectoria profesional*)
- Historia de usuario: Como estudiante A2 o B1 quiero una tercera unidad completa en mi nivel (`A2-U03` sobre salud/consejos y `B1-U03` sobre trabajo/carrera profesional) validada automáticamente.
- Objetivo: Crear `docs/curriculum/pilot_A2_U03.json` y `docs/curriculum/pilot_B1_U03.json` (10 lecciones, 30–32 vocablos US/UK, 60 ejercicios, 18 `review_items`, evaluaciones `A2-U03-ASSESS` / `B1-U03-ASSESS` y 80 claves aisladas) y registrarlos en `supabase/tests/curriculumPackages.test.ts`.
- Depende de: T-39
- Marca: —
- Estado: ✅ (`09ae67e`)

## T-41 — Semilla BD de `A1-U03`, `A2-U03`, `B1-U03` + `unit_prerequisites` y `level_prerequisites` `[DELICADA]`
- Historia de usuario: Como dueño del producto quiero publicar en Supabase las 3 terceras unidades con desbloqueo secuencial (`U03 ← U02-ASSESS`) y cierre de nivel actualizado (`A2 ← A1-U03-ASSESS`, `B1 ← A2-U03-ASSESS`) preservando el progreso histórico.
- Objetivo: Crear migraciones idempotentes (prefijos UUID `13`, `23`, `33`), actualizar `unit_prerequisites` y `level_prerequisites`, actualizar suites PGlite, pasar Revisor independiente antes y después y desplegar en `english-academy-dev`.
- Depende de: T-40
- Marca: `[DELICADA]`
- Estado: ✅ (`65b74cb`)

## T-42 — Audios MP3 neurales (`Kokoro-82M`) `U03` en Cloudflare R2 y cierre documental `v0.8.0`
- Historia de usuario: Como estudiante quiero escuchar con voz neural natural US/UK (desde Cloudflare R2) el 100 % del inglés de `A1-U03`, `A2-U03` y `B1-U03`.
- Objetivo: Ampliar `scripts/generate_neural_audio.py` para los 9 paquetes piloto (`U01`–`U03`), generar los nuevos MP3 neurales en carpeta temporal, subirlos al bucket R2 `english-academy-audio`, actualizar `src/domain/neuralAudioManifest.ts` y cerrar `CHANGELOG.md` (`v0.8.0`), `docs/PRUEBAS.md`, `docs/ARQUITECTURA.md` y `src/test/releaseDocs.test.ts`.
- Depende de: T-41
- Marca: —
- Estado: ✅ (`1feca4b`)

---

# Backlog de mejoras a futuro (fuera de Fase 5)
- **Sección extra de prácticas con videos/canciones de YouTube:** laboratorio opcional de completar letras escuchando videos embebidos de YouTube (respetando CSP, licencias y créditos), separado del tronco principal de lecciones.
- **Ampliación de unidades (`A1-U02`, `A2-U02`, `B1-U02`):** añadir nuevas unidades por nivel para profundizar la progresión antes de escalar al catálogo completo de 180 lecciones.
- **Audio grabado curado (`audio_asset_id`):** sustituir progresivamente la síntesis del navegador por archivos de audio grabados sin cambiar la interfaz gracias al wrapper `speechAudioService`.
