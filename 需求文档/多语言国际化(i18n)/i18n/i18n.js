/**
 * Lightweight i18n Library for 智影AI助手
 * Simple, fast, and efficient internationalization
 */

class I18n {
  constructor() {
    this.currentLanguage = null;
    this.translations = {};
    this.config = window.i18nConfig || {};
    this.initialized = false;
    this.changeCallbacks = [];
    this.seoManager = null;
    this.urlRouter = null;
  }

  /**
   * Initialize i18n system
   */
  async init() {
    if (this.initialized) return;

    // Detect user language
    this.currentLanguage = this.detectLanguage();

    // Load translations
    await this.loadLanguage(this.currentLanguage);

    // Apply to DOM
    this.translatePage();

    // Setup language direction
    this.updateDirection();

    // Initialize SEO Manager if available
    if (window.SEOManager) {
      this.seoManager = new window.SEOManager(this, this.config);
    }

    // Initialize URL Router if available
    if (window.UrlRouter) {
      this.urlRouter = new window.UrlRouter(this, this.config);
      this.urlRouter.init();
    }

    // Mark as initialized
    this.initialized = true;

    // Setup automatic translation for dynamic content
    this.observeDOM();
  }

  /**
   * Detect user's preferred language
   */
  detectLanguage() {
    const detectionOrder = this.config.detectionOrder || [
      'querystring',
      'localStorage',
      'navigator',
    ];

    for (const method of detectionOrder) {
      const detected = this.detectByMethod(method);
      if (detected && this.isSupported(detected)) {
        return detected;
      }
    }

    return this.config.defaultLanguage || 'zh-CN';
  }

  /**
   * Detect language by specific method
   */
  detectByMethod(method) {
    switch (method) {
      case 'querystring':
        const params = new URLSearchParams(window.location.search);
        return params.get('lang');

      case 'cookie':
        return this.getCookie(this.config.cookieOptions?.name || 'lang');

      case 'localStorage':
        return localStorage.getItem(
          this.config.storageKey || 'zhiying-ai-language'
        );

      case 'navigator':
        const browserLang = navigator.language || navigator.userLanguage;
        // Convert browser language to our format (e.g., zh-CN, en)
        return this.normalizeLanguageCode(browserLang);

      case 'htmlTag':
        return document.documentElement.lang;

      default:
        return null;
    }
  }

  /**
   * Normalize language codes (e.g., en-US -> en)
   */
  normalizeLanguageCode(code) {
    if (!code) return null;

    // Exact match
    if (this.config.languages && this.config.languages[code]) {
      return code;
    }

    // Try base language (en-US -> en)
    const base = code.split('-')[0].toLowerCase();
    for (const lang in this.config.languages) {
      if (lang.toLowerCase().startsWith(base)) {
        return lang;
      }
    }

    return null;
  }

  /**
   * Check if language is supported
   */
  isSupported(lang) {
    return this.config.languages && this.config.languages.hasOwnProperty(lang);
  }

