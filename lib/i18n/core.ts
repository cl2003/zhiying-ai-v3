import {
  I18N_CONFIG,
  getLanguageFallback,
  isLanguageSupported,
} from './config';
import { cacheManager } from './cache-manager';

// 翻译资源类型
type TranslationResources = Record<string, any>;

// 插值参数类型
type InterpolationParams = Record<string, string | number>;

// 语言变更回调类型
type LanguageChangeCallback = (language: string) => void;

// i18n核心类
export class I18nCore {
  private currentLanguage: string = I18N_CONFIG.defaultLanguage;
  private resources: Record<string, TranslationResources> = {};
  private cache: Map<string, any> = new Map();
  private languageChangeCallbacks: LanguageChangeCallback[] = [];

  constructor() {
    this.loadInitialLanguage();
  }

  // 加载初始语言
  private loadInitialLanguage(): void {
    if (typeof window !== 'undefined') {
      const detectedLanguage = this.detectLanguage();
      this.setLanguage(detectedLanguage);
    }
  }

  // 检测用户语言
  private detectLanguage(): string {
    for (const method of I18N_CONFIG.detectionOrder) {
      const language = this.detectLanguageByMethod(method);
      if (language && isLanguageSupported(language)) {
        return language;
      }
    }
    return I18N_CONFIG.defaultLanguage;
  }

  // 根据方法检测语言
  private detectLanguageByMethod(method: string): string | null {
    if (typeof window === 'undefined') return null;

    switch (method) {
      case 'querystring':
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('lang');

      case 'cookie':
        const cookies = document.cookie.split(';');
        const langCookie = cookies.find((cookie) =>
          cookie.trim().startsWith(`${I18N_CONFIG.cookie.name}=`)
        );
        return langCookie ? langCookie.split('=')[1] : null;

      case 'localStorage':
        return localStorage.getItem('zhiying_language');

      case 'navigator':
        return navigator.language || navigator.languages?.[0];

      case 'header':
        // 这个在客户端无法直接获取，需要服务端支持
        return null;

      default:
        return null;
    }
  }

  // 设置当前语言
  async setLanguage(languageCode: string): Promise<void> {
    if (!isLanguageSupported(languageCode)) {
      languageCode = getLanguageFallback(languageCode);
    }

    this.currentLanguage = languageCode;

    // 加载翻译资源
    await this.loadTranslationResources(languageCode);

    // 保存语言偏好
    this.saveLanguagePreference(languageCode);

    // 更新HTML属性
    this.updateHtmlAttributes(languageCode);

    // 触发语言变更事件
    this.emitLanguageChange(languageCode);
  }

  // 获取当前语言
  getCurrentLanguage(): string {
    return this.currentLanguage;
  }

  // 加载翻译资源
  private async loadTranslationResources(languageCode: string): Promise<void> {
    if (this.resources[languageCode]) {
      return; // 已加载
    }

    // 尝试从缓存加载
    const cachedTranslations = cacheManager.get(languageCode);
    if (cachedTranslations) {
      this.resources[languageCode] = cachedTranslations;
      return;
    }

    try {
      // 动态导入翻译文件
      const translations = await import(`./languages/${languageCode}.json`);
      const translationData = translations.default || translations;

      this.resources[languageCode] = translationData;

      // 缓存翻译数据
      cacheManager.set(languageCode, translationData, {
        ttl: I18N_CONFIG.cache.maxAge,
      });
    } catch (error) {
      console.warn(`Failed to load translations for ${languageCode}:`, error);

      // 尝试加载回退语言
      const fallbackLanguage = getLanguageFallback(languageCode);
      if (fallbackLanguage !== languageCode) {
        await this.loadTranslationResources(fallbackLanguage);
      }
    }
  }

