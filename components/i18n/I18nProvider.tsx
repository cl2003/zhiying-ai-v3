'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from 'react';

// 简化的翻译资源类型
type TranslationResources = Record<string, any>;

// 支持的语言列表
const SUPPORTED_LANGUAGES = [
  'zh-CN',
  'en',
  'ja',
  'ko',
  'es',
  'fr',
  'de',
  'pt',
  'ru',
  'ar',
  'hi',
  'th',
];

// 默认语言
const DEFAULT_LANGUAGE = 'zh-CN';

interface I18nContextType {
  isInitialized: boolean;
  currentLanguage: string;
  changeLanguage: (language: string) => Promise<void>;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

interface I18nProviderProps {
  children: ReactNode;
  initialLanguage?: string;
}

// 简化的翻译管理器
class SimpleI18nManager {
  private currentLanguage: string = DEFAULT_LANGUAGE;
  private resources: Record<string, TranslationResources> = {};

  constructor() {
    // 只在客户端执行语言检测
    if (typeof window !== 'undefined') {
      this.detectAndSetLanguage();
    }
  }

  private detectAndSetLanguage() {
    if (typeof window !== 'undefined') {
      // 从 localStorage 获取保存的语言
      const savedLanguage = localStorage.getItem('zhiying_language');
      if (savedLanguage && SUPPORTED_LANGUAGES.includes(savedLanguage)) {
        this.currentLanguage = savedLanguage;
        return;
      }

      // 从浏览器语言检测
      const browserLanguage = navigator.language || navigator.languages?.[0];
      if (browserLanguage) {
        // 处理 zh-CN, en-US 等格式
        const language = browserLanguage.split('-')[0];
        const fullLanguage = browserLanguage;

        if (SUPPORTED_LANGUAGES.includes(fullLanguage)) {
          this.currentLanguage = fullLanguage;
        } else if (SUPPORTED_LANGUAGES.includes(language)) {
          this.currentLanguage = language;
        }
      }
    }
  }

  async setLanguage(languageCode: string): Promise<void> {
    if (!SUPPORTED_LANGUAGES.includes(languageCode)) {
      languageCode = DEFAULT_LANGUAGE;
    }

    this.currentLanguage = languageCode;

    // 加载翻译资源
    await this.loadTranslationResources(languageCode);

    // 保存语言偏好
    if (typeof window !== 'undefined') {
      localStorage.setItem('zhiying_language', languageCode);

      // 更新HTML属性
      document.documentElement.setAttribute('lang', languageCode);

      // 设置文本方向（阿拉伯语为RTL）
      const direction = languageCode === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.setAttribute('dir', direction);
      document.documentElement.className =
        document.documentElement.className.replace(/\b(ltr|rtl)\b/g, '');
      document.documentElement.classList.add(direction);

      // 触发语言变更事件
      const event = new CustomEvent('languageChange', {
        detail: { language: languageCode },
      });
      window.dispatchEvent(event);
    }
  }

  getCurrentLanguage(): string {
    // 确保在客户端时语言检测已执行
    if (
      typeof window !== 'undefined' &&
      this.currentLanguage === DEFAULT_LANGUAGE
    ) {
      this.detectAndSetLanguage();
    }
    return this.currentLanguage;
  }

  async loadTranslationResources(languageCode: string): Promise<void> {
    if (this.resources[languageCode]) {
      return; // 已加载
    }

    try {
      let translationData;

      // 根据语言代码加载对应的翻译文件
      switch (languageCode) {
        case 'zh-CN':
          translationData = (await import('@/lib/i18n/languages/zh-CN.json'))
            .default;
          break;
        case 'en':
          translationData = (await import('@/lib/i18n/languages/en.json'))
            .default;
          break;
        case 'ja':
          translationData = (await import('@/lib/i18n/languages/ja.json'))
            .default;
          break;
        case 'ko':
          translationData = (await import('@/lib/i18n/languages/ko.json'))
            .default;
          break;
        case 'es':
          translationData = (await import('@/lib/i18n/languages/es.json'))
            .default;
          break;
        case 'fr':
          translationData = (await import('@/lib/i18n/languages/fr.json'))
            .default;
          break;
        case 'de':
          translationData = (await import('@/lib/i18n/languages/de.json'))
            .default;
          break;
        case 'pt':
          translationData = (await import('@/lib/i18n/languages/pt.json'))
            .default;
          break;
        case 'ru':
          translationData = (await import('@/lib/i18n/languages/ru.json'))
            .default;
          break;
        case 'ar':
          translationData = (await import('@/lib/i18n/languages/ar.json'))
            .default;
          break;
        case 'hi':
          translationData = (await import('@/lib/i18n/languages/hi.json'))
            .default;
          break;
        case 'th':
          translationData = (await import('@/lib/i18n/languages/th.json'))
            .default;
          break;
        default:
          // 默认加载中文
          translationData = (await import('@/lib/i18n/languages/zh-CN.json'))
            .default;
      }

      this.resources[languageCode] = translationData;
      console.log(
        `Loaded translations for ${languageCode}:`,
        Object.keys(translationData)
      );
    } catch (error) {
      console.warn(`Failed to load translations for ${languageCode}:`, error);

      // 如果不是默认语言，尝试加载默认语言
      if (languageCode !== DEFAULT_LANGUAGE) {
        await this.loadTranslationResources(DEFAULT_LANGUAGE);
      }
    }
  }

