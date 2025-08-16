/**
 * SEO Manager for 智影AI助手
 * Handles meta tags, hreflang tags, and SEO optimization for multi-language support
 */

class SEOManager {
  constructor(i18n, config) {
    this.i18n = i18n;
    this.config = config || window.i18nConfig || {};
    this.baseUrl = this.config.baseUrl || window.location.origin;
    this.initialize();
  }

  initialize() {
    // Update meta tags when language changes
    if (this.i18n) {
      this.i18n.onLanguageChange(() => {
        this.updateMetaTags();
        this.updateHreflangTags();
        this.updateCanonicalUrl();
      });
    }

    // Initial update
    this.updateMetaTags();
    this.updateHreflangTags();
    this.updateCanonicalUrl();
  }

  /**
   * Update page meta tags based on current language
   */
  updateMetaTags() {
    const lang = this.i18n ? this.i18n.currentLanguage : 'zh-CN';
    const langConfig = this.config.languages?.[lang] || {};

    // Update document language
    document.documentElement.lang = lang;

    // Update title if it has i18n attribute
    const titleEl = document.querySelector('title[data-i18n-page-title]');
    if (titleEl && this.i18n) {
      const key = titleEl.getAttribute('data-i18n-page-title');
      titleEl.textContent = this.i18n.t(key);
    }

    // Update meta description
    this.updateMetaTag('description', this.getPageDescription());

    // Update Open Graph tags
    this.updateMetaTag('og:locale', lang.replace('-', '_'));
    this.updateMetaTag('og:title', document.title);
    this.updateMetaTag('og:description', this.getPageDescription());
    this.updateMetaTag(
      'og:site_name',
      this.i18n ? this.i18n.t('common.appName') : '智影AI助手'
    );

    // Update Twitter Card tags
    this.updateMetaTag('twitter:title', document.title);
    this.updateMetaTag('twitter:description', this.getPageDescription());

    // Add alternate languages for Open Graph
    this.updateAlternateLanguages();
  }

  /**
   * Get page description based on current page and language
   */
  getPageDescription() {
    if (!this.i18n) return '';

    const pageName = this.getCurrentPageName();
    const descriptions = {
      home: 'common.tagline',
      translate: 'translate.description',
      watermark: 'watermark.description',
      textEdit: 'textEdit.description',
      aiEdit: 'aiEdit.description',
      features: 'features.subtitle',
      pricing: 'pricing.title',
    };

    const key = descriptions[pageName] || 'common.tagline';
    return this.i18n.t(key);
  }

  /**
   * Get current page name from URL or filename
   */
  getCurrentPageName() {
    const path = window.location.pathname;
    const filename = path
      .split('/')
      .pop()
      .replace('.html', '')
      .replace('-i18n', '')
      .replace('-simple', '');

    const pageMap = {
      home: 'home',
      index: 'home',
      '': 'home',
      translate: 'translate',
      watermark: 'watermark',
      'text-edit': 'textEdit',
      'ai-edit': 'aiEdit',
      features: 'features',
      pricing: 'pricing',
    };

    return pageMap[filename] || 'home';
  }

  /**
   * Update or create a meta tag
   */
  updateMetaTag(name, content) {
    if (!content) return;

    let meta = document.querySelector(
      `meta[name="${name}"], meta[property="${name}"]`
    );

    if (!meta) {
      meta = document.createElement('meta');

      // Determine if it's a property or name attribute
      if (name.startsWith('og:') || name.startsWith('twitter:')) {
        meta.setAttribute('property', name);
      } else {
        meta.setAttribute('name', name);
      }

      document.head.appendChild(meta);
    }

    meta.content = content;
  }

  /**
   * Update hreflang tags for multi-language SEO
   */
  updateHreflangTags() {
    // Remove existing hreflang tags
    const existingTags = document.querySelectorAll(
      'link[rel="alternate"][hreflang]'
    );
    existingTags.forEach((tag) => tag.remove());

    // Get current page path
    const currentPath = this.getCurrentPath();
    const supportedLanguages = Object.keys(this.config.languages || {});

    // Add hreflang tags for each language
    supportedLanguages.forEach((lang) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = lang;
      link.href = this.getLocalizedUrl(currentPath, lang);
      document.head.appendChild(link);
    });

