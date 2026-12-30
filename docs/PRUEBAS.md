# Plan de pruebas — English Academy

Baseline completo de QA: `docs/spec/10_DELIVERY_PLAN_QA_AND_AI_WORKFLOW.md` (§4) y `docs/spec/09_DESIGN_SYSTEM_AND_UX.md` (§9).

## Qué se prueba y cómo

| Tipo | Herramienta | Qué cubre | Dónde |
|---|---|---|---|
| Tipado y estilo | TypeScript (`tsc --noEmit`) + ESLint | Errores de tipos, reglas limpias y ausencia de variables inválidas | Local y CI (`verify`) |
| Unitarias | Vitest | Normalización de respuestas, reglas de Smart Review, validadores Zod de lecciones | Local y CI (`verify`) |
| Componentes UI | Vitest + Testing Library | Lesson player, 3 tipos de ejercicios, feedback accesible, estados loading/error/empty | Local y CI (`verify`) |
| BD y RLS | Scripts de verificación SQL / integración | Aislamiento entre usuarios, bloqueo de `exercise_answer_keys` al estudiante y control de rol admin | Local y CI (`verify:db` desde `T-02`) |
| Manual funcional | Augusto (como usuario, plantilla 22) | Flujos reales en móvil y escritorio (PASÓ / FALLÓ / NO PUDE PROBAR) | Preview Cloudflare Pages / local |

## Flujos críticos (nunca pueden romperse)
1. **Registro y sesión (`+18`):** crear cuenta, cerrar sesión, volver a entrar sin perder datos.
2. **Aislamiento de seguridad:** un estudiante no ve datos de otro usuario, no ve borradores y **nunca recibe claves de respuestas** en la red del navegador.
3. **Circuito de lección `A1-U01-L01`:** abrir lección publicada, resolver opción múltiple, completar espacios y ordenar palabras, recibir explicación en español.
4. **Persistencia y repaso:** completar lección, recargar/re-iniciar sesión, comprobar progreso guardado e ítem programado en Smart Review.
5. **Publicación admin inmutable:** publicar versión `v2` solo como admin (bloqueado para estudiantes) sin dañar intentos de `v1`.

## Dispositivos y navegadores de prueba
- Móvil real (ancho desde 360 px): Chrome Android / Safari iOS (orientación vertical, sin scroll horizontal).
- Escritorio: Chrome / Edge (navegación completa solo con teclado).

## Presupuesto de rendimiento (objetivos iniciales a medir desde `T-06`)
- Carga inicial de pantalla principal en conexión móvil 4G normal: `< 3 s`.
- Bundle JavaScript inicial comprimido: `< 200 KB` (sin dependencias pesadas innecesarias).
- Sin bloqueos ni saltos bruscos de diseño al abrir lecciones y ejercicios.

## Accesibilidad (meta WCAG 2.2 AA)
- [ ] Navegación completa solo con teclado (`Tab`, `Enter`, `Space`, foco visible)
- [ ] Contraste adecuado en toda la paleta académica (`docs/spec/09`)
- [ ] Nunca depender solo del color para indicar correcto/incorrecto
- [ ] Etiquetas accesibles (`aria-label`, `label`) y mensajes de error claros
- [ ] Respeto a `prefers-reduced-motion` y botones táctiles cómodos en móvil

## Guía de prueba funcional completa del Vertical Slice (`v0.1.0`)

Ejecutar este recorrido de extremo a extremo sobre un despliegue de **Cloudflare Pages** (Preview o Producción) o en local (`npm run dev`) conectado a `english-academy-dev`. Verificar tanto en **móvil (`360 px` de ancho, sin scroll horizontal)** como en **escritorio (navegación por teclado)**.

### 1. Autenticación (`+18`), recuperación y redirección segura
- [ ] Abrir `/` sin sesión y comprobar redirección automática a `/login`.
- [ ] Ir a `/register`: comprobar que exige correo, contraseña (mínimo 8 caracteres), confirmación y casilla obligatoria de mayoría de edad (`+18`), **sin pedir fecha de nacimiento**.
- [ ] Crear cuenta de estudiante de prueba, confirmar correo si aplica e iniciar sesión.
- [ ] Cerrar sesión desde el encabezado (`Cerrar sesión`) y comprobar que acceder directo a `/units/A1-U01` redirige a `/login?returnTo=%2Funits%2FA1-U01` y, tras iniciar sesión, devuelve a `/units/A1-U01`.
- [ ] Probar `/forgot-password` con un correo registrado y verificar recepción del enlace PKCE que abre `/reset-password` y permite guardar una nueva contraseña.

