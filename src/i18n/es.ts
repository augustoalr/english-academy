export const es = {
  brand: {
    name: 'English Academy',
    tagline: 'Piloto A1 · Inglés internacional',
    skipToContent: 'Saltar al contenido principal',
  },
  hero: {
    eyebrow: 'Piloto académico A1 · Solo adultos (+18)',
    title: 'Inglés estructurado, claro y pensado para estudiar con rigor.',
    description:
      'Plataforma autoguiada para hispanohablantes adultos (+18). Enseñamos inglés internacional con base estadounidense (US), anotamos variantes británicas (UK) cuando aportan valor y presentamos explicaciones en español neutro.',
    highlightsLabel: 'Alcance del piloto inicial',
    highlights: [
      {
        label: 'Público del piloto',
        value: 'Solo adultos (+18)',
      },
      {
        label: 'Variedad editorial',
        value: 'Inglés internacional base US (con notas UK)',
      },
      {
        label: 'Ejercicios de esta etapa',
        value: '3 tipos de texto (sin audio todavía)',
      },
    ],
  },
  connection: {
    sectionTitle: 'Estado de conexión con Supabase',
    configuredBadge: 'Conectado',
    configuredTitle: 'Entorno configurado con credenciales públicas de Supabase',
    configuredDescription:
      'El cliente de servicios detectó la URL del proyecto y la clave pública (anon key). Las operaciones con base de datos y autenticación se habilitarán en las siguientes tareas del piloto.',
    unconfiguredBadge: 'Sin configurar',
    unconfiguredTitle: 'Entorno local o de verificación sin conexión activa',
    unconfiguredDescription:
      'No se configuraron las variables públicas del entorno. La interfaz funciona en modo seguro sin mostrar datos falsos de producción ni fallar al compilar.',
    invalidUrlTitle: 'URL de Supabase con formato inválido',
    invalidUrlDescription:
      'Revisa el valor configurado en VITE_SUPABASE_URL dentro de tu archivo .env.local para asegurar que comience con https://.',
    missingVariablesLabel: 'Variables pendientes en .env.local:',
  },
  typographySample: {
    sectionTitle: 'Convención tipográfica del curso',
    sectionDescription:
      'Distinguimos visualmente los ejemplos en inglés de las explicaciones en español para facilitar la lectura sin recargar la pantalla.',
    englishLabel: 'Ejemplo en inglés (base US)',
    englishPhrase: 'Good morning. My name is Ana, and I am from Lima.',
    ukNoteLabel: 'Nota UK',
    ukNoteText:
      'En inglés británico y estadounidense esta presentación formal se usa igual en contexto laboral o académico.',
    spanishLabel: 'Explicación en español neutro',
    spanishExplanation:
      'Se utiliza "Good morning" para saludar antes del mediodía y "My name is…" para presentarse de forma clara y cortés.',
  },
  statePreview: {
    sectionTitle: 'Estados reutilizables de la interfaz',
    sectionDescription:
      'Comprueba cómo responde cada componente accesible ante carga, error con reintento y ausencia de contenido, manteniendo lectura cómoda desde 360 px.',
    controlsLabel: 'Seleccionar estado de vista previa',
    options: {
      ready: 'Vista lista',
      loading: 'Cargando',
      error: 'Error',
      empty: 'Sin contenido',
    },
    readyBadge: 'Disponible',
    readyTitle: 'Base lista para el recorrido A1-U01',
    readyDescription:
      'Los componentes base respetan navegación por teclado, contraste WCAG 2.2 AA y ajuste seguro de palabras largas sin desplazamiento horizontal.',
    loadingTitle: 'Cargando vista de unidad A1-U01…',
    loadingDescription:
      'Estamos preparando la estructura académica y verificando tu progreso guardado.',
    errorTitle: 'No pudimos cargar el contenido en este momento',
    errorDescription:
      'Verifica tu conexión o vuelve a intentarlo. Tu avance no se ha perdido.',
    errorRetryCountLabel: 'Reintentos realizados en esta vista previa:',
    emptyTitle: 'Aún no hay lecciones disponibles en esta vista',
    emptyDescription:
      'Cuando se publique la lección A1-U01-L01 en Supabase, aparecerá aquí lista para estudiar.',
    emptyActionLabel: 'Volver a la vista lista',
  },
  states: {
    loading: {
      defaultTitle: 'Cargando…',
      defaultDescription: 'Espera un momento mientras preparamos la información.',
    },
    error: {
      badge: 'Error',
      defaultTitle: 'Ocurrió un problema inesperado',
      defaultDescription: 'Intenta nuevamente en unos segundos.',
      defaultRetryLabel: 'Reintentar',
    },
    empty: {
      badge: 'Sin contenido',
      defaultTitle: 'No hay elementos para mostrar',
      defaultDescription: 'Cuando haya información disponible la verás en este espacio.',
    },
  },
  footer: {
    pilotNotice:
      'English Academy — Piloto A1 para adultos (+18). Sin cobros activos ni certificación CEFR oficial en esta fase.',
    architectureNote:
      'Diseño académico sobrio · Accesibilidad WCAG 2.2 AA · Textos centralizados en español neutro.',
  },
} as const;
