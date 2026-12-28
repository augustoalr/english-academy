# Privacidad y Términos de Uso — English Academy (Piloto `v0.1.0`)

> **BORRADOR DEL PILOTO (`v0.1.0`) — Pendiente de aprobación de Augusto (dueño del producto) y revisión legal profesional antes de abrir registros públicos o cobros.**

Última actualización del borrador: 2026-12-23  
Alcance: Vertical Slice Piloto A1 de **English Academy** (acceso gratuito con cuentas de prueba para adultos `+18`).

---

## 1. Alcance y requisito de edad (`+18`)

- **Servicio exclusivo para adultos (`+18`):** Esta fase piloto de English Academy está dirigida únicamente a personas mayores de 18 años.
- **Exclusión de menores en el piloto:** El registro y uso por parte de menores de 18 años no está permitido durante el piloto. Cualquier apertura futura a menores requerirá diseño específico, mecanismos de consentimiento parental verificable y revisión legal previa.
- **Confirmación sin fecha de nacimiento:** Para respetar el principio de minimización de datos, durante el registro únicamente solicitamos una confirmación explícita de mayoría de edad (`+18`, almacenada como indicador booleano). **No solicitamos ni almacenamos fecha de nacimiento.**

---

## 2. Política de privacidad (datos mínimos recolectados)

### 2.1 Datos que sí recolectamos en el piloto
English Academy recolecta exclusivamente los datos mínimos necesarios para autenticarte y guardar tu avance académico:

1. **Datos de acceso (autenticación):**
   - Correo electrónico y contraseña (la contraseña se procesa y almacena en formato cifrado/hasheado mediante Supabase Auth; la aplicación nunca guarda contraseñas en texto plano).
2. **Perfil mínimo del estudiante (`public.profiles`):**
   - Nombre para mostrar (opcional, hasta 100 caracteres).
   - Confirmación booleana de mayoría de edad (`is_adult_confirmed`).
   - Idioma preferido de la interfaz (`preferred_locale`, actualmente `'es'`).
3. **Datos de aprendizaje y progreso:**
   - Intentos de ejercicios enviados (`public.exercise_attempts`): respuesta enviada, resultado y retroalimentación asociada.
   - Progreso y finalización de lecciones (`public.lesson_progress`).
   - Intentos de evaluaciones de unidad (`public.assessment_attempts`): respuestas enviadas, puntaje calculado en servidor, estado de aprobación e historial por versión.
   - Programación de repasos espaciados (`public.user_review_schedule`, Smart Review determinista).
4. **Reportes de errores de contenido (`public.content_reports`):**
   - Categoría seleccionada, descripción redactada voluntariamente por el estudiante, referencia de la lección o evaluación reportada y estado de revisión administrativa (aislado por usuario con RLS; los administradores solo acceden para triaje académico).
5. **Registro de auditoría administrativa (`public.audit_logs`):**
   - Únicamente para cuentas con rol administrativo cuando crean borradores o publican versiones inmutables de lecciones (identificador del responsable, acción, versión y fecha).

### 2.2 Datos que NO recolectamos en el piloto
Durante el piloto `v0.1.0`, **no recolectamos ni procesamos**:
- Fecha de nacimiento ni documentos de identidad.
- Datos bancarios, tarjetas de crédito/débito ni información de facturación o pagos.
- Grabaciones de voz o audio del estudiante.
- Ubicación geográfica precisa ni datos demográficos sensibles innecesarios.
- Publicidad comportamental ni venta de datos a terceros.

### 2.3 Finalidad exclusiva del tratamiento
Los datos indicados se utilizan únicamente para:
- Crear y proteger tu cuenta de estudiante y gestionar la recuperación de acceso.
- Evaluar tus respuestas en el servidor y mostrar explicaciones pedagógicas en español.
- Conservar tu progreso entre sesiones y dispositivos y programar tus repasos en el Centro de Repaso.
- Mantener la seguridad técnica, la prevención de abusos y la trazabilidad administrativa del contenido publicado.

