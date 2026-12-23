# English Academy

Academia online internacional de inglés (A1, A2 y B1), autoguiada y con explicaciones en español neutro.

## Enfoque actual: Vertical Slice (Piloto A1, +18)
Antes de producir las 36 unidades y 180 lecciones, construimos una primera rebanada vertical completa:
- 1 cuenta de estudiante adulto (`+18`) con autenticación real en Supabase.
- 1 unidad publicada (`A1-U01: Introductions`) y 1 lección (`A1-U01-L01: Saludos y presentaciones`) en inglés internacional base estadounidense (US), anotando variantes británicas (UK) cuando aporte valor.
- 3 tipos de ejercicios de texto (opción múltiple, completar espacios y ordenar palabras) con validación en servidor y explicación inmediata en español.
- Persistencia de progreso entre sesiones, 1 ítem de repaso inteligente (*Smart Review* determinista) y 1 flujo de publicación administrativa con versiones inmutables.

## Stack
- **Frontend:** React + TypeScript (estricto) + Vite + Tailwind CSS.
- **Backend / BD:** Supabase (PostgreSQL, Auth y Row Level Security).
- **Hosting:** Cloudflare Pages.
- **CI:** GitHub Actions (check obligatorio `verify`).

## Documentación clave
- [AGENTS.md](AGENTS.md) — Reglas permanentes del proyecto (R-01 a R-19 + reglas académicas y de seguridad).
- [docs/PRD.md](docs/PRD.md) — Resumen de producto y decisiones del piloto.
- [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) — Arquitectura, capas y modelo de datos del Vertical Slice.
- [docs/MANAGER.md](docs/MANAGER.md) — Rutina operativa del Manager.
- [docs/ESTADO.md](docs/ESTADO.md) — Pizarra viva de tareas y estado real.
- [docs/TAREAS.md](docs/TAREAS.md) — Backlog del Vertical Slice (`T-01` a `T-12`).
- [docs/APRENDIZAJE.md](docs/APRENDIZAJE.md) — Cuaderno de lecciones (Modo profesor: SÍ).
- [docs/PRUEBAS.md](docs/PRUEBAS.md) — Plan de pruebas, guía QA del Vertical Slice, rendimiento y accesibilidad.
- [docs/DEPLOY.md](docs/DEPLOY.md) — Guía de despliegue en Cloudflare Pages, entornos, migraciones, rollback y límites gratuitos.
- [docs/PRIVACIDAD_Y_TERMINOS.md](docs/PRIVACIDAD_Y_TERMINOS.md) — Borrador de Privacidad y Términos de Uso del piloto (`+18`, sin cobros ni certificación CEFR oficial).
- [CHANGELOG.md](CHANGELOG.md) — Registro de cambios del proyecto en formato Keep a Changelog + SemVer (`v0.1.0`).
- [SECURITY.md](SECURITY.md) — Inventario de secretos (solo nombres) y reglas de seguridad.
- [docs/spec/INDEX.md](docs/spec/INDEX.md) — Especificación completa original (`00` al `11`).

## Instalación y ejecución local
*(Disponible desde `T-01`; requiere Node.js 22+ y el comando `npm run verify` ya está activo)*

```bash
cp .env.example .env.local
# Rellena VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY con tus datos de Supabase de pruebas
npm ci
npm run dev
```

## Verificación completa (igual que el CI)
```bash
npm run verify
```