### 2. Dashboard (`/`) y catálogo de unidad (`/units/A1-U01`)
- [ ] En el Dashboard (`/`), comprobar que prioriza el bloque **Continuar aprendiendo** con acceso directo a `A1-U01-L01`, nivel/unidad actual, contador de **Repasos pendientes** y avance etiquetado como contenido publicado completado (**sin porcentajes ni etiquetas engañosas de dominio CEFR**).
- [ ] Abrir `/units/A1-U01` (y recargar la página para validar el SPA fallback sin `404`): comprobar que muestra los **4 objetivos comunicativos**, la lección `A1-U01-L01` y el banco de vocabulario desplegable con notas **US** y **UK**.
- [ ] En vista móvil (`360 px`), comprobar que no hay desbordamiento horizontal ni textos cortados.

### 3. Reproductor de lección (`/lessons/A1-U01-L01`) y 3 tipos de ejercicios
- [ ] Recorrer las **9 secciones** del ciclo pedagógico (*Comprende → Observa → Practica → Aplica → Reflexiona*) usando los botones de navegación y el índice de secciones.
- [ ] Abrir **DevTools → Network** antes de responder y resolver los **3 tipos de ejercicios** (`EX01`–`EX06`):
  - `multiple_choice` (opción múltiple)
  - `fill_in_the_blank` (completar espacios)
  - `word_ordering` (ordenar palabras **usando únicamente teclado**: seleccionar fichas, mover izquierda/derecha y quitar sin depender de drag-and-drop).
- [ ] Confirmar que cada respuesta muestra feedback claro en español (`Correcto`, `Casi — intenta de nuevo` o `Repasa este punto`), explicación y ejemplo en inglés sin depender solo del color.
- [ ] Verificar en **DevTools → Network** que ninguna respuesta de catálogo ni de evaluación contiene `answer_spec`, `correct_option_id`, `expected_answer`, `accepted_answers`, `expected_token_order` ni llamadas a `exercise_answer_keys`.

### 4. Persistencia de progreso y finalización validada (`T-08`, `T-24`)
- [ ] Antes de enviar los 6 ejercicios obligatorios, ir a la sección final (`S09`) e intentar pulsar **Finalizar lección**: comprobar que el servidor rechaza la finalización prematura con mensaje claro en español (`INCOMPLETE_REQUIRED_EXERCISES`) y botón **Ir a la sección de práctica**.
- [ ] Enviar los **6 ejercicios obligatorios** con menos del `80 %` de aciertos (por ejemplo `4 de 6`) y pulsar **Finalizar lección**: comprobar en la tarjeta de cierre el contador de aciertos requeridos (`mínimo 5 · 80 % para completar`), el aviso claro del servidor (`INSUFFICIENT_CORRECT_EXERCISES`), el botón **Ir a la sección de práctica** y que la lección siguiente (`L02`) sigue bloqueada.
- [ ] Corregir al menos un ejercicio fallado para alcanzar `>= 80 %` (`5 de 6` o `6 de 6` ejercicios distintos acertados) y volver a pulsar **Finalizar lección**: comprobar confirmación de **Lección completada** y desbloqueo de la siguiente lección.
- [ ] Cerrar sesión y volver a iniciar sesión con la misma cuenta: verificar en `/` que aparece **"Contenido publicado completado"** actualizado y que `A1-U01-L01` sigue accesible mediante **Repasar lección**.

### 5. Centro de Repaso / Smart Review determinista (`/review`, `T-09`)
- [ ] Tras fallar un ejercicio o completar `A1-U01-L01`, comprobar que el Dashboard muestra el contador real de repasos vencidos y abrir `/review`.
- [ ] Resolver un ítem vencido y confirmar evaluación en servidor con explicación en español.
- [ ] Al acertar, comprobar que el ítem queda bloqueado contra re-envío inmediato (**Repaso completado**), actualiza su próximo intervalo (**en 1 día**) y pasa a la sección **Próximos repasos programados**.
- [ ] Volver al Dashboard (`/`) y confirmar que el contador de repasos pendientes refleja el descuento real.

### 6. Publicación administrativa inmutable (`/admin`, `T-10`)
- [ ] Con una cuenta de rol `learner`, abrir `/admin` y comprobar que muestra **Acceso restringido** sin exponer borradores ni auditoría.
- [ ] Con una cuenta que tenga rol `admin` en `user_roles`, abrir `/admin`:
  - Crear un borrador `v2` de `A1-U01-L01` con una nota de cambio.
  - Abrir el diálogo **Publicar versión inmutable**, confirmar y verificar que `v2` pasa a **Publicada (inmutable)** (`Versión vigente`) y `v1` queda como **Retirada**.
  - Verificar que aparecen las entradas de creación y publicación en **Registro de auditoría** (`audit_logs`).
  - Iniciar sesión con la cuenta `learner` anterior y comprobar que sus intentos previos y su progreso completado de `v1` siguen intactos.

## Guía de prueba funcional de Fase 2 (`v0.2.0`: Unidad `A1-U01` completa y evaluación `A1-U01-ASSESS`)