### 2.4 Proveedores de infraestructura del piloto
Para operar el piloto técnico `v0.1.0` utilizamos únicamente dos proveedores de infraestructura:
- **Cloudflare Pages:** entrega del sitio web estático (interfaz del navegador) y cabeceras de seguridad HTTP.
- **Supabase:** autenticación de usuarios (Supabase Auth) y base de datos PostgreSQL con aislamiento por usuario mediante políticas de seguridad a nivel de fila (*Row Level Security*, RLS).

### 2.5 Conservación y derechos del usuario (consulta, corrección y eliminación)
- **Conservación básica:** Los datos de la cuenta y el progreso se conservan mientras la cuenta permanezca activa en el piloto o hasta que solicites su eliminación, o al concluir la fase de pruebas si se reinicia el entorno de piloto (con aviso previo a los participantes).
- **Cómo ejercer tus derechos durante el piloto:** Puedes solicitar consulta/exportación de tus datos, corrección de tu nombre visible o la eliminación completa de tu cuenta y progreso escribiendo al canal de contacto configurado por el dueño del producto:
  - **Responsable del piloto:** Augusto (dueño del producto English Academy).
  - **Canal de contacto (configurable por Augusto antes de invitar participantes):** `[canal-de-contacto-piloto@pendiente-configurar]` (o el canal directo indicado en la invitación al piloto).

---

## 3. Términos de uso del piloto (`v0.1.0`)

### 3.1 Naturaleza gratuita del piloto (sin cobros ni suscripciones)
- El acceso a English Academy durante la versión piloto `v0.1.0` es **totalmente gratuito**.
- **No existen cobros, suscripciones activas, renovaciones automáticas ni pasarelas de pago** en esta fase. Ningún usuario del piloto asume compromiso de pago futuro por participar.

### 3.2 Alcance académico honesto
- **Sin certificación oficial CEFR:** Las referencias a niveles (`A1`–`B1`) y los indicadores de avance reflejan únicamente el contenido publicado que has completado dentro de la plataforma. Completar lecciones en English Academy **no constituye una certificación oficial CEFR** ni reemplaza exámenes oficiales acreditados.
- **Autoevaluación en la sección de aplicación guiada:** Los ejercicios estructurados (opción múltiple, completar espacios y ordenar palabras) se validan en el servidor mediante reglas deterministas. La sección de aplicación guiada (*Apply*) es de práctica personal autoevaluada con lista de verificación y respuesta modelo, **sin calificación automática por inteligencia artificial**.
- **Variedad editorial:** El contenido del piloto utiliza inglés internacional con base estadounidense (US), anotando variantes británicas (UK) cuando aporta valor pedagógico, con explicaciones en español neutro.

### 3.3 Uso responsable de la cuenta
Al utilizar el piloto, te comprometes a:
- Confirmar verazmente que eres mayor de 18 años.
- Mantener la confidencialidad de tus credenciales y no compartir tu cuenta con terceros.
- No intentar eludir controles de seguridad, políticas de acceso, límites de uso ni extraer claves internas de evaluación del servidor.

### 3.4 Propiedad intelectual del contenido y disponibilidad del piloto
- **Contenido académico:** Las lecciones, explicaciones, diálogos, ejercicios y estructura curricular pertenecen a English Academy y se ofrecen únicamente para uso personal y no comercial de aprendizaje.
- **Disponibilidad orientativa:** Al tratarse de un piloto técnico (`v0.1.0`), la plataforma se ofrece con carácter experimental y puede experimentar mantenimientos, ajustes o interrupciones temporales mientras se valida la experiencia de aprendizaje.

---

> **Aviso final:** Este documento es un borrador operativo para el piloto `v0.1.0`. No constituye asesoría jurídica y deberá ser aprobado por Augusto y revisado por un profesional legal antes de abrir registros públicos masivos, aceptar menores o habilitar cobros.
