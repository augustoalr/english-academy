# Guía de despliegue y operación — English Academy

Última actualización: 2026-12-23 · Alcance: Vertical Slice Piloto A1 (`v0.1.0`, solo adultos `+18`).

Esta guía documenta cómo funcionan los entornos de **English Academy**, cómo conectar el repositorio en **Cloudflare Pages**, cómo sincronizar migraciones y URLs de **Supabase**, cómo ejecutar una vuelta atrás (*rollback*) segura y cómo validar cada despliegue.

---

## 1. Arquitectura de entornos

El frontend es una aplicación estática SPA (React + TypeScript + Vite + Tailwind) hospedada en **Cloudflare Pages**, que se comunica únicamente con **Supabase** (Auth, PostgreSQL con RLS y RPCs de servidor) mediante credenciales públicas (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`).

| Entorno | Origen | Hosting frontend | Proyecto Supabase | Uso principal |
|---|---|---|---|---|
| **Local (`dev`)** | Máquina local (`.env.local`, ignorado por git) | Vite (`http://localhost:5173`) | `english-academy-dev` | Desarrollo diario, `npm run verify` y `npm run verify:db` |
| **Preview (PRs)** | Cada Pull Request en GitHub | Cloudflare Pages (`https://<hash>.<proyecto>.pages.dev`) | `english-academy-dev` (**nunca** producción) | Pruebas funcionales en móvil/escritorio antes del merge |
| **Producción (`main`)** | Rama protegida `main` (tras PR + `verify` verde + Revisor si `[DELICADA]`) | Cloudflare Pages (`https://<proyecto>.pages.dev`) | Proyecto Supabase de producción (o piloto dedicado) | Versión oficial publicada para estudiantes del piloto |

### Configuración local mínima
```bash
cp .env.example .env.local
# Completa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY con los valores de english-academy-dev
npm ci
npm run dev
```

Antes de abrir un Pull Request se ejecutan ambos controles locales:
```bash
npm run verify
npm run verify:db
```

---

## 2. Guía paso a paso para conectar Cloudflare Pages (5 minutos, sin CLI de producción)

Esta configuración se realiza una sola vez desde el panel web de Cloudflare por el dueño de la cuenta (Augusto), sin almacenar tokens de producción en el repositorio ni en agentes.

### Paso 1 — Conectar el repositorio de GitHub
1. Ingresa al **Cloudflare Dashboard**.
2. Ve a **Workers & Pages → Create → Pages → Connect to Git**.
3. Autoriza GitHub si es la primera vez y selecciona el repositorio `augustoalr/english-academy`.

### Paso 2 — Configurar el comando de compilación (*Build settings*)
Completa los campos exactamente así:
- **Production branch:** `main`
- **Framework preset:** `Vite` (o `None`)
- **Build command:** `npm run build`
- **Build output directory:** `dist`

### Paso 3 — Configurar variables de entorno (separadas por Preview y Production)
En **Settings → Environment variables**, define las variables para **Production** y para **Preview** por separado:

| Variable | Entorno Preview | Entorno Production |
|---|---|---|
| `NODE_VERSION` | `22` | `22` |
| `VITE_SUPABASE_URL` | URL del proyecto `english-academy-dev` | URL del proyecto Supabase de producción |
| `VITE_SUPABASE_ANON_KEY` | Anon key de `english-academy-dev` | Anon key del proyecto Supabase de producción |
| `VITE_AUDIO_BASE_URL` | `https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio` (opcional; fallback `/audio`) | `https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio` |

> **Regla de seguridad no negociable (`SECURITY.md`, R-11):**
> **JAMÁS** agregues `SUPABASE_SERVICE_ROLE_KEY` ni ningún secreto privado en Cloudflare Pages, en variables `VITE_*` ni en git. Todo lo que lleva prefijo `VITE_` se incrusta en el JavaScript público del navegador.

### Paso 4 — Configurar URLs permitidas en Supabase Auth (obligatorio)
En el proyecto Supabase correspondiente, abre **Authentication → URL Configuration** y configura:

- **Site URL:**
  - `https://<tu-proyecto>.pages.dev`
- **Redirect URLs** (añadir una por línea):
  - `https://<tu-proyecto>.pages.dev/**` (producción)
  - `https://*.<tu-proyecto>.pages.dev/**` (previews automáticos de cada PR)
  - `http://localhost:5173/**` (desarrollo local)

> **Por qué es obligatorio:** `src/services/supabaseClient.ts` utiliza el flujo `pkce` de Supabase Auth. Si una URL no está incluida en *Redirect URLs*, la confirmación de correo de registro y el enlace de recuperación de contraseña (`/reset-password`) serán rechazados por Supabase.

### Paso 5 — Enrutamiento SPA, cabeceras de seguridad y CDN de audio (Cloudflare R2)
Durante `npm run build`, Vite copia automáticamente los archivos de `public/` a `dist/`:
- `public/_redirects`: define `/* /index.html 200` para que recargar o abrir directamente rutas SPA (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/units/:unitId`, `/lessons/:lessonId`, `/review`, `/admin`) no devuelva `404`. Cloudflare Pages sirve primero los archivos estáticos reales (`/assets/*`) y aplica `_redirects` solo cuando no existe archivo físico.
- `public/_headers`: aplica cabeceras de seguridad (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` y `Content-Security-Policy` restrictiva con `script-src 'self'`, `media-src 'self' https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev` y `connect-src 'self' https://*.supabase.co wss://*.supabase.co`), cacheo inmutable para `/assets/*` y `/audio/*`, y `Cache-Control: no-cache` para `/index.html`.
- **Cloudflare R2 (`english-academy-audio`):** los MP3 neurales pre-generados (Kokoro-82M) no se almacenan en Git (`public/audio/*.mp3` está en `.gitignore`). Se alojan en el bucket público de **Cloudflare R2** `english-academy-audio` bajo el prefijo `https://pub-123d063e30094d9ebb415d999adbe92b.r2.dev/audio` con `Content-Type: audio/mpeg` y `Cache-Control: public, max-age=31536000, immutable`. El cliente lee `VITE_AUDIO_BASE_URL` mediante `resolveConfiguredNeuralAudioBasePath` (`src/domain/neuralAudioManifest.ts`), validando que solo se acepten URLs `https://` seguras (sin credenciales/query/hash), `http://localhost` / `http://127.0.0.1` o rutas relativas `/...`, con respaldo seguro a `/audio`.

---

## 3. Migraciones de base de datos y orden de despliegue

La única fuente de verdad del esquema de base de datos es la carpeta `supabase/migrations/`. **Nunca** se deben realizar cambios manuales en PostgreSQL sin su migración versionada y revisada.

### Migraciones del Vertical Slice (en orden estricto de aplicación)

| Orden | Archivo en `supabase/migrations/` | Tarea | Contenido principal |
|---:|---|---|---|
| 1 | `20261214000100_initial_profiles_roles_rls.sql` | `T-02` | `roles`, `profiles` (`+18`), `user_roles`, esquema `private`, `private.is_admin()`, trigger `handle_new_user` y RLS |
| 2 | `20261215000100_curriculum_versioning_and_seed_a1_u01_l01.sql` | `T-04` | Catálogo curricular, versiones inmutables, tabla aislada `exercise_answer_keys` y semilla `A1-U01` / `A1-U01-L01` |
| 3 | `20261215000200_exercise_attempts_and_submit_rpc.sql` | `T-05` | `exercise_attempts` (append-only), `private.normalize_exercise_text` y RPC `submit_exercise_attempt` |
| 4 | `20261217000100_lesson_progress_and_complete_lesson.sql` | `T-08` | `lesson_progress`, trigger de sincronización y RPC idempotente `complete_lesson` |
| 5 | `20261222000100_smart_review_schedule_and_rpc.sql` | `T-09` | `review_items`, `user_review_schedule`, planificador determinista, triggers y RPC `submit_review_attempt` |
| 6 | `20261222000200_admin_audit_logs_and_publish_rpc.sql` | `T-10` | `audit_logs` (append-only) y RPCs `create_lesson_draft_from_published` y `publish_lesson_version` |

### Regla de despliegue seguro
1. Toda migración se valida primero en local y CI con `npm run verify:db` (tests de RLS, permisos mínimos y funciones en PGlite) y cuenta con aprobación del Revisor (`[DELICADA]`).
2. Aplicar la migración en el proyecto Supabase objetivo junto con el merge del PR correspondiente, priorizando cambios aditivos compatibles hacia atrás para evitar cortes entre el frontend saliente y el entrante.
3. Inmediatamente después de aplicar migraciones en Supabase, revisar **Database → Advisors / Security Advisor** (o ejecutar `get_advisors`) para confirmar que no hay tablas expuestas sin RLS, funciones con `search_path` mutable ni privilegios excesivos.

---

## 4. Procedimiento de vuelta atrás (*rollback*)

### Frontend (Cloudflare Pages)
- **Rollback inmediato (1 clic, menos de 1 minuto):**
  1. Abre **Cloudflare Dashboard → Workers & Pages → tu proyecto → Deployments**.
  2. Ubica el último despliegue de producción en estado sano.
  3. Abre el menú (`...`) de ese despliegue y selecciona **Rollback to this deployment**.
- **Sincronización permanente en Git:**
  - Después de estabilizar producción con el rollback en 1 clic, abre un PR con `git revert <commit_sha>` sobre `main` y fusiónalo tras `verify` verde para que `main` vuelva a coincidir con lo desplegado.

### Base de datos (Supabase)
- Las migraciones incrementales recientes (`T-08`, `T-09`, `T-10`) documentan en su encabezado SQL el bloque de rollback ordenado (`DROP TRIGGER`, `DROP FUNCTION`, `DROP TABLE` / `DROP CONSTRAINT`) para entornos de prueba sin pérdida colateral en tablas previas.
- **Cuando ya existan datos reales de usuarios (piloto activo o producción):**
  - **NO ejecutar `DROP TABLE` manuales** que destruyan intentos, progreso o historial de repaso.
  - Si el incidente es de lógica en una RPC o política, aplicar una **migración correctiva hacia adelante (*roll-forward*)** revisada.
  - Si se requiere revertir un cambio destructivo o corrupción de datos, **restaurar un backup/exportación previa** de Supabase antes de reabrir tráfico.
- **Política fija:** jamás dejar cambios ad-hoc sin reflejarlos en `supabase/migrations/`.

---

## 5. Backups y límites de los planes gratuitos (piloto)

### Estrategia de backups
- **Plan Free de Supabase (piloto interno / pruebas):** Supabase Free no incluye backups automáticos diarios administrados. Antes de abrir el piloto a usuarios reales y antes de aplicar migraciones mayores, realiza una exportación manual con `pg_dump` usando la cadena de conexión directa de Postgres y verifica al menos una vez que el volcado se puede restaurar en un entorno de prueba.
- **Paso a usuarios reales continuos (Supabase Pro):** activar backups automáticos diarios (y recuperación punto en el tiempo si el riesgo sube a nivel 3–4).

### Límites orientativos gratuitos a vigilar en el piloto
- **Cloudflare Pages (Free):**
  - Hasta **500 builds/mes** (suficiente para previews de PR y deploys de `main`).
  - **Ancho de banda y solicitudes ilimitadas** para archivos estáticos.
  - Despliegues de preview automáticos por PR y rollback instantáneo incluidos.
- **Cloudflare R2 (Free):**
  - Hasta **10 GB/mes** de almacenamiento gratuito (el corpus actual de 1,167 MP3 ocupa ~25 MB, < 0.3 % de la cuota).
  - **0 egress** (sin costo por transferencia de salida hacia estudiantes), 10 millones de lecturas Clase B y 1 millón de escrituras Clase A gratuitas al mes.
- **Supabase (Free):**
  - Hasta **500 MB** de base de datos PostgreSQL y límite mensual de tráfico/egress.
  - **Pausa automática tras 7 días de inactividad:** si un proyecto de pruebas o piloto no recibe tráfico durante una semana, Supabase lo pausa. Puedes reactivarlo en **Supabase Dashboard → Restore project** (tarda unos minutos). Antes de invitar a estudiantes reales de forma continua, evalúa actualizar a Supabase Pro para evitar pausas inesperadas y contar con backups diarios.

---

## 6. Verificación post-deploy (*smoke test* en 2 minutos)

Ejecuta estas comprobaciones después de cada despliegue relevante en Preview o Producción:

1. **Portada pública y redirección sin sesión:** abre `https://<url-deploy>/` en una ventana de incógnito y confirma que carga la portada pública académica con accesos a `/register` y `/login`; luego abre `https://<url-deploy>/units/A1-U01` (o `/review`) sin sesión y confirma que redirige automáticamente a `/login?returnTo=...`.
2. **SPA routing (`_redirects`):** con sesión iniciada (o en incógnito), abre o recarga directamente `https://<url-deploy>/units/A1-U01` y `https://<url-deploy>/reset-password`. El navegador debe cargar la aplicación con código HTTP `200` (nunca una página `404` de Cloudflare).
3. **Cabeceras HTTP (`_headers`):** abre DevTools → pestaña **Network**, recarga `/` y revisa las *Response Headers*:
   - En el documento HTML: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, `Content-Security-Policy` y `Cache-Control: no-cache` (en `/index.html`).
   - En cualquier archivo `/assets/*.js` o `/assets/*.css`: `Cache-Control: public, max-age=31536000, immutable`.
4. **Cero fuga de claves de respuestas:** entra a `/lessons/A1-U01-L01`, responde un ejercicio y revisa las respuestas JSON en DevTools → **Network**. Confirma que ninguna llamada devuelve `exercise_answer_keys`, `answer_spec`, `correct_option_id` ni `expected_answer`.
5. **Cero secretos en el bundle:** comprueba en la pestaña **Sources** / **Network** (o sobre `dist/assets/*.js`) que solo existen referencias a `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, jamás `SUPABASE_SERVICE_ROLE_KEY`.
