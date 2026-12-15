# APRENDIZAJE — lo que aprendo con English Academy

Modo profesor: SÍ · Lo actualiza el Manager al fusionar cada tarea (R-19).
Este archivo vive en `main` (nunca en otra rama) y se actualiza junto con `docs/ESTADO.md`.

## Lecciones (una línea por tarea)

| Fecha | Tarea | PR | Lección (1 línea, palabras simples) | Concepto nuevo | Tipo de error (si hubo) | ¿Repetido? |
|---|---|---|---|---|---|---|
| 2026-12-14 | T-01 | #4 | Separar la pantalla, la lógica y Supabase desde el inicio —y bloquear cruces con ESLint— evita mezclas difíciles de corregir después. | Separación de capas, tokens de diseño y reglas automáticas en ESLint (`verify`) | Ninguno | No |
| 2026-12-15 | T-02 | #8 | En Supabase las tablas y secuencias nuevas heredan permisos por defecto; revocar todo primero y simular eso en pruebas evita falsos positivos de seguridad. | RLS, mínimo privilegio (`REVOKE`/`GRANT`), `pg_default_acl` y esquema `private` | Omisión de contratos/comportamiento del entorno en prompt (atrapado por Revisor antes de codificar) | No |
| 2026-12-15 | T-03 | #11 | Al proteger accesos y recuperación de contraseña, validar rutas de retorno, no hacer consultas dentro de `onAuthStateChange` y no revelar si un correo existe evita fallos de seguridad y bloqueos. | Antienumeración, protección open-redirect, PKCE y concurrencia `PASSWORD_RECOVERY` | Omisión de contratos/comportamiento del entorno en prompt (atrapado por Revisor antes de codificar) | **Sí (2.ª vez → candidata `R-20`)** |

## Errores que se repiten (candidatos a regla)
- **Propuesta `R-20` (pendiente de OK de Augusto) — Pre-chequeo de contratos, entorno y vectores de fallo antes del Revisor:** En tareas `[DELICADA]`, el bloque "Verificado contra" debe incluir 3 checks obligatorios antes de pasar al Revisor: (1) firmas exactas de tipos existentes reutilizados, (2) comportamientos reales por defecto del entorno/SDK (p. ej. `pg_default_acl`, `onAuthStateChange`), y (3) al menos 3 vectores de fallo o abuso. **Por qué:** ocurrió 2 veces (`T-02` y `T-03`) que el Revisor pidió cambios al borrador de prompt por esos detalles. **Control estructural:** añadir el sub-bloque de 3 checks en la rutina del Manager (`docs/MANAGER.md`).

## Mi nivel (lo marco yo una vez por semana)

| Tema | Lo puedo explicar | Lo puedo cambiar con ayuda | Lo hago solo |
|---|---|---|---|
| Ramas, Pull Requests y protección de `main` | [ ] | [ ] | [ ] |
| CI (`verify`) y pruebas automatizadas | [ ] | [ ] | [ ] |
| Migraciones de base de datos | [ ] | [ ] | [ ] |
| RLS (reglas de seguridad por usuario en Supabase) | [ ] | [ ] | [ ] |
| Validación en servidor vs. navegador (claves de respuestas) | [ ] | [ ] | [ ] |
| Tokens de diseño y separación de capas | [ ] | [ ] | [ ] |
