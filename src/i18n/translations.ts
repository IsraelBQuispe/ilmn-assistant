import type { AssistantModeId, LanguageCode, LanguageOption } from '../types/chat';

export const STRATEGIC_LANGUAGES: LanguageOption[] = [
  {
    code: 'ES',
    flag: '🇪🇸',
    label: 'Español (Europa / Global)',
    htmlLang: 'es',
    aiLanguageInstruction: 'Responde siempre en Español claro y profesional.',
  },
  {
    code: 'EN-US',
    flag: '🇺🇸',
    label: 'Inglés (Estados Unidos / América)',
    htmlLang: 'en-US',
    aiLanguageInstruction: 'Always respond in clear, professional American English (en-US).',
  },
  {
    code: 'EN-UK',
    flag: '🇬🇧',
    label: 'Inglés (Reino Unido)',
    htmlLang: 'en-GB',
    aiLanguageInstruction: 'Always respond in clear, professional British English (en-GB).',
  },
  {
    code: 'PT-BR',
    flag: '🇧🇷',
    label: 'Portugués (Brasil)',
    htmlLang: 'pt-BR',
    aiLanguageInstruction: 'Responda sempre em Português do Brasil claro e profissional.',
  },
  {
    code: 'AR-AE',
    flag: '🇦🇪',
    label: 'Árabe (Emiratos Árabes Unidos / Medio Oriente)',
    htmlLang: 'ar-AE',
    aiLanguageInstruction: 'أجب دائماً باللغة العربية الفصحى الواضحة والاحترافية.',
  },
  {
    code: 'ZH',
    flag: '🇨🇳',
    label: 'Chino Mandarín (Asia Oriental)',
    htmlLang: 'zh-CN',
    aiLanguageInstruction: '请始终使用清晰、专业的简体中文回答。',
  },
  {
    code: 'FR',
    flag: '🇫🇷',
    label: 'Francés (Europa / Internacional)',
    htmlLang: 'fr',
    aiLanguageInstruction: 'Répondez toujours en français clair et professionnel.',
  },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'ES';

export interface UiTranslations {
  motto: string;
  loginTabSignIn: string;
  loginTabCreate: string;
  loginIdentifierLabel: string;
  loginIdentifierPlaceholder: string;
  loginPasswordLabel: string;
  loginPasswordPlaceholder: string;
  loginShowPassword: string;
  loginHidePassword: string;
  loginSubmitSignIn: string;
  loginSubmitCreate: string;
  loginDivider: string;
  loginContinueGoogle: string;
  loginContinueLinkedIn: string;
  loginContinueGitHub: string;
  loginValidationError: string;
  loginGoogleLoading: string;
  loginGoogleMissingClientId: string;
  loginGoogleCancelled: string;
  loginGoogleError: string;
  newConsultation: string;
  newShort: string;
  historyTitle: string;
  historyEmpty: string;
  messageSingular: string;
  messagePlural: string;
  settingsTitle: string;
  linkedAccount: string;
  connectedWith: string;
  switchAccount: string;
  appearance: string;
  darkMode: string;
  lightMode: string;
  darkModeDesc: string;
  lightModeDesc: string;
  dataManagement: string;
  clearHistory: string;
  confirmClearQuestion: string;
  cancel: string;
  confirm: string;
  historyCleared: string;
  signOut: string;
  consultationSingular: string;
  consultationPlural: string;
  welcomeSubtitle: string;
  inputPlaceholder: string;
  specializedModesTitle: string;
  attachTooltip: string;
  voiceTooltip: string;
  sendLabel: string;
  stopLabel: string;
  online: string;
  connecting: string;
  offline: string;
  inputHints: string;
  copy: string;
  copied: string;
  retry: string;
  analyzing: string;
  codeBlockFallback: string;
  stoppedNotice: string;
  voiceTitle: string;
  voiceListening: string;
  voiceStarting: string;
  voiceMicInactive: string;
  voicePromptHint: string;
  voiceUnsupported: string;
  voiceFinishAndSend: string;
  voiceFinishEmpty: string;
  modes: Record<AssistantModeId, { label: string; description: string }>;
}

export const TRANSLATIONS: Record<LanguageCode, UiTranslations> = {
  ES: {
    motto: 'Ninguno es mejor que otro más que uno mismo',
    loginTabSignIn: 'Iniciar sesión',
    loginTabCreate: 'Crear cuenta',
    loginIdentifierLabel: 'Nombre de usuario / Correo',
    loginIdentifierPlaceholder: 'tu.usuario o correo@ejemplo.com',
    loginPasswordLabel: 'Contraseña',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: 'Mostrar contraseña',
    loginHidePassword: 'Ocultar contraseña',
    loginSubmitSignIn: 'Iniciar sesión',
    loginSubmitCreate: 'Crear cuenta',
    loginDivider: 'o continúa vinculando una cuenta',
    loginContinueGoogle: 'Continuar con Google',
    loginContinueLinkedIn: 'Continuar con LinkedIn',
    loginContinueGitHub: 'Continuar con GitHub',
    loginValidationError: 'Ingresa tu nombre de usuario o correo y una contraseña para continuar.',
    loginGoogleLoading: 'Conectando con Google...',
    loginGoogleMissingClientId:
      'Configura tu GOOGLE_CLIENT_ID en src/services/authService.ts para activar el inicio de sesión real con Google.',
    loginGoogleCancelled:
      'Ventana de Google cerrada o bloqueada. Permite ventanas emergentes e inténtalo de nuevo.',
    loginGoogleError:
      'No se pudo completar la autenticación con Google. Verifica tu Client ID y orígenes autorizados.',
    newConsultation: 'Nueva consulta',
    newShort: 'Nueva',
    historyTitle: 'Historial',
    historyEmpty:
      'Tus conversaciones guardadas localmente aparecerán aquí ordenadas para continuarlas en cualquier momento.',
    messageSingular: 'mensaje',
    messagePlural: 'mensajes',
    settingsTitle: 'Configuración',
    linkedAccount: 'Cuenta Vinculada',
    connectedWith: 'Conectado con',
    switchAccount: 'Desvincular / Cambiar cuenta',
    appearance: 'Apariencia',
    darkMode: 'Modo Oscuro',
    lightMode: 'Modo Claro',
    darkModeDesc: 'Fondo negro sólido (#000000)',
    lightModeDesc: 'Fondo blanco sólido (#FFFFFF)',
    dataManagement: 'Gestión de Datos',
    clearHistory: 'Limpiar historial local',
    confirmClearQuestion: '¿Borrar todo el historial?',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    historyCleared: 'Historial local eliminado',
    signOut: 'Cerrar sesión',
    consultationSingular: 'consulta',
    consultationPlural: 'consultas',
    welcomeSubtitle:
      'Plataforma integral de inteligencia artificial: programación multi-lenguaje, ingeniería de software y hardware, creación de soluciones tecnológicas y aprendizaje desde nivel básico hasta avanzado.',
    inputPlaceholder: 'Pregunta lo que necesites o describe tu proyecto...',
    specializedModesTitle: 'Modos Especializados',
    attachTooltip: 'Adjuntar imagen o documento (JPG, PNG, WEBP, PDF, TXT, CSV, código)',
    voiceTooltip: 'Hablar por voz',
    sendLabel: 'Enviar consulta',
    stopLabel: 'Detener generación',
    online: 'En línea',
    connecting: 'Conectando...',
    offline: 'Sin conexión',
    inputHints: 'Enter para enviar · Shift + Enter para nueva línea',
    copy: 'Copiar',
    copied: 'Copiado',
    retry: 'Reintentar',
    analyzing: 'Analizando consulta...',
    codeBlockFallback: 'código',
    stoppedNotice: '*Consulta detenida por el usuario.*',
    voiceTitle: 'ILMN VOZ',
    voiceListening: 'Escuchando en español',
    voiceStarting: 'Iniciando audio...',
    voiceMicInactive: 'Micrófono inactivo',
    voicePromptHint: 'Habla ahora… tu voz se transcribirá en tiempo real aquí.',
    voiceUnsupported:
      'Tu micrófono está activo con el visualizador reactivo, pero este navegador no soporta transcripción automática.',
    voiceFinishAndSend: 'Finalizar y pasar al chat',
    voiceFinishEmpty: 'Finalizar dictado',
    modes: {
      general: {
        label: 'Modo General',
        description: 'Diversidad de tareas cotidianas, consultas rápidas y asistencia integral',
      },
      developer: {
        label: 'Modo Desarrollador',
        description: 'Programación en cualquier lenguaje, creación de apps y depuración de código',
      },
      engineering: {
        label: 'Ingeniería Software & Hardware',
        description: 'Resolución lógica de sistemas, arquitectura, electrónica y circuitos',
      },
      architect: {
        label: 'Arquitecto de Prompts & Tech',
        description:
          'Bloques de prompts para crear apps, plataformas y soluciones tecnológicas a problemas sociales',
      },
      academy: {
        label: 'Modo Academia & Investigación',
        description: 'Aprendizaje exacto adaptado desde nivel primaria hasta universitario y avanzado',
      },
    },
  },
  'EN-US': {
    motto: 'No one is better than another, only oneself',
    loginTabSignIn: 'Sign in',
    loginTabCreate: 'Create account',
    loginIdentifierLabel: 'Username / Email',
    loginIdentifierPlaceholder: 'username or email@example.com',
    loginPasswordLabel: 'Password',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: 'Show password',
    loginHidePassword: 'Hide password',
    loginSubmitSignIn: 'Sign in',
    loginSubmitCreate: 'Create account',
    loginDivider: 'or continue by linking an account',
    loginContinueGoogle: 'Continue with Google',
    loginContinueLinkedIn: 'Continue with LinkedIn',
    loginContinueGitHub: 'Continue with GitHub',
    loginValidationError: 'Please enter your username or email and a password to continue.',
    loginGoogleLoading: 'Connecting with Google...',
    loginGoogleMissingClientId:
      'Configure your GOOGLE_CLIENT_ID in src/services/authService.ts to enable real Google sign-in.',
    loginGoogleCancelled:
      'Google sign-in popup was closed or blocked. Please allow popups and try again.',
    loginGoogleError:
      'Could not complete Google authentication. Verify your Client ID and authorized origins.',
    newConsultation: 'New chat',
    newShort: 'New',
    historyTitle: 'History',
    historyEmpty:
      'Your locally saved conversations will appear here so you can resume them anytime.',
    messageSingular: 'message',
    messagePlural: 'messages',
    settingsTitle: 'Settings',
    linkedAccount: 'Linked Account',
    connectedWith: 'Connected via',
    switchAccount: 'Unlink / Switch account',
    appearance: 'Appearance',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    darkModeDesc: 'Solid black background (#000000)',
    lightModeDesc: 'Solid white background (#FFFFFF)',
    dataManagement: 'Data Management',
    clearHistory: 'Clear local history',
    confirmClearQuestion: 'Delete all history?',
    cancel: 'Cancel',
    confirm: 'Confirm',
    historyCleared: 'Local history cleared',
    signOut: 'Sign out',
    consultationSingular: 'chat',
    consultationPlural: 'chats',
    welcomeSubtitle:
      'Comprehensive artificial intelligence platform: multi-language programming, software and hardware engineering, technology solutions, and learning from basic to advanced levels.',
    inputPlaceholder: 'Ask anything you need or describe your project...',
    specializedModesTitle: 'Specialized Modes',
    attachTooltip: 'Attach image or document (JPG, PNG, WEBP, PDF, TXT, CSV, code)',
    voiceTooltip: 'Speak with voice',
    sendLabel: 'Send query',
    stopLabel: 'Stop generating',
    online: 'Online',
    connecting: 'Connecting...',
    offline: 'Offline',
    inputHints: 'Enter to send · Shift + Enter for new line',
    copy: 'Copy',
    copied: 'Copied',
    retry: 'Retry',
    analyzing: 'Analyzing query...',
    codeBlockFallback: 'code',
    stoppedNotice: '*Query stopped by user.*',
    voiceTitle: 'ILMN VOICE',
    voiceListening: 'Listening',
    voiceStarting: 'Starting audio...',
    voiceMicInactive: 'Microphone inactive',
    voicePromptHint: 'Speak now… your voice will be transcribed live here.',
    voiceUnsupported:
      'Your microphone is active with the reactive visualizer, but automatic speech transcription is not supported in this browser.',
    voiceFinishAndSend: 'Finish & send to chat',
    voiceFinishEmpty: 'Finish dictation',
    modes: {
      general: {
        label: 'General Mode',
        description: 'Everyday tasks, quick queries, and all-around intelligent assistance',
      },
      developer: {
        label: 'Developer Mode',
        description: 'Programming in any language, app building, and code debugging',
      },
      engineering: {
        label: 'Software & Hardware Engineering',
        description: 'Logical system troubleshooting, architecture, electronics, and circuits',
      },
      architect: {
        label: 'Prompt & Tech Architect',
        description: 'App-building prompt blocks, platform picks, and social-impact tech solutions',
      },
      academy: {
        label: 'Academy & Research Mode',
        description: 'Accurate learning tailored from elementary school to university & advanced research',
      },
    },
  },
  'EN-UK': {
    motto: 'No one is better than another, only oneself',
    loginTabSignIn: 'Sign in',
    loginTabCreate: 'Create account',
    loginIdentifierLabel: 'Username / Email',
    loginIdentifierPlaceholder: 'username or email@example.co.uk',
    loginPasswordLabel: 'Password',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: 'Show password',
    loginHidePassword: 'Hide password',
    loginSubmitSignIn: 'Sign in',
    loginSubmitCreate: 'Create account',
    loginDivider: 'or continue by linking an account',
    loginContinueGoogle: 'Continue with Google',
    loginContinueLinkedIn: 'Continue with LinkedIn',
    loginContinueGitHub: 'Continue with GitHub',
    loginValidationError: 'Please enter your username or email and password to continue.',
    loginGoogleLoading: 'Connecting with Google...',
    loginGoogleMissingClientId:
      'Configure your GOOGLE_CLIENT_ID in src/services/authService.ts to enable real Google sign-in.',
    loginGoogleCancelled:
      'Google sign-in popup was closed or blocked. Please allow popups and try again.',
    loginGoogleError:
      'Could not complete Google authentication. Verify your Client ID and authorised origins.',
    newConsultation: 'New consultation',
    newShort: 'New',
    historyTitle: 'History',
    historyEmpty:
      'Your locally saved conversations will appear here neatly for you to resume anytime.',
    messageSingular: 'message',
    messagePlural: 'messages',
    settingsTitle: 'Settings',
    linkedAccount: 'Linked Account',
    connectedWith: 'Connected via',
    switchAccount: 'Unlink / Switch account',
    appearance: 'Appearance',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    darkModeDesc: 'Solid black background (#000000)',
    lightModeDesc: 'Solid white background (#FFFFFF)',
    dataManagement: 'Data Management',
    clearHistory: 'Clear local history',
    confirmClearQuestion: 'Clear all history?',
    cancel: 'Cancel',
    confirm: 'Confirm',
    historyCleared: 'Local history cleared',
    signOut: 'Sign out',
    consultationSingular: 'enquiry',
    consultationPlural: 'enquiries',
    welcomeSubtitle:
      'Comprehensive artificial intelligence platform: multi-language programming, software and hardware engineering, technology solutions, and learning from primary to advanced levels.',
    inputPlaceholder: 'Ask whatever you need or outline your project...',
    specializedModesTitle: 'Specialised Modes',
    attachTooltip: 'Attach image or document (JPG, PNG, WEBP, PDF, TXT, CSV, code)',
    voiceTooltip: 'Voice input',
    sendLabel: 'Send enquiry',
    stopLabel: 'Stop generating',
    online: 'Online',
    connecting: 'Connecting...',
    offline: 'Offline',
    inputHints: 'Enter to send · Shift + Enter for new line',
    copy: 'Copy',
    copied: 'Copied',
    retry: 'Retry',
    analyzing: 'Analysing enquiry...',
    codeBlockFallback: 'code',
    stoppedNotice: '*Enquiry stopped by user.*',
    voiceTitle: 'ILMN VOICE',
    voiceListening: 'Listening',
    voiceStarting: 'Initialising audio...',
    voiceMicInactive: 'Microphone inactive',
    voicePromptHint: 'Speak now… your speech will be transcribed in real time here.',
    voiceUnsupported:
      'Your microphone is active with the reactive visualiser, though live transcription is unavailable in this browser.',
    voiceFinishAndSend: 'Finish & pass to chat',
    voiceFinishEmpty: 'Finish dictation',
    modes: {
      general: {
        label: 'General Mode',
        description: 'Everyday tasks, quick queries, and comprehensive assistance',
      },
      developer: {
        label: 'Developer Mode',
        description: 'Programming in any language, app creation, and code debugging',
      },
      engineering: {
        label: 'Software & Hardware Engineering',
        description: 'Logical system resolution, architecture, electronics, and circuits',
      },
      architect: {
        label: 'Prompt & Tech Architect',
        description: 'Prompt blocks for building apps, platform guidance, and tech solutions',
      },
      academy: {
        label: 'Academy & Research Mode',
        description: 'Structured learning from primary school through university and advanced research',
      },
    },
  },
  'PT-BR': {
    motto: 'Ninguém é melhor que outro, apenas que si mesmo',
    loginTabSignIn: 'Entrar',
    loginTabCreate: 'Criar conta',
    loginIdentifierLabel: 'Nome de usuário / E-mail',
    loginIdentifierPlaceholder: 'usuario ou email@exemplo.com',
    loginPasswordLabel: 'Senha',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: 'Mostrar senha',
    loginHidePassword: 'Ocultar senha',
    loginSubmitSignIn: 'Entrar',
    loginSubmitCreate: 'Criar conta',
    loginDivider: 'ou continue vinculando uma conta',
    loginContinueGoogle: 'Continuar com Google',
    loginContinueLinkedIn: 'Continuar com LinkedIn',
    loginContinueGitHub: 'Continuar com GitHub',
    loginValidationError: 'Informe seu usuário ou e-mail e uma senha para continuar.',
    loginGoogleLoading: 'Conectando ao Google...',
    loginGoogleMissingClientId:
      'Configure seu GOOGLE_CLIENT_ID em src/services/authService.ts para ativar o login real com o Google.',
    loginGoogleCancelled:
      'A janela do Google foi fechada ou bloqueada. Permita pop-ups e tente novamente.',
    loginGoogleError:
      'Não foi possível concluir a autenticação do Google. Verifique seu Client ID e origens autorizadas.',
    newConsultation: 'Nova consulta',
    newShort: 'Nova',
    historyTitle: 'Histórico',
    historyEmpty:
      'Suas conversas salvas localmente aparecerão aqui organizadas para continuar quando quiser.',
    messageSingular: 'mensagem',
    messagePlural: 'mensagens',
    settingsTitle: 'Configurações',
    linkedAccount: 'Conta Vinculada',
    connectedWith: 'Conectado com',
    switchAccount: 'Desvincular / Trocar conta',
    appearance: 'Aparência',
    darkMode: 'Modo Escuro',
    lightMode: 'Modo Claro',
    darkModeDesc: 'Fundo preto sólido (#000000)',
    lightModeDesc: 'Fundo branco sólido (#FFFFFF)',
    dataManagement: 'Gestão de Dados',
    clearHistory: 'Limpar histórico local',
    confirmClearQuestion: 'Apagar todo o histórico?',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    historyCleared: 'Histórico local limpo',
    signOut: 'Sair',
    consultationSingular: 'consulta',
    consultationPlural: 'consultas',
    welcomeSubtitle:
      'Plataforma integral de inteligência artificial: programação multi-linguagem, engenharia de software e hardware, criação de soluções tecnológicas e aprendizado do nível básico ao avançado.',
    inputPlaceholder: 'Pergunte o que precisar ou descreva seu projeto...',
    specializedModesTitle: 'Modos Especializados',
    attachTooltip: 'Anexar imagem ou documento (JPG, PNG, WEBP, PDF, TXT, CSV, código)',
    voiceTooltip: 'Falar por voz',
    sendLabel: 'Enviar consulta',
    stopLabel: 'Parar geração',
    online: 'Online',
    connecting: 'Conectando...',
    offline: 'Sem conexão',
    inputHints: 'Enter para enviar · Shift + Enter para nova linha',
    copy: 'Copiar',
    copied: 'Copiado',
    retry: 'Tentar novamente',
    analyzing: 'Analisando consulta...',
    codeBlockFallback: 'código',
    stoppedNotice: '*Consulta interrompida pelo usuário.*',
    voiceTitle: 'ILMN VOZ',
    voiceListening: 'Ouvindo',
    voiceStarting: 'Iniciando áudio...',
    voiceMicInactive: 'Microfone inativo',
    voicePromptHint: 'Fale agora… sua voz será transcrita em tempo real aqui.',
    voiceUnsupported:
      'Seu microfone está ativo com o visualizador reativo, mas este navegador não suporta transcrição automática.',
    voiceFinishAndSend: 'Finalizar e enviar ao chat',
    voiceFinishEmpty: 'Finalizar ditado',
    modes: {
      general: {
        label: 'Modo Geral',
        description: 'Tarefas cotidianas, consultas rápidas e assistência completa',
      },
      developer: {
        label: 'Modo Desenvolvedor',
        description: 'Programação em qualquer linguagem, criação de apps e depuração',
      },
      engineering: {
        label: 'Engenharia Software & Hardware',
        description: 'Resolução lógica de sistemas, arquitetura, eletrônica e circuitos',
      },
      architect: {
        label: 'Arquiteto de Prompts & Tech',
        description: 'Blocos de prompts para criar apps, plataformas e soluções sociais em tech',
      },
      academy: {
        label: 'Modo Academia & Pesquisa',
        description: 'Aprendizado adaptado do ensino fundamental ao universitário e avançado',
      },
    },
  },
  'AR-AE': {
    motto: 'لا أحد أفضل من آخر سوى نفسه',
    loginTabSignIn: 'تسجيل الدخول',
    loginTabCreate: 'إنشاء حساب',
    loginIdentifierLabel: 'اسم المستخدم / البريد الإلكتروني',
    loginIdentifierPlaceholder: 'username أو email@example.com',
    loginPasswordLabel: 'كلمة المرور',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: 'إظهار كلمة المرور',
    loginHidePassword: 'إخفاء كلمة المرور',
    loginSubmitSignIn: 'تسجيل الدخول',
    loginSubmitCreate: 'إنشاء حساب',
    loginDivider: 'أو تابع عبر ربط حساب',
    loginContinueGoogle: 'المتابعة باستخدام Google',
    loginContinueLinkedIn: 'المتابعة باستخدام LinkedIn',
    loginContinueGitHub: 'المتابعة باستخدام GitHub',
    loginValidationError: 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني وكلمة المرور للمتابعة.',
    loginGoogleLoading: 'جارٍ الاتصال بـ Google...',
    loginGoogleMissingClientId:
      'قم بتعيين GOOGLE_CLIENT_ID في src/services/authService.ts لتفعيل تسجيل الدخول الفعلي عبر Google.',
    loginGoogleCancelled:
      'تم إغلاق نافذة Google أو حظرها. يرجى السماح بالنوافذ المنبثقة والمحاولة مرة أخرى.',
    loginGoogleError:
      'تعذر إكمال المصادقة عبر Google. تحقق من معرف العميل والنطاقات المصرح بها.',
    newConsultation: 'استشارة جديدة',
    newShort: 'جديد',
    historyTitle: 'السجل',
    historyEmpty: 'ستظهر محادثاتك المحفوظة محلياً هنا بشكل منظم لاستئنافها في أي وقت.',
    messageSingular: 'رسالة',
    messagePlural: 'رسائل',
    settingsTitle: 'الإعدادات',
    linkedAccount: 'الحساب المرتبط',
    connectedWith: 'متصل عبر',
    switchAccount: 'إلغاء الربط / تغيير الحساب',
    appearance: 'المظهر',
    darkMode: 'الوضع الداكن',
    lightMode: 'الوضع الفاتح',
    darkModeDesc: 'خلفية سوداء صلبة (#000000)',
    lightModeDesc: 'خلفية بيضاء صلبة (#FFFFFF)',
    dataManagement: 'إدارة البيانات',
    clearHistory: 'مسح السجل المحلي',
    confirmClearQuestion: 'حذف السجل بالكامل؟',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    historyCleared: 'تم مسح السجل المحلي',
    signOut: 'تسجيل الخروج',
    consultationSingular: 'محادثة',
    consultationPlural: 'محادثات',
    welcomeSubtitle:
      'منصة شاملة للذكاء الاصطناعي: البرمجة بلغات متعددة، هندسة البرمجيات والأجهزة، بناء الحلول التقنية، والتعلم من المستوى الأساسي إلى المتقدم.',
    inputPlaceholder: 'اسأل عما تحتاج أو صف مشروعك...',
    specializedModesTitle: 'الأوضاع المتخصصة',
    attachTooltip: 'إرفاق صورة أو مستند (JPG, PNG, WEBP, PDF, TXT, CSV, كود)',
    voiceTooltip: 'التحدث بالصوت',
    sendLabel: 'إرسال الاستشارة',
    stopLabel: 'إيقاف التوليد',
    online: 'متصل',
    connecting: 'جارٍ الاتصال...',
    offline: 'غير متصل',
    inputHints: 'Enter للإرسال · Shift + Enter لسطر جديد',
    copy: 'نسخ',
    copied: 'تم النسخ',
    retry: 'إعادة المحاولة',
    analyzing: 'جارٍ تحليل الاستشارة...',
    codeBlockFallback: 'كود',
    stoppedNotice: '*تم إيقاف الاستشارة بواسطة المستخدم.*',
    voiceTitle: 'ILMN صوت',
    voiceListening: 'جارٍ الاستماع',
    voiceStarting: 'جارٍ تشغيل الصوت...',
    voiceMicInactive: 'الميكروفون غير نشط',
    voicePromptHint: 'تحدث الآن… سيتم تحويل صوتك إلى نص مباشرة هنا.',
    voiceUnsupported: 'الميكروفون نشط، لكن هذا المتصفح لا يدعم النسخ الصوتي التلقائي.',
    voiceFinishAndSend: 'إنهاء وإرسال إلى المحادثة',
    voiceFinishEmpty: 'إنهاء الإملاء',
    modes: {
      general: {
        label: 'الوضع العام',
        description: 'مهام يومية متنوعة واستفسارات سريعة ومساعدة شاملة',
      },
      developer: {
        label: 'وضع المطور',
        description: 'البرمجة بأي لغة وبناء التطبيقات وتصحيح الأخطاء البرمجية',
      },
      engineering: {
        label: 'هندسة البرمجيات والأجهزة',
        description: 'الحل المنطقي للأنظمة والمعمارية والإلكترونيات والدوائر',
      },
      architect: {
        label: 'مهندس الأوامر والتقنية',
        description: 'كتابة أوامر بناء التطبيقات واختيار المنصات وحلول تقنية للمشكلات الواقعية',
      },
      academy: {
        label: 'وضع الأكاديمية والبحث',
        description: 'تعلم دقيق مخصص من المرحلة الابتدائية حتى الجامعية والمتقدمة',
      },
    },
  },
  ZH: {
    motto: '无人胜过他人，唯胜过自己',
    loginTabSignIn: '登录',
    loginTabCreate: '创建账户',
    loginIdentifierLabel: '用户名 / 邮箱',
    loginIdentifierPlaceholder: '用户名或 email@example.com',
    loginPasswordLabel: '密码',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: '显示密码',
    loginHidePassword: '隐藏密码',
    loginSubmitSignIn: '登录',
    loginSubmitCreate: '创建账户',
    loginDivider: '或关联以下账户继续',
    loginContinueGoogle: '使用 Google 继续',
    loginContinueLinkedIn: '使用 LinkedIn 继续',
    loginContinueGitHub: '使用 GitHub 继续',
    loginValidationError: '请输入用户名或邮箱以及密码以继续。',
    loginGoogleLoading: '正在连接 Google...',
    loginGoogleMissingClientId:
      '请在 src/services/authService.ts 中配置您的 GOOGLE_CLIENT_ID 以启用真实 Google 登录。',
    loginGoogleCancelled: 'Google 登录窗口已关闭或被拦截，请允许弹出窗口后重试。',
    loginGoogleError: '无法完成 Google 身份验证，请检查您的 Client ID 与授权来源。',
    newConsultation: '新建对话',
    newShort: '新建',
    historyTitle: '历史记录',
    historyEmpty: '本地保存的对话将整齐显示在此处，方便随时继续。',
    messageSingular: '条消息',
    messagePlural: '条消息',
    settingsTitle: '设置',
    linkedAccount: '已关联账户',
    connectedWith: '已通过以下方式连接',
    switchAccount: '取消关联 / 切换账户',
    appearance: '外观',
    darkMode: '深色模式',
    lightMode: '浅色模式',
    darkModeDesc: '纯黑背景 (#000000)',
    lightModeDesc: '纯白背景 (#FFFFFF)',
    dataManagement: '数据管理',
    clearHistory: '清除本地历史',
    confirmClearQuestion: '删除所有历史记录？',
    cancel: '取消',
    confirm: '确认',
    historyCleared: '本地历史已清除',
    signOut: '退出登录',
    consultationSingular: '条对话',
    consultationPlural: '条对话',
    welcomeSubtitle:
      '全方位人工智能平台：多语言编程、软件与硬件工程、技术解决方案构建以及从基础到高阶的系统化学习。',
    inputPlaceholder: '输入您的问题或描述您的项目...',
    specializedModesTitle: '专业模式',
    attachTooltip: '上传图片或文档 (JPG, PNG, WEBP, PDF, TXT, CSV, 代码)',
    voiceTooltip: '语音输入',
    sendLabel: '发送请求',
    stopLabel: '停止生成',
    online: '在线',
    connecting: '连接中...',
    offline: '离线',
    inputHints: 'Enter 发送 · Shift + Enter 换行',
    copy: '复制',
    copied: '已复制',
    retry: '重试',
    analyzing: '正在分析请求...',
    codeBlockFallback: '代码',
    stoppedNotice: '*用户已停止此次对话。*',
    voiceTitle: 'ILMN 语音',
    voiceListening: '正在聆听',
    voiceStarting: '正在启动音频...',
    voiceMicInactive: '麦克风未启用',
    voicePromptHint: '请说话…您的语音将在此实时转录。',
    voiceUnsupported: '麦克风已激活，但当前浏览器不支持自动语音转文字。',
    voiceFinishAndSend: '完成并传入聊天',
    voiceFinishEmpty: '结束听写',
    modes: {
      general: {
        label: '通用模式',
        description: '处理日常多样任务、快速问答与全面智能辅助',
      },
      developer: {
        label: '开发者模式',
        description: '任意编程语言开发、应用构建与代码调试',
      },
      engineering: {
        label: '软硬件工程模式',
        description: '系统逻辑排错、架构设计、电子技术与电路分析',
      },
      architect: {
        label: '提示词与技术架构师',
        description: '生成应用构建提示词、平台选型与社会现实技术方案',
      },
      academy: {
        label: '学术与研究模式',
        description: '涵盖小学至大学及高阶研究的精准分层教学',
      },
    },
  },
  FR: {
    motto: 'Nul n’est meilleur qu’un autre, sinon soi-même',
    loginTabSignIn: 'Se connecter',
    loginTabCreate: 'Créer un compte',
    loginIdentifierLabel: "Nom d'utilisateur / E-mail",
    loginIdentifierPlaceholder: 'utilisateur ou email@exemple.fr',
    loginPasswordLabel: 'Mot de passe',
    loginPasswordPlaceholder: '••••••••',
    loginShowPassword: 'Afficher le mot de passe',
    loginHidePassword: 'Masquer le mot de passe',
    loginSubmitSignIn: 'Se connecter',
    loginSubmitCreate: 'Créer un compte',
    loginDivider: 'ou continuez en liant un compte',
    loginContinueGoogle: 'Continuer avec Google',
    loginContinueLinkedIn: 'Continuer avec LinkedIn',
    loginContinueGitHub: 'Continuer avec GitHub',
    loginValidationError: "Veuillez saisir votre identifiant ou e-mail et un mot de passe.",
    loginGoogleLoading: 'Connexion à Google...',
    loginGoogleMissingClientId:
      'Configurez votre GOOGLE_CLIENT_ID dans src/services/authService.ts pour activer la connexion Google réelle.',
    loginGoogleCancelled:
      'La fenêtre Google a été fermée ou bloquée. Autorisez les pop-ups et réessayez.',
    loginGoogleError:
      "Impossible de finaliser l'authentification Google. Vérifiez votre Client ID et les origines autorisées.",
    newConsultation: 'Nouvelle consultation',
    newShort: 'Nouveau',
    historyTitle: 'Historique',
    historyEmpty:
      'Vos conversations enregistrées localement apparaîtront ici pour être reprises à tout moment.',
    messageSingular: 'message',
    messagePlural: 'messages',
    settingsTitle: 'Paramètres',
    linkedAccount: 'Compte Lié',
    connectedWith: 'Connecté via',
    switchAccount: 'Dissocier / Changer de compte',
    appearance: 'Apparence',
    darkMode: 'Mode Sombre',
    lightMode: 'Mode Clair',
    darkModeDesc: 'Fond noir pur (#000000)',
    lightModeDesc: 'Fond blanc pur (#FFFFFF)',
    dataManagement: 'Gestion des Données',
    clearHistory: "Effacer l'historique local",
    confirmClearQuestion: "Tout effacer ?",
    cancel: 'Annuler',
    confirm: 'Confirmer',
    historyCleared: 'Historique local effacé',
    signOut: 'Se déconnecter',
    consultationSingular: 'conversation',
    consultationPlural: 'conversations',
    welcomeSubtitle:
      "Plateforme d'intelligence artificielle complète : programmation multi-langages, ingénierie logicielle et matérielle, solutions technologiques et apprentissage du niveau élémentaire à avancé.",
    inputPlaceholder: 'Posez votre question ou décrivez votre projet...',
    specializedModesTitle: 'Modes Spécialisés',
    attachTooltip: 'Joindre une image ou un document (JPG, PNG, WEBP, PDF, TXT, CSV, code)',
    voiceTooltip: 'Mode vocal',
    sendLabel: 'Envoyer',
    stopLabel: 'Arrêter la génération',
    online: 'En ligne',
    connecting: 'Connexion...',
    offline: 'Hors ligne',
    inputHints: 'Entrée pour envoyer · Maj + Entrée pour nouvelle ligne',
    copy: 'Copier',
    copied: 'Copié',
    retry: 'Réessayer',
    analyzing: 'Analyse en cours...',
    codeBlockFallback: 'code',
    stoppedNotice: '*Requête interrompue par l’utilisateur.*',
    voiceTitle: 'ILMN VOIX',
    voiceListening: 'Écoute en cours',
    voiceStarting: "Initialisation audio...",
    voiceMicInactive: 'Microphone inactif',
    voicePromptHint: 'Parlez maintenant… votre voix sera transcrite en direct ici.',
    voiceUnsupported:
      'Votre microphone est actif avec le visualiseur, mais ce navigateur ne prend pas en charge la transcription automatique.',
    voiceFinishAndSend: 'Terminer et envoyer au chat',
    voiceFinishEmpty: 'Terminer la dictée',
    modes: {
      general: {
        label: 'Mode Général',
        description: 'Tâches quotidiennes variées, questions rapides et assistance globale',
      },
      developer: {
        label: 'Mode Développeur',
        description: "Programmation multi-langages, création d'apps et débogage",
      },
      engineering: {
        label: 'Ingénierie Logiciel & Matériel',
        description: 'Résolution logique de systèmes, architecture, électronique et circuits',
      },
      architect: {
        label: 'Architecte Prompts & Tech',
        description: "Blocs de prompts pour créer des apps, outils et solutions sociétales",
      },
      academy: {
        label: 'Mode Académie & Recherche',
        description: "Apprentissage précis adapté du primaire à l'université et recherche avancée",
      },
    },
  },
};

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return STRATEGIC_LANGUAGES.find((l) => l.code === code) ?? STRATEGIC_LANGUAGES[0];
}
