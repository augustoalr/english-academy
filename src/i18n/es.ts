import type { AuthErrorCode } from '../domain/auth';
import type { AuthFieldErrorCode } from '../domain/authValidation';
import type {
  DisplayNameValidationErrorCode,
  ProfileErrorCode,
} from '../domain/profile';

const authServiceErrors: Readonly<Record<AuthErrorCode, string>> = {
  INVALID_CREDENTIALS:
    'El correo electrónico o la contraseña no son correctos. Revisa tus datos e inténtalo de nuevo.',
  EMAIL_NOT_CONFIRMED:
    'Tu correo electrónico aún no está confirmado. Revisa tu bandeja de entrada para activar la cuenta.',
  RATE_LIMITED:
    'Has realizado demasiados intentos en poco tiempo. Espera unos minutos antes de volver a intentarlo.',
  NETWORK_ERROR:
    'No pudimos conectarnos con el servidor en este momento. Verifica tu conexión a internet e inténtalo nuevamente.',
  WEAK_PASSWORD:
    'La contraseña no cumple con los requisitos mínimos de seguridad. Elige una contraseña diferente de al menos 8 caracteres.',
  RECOVERY_SESSION_REQUIRED:
    'El enlace de recuperación no es válido o ha expirado. Solicita un nuevo enlace para cambiar tu contraseña.',
  PROFILE_LOAD_FAILED:
    'No pudimos cargar tu perfil de estudiante en este momento. Intenta nuevamente o cierra sesión.',
  ADULT_CONFIRMATION_REQUIRED:
    'Debes confirmar que eres mayor de 18 años para crear una cuenta en este piloto.',
  BACKEND_NOT_CONFIGURED:
    'El entorno no tiene configurada la conexión con Supabase.',
  INVALID_CONFIG:
    'La configuración de conexión con Supabase no es válida.',
  UNEXPECTED_ERROR:
    'Ocurrió un problema inesperado al procesar tu solicitud. Intenta nuevamente en unos segundos.',
};

const authValidationErrors: Readonly<Record<AuthFieldErrorCode, string>> = {
  EMAIL_REQUIRED: 'Ingresa tu correo electrónico.',
  EMAIL_INVALID: 'Ingresa un correo electrónico con formato válido.',
  PASSWORD_REQUIRED: 'Ingresa tu contraseña.',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres.',
  PASSWORD_CONFIRMATION_REQUIRED: 'Confirma tu contraseña para continuar.',
  PASSWORDS_DO_NOT_MATCH: 'Las contraseñas no coinciden.',
  DISPLAY_NAME_TOO_LONG:
    'El nombre visible no puede superar los 100 caracteres.',
  ADULT_CONFIRMATION_REQUIRED:
    'Debes confirmar que eres mayor de 18 años para continuar.',
};

const profileValidationErrors: Readonly<
  Record<DisplayNameValidationErrorCode, string>
> = {
  TOO_LONG: 'El nombre visible no puede superar los 100 caracteres.',
  INVALID_CHARACTERS:
    'El nombre visible no puede contener caracteres de control ni saltos de línea.',
};

const profileServiceErrors: Readonly<Record<ProfileErrorCode, string>> = {
  INVALID_DISPLAY_NAME:
    'Revisa el nombre visible ingresado. Debe tener hasta 100 caracteres y sin caracteres de control.',
  UNAUTHENTICATED:
    'Tu sesión expiró o no tienes permiso para actualizar tu perfil. Inicia sesión nuevamente.',
  PROFILE_NOT_FOUND:
    'No encontramos tu registro de perfil. Recarga la página o vuelve a iniciar sesión.',
  NETWORK_ERROR:
    'No pudimos conectar con el servidor en este momento. Verifica tu conexión e inténtalo de nuevo.',
  BACKEND_NOT_CONFIGURED:
    'El servicio de perfil no está configurado en este entorno.',
  INVALID_CONFIG:
    'La configuración del servicio de perfil no es válida en este entorno.',
  UNEXPECTED_ERROR:
    'Ocurrió un problema inesperado al guardar tu perfil. Inténtalo nuevamente en unos segundos.',
};

