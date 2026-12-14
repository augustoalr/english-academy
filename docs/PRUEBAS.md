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

## Registro de pruebas manuales

| Fecha | Tarea | Paso | Esperado | Lo que vi | Resultado |
|---|---|---|---|---|---|
| *(Se completará con la primera prueba funcional visible)* | — | — | — | — | — |