### 1. Portada pública y catálogo `A1-U01` (`T-13`, `T-15`)
- [ ] Abrir `/` sin sesión y comprobar la portada pública académica (`+18`, sin cobros, sin promesas CEFR oficiales) con accesos a `/register` y `/login`; confirmar que `/units/A1-U01`, `/units/A1-U01/assessment`, `/lessons/A1-U01-L02`, `/review` y `/admin` redirigen a `/login?returnTo=...`.
- [ ] Tras iniciar sesión con una cuenta nueva, abrir `/units/A1-U01` y comprobar las **5 lecciones** (`L01` desbloqueada; `L02`–`L05` bloqueadas con su prerrequisito) y la tarjeta **Evaluación de unidad** en estado **Evaluación bloqueada** (`0 de 5`).

### 2. Progresión secuencial `L01`–`L05` y 8 tipos de ejercicio (`T-14`, `T-15`, `T-16`)
- [ ] Completar `L01` → comprobar desbloqueo inmediato de `L02` (y progresivamente hasta `L05`).
- [ ] Probar en teclado y móvil (`360 px`) los tipos de Fase 2: `matching` (`<select>` sin drag-and-drop), `sentence_transformation`, `short_answer`, `reading_comprehension` y `true_false` (verificando que la evidencia del texto solo aparece tras acertar), además de las secciones `reading` y `listening` (modo lectura guiada sin `<audio>`).

### 3. Evaluación de unidad `A1-U01-ASSESS` (`/units/A1-U01/assessment`, `T-17`)
- [ ] Antes de completar `L05`, navegar directamente a `/units/A1-U01/assessment` y confirmar pantalla **Evaluación bloqueada** (sin permitir envío).
- [ ] Al completar las **5 lecciones** (`L01`–`L05`), volver a `/units/A1-U01`, comprobar que aparece **Abrir evaluación de unidad** habilitado y abrir `/units/A1-U01/assessment` (la pestaña **Unidad A1-U01** permanece activa).
- [ ] Intentar enviar con preguntas sin responder: comprobar aviso accesible (`role="alert"`) indicando los ítems pendientes.
- [ ] Enviar un primer intento fallando 3 preguntas (`7/10 = 70 %`): confirmar estado **Sigue practicando**, que los ítems fallados muestran explicación en español **sin revelar `correct_answer_display` ni `evidence_span_display`** y que en **DevTools → Network** no viajan claves privadas.
- [ ] Pulsar **Volver a intentar evaluación** y enviar un segundo intento con `>= 8/10` (`80 %`–`100 %`, probando `"it’s"` en `Q04` y `"'re not"` en `Q05`): confirmar estado **Superada**, evidencia textual en `Q09`/`Q10` acertados e **Historial de intentos** conservando ambos intentos (`#1` y `#2`).
- [ ] En la tarjeta **Tarea productiva guiada** (`A1-U01-ASSESS-PROD`), comprobar el aviso visible de autoevaluación sin calificación automática de IA, los 4 criterios interactivos de rúbrica y el botón **Mostrar respuesta modelo / Ocultar respuesta modelo**.

## Guía de prueba funcional de Fase 3 (`v0.3.0`: Multi-nivel `A1`/`A2`/`B1`, resultados recientes y `/vocabulary`)

> **Nota histórica (actualizado desde `v0.5.0`, `T-27` y `T-29`):** a partir de `v0.5.0`, los niveles `A2` y `B1` arrancan bloqueados para cuentas nuevas hasta aprobar el nivel anterior o su examen de salto (`?mode=placement`), y `/vocabulary` muestra botones de voz sintetizada US/UK (sin elementos `<audio>` vacíos) cuando el navegador soporta síntesis de voz.

### 1. Selector multi-nivel y unidades `A2-U01` / `B1-U01` (`T-18`, `T-19`)
- [ ] En el Dashboard (`/`), comprobar que el selector de nivel muestra `A1 — Principiante`, `A2 — Elemental` y `B1 — Intermedio` con `aria-pressed` navegable por teclado.
- [ ] Alternar entre `A1`, `A2` y `B1`: verificar que el bloque **Continuar aprendiendo**, la tarjeta **Nivel actual**, el avance del nivel y el listado **Unidades publicadas** se actualizan mostrando `A1-U01`, `A2-U01` (*Experiencias pasadas*) y `B1-U01` (*Experiencias de vida*) junto al **Total global publicado** (sin promesas de certificación CEFR).
- [ ] Abrir `/units/A2-U01` y `/units/B1-U01`: confirmar que `A2-U01-L01` y `B1-U01-L01` están desbloqueadas de entrada *(desde `v0.5.0` / `T-27`, una vez desbloqueado el nivel aprobando el nivel anterior o su examen de salto)*, mientras `L02`–`L05` de cada unidad requieren completar su lección anterior, y que las secciones de producción de `L05` muestran los criterios de rúbrica de autoevaluación correctamente.

