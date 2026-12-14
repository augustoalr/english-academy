# ESTADO del proyecto — English Academy

Última actualización: 2026-12-14 12:10 (+04:00) por Arranque inicial
Nivel de riesgo del proyecto: 2 · Modo profesor: SÍ · Lecciones: `docs/APRENDIZAJE.md`

## Ahora mismo
- En curso: Ninguna tarea iniciada todavía (estructura base del manual recién creada).
- Bloqueado por el humano: Crear repo en GitHub, subir archivos iniciales, activar protección de `main` (PR + check `verify`) y crear proyecto de Supabase para desarrollo/pruebas.
- Próxima tarea propuesta: `T-01` — Base del proyecto (React + TS + Vite + Tailwind + tokens + `verify`).

## Tabla de tareas (Vertical Slice — Piloto A1)

| Tarea | Conversación | Rama | Worktree | PR | Estado | Inicio | Merge | Rondas | Errores atrapados | Nota |
|---|---|---|---|---|---|---|---|---|---|---|
| T-01 Base del proyecto y `verify` | — | — | — | — | ⏳ Pendiente | | | | | Primera tarea recomendada |
| T-02 Esquema BD, perfiles, roles y RLS | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-01 |
| T-03 Auth cuenta A1 (+18) y rutas protegidas | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-02 |
| T-04 Currículo versionado y seed `A1-U01-L01` | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-02 |
| T-05 Validación de 3 ejercicios en servidor | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-04 |
| T-06 Dashboard y catálogo `A1-U01` | — | — | — | — | ⏳ Pendiente | | | | | Depende de T-03, T-04 |
| T-07 Lesson player y 3 ejercicios accesibles | — | — | — | — | ⏳ Pendiente | | | | | Depende de T-05, T-06 |
| T-08 Persistencia de progreso y cierre lección | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-05, T-07 |
| T-09 Smart Review determinista (1 ítem) | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-08 |
| T-10 Publicación admin (versión inmutable) | — | — | — | — | ⏳ Pendiente | | | | | `[DELICADA]` Depende de T-04, T-08 |
| T-11 Preparación Cloudflare Pages y `DEPLOY.md` | — | — | — | — | ⏳ Pendiente | | | | | Depende de T-09, T-10 |
| T-12 Privacidad/Términos (+18) y `CHANGELOG.md` | — | — | — | — | ⏳ Pendiente | | | | | Depende de T-11 |

Estados: ⏳ Pendiente · 🛠️ En curso · 🔍 En revisión · 🔁 Cambios pedidos · ✅ Fusionada · ⛔ Bloqueada

## Pendiente del humano
- [ ] Inicializar Git, crear repositorio en GitHub y subir la estructura inicial a `main`.
- [ ] Activar la protección de `main` en GitHub (PR obligatorio + check `verify` obligatorio) y verificarla con un PR de prueba que falle.
- [ ] Crear el proyecto de Supabase (entorno desarrollo/pruebas) y guardar variables SOLO en local (`.env.local`) y paneles.
- [ ] Crear el proyecto en Cloudflare Pages (cuando lleguemos a `T-11` o desde el inicio para tener previews).

## Problemas abiertos conocidos
- Ninguno por ahora (fase de arranque documental completada).

## Documentos pendientes
- `docs/DEPLOY.md` → se crea en `T-11` (antes del primer deploy a Cloudflare Pages).
- `CHANGELOG.md` → se crea en `T-12` (al cerrar la v0.1.0 del Vertical Slice).
- `docs/PRIVACIDAD_Y_TERMINOS.md` (borrador +18 para aprobación de Augusto) → se crea en `T-12` (antes de abrir a usuarios reales).

## Métricas (actualizar al cerrar cada tarea)
- Lead time medio: — · Bugs en producción este mes: 0 · CAMBIOS NECESARIOS del Revisor: 0
- CI verde al primer intento: 0 / 0 · Lecciones anotadas: 0
