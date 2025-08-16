// 简单有效的i18n系统
import zhCN from './languages/zh-CN.json';
import en from './languages/en.json';

const translations = {
  'zh-CN': zhCN,
  en: en,
};

export type SupportedLanguage = keyof typeof translations;

class SimpleI18n {
  private currentLanguage: SupportedLanguage = 'zh-CN';

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(
        'zhiying_language'
      ) as SupportedLanguage;
      if (saved && translations[saved]) {
        this.currentLanguage = saved;
      }
    }
  }

  getCurrentLanguage(): SupportedLanguage {
    return this.currentLanguage;
  }

  setLanguage(language: SupportedLanguage) {
    this.currentLanguage = language;
    if (typeof window !== 'undefined') {
      localStorage.setItem('zhiying_language', language);
      document.documentElement.setAttribute('lang', language);
      document.documentElement.setAttribute(
        'dir',
        'ltr' // 目前只支持从左到右的语言
      );
    }
  }

  t(key: string, params?: Record<string, string | number>): string {
    const keys = key.split('.');
    let value: any = translations[this.currentLanguage];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // 回退到中文
        value = translations['zh-CN'];
        for (const k2 of keys) {
          if (value && typeof value === 'object' && k2 in value) {
            value = value[k2];
          } else {
            return key; // 如果都找不到，返回key
          }
        }
        break;
      }
    }

    if (typeof value !== 'string') {
      return key;
    }

    // 处理参数插值
    if (params) {
      return value.replace(/\{\{([^}]+)\}\}/g, (match, paramKey) => {
        const paramValue = params[paramKey.trim()];
        return paramValue !== undefined ? String(paramValue) : match;
      });
    }

    return value;
  }
}

export const simpleI18n = new SimpleI18n();