  t(key: string, params?: Record<string, string | number>): string {
    let translation = this.getTranslation(key, this.currentLanguage);

    // 如果没找到翻译，尝试默认语言
    if (!translation && this.currentLanguage !== DEFAULT_LANGUAGE) {
      translation = this.getTranslation(key, DEFAULT_LANGUAGE);
    }

    // 如果仍然没找到，返回key本身
    if (!translation) {
      console.warn(`Translation not found for key: ${key}`);
      return key;
    }

    // 处理插值
    if (params && typeof translation === 'string') {
      return this.interpolate(translation, params);
    }

    return translation;
  }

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

  private interpolate(
    text: string,
    params: Record<string, string | number>
  ): string {
    return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      const value = params[key.trim()];
      return value !== undefined ? String(value) : match;
    });
  }

  async preloadLanguage(languageCode: string): Promise<void> {
    if (SUPPORTED_LANGUAGES.includes(languageCode)) {
      await this.loadTranslationResources(languageCode);
    }
  }
}

// 创建全局实例
const i18nManager = new SimpleI18nManager();

export function I18nProvider({ children, initialLanguage }: I18nProviderProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  // 使用提供的 initialLanguage 作为默认值，避免 SSR hydration 不匹配
  const [currentLanguage, setCurrentLanguage] = useState(
    initialLanguage || DEFAULT_LANGUAGE
  );

  // 翻译函数
  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      return i18nManager.t(key, params);
    },
    [currentLanguage]
  );

  // 切换语言
  const changeLanguage = useCallback(async (language: string) => {
    try {
      await i18nManager.setLanguage(language);
      setCurrentLanguage(language);
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  }, []);

  // 监听语言变更事件
  useEffect(() => {
    const handleLanguageChange = (event: CustomEvent) => {
      setCurrentLanguage(event.detail.language);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(
        'languageChange',
        handleLanguageChange as EventListener
      );

      return () => {
        window.removeEventListener(
          'languageChange',
          handleLanguageChange as EventListener
        );
      };
    }
  }, []);

  useEffect(() => {
    const initializeI18n = async () => {
      try {
        // 只在客户端检测和设置语言
        if (typeof window !== 'undefined') {
          // 检测并设置正确的语言
          const detectedLanguage = i18nManager.getCurrentLanguage();
          if (detectedLanguage !== currentLanguage) {
            setCurrentLanguage(detectedLanguage);
          }
        }

        // 首先加载当前语言的翻译资源
        await i18nManager.loadTranslationResources(currentLanguage);

        // 如果提供了初始语言且不同于检测到的语言，使用初始语言
        if (
          initialLanguage &&
          initialLanguage !== currentLanguage &&
          typeof window !== 'undefined'
        ) {
          await changeLanguage(initialLanguage);
        }

        // 预加载常用语言
        const commonLanguages = ['en', 'zh-CN', 'ja', 'ko'];
        const preloadPromises = commonLanguages
          .filter((lang) => lang !== currentLanguage)
          .map((lang) => i18nManager.preloadLanguage(lang));

        await Promise.all(
          preloadPromises.map((p) =>
            p.catch((e) => console.warn('Failed to preload language:', e))
          )
        );

        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize i18n:', error);
        setIsInitialized(true); // 即使失败也要设置为已初始化
      }
    };

    initializeI18n();
  }, [initialLanguage, changeLanguage]);

  const contextValue: I18nContextType = {
    isInitialized,
    currentLanguage,
    changeLanguage,
    t,
  };

  return (
    <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>
  );
}

