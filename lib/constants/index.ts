// API端点常量
export const API_ENDPOINTS = {
  // 认证相关
  AUTH: {
    VISITOR: '/api/auth/visitor',
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
  },

  // 文件处理
  UPLOAD: '/api/upload',
  PROCESS: {
    TRANSLATE: '/api/process/translate',
    WATERMARK: '/api/process/watermark',
    TEXT_EDIT: '/api/process/text-edit',
    AI_EDIT: '/api/process/ai-edit',
    STATUS: '/api/process/status',
  },

  // 额度管理
  QUOTA: {
    INFO: '/api/quota/info',
    CONSUME: '/api/quota/consume',
  },

  // 支付相关
  PAYMENT: {
    CREATE: '/api/payment/create',
    CONFIRM: '/api/payment/confirm',
    WEBHOOK: '/api/payment/webhook',
  },

  // 系统
  HEALTH: '/api/health',
} as const;

// 应用配置常量
export const APP_CONFIG = {
  NAME: '智影AI助手',
  VERSION: '3.0.0',
  DESCRIPTION: '永久免费的AI图像处理器',
  TAGLINE: '简单方便快捷质量好',
  URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  SUPPORT_EMAIL: 'support@zhiying-ai.com',
} as const;

// 额度限制常量
export const QUOTA_LIMITS = {
  FREE: {
    DAILY: 10,
    FILE_SIZE: 10 * 1024 * 1024, // 10MB
    BATCH_SIZE: 1,
  },
  BASIC: {
    DAILY: 100,
    FILE_SIZE: 20 * 1024 * 1024, // 20MB
    BATCH_SIZE: 5,
  },
  PROFESSIONAL: {
    DAILY: 500,
    FILE_SIZE: 50 * 1024 * 1024, // 50MB
    BATCH_SIZE: 10,
  },
  ENTERPRISE: {
    DAILY: -1, // 无限制
    FILE_SIZE: 100 * 1024 * 1024, // 100MB
    BATCH_SIZE: 20,
  },
} as const;

// 支持的语言列表
export const SUPPORTED_LANGUAGES = {
  'zh-CN': {
    code: 'zh-CN',
    name: 'Chinese',
    nativeName: '中文（简体）',
    flag: '🇨🇳',
    direction: 'ltr',
    dateFormat: 'YYYY年MM月DD日',
    currency: 'CNY',
    currencySymbol: '¥',
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    direction: 'ltr',
    dateFormat: 'MM/DD/YYYY',
    currency: 'USD',
    currencySymbol: '$',
  },
  ja: {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    direction: 'ltr',
    dateFormat: 'YYYY年MM月DD日',
    currency: 'JPY',
    currencySymbol: '¥',
  },
  ko: {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
    direction: 'ltr',
    dateFormat: 'YYYY년 MM월 DD일',
    currency: 'KRW',
    currencySymbol: '₩',
  },
  es: {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
    currencySymbol: '€',
  },
  fr: {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
    currencySymbol: '€',
  },
  de: {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    direction: 'ltr',
    dateFormat: 'DD.MM.YYYY',
    currency: 'EUR',
    currencySymbol: '€',
  },
  pt: {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    flag: '🇵🇹',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
    currencySymbol: '€',
  },
  ru: {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    flag: '🇷🇺',
    direction: 'ltr',
    dateFormat: 'DD.MM.YYYY',
    currency: 'RUB',
    currencySymbol: '₽',
  },
  ar: {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    direction: 'rtl',
    dateFormat: 'DD/MM/YYYY',
    currency: 'SAR',
    currencySymbol: 'ر.س',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR',
    currencySymbol: '₹',
  },
  th: {
    code: 'th',
    name: 'Thai',
    nativeName: 'ไทย',
    flag: '🇹🇭',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    currency: 'THB',
    currencySymbol: '฿',
  },
} as const;

// 任务状态常量
export const TASK_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

// 任务类型常量
export const TASK_TYPES = {
  TRANSLATE: 'translate',
  WATERMARK: 'watermark',
  TEXT_EDIT: 'text-edit',
  AI_EDIT: 'ai-edit',
} as const;

// 订阅层级常量
export const SUBSCRIPTION_TIERS = {
  FREE: 'free',
  BASIC: 'basic',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
} as const;

// 文件类型常量
export const FILE_TYPES = {
  IMAGES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  DOCUMENTS: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  ALL: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
} as const;

// 错误代码常量
export const ERROR_CODES = {
  // 认证错误
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',

  // 验证错误
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',

  // 额度错误
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // 处理错误
  PROCESSING_FAILED: 'PROCESSING_FAILED',
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',

  // 系统错误
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR: 'DATABASE_ERROR',
} as const;

// 缓存键常量
export const CACHE_KEYS = {
  VISITOR_QUOTA: (visitorId: string) => `quota:visitor:${visitorId}`,
  USER_QUOTA: (userId: string) => `quota:user:${userId}`,
  TASK_STATUS: (taskId: string) => `task:${taskId}`,
  RATE_LIMIT: (ip: string) => `rate_limit:${ip}`,
} as const;

// 默认设置常量
export const DEFAULT_SETTINGS = {
  LANGUAGE: 'zh-CN',
  THEME: 'light',
  TRANSLATION: {
    SOURCE_LANGUAGE: 'auto',
    TARGET_LANGUAGE: 'en',
    DOCUMENT_TYPE: 'other',
    PRESERVE_FORMAT: true,
    USE_OFFICIAL_TEMPLATE: false,
    ADD_CERTIFICATION: false,
  },
} as const;

// 正则表达式常量
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^1[3-9]\d{9}$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  VISITOR_ID: /^[a-f0-9]{32}$/,
  LANGUAGE_CODE: /^[a-z]{2}(-[A-Z]{2})?$/,
  HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
} as const;
