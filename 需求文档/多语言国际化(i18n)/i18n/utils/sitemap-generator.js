/**
 * Sitemap Generator for 智影AI助手
 * Generates multi-language sitemap.xml with hreflang support
 */

const fs = require('fs');
const path = require('path');

class SitemapGenerator {
  constructor(config) {
    this.config = config || {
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

    // Language-specific sitemaps (if needed in future)
    // Object.keys(this.config.languages).forEach(lang => {
    //     robots.push(`Sitemap: ${this.config.baseUrl}/sitemap-${lang}.xml`);
    // });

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
   * Generate sitemap index (for large sites with multiple sitemaps)
   */
  generateSitemapIndex() {
    const xml = [];

    xml.push('<?xml version="1.0" encoding="UTF-8"?>');
    xml.push(
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    );

    // Main sitemap
    xml.push('  <sitemap>');
    xml.push(`    <loc>${this.config.baseUrl}/sitemap.xml</loc>`);
    xml.push(`    <lastmod>${new Date().toISOString()}</lastmod>`);
    xml.push('  </sitemap>');

    // Could add language-specific sitemaps here if needed

    xml.push('</sitemapindex>');

    return xml.join('\n');
  }

  /**
   * Save sitemap to file
   */
  saveSitemap(outputPath = './sitemap.xml') {
    const sitemap = this.generateSitemap();
    fs.writeFileSync(outputPath, sitemap, 'utf8');
    console.log(`Sitemap saved to: ${outputPath}`);
  }

  /**
   * Save robots.txt to file
   */
  saveRobotsTxt(outputPath = './robots.txt') {
    const robots = this.generateRobotsTxt();
    fs.writeFileSync(outputPath, robots, 'utf8');
    console.log(`Robots.txt saved to: ${outputPath}`);
  }
}

// CLI usage
if (require.main === module) {
  const generator = new SitemapGenerator();

  // Generate and save sitemap
  generator.saveSitemap(path.join(__dirname, '../../sitemap.xml'));

  // Generate and save robots.txt
  generator.saveRobotsTxt(path.join(__dirname, '../../robots.txt'));

  console.log('Sitemap generation complete!');
}

// Export for use in other modules
module.exports = SitemapGenerator;
