/**
 * Browser-based Sitemap Generator for 智影AI助手
 * Generates multi-language sitemap.xml content that can be downloaded
 */

class BrowserSitemapGenerator {
  constructor(config) {
    this.config = config ||
      window.i18nConfig || {
        baseUrl: 'https://zhiying-ai.com',
        languages: {
          'zh-CN': { name: '简体中文', default: true },
          en: { name: 'English' },
          ja: { name: '日本語' },
          ko: { name: '한국어' },
          es: { name: 'Español' },
          fr: { name: 'Français' },
          de: { name: 'Deutsch' },
          pt: { name: 'Português' },
          ru: { name: 'Русский' },
          ar: { name: 'العربية' },
          hi: { name: 'हिन्दी' },
          th: { name: 'ไทย' },
        },
        pages: [
          { loc: '/', priority: 1.0, changefreq: 'daily' },
          { loc: '/home-i18n.html', priority: 0.9, changefreq: 'weekly' },
          { loc: '/features.html', priority: 0.8, changefreq: 'weekly' },
          { loc: '/pricing.html', priority: 0.8, changefreq: 'weekly' },
          {
            loc: '/translate-simple-i18n.html',
            priority: 0.7,
            changefreq: 'monthly',
          },
          {
            loc: '/watermark-simple-i18n.html',
            priority: 0.7,
            changefreq: 'monthly',
          },
          {
            loc: '/text-edit-simple-i18n.html',
            priority: 0.7,
            changefreq: 'monthly',
          },
          {
            loc: '/ai-edit-simple-i18n.html',
            priority: 0.7,
            changefreq: 'monthly',
          },
        ],
      };
  }

  /**
   * Generate sitemap XML content
   */
  generateSitemap() {
    const xml = [];

    // XML header
    xml.push('<?xml version="1.0" encoding="UTF-8"?>');
    xml.push('<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>');
    xml.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    xml.push('        xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    xml.push(
      '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
    );

    // Generate entries for each page
    this.config.pages.forEach((page) => {
      xml.push(this.generateUrlEntry(page));
    });

    // Close urlset
    xml.push('</urlset>');

    return xml.join('\n');
  }

  /**
   * Generate a single URL entry with all language alternates
   */
  generateUrlEntry(page) {
    const entry = [];
    const languages = Object.keys(this.config.languages);
    const defaultLang = this.getDefaultLanguage();

    // Main URL entry
    entry.push('  <url>');
    entry.push(`    <loc>${this.config.baseUrl}${page.loc}</loc>`);

    // Add hreflang alternates for all languages
    languages.forEach((lang) => {
      const href = this.getLocalizedUrl(page.loc, lang);
      entry.push(
        `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`
      );
    });

    // Add x-default hreflang
    const defaultHref = this.getLocalizedUrl(page.loc, defaultLang);
    entry.push(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultHref}"/>`
    );

    // Add optional elements
    if (page.lastmod) {
      entry.push(`    <lastmod>${page.lastmod}</lastmod>`);
    } else {
      // Use current date if not specified
      const today = new Date().toISOString().split('T')[0];
      entry.push(`    <lastmod>${today}</lastmod>`);
    }

    if (page.changefreq) {
      entry.push(`    <changefreq>${page.changefreq}</changefreq>`);
    }

    if (page.priority) {
      entry.push(`    <priority>${page.priority}</priority>`);
    }

    // Close URL entry
    entry.push('  </url>');

    return entry.join('\n');
  }

  /**
   * Get localized URL for a given path and language
   */
  getLocalizedUrl(path, lang) {
    const defaultLang = this.getDefaultLanguage();

    if (lang === defaultLang) {
      // Default language doesn't need language parameter
      return `${this.config.baseUrl}${path}`;
    } else {
      // Add language parameter for non-default languages
      const separator = path.includes('?') ? '&' : '?';
      return `${this.config.baseUrl}${path}${separator}lang=${lang}`;
    }
  }

  /**
   * Get the default language
   */
  getDefaultLanguage() {
    for (const [lang, config] of Object.entries(this.config.languages)) {
      if (config.default) {
        return lang;
      }
    }
    return 'zh-CN'; // Fallback default
  }

  /**
   * Generate robots.txt content
   */
  generateRobotsTxt() {
    const robots = [];

    robots.push('# Robots.txt for 智影AI助手');
    robots.push('# Generated: ' + new Date().toISOString());
    robots.push('');
    robots.push('User-agent: *');
    robots.push('Allow: /');
    robots.push('');

    // Add sitemap references
    robots.push(`Sitemap: ${this.config.baseUrl}/sitemap.xml`);

    robots.push('');
    robots.push('# Crawl-delay: 1');
    robots.push('');
    robots.push('# Disallow admin areas');
    robots.push('Disallow: /admin/');
    robots.push('Disallow: /api/');
    robots.push('Disallow: /private/');

    return robots.join('\n');
  }

  /**
   * Download generated content as a file
   */
  downloadFile(content, filename, mimeType = 'text/xml') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Generate and download sitemap
   */
  downloadSitemap() {
    const sitemap = this.generateSitemap();
    this.downloadFile(sitemap, 'sitemap.xml', 'text/xml');
  }

  /**
   * Generate and download robots.txt
   */
  downloadRobotsTxt() {
    const robots = this.generateRobotsTxt();
    this.downloadFile(robots, 'robots.txt', 'text/plain');
  }

  /**
   * Generate visual HTML sitemap
   */
  generateHtmlSitemap() {
    const html = [];
    const languages = Object.keys(this.config.languages);

    html.push('<!DOCTYPE html>');
    html.push('<html lang="zh-CN">');
    html.push('<head>');
    html.push('  <meta charset="UTF-8">');
    html.push(
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">'
    );
    html.push('  <title>网站地图 - 智影AI助手</title>');
    html.push('  <style>');
    html.push(
      '    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }'
    );
    html.push('    h1 { color: #333; }');
    html.push(
      '    .page { margin: 20px 0; padding: 10px; border: 1px solid #ddd; }'
    );
    html.push('    .languages { margin-top: 10px; }');
    html.push(
      '    .lang-link { margin: 0 10px; color: #0066cc; text-decoration: none; }'
    );
    html.push('    .lang-link:hover { text-decoration: underline; }');
    html.push('  </style>');
    html.push('</head>');
    html.push('<body>');
    html.push('  <h1>智影AI助手 - 网站地图</h1>');

    this.config.pages.forEach((page) => {
      html.push('  <div class="page">');
      html.push(`    <h3>${page.loc}</h3>`);
      html.push('    <div class="languages">');

      languages.forEach((lang) => {
        const url = this.getLocalizedUrl(page.loc, lang);
        const langName = this.config.languages[lang].name;
        html.push(`      <a href="${url}" class="lang-link">${langName}</a>`);
      });

      html.push('    </div>');
      html.push('  </div>');
    });

    html.push('</body>');
    html.push('</html>');

    return html.join('\n');
  }

  /**
   * Generate and download HTML sitemap
   */
  downloadHtmlSitemap() {
    const htmlSitemap = this.generateHtmlSitemap();
    this.downloadFile(htmlSitemap, 'sitemap.html', 'text/html');
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BrowserSitemapGenerator;
} else {
  window.BrowserSitemapGenerator = BrowserSitemapGenerator;
}
