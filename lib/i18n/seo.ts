'use client';

import { i18n } from './core';
import { getLanguageConfig, getSupportedLanguages } from './config';

// SEO管理器类
export class SeoManager {
  private currentLanguage: string = 'zh-CN';

  constructor() {
    this.init();
  }

  // 初始化SEO管理器
  private init(): void {
    if (typeof window === 'undefined') return;

    // 监听语言变化
    window.addEventListener('languageChange', (event: Event) => {
      const customEvent = event as CustomEvent;
      this.currentLanguage = customEvent.detail.language;
      this.updateSeoTags();
    });

    // 初始化当前语言
    this.currentLanguage = i18n.getCurrentLanguage();
    this.updateSeoTags();
  }

  // 更新所有SEO标签
  updateSeoTags(): void {
    this.updateHtmlLang();
    this.updateMetaTags();
    this.updateHreflangTags();
    this.updateOpenGraphTags();
    this.updateTwitterCardTags();
    this.updateStructuredData();
  }

  // 更新HTML lang属性
  private updateHtmlLang(): void {
    if (typeof document === 'undefined') return;

    const html = document.documentElement;
    html.setAttribute('lang', this.currentLanguage);

    // 设置文本方向
    const config = getLanguageConfig(this.currentLanguage);
    if (config) {
      html.setAttribute('dir', config.direction);

      // 添加RTL样式类
      if (config.direction === 'rtl') {
        document.body.classList.add('rtl');
        document.body.classList.remove('ltr');
      } else {
        document.body.classList.add('ltr');
        document.body.classList.remove('rtl');
      }
    }
  }

  // 更新基础meta标签
  private updateMetaTags(): void {
    if (typeof document === 'undefined') return;

    // 更新页面标题
    const titleKey = document
      .querySelector('[data-i18n-page-title]')
      ?.getAttribute('data-i18n-page-title');
    if (titleKey) {
      document.title = i18n.t(titleKey);
    }

    // 更新description
    this.updateMetaTag('name', 'description', 'meta.description');

    // 更新keywords
    this.updateMetaTag('name', 'keywords', 'meta.keywords');

    // 更新author
    this.updateMetaTag('name', 'author', 'meta.author');
  }

  // 更新单个meta标签
  private updateMetaTag(
    attribute: string,
    value: string,
    translationKey: string
  ): void {
    let meta = document.querySelector(
      `meta[${attribute}="${value}"]`
    ) as HTMLMetaElement;

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute(attribute, value);
      document.head.appendChild(meta);
    }

