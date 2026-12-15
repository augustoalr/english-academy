# APRENDIZAJE — lo que aprendo con English Academy

Modo profesor: SÍ · Lo actualiza el Manager al fusionar cada tarea (R-19).
Este archivo vive en `main` (nunca en otra rama) y se actualiza junto con `docs/ESTADO.md`.

## Lecciones (una línea por tarea)

| Fecha | Tarea | PR | Lección (1 línea, palabras simples) | Concepto nuevo | Tipo de error (si hubo) | ¿Repetido? |
|---|---|---|---|---|---|---|
| 2026-12-14 | T-01 | #4 | Separar la pantalla, la lógica y Supabase desde el inicio —y bloquear cruces con ESLint— evita mezclas difíciles de corregir después. | Separación de capas, tokens de diseño y reglas automáticas en ESLint (`verify`) | Ninguno | No |
| 2026-12-15 | T-02 | #8 | En Supabase las tablas y secuencias nuevas heredan permisos por defecto; revocar todo primero y simular eso en pruebas evita falsos positivos de seguridad. | RLS, mínimo privilegio (`REVOKE`/`GRANT`), `pg_default_acl` y esquema `private` | Diseño de permisos/pruebas en prompt (atrapado por Revisor antes de codificar) | No |

## Errores que se repiten (candidatos a regla)
- *(Ninguno todavía. Si el mismo tipo de error aparece 2 veces, el Manager propondrá una regla R-20… con su "Por qué" y un control estructural.)*

## Mi nivel (lo marco yo una vez por semana)

| Tema | Lo puedo explicar | Lo puedo cambiar con ayuda | Lo hago solo |
|---|---|---|---|
| Ramas, Pull Requests y protección de `main` | [ ] | [ ] | [ ] |
| CI (`verify`) y pruebas automatizadas | [ ] | [ ] | [ ] |
| Migraciones de base de datos | [ ] | [ ] | [ ] |
| RLS (reglas de seguridad por usuario en Supabase) | [ ] | [ ] | [ ] |
| Validación en servidor vs. navegador (claves de respuestas) | [ ] | [ ] | [ ] |
| Tokens de diseño y separación de capas | [ ] | [ ] | [ ] |
