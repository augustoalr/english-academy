# ADR 0001 — Stack base y decisiones del piloto (Vertical Slice)

Fecha: 2026-12-14 · Estado: aceptada por Augusto

## Contexto
English Academy cuenta con una especificación completa (`docs/spec/00` al `11`) para 36 unidades y 180 lecciones (A1–B1), con presupuesto inicial cero y la meta de validar el circuito completo de aprendizaje antes de escalar contenido o integrar cobros. Antes de programar el primer Vertical Slice era necesario fijar el stack y 4 decisiones abiertas de `docs/spec/11_DECISIONS_AND_OPEN_QUESTIONS.md`.

## Opciones evaluadas
1. **Edad del piloto:** (A) Solo adultos `+18` en MVP vs. (B) incluir menores desde el primer día (exige consentimiento parental, safeguarding y revisión legal previa, elevando el proyecto a Nivel de Riesgo 4).
2. **Variedad de inglés por defecto:** (A) Inglés internacional base estadounidense (`US`) anotando variantes británicas (`UK`) vs. (B) base británica (`UK`).
3. **Ejercicios del Vertical Slice:** (A) 3 ejercicios de texto (opción múltiple, completar espacios y ordenar palabras) vs. (B) incluir audio/listening grabado desde el día 1 (requiere derechos de voz, grabación y almacenamiento multimedia).
4. **Hosting del frontend:** (A) Cloudflare Pages (alineado con `docs/spec/07`, capa gratuita amplia) vs. (B) Vercel.

## Decisión
- **Stack:** React + TypeScript (estricto) + Vite + Tailwind CSS + Supabase (PostgreSQL, Auth, RLS, RPC) + Cloudflare Pages + GitHub Actions (`verify`).
- **Piloto solo adultos (`+18`):** se exige confirmación simple de mayoría de edad sin guardar fecha de nacimiento.
- **Inglés internacional base `US`:** regla editorial por defecto desde `A1-U01-L01`, anotando diferencias `UK` relevantes.
- **Vertical Slice con 3 ejercicios de texto:** opción múltiple, completar espacios y ordenar palabras; el audio/listening entra en la siguiente iteración.
- **Hosting:** Cloudflare Pages para previews y producción.

## Consecuencias
- **Se gana:** velocidad limpia para completar un Vertical Slice end-to-end con riesgo controlable (Nivel 2 en pruebas), costo cero y reglas claras para contenido y pruebas.
- **Se difiere:** soporte para menores (requerirá ADR nuevo + revisión legal), producción/derechos de audio y pasarela de pagos (Fase 8).
- **Qué vigilar:** mantener el diseño internacionalizable y el modelo de contenido listo para añadir `media_assets` de audio sin rehacer las tablas principales.