### 2. Resultados recientes de evaluaciones en el Dashboard (`T-19`)
- [ ] Con una cuenta sin evaluaciones enviadas, verificar que la sección **Resultados recientes de evaluaciones** muestra su estado vacío claro y el aviso honesto sobre el umbral sugerido del `80 %`.
- [ ] Tras enviar al menos una evaluación (`A1-U01-ASSESS`, `A2-U01-ASSESS` o `B1-U01-ASSESS`), volver a `/` y comprobar que aparece el intento reciente con unidad, nivel, puntaje, estado (**Superada** o **En progreso**) y botón directo para abrir la evaluación (`/units/:unitId/assessment`).

### 3. Banco de vocabulario buscable (`/vocabulary`, `T-20`)
- [ ] Sin sesión activa, navegar directamente a `/vocabulary` y confirmar redirección a `/login?returnTo=%2Fvocabulary`; al iniciar sesión, verificar regreso automático a `/vocabulary`.
- [ ] Con sesión activa, abrir **Vocabulario** desde la barra de navegación superior y comprobar `aria-current="page"`, cabecera editorial (inglés internacional base US con notas UK), contador `Mostrando X de Y términos` y ausencia total de elementos `<audio>` vacíos o scroll horizontal en móvil (`360 px`) *(desde `v0.5.0` / `T-29`, muestra botones de voz sintetizada US/UK cuando el navegador lo soporta)*.
- [ ] Probar búsqueda insensible a tildes y mayúsculas sobre términos en inglés, variantes UK (`uk_form`), significados en español y ejemplos; combinar con filtros de nivel (`Todos`, `A1`, `A2`, `B1`) y prioridad (`Todas`, `Alta`, `Media`, `Baja`).
- [ ] Forzar una combinación sin coincidencias, comprobar el estado vacío con botón **Limpiar filtros** y confirmar que al pulsar **Abrir unidad** en una tarjeta navega correctamente a `/units/:unitId`.
- [ ] Verificar en **DevTools → Network** que `/vocabulary` consulta únicamente `levels` y `units` publicados sin claves privadas ni llamadas a `exercise_answer_keys` o `assessment_answer_keys`.

## Guía de prueba funcional de Fase 4 (`v0.4.0`: Reportes de contenido, Perfil `/profile` y filtros por nivel en `/review`)

### 1. Reportes de errores de contenido y triaje administrativo (`T-21`)
- [ ] En una lección publicada (`/lessons/A1-U01-L01`) y en una evaluación de unidad (`/units/A1-U01/assessment`), abrir el panel **Reportar un error** (navegable con teclado) y comprobar que no interfiere con el envío de ejercicios ni evaluaciones.
- [ ] Intentar enviar con menos de 10 caracteres útiles y verificar el aviso de validación en español; luego enviar un reporte válido eligiendo categoría y descripción (`10..1000` caracteres) y comprobar confirmación visible.
- [ ] Con una cuenta de rol `admin`, abrir `/admin`, localizar la sección **Reportes de contenido**, filtrar por estado (`Todos`, `Abiertos`, `En revisión`, `Resueltos`, `Descartados`), añadir una nota breve de resolución y cambiar el estado (`En revisión` → `Resuelto` o `Descartado`), verificando persistencia tras recargar.
- [ ] Con una cuenta `learner`, comprobar que `/admin` sigue mostrando **Acceso restringido** sin exponer reportes de otros estudiantes.

### 2. Perfil editable del estudiante (`/profile`, `T-22`)
- [ ] Sin sesión activa, navegar a `/profile` y confirmar redirección segura a `/login?returnTo=%2Fprofile`; tras iniciar sesión, verificar regreso automático a `/profile`.
- [ ] Con sesión activa, abrir **Perfil** desde la navegación principal (`aria-current="page"`), comprobar el correo electrónico en solo lectura, el estado **Confirmado (+18)** (sin fecha de nacimiento) y el idioma **Español neutro**.
- [ ] Editar el **Nombre visible** (por ejemplo `"Ana García"`), pulsar **Guardar cambios** y volver al Panel (`/`): comprobar que el saludo personal se actualiza al instante sin recargar la página y persiste al recargar.
- [ ] Volver a `/profile`, pulsar **Quitar nombre visible** y confirmar que el saludo en `/` vuelve a mostrar el correo electrónico como respaldo.

### 3. Filtros por nivel en el Centro de Repaso (`/review`, `T-23`)
- [ ] Con una cuenta que tenga ítems de repaso en más de un nivel (por ejemplo `A1`, `A2` y/o `B1`), abrir `/review` y comprobar que cada ítem vencido y próximo muestra su insignia de nivel (`Nivel A1`/`A2`/`B1`) y unidad (`A1-U01`, `A2-U01`, `B1-U01`).
- [ ] Probar la barra de filtros (`Todos`, `A1`, `A2`, `B1`) solo con teclado y en móvil (`360 px`, sin scroll horizontal): verificar `aria-pressed="true"` en el botón activo, contadores de pendientes por nivel y actualización del encabezado (`Pendientes ahora: X` y `Total global pendientes: Y` cuando difiere).
- [ ] Seleccionar un nivel sin ítems programados y comprobar el estado vacío con el botón **Ver todos los niveles** que restaura la vista global; si un nivel solo tiene próximos repasos (0 vencidos), verificar el aviso en la sección de vencidos manteniendo visibles los próximos repasos de ese nivel.
- [ ] Resolver correctamente un ítem vencido en `A1` y, antes de recargar la cola, cambiar el filtro a `A2`: comprobar que el aviso de resultado completado de `A1` se limpia y se muestra inmediatamente el ejercicio activo de `A2`.

