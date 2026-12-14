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
  - [ ] `docs/PRIVACIDAD_Y_TERMINOS.md` detalla datos mínimos recolectados (correo, nombre opcional, progreso), exclusión de menores en piloto y ausencia de certificación CEFR oficial o cobros todavía.
  - [ ] `CHANGELOG.md` creado en formato Keep a Changelog + SemVer documentando el Vertical Slice `v0.1.0`.
  - [ ] Enlaces visibles en el pie de página/registro de la app apuntando a privacidad y términos.
  - [ ] CI `verify` en verde.
- Depende de: T-11
- Marca: —
- Estado: ⏳
