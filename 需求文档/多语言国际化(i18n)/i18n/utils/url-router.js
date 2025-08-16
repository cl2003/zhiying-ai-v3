/**
 * URL Router for 智影AI助手
 * Handles language-based URL routing (e.g., /en/translate.html, /ja/translate.html)
 */

class UrlRouter {
  constructor(i18n, config) {
    this.i18n = i18n;
    this.config = config || window.i18nConfig || {};
    this.supportedLanguages = Object.keys(this.config.languages || {});
    this.defaultLanguage = this.getDefaultLanguage();

    // Bind to popstate for browser back/forward navigation
    window.addEventListener('popstate', () => this.handleRouteChange());
  }

  /**
   * Initialize URL routing
   */
  init() {
    // Parse current URL and detect language
    const langFromUrl = this.detectLanguageFromUrl();

    if (langFromUrl && langFromUrl !== this.i18n.currentLanguage) {
      // Language in URL differs from detected/stored language
      // Prioritize URL language
      this.i18n.changeLanguage(langFromUrl);
    } else if (!langFromUrl && this.config.urlMode === 'path') {
      // No language in URL but path mode is enabled
      // Redirect to URL with language prefix
      this.updateUrl(this.i18n.currentLanguage);
    }
  }

  /**
   * Detect language from URL path
   */
  detectLanguageFromUrl() {
    const path = window.location.pathname;

    // Check for language prefix in path (e.g., /en/, /ja/)
    const langPattern = /^\/([a-z]{2}(-[A-Z]{2})?)\//;
    const match = path.match(langPattern);

    if (match && this.supportedLanguages.includes(match[1])) {
      return match[1];
    }

    // Check for language in query string as fallback
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');

    if (langParam && this.supportedLanguages.includes(langParam)) {
      return langParam;
    }

    return null;
  }

  /**
   * Get default language
   */
  getDefaultLanguage() {
    for (const [lang, config] of Object.entries(this.config.languages || {})) {
      if (config.default) {
        return lang;
      }
    }
    return 'zh-CN';
  }

  /**
   * Update URL with language
   */
  updateUrl(language, options = {}) {
    const mode = options.mode || this.config.urlMode || 'query';

    if (mode === 'path') {
      this.updateUrlPath(language, options);
    } else {
      this.updateUrlQuery(language, options);
    }
  }

  /**
   * Update URL using path-based approach (/en/page.html)
   */
  updateUrlPath(language, options = {}) {
    let currentPath = window.location.pathname;
    const langPattern = /^\/([a-z]{2}(-[A-Z]{2})?)\//;

    // Remove existing language prefix
    if (langPattern.test(currentPath)) {
      currentPath = currentPath.replace(langPattern, '/');
    }

    // Build new URL
    let newPath;
    if (language === this.defaultLanguage && !this.config.includeDefaultInUrl) {
      // Don't include default language in URL
      newPath = currentPath;
    } else {
      // Add language prefix
      newPath = `/${language}${currentPath}`;
    }

    // Update browser URL
    const newUrl = new URL(window.location);
    newUrl.pathname = newPath;

    // Remove lang query parameter if exists
    newUrl.searchParams.delete('lang');

    if (options.pushState !== false) {
      window.history.pushState({ language }, '', newUrl);
    } else {
      window.history.replaceState({ language }, '', newUrl);
    }
  }

  /**
   * Update URL using query parameter approach (?lang=en)
   */
  updateUrlQuery(language, options = {}) {
    const url = new URL(window.location);

    if (language === this.defaultLanguage && !this.config.includeDefaultInUrl) {
      // Remove language parameter for default language
      url.searchParams.delete('lang');
    } else {
      // Set language parameter
      url.searchParams.set('lang', language);
    }

    if (options.pushState !== false) {
      window.history.pushState({ language }, '', url);
    } else {
      window.history.replaceState({ language }, '', url);
    }
  }

  /**
   * Handle route changes (browser back/forward)
   */
  handleRouteChange() {
    const langFromUrl = this.detectLanguageFromUrl();

    if (langFromUrl && langFromUrl !== this.i18n.currentLanguage) {
      // Language changed via browser navigation
      this.i18n.changeLanguage(langFromUrl);
    }
  }

  /**
   * Get localized URL for a given path and language
   */
  getLocalizedUrl(path, language) {
    const mode = this.config.urlMode || 'query';

    if (mode === 'path') {
      return this.getPathBasedUrl(path, language);
    } else {
      return this.getQueryBasedUrl(path, language);
    }
  }

  /**
   * Get path-based localized URL
   */
  getPathBasedUrl(path, language) {
    // Remove any existing language prefix from path
    const langPattern = /^\/([a-z]{2}(-[A-Z]{2})?)\//;
    let cleanPath = path;

    if (langPattern.test(path)) {
      cleanPath = path.replace(langPattern, '/');
    }

    // Build new URL
    if (language === this.defaultLanguage && !this.config.includeDefaultInUrl) {
      return cleanPath;
    } else {
      return `/${language}${cleanPath}`;
    }
  }

  /**
   * Get query-based localized URL
   */
  getQueryBasedUrl(path, language) {
    const url = new URL(path, window.location.origin);

    if (language === this.defaultLanguage && !this.config.includeDefaultInUrl) {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', language);
    }

    return url.pathname + url.search;
  }

  /**
   * Navigate to a different language version of current page
   */
  navigateToLanguage(language) {
    if (!this.supportedLanguages.includes(language)) {
      console.error(`Language not supported: ${language}`);
      return;
    }

    // Change language and update URL
    this.i18n.changeLanguage(language);
    this.updateUrl(language, { pushState: true });
  }

  /**
   * Get all language versions of current page
   */
  getAlternateUrls() {
    const alternates = {};
    const currentPath = window.location.pathname;

    this.supportedLanguages.forEach((lang) => {
      alternates[lang] = this.getLocalizedUrl(currentPath, lang);
    });

    return alternates;
  }

  /**
   * Setup link interceptor for language-aware navigation
   */
  setupLinkInterceptor() {
    document.addEventListener('click', (e) => {
      // Check if clicked element is a link
      const link = e.target.closest('a');
      if (!link) return;

      // Check if it's an internal link
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('#')) return;

      // Check if link has language data attribute
      const targetLang = link.getAttribute('data-lang');
      if (targetLang) {
        e.preventDefault();
        this.navigateToLanguage(targetLang);
        return;
      }

      // Auto-add current language to internal links if using path mode
      if (
        this.config.urlMode === 'path' &&
        this.i18n.currentLanguage !== this.defaultLanguage
      ) {
        e.preventDefault();
        const localizedUrl = this.getLocalizedUrl(
          href,
          this.i18n.currentLanguage
        );
        window.location.href = localizedUrl;
      }
    });
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UrlRouter;
} else {
  window.UrlRouter = UrlRouter;
}