### 4. Práctica de lección en bloque, corrección de errores y aviso tras 2 fallos (`T-25`)
- [ ] En la sección **Práctica** de cualquier lección (`L01`–`L05`), comprobar que no hay botones individuales de *«Comprobar respuesta»* debajo de cada ejercicio y que al final aparece un único botón **Revisar respuestas**.
- [ ] Pulsar **Revisar respuestas** dejando preguntas sin contestar: comprobar alerta accesible (`role="alert"`) indicando cuántos ejercicios faltan sin realizar llamadas al servidor.
- [ ] Responder todos los ejercicios fallando más del `20 %` (por ejemplo acertando `2 de 6`): comprobar que los acertados quedan bloqueados con insignia **Acertada**, los fallados muestran feedback en español sin revelar la respuesta correcta y el botón pasa a **Revisar correcciones**.
- [ ] Corregir solo los errores y volver a fallar una 2.ª vez seguida `< 80 %`: comprobar que aparece el aviso empático recomendando repasar con los botones **Repasar explicación** (vuelve al inicio de la lección) y **Reiniciar práctica desde cero** (limpia borradores y desbloquea todas las tarjetas), sin impedir seguir corrigiendo si el estudiante lo prefiere.
- [ ] Corregir los ejercicios pendientes hasta alcanzar `>= 80 %` (`Práctica superada`) y confirmar que `/review` (`ReviewCenterView`) y `/units/:unitId/assessment` (`UnitAssessmentView`) conservan intacto su comportamiento habitual.

### 5. Requisito mínimo en pantalla para Aplicación guiada (`T-26`)
- [ ] En una lección aún no completada (`L01`–`L05`), entrar a la sección **Aplicación guiada** (`production`) y comprobar que aparece el bloque **Requisitos para avanzar** con insignia **Pendiente para continuar**, contadores en vivo y que tanto **Siguiente** como **Cierre y reflexión** en el índice lateral están deshabilitados.
- [ ] Probar escribir solo espacios o un texto corto (`< 20` caracteres o `< 4` palabras) y confirmar que el bloqueo se mantiene; luego escribir un borrador válido sin marcar todas las casillas de autoevaluación y comprobar que sigue bloqueado.
- [ ] Volver a una sección anterior (por ejemplo Vocabulario o Explicación) y regresar a **Aplicación guiada**: confirmar que el borrador escrito y las casillas marcadas se conservan intactos.
- [ ] Marcar todas las casillas de autoevaluación/rúbrica: verificar que la insignia cambia a **Lista para continuar** y se habilitan **Siguiente** y **Cierre y reflexión**.
- [ ] En una lección ya completada (`Repasar lección`), comprobar que la navegación por **Aplicación guiada** y **Cierre y reflexión** es 100 % libre sin exigir volver a escribir el borrador.

### 6. Bloqueo estricto por nivel y examen de salto de nivel (`T-27`)
- [ ] Con una cuenta nueva (sin aprobar `A1-U01-ASSESS`), abrir `/` y comprobar que en el selector de nivel `A2` y `B1` muestran candado accesible (`sr-only`), mientras `A1` permanece desbloqueado.
- [ ] Seleccionar `B1` en `/`: comprobar la tarjeta **Nivel bloqueado** indicando que primero debe desbloquear `A2`, sin mostrar botón de salto directo a `B1` y ofreciendo ir a `A2`.
- [ ] Seleccionar `A2` en `/`: comprobar la tarjeta **Nivel bloqueado** con los dos caminos (cursar `A1` paso a paso o presentar examen de salto) y pulsar **Hacer examen para desbloquear A2** → navega a `/units/A1-U01/assessment?mode=placement`.
- [ ] Abrir `/units/A2-U01` estando `A2` bloqueado: verificar el banner de nivel bloqueado, que `A2-U01-L01` muestra el aviso de nivel bloqueado (botón deshabilitado) y que la tarjeta de evaluación permanece bloqueada.
- [ ] Navegar directamente a `/units/A2-U01/assessment?mode=placement` (con `A2` bloqueado) y `/units/B1-U01/assessment?mode=placement`: confirmar pantallas dedicadas **Primero desbloquea el nivel anterior** y **Esta evaluación no está disponible como examen de salto** sin mostrar barra de progreso de lecciones.
- [ ] En `/units/A1-U01/assessment?mode=placement`, comprobar insignia **Examen para desbloquear el nivel A2**, reprobar primero con `< 80 %` (`A2` sigue bloqueado y no se revelan respuestas) y luego aprobar con `>= 80 %`: verificar el botón directo **Ir al nivel A2** navegando a `/units/A2-U01` ya desbloqueado y que `B1` ahora ofrece examen de salto desde `A2-U01`.

