# APRENDIZAJE — lo que aprendo con English Academy

Modo profesor: SÍ · Lo actualiza el Manager al fusionar cada tarea (R-19).
Este archivo vive en `main` (nunca en otra rama) y se actualiza junto con `docs/ESTADO.md`.

## Lecciones (una línea por tarea)

| Fecha | Tarea | PR | Lección (1 línea, palabras simples) | Concepto nuevo | Tipo de error (si hubo) | ¿Repetido? |
|---|---|---|---|---|---|---|
| 2026-12-14 | T-01 | #4 | Separar la pantalla, la lógica y Supabase desde el inicio —y bloquear cruces con ESLint— evita mezclas difíciles de corregir después. | Separación de capas, tokens de diseño y reglas automáticas en ESLint (`verify`) | Ninguno | No |
| 2026-12-15 | T-02 | #8 | En Supabase las tablas y secuencias nuevas heredan permisos por defecto; revocar todo primero y simular eso en pruebas evita falsos positivos de seguridad. | RLS, mínimo privilegio (`REVOKE`/`GRANT`), `pg_default_acl` y esquema `private` | Omisión de contratos/comportamiento del entorno en prompt (atrapado por Revisor antes de codificar) | No |
| 2026-12-15 | T-03 | #11 | Al proteger accesos y recuperación de contraseña, validar rutas de retorno, no hacer consultas dentro de `onAuthStateChange` y no revelar si un correo existe evita fallos de seguridad y bloqueos. | Antienumeración, protección open-redirect, PKCE y concurrencia `PASSWORD_RECOVERY` | Omisión de contratos/comportamiento del entorno en prompt (atrapado por Revisor antes de codificar) | **Sí (2.ª vez → candidata `R-20`)** |
| 2026-12-15 | T-04 | #14 | Separar las claves de respuesta en una tabla con 0 permisos para clientes, usar `CHECK` JSONB recursivo e inmutabilidad en versiones publicadas protege tanto el examen como el historial del alumno. | Inmutabilidad de versiones, FK compuesta, `jsonb_path_exists` recursivo y validación Zod | Fugas de borradores / detalles de `CHECK` y `service_role` en prompt (atrapado por Revisor antes de codificar; mitigado por `R-20`) | Sí (mitigado con `R-20`) |
| 2026-12-15 | T-05 | #17 | Al corregir respuestas en servidor hay que validar claves y tipos exactos del JSON y usar exactamente la misma definición de espacios (incluyendo NBSP) en SQL y TypeScript para evitar trampas y desajustes. | RPC `SECURITY DEFINER`, normalización conservadora, paridad SQL ↔ TS y validación de multiset | Paridad de regex NBSP / claves extra JSONB en prompt (atrapado por Revisor antes de codificar) | Sí (mitigado con `R-20`) |
| 2026-12-17 | T-06 | #19 | Separar las consultas del catálogo de las pantallas con validación de esquema permite cargar datos reales sin mezclar tablas futuras ni filtrar claves privadas. | Enrutamiento protegido con `returnTo`, validación de payloads con Zod y derivación honesta de avance | Ninguno | No |
| 2026-12-17 | T-07 | #21 | Renderizar la lección 100 % desde el JSON publicado y validar antes de enviar que todas las fichas de ordenamiento estén colocadas evita errores evitables y hace la práctica accesible solo con teclado. | Lesson Player dinámico por secciones, reordenamiento accesible sin drag-and-drop y feedback pedagógico por tonos | Ninguno | No |
| 2026-12-22 | T-08 | #24 | Validar en el servidor el envío de todos los ejercicios distintos y proteger las filas ya completadas con `ON CONFLICT` evita trampas de scroll pasivo, duplicados por doble clic y pérdida de progreso al publicar nuevas versiones. | Idempotencia con `FOR UPDATE` + `ON CONFLICT`, trigger `AFTER INSERT` protegido contra regresión y FKs compuestas `MATCH SIMPLE` | Ninguno (prompt `APTO` y PR `APROBADO` a la 1.ª con `R-20`) | No |
| 2026-12-22 | T-09 | #27 | En PostgreSQL `FOR UPDATE` debe acotarse solo a la fila del usuario (nunca al catálogo compartido) y el servidor debe rechazar repasos anticipados (`due_at > now()`) para que nadie burle los intervalos de repaso espaciado. | Bloqueo exclusivo acotado (`FOR UPDATE`), validación temporal `due_at <= now()`, paridad SQL ↔ TS y filtro por `user_id` para admins | `FOR UPDATE` sobre `JOIN` y falta de guarda `due_at <= now()` en borrador de prompt (atrapado por Revisor antes de codificar) | No (nuevo tipo: locks/regla temporal) |
| 2026-12-23 | T-10 | #30 | En flujos de publicación inmutable, retirar la versión anterior antes de promover la nueva, validar que todos los ejercicios pertenezcan a la misma lección y usar `audit_logs` append-only con `on delete restrict` protege el historial sin contradicciones. | Auditoría append-only (`ON DELETE RESTRICT`), orden de transición ante índices únicos parciales y distinción `UNAUTHENTICATED` vs `FORBIDDEN` | Contradicción `ON DELETE SET NULL` + trigger append-only y alcance de retiro de ejercicios en borrador de prompt (atrapado por Revisor antes de codificar) | No (nuevo tipo: integridad referencial en auditoría/publicación) |
| 2026-12-23 | T-11 | #32 | Incluir `_redirects` y `_headers` versionados en `public/` con tests automáticos asegura que el enrutamiento SPA y la política CSP lleguen intactos a Cloudflare Pages sin depender de configuraciones manuales olvidadas. | Fallback SPA (`_redirects`), cabeceras de seguridad HTTP (`_headers` / CSP) y guía operativa de rollback | Ninguno | No |
| 2026-12-23 | T-12 | #34 | Separar las rutas legales públicas (`/privacy` y `/terms`) de las rutas de login permite que cualquier persona consulte privacidad y términos con o sin sesión, sin debilitar la protección de las pantallas privadas. | Rutas públicas legales (`public_legal`), borrador legal `+18` y `CHANGELOG.md` SemVer | Ninguno | No |
| 2026-12-26 | T-13 | #37 | Usar tokens semánticos verificados en contraste, `<progress>` nativo sin estilos inline y una portada pública separada de las rutas protegidas eleva la calidad visual de la academia sin añadir dependencias ni debilitar la seguridad. | Portada pública académica (`/`), `<progress>` nativo accesible y tokens editoriales WCAG 2.2 AA | Ninguno | No |

