import { SUPPORTED_LANGUAGES } from '@/lib/constants';
import type { LanguageConfig } from '@/types';

// i18n配置
export const I18N_CONFIG = {
  // 默认语言
  defaultLanguage: 'zh-CN',

  // 支持的语言列表
  languages: SUPPORTED_LANGUAGES,

  // 语言检测优先级
  detectionOrder: [
    'querystring', // URL参数 ?lang=en
    'cookie', // Cookie
    'localStorage', // LocalStorage
    'navigator', // 浏览器语言
    'header', // Accept-Language头
  ],

  // Cookie配置
  cookie: {
    name: 'zhiying_language',
    maxAge: 365 * 24 * 60 * 60, // 1年
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  },

  // 缓存配置
  cache: {
    enabled: true,
    maxAge: 60 * 60 * 1000, // 1小时
  },

  // 翻译文件路径
  translationPath: '/i18n/languages',

  // 命名空间
  namespaces: ['common', 'auth', 'features', 'errors'],

  // 插值配置
  interpolation: {
    prefix: '{{',
    suffix: '}}',
    escapeValue: false,
  },
} as const;

// 获取语言配置
export function getLanguageConfig(languageCode: string): LanguageConfig | null {
  return (
    I18N_CONFIG.languages[languageCode as keyof typeof I18N_CONFIG.languages] ||
    null
  );
}

// 获取支持的语言代码列表
export function getSupportedLanguages(): string[] {
  return Object.keys(I18N_CONFIG.languages);
}

// 检查语言是否支持
export function isLanguageSupported(languageCode: string): boolean {
  return languageCode in I18N_CONFIG.languages;
}

// 获取语言的显示名称
export function getLanguageDisplayName(
  languageCode: string,
  inLanguage?: string
): string {
  const config = getLanguageConfig(languageCode);
  if (!config) return languageCode;

  if (inLanguage && inLanguage !== languageCode) {
    const targetConfig = getLanguageConfig(inLanguage);
    if (targetConfig) {
      return config.name; // 返回英文名称
    }
  }

  return config.nativeName; // 返回本地名称
}

// 获取语言方向
export function getLanguageDirection(languageCode: string): 'ltr' | 'rtl' {
  const config = getLanguageConfig(languageCode);
  return config?.direction || 'ltr';
}

// 获取语言的货币信息
export function getLanguageCurrency(languageCode: string): {
  currency: string;
  symbol: string;
} {
  const config = getLanguageConfig(languageCode);
  return {
    currency: config?.currency || 'USD',
    symbol: config?.currencySymbol || '$',
  };
}

// 语言回退逻辑
export function getLanguageFallback(languageCode: string): string {
  // 如果是地区特定语言（如 zh-CN），回退到基础语言（zh）
  if (languageCode.includes('-')) {
    const baseLanguage = languageCode.split('-')[0];
    if (isLanguageSupported(baseLanguage)) {
      return baseLanguage;
    }
  }

  // 最终回退到默认语言
  return I18N_CONFIG.defaultLanguage;
}