## Guía de prueba funcional de Fase 5 (`v0.5.0`: Audio accesible en lecciones y vocabulario US/UK)

### 1. Reproductor de escucha, diálogos y lectura en lecciones (`T-28`)
- [ ] En una sección **Escucha** (`listening`, por ejemplo en `A1-U01-L04`), comprobar que aparece el reproductor **Escuchar guion completo** con la velocidad recomendada preseleccionada según `planned_speech_rate_wpm` (por ejemplo `0.75x` para `100 palabras/min`) y sin elementos `<audio>` vacíos.
- [ ] Pulsar **Escuchar** (y probar **Pausar**, **Reanudar**, **Detener** y cambio de velocidad `0.75x` / `1x` / `1.15x` solo con teclado): comprobar que la línea activa se resalta con borde e indicador **Reproduciendo**, que pulsar **Ocultar transcripción (practicar oído)** oculta el guion para practicar comprensión auditiva y **Mostrar transcripción** lo restaura, y que cambiar de sección detiene el audio automáticamente.
- [ ] En una sección **Diálogo** (`dialogue`), comprobar la reproducción completa del diálogo con resaltado por turno y el botón individual **Escuchar línea** junto a cada intervención.
- [ ] En una sección **Lectura** (`reading`), comprobar que **Escuchar lectura completa** lee párrafo por párrafo resaltando el párrafo activo.
- [ ] En un navegador o entorno sin síntesis de voz disponible, comprobar que se muestra un aviso honesto sin botones rotos y conservando la transcripción y guía de lectura completas.

### 2. Pronunciación US/UK en vocabulario y ejemplos (`T-29`)
- [ ] En las secciones **Vocabulario** (`vocabulary`) y **Ejemplos** (`examples`) de una lección publicada (`/lessons/A1-U01-L01`), comprobar que cada término ofrece botón de pronunciación **US** (`en-US`), botón **UK** (`en-GB`) únicamente cuando existe `uk_form` y botón para escuchar la oración de ejemplo en inglés.
- [ ] Pulsar un botón de pronunciación y, mientras está activo (`aria-pressed="true"`), pulsar otro botón distinto: confirmar que el primero se desactiva limpiamente (`onCancel`) sin solapamiento de audio y que cambiar de sección dentro de la lección detiene la reproducción automáticamente.
- [ ] En la vista de unidad (`/units/:unitId`, desplegable *Vocabulario clave*) y en el banco multi-nivel `/vocabulary`: comprobar que los botones US/UK y de ejemplo funcionan con teclado, mantienen la interfaz limpia sin scroll horizontal en móvil (`360 px`) y no renderizan botones muertos en navegadores sin síntesis de voz disponible.

## Guía de prueba funcional de Fase 6 (`v0.6.0`: Audio neural natural Kokoro-82M y cobertura del 100 % del inglés)

### 1. Audio neural MP3 y voces alternas por hablante (`T-31`, `T-32`)
- [ ] Abrir **DevTools → Network** y reproducir una sección **Diálogo** (`dialogue`) y una sección **Escucha** (`listening`, p. ej. `A1-U01-L01` y `A1-U01-L04`): confirmar que las peticiones cargan clips `/audio/<16hex>.mp3` propios del dominio (código `200`, `Cache-Control: public, max-age=31536000, immutable`, cero peticiones a terceros), con voz natural neural y alternancia de voz entre hablantes distintos (`Elena` / `Kenji`, etc.).
- [ ] En **Vocabulario** (`vocabulary` y `/vocabulary`), reproducir un término con variante US y UK (p. ej. `apartment` / `flat`): confirmar que suenan voces neurales diferenciadas `en-US` y `en-GB` sin retrasos ni solapamientos.
- [ ] Probar velocidades `0.75x`, `1x` y `1.15x`, pausa/reanudación y detención en `<LessonAudioPlayer>` solo con teclado y en móvil (`360 px`, sin scroll horizontal).