export const es = {
  brand: {
    name: 'English Academy',
    tagline: 'Piloto A1 · Inglés internacional',
    skipToContent: 'Saltar al contenido principal',
  },
  header: {
    navLabel: 'Navegación principal',
    publicNavLabel: 'Acceso a la plataforma',
    signOutButton: 'Cerrar sesión',
    signingOutButton: 'Cerrando sesión…',
    loginLink: 'Iniciar sesión',
    registerLink: 'Crear cuenta',
  },
  landing: {
    hero: {
      badge: 'Inglés A1–B1 · Piloto abierto +18',
      title:
        'Aprende inglés con estructura académica, explicaciones claras y práctica verificada.',
      subtitle:
        'Curso autoguiado para adultos hispanohablantes (+18). Explicaciones en español neutro, inglés internacional con base estadounidense (US) y notas británicas (UK), con corrección real en servidor.',
      primaryCta: 'Crear cuenta gratuita',
      secondaryCta: 'Iniciar sesión',
      previewLabel: 'Ejemplo del enfoque bilingüe',
      previewUsTag: 'Base US',
      previewUkTag: 'Nota UK',
      previewExampleEn: 'Good evening, nice to meet you.',
      previewNoteEs:
        'Explicación en español neutro: usa "Good evening" al llegar por la noche y reserva "Good night" para despedirte.',
    },
    pillars: {
      eyebrow: 'Método académico',
      title: 'Tres pilares diseñados para estudiar con claridad',
      items: [
        {
          id: 'spanish-explanations',
          title: 'Explicaciones claras en español',
          description:
            'Cada regla, expresión y contraste entre variantes US y UK se explica en español neutro para que entiendas el porqué sin adivinar.',
        },
        {
          id: 'server-practice',
          title: 'Práctica interactiva validada en servidor',
          description:
            'Ejercicios de opción múltiple, completar espacios y ordenar palabras evaluados en el servidor con retroalimentación inmediata y honesta.',
        },
        {
          id: 'smart-review',
          title: 'Repaso espaciado determinista (Smart Review)',
          description:
            'Los puntos que necesitas reforzar vuelven en intervalos claros según tu historial real de respuestas, sin rachas agresivas ni trucos.',
        },
      ],
    },
    cycle: {
      eyebrow: 'Estructura de cada clase',
      title: 'Ciclo pedagógico en cinco pasos claros',
      steps: [
        {
          number: '1',
          stage: 'Comprende',
          description:
            'Revisa los objetivos comunicativos, el vocabulario clave y la explicación esencial en español neutro.',
        },
        {
          number: '2',
          stage: 'Observa',
          description:
            'Analiza ejemplos y diálogos en inglés internacional con traducciones opcionales y notas de uso.',
        },
        {
          number: '3',
          stage: 'Practica',
          description:
            'Responde ejercicios escritos validados en servidor con corrección inmediata y ejemplo en contexto.',
        },
        {
          number: '4',
          stage: 'Aplica',
          description:
            'Redacta tu propia práctica guiada y compárala con una respuesta modelo y lista de verificación.',
        },
        {
          number: '5',
          stage: 'Reflexiona',
          description:
            'Consolida los puntos clave, cierra la lección y activa tus próximos repasos en Smart Review.',
        },
      ],
    },
    transparency: {
      badge: 'Transparencia del piloto',
      title: 'Alcance honesto del piloto gratuito',
      description:
        'Antes de crear tu cuenta, te contamos con claridad qué ofrece hoy esta etapa inicial:',
      items: [
        'Exclusivo para estudiantes adultos (+18): solo confirmas tu mayoría de edad, sin pedir ni guardar fecha de nacimiento.',
        'Acceso totalmente gratuito durante el piloto: sin cobros, sin tarjetas ni suscripciones activas.',
        'Seguimiento real sin exageraciones: mostramos lecciones publicadas completadas, sin promesa de certificación CEFR oficial.',
      ],
      legalPrompt: 'Revisa los documentos legales del piloto:',
    },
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
      'El cliente de servicios detectó la URL del proyecto y la clave pública (anon key).',
    unconfiguredBadge: 'Sin configurar',
    unconfiguredTitle: 'Entorno local o de verificación sin conexión activa',
    unconfiguredDescription:
      'No se configuraron las variables públicas del entorno. La interfaz funciona en modo seguro sin mostrar datos falsos de producción ni habilitar formularios simulados.',
    invalidUrlTitle: 'URL de Supabase con formato inválido',
    invalidUrlDescription:
      'Revisa el valor configurado en VITE_SUPABASE_URL dentro de tu archivo .env.local para asegurar que comience con https://.',
    missingVariablesLabel: 'Variables pendientes en .env.local:',
  },
  statePreview: {
    errorTitle: 'No pudimos cargar el contenido en este momento',
    errorDescription:
      'Verifica tu conexión o vuelve a intentarlo. Tu avance no se ha perdido.',
    emptyTitle: 'Aún no hay lecciones disponibles en esta vista',
    emptyDescription:
      'Cuando se publique la lección A1-U01-L01 en Supabase, aparecerá aquí lista para estudiar.',
    emptyActionLabel: 'Volver a la vista lista',
  },
  states: {
    loading: {
      defaultTitle: 'Cargando…',
      defaultDescription:
        'Espera un momento mientras preparamos la información.',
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
      defaultDescription:
        'Cuando haya información disponible la verás en este espacio.',
    },
  },
  auth: {
    errors: authServiceErrors,
    validation: authValidationErrors,
    sessionLoading: {
      title: 'Verificando tu sesión…',
      description:
        'Estamos comprobando tus credenciales de forma segura antes de abrir tu espacio de estudio.',
    },
    redirectingToLogin: {
      title: 'Redirigiendo al inicio de sesión…',
      description: 'Necesitas iniciar sesión para acceder al área de estudio.',
    },
    fields: {
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'nombre@correo.com',
      passwordLabel: 'Contraseña',
      passwordHint: 'Usa al menos 8 caracteres.',
      confirmPasswordLabel: 'Confirmar contraseña',
      newPasswordLabel: 'Nueva contraseña',
      confirmNewPasswordLabel: 'Confirmar nueva contraseña',
      displayNameLabel: 'Nombre visible (opcional)',
      displayNameHint:
        'Opcional. Hasta 100 caracteres. No pedimos fecha de nacimiento.',
      displayNamePlaceholder: 'Cómo prefieres que te saludemos',
      adultCheckboxLabel:
        'Confirmo que soy mayor de 18 años y acepto participar en el piloto para adultos.',
    },
    login: {
      eyebrow: 'Acceso al curso A1',
      title: 'Iniciar sesión',
      description:
        'Ingresa con tu cuenta de estudiante adulto (+18) para continuar tu estudio.',
      submitLabel: 'Iniciar sesión',
      submittingLabel: 'Iniciando sesión…',
      forgotPasswordLink: '¿Olvidaste tu contraseña?',
      noAccountPrompt: '¿Aún no tienes cuenta?',
      registerLink: 'Crear cuenta A1 (+18)',
    },
    register: {
      eyebrow: 'Piloto solo adultos (+18)',
      title: 'Crear cuenta A1',
      description:
        'Crea tu cuenta con datos mínimos: correo electrónico, contraseña y confirmación de mayoría de edad (+18).',
      submitLabel: 'Crear cuenta',
      submittingLabel: 'Creando cuenta…',
      hasAccountPrompt: '¿Ya tienes una cuenta?',
      loginLink: 'Iniciar sesión',
      confirmationBadge: 'Revisa tu correo',
      confirmationTitle: 'Solicitud de registro recibida',
      confirmationDescription:
        'Si el correo ingresado está disponible para registro, recibirás un mensaje con el enlace de confirmación para activar tu cuenta. Revisa también tu carpeta de correo no deseado.',
      backToLoginLink: 'Volver a iniciar sesión',
    },
    forgotPassword: {
      eyebrow: 'Recuperación de acceso',
      title: 'Recuperar contraseña',
      description:
        'Ingresa tu correo electrónico y te enviaremos un enlace seguro para restablecer tu contraseña.',
      submitLabel: 'Enviar enlace de recuperación',
      submittingLabel: 'Enviando enlace…',
      sentBadge: 'Instrucciones enviadas',
      sentTitle: 'Revisa tu correo electrónico',
      sentDescription:
        'Si existe una cuenta asociada a ese correo electrónico, recibirás un enlace para restablecer tu contraseña en los próximos minutos.',
      backToLoginLink: 'Volver a iniciar sesión',
    },
    resetPassword: {
      eyebrow: 'Recuperación de acceso',
      title: 'Restablecer contraseña',
      description:
        'Elige una nueva contraseña de al menos 8 caracteres para recuperar el acceso a tu cuenta.',
      submitLabel: 'Guardar nueva contraseña',
      submittingLabel: 'Guardando contraseña…',
      invalidSessionTitle: 'Enlace de recuperación no disponible',
      invalidSessionDescription:
        'Necesitas abrir esta página desde un enlace de recuperación válido y vigente. Solicita uno nuevo para continuar.',
      requestNewLinkLabel: 'Solicitar nuevo enlace',
      backToLoginLink: 'Volver a iniciar sesión',
    },
    profileError: {
      title: 'No pudimos cargar tu perfil',
      description:
        'Tu sesión está activa, pero ocurrió un error al consultar tu perfil de estudiante. Por seguridad, no podemos abrir el curso hasta verificarlo.',
      retryLabel: 'Reintentar',
      signOutLabel: 'Cerrar sesión',
    },
    adultGate: {
      badge: 'Confirmación requerida',
      title: 'Confirma que eres mayor de 18 años',
      description:
        'Este piloto inicial de English Academy está disponible únicamente para estudiantes adultos (+18). Confirma tu mayoría de edad para habilitar tu acceso al curso A1.',
      confirmButton: 'Confirmar mayoría de edad (+18)',
      confirmingButton: 'Guardando confirmación…',
      signOutButton: 'Cerrar sesión',
      checkboxRequiredAlert:
        'Marca la casilla de confirmación (+18) antes de continuar.',
    },
  },
  learnerHome: {
    eyebrow: 'Área privada del estudiante · Nivel A1',
    eyebrowLevelPrefix: 'Área privada del estudiante · Nivel',
    greetingPrefix: 'Hola,',
    accountVerifiedBadge: 'Cuenta +18 verificada',
    passwordUpdatedBadge: 'Contraseña actualizada',
    passwordUpdatedNotice:
      'Tu contraseña se actualizó correctamente. Ya puedes continuar con tu sesión segura.',
    dismissNoticeLabel: 'Ocultar aviso',
    introDescription:
      'Este es tu espacio personal del piloto A1 de English Academy. Estudiarás inglés internacional con base estadounidense (US), notas de variantes británicas (UK) y explicaciones claras en español neutro.',
    accountEmailLabel: 'Correo de la cuenta',
    pilotHighlightsTitle: 'Resumen del piloto A1',
    catalogPendingBadge: 'Próxima entrega',
    catalogPendingTitle: 'El catálogo de la unidad A1-U01 llegará en T-06',
    catalogPendingDescription:
      'Tu cuenta y tus permisos de seguridad ya están activos. En la siguiente etapa (T-06) verás aquí la unidad A1-U01 y tu acceso directo a la lección A1-U01-L01.',
    signOutErrorPrefix: 'No pudimos cerrar sesión:',
  },
  navigation: {
    ariaLabel: 'Navegación principal',
    dashboardLink: 'Panel',
    unitLinkPrefix: 'Unidad',
    vocabularyLink: 'Vocabulario',
    reviewLink: 'Repaso',
    profileLink: 'Perfil',
    adminLink: 'Admin',
    signOutButton: 'Cerrar sesión',
    signingOutButton: 'Cerrando sesión…',
  },
  catalog: {
    loadingDashboardTitle: 'Cargando tu panel de estudio',
    loadingDashboardDescription:
      'Estamos consultando tu nivel actual, las unidades publicadas y tu avance real.',
    loadingUnitTitle: 'Cargando unidad',
    loadingUnitDescription:
      'Estamos consultando los objetivos comunicativos, las lecciones y el vocabulario clave.',
    loadingLessonTitle: 'Cargando lección',
    loadingLessonDescription:
      'Estamos consultando los datos publicados de esta lección.',
    errorTitle: 'No pudimos cargar el contenido',
    errorRetryLabel: 'Reintentar',
    errorBackToDashboardLabel: 'Volver al panel',
    errors: {
      UNAUTHENTICATED:
        'Tu sesión expiró o no tienes permiso para ver este contenido. Inicia sesión nuevamente.',
      NOT_FOUND:
        'No encontramos este contenido o todavía no está publicado.',
      LESSON_LOCKED:
        'Esta lección todavía está bloqueada. Completa la lección anterior para desbloquearla.',
      NETWORK_ERROR:
        'No pudimos conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
      BACKEND_NOT_CONFIGURED:
        'El servicio de catálogo aún no está configurado en este entorno.',
      INVALID_CONFIG:
        'La configuración del servicio de catálogo no es válida en este entorno.',
      UNEXPECTED_ERROR:
        'Ocurrió un problema inesperado al cargar el catálogo. Inténtalo de nuevo.',
    },
    emptyDashboardTitle: 'Aún no hay unidades publicadas',
    emptyDashboardDescription:
      'Cuando se publique contenido nuevo para tu nivel, aparecerá aquí.',
    notFoundTitle: 'Contenido no encontrado',
    notFoundDescription:
      'La unidad o lección que buscas no existe o todavía no está publicada.',
    lessonLockedTitle: 'Lección bloqueada',
    backToDashboardLabel: 'Volver al panel',
    lessonStatuses: {
      not_started: 'Sin iniciar',
      in_progress: 'En progreso',
      completed: 'Completada',
    },
    minutesSuffix: 'min',
    versionPrefix: 'Versión',
    practicedExercisesPrefix: 'Ejercicios practicados:',
    varietyNote: 'Inglés internacional (base US con notas UK)',
    dashboard: {
      continueSectionTitle: 'Continuar aprendiendo',
      continueActionLabel: 'Continuar aprendiendo',
      reviewLessonActionLabel: 'Repasar lección',
      viewUnitActionLabel: 'Ver unidad',
      currentLevelLabel: 'Nivel actual',
      currentUnitLabel: 'Unidad actual',
      reviewsLabel: 'Repasos pendientes',
      reviewsEmptyNote:
        'No tienes repasos pendientes ahora. Al completar lecciones o reforzar ejercicios aparecerán aquí.',
      reviewsDueNoteSingular: 'Tienes 1 punto listo para repasar ahora.',
      reviewsDueNotePluralPrefix: 'Tienes',
      reviewsDueNotePluralSuffix: 'puntos listos para repasar ahora.',
      openReviewCenterLabel: 'Abrir Centro de Repaso',
      progressLabel: 'Avance de contenido',
      progressBarLabel: 'Lecciones publicadas completadas',
      completedLessonsPrefix: 'Contenido publicado completado:',
      completedLessonsOf: 'de',
      lessonSingular: 'lección',
      lessonPlural: 'lecciones',
      globalProgressPrefix: 'Total global publicado:',
      honestProgressNote:
        'Refleja únicamente contenido publicado completado; no equivale a certificación CEFR oficial.',
      levelSelectorHeading: 'Nivel de estudio',
      levelSelectorAriaLabel: 'Seleccionar nivel de estudio publicado',
      levelProgressSeparator: '/',
      levelLockedSrLabel: '(nivel bloqueado)',
      levelLockedCard: {
        badge: 'Nivel bloqueado',
        title: 'Nivel bloqueado',
        descriptionTwoPathsPrefix: 'Para desbloquear el nivel',
        descriptionTwoPathsMiddle:
          'puedes completar las lecciones del nivel',
        descriptionTwoPathsSuffix:
          'y aprobar su evaluación (mínimo 80 %), o demostrar que ya dominas ese nivel presentando directamente el examen de salto.',
        descriptionPrerequisiteLockedPrefix: 'El nivel',
        descriptionPrerequisiteLockedMiddle:
          'requiere desbloquear y aprobar primero el nivel',
        descriptionPrerequisiteLockedSuffix:
          '. Comienza en el nivel anterior o realiza su examen de salto para avanzar paso a paso.',
        takePlacementButtonPrefix: 'Hacer examen para desbloquear',
        goToPrerequisiteLevelPrefix: 'Ir al nivel',
      },
      unitsListTitle: 'Unidades publicadas',
      unitProgressBarLabel: 'Avance de contenido de la unidad',
      openUnitLabel: 'Abrir unidad',
      unitLockedBadge: 'Unidad bloqueada',
      unitLockedHintPrefix: 'Aprueba la evaluación de la unidad',
      unitLockedHintSuffix: '(mínimo 80 %) para desbloquear esta unidad.',
      unitLockedHintFallback:
        'Aprueba la evaluación de la unidad anterior (mínimo 80 %) para desbloquear esta unidad.',
      recentAssessments: {
        title: 'Resultados recientes de evaluaciones',
        honestThresholdNote:
          'Los puntajes y el umbral sugerido son referencias configurables del curso sobre contenido completado y no constituyen una certificación CEFR oficial.',
        emptyTitle: 'Aún no tienes evaluaciones de unidad enviadas',
        emptyDescription:
          'Cuando completes las 5 lecciones de una unidad y envíes su evaluación final, tus últimos resultados aparecerán aquí.',
        attemptPrefix: 'Intento #',
        thresholdPrefix: 'Umbral sugerido:',
        passedBadge: 'Superada',
        inProgressBadge: 'En progreso',
        openAssessmentPrefix: 'Ver evaluación',
      },
    },
    unitDetail: {
      backToDashboard: 'Volver al panel',
      progressBarLabel: 'Avance de contenido de la unidad',
      completedLessonSingular: 'lección completada',
      completedLessonPlural: 'lecciones completadas',
      outcomesTitle: 'Objetivos comunicativos',
      lessonsTitle: 'Lecciones de la unidad',
      openLessonLabel: 'Abrir lección',
      reviewLessonLabel: 'Repasar lección',
      lockedBadge: 'Bloqueada',
      lockedPrerequisiteHint:
        'Completa la lección anterior para desbloquear esta lección.',
      lockedPrerequisitePrefix: 'Completa primero',
      lockedPrerequisiteSuffix: 'para desbloquear esta lección.',
      levelLockedLessonHintPrefix: 'Desbloquea primero el nivel',
      levelLockedLessonHintSuffix:
        'aprobando la evaluación del nivel anterior.',
      levelLockedLessonFallbackHint:
        'Desbloquea primero este nivel aprobando la evaluación del nivel anterior.',
      unitLockedLessonHintPrefix: 'Aprueba primero la evaluación de',
      unitLockedLessonHintSuffix:
        'para desbloquear las lecciones de esta unidad.',
      unitLockedLessonFallbackHint:
        'Aprueba primero la evaluación de la unidad anterior para desbloquear esta unidad.',
      unitLockedBanner: {
        badge: 'Unidad bloqueada',
        titlePrefix: 'La unidad',
        titleSuffix: 'está bloqueada',
        descriptionPrefix: 'Completa las lecciones de la unidad',
        descriptionSuffix:
          'y aprueba su evaluación final (mínimo 80 %) para desbloquear esta unidad.',
        descriptionFallback:
          'Completa la unidad anterior y aprueba su evaluación final (mínimo 80 %) para desbloquear esta unidad.',
        goToAssessmentPrefix: 'Ir a la evaluación de',
        goToUnitPrefix: 'Ver unidad',
        backToDashboardButton: 'Volver al panel',
      },
      levelLockedBanner: {
        badge: 'Nivel bloqueado',
        titlePrefix: 'El nivel',
        titleSuffix: 'está bloqueado',
        descriptionCanPlacementPrefix: 'Aprueba la evaluación del nivel',
        descriptionCanPlacementSuffix:
          '(mínimo 80 %) para desbloquear este nivel. Puedes completar sus lecciones paso a paso o presentar ahora el examen de salto.',
        descriptionMustUnlockPrevPrefix: 'Antes de acceder al nivel',
        descriptionMustUnlockPrevSuffix:
          'necesitas desbloquear y aprobar el nivel anterior desde tu panel de estudio.',
        takePlacementButtonPrefix: 'Hacer examen para desbloquear',
        backToDashboardButton: 'Volver al panel',
      },
      emptyLessonsTitle: 'Esta unidad aún no tiene lecciones publicadas',
      emptyLessonsDescription:
        'Vuelve al panel para revisar otras unidades disponibles.',
      vocabularyTitle: 'Vocabulario clave de la unidad',
      vocabularyToggleShow: 'Ver vocabulario clave',
      vocabularyToggleHide: 'Ocultar vocabulario clave',
      vocabularyUsLabel: 'US:',
      vocabularyUkLabel: 'UK:',
      vocabularyExampleLabel: 'Ejemplo:',
      assessmentCard: {
        title: 'Evaluación de unidad',
        description:
          'Comprueba tu avance en los objetivos de esta unidad con ítems objetivos corregidos en el servidor y una tarea productiva autoevaluada.',
        lockedBadge: 'Evaluación bloqueada',
        unlockedBadge: 'Disponible',
        lockedButtonLabel: 'Evaluación bloqueada',
        openButtonLabel: 'Abrir evaluación de unidad',
        lockedProgressPrefix:
          'Completa todas las lecciones publicadas de la unidad para desbloquearla:',
        levelLockedNotePrefix: 'Desbloquea primero el nivel',
        levelLockedNoteSuffix:
          'para habilitar las lecciones y la evaluación de esta unidad.',
        unitLockedNotePrefix:
          'Desbloquea primero esta unidad aprobando la evaluación de',
        unitLockedNoteSuffix: 'y completando sus lecciones.',
        unitLockedNoteFallback:
          'Desbloquea primero esta unidad aprobando la evaluación de la unidad anterior.',
        unlockedNote:
          'Has completado todas las lecciones publicadas de esta unidad. Ya puedes realizar la evaluación y repetirla cuantas veces necesites.',
      },
    },
    lessonBridge: {
      eyebrow: 'Vista previa de lección',
      backToUnitPrefix: 'Volver a la unidad',
      backToDashboard: 'Volver al panel',
      pendingPlayerBadge: 'Próxima entrega (T-07)',
      pendingPlayerTitle: 'El reproductor interactivo se habilitará en T-07',
      pendingPlayerDescription:
        'Aquí podrás practicar los ejercicios de opción múltiple, completar espacios y ordenar palabras con corrección inmediata en servidor.',
    },
    lessonPlayer: {
      backToUnitPrefix: 'Volver a',
      backToDashboard: 'Volver al panel',
      sectionIndexLabel: 'Índice de la lección',
      progressBarLabel: 'Avance en la lección',
      sectionProgressPrefix: 'Sección',
      sectionProgressOf: 'de',
      previousSection: 'Anterior',
      nextSection: 'Siguiente',
      cycleStages: {
        understand: 'Comprende',
        observe: 'Observa',
        practice: 'Practica',
        apply: 'Aplica',
        reflect: 'Reflexiona',
      },
      vocabulary: {
        usLabel: 'US:',
        ukLabel: 'UK:',
        exampleLabel: 'Ejemplo:',
        tipLabel: 'Nota de pronunciación:',
        missingRef: 'Referencia de vocabulario no disponible en esta unidad.',
      },
      examples: {
        showTranslations: 'Mostrar traducciones',
        hideTranslations: 'Ocultar traducciones',
      },
      dialogue: {
        audioDeferredNotice:
          'Audio diferido en el Vertical Slice: lee el diálogo con calma y observa las expresiones clave.',
        audioPlayerTitle: 'Escuchar diálogo completo',
        playTurnButton: 'Escuchar línea',
        playTurnAriaPrefix: 'Escuchar línea de',
      },
      reading: {
        levelPrefix: 'Nivel',
        wordsSuffix: 'palabras',
        objectivesLabel: 'Objetivos de comprensión:',
        glossaryTitle: 'Glosario de apoyo',
        audioPlayerTitle: 'Escuchar lectura completa',
      },
      listening: {
        audioDeferredBadge: 'Lectura guiada (audio en preparación)',
        speechRateLabel: 'Ritmo estimado:',
        speechRateUnit: 'palabras/min',
        speakersLabel: 'Hablantes:',
        transcriptLabel: 'Transcripción',
        pronunciationCueLabel: 'Guía de lectura en voz alta:',
        audioPlayerTitle: 'Escuchar guion completo',
        hideTranscriptButton: 'Ocultar transcripción (practicar oído)',
        showTranscriptButton: 'Mostrar transcripción',
        transcriptHiddenHint:
          'Transcripción oculta para practicar tu comprensión auditiva. Puedes mostrarla de nuevo cuando quieras.',
      },
      practice: {
        progressPrefix: 'Ejercicios respondidos:',
        progressOf: 'de',
        exerciseUnavailable:
          'Este ejercicio no está disponible en la versión publicada actual.',
        priorAttemptPrefix: 'Último intento guardado:',
        priorAttemptCountLabel: 'Intentos:',
        submitButton: 'Comprobar respuesta',
        submittingButton: 'Comprobando...',
        retrySubmitButton: 'Reintentar envío',
        retryExerciseButton: 'Intentar de nuevo',
        multipleChoiceGroupHint: 'Selecciona una opción',
        exerciseTypeBadges: {
          reading_comprehension: 'Comprensión lectora',
          true_false: 'Verdadero / Falso',
          sentence_transformation: 'Transformación de oración',
          short_answer: 'Respuesta corta',
          matching: 'Emparejar',
        },
        fillBlankLabel: 'Tu respuesta en inglés',
        sentenceTransformationLabel: 'Tu oración transformada en inglés',
        shortAnswerLabel: 'Tu respuesta corta en inglés',
        fillBlankEmptyError: 'Escribe una respuesta antes de comprobar.',
        matchingPairsGroupLabel:
          'Empareja cada elemento de la izquierda con su pareja correspondiente',
        matchingPlaceholder: 'Selecciona una pareja…',
        matchingClearButton: 'Limpiar selecciones',
        matchingIncompleteError:
          'Empareja todos los elementos con opciones distintas antes de comprobar.',
        wordOrderingAvailableLabel: 'Fichas disponibles',
        wordOrderingAnswerLabel: 'Tu oración ordenada',
        wordOrderingEmptyAnswer:
          'Selecciona las fichas en orden para construir la oración.',
        wordOrderingCompleteHint:
          'Coloca todas las fichas disponibles para habilitar la comprobación.',
        wordOrderingMoveLeft: 'Mover a la izquierda',
        wordOrderingMoveRight: 'Mover a la derecha',
        wordOrderingRemove: 'Quitar',
        wordOrderingClear: 'Limpiar orden',
        feedbackTones: {
          correct: 'Correcto',
          almost: 'Casi — intenta de nuevo',
          review_point: 'Repasa este punto',
        },
        explanationLabel: 'Explicación:',
        exampleLabel: 'Ejemplo en contexto:',
        correctAnswerLabel: 'Respuesta esperada:',
        evidenceSpanLabel: 'Evidencia en el texto:',
        submitErrors: {
          UNAUTHENTICATED:
            'Tu sesión expiró. Inicia sesión nuevamente para guardar tu intento.',
          EXERCISE_NOT_AVAILABLE:
            'Este ejercicio ya no está disponible en la versión publicada actual.',
          LESSON_LOCKED:
            'Esta lección está bloqueada. Completa primero la lección anterior para responder sus ejercicios.',
          INVALID_RESPONSE:
            'Revisa el formato de tu respuesta antes de enviarla.',
          NETWORK_ERROR:
            'No pudimos conectar con el servidor. Puedes reintentar el envío.',
          BACKEND_NOT_CONFIGURED:
            'El servicio de corrección no está configurado en este entorno.',
          INVALID_CONFIG:
            'La configuración del servicio de corrección no es válida.',
          UNEXPECTED_ERROR:
            'Ocurrió un error al comprobar tu respuesta. Intenta de nuevo.',
        },
        batch: {
          exerciseNumberPrefix: 'Ejercicio',
          lockedCorrectBadge: 'Acertada',
          priorCorrectNote:
            'Ya acertaste este ejercicio anteriormente. No necesitas repetirlo.',
          missingExerciseNote: 'Responde este ejercicio antes de revisar.',
          missingValidationPrefix: 'Aún te falta responder',
          missingValidationSingular:
            'ejercicio antes de revisar tus respuestas.',
          missingValidationPlural:
            'ejercicios antes de revisar tus respuestas.',
          submitAllButton: 'Revisar respuestas',
          submitCorrectionsButton: 'Revisar correcciones',
          submittingButton: 'Revisando respuestas…',
          allLockedMessage:
            'Ya acertaste todos los ejercicios de esta práctica. Puedes avanzar al cierre de la lección o reiniciar la práctica desde cero.',
          partialErrorNote:
            'Guardamos los resultados que alcanzaron a enviarse. Puedes reintentar revisar los ejercicios pendientes.',
          resultPrefix: 'Resultado de la práctica:',
          resultOf: 'de',
          resultCorrectSuffix: 'ejercicios acertados',
          resultMinPrefix: 'mínimo',
          passedBadge: 'Práctica superada',
          passedDescription:
            'Alcanzaste el mínimo del 80 % requerido para completar esta lección.',
          passedWithRemainingNote:
            'Si quieres, puedes corregir los ejercicios pendientes arriba o avanzar al cierre de la lección.',
          firstFailBadge: 'Corrige tus errores',
          firstFailDescription:
            'Tus aciertos quedaron guardados. Corrige solo los ejercicios marcados arriba y pulsa «Revisar correcciones».',
          secondFailBadge: 'Te recomendamos repasar',
          secondFailTitle: 'Llevas 2 intentos seguidos por debajo del 80 %',
          secondFailDescription:
            'Te sugerimos volver a repasar la explicación de la lección o reiniciar esta práctica desde cero para afianzar el tema. Si prefieres, también puedes seguir corrigiendo los ejercicios pendientes arriba.',
          goToExplanationButton: 'Repasar explicación',
          restartPracticeButton: 'Reiniciar práctica desde cero',
          retrySubmitButton: 'Reintentar revisión',
        },
      },
      production: {
        selfAssessedBadge: 'Autoevaluación guiada',
        selfAssessedNotice:
          'Esta práctica es personal y no tiene calificación automática de IA.',
        gateTitle: 'Requisitos para avanzar',
        gateReadyBadge: 'Lista para continuar',
        gatePendingBadge: 'Pendiente para continuar',
        gateDraftLabel: 'Borrador:',
        gateCharsUnit: 'caracteres',
        gateWordsUnit: 'palabras',
        gateChecklistLabel: 'Autoevaluación:',
        gateChecklistUnit: 'criterios marcados',
        gateStatusDone: 'Cumplido',
        gateStatusPending: 'Pendiente',
        lockedNextHint:
          'Completa el borrador mínimo y marca todas las casillas de autoevaluación en Aplicación guiada para habilitar Siguiente.',
        requiredElementsTitle: 'Elementos recomendados:',
        draftLabel: 'Tu borrador en inglés',
        draftPlaceholder: 'Escribe aquí tu respuesta para practicar...',
        showModelButton: 'Mostrar respuesta modelo',
        hideModelButton: 'Ocultar respuesta modelo',
        modelTitle: 'Respuesta modelo',
        checklistTitle: 'Lista de autoevaluación',
        rubricTitle: 'Rúbrica de autoevaluación',
      },
      review: {
        summaryTitle: 'Puntos clave de la lección',
        reflectionTitle: 'Pregunta de reflexión',
        smartReviewPreviewTitle: 'Semillas para Smart Review',
        pendingTrackingNotice:
          'Los puntos clave de esta lección se programan automáticamente en el Centro de Repaso al completarla o cuando necesitas reforzar un ejercicio.',
        goToReviewCenterButton: 'Ir al Centro de Repaso',
        progressTitle: 'Cierre de la lección',
        progressCountPrefix: 'Ejercicios obligatorios enviados:',
        progressCountOf: 'de',
        correctProgressCountPrefix: 'Ejercicios acertados:',
        minAccuracyRequirementPrefix: 'mínimo',
        minAccuracyRequirementSuffix: 'para completar',
        completeButton: 'Finalizar lección',
        completingButton: 'Finalizando lección…',
        completedBadge: 'Lección completada',
        completedSummaryTitle: 'Contenido de esta lección completado',
        completedSummaryDescription:
          'Completaste los ejercicios obligatorios de esta lección. Esto refleja contenido completado, no dominio definitivo: puedes volver a cualquier sección para repasar cuando quieras.',
        completedCorrectPrefix: 'Ejercicios con al menos un acierto:',
        goToPracticeButton: 'Ir a la sección de práctica',
        retryCompleteButton: 'Reintentar',
        completeErrors: {
          UNAUTHENTICATED:
            'Tu sesión expiró. Inicia sesión nuevamente para registrar la finalización de esta lección.',
          LESSON_NOT_AVAILABLE:
            'Esta versión de la lección ya no está disponible para finalizar.',
          LESSON_LOCKED:
            'Esta lección está bloqueada. Completa primero la lección anterior.',
          INCOMPLETE_REQUIRED_EXERCISES:
            'Aún faltan ejercicios obligatorios por enviar antes de finalizar la lección.',
          INSUFFICIENT_CORRECT_EXERCISES:
            'Necesitas acertar al menos el 80 % de los ejercicios obligatorios antes de finalizar la lección.',
          NETWORK_ERROR:
            'No pudimos conectar con el servidor para guardar tu finalización. Puedes reintentar.',
          BACKEND_NOT_CONFIGURED:
            'El servicio de progreso no está configurado en este entorno.',
          INVALID_CONFIG:
            'La configuración del servicio de progreso no es válida.',
          UNEXPECTED_ERROR:
            'Ocurrió un problema inesperado al finalizar la lección. Inténtalo de nuevo.',
        },
      },
    },
  },
  smartReview: {
    eyebrow: 'Centro de Repaso · Smart Review determinista',
    title: 'Centro de Repaso',
    description:
      'Refuerza los puntos clave de tus lecciones con intervalos programados según tu historial real. Cada respuesta se evalúa en el servidor.',
    loadingTitle: 'Cargando tu Centro de Repaso',
    loadingDescription:
      'Estamos consultando tus repasos pendientes y las próximas fechas programadas.',
    errorTitle: 'No pudimos cargar tu Centro de Repaso',
    errorRetryLabel: 'Reintentar',
    emptyTitle: 'Aún no tienes ítems programados para repaso',
    emptyDescription:
      'Completa la lección A1-U01-L01 o practica sus ejercicios para que aparezcan aquí tus primeros puntos de repaso.',
    emptyActionLabel: 'Volver al panel',
    dueSectionTitle: 'Repasos pendientes ahora',
    dueCounterPrefix: 'Pendientes ahora:',
    dueNoneNotice:
      'No tienes repasos vencidos en este momento. Consulta abajo tus próximos repasos programados.',
    upcomingSectionTitle: 'Próximos repasos programados',
    upcomingEmptyNote:
      'Cuando aciertes un repaso pendiente, aparecerá aquí con su próximo intervalo programado.',
    rationaleLabel: 'Por qué repasar este punto:',
    sourceLessonButtonPrefix: 'Ir a la lección',
    intervalDaySingular: '1 día',
    intervalDaysSuffix: 'días',
    nextReviewPrefix: 'Próximo repaso programado en',
    upcomingIntervalPrefix: 'Intervalo actual:',
    upcomingDuePrefix: 'Disponible a partir del',
    completedBadge: 'Repaso completado',
    incorrectKeepDueNotice:
      'Este punto seguirá disponible en tu siguiente sesión de repaso. Puedes volver a intentarlo ahora mismo.',
    nextReviewButton: 'Siguiente repaso',
    refreshQueueButton: 'Actualizar cola',
    explanationLabel: 'Explicación:',
    exampleLabel: 'Ejemplo en contexto:',
    correctAnswerLabel: 'Respuesta esperada:',
    evidenceSpanLabel: 'Evidencia en el texto:',
    backToDashboard: 'Volver al panel',
    levelFilter: {
      heading: 'Filtrar por nivel',
      ariaLabel: 'Filtrar repasos por nivel CEFR',
      allLabel: 'Todos',
      dueCountHint:
        'Los contadores indican los repasos pendientes ahora en cada nivel.',
      dueCountSrSingular: 'repaso pendiente',
      dueCountSrPlural: 'repasos pendientes',
      globalDuePrefix: 'Total global pendientes:',
      emptyLevelTitlePrefix: 'Sin repasos programados en el nivel',
      emptyLevelDescriptionPrefix:
        'No tienes ítems pendientes ni próximos programados para el nivel',
      emptyLevelDescriptionSuffix:
        'en este momento. Puedes volver a ver todos los niveles.',
      dueNoneForLevelPrefix: 'No tienes repasos vencidos ahora en el nivel',
      dueNoneForLevelSuffix:
        '. Revisa abajo tus próximos repasos programados de este nivel o vuelve a ver todos los niveles.',
      showAllLevelsButton: 'Ver todos los niveles',
      levelPrefix: 'Nivel',
    },
    errors: {
      UNAUTHENTICATED:
        'Tu sesión expiró. Inicia sesión nuevamente para consultar o enviar tus repasos.',
      REVIEW_ITEM_NOT_AVAILABLE:
        'Este punto de repaso ya no está disponible en el contenido publicado actual.',
      REVIEW_ITEM_NOT_DUE:
        'Este punto ya fue repasado y todavía no vence su próximo intervalo. Actualiza la cola para ver tus repasos pendientes.',
      INVALID_RESPONSE:
        'Revisa el formato de tu respuesta antes de enviarla.',
      NETWORK_ERROR:
        'No pudimos conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
      BACKEND_NOT_CONFIGURED:
        'El servicio de repaso aún no está configurado en este entorno.',
      INVALID_CONFIG:
        'La configuración del servicio de repaso no es válida en este entorno.',
      UNEXPECTED_ERROR:
        'Ocurrió un problema inesperado al procesar tu repaso. Inténtalo de nuevo.',
    },
  },
  adminPublishing: {
    eyebrow: 'Administración académica · Versionado inmutable',
    title: 'Publicación de versiones',
    description:
      'Crea nuevas versiones borrador a partir de la versión publicada y publícalas de forma inmutable sin alterar intentos ni progreso previo de los estudiantes.',
    loadingTitle: 'Verificando permisos y cargando panel administrativo',
    loadingDescription:
      'Estamos consultando las versiones de lecciones y el registro reciente de auditoría.',
    errorTitle: 'No pudimos cargar el panel de publicación',
    errorRetryLabel: 'Reintentar',
    forbiddenBadge: 'Acceso restringido',
    forbiddenTitle: 'Acceso restringido',
    forbiddenDescription:
      'Esta sección está reservada únicamente para cuentas con rol administrativo. Puedes volver a tu panel de estudio.',
    forbiddenBackButton: 'Volver al panel',
    emptyLessonsTitle: 'No hay lecciones registradas en el catálogo',
    emptyLessonsDescription:
      'Cuando existan lecciones en el catálogo curricular aparecerán aquí para gestionar sus versiones.',
    lessonsSectionTitle: 'Lecciones y versiones',
    versionsHeading: 'Historial de versiones',
    currentPointerBadge: 'Versión vigente',
    refreshButton: 'Actualizar panel',
    backToDashboard: 'Volver al panel',
    versionPrefix: 'v',
    publishedAtLabel: 'Publicada:',
    retiredAtLabel: 'Retirada:',
    createdAtLabel: 'Creada:',
    versionStatuses: {
      published: 'Publicada (inmutable)',
      draft: 'Borrador',
      retired: 'Retirada',
    },
    createDraft: {
      sectionTitle: 'Crear nueva versión borrador',
      alreadyHasDraftNotice:
        'Ya existe un borrador abierto para esta lección. Publícalo antes de crear otra versión.',
      noPublishedSourceNotice:
        'Esta lección todavía no tiene una versión publicada base para clonar un borrador.',
      titleLabel: 'Título en español (opcional)',
      titlePlaceholder: 'Déjalo vacío para conservar el título vigente',
      summaryLabel: 'Resumen en español (opcional)',
      summaryPlaceholder: 'Déjalo vacío para conservar el resumen vigente',
      changeNoteLabel: 'Nota de cambio (opcional)',
      changeNotePlaceholder:
        'Resume brevemente la corrección o mejora editorial',
      submitButton: 'Crear nueva versión borrador',
      submittingButton: 'Creando borrador…',
      successNoticePrefix: 'Borrador creado correctamente:',
    },
    publishDraft: {
      reasonLabel: 'Motivo de publicación (opcional)',
      reasonPlaceholder:
        'Ejemplo: Revisión editorial aprobada para piloto A1',
      openConfirmButton: 'Publicar versión inmutable',
      confirmTitle: 'Confirmar publicación inmutable',
      confirmDescription:
        'Al confirmar, esta versión pasará a estado publicada inmutable, la versión publicada anterior quedará retirada y la operación se registrará en auditoría sin modificar intentos ni progreso previos.',
      confirmButton: 'Confirmar publicación',
      confirmingButton: 'Publicando versión…',
      cancelButton: 'Cancelar',
      successNoticePrefix: 'Versión publicada de forma inmutable:',
    },
    auditLogs: {
      sectionTitle: 'Registro de auditoría',
      emptyTitle: 'Sin registros de auditoría todavía',
      emptyDescription:
        'Cada borrador creado y cada publicación inmutable aparecerán aquí con su fecha y responsable.',
      actions: {
        create_lesson_draft: 'Creación de borrador',
        publish_lesson_version: 'Publicación inmutable',
      },
      lessonLabel: 'Lección:',
      actorLabel: 'Responsable:',
      dateLabel: 'Fecha:',
      versionLabel: 'Versión:',
      noteLabel: 'Detalle:',
    },
    errors: {
      FORBIDDEN:
        'No tienes permisos de administrador para realizar esta operación.',
      UNAUTHENTICATED:
        'Tu sesión expiró o no está activa. Inicia sesión nuevamente para continuar.',
      NOT_FOUND:
        'No encontramos la lección o versión solicitada en la base de datos.',
      DRAFT_ALREADY_EXISTS:
        'Ya existe un borrador abierto para esta lección. Actualiza el panel para gestionarlo.',
      LESSON_VERSION_NOT_DRAFT:
        'La versión seleccionada ya no está en estado borrador y no puede volver a publicarse.',
      INCOMPLETE_DRAFT_EXERCISES:
        'El borrador no tiene ejercicios completos con claves de respuesta válidas para esta lección.',
      MISSING_REVIEW_LINKED_EXERCISES:
        'El borrador omite uno o más ejercicios vinculados a ítems publicados de Smart Review.',
      INVALID_INPUT:
        'Revisa los campos ingresados: respeta los límites de longitud y evita valores vacíos inválidos.',
      NETWORK_ERROR:
        'No pudimos conectar con el servidor en este momento. Verifica tu conexión e inténtalo de nuevo.',
      BACKEND_NOT_CONFIGURED:
        'El servicio de administración no está configurado en este entorno.',
      INVALID_CONFIG:
        'La configuración de conexión con Supabase no es válida en este entorno.',
      UNEXPECTED_ERROR:
        'Ocurrió un problema inesperado al procesar la operación administrativa. Intenta de nuevo.',
    },
  },
  legal: {
    privacyLinkLabel: 'Política de privacidad',
    termsLinkLabel: 'Términos de uso',
    footerNavLabel: 'Documentos legales del piloto',
    documentNavLabel: 'Navegación de documentos legales',
    registerConsentPrefix: 'Consulta el borrador de',
    registerConsentConnector: 'y los',
    registerConsentSuffix: 'del piloto para adultos (+18).',
    draftBadge: 'Borrador del piloto v0.1.0 · Solo adultos (+18)',
    draftNotice:
      'Este contenido es un borrador operativo del piloto v0.1.0, pendiente de aprobación de Augusto (dueño del producto) y revisión legal profesional antes de abrir registros públicos o cobros.',
    backToLoginLabel: 'Volver a iniciar sesión',
    backToDashboardLabel: 'Volver al panel',
    switchToTermsLabel: 'Ver Términos de uso',
    switchToPrivacyLabel: 'Ver Política de privacidad',
    privacy: {
      eyebrow: 'Privacidad · Piloto v0.1.0 (+18)',
      title: 'Política de privacidad',
      description:
        'Resumen fiel del borrador de privacidad para el piloto gratuito de English Academy dirigido exclusivamente a adultos (+18).',
      sections: [
        {
          id: 'privacy-age',
          title: '1. Piloto exclusivo para adultos (+18) sin fecha de nacimiento',
          paragraphs: [
            'Esta fase piloto de English Academy está destinada únicamente a personas mayores de 18 años. No se permite el registro ni el uso por parte de menores de edad.',
            'Para minimizar datos personales, solo solicitamos confirmación explícita de mayoría de edad (+18) como indicador booleano. No pedimos ni almacenamos fecha de nacimiento.',
          ],
          items: [],
        },
        {
          id: 'privacy-collected',
          title: '2. Datos mínimos que sí recolectamos',
          paragraphs: [
            'Guardamos únicamente la información imprescindible para autenticar tu cuenta y conservar tu aprendizaje:',
          ],
          items: [
            'Correo electrónico y contraseña cifrada (gestionada por Supabase Auth).',
            'Nombre visible opcional (hasta 100 caracteres), confirmación booleana +18 e idioma preferido (es).',
            'Intentos de ejercicios, progreso de lecciones y programación de repasos espaciados (Smart Review).',
            'Registro de auditoría administrativa (solo para acciones de publicación realizadas por cuentas con rol admin).',
          ],
        },
        {
          id: 'privacy-not-collected',
          title: '3. Datos que NO recolectamos en el piloto',
          paragraphs: [
            'En la versión piloto v0.1.0 no solicitamos ni procesamos:',
          ],
          items: [
            'Fecha de nacimiento ni documentos oficiales de identidad.',
            'Datos bancarios, tarjetas ni información de pagos o suscripciones.',
            'Grabaciones de voz, audio del estudiante ni ubicación geográfica precisa.',
          ],
        },
        {
          id: 'privacy-infra-rights',
          title: '4. Finalidad, proveedores y derechos durante el piloto',
          paragraphs: [
            'Los datos se usan exclusivamente para ofrecer las lecciones, validar respuestas en el servidor y guardar tu avance. La infraestructura del piloto opera sobre Cloudflare Pages (sitio estático) y Supabase (autenticación y base de datos PostgreSQL con aislamiento RLS por usuario).',
            'Puedes solicitar consulta, corrección o eliminación de tu cuenta y progreso contactando directamente con Augusto (dueño del producto) a través del canal indicado en tu invitación al piloto.',
          ],
          items: [],
        },
      ],
    },
    terms: {
      eyebrow: 'Términos · Piloto v0.1.0 (+18)',
      title: 'Términos de uso',
      description:
        'Condiciones del piloto técnico v0.1.0 de English Academy para estudiantes adultos (+18), sin cobros activos ni certificación CEFR oficial.',
      sections: [
        {
          id: 'terms-age-free',
          title: '1. Alcance del piloto gratuito (+18, sin cobros)',
          paragraphs: [
            'El acceso al piloto v0.1.0 de English Academy es exclusivo para mayores de 18 años y completamente gratuito.',
            'No existen pagos, suscripciones activas, renovaciones automáticas ni cargos ocultos en esta fase.',
          ],
          items: [],
        },
        {
          id: 'terms-academic',
          title: '2. Alcance académico honesto (sin certificación CEFR oficial)',
          paragraphs: [
            'Los niveles A1–B1 y el avance mostrado reflejan únicamente el contenido publicado que has completado en la plataforma.',
          ],
          items: [
            'Completar lecciones no constituye una certificación oficial CEFR ni sustituye exámenes acreditados.',
            'Los ejercicios estructurados se evalúan en el servidor con reglas deterministas.',
            'La sección de aplicación guiada (Apply) es autoevaluada con respuesta modelo y lista de verificación, sin calificación automática por IA.',
          ],
        },
        {
          id: 'terms-use',
          title: '3. Uso responsable, contenido y disponibilidad',
          paragraphs: [
            'Al participar en el piloto te comprometes a confirmar verazmente tu mayoría de edad (+18), proteger tus credenciales y no intentar eludir controles de seguridad ni extraer claves internas de evaluación.',
            'El contenido académico pertenece a English Academy y se ofrece solo para estudio personal no comercial. Por tratarse de un piloto técnico, el servicio puede recibir ajustes o mantenimientos temporales.',
          ],
          items: [],
        },
      ],
    },
  },
  signOutError:
    'No pudimos cerrar tu sesión en este momento. Inténtalo de nuevo.',
  unitAssessment: {
    backToUnitPrefix: 'Volver a',
    backToDashboard: 'Volver al panel',
    loadingTitle: 'Cargando evaluación de unidad',
    loadingDescription:
      'Estamos consultando los ítems publicados, tu avance en la unidad y tu historial de intentos.',
    notFoundTitle: 'Evaluación no encontrada',
    notFoundDescription:
      'Esta unidad todavía no tiene una evaluación publicada disponible.',
    errorTitle: 'No pudimos cargar la evaluación',
    errorRetryLabel: 'Reintentar',
    lockedBadge: 'Evaluación bloqueada',
    lockedTitle: 'Completa primero todas las lecciones de la unidad',
    lockedDescription:
      'Para acceder a la evaluación final de esta unidad necesitas completar todas sus lecciones publicadas.',
    lockedProgressPrefix: 'Lecciones publicadas completadas:',
    lockedProgressOf: 'de',
    lockedActionLabel: 'Volver a las lecciones de la unidad',
    headerEyebrow: 'Evaluación de unidad · Validación en servidor',
    estimatedMinutesPrefix: 'Duración estimada:',
    minutesSuffix: 'min',
    thresholdPrefix: 'Umbral sugerido:',
    noTimeLimitLabel: 'Sin límite de tiempo estricto',
    retryPolicyLabel: 'Política de repetición:',
    thresholdNoteLabel: 'Nota académica:',
    readingStimulusBadge: 'Lectura de referencia',
    readingWordCountSuffix: 'palabras',
    readingReferenceHint:
      'Lee con atención este texto antes de responder las preguntas de comprensión lectora y verdadero/falso.',
    questionsSectionTitle: 'Preguntas objetivas',
    questionNumberPrefix: 'Pregunta',
    questionOf: 'de',
    pointsSingular: 'punto',
    pointsPlural: 'puntos',
    answeredProgressLabel: 'Preguntas respondidas',
    missingQuestionsPrefix:
      'Responde todas las preguntas antes de enviar. Preguntas pendientes:',
    submitButton: 'Enviar evaluación',
    submittingButton: 'Evaluando en servidor…',
    submitErrorTitle: 'No pudimos enviar tu evaluación',
    retrySubmitButton: 'Reintentar envío',
    viewLatestResultsButton: 'Ver último resultado guardado',
    results: {
      sectionTitle: 'Resultado de la evaluación',
      passedBadge: 'Superada',
      notPassedBadge: 'Sigue practicando',
      scoreLabel: 'Puntuación obtenida',
      pointsSeparator: '/',
      attemptNumberPrefix: 'Intento #',
      contentVersionPrefix: 'Versión',
      thresholdSummaryPrefix: 'Umbral sugerido:',
      passedMessage:
        'Alcanzaste el umbral configurado para esta unidad. Revisa el desglose detallado o vuelve a intentarla cuando quieras practicar.',
      notPassedMessage:
        'Aún no alcanzas el umbral sugerido. Revisa las explicaciones en español, repasa las lecciones que necesites y vuelve a intentarlo.',
      retakeButton: 'Volver a intentar evaluación',
      breakdownTitle: 'Desglose por pregunta',
      itemCorrectBadge: 'Correcta',
      itemIncorrectBadge: 'Incorrecta',
      yourResponseLabel: 'Tu respuesta normalizada:',
      feedbackLabel: 'Retroalimentación:',
      explanationLabel: 'Explicación:',
      exampleLabel: 'Ejemplo en contexto:',
      correctAnswerLabel: 'Respuesta esperada:',
      evidenceSpanLabel: 'Evidencia en el texto:',
      historyTitle: 'Historial de intentos',
      historyEmpty: 'Aún no tienes intentos previos registrados.',
      bestScoreLabel: 'Mejor puntaje:',
    },
    productiveTask: {
      badge: 'Autoevaluación guiada · Sin calificación automática',
      title: 'Tarea productiva guiada',
      draftLabel: 'Tu borrador personal en inglés (opcional)',
      draftPlaceholder:
        'Escribe aquí tu presentación en inglés para practicar…',
      rubricTitle: 'Rúbrica de autoevaluación',
      showModelButton: 'Mostrar respuesta modelo',
      hideModelButton: 'Ocultar respuesta modelo',
      modelAnswerTitle: 'Respuesta modelo en inglés',
      limitationsLabel: 'Alcance y limitaciones:',
    },
    placement: {
      headerEyebrowPrefix: 'Examen para desbloquear el nivel',
      headerEyebrowFallback:
        'Examen de salto de nivel · Validación en servidor',
      honestNoticePrefix: 'Si alcanzas al menos',
      honestNoticeMiddle:
        'en esta evaluación validada en servidor, el nivel',
      honestNoticeSuffix:
        'se desbloqueará de inmediato sin cursar las lecciones previas. No constituye una certificación CEFR oficial.',
      lockedLevelBadge: 'Nivel previo bloqueado',
      lockedLevelTitle: 'Primero desbloquea el nivel anterior',
      lockedLevelDescriptionPrefix:
        'Para presentar el examen de salto hacia el nivel',
      lockedLevelDescriptionMiddle: 'necesitas tener desbloqueado el nivel',
      lockedLevelDescriptionSuffix:
        '. Vuelve al panel para estudiar el nivel anterior o presentar su examen de salto.',
      lockedLevelDescriptionFallback:
        'Primero debes desbloquear el nivel anterior antes de presentar este examen de salto.',
      lockedNotAvailableBadge: 'Examen de salto no disponible',
      lockedNotAvailableTitle:
        'Esta evaluación no está disponible como examen de salto',
      lockedNotAvailableDescription:
        'Esta evaluación corresponde únicamente al cierre de su unidad y no desbloquea un nivel superior.',
      backToDashboardAction: 'Volver al panel',
      passedUnlockBannerPrefix: 'Desbloqueaste el nivel',
      passedUnlockBannerSuffix:
        '. Ya puedes abrir su primera unidad y comenzar a estudiar.',
      goToUnlockedLevelPrefix: 'Ir al nivel',
    },
    errors: {
      UNAUTHENTICATED:
        'Tu sesión expiró o no tienes permiso para acceder a esta evaluación. Inicia sesión nuevamente.',
      NOT_FOUND:
        'No encontramos una evaluación publicada disponible para esta unidad.',
      ASSESSMENT_LOCKED:
        'Esta evaluación todavía está bloqueada. Completa todas las lecciones publicadas de la unidad primero.',
      LEVEL_LOCKED:
        'El nivel anterior aún está bloqueado. Desbloquea y aprueba primero el nivel previo antes de realizar este examen de salto.',
      PLACEMENT_NOT_AVAILABLE:
        'Esta evaluación no está disponible como examen de salto de nivel.',
      INVALID_RESPONSES:
        'Revisa que todas las preguntas tengan una respuesta válida y completa antes de enviar.',
      NETWORK_ERROR:
        'No pudimos conectar con el servidor en este momento. Verifica tu conexión e inténtalo de nuevo.',
      BACKEND_NOT_CONFIGURED:
        'El servicio de evaluación no está configurado en este entorno.',
      INVALID_CONFIG:
        'La configuración del servicio de evaluación no es válida en este entorno.',
      UNEXPECTED_ERROR:
        'Ocurrió un problema inesperado al procesar la evaluación. Inténtalo de nuevo.',
    },
  },
  vocabulary: {
    backToDashboard: 'Volver al panel',
    eyebrow: 'Referencia del curso · Inglés internacional (US / UK)',
    title: 'Banco de vocabulario',
    description:
      'Consulta y filtra los términos publicados del curso. Mostramos inglés internacional con base estadounidense (US), variantes británicas (UK) cuando aplican, pronunciación orientativa y ejemplos en contexto.',
    loadingTitle: 'Cargando banco de vocabulario',
    loadingDescription:
      'Estamos consultando los niveles y unidades publicados para preparar el glosario del curso.',
    errorTitle: 'No pudimos cargar el banco de vocabulario',
    errorRetryLabel: 'Reintentar',
    emptyBankTitle: 'Aún no hay vocabulario publicado',
    emptyBankDescription:
      'Cuando se publiquen unidades con vocabulario del curso, todos los términos aparecerán aquí para consulta rápida.',
    noMatchesTitle: 'No encontramos términos con esos filtros',
    noMatchesDescription:
      'Prueba con otra palabra en inglés o español, o limpia los filtros activos para ver todo el banco.',
    clearFiltersLabel: 'Limpiar filtros',
    searchLabel: 'Buscar por palabra en inglés, variante UK, significado o ejemplo',
    searchPlaceholder: 'Ejemplo: apartment, flat, ayer, logro…',
    levelFilterLabel: 'Filtrar por nivel',
    levelAllLabel: 'Todos',
    priorityFilterLabel: 'Filtrar por prioridad de repaso',
    priorityAllLabel: 'Todas',
    priorityLabels: {
      high: 'Alta',
      medium: 'Media',
      low: 'Baja',
    },
    priorityBadgePrefix: 'Prioridad:',
    resultsCountPrefix: 'Mostrando',
    resultsCountOf: 'de',
    resultsCountSingular: 'término',
    resultsCountPlural: 'términos',
    usLabel: 'US:',
    ukLabel: 'UK:',
    pronunciationLabel: 'Pronunciación orientativa:',
    exampleLabel: 'Ejemplo:',
    originLessonPrefix: 'Lección',
    openUnitLabel: 'Abrir unidad',
    partsOfSpeech: {
      adjective: 'Adjetivo',
      adverb: 'Adverbio',
      adverb_conjunction: 'Adverbio / conjunción',
      adverbial_phrase: 'Frase adverbial',
      collocation: 'Colocación',
      functional_phrase: 'Expresión funcional',
      interjection: 'Interjección',
      noun: 'Sustantivo',
      noun_phrase: 'Frase nominal',
      phrase: 'Expresión',
      preposition: 'Preposición',
      preposition_conjunction: 'Preposición / conjunción',
      prepositional_phrase: 'Frase preposicional',
      verb: 'Verbo',
      'verb / phrase': 'Verbo / expresión',
      verb_irregular: 'Verbo irregular',
      verb_phrase: 'Frase verbal',
    } as Readonly<Record<string, string>>,
    errors: {
      UNAUTHENTICATED:
        'Tu sesión expiró o no tienes permiso para consultar el banco de vocabulario. Inicia sesión nuevamente.',
      NETWORK_ERROR:
        'No pudimos conectar con el servidor en este momento. Verifica tu conexión e inténtalo de nuevo.',
      BACKEND_NOT_CONFIGURED:
        'El servicio de vocabulario aún no está configurado en este entorno.',
      INVALID_CONFIG:
        'La configuración del servicio de vocabulario no es válida en este entorno.',
      UNEXPECTED_ERROR:
        'Ocurrió un problema inesperado al cargar el banco de vocabulario. Inténtalo de nuevo.',
    },
  },
  contentReports: {
    triggerButton: 'Reportar un error',
    closeButton: 'Cerrar',
    panelTitle: 'Reportar un error en este contenido',
    panelDescription:
      'Cuéntanos qué encontraste para que el equipo académico pueda revisarlo y corregirlo en una nueva versión.',
    categoryLabel: 'Categoría del problema',
    categories: {
      typo: 'Error tipográfico u ortográfico',
      translation: 'Traducción o explicación poco clara',
      answer_key: 'Clave de respuesta o corrección',
      audio_or_media: 'Audio o recurso multimedia',
      ui_bug: 'Problema visual o de interfaz',
      other: 'Otro problema o sugerencia',
    },
    descriptionLabel: 'Describe el error encontrado',
    descriptionPlaceholder:
      'Indica en qué sección o pregunta ocurrió y qué debería revisarse (mínimo 10 caracteres)…',
    descriptionCounterSuffix: 'caracteres',
    descriptionMinHint: 'Mínimo 10 y máximo 1000 caracteres.',
    descriptionTooShortError:
      'Escribe al menos 10 caracteres útiles para que podamos identificar el problema.',
    descriptionTooLongError:
      'La descripción no puede superar los 1000 caracteres.',
    submitButton: 'Enviar reporte',
    submittingButton: 'Enviando reporte…',
    successMessage:
      'Gracias por tu aviso. Registramos tu reporte para revisión académica.',
    admin: {
      sectionTitle: 'Reportes de contenido',
      sectionDescription:
        'Revisa y actualiza los reportes enviados por estudiantes en lecciones y evaluaciones publicadas.',
      loadingTitle: 'Cargando reportes de contenido',
      loadingDescription:
        'Estamos consultando los reportes registrados para triaje académico.',
      errorTitle: 'No pudimos cargar los reportes de contenido',
      errorRetryLabel: 'Reintentar',
      emptyTitle: 'No hay reportes de contenido todavía',
      emptyDescription:
        'Cuando los estudiantes envíen reportes desde lecciones o evaluaciones, aparecerán aquí para su revisión.',
      emptyFilterTitle: 'Sin reportes en este estado',
      emptyFilterDescription:
        'No hay reportes que coincidan con el filtro seleccionado.',
      filterGroupLabel: 'Filtrar reportes por estado',
      filters: {
        all: 'Todos',
        open: 'Abiertos',
        in_review: 'En revisión',
        resolved: 'Resueltos',
        dismissed: 'Descartados',
      },
      statuses: {
        open: 'Abierto',
        in_review: 'En revisión',
        resolved: 'Resuelto',
        dismissed: 'Descartado',
      },
      targetTypes: {
        lesson: 'Lección',
        assessment: 'Evaluación',
      },
      targetLabel: 'Contenido:',
      unitLabel: 'Unidad:',
      categoryLabel: 'Categoría:',
      reporterLabel: 'Reportado por:',
      createdAtLabel: 'Enviado:',
      resolvedAtLabel: 'Actualizado:',
      resolvedByLabel: 'Revisado por:',
      currentNoteLabel: 'Nota de resolución actual:',
      noteInputLabel: 'Nota de resolución (opcional)',
      noteInputPlaceholder:
        'Añade una nota breve sobre la revisión o corrección aplicada (máximo 1000 caracteres)…',
      noteTooLongError:
        'La nota de resolución no puede superar los 1000 caracteres.',
      actionInReview: 'En revisión',
      actionResolve: 'Resolver',
      actionDismiss: 'Descartar',
      updatingButton: 'Actualizando…',
      updateSuccessPrefix: 'Reporte actualizado a estado:',
    },
    errors: {
      UNAUTHENTICATED:
        'Tu sesión expiró o no está activa. Inicia sesión nuevamente para continuar.',
      FORBIDDEN:
        'No tienes permisos de administrador para gestionar estos reportes.',
      TARGET_NOT_AVAILABLE:
        'El contenido indicado no está publicado o no se encuentra disponible para reportar.',
      NOT_FOUND:
        'No encontramos el reporte solicitado. Actualiza la lista e inténtalo de nuevo.',
      TOO_MANY_OPEN_REPORTS:
        'Alcanzaste el límite temporal de 20 reportes pendientes de revisión. Espera a que revisemos alguno antes de enviar otro.',
      INVALID_INPUT:
        'Revisa los datos ingresados y respeta los límites permitidos.',
      NETWORK_ERROR:
        'No pudimos conectar con el servidor en este momento. Verifica tu conexión e inténtalo de nuevo.',
      BACKEND_NOT_CONFIGURED:
        'El servicio de reportes no está configurado en este entorno.',
      INVALID_CONFIG:
        'La configuración del servicio de reportes no es válida en este entorno.',
      UNEXPECTED_ERROR:
        'Ocurrió un problema inesperado al procesar el reporte. Inténtalo de nuevo.',
    },
  },
  profile: {
    backToDashboard: 'Volver al panel',
    eyebrow: 'Cuenta de estudiante · Piloto +18',
    title: 'Mi perfil',
    description:
      'Consulta los datos de tu cuenta y actualiza cómo prefieres que te saludemos en el panel de estudio.',
    summary: {
      sectionTitle: 'Resumen de cuenta',
      emailLabel: 'Correo electrónico',
      emailHint:
        'Solo lectura. Se usa para iniciar sesión y recuperar tu acceso.',
      displayNameLabel: 'Nombre visible actual',
      displayNameFallback:
        'Sin nombre personalizado (se muestra tu correo electrónico en el saludo)',
      adultStatusLabel: 'Acceso para adultos (+18)',
      adultStatusConfirmedBadge: 'Confirmado (+18)',
      adultStatusNote:
        'Este piloto es exclusivo para personas mayores de 18 años. No solicitamos ni almacenamos tu fecha de nacimiento.',
      localeLabel: 'Idioma de explicaciones',
      localeValue: 'Español neutro',
      legalLinksLabel: 'Documentos legales',
    },
    editForm: {
      sectionTitle: 'Editar nombre visible',
      sectionDescription:
        'Es opcional y se muestra únicamente en tu saludo personal del panel.',
      displayNameLabel: 'Nombre visible',
      displayNamePlaceholder: 'Ejemplo: Ana García',
      displayNameHint:
        'Si dejas este campo vacío y guardas, volveremos a mostrar tu correo electrónico en el saludo.',
      counterSuffix: 'caracteres',
      saveButton: 'Guardar cambios',
      savingButton: 'Guardando…',
      clearButton: 'Quitar nombre visible',
      clearingButton: 'Quitando nombre…',
      retryButton: 'Reintentar',
      savedMessage:
        'Guardamos tu nombre visible. Ya se refleja en tu saludo del panel.',
      clearedMessage:
        'Quitamos tu nombre visible. Volveremos a mostrar tu correo electrónico en el saludo.',
    },
    validation: profileValidationErrors,
    errors: profileServiceErrors,
  },
  audio: {
    unsupportedNotice:
      'Tu navegador actual no dispone de síntesis de voz en inglés. Puedes seguir el texto completo con la guía de lectura.',
    browserVoiceHint:
      'Audio en inglés con voces integradas (con respaldo de voz del navegador).',
    playButton: 'Escuchar',
    pauseButton: 'Pausar',
    resumeButton: 'Reanudar',
    stopButton: 'Detener',
    speedGroupLabel: 'Velocidad de audio',
    rateLabels: {
      '0.75': '0.75x',
      '1': '1x',
      '1.15': '1.15x',
    },
    statusPlaying: 'Reproduciendo…',
    statusPaused: 'En pausa',
    statusError:
      'No pudimos reproducir la voz del navegador en este momento. Intenta de nuevo.',
    activeSegmentLabel: 'Reproduciendo',
    segmentProgressPrefix: 'Fragmento',
    segmentProgressOf: 'de',
    speakUsLabel: 'US',
    speakUkLabel: 'UK',
    speakExampleLabel: 'Escuchar',
    speakPromptLabel: 'Escuchar',
    speakModelResponseLabel: 'Escuchar respuesta modelo',
    stopSpeakingLabel: 'Detener',
    speakUsAriaPrefix: 'Escuchar pronunciación estadounidense de',
    speakUkAriaPrefix: 'Escuchar pronunciación británica de',
    speakExampleAriaPrefix: 'Escuchar ejemplo en inglés:',
    speakOptionAriaPrefix: 'Escuchar opción en inglés:',
    speakStatementAriaPrefix: 'Escuchar afirmación en inglés:',
    speakStimulusAriaPrefix: 'Escuchar frase en inglés:',
    speakMatchingItemAriaPrefix: 'Escuchar elemento en inglés:',
    speakMatchingOptionsTitle: 'Escuchar opciones disponibles:',
    speakAnswerAriaPrefix: 'Escuchar respuesta esperada en inglés:',
    speakModelResponseAria: 'Escuchar respuesta modelo en inglés',
    speakReadingTitleAria: 'Escuchar título de lectura en inglés:',
    speakTitleAriaPrefix: 'Escuchar título en inglés:',
    speakOutcomeAriaPrefix: 'Escuchar objetivo en inglés:',
    speakGlossaryAriaPrefix: 'Escuchar término del glosario en inglés:',
    assessmentReadingPlayerTitle: 'Escuchar lectura de referencia',
    stopSpeakingAriaPrefix: 'Detener pronunciación de',
  },
  footer: {
    pilotNotice:
      'English Academy — Piloto A1 para adultos (+18). Sin cobros activos ni certificación CEFR oficial en esta fase.',
    architectureNote:
      'Diseño académico sobrio · Accesibilidad WCAG 2.2 AA · Textos centralizados en español neutro.',
  },
} as const;