    // Add x-default hreflang
    const defaultLink = document.createElement('link');
    defaultLink.rel = 'alternate';
    defaultLink.hreflang = 'x-default';
    defaultLink.href = this.getLocalizedUrl(
      currentPath,
      this.config.defaultLanguage || 'zh-CN'
    );
    document.head.appendChild(defaultLink);
  }

  /**
   * Update canonical URL
   */
  updateCanonicalUrl() {
    let canonical = document.querySelector('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }

    const currentLang = this.i18n ? this.i18n.currentLanguage : 'zh-CN';
    canonical.href = this.getLocalizedUrl(this.getCurrentPath(), currentLang);
  }

  /**
   * Update alternate language meta tags for Open Graph
   */
  updateAlternateLanguages() {
    // Remove existing alternate language tags
    const existingTags = document.querySelectorAll(
      'meta[property^="og:locale:alternate"]'
    );
    existingTags.forEach((tag) => tag.remove());

    const currentLang = this.i18n ? this.i18n.currentLanguage : 'zh-CN';
    const supportedLanguages = Object.keys(this.config.languages || {});

    // Add alternate language tags
    supportedLanguages.forEach((lang, index) => {
      if (lang !== currentLang) {
        this.updateMetaTag(`og:locale:alternate`, lang.replace('-', '_'));
      }
    });
  }

  /**
   * Get current path without language prefix
   */
  getCurrentPath() {
    let path = window.location.pathname;

    // Remove language prefix if exists (e.g., /en/home.html -> /home.html)
    const langPrefixPattern = /^\/[a-z]{2}(-[A-Z]{2})?\//;
    if (langPrefixPattern.test(path)) {
      path = path.replace(langPrefixPattern, '/');
    }

    return path;
  }

  /**
   * Get localized URL for a given path and language
   */
  getLocalizedUrl(path, lang) {
    // For now, use query parameter approach
    // In production, you would use path-based URLs like /en/page.html
    const url = new URL(this.baseUrl + path);

    if (lang !== this.config.defaultLanguage) {
      url.searchParams.set('lang', lang);
    }

    return url.toString();
  }

  /**
   * Generate sitemap entries for all languages
   */
  generateSitemapEntries() {
    const pages = [
      '/',
      '/home-i18n.html',
      '/features.html',
      '/pricing.html',
      '/translate-simple-i18n.html',
      '/watermark-simple-i18n.html',
      '/text-edit-simple-i18n.html',
      '/ai-edit-simple-i18n.html',
    ];

    const supportedLanguages = Object.keys(this.config.languages || {});
    const entries = [];

    pages.forEach((page) => {
      const entry = {
        loc: this.baseUrl + page,
        alternates: [],
      };

      supportedLanguages.forEach((lang) => {
        entry.alternates.push({
          hreflang: lang,
          href: this.getLocalizedUrl(page, lang),
        });
      });

      entries.push(entry);
    });

    return entries;
  }

  /**
   * Get structured data for current page
   */
  getStructuredData() {
    const pageName = this.getCurrentPageName();
    const lang = this.i18n ? this.i18n.currentLanguage : 'zh-CN';

    const baseData = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: this.i18n ? this.i18n.t('common.appName') : '智影AI助手',
      description: this.getPageDescription(),
      url: window.location.href,
      inLanguage: lang,
      applicationCategory: 'PhotographyApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: this.config.languages?.[lang]?.currency || 'CNY',
      },
      featureList: [
        this.i18n ? this.i18n.t('features.translate.title') : 'AI智能翻译',
        this.i18n ? this.i18n.t('features.watermark.title') : 'AI去水印',
        this.i18n ? this.i18n.t('features.textEdit.title') : 'AI文字编辑',
        this.i18n ? this.i18n.t('features.imageProcess.title') : 'AI图像处理',
      ],
    };

    // Add breadcrumb for navigation
    if (pageName !== 'home') {
      baseData.breadcrumb = {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: this.i18n ? this.i18n.t('navigation.home') : '首页',
            item: this.baseUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: document.title,
            item: window.location.href,
          },
        ],
      };
    }

    return baseData;
  }

  /**
   * Inject structured data into page
   */
  injectStructuredData() {
    // Remove existing structured data
    const existing = document.querySelector(
      'script[type="application/ld+json"]'
    );
    if (existing) {
      existing.remove();
    }

    // Create new structured data
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(this.getStructuredData());
    document.head.appendChild(script);
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SEOManager;
} else {
  window.SEOManager = SEOManager;
}
