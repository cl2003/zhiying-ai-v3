/**
 * Language Detection Utilities for 智影AI助手
 * Smart language detection based on multiple factors
 */

class LanguageDetector {
  constructor(config) {
    this.config = config || window.i18nConfig || {};
    this.detectedLanguage = null;
  }

  /**
   * Detect user's preferred language using multiple methods
   */
  detect() {
    const methods = this.config.detectionOrder || [
      'querystring',
      'cookie',
      'localStorage',
      'sessionStorage',
      'navigator',
      'geoip',
      'htmlTag',
      'default',
    ];

    for (const method of methods) {
      const result = this.detectByMethod(method);
      if (result && this.isValidLanguage(result)) {
        this.detectedLanguage = result;
        return result;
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
        return this.detectFromQueryString();
      case 'cookie':
        return this.detectFromCookie();
      case 'localStorage':
        return this.detectFromLocalStorage();
      case 'sessionStorage':
        return this.detectFromSessionStorage();
      case 'navigator':
        return this.detectFromNavigator();
      case 'geoip':
        return this.detectFromGeoIP();
      case 'htmlTag':
        return this.detectFromHtmlTag();
      case 'path':
        return this.detectFromPath();
      default:
        return null;
    }
  }

  /**
   * Detect from URL query string
   */
  detectFromQueryString() {
    const params = new URLSearchParams(window.location.search);
    const lang =
      params.get('lang') || params.get('language') || params.get('locale');
    return this.normalizeLanguageCode(lang);
  }

  /**
   * Detect from cookie
   */
  detectFromCookie() {
    const cookieName = this.config.cookieOptions?.name || 'lang';
    const cookies = document.cookie.split(';');

    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === cookieName) {
        return this.normalizeLanguageCode(value);
      }
    }