  // 翻译函数
  t(key: string, params?: InterpolationParams, languageCode?: string): string {
    const lang = languageCode || this.currentLanguage;
    const cacheKey = `${lang}:${key}:${JSON.stringify(params)}`;

    // 检查缓存
    if (I18N_CONFIG.cache.enabled && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    let translation = this.getTranslation(key, lang);

    // 如果没找到翻译，尝试回退语言
    if (!translation && lang !== I18N_CONFIG.defaultLanguage) {
      translation = this.getTranslation(key, I18N_CONFIG.defaultLanguage);
    }

    // 如果仍然没找到，返回key本身
    if (!translation) {
      console.warn(
        `Translation not found for key: ${key} in language: ${lang}`
      );
      translation = key;
    }

    // 处理插值
    if (params && typeof translation === 'string') {
      translation = this.interpolate(translation, params);
    }

    // 缓存结果
    if (I18N_CONFIG.cache.enabled) {
      this.cache.set(cacheKey, translation);
    }

    return translation;
  }

  // 获取翻译
  private getTranslation(key: string, languageCode: string): any {
    const resources = this.resources[languageCode];
    if (!resources) return null;

    // 支持嵌套键（如 'common.buttons.save'）
    const keys = key.split('.');
    let value = resources;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return null;
      }
    }

    return value;
  }

  // 插值处理
  private interpolate(text: string, params: InterpolationParams): string {
    const { prefix, suffix } = I18N_CONFIG.interpolation;

    return text.replace(
      new RegExp(
        `${this.escapeRegExp(prefix)}([^${this.escapeRegExp(suffix)}]+)${this.escapeRegExp(suffix)}`,
        'g'
      ),
      (match, key) => {
        const value = params[key.trim()];
        return value !== undefined ? String(value) : match;
      }
    );
  }

  // 转义正则表达式特殊字符
  private escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // 保存语言偏好
  private saveLanguagePreference(languageCode: string): void {
    if (typeof window === 'undefined') return;

    // 保存到localStorage
    localStorage.setItem('zhiying_language', languageCode);

    // 保存到Cookie
    const { name, maxAge, sameSite, secure } = I18N_CONFIG.cookie;
    const cookieValue = `${name}=${languageCode}; max-age=${maxAge}; path=/; samesite=${sameSite}${secure ? '; secure' : ''}`;
    document.cookie = cookieValue;
  }

  // 更新HTML属性
  private updateHtmlAttributes(languageCode: string): void {
    if (typeof document === 'undefined') return;

    const html = document.documentElement;
    html.setAttribute('lang', languageCode);

    // 设置文本方向
    const config =
      I18N_CONFIG.languages[languageCode as keyof typeof I18N_CONFIG.languages];
    if (config) {
      html.setAttribute('dir', config.direction);
    }
  }

  // 触发语言变更事件
  private emitLanguageChange(languageCode: string): void {
    if (typeof window === 'undefined') return;

    const event = new CustomEvent('languageChange', {
      detail: { language: languageCode },
    });
    window.dispatchEvent(event);

    // 调用注册的回调函数
    this.languageChangeCallbacks.forEach((callback) => {
      try {
        callback(languageCode);
      } catch (error) {
        console.error('Error in language change callback:', error);
      }
    });
  }

  // 注册语言变更回调
  onLanguageChange(callback: LanguageChangeCallback): () => void {
    this.languageChangeCallbacks.push(callback);

    // 返回取消注册的函数
    return () => {
      const index = this.languageChangeCallbacks.indexOf(callback);
      if (index > -1) {
        this.languageChangeCallbacks.splice(index, 1);
      }
    };
  }

  // 获取所有可用的翻译键
  getAvailableKeys(languageCode?: string): string[] {
    const lang = languageCode || this.currentLanguage;
    const resources = this.resources[lang];
    if (!resources) return [];

    const keys: string[] = [];
    const traverse = (obj: any, prefix = '') => {
      for (const key in obj) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          traverse(obj[key], fullKey);
        } else {
          keys.push(fullKey);
        }
      }
    };

    traverse(resources);
    return keys;
  }

  // 清除缓存
  clearCache(): void {
    this.cache.clear();
  }

  // 预加载语言资源
  async preloadLanguage(languageCode: string): Promise<void> {
    if (!isLanguageSupported(languageCode)) return;
    await this.loadTranslationResources(languageCode);
  }

  // 获取翻译完成度
  getTranslationCompleteness(languageCode: string): number {
    const defaultKeys = this.getAvailableKeys(I18N_CONFIG.defaultLanguage);
    const targetKeys = this.getAvailableKeys(languageCode);

    if (defaultKeys.length === 0) return 100;

    const completedKeys = targetKeys.filter((key) => defaultKeys.includes(key));
    return Math.round((completedKeys.length / defaultKeys.length) * 100);
  }
}

// 创建全局i18n实例
export const i18n = new I18nCore();