### 2. Cobertura del 100 % del inglés en lecciones, práctica, `/review` y evaluaciones (`T-33`)
- [ ] En `/units/A1-U01` (`UnitDetailView`) y `/lessons/A1-U01-L01` (`LessonPlayerView`), comprobar `<SpeakButton>` junto al título en inglés de la unidad, los objetivos comunicativos en inglés, el título de la lección, el título y glosario de la sección **Lectura** (`reading`) y la respuesta modelo de **Aplicación guiada** (`production`) cuando está desplegada.
- [ ] En la sección **Práctica** (`PracticeBatchSection`) de una lección:
  - En `multiple_choice` y `reading_comprehension`, pulsar **Escuchar** en una opción y verificar que reproduce el inglés **sin seleccionar el radio button** de esa opción.
  - En `true_false`, comprobar el botón de audio junto a la afirmación en inglés (sin botón sobre las opciones bilingües *True (Verdadero)* / *False (Falso)*).
  - En `fill_in_the_blank`, `sentence_transformation` y `short_answer`, comprobar el botón de audio junto al enunciado/estímulo en inglés (`stimulus`).
  - En `matching`, comprobar los botones de audio junto a cada elemento de la izquierda y en la lista de referencia de opciones disponibles sin interferir con el `<select>` nativo.
  - Enviar una ronda con al menos un error y un acierto: comprobar en `ExerciseFeedbackPanel` que `example_en` tiene botón de audio, que la respuesta esperada (`correct_answer_display`) solo muestra texto y botón de audio en los ejercicios acertados y **nunca en los fallados**.
- [ ] En el **Centro de Repaso** (`/review`, `ReviewCenterView`), comprobar que el ejercicio activo ofrece botones de audio (sin seleccionar radios al pulsar **Escuchar**) y que al responder aparece `<SpeakButton>` junto al ejemplo en inglés del feedback (haciendo fallback limpio a Web Speech si el ejemplo dinámico no está en `public/audio/`).
- [ ] En la **Evaluación de unidad** (`/units/A1-U01/assessment`, `UnitAssessmentView`), comprobar:
  - `<LessonAudioPlayer>` sobre la lectura de referencia (`reading_stimulus`) con reproducción párrafo a párrafo y resaltado del párrafo activo (`Reproduciendo`), además de `<SpeakButton>` en el título de lectura y título de evaluación.
  - `<SpeakButton>` en ítems de opción múltiple (sin marcar el radio al escuchar), `true_false`, `stimulus` y `matching`.
  - En **Tarea productiva guiada**, desplegar **Mostrar respuesta modelo** y comprobar el botón **Escuchar respuesta modelo**.
  - Tras enviar la evaluación, comprobar en el desglose de resultados (`AssessmentResultsPanel`) el botón de audio en `example_en` (y en respuesta esperada únicamente en ítems acertados, nunca en los fallados).

## Guía de prueba funcional de Fase 7 (`v0.7.0`: Unidades `A1-U02`, `A2-U02` y `B1-U02`, bloqueo entre unidades y audio neural completo)

### 1. Catálogo ampliado (6 unidades, 30 lecciones) y bloqueo secuencial entre unidades (`T-34`, `T-35`, `T-36`)
- [ ] En el Dashboard (`/`), comprobar al recorrer los niveles `A1`, `A2` y `B1` que cada nivel muestra sus **2 unidades publicadas**: `A1-U01` + `A1-U02` (*Información personal*), `A2-U01` + `A2-U02` (*Viajes y vacaciones*) y `B1-U01` + `B1-U02` (*Perspectivas futuras*), con avance global calculado sobre las **30 lecciones publicadas** (sin promesas CEFR oficiales).
- [ ] Con una cuenta que aún no ha aprobado `A1-U01-ASSESS`, comprobar que `A1-U02` aparece en `/` con la insignia **Unidad bloqueada**.
- [ ] Abrir `/units/A1-U02` estando bloqueada: verificar el banner de **Unidad bloqueada** con acceso directo a la unidad/evaluación previa (`A1-U01`), las lecciones `A1-U02-L01`–`L05` bloqueadas y la evaluación `A1-U02-ASSESS` bloqueada.
- [ ] Navegar directamente a `/lessons/A1-U02-L01` estando `A1-U02` bloqueada y confirmar la pantalla de lección bloqueada (`LESSON_LOCKED`) sin permitir enviar respuestas ni filtrar claves privadas en **DevTools → Network**.
- [ ] Aprobar `A1-U01-ASSESS` con `>= 80 %`: verificar que `A1-U02` se desbloquea automáticamente (`A1-U02-L01` abierta, `L02`–`L05` en orden secuencial intra-unidad), mientras que el nivel `A2` requiere ahora `A1-U02-ASSESS` (o superar el examen de salto `/units/A1-U02/assessment?mode=placement`, disponible desde día 1 para cualquier cuenta con `A1` abierto).
- [ ] Comprobar que lo mismo aplica entre `A2-U01` → `A2-U02` → `B1` (`A2-U02-ASSESS`) y entre `B1-U01` → `B1-U02` (`B1-U01-ASSESS`), y que `/vocabulary` incluye los nuevos términos US/UK de `U02` (`surname`, `holiday`, `timetable`, etc.) sin scroll horizontal en móvil (`360 px`).