    return null;
  }

  /**
   * Detect from localStorage
   */
  detectFromLocalStorage() {
    try {
      const key = this.config.storageKey || 'zhiying-ai-language';
      const lang = localStorage.getItem(key);
      return this.normalizeLanguageCode(lang);
    } catch (e) {
      // localStorage might be disabled
      return null;
    }
  }

  /**
   * Detect from sessionStorage
   */
  detectFromSessionStorage() {
    try {
      const key = this.config.storageKey || 'zhiying-ai-language';
      const lang = sessionStorage.getItem(key);
      return this.normalizeLanguageCode(lang);
    } catch (e) {
      // sessionStorage might be disabled
      return null;
    }
  }

  /**
   * Detect from browser navigator
   */
  detectFromNavigator() {
    const navigatorLanguages = [];

    // Try multiple navigator properties
    if (navigator.languages && navigator.languages.length) {
      navigatorLanguages.push(...navigator.languages);
    }
    if (navigator.language) {
      navigatorLanguages.push(navigator.language);
    }
    if (navigator.userLanguage) {
      navigatorLanguages.push(navigator.userLanguage);
    }
    if (navigator.browserLanguage) {
      navigatorLanguages.push(navigator.browserLanguage);
    }
    if (navigator.systemLanguage) {
      navigatorLanguages.push(navigator.systemLanguage);
    }

    // Try to find a match
    for (const lang of navigatorLanguages) {
      const normalized = this.normalizeLanguageCode(lang);
      if (normalized && this.isValidLanguage(normalized)) {
        return normalized;
      }
    }

    return null;
  }

  /**
   * Detect from GeoIP (requires external service)
   */
  async detectFromGeoIP() {
    // This would require an API call to a GeoIP service
    // For now, return null
    return null;
  }

  /**
   * Detect from HTML tag
   */
  detectFromHtmlTag() {
    const htmlLang = document.documentElement.lang;
    return this.normalizeLanguageCode(htmlLang);
  }

  /**
   * Detect from URL path
   */
  detectFromPath() {
    const path = window.location.pathname;
    const match = path.match(/^\/([a-z]{2}(-[A-Z]{2})?)\//);
    if (match) {
      return this.normalizeLanguageCode(match[1]);
    }
    return null;
  }

  /**
   * Normalize language code to our format
   */
  normalizeLanguageCode(code) {
    if (!code || typeof code !== 'string') return null;

    // Clean up the code
    code = code.trim().toLowerCase();

    // Direct match in our supported languages
    const languages = this.config.languages || {};

    // Try exact match first (case-insensitive)
    for (const lang in languages) {
      if (lang.toLowerCase() === code) {
        return lang;
      }
    }

    // Handle common variations
    const mappings = {
      zh: 'zh-CN',
      'zh-cn': 'zh-CN',
      'zh-hans': 'zh-CN',
      'zh-hant': 'zh-TW',
      'zh-tw': 'zh-TW',
      'zh-hk': 'zh-HK',
      'en-us': 'en',
      'en-gb': 'en',
      'es-es': 'es',
      'es-mx': 'es',
      'es-ar': 'es',
      'pt-br': 'pt',
      'pt-pt': 'pt',
      'fr-fr': 'fr',
      'fr-ca': 'fr',
      'de-de': 'de',
      'de-at': 'de',
      'de-ch': 'de',
      'ja-jp': 'ja',
      'ko-kr': 'ko',
      'ru-ru': 'ru',
      'ar-sa': 'ar',
      'ar-ae': 'ar',
      'hi-in': 'hi',
      'th-th': 'th',
    };

    if (mappings[code]) {
      return mappings[code];
    }

    // Try base language code (e.g., 'en-US' -> 'en')
    const baseCode = code.split('-')[0];
    for (const lang in languages) {
      if (lang.toLowerCase().startsWith(baseCode)) {
        return lang;
      }
    }

    return null;
  }

  /**
   * Check if language is valid/supported
   */
  isValidLanguage(lang) {
    const languages = this.config.languages || {};
    return languages.hasOwnProperty(lang);
  }

  /**
   * Get language info
   */
  getLanguageInfo(lang) {
    const languages = this.config.languages || {};
    return languages[lang] || null;
  }

  /**
   * Get best matching language for a list of preferences
   */
  getBestMatch(preferences) {
    if (!Array.isArray(preferences)) {
      preferences = [preferences];
    }

    for (const pref of preferences) {
      const normalized = this.normalizeLanguageCode(pref);
      if (normalized && this.isValidLanguage(normalized)) {
        return normalized;
      }
    }

    return this.config.defaultLanguage || 'zh-CN';
  }

  /**
   * Get language from Accept-Language header format
   */
  parseAcceptLanguage(acceptLanguage) {
    if (!acceptLanguage) return [];

    const languages = acceptLanguage
      .split(',')
      .map((lang) => {
        const parts = lang.trim().split(';');
        const code = parts[0];
        const quality = parts[1] ? parseFloat(parts[1].split('=')[1]) : 1.0;
        return { code, quality };
      })
      .sort((a, b) => b.quality - a.quality)
      .map((item) => item.code);

    return languages;
  }

  /**
   * Store language preference
   */
  storeLanguagePreference(lang) {
    // Store in multiple places for redundancy
    try {
      // LocalStorage
      const storageKey = this.config.storageKey || 'zhiying-ai-language';
      localStorage.setItem(storageKey, lang);

      // Cookie
      const cookieName = this.config.cookieOptions?.name || 'lang';
      const expires = this.config.cookieOptions?.expires || 365;
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + expires);

      document.cookie = `${cookieName}=${lang};expires=${expiryDate.toUTCString()};path=/;SameSite=Lax`;

      // SessionStorage (for current session)
      sessionStorage.setItem(storageKey, lang);
    } catch (e) {
      console.error('Failed to store language preference:', e);
    }
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LanguageDetector;
} else {
  window.LanguageDetector = LanguageDetector;
}