## Errores que se repiten (candidatos a regla)
- **Regla `R-20` (APROBADA y activada el 2026-12-15 en `AGENTS.md` y `docs/MANAGER.md`) — Pre-chequeo de contratos, entorno y vectores de fallo antes del Revisor:** En tareas `[DELICADA]`, el bloque "Verificado contra" incluye 3 checks obligatorios antes de pasar al Revisor: (1) firmas exactas de tipos y esquema existentes, (2) comportamientos reales por defecto del entorno/SDK (`pg_default_acl`, `onAuthStateChange`, `jsonb_path_exists`), y (3) al menos 3 vectores de fallo o abuso.

## Mi nivel (lo marco yo una vez por semana)

| Tema | Lo puedo explicar | Lo puedo cambiar con ayuda | Lo hago solo |
|---|---|---|---|
| Ramas, Pull Requests y protección de `main` | [ ] | [ ] | [ ] |
| CI (`verify`) y pruebas automatizadas | [ ] | [ ] | [ ] |
| Migraciones de base de datos | [ ] | [ ] | [ ] |
| RLS (reglas de seguridad por usuario en Supabase) | [ ] | [ ] | [ ] |
| Validación en servidor vs. navegador (claves de respuestas) | [ ] | [ ] | [ ] |
| Tokens de diseño y separación de capas | [ ] | [ ] | [ ] |
