'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';

interface SafeI18nContextType {
  currentLanguage: string;
  changeLanguage: (language: string) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isLoaded: boolean;
}

const SafeI18nContext = createContext<SafeI18nContextType | undefined>(
  undefined
);

interface SafeI18nProviderProps {
  children: ReactNode;
}

// 简化的翻译数据
const translations = {
  'zh-CN': {
    'common.appName': '智影AI助手',
    'common.freeBadge': '永久免费',
    'common.freeToUse': '免费使用',
    'common.premium': '专业版',
    'navigation.features': '功能特性',
    'navigation.pricing': '升级专业版',
    'home.noLogin': '无需登录',
    'home.title': 'AI图像处理，永久免费',
    'home.subtitle': '无需注册，打开即用，10秒搞定',
    'home.features.free': '永久免费',
    'home.features.noLogin': '无需登录',
    'home.features.professional': '专业品质',
    'home.services.translate.title': 'AI智能翻译',
    'home.services.translate.description': '支持150+语言，保持原格式',
    'home.services.translate.optimization': '专为证件和文档优化',
    'home.services.translate.button': '开始翻译 →',
    'home.services.watermark.title': '智能去水印',
    'home.services.watermark.description': 'AI识别水印位置，精准去除',
    'home.services.watermark.quality': '保持原图高清品质',
    'home.services.watermark.button': '去除水印 →',
    'home.services.textEdit.title': '文字编辑器',
    'home.services.textEdit.description': '在线编辑图片文字内容',
    'home.services.textEdit.features': '自动匹配字体和颜色',
    'home.services.textEdit.button': '编辑文字 →',
    'home.services.aiEdit.title': 'AI换脸P图',
    'home.services.aiEdit.description': 'AI智能人脸替换和美化',
    'home.services.aiEdit.quality': '电影级专业效果',
    'home.services.aiEdit.button': '开始P图 →',
    'home.whyChoose.title': '为什么选择智影AI助手？',
    'home.whyChoose.subtitle': '专业品质，极简操作，永久免费',
    'home.whyChoose.speed.title': '极速处理',
    'home.whyChoose.speed.description': '10秒快速处理，无需等待',
    'home.whyChoose.precision.title': '精准识别',
    'home.whyChoose.precision.description': 'AI智能识别，精准度99%',
    'home.whyChoose.privacy.title': '隐私保护',
    'home.whyChoose.privacy.description': '本地处理，数据不上传',
    'home.stats.users': '用户选择',
    'home.stats.processed': '图片处理',
    'home.stats.satisfaction': '用户满意',
    'home.getStarted.title': '立即开始您的AI图像处理之旅',
    'home.getStarted.subtitle': '无需注册，永久免费，专业品质',
    'home.getStarted.translate': '开始翻译',
    'home.getStarted.watermark': '去除水印',
  },
  en: {
    'common.appName': 'Zhiying AI Assistant',
    'common.freeBadge': 'Forever Free',
    'common.freeToUse': 'Free to Use',
    'common.premium': 'Premium',
    'navigation.features': 'Features',
    'navigation.pricing': 'Pricing',
    'home.noLogin': 'No Login Required',
    'home.title': 'AI Image Processing, Forever Free',
    'home.subtitle':
      'No registration required, ready to use, done in 10 seconds',
    'home.features.free': 'Forever Free',
    'home.features.noLogin': 'No Login Required',
    'home.features.professional': 'Professional Quality',
    'home.services.translate.title': 'AI Smart Translation',
    'home.services.translate.description':
      'Support 150+ languages, maintain original format',
    'home.services.translate.optimization':
      'Optimized for documents and certificates',
    'home.services.translate.button': 'Start Translation →',
    'home.services.watermark.title': 'Smart Watermark Removal',
    'home.services.watermark.description':
      'AI detects watermark location, precise removal',
    'home.services.watermark.quality':
      'Maintain original high-definition quality',
    'home.services.watermark.button': 'Remove Watermark →',
    'home.services.textEdit.title': 'Text Editor',
    'home.services.textEdit.description': 'Edit image text content online',
    'home.services.textEdit.features': 'Auto-match fonts and colors',
    'home.services.textEdit.button': 'Edit Text →',
    'home.services.aiEdit.title': 'AI Face Swap & Photo Editing',
    'home.services.aiEdit.description':
      'AI intelligent face replacement and beautification',
    'home.services.aiEdit.quality': 'Cinema-level professional effects',
    'home.services.aiEdit.button': 'Start Editing →',
    'home.whyChoose.title': 'Why Choose Zhiying AI Assistant?',
    'home.whyChoose.subtitle':
      'Professional quality, simple operation, forever free',
    'home.whyChoose.speed.title': 'Lightning Fast',
    'home.whyChoose.speed.description': '10-second processing, no waiting',
    'home.whyChoose.precision.title': 'Precise Recognition',
    'home.whyChoose.precision.description':
      'AI smart recognition, 99% accuracy',
    'home.whyChoose.privacy.title': 'Privacy Protection',
    'home.whyChoose.privacy.description': 'Local processing, data not uploaded',
    'home.stats.users': 'Users Choose',
    'home.stats.processed': 'Images Processed',
    'home.stats.satisfaction': 'User Satisfaction',
    'home.getStarted.title': 'Start Your AI Image Processing Journey Now',
    'home.getStarted.subtitle':
      'No registration, forever free, professional quality',
    'home.getStarted.translate': 'Start Translation',
    'home.getStarted.watermark': 'Remove Watermark',
  },
};

export function SafeI18nProvider({ children }: SafeI18nProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState('zh-CN');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 只在客户端加载时从 localStorage 读取语言设置
    const savedLanguage = localStorage.getItem('zhiying_language');
    if (
      savedLanguage &&
      (savedLanguage === 'zh-CN' || savedLanguage === 'en')
    ) {
      setCurrentLanguage(savedLanguage);
    }
    setIsLoaded(true);
  }, []);

  const changeLanguage = useCallback((language: string) => {
    if (language === 'zh-CN' || language === 'en') {
      setCurrentLanguage(language);
      localStorage.setItem('zhiying_language', language);
      document.documentElement.setAttribute('lang', language);
    }
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const langData =
        translations[currentLanguage as keyof typeof translations] ||
        translations['zh-CN'];
      let value = langData[key as keyof typeof langData] || key;

      if (params && typeof value === 'string') {
        Object.entries(params).forEach(([paramKey, paramValue]) => {
          value = value.replace(
            new RegExp(`{{${paramKey}}}`, 'g'),
            String(paramValue)
          );
        });
      }

      return value;
    },
    [currentLanguage]
  );

  const contextValue = {
    currentLanguage,
    changeLanguage,
    t,
    isLoaded,
  };

  return (
    <SafeI18nContext.Provider value={contextValue}>
      {children}
    </SafeI18nContext.Provider>
  );
}

export function useSafeI18n() {
  const context = useContext(SafeI18nContext);
  if (context === undefined) {
    throw new Error('useSafeI18n must be used within a SafeI18nProvider');
  }
  return context;
}