  /**
   * Load language translations
   */
  async loadLanguage(lang) {
    if (this.translations[lang]) {
      return this.translations[lang];
    }

    try {
      const response = await fetch(`/i18n/languages/${lang}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load language: ${lang}`);
      }

      this.translations[lang] = await response.json();
      return this.translations[lang];
    } catch (error) {
      console.error(`Error loading language ${lang}:`, error);

      // Try fallback language
      if (lang !== this.config.fallbackLanguage) {
        return this.loadLanguage(this.config.fallbackLanguage || 'en');
      }

      return {};
    }
  }

  /**
   * Get translation for a key
   */
  t(key, params = {}) {
    const keys = key.split('.');
    let value = this.translations[this.currentLanguage];

    // Navigate through nested keys
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        // Try fallback language
        value = this.getFallbackTranslation(key);
        break;
      }
    }

    // If still not found, return key
    if (!value) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }

    // Replace parameters
    return this.interpolate(value, params);
  }

  /**
   * Get fallback translation
   */
  getFallbackTranslation(key) {
    const fallbackLang = this.config.fallbackLanguage || 'en';
    if (!this.translations[fallbackLang]) return null;

    const keys = key.split('.');
    let value = this.translations[fallbackLang];

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        return null;
      }
    }

    return value;
  }

  /**
   * Interpolate parameters in translation string
   */
  interpolate(str, params) {
    if (typeof str !== 'string') return str;

    const prefix = this.config.interpolation?.prefix || '{{';
    const suffix = this.config.interpolation?.suffix || '}}';

    return str.replace(
      new RegExp(`${prefix}\\s*(\\w+)\\s*${suffix}`, 'g'),
      (match, key) => {
        return params.hasOwnProperty(key) ? params[key] : match;
      }
    );
  }

  /**
   * Change language
   */
  async changeLanguage(lang) {
    if (!this.isSupported(lang)) {
      console.error(`Language not supported: ${lang}`);
      return false;
    }

    // Load new language if needed
    await this.loadLanguage(lang);

    // Update current language
    this.currentLanguage = lang;

    // Save preference
    this.saveLanguagePreference(lang);

    // Update page
    this.translatePage();
    this.updateDirection();

    // Update URL if router is available
    if (this.urlRouter) {
      this.urlRouter.updateUrl(lang, { pushState: false });
    }

    // Call change callbacks
    this.changeCallbacks.forEach((callback) => callback(lang));

    return true;
  }

  /**
   * Save language preference
   */
  saveLanguagePreference(lang) {
    // Save to localStorage
    localStorage.setItem(this.config.storageKey || 'zhiying-ai-language', lang);

    // Save to cookie
    this.setCookie(
      this.config.cookieOptions?.name || 'lang',
      lang,
      this.config.cookieOptions?.expires || 365
    );

    // Update URL if needed
    if (this.config.updateURL) {
      const url = new URL(window.location);
      url.searchParams.set('lang', lang);
      window.history.replaceState({}, '', url);
    }
  }

  /**
   * Translate entire page
   */
  translatePage() {
    // Update HTML lang attribute
    document.documentElement.lang = this.currentLanguage;

    // Translate all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      this.translateElement(element);
    });

    // Translate all elements with data-i18n-placeholder attribute
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.placeholder = this.t(key);
    });

    // Translate all elements with data-i18n-title attribute
    document.querySelectorAll('[data-i18n-title]').forEach((element) => {
      const key = element.getAttribute('data-i18n-title');
      element.title = this.t(key);
    });

    // Update page title if specified
    if (document.querySelector('[data-i18n-page-title]')) {
      const key = document
        .querySelector('[data-i18n-page-title]')
        .getAttribute('data-i18n-page-title');
      document.title = this.t(key);
    }
  }

  /**
   * Translate a single element
   */
  translateElement(element) {
    const key = element.getAttribute('data-i18n');
    const params = this.getElementParams(element);

    // Check if HTML content should be set
    if (element.hasAttribute('data-i18n-html')) {
      element.innerHTML = this.t(key, params);
    } else {
      element.textContent = this.t(key, params);
    }
  }

  /**
   * Get parameters from element attributes
   */
  getElementParams(element) {
    const params = {};

    // Get all data-i18n-param-* attributes
    Array.from(element.attributes).forEach((attr) => {
      if (attr.name.startsWith('data-i18n-param-')) {
        const paramName = attr.name.replace('data-i18n-param-', '');
        params[paramName] = attr.value;
      }
    });

    return params;
  }

  /**
   * Update page direction (LTR/RTL)
   */
  updateDirection() {
    const langConfig = this.config.languages?.[this.currentLanguage];
    if (langConfig && langConfig.direction) {
      document.documentElement.dir = langConfig.direction;
      document.body.classList.toggle('rtl', langConfig.direction === 'rtl');
    }
  }

  /**
   * Observe DOM for dynamic content
   */
  observeDOM() {
    if (!window.MutationObserver) return;

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            // Element node
            // Translate the node and its children
            if (node.hasAttribute('data-i18n')) {
              this.translateElement(node);
            }
            node.querySelectorAll('[data-i18n]').forEach((element) => {
              this.translateElement(element);
            });
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  /**
   * Register callback for language change
   */
  onLanguageChange(callback) {
    this.changeCallbacks.push(callback);
  }

  /**
   * Format number according to locale
   */
  formatNumber(number, options = {}) {
    const locale = this.getLocaleCode();
    return new Intl.NumberFormat(locale, options).format(number);
  }

  /**
   * Format currency
   */
  formatCurrency(amount) {
    const langConfig = this.config.languages?.[this.currentLanguage];
    const currency = langConfig?.currency || 'CNY';

    return this.formatNumber(amount, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Format date
   */
  formatDate(date, format = 'short') {
    const locale = this.getLocaleCode();
    const options =
      format === 'short'
        ? { year: 'numeric', month: 'short', day: 'numeric' }
        : { year: 'numeric', month: 'long', day: 'numeric' };

    return new Intl.DateTimeFormat(locale, options).format(date);
  }

  /**
   * Get locale code for Intl APIs
   */
  getLocaleCode() {
    // Map our language codes to locale codes
    const localeMap = {
      'zh-CN': 'zh-CN',
      en: 'en-US',
      ja: 'ja-JP',
      ko: 'ko-KR',
      es: 'es-ES',
      fr: 'fr-FR',
      de: 'de-DE',
      pt: 'pt-BR',
      ru: 'ru-RU',
      ar: 'ar-SA',
      hi: 'hi-IN',
      th: 'th-TH',
    };

    return localeMap[this.currentLanguage] || this.currentLanguage;
  }

  /**
   * Cookie helper functions
   */
  setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
  }

  getCookie(name) {
    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }
}

// Create global instance
window.i18n = new I18n();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.i18n.init());
} else {
  window.i18n.init();
}
