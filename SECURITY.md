# Seguridad — English Academy

Baseline completo de seguridad y privacidad en `docs/spec/08_SECURITY_PRIVACY_AND_ACCESSIBILITY.md`.

## Avisar de un fallo de seguridad
- Si detectas un fallo o una exposición de credenciales, contacta directamente con Augusto (dueño del producto). No abras un issue público con detalles explotables ni pegues valores de claves en chats o PRs.

## Inventario de secretos (solo NOMBRES, nunca valores)

| Variable | Para qué | Dónde vive | Entorno | Última rotación |
|---|---|---|---|---|
| `VITE_SUPABASE_URL` | URL pública del proyecto Supabase | `.env.local` y panel de Cloudflare Pages | dev / preview / prod | Pendiente de crear |
| `VITE_SUPABASE_ANON_KEY` | Clave pública anónima (sujeta a RLS) | `.env.local` y panel de Cloudflare Pages | dev / preview / prod | Pendiente de crear |
| `SUPABASE_SERVICE_ROLE_KEY` | Operaciones privilegiadas SOLO en servidor/CI seguro | Panel de Supabase / GitHub Secrets (jamás en frontend) | dev / prod | Pendiente de crear |

## Reglas no negociables
- Ningún secreto en git, en el frontend ni en variables públicas (`VITE_*` / `NEXT_PUBLIC_*`).
- **Sin claves de respuestas en el cliente:** las claves (`answer_spec` / tablas de respuestas) y la evaluación oficial se ejecutan únicamente en servidor/BD.
- **RLS activo en todas las tablas** con datos de usuario, roles, progreso, borradores o claves de respuesta; todo cambio de RLS o migración lleva marca `[DELICADA]` y aprobación del Revisor.
- Nunca debilitar RLS para hacer pasar una prueba.
- Nunca confiar en un `user_id` enviado desde el navegador para autorizar lectura o escritura; usar `auth.uid()` en el servidor/BD.
- Piloto solo adultos (`+18`): no recolectar fecha de nacimiento ni datos demográficos sensibles innecesarios.
- Un secreto expuesto se **ROTA** inmediatamente (no basta con borrarlo del historial) y se anota la fecha en esta tabla.

## Revisión periódica
- [ ] `npm audit` de dependencias
- [ ] Revisión de políticas RLS y permisos `GRANT` en BD
- [ ] Revisión de accesos a GitHub, Supabase y Cloudflare Pages
- [ ] Prueba de backup y restauración antes de abrir a usuarios reales