### 2. Audio neural Kokoro-82M en `A1-U02`, `A2-U02` y `B1-U02` (`T-37`)
- [ ] Abrir **DevTools → Network** y reproducir diálogos (`dialogue`), escuchas (`listening`) y lecturas (`reading`) en lecciones de `A1-U02`, `A2-U02` y `B1-U02`: confirmar peticiones first-party a `/audio/<16hex>.mp3` (`200`, `Cache-Control: public, max-age=31536000, immutable`, 0 llamadas a terceros) y alternancia automática de voz entre hablantes distintos (`Lucas`, `Daniel`, `Natalia`, etc.).
- [ ] En vocabulario de unidad y `/vocabulary`, probar pronunciación `en-US` y `en-GB` en términos nuevos de `U02` (p. ej. `last name` / `surname`, `vacation` / `holiday`, `schedule` / `timetable`) verificando voces neurales diferenciadas y ausencia de notas editoriales en español leídas en inglés.
- [ ] En las evaluaciones `A1-U02-ASSESS`, `A2-U02-ASSESS` y `B1-U02-ASSESS`, comprobar el reproductor `<LessonAudioPlayer>` sobre la lectura de referencia, los `<SpeakButton>` de opciones/enunciados y respuesta modelo, y confirmar en **DevTools → Network** 0 exposición de `answer_spec` ni `server_only_answer_keys`.

## Guía de prueba funcional de Fase 8 (`v0.8.0`: Audio en Cloudflare R2 y terceras unidades `A1-U03`, `A2-U03` y `B1-U03`)

### 1. Catálogo ampliado (9 unidades, 45 lecciones) y progresión `U02 → U03` y nivel `A2`/`B1` (`T-39`, `T-40`, `T-41`)
- [ ] En el Dashboard (`/`), comprobar al recorrer `A1`, `A2` y `B1` que cada nivel muestra sus **3 unidades publicadas**: `A1-U03` (*Familia y relaciones*), `A2-U03` (*Salud y estilo de vida*) y `B1-U03` (*Trabajo y carrera profesional*), con avance global calculado sobre las **45 lecciones publicadas** (sin promesas CEFR oficiales).
- [ ] Con una cuenta que aún no ha aprobado `A1-U02-ASSESS`, comprobar que `A1-U03` aparece en `/` con insignia **Unidad bloqueada**, que `/units/A1-U03` muestra el banner de unidad bloqueada apuntando a `A1-U02` y que `/lessons/A1-U03-L01` queda bloqueada (`LESSON_LOCKED`).
- [ ] Aprobar `A1-U02-ASSESS` con `>= 80 %`: verificar que `A1-U03` se desbloquea automáticamente (`A1-U03-L01` abierta, `L02`–`L05` en orden secuencial), mientras que el nivel `A2` permanece bloqueado hasta aprobar `A1-U03-ASSESS` (o superar el examen de salto `/units/A1-U03/assessment?mode=placement`).
- [ ] Comprobar que lo mismo aplica entre `A2-U02` → `A2-U03` → `B1` (`A2-U03-ASSESS`) y entre `B1-U02` → `B1-U03` (`B1-U02-ASSESS`), y confirmar en **DevTools → Network** 0 exposición de claves privadas (`answer_spec` / `server_only_answer_keys`).

### 2. Audio neural desde Cloudflare R2 y voces US/UK en `U03` (`T-38`, `T-42`)
- [ ] En producción/preview con `VITE_AUDIO_BASE_URL` apuntando al bucket público de Cloudflare R2 (`english-academy-audio`), abrir **DevTools → Network** y reproducir diálogos (`dialogue`), escuchas (`listening`) y lecturas (`reading`) de `A1-U03`, `A2-U03` y `B1-U03`: confirmar peticiones HTTPS `200` hacia `<VITE_AUDIO_BASE_URL>/<16hex>.mp3` con `Cache-Control: public, max-age=31536000, immutable`, sin errores de CSP (`media-src`) y con alternancia automática de voz entre hablantes distintos (`Daniel`, `Camila`, `Tomas`, `Mateo`, etc.).
- [ ] En vocabulario de unidad y `/vocabulary`, probar pronunciación diferenciada `en-US` y `en-GB` en los términos nuevos de `U03` (`mom` / `mum`, `roommate` / `flatmate`, `pharmacy` / `chemist`, `bandage` / `plaster`, `resume` / `CV`, `raise` / `pay rise`), sin scroll horizontal en móvil (`360 px`).
- [ ] En `A1-U03-ASSESS`, `A2-U03-ASSESS` y `B1-U03-ASSESS`, comprobar el reproductor `<LessonAudioPlayer>` sobre la lectura de referencia, los `<SpeakButton>` de ítems/opciones y respuesta modelo, y confirmar que no existen archivos `.mp3` en `public/audio/`.

## Registro de pruebas manuales

| Fecha | Tarea | Paso | Esperado | Lo que vi | Resultado |
|---|---|---|---|---|---|
| *(Se completará con la primera prueba funcional visible)* | — | — | — | — | — |