    const translation = i18n.t(translationKey);
    if (translation !== translationKey) {
      meta.setAttribute('content', translation);
    }
  }

  // 更新hreflang标签
  private updateHreflangTags(): void {
    if (typeof document === 'undefined') return;

    // 移除现有的hreflang标签
    const existingHreflang = document.querySelectorAll(
      'link[rel="alternate"][hreflang]'
    );
    existingHreflang.forEach((link) => link.remove());

    // 获取当前页面路径
    const currentPath = window.location.pathname;
    const baseUrl = window.location.origin;

    // 为每种支持的语言添加hreflang标签
    getSupportedLanguages().forEach((langCode) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = langCode;

      // 构建语言特定的URL
      const langPath = this.buildLanguageUrl(currentPath, langCode);
      link.href = `${baseUrl}${langPath}`;

      document.head.appendChild(link);
    });

    // 添加x-default标签
    const defaultLink = document.createElement('link');
    defaultLink.rel = 'alternate';
    defaultLink.hreflang = 'x-default';
    defaultLink.href = `${baseUrl}${currentPath}`;
    document.head.appendChild(defaultLink);
  }

  // 构建语言特定的URL
  private buildLanguageUrl(path: string, langCode: string): string {
    // 如果是默认语言，返回原路径
    if (langCode === 'zh-CN') {
      return path;
    }

    // 移除现有的语言前缀
    const pathWithoutLang = path.replace(/^\/[a-z]{2}(-[A-Z]{2})?/, '');

    // 添加新的语言前缀
    return `/${langCode}${pathWithoutLang}`;
  }

  // 更新Open Graph标签
  private updateOpenGraphTags(): void {
    if (typeof document === 'undefined') return;

    const ogTags = [
      { property: 'og:title', key: 'og.title' },
      { property: 'og:description', key: 'og.description' },
      { property: 'og:site_name', key: 'og.siteName' },
      { property: 'og:locale', key: 'og.locale' },
    ];

    ogTags.forEach(({ property, key }) => {
      this.updateOgTag(property, key);
    });

    // 更新og:url
    this.updateOgTag('og:url', '', window.location.href);

    // 更新og:type
    this.updateOgTag('og:type', '', 'website');
  }

  // 更新单个Open Graph标签
  private updateOgTag(
    property: string,
    translationKey: string,
    staticValue?: string
  ): void {
    let meta = document.querySelector(
      `meta[property="${property}"]`
    ) as HTMLMetaElement;

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('property', property);
      document.head.appendChild(meta);
    }

    if (staticValue) {
      meta.setAttribute('content', staticValue);
    } else if (translationKey) {
      const translation = i18n.t(translationKey);
      if (translation !== translationKey) {
        meta.setAttribute('content', translation);
      }
    }
  }

  // 更新Twitter Card标签
  private updateTwitterCardTags(): void {
    if (typeof document === 'undefined') return;

    const twitterTags = [
      { name: 'twitter:title', key: 'twitter.title' },
      { name: 'twitter:description', key: 'twitter.description' },
      { name: 'twitter:site', key: 'twitter.site' },
    ];

    twitterTags.forEach(({ name, key }) => {
      this.updateTwitterTag(name, key);
    });

    // 更新twitter:card
    this.updateTwitterTag('twitter:card', '', 'summary_large_image');
  }

  // 更新单个Twitter标签
  private updateTwitterTag(
    name: string,
    translationKey: string,
    staticValue?: string
  ): void {
    let meta = document.querySelector(
      `meta[name="${name}"]`
    ) as HTMLMetaElement;

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', name);
      document.head.appendChild(meta);
    }

    if (staticValue) {
      meta.setAttribute('content', staticValue);
    } else if (translationKey) {
      const translation = i18n.t(translationKey);
      if (translation !== translationKey) {
        meta.setAttribute('content', translation);
      }
    }
  }

  // 更新结构化数据
  private updateStructuredData(): void {
    if (typeof document === 'undefined') return;

    // 移除现有的结构化数据
    const existingScript = document.querySelector(
      'script[type="application/ld+json"]'
    );
    if (existingScript) {
      existingScript.remove();
    }

    // 创建新的结构化数据
    const structuredData = this.generateStructuredData();

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData, null, 2);
    document.head.appendChild(script);
  }

  // 生成结构化数据
  private generateStructuredData(): any {
    const config = getLanguageConfig(this.currentLanguage);
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

    return {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: i18n.t('common.appName'),
      description: i18n.t('meta.description'),
      url: baseUrl,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web Browser',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: config?.currency || 'USD',
        description: i18n.t('pricing.free.description'),
      },
      featureList: [
        i18n.t('features.translate.title'),
        i18n.t('features.watermark.title'),
        i18n.t('features.textEdit.title'),
        i18n.t('features.imageProcess.title'),
      ],
      inLanguage: this.currentLanguage,
      availableLanguage: getSupportedLanguages(),
      publisher: {
        '@type': 'Organization',
        name: i18n.t('common.appName'),
        url: baseUrl,
      },
      potentialAction: {
        '@type': 'UseAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${baseUrl}/translate`,
          actionPlatform: [
            'http://schema.org/DesktopWebPlatform',
            'http://schema.org/MobileWebPlatform',
          ],
        },
      },
    };
  }

  // 生成sitemap数据
  generateSitemapData(): Array<{
    url: string;
    lastmod: string;
    changefreq: string;
    priority: number;
    alternates: Array<{
      hreflang: string;
      href: string;
    }>;
  }> {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const currentDate = new Date().toISOString().split('T')[0];

    const pages = [
      { path: '/', priority: 1.0, changefreq: 'daily' },
      { path: '/translate', priority: 0.9, changefreq: 'weekly' },
      { path: '/watermark', priority: 0.9, changefreq: 'weekly' },
      { path: '/text-edit', priority: 0.9, changefreq: 'weekly' },
      { path: '/ai-edit', priority: 0.9, changefreq: 'weekly' },
      { path: '/pricing', priority: 0.8, changefreq: 'monthly' },
      { path: '/features', priority: 0.7, changefreq: 'monthly' },
    ];

    return pages.map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastmod: currentDate,
      changefreq: page.changefreq,
      priority: page.priority,
      alternates: getSupportedLanguages().map((langCode) => ({
        hreflang: langCode,
        href: `${baseUrl}${this.buildLanguageUrl(page.path, langCode)}`,
      })),
    }));
  }

  // 设置canonical URL
  setCanonicalUrl(url?: string): void {
    if (typeof document === 'undefined') return;

    let canonical = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement;

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }

    canonical.href = url || window.location.href;
  }

  // 添加robots meta标签
  setRobotsMeta(content: string = 'index, follow'): void {
    if (typeof document === 'undefined') return;

    let robots = document.querySelector(
      'meta[name="robots"]'
    ) as HTMLMetaElement;

    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }

    robots.content = content;
  }

  // 添加viewport meta标签
  setViewportMeta(
    content: string = 'width=device-width, initial-scale=1.0'
  ): void {
    if (typeof document === 'undefined') return;

    let viewport = document.querySelector(
      'meta[name="viewport"]'
    ) as HTMLMetaElement;

    if (!viewport) {
      viewport = document.createElement('meta');
      viewport.name = 'viewport';
      document.head.appendChild(viewport);
    }

    viewport.content = content;
  }

  // 获取当前页面的SEO信息
  getCurrentSeoInfo(): {
    title: string;
    description: string;
    keywords: string;
    language: string;
    direction: string;
    canonicalUrl: string;
  } {
    return {
      title: document.title,
      description:
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute('content') || '',
      keywords:
        document
          .querySelector('meta[name="keywords"]')
          ?.getAttribute('content') || '',
      language: this.currentLanguage,
      direction: getLanguageConfig(this.currentLanguage)?.direction || 'ltr',
      canonicalUrl:
        document.querySelector('link[rel="canonical"]')?.getAttribute('href') ||
        window.location.href,
    };
  }

  // 验证SEO设置
  validateSeo(): {
    valid: boolean;
    issues: string[];
    suggestions: string[];
  } {
    const issues: string[] = [];
    const suggestions: string[] = [];

    // 检查标题
    if (!document.title || document.title.length < 10) {
      issues.push('页面标题过短或缺失');
    }
    if (document.title && document.title.length > 60) {
      suggestions.push('页面标题建议控制在60字符以内');
    }

    // 检查描述
    const description = document
      .querySelector('meta[name="description"]')
      ?.getAttribute('content');
    if (!description || description.length < 50) {
      issues.push('页面描述过短或缺失');
    }
    if (description && description.length > 160) {
      suggestions.push('页面描述建议控制在160字符以内');
    }

    // 检查hreflang标签
    const hreflangTags = document.querySelectorAll(
      'link[rel="alternate"][hreflang]'
    );
    if (hreflangTags.length === 0) {
      suggestions.push('建议添加hreflang标签以支持多语言SEO');
    }

    // 检查canonical URL
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      suggestions.push('建议添加canonical URL');
    }

    return {
      valid: issues.length === 0,
      issues,
      suggestions,
    };
  }
}

// 创建全局SEO管理器实例
export const seoManager = new SeoManager();

// 导出便捷函数
export const updateSeoTags = () => seoManager.updateSeoTags();
export const setCanonicalUrl = (url?: string) =>
  seoManager.setCanonicalUrl(url);
export const setRobotsMeta = (content?: string) =>
  seoManager.setRobotsMeta(content);
export const generateSitemapData = () => seoManager.generateSitemapData();
