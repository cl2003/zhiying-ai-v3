/**
 * Formatting Utilities for 智影AI助手
 * Handles date, number, currency formatting for different locales
 */

class Formatter {
  constructor(language, config) {
    this.language = language || 'zh-CN';
    this.config = config || window.i18nConfig || {};
    this.locale = this.getLocale();
  }

  /**
   * Update current language
   */
  setLanguage(language) {
    this.language = language;
    this.locale = this.getLocale();
  }

  /**
   * Get locale code for Intl APIs
   */
  getLocale() {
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
      it: 'it-IT',
    };

    return localeMap[this.language] || this.language;
  }

  /**
   * Format number
   */
  formatNumber(number, options = {}) {
    try {
      return new Intl.NumberFormat(this.locale, options).format(number);
    } catch (e) {
      // Fallback to basic formatting
      return number.toLocaleString();
    }
  }

  /**
   * Format currency
   */
  formatCurrency(amount, currency = null, options = {}) {
    // Get currency from config if not provided
    if (!currency) {
      const langConfig = this.config.languages?.[this.language];
      currency = langConfig?.currency || 'CNY';
    }

    // Get localized pricing if available
    const pricing = this.config.pricing?.[this.language];
    if (pricing && !options.useOriginalAmount) {
      // Convert amount based on pricing configuration
      if (currency === pricing.currency) {
        // Use localized price directly
        const basePrice = 29; // Base price in CNY
        const localizedPrice = pricing.monthly;
        amount = (amount / basePrice) * localizedPrice;
      }
    }

    const defaultOptions = {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: this.getCurrencyDecimals(currency),
      maximumFractionDigits: 2,
    };

    const formatOptions = { ...defaultOptions, ...options };

    try {
      return new Intl.NumberFormat(this.locale, formatOptions).format(amount);
    } catch (e) {
      // Fallback formatting
      const symbols = {
        CNY: '¥',
        USD: '$',
        EUR: '€',
        JPY: '¥',
        KRW: '₩',
        GBP: '£',
        BRL: 'R$',
        RUB: '₽',
        INR: '₹',
        THB: '฿',
        SAR: 'ر.س',
      };

      const symbol = symbols[currency] || currency + ' ';
      return (
        symbol +
        this.formatNumber(amount, {
          minimumFractionDigits: formatOptions.minimumFractionDigits,
          maximumFractionDigits: formatOptions.maximumFractionDigits,
        })
      );
    }
  }

  /**
   * Get appropriate decimal places for currency
   */
  getCurrencyDecimals(currency) {
    const noDecimals = ['JPY', 'KRW', 'VND', 'IDR'];
    return noDecimals.includes(currency) ? 0 : 2;
  }

  /**
   * Format date
   */
  formatDate(date, style = 'medium', options = {}) {
    if (!(date instanceof Date)) {
      date = new Date(date);
    }

    // Predefined styles
    const styles = {
      short: { year: 'numeric', month: 'numeric', day: 'numeric' },
      medium: { year: 'numeric', month: 'short', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric' },
      full: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
    };

    const formatOptions =
      typeof style === 'string' ? styles[style] || styles.medium : style;
    const finalOptions = { ...formatOptions, ...options };

    try {
      return new Intl.DateTimeFormat(this.locale, finalOptions).format(date);
    } catch (e) {
      // Fallback formatting
      return date.toLocaleDateString();
    }
  }

  /**
   * Format time
   */
  formatTime(date, style = 'medium', options = {}) {
    if (!(date instanceof Date)) {
      date = new Date(date);
    }

    const styles = {
      short: { hour: 'numeric', minute: 'numeric' },
      medium: { hour: 'numeric', minute: 'numeric', second: 'numeric' },
      long: {
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        timeZoneName: 'short',
      },
    };

    const formatOptions =
      typeof style === 'string' ? styles[style] || styles.medium : style;
    const finalOptions = { ...formatOptions, ...options };

    try {
      return new Intl.DateTimeFormat(this.locale, finalOptions).format(date);
    } catch (e) {
      return date.toLocaleTimeString();
    }
  }

  /**
   * Format date and time together
   */
  formatDateTime(
    date,
    dateStyle = 'medium',
    timeStyle = 'short',
    options = {}
  ) {
    if (!(date instanceof Date)) {
      date = new Date(date);
    }

    try {
      return new Intl.DateTimeFormat(this.locale, {
        dateStyle: dateStyle,
        timeStyle: timeStyle,
        ...options,
      }).format(date);
    } catch (e) {
      return `${this.formatDate(date, dateStyle)} ${this.formatTime(date, timeStyle)}`;
    }
  }

  /**
   * Format relative time (e.g., "2 hours ago", "in 3 days")
   */
  formatRelativeTime(date, baseDate = new Date()) {
    if (!(date instanceof Date)) {
      date = new Date(date);
    }
    if (!(baseDate instanceof Date)) {
      baseDate = new Date(baseDate);
    }

    const diff = date - baseDate;
    const absDiff = Math.abs(diff);
    const sign = diff < 0 ? -1 : 1;

    const units = [
      { unit: 'year', ms: 365 * 24 * 60 * 60 * 1000 },
      { unit: 'month', ms: 30 * 24 * 60 * 60 * 1000 },
      { unit: 'week', ms: 7 * 24 * 60 * 60 * 1000 },
      { unit: 'day', ms: 24 * 60 * 60 * 1000 },
      { unit: 'hour', ms: 60 * 60 * 1000 },
      { unit: 'minute', ms: 60 * 1000 },
      { unit: 'second', ms: 1000 },
    ];

    for (const { unit, ms } of units) {
      if (absDiff >= ms) {
        const value = Math.round(absDiff / ms) * sign;

        try {
          const rtf = new Intl.RelativeTimeFormat(this.locale, {
            numeric: 'auto',
          });
          return rtf.format(value, unit);
        } catch (e) {
          // Fallback
          const absValue = Math.abs(value);
          if (sign < 0) {
            return `${absValue} ${unit}${absValue !== 1 ? 's' : ''} ago`;
          } else {
            return `in ${absValue} ${unit}${absValue !== 1 ? 's' : ''}`;
          }
        }
      }
    }

    // Less than a second
    try {
      const rtf = new Intl.RelativeTimeFormat(this.locale, { numeric: 'auto' });
      return rtf.format(0, 'second');
    } catch (e) {
      return 'just now';
    }
  }

  /**
   * Format percentage
   */
  formatPercent(value, options = {}) {
    const defaultOptions = {
      style: 'percent',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    };

    const formatOptions = { ...defaultOptions, ...options };

    try {
      return new Intl.NumberFormat(this.locale, formatOptions).format(value);
    } catch (e) {
      return `${(value * 100).toFixed(formatOptions.maximumFractionDigits)}%`;
    }
  }

  /**
   * Format file size
   */
  formatFileSize(bytes, options = {}) {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const threshold = options.threshold || 1024;

    let size = bytes;
    let unitIndex = 0;

    while (size >= threshold && unitIndex < units.length - 1) {
      size /= threshold;
      unitIndex++;
    }

    const formattedSize = this.formatNumber(size, {
      minimumFractionDigits: unitIndex > 0 ? 1 : 0,
      maximumFractionDigits: unitIndex > 0 ? 2 : 0,
    });

    return `${formattedSize} ${units[unitIndex]}`;
  }

  /**
   * Format duration (in seconds)
   */
  formatDuration(seconds, options = {}) {
    const parts = [];

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      parts.push(`${hours}${this.getDurationUnit('hour', hours)}`);
    }
    if (minutes > 0) {
      parts.push(`${minutes}${this.getDurationUnit('minute', minutes)}`);
    }
    if (secs > 0 || parts.length === 0) {
      parts.push(`${secs}${this.getDurationUnit('second', secs)}`);
    }

    return parts.join(' ');
  }

  /**
   * Get duration unit based on language
   */
  getDurationUnit(unit, value) {
    const units = {
      'zh-CN': {
        hour: '小时',
        minute: '分钟',
        second: '秒',
      },
      en: {
        hour: value === 1 ? ' hour' : ' hours',
        minute: value === 1 ? ' minute' : ' minutes',
        second: value === 1 ? ' second' : ' seconds',
      },
      ja: {
        hour: '時間',
        minute: '分',
        second: '秒',
      },
      ko: {
        hour: '시간',
        minute: '분',
        second: '초',
      },
    };

    const langUnits = units[this.language] || units['en'];
    return langUnits[unit] || unit;
  }

  /**
   * Format list (with proper conjunctions)
   */
  formatList(items, options = {}) {
    try {
      const type = options.type || 'conjunction'; // 'conjunction', 'disjunction', 'unit'
      const style = options.style || 'long'; // 'long', 'short', 'narrow'

      const listFormat = new Intl.ListFormat(this.locale, { type, style });
      return listFormat.format(items);
    } catch (e) {
      // Fallback
      if (items.length === 0) return '';
      if (items.length === 1) return items[0];
      if (items.length === 2) return items.join(' and ');
      return items.slice(0, -1).join(', ') + ', and ' + items[items.length - 1];
    }
  }

  /**
   * Pluralize based on count
   */
  pluralize(count, singular, plural, zero = null) {
    // Some languages have complex plural rules
    if (this.language === 'en') {
      if (count === 0 && zero) return zero;
      return count === 1 ? singular : plural;
    }

    // For languages with different plural rules
    // This is a simplified version; real implementation would need more complex rules
    if (count === 0 && zero) return zero;
    if (count === 1) return singular;
    return plural;
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Formatter;
} else {
  window.Formatter = Formatter;
}
