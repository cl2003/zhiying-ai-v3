'use client';

import { useI18nContext } from '@/components/i18n/I18nProvider';

// 主要的i18n hook
export function useI18n() {
  return useI18nContext();
}

// 翻译hook
export function useTranslation() {
  const { t, currentLanguage } = useI18nContext();
  return { t, language: currentLanguage };
}

// 语言切换hook
export function useLanguage() {
  const { currentLanguage, changeLanguage } = useI18nContext();
  return { currentLanguage, changeLanguage };
}

// 语言方向Hook
export function useLanguageDirection() {
  const { currentLanguage } = useI18nContext();
  return currentLanguage === 'ar' ? 'rtl' : 'ltr';
}

// 货币格式化hook
export function useCurrencyFormatter() {
  const { currentLanguage } = useI18nContext();

  const formatCurrency = (amount: number, currency = 'CNY') => {
    try {
      return new Intl.NumberFormat(currentLanguage, {
        style: 'currency',
        currency,
      }).format(amount);
    } catch (error) {
      console.warn('Currency formatting failed:', error);
      return `${currency} ${amount}`;
    }
  };

  return { formatCurrency };
}

// 日期格式化hook
export function useDateFormatter() {
  const { currentLanguage } = useI18nContext();

  const formatDate = (date: Date, options?: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(currentLanguage, options).format(date);
    } catch (error) {
      console.warn('Date formatting failed:', error);
      return date.toLocaleDateString();
    }
  };

  const formatTime = (date: Date, options?: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(currentLanguage, {
        hour: '2-digit',
        minute: '2-digit',
        ...options,
      }).format(date);
    } catch (error) {
      console.warn('Time formatting failed:', error);
      return date.toLocaleTimeString();
    }
  };

  const formatDateTime = (date: Date, options?: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(currentLanguage, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        ...options,
      }).format(date);
    } catch (error) {
      console.warn('DateTime formatting failed:', error);
      return date.toLocaleString();
    }
  };

  const formatRelativeTime = (date: Date) => {
    try {
      const rtf = new Intl.RelativeTimeFormat(currentLanguage, {
        numeric: 'auto',
      });
      const diffInSeconds = Math.floor((date.getTime() - Date.now()) / 1000);

      if (Math.abs(diffInSeconds) < 60) {
        return rtf.format(diffInSeconds, 'second');
      } else if (Math.abs(diffInSeconds) < 3600) {
        return rtf.format(Math.floor(diffInSeconds / 60), 'minute');
      } else if (Math.abs(diffInSeconds) < 86400) {
        return rtf.format(Math.floor(diffInSeconds / 3600), 'hour');
      } else {
        return rtf.format(Math.floor(diffInSeconds / 86400), 'day');
      }
    } catch (error) {
      console.warn('Relative time formatting failed:', error);
      return date.toLocaleDateString();
    }
  };

  return { formatDate, formatTime, formatDateTime, formatRelativeTime };
}

// 数字格式化hook
export function useNumberFormatter() {
  const { currentLanguage } = useI18nContext();

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    try {
      return new Intl.NumberFormat(currentLanguage, options).format(number);
    } catch (error) {
      console.warn('Number formatting failed:', error);
      return number.toString();
    }
  };

  const formatPercent = (number: number) => {
    return formatNumber(number, { style: 'percent' });
  };

  const formatCompact = (number: number) => {
    return formatNumber(number, { notation: 'compact' });
  };

  return { formatNumber, formatPercent, formatCompact };
}

// 相对时间格式化Hook
export function useRelativeTimeFormatter() {
  const { currentLanguage } = useI18nContext();

  const formatRelativeTime = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInSeconds = Math.floor(
      (now.getTime() - dateObj.getTime()) / 1000
    );

    // 如果是未来时间，返回绝对时间
    if (diffInSeconds < 0) {
      return dateObj.toLocaleString(currentLanguage);
    }

    try {
      const rtf = new Intl.RelativeTimeFormat(currentLanguage, {
        numeric: 'auto',
      });

      // 秒
      if (diffInSeconds < 60) {
        return rtf.format(-diffInSeconds, 'second');
      }

      // 分钟
      const diffInMinutes = Math.floor(diffInSeconds / 60);
      if (diffInMinutes < 60) {
        return rtf.format(-diffInMinutes, 'minute');
      }

      // 小时
      const diffInHours = Math.floor(diffInMinutes / 60);
      if (diffInHours < 24) {
        return rtf.format(-diffInHours, 'hour');
      }

      // 天
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays < 30) {
        return rtf.format(-diffInDays, 'day');
      }

      // 月
      const diffInMonths = Math.floor(diffInDays / 30);
      if (diffInMonths < 12) {
        return rtf.format(-diffInMonths, 'month');
      }

      // 年
      const diffInYears = Math.floor(diffInMonths / 12);
      return rtf.format(-diffInYears, 'year');
    } catch (error) {
      // 回退到简单格式
      if (diffInSeconds < 60) return 'just now';
      if (diffInSeconds < 3600)
        return `${Math.floor(diffInSeconds / 60)} minutes ago`;
      if (diffInSeconds < 86400)
        return `${Math.floor(diffInSeconds / 3600)} hours ago`;
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    }
  };

  return { formatRelativeTime };
}
