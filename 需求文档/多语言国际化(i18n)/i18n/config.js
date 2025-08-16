/**
 * i18n Configuration for 智影AI助手
 * Supports multiple languages with automatic detection and seamless switching
 */

const i18nConfig = {
  // Supported languages with metadata
  languages: {
    'zh-CN': {
      code: 'zh-CN',
      name: '简体中文',
      nativeName: '简体中文',
      flag: '🇨🇳',
      direction: 'ltr',
      dateFormat: 'YYYY年MM月DD日',
      currency: 'CNY',
      currencySymbol: '¥',
      default: true,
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
      flag: '🇧🇷',
      direction: 'ltr',
      dateFormat: 'DD/MM/YYYY',
      currency: 'BRL',
      currencySymbol: 'R$',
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
  },

  // Default language
  defaultLanguage: 'zh-CN',

  // Fallback language when translation is missing
  fallbackLanguage: 'en',

  // Storage key for user preference
  storageKey: 'zhiying-ai-language',

  // Cookie settings for language preference
  cookieOptions: {
    name: 'lang',
    expires: 365, // days
    secure: true,
    sameSite: 'Lax',
  },

  // Language detection order
  detectionOrder: [
    'querystring', // ?lang=en
    'cookie', // Cookie value
    'localStorage', // Local storage
    'navigator', // Browser language
    'htmlTag', // HTML lang attribute
    'default', // Default language
  ],

  // Namespace configuration
  namespaces: [
    'common', // Common UI elements
    'navigation', // Navigation menus
    'home', // Homepage content
    'features', // Features page
    'pricing', // Pricing page
    'auth', // Authentication
    'errors', // Error messages
    'tooltips', // Tooltips and hints
    'forms', // Form labels and validation
  ],

  // Interpolation settings
  interpolation: {
    prefix: '{{',
    suffix: '}}',
    escapeValue: false, // XSS protection handled separately
  },

  // Number formatting
  numberFormats: {
    'zh-CN': { thousandsSeparator: ',', decimalSeparator: '.' },
    en: { thousandsSeparator: ',', decimalSeparator: '.' },
    de: { thousandsSeparator: '.', decimalSeparator: ',' },
    fr: { thousandsSeparator: ' ', decimalSeparator: ',' },
    es: { thousandsSeparator: '.', decimalSeparator: ',' },
  },

  // Pricing localization
  pricing: {
    'zh-CN': { monthly: 29, currency: 'CNY', symbol: '¥' },
    en: { monthly: 4.99, currency: 'USD', symbol: '$' },
    ja: { monthly: 500, currency: 'JPY', symbol: '¥' },
    ko: { monthly: 5900, currency: 'KRW', symbol: '₩' },
    es: { monthly: 4.49, currency: 'EUR', symbol: '€' },
    fr: { monthly: 4.49, currency: 'EUR', symbol: '€' },
    de: { monthly: 4.49, currency: 'EUR', symbol: '€' },
    pt: { monthly: 24.9, currency: 'BRL', symbol: 'R$' },
    ru: { monthly: 399, currency: 'RUB', symbol: '₽' },
    ar: { monthly: 19, currency: 'SAR', symbol: 'ر.س' },
    hi: { monthly: 399, currency: 'INR', symbol: '₹' },
    th: { monthly: 159, currency: 'THB', symbol: '฿' },
  },
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = i18nConfig;
}