// 自定义Hook
export function useI18nContext() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    // 返回fallback实现而不是抛出错误
    console.warn(
      'useI18nContext must be used within an I18nProvider, using fallback'
    );

    const fallbackT = (
      key: string,
      params?: Record<string, string | number>
    ) => {
      // 简单的fallback翻译
      const fallbackTranslations: Record<string, string> = {
        // 通用按钮和标签
        'common.buttons.upload': '上传',
        'common.buttons.download': '下载',
        'common.buttons.process': '处理',
        'common.buttons.cancel': '取消',
        'common.buttons.retry': '重试',
        'common.labels.processing': '处理中...',
        'common.labels.completed': '已完成',
        'common.labels.failed': '失败',
        'common.freeBadge': '永久免费',
        'common.quotaRemaining': '剩余次数',
        'common.times': '次',
        'common.home': '首页',

        // 水印相关翻译
        'watermark.title': 'AI去水印',
        'watermark.pageTitle': 'AI去水印',
        'watermark.description': '智能识别并去除图片中的水印，支持JPG、PNG格式',
        'watermark.viewExample': '查看示例',
        'watermark.upload.title': '上传图片',
        'watermark.upload.description': '支持JPG、PNG格式，最大10MB',
        'watermark.upload.dragText': '拖拽文件到此处，或点击选择文件',
        'watermark.upload.selectFile': '选择文件',
        'watermark.detection.title': '水印检测',
        'watermark.detection.found': '检测到 {{count}} 个水印区域',
        'watermark.detection.confidence': '置信度: {{confidence}}%',
        'watermark.detection.analyzing': '正在分析水印...',
        'watermark.removal.title': '去水印处理',
        'watermark.removal.processing': '正在去除水印...',
        'watermark.removal.startProcess': '开始去水印',
        'watermark.quality.title': '质量评估',
        'watermark.export.title': '导出结果',
        'watermark.export.download': '下载结果',
        'watermark.export.downloadOriginal': '下载原图',
        'watermark.comparison.before': '处理前',
        'watermark.comparison.after': '处理后',
        'watermark.comparison.toggle': '切换对比',
        'watermark.result.completed': '去水印完成！',
        'watermark.result.reset': '重新处理',
        'watermark.selection.selected': '已选择 {{count}} 个区域',
        'watermark.selection.clickToSelect': '点击水印区域进行选择',
        'watermark.upload.previewAlt': '上传的图片预览',
        'watermark.upload.changeImage': '更换图片',
        'watermark.upload.clickText': '点击选择文件',
        'watermark.upload.supportText': '支持 JPG、PNG 格式，最大 10MB',
        'watermark.removeButton': '开始去水印',
        'watermark.processing.title': '正在处理中...',
        'watermark.processing.subtitle': '请稍候，AI正在智能去除水印',
        'watermark.processing.step1': '检测水印',
        'watermark.processing.step2': '去除水印',
        'watermark.processing.step3': '优化效果',
        'watermark.detection.subtitle': '正在分析图片中的水印位置...',
        'watermark.result.effectComparison': '效果对比',
        'watermark.result.original': '原图',
        'watermark.result.processed': '处理后',
        'watermark.result.originalSimulated': '原图（模拟）',
        'watermark.result.downloadButton': '下载无水印图片',
        'watermark.result.processAnother': '处理另一张图片',
        'watermark.upgrade.title': '需要处理更多图片？',
        'watermark.upgrade.description':
          '升级专业版，享受无限次去水印 · 批量处理 · 4K高清支持',
        'watermark.upgrade.button': '立即升级',
        'watermark.footer.features':
          '智能识别各类水印 · AI修复背景 · 效果自然无痕',
        'watermark.footer.learnMore': '了解更多功能',
        'watermark.footer.tutorial': '使用教程',
        'watermark.example.before': '处理前',
        'watermark.example.after': '处理后',
        'watermark.example.originalSample': '原图示例',
        'watermark.example.cleanEffect': '清洁效果',
        'watermark.processing.imageAlt': '正在处理的图片',

        // 错误信息
        'errors.invalidFile': '无效的文件格式',
        'watermark.errors.noRegionsSelected': '请选择要去除的水印区域',
        'watermark.errors.quotaExceeded': '今日处理次数已用完',
        'watermark.errors.processingFailed': '处理失败，请重试',
        'watermark.errors.uploadFailed': '上传失败',
        'watermark.errors.noResultToDownload': '没有可下载的处理结果',
        'watermark.errors.downloadFailed': '下载失败，请重试',
        'watermark.errors.detectionFailed': '水印检测失败',

        // 状态文本
        'watermark.status.uploading': '正在上传...',
        'watermark.status.detecting': '正在检测水印...',
        'watermark.status.processing': '正在处理...',
        'watermark.status.completed': '处理完成',
        'watermark.status.failed': '处理失败',
      };

      let result = fallbackTranslations[key] || key;

      // 处理参数插值
      if (params && typeof result === 'string') {
        result = result.replace(/\{\{([^}]+)\}\}/g, (match, paramKey) => {
          const value = params[paramKey.trim()];
          return value !== undefined ? String(value) : match;
        });
      }

      return result;
    };

    return {
      isInitialized: true,
      currentLanguage: 'zh-CN',
      changeLanguage: async (lang: string) => {
        console.warn('Language switching not available in fallback mode');
      },
      t: fallbackT,
    };
  }
  return context;
}

// 加载状态组件
export function I18nLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600"></div>
        <p className="text-gray-600">Loading language resources...</p>
      </div>
    </div>
  );
}

// 带加载状态的i18n提供者
export function I18nProviderWithLoading({
  children,
  initialLanguage,
}: I18nProviderProps) {
  return (
    <I18nProvider initialLanguage={initialLanguage}>
      <I18nInitializationWrapper>{children}</I18nInitializationWrapper>
    </I18nProvider>
  );
}

function I18nInitializationWrapper({ children }: { children: ReactNode }) {
  const { isInitialized } = useI18nContext();

  if (!isInitialized) {
    return <I18nLoadingFallback />;
  }

  return <>{children}</>;
}
