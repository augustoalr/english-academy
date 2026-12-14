# PRD — English Academy (Resumen ejecutivo del Piloto / Vertical Slice)

Versión: 1.0 · Estado: Aprobado por Augusto el 2026-12-14 (adaptado desde `docs/spec/00` al `11`).
Especificación completa y detallada: `docs/spec/01_PRODUCT_VISION_AND_PRD.md` y resto de archivos en `docs/spec/`.

## 1. Problema
Muchos productos económicos de inglés priorizan rachas o vocabulario aislado en lugar de un curso estructurado. Los hispanohablantes que quieren avanzar de forma seria necesitan un programa secuencial, explicaciones claras en español neutro, práctica en contexto con feedback útil y repaso dirigido a sus puntos débiles.

## 2. Usuarios (Piloto MVP)
- **Principal (confirmado):** adultos hispanohablantes (`+18`) que desean aprender inglés desde nivel A1 a su propio ritmo.
- **Fuera del piloto inicial:** menores de edad (requieren diseño específico, consentimiento parental y revisión legal antes de un lanzamiento público).

## 3. Propuesta de valor
Una academia online internacional, autoguiada y de estética académica sobria que lleva al estudiante paso a paso por A1–B1 con explicaciones en español, práctica interactiva real y repaso determinista.

## 4. MVP — Primer Vertical Slice (antes de escalar a 180 lecciones)
1. Registro, inicio de sesión, cierre de sesión y recuperación de contraseña para adultos (`+18`) con Supabase Auth.
2. Catálogo con 1 unidad publicada (`A1-U01: Introductions`) y 1 lección estructurada y versionada (`A1-U01-L01: Saludos y presentaciones`) en inglés internacional base estadounidense (`US`), anotando variantes británicas (`UK`) cuando aporte valor.
3. Reproductor de lección siguiendo *Understand → Observe → Practice → Apply → Reflect*.
4. 3 tipos de ejercicios de texto (**opción múltiple**, **completar espacios** y **ordenar palabras**) con validación en servidor (sin exponer claves de respuestas en el navegador) y feedback explicativo en español.
5. Finalización de lección y persistencia real del progreso entre sesiones/dispositivos.
6. 1 ítem de repaso programado con *Smart Review* determinista (basado en reglas fijas, sin IA).
7. 1 flujo administrativo mínimo para publicar una versión inmutable de lección con auditoría.

## 5. Fuera de alcance en este Vertical Slice
- Escalar a las 36 unidades / 180 lecciones antes de validar esta rebanada.
- Audio/listening grabado (diferido a la siguiente iteración tras cerrar los 3 ejercicios de texto).
- Pagos y suscripciones (Fase 8, tras validar aprendizaje y costos reales; nunca hardcodear USD 1/mes).
- Profesores en vivo, redes sociales, chat, leaderboards, IA generativa, reconocimiento de voz, apps nativas y afirmaciones de certificación CEFR oficial.

## 6. Requisitos clave
- **Funcionales:** ver `FR-001` a `FR-014` en `docs/spec/01_PRODUCT_VISION_AND_PRD.md` (priorizando en el slice: cuenta, catálogo A1, lección estructurada, 3 ejercicios validados en servidor, intentos y progreso persistente, repaso determinista y publicación admin inmutable).
- **No funcionales:** seguridad en servidor (RLS probado por rol), claves de respuestas ocultas al cliente, diseño mobile-first accesible (meta WCAG 2.2 AA), textos en `i18n` español neutro, contenido exportable y separado del código.

## 7. Plataforma y stack
- **Web responsiva:** React + TypeScript + Vite + Tailwind CSS + Supabase + Cloudflare Pages — motivo: bajo costo operativo (plan gratis en piloto), simplicidad operativa y seguridad directa en BD con RLS (detalle en `docs/adr/0001-stack-y-decisiones-piloto.md`).

## 8. Restricciones
- Presupuesto inicial: cero / capas gratuitas (GitHub, Supabase, Cloudflare Pages).
- Datos sensibles: minimización estricta en piloto `+18` (correo, nombre opcional, progreso; sin fecha de nacimiento ni datos de tarjetas).
- Nivel de riesgo inicial: **Nivel 2** (cuentas/datos de prueba); sube a **Nivel 3** con usuarios adultos reales.

## 9. Criterio de éxito del Vertical Slice
Un usuario de prueba puede registrarse (`+18`), abrir `A1-U01-L01`, resolver los 3 tipos de ejercicios recibiendo explicaciones inmediatas desde el servidor, cerrar sesión, volver a entrar conservando su progreso y ver su ítem programado en el Centro de Repaso — mientras un admin puede publicar una nueva versión inmutable sin romper intentos previos ni exponer claves de respuestas.

## 10. Riesgos principales y mitigaciones
- **Filtración de claves de respuestas en el frontend** → Validación exclusivamente en servidor/RPC y tabla de respuestas bloqueada por RLS.
- **Debilitamiento accidental de RLS o fuga entre usuarios** → Tareas de BD/RLS marcadas `[DELICADA]` con Revisor obligatorio y tests por rol.
- **Sobreconstruir antes de validar** → Bloquear el alcance a `T-01`..`T-12` (Vertical Slice) antes de escalar contenido o pagos.
- **Exposición legal con menores o cobros prematuros** → Piloto estrictamente `+18` y sin pasarela de pagos hasta Fase 8 + revisión legal.
