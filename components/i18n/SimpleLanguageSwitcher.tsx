'use client';

import { useState } from 'react';
import { useI18nContext } from './I18nProvider';
import type { SupportedLanguage } from '../../lib/i18n/simple';

// 支持的语言配置
const LANGUAGE_CONFIGS = {
  'zh-CN': { flag: '🇨🇳', nativeName: '中文', englishName: 'Chinese' },
  en: { flag: '🇺🇸', nativeName: 'English', englishName: 'English' },
  ja: { flag: '🇯🇵', nativeName: '日本語', englishName: 'Japanese' },
  ko: { flag: '🇰🇷', nativeName: '한국어', englishName: 'Korean' },
  es: { flag: '🇪🇸', nativeName: 'Español', englishName: 'Spanish' },
  fr: { flag: '🇫🇷', nativeName: 'Français', englishName: 'French' },
  de: { flag: '🇩🇪', nativeName: 'Deutsch', englishName: 'German' },
  pt: { flag: '🇵🇹', nativeName: 'Português', englishName: 'Portuguese' },
  ru: { flag: '🇷🇺', nativeName: 'Русский', englishName: 'Russian' },
  ar: { flag: '🇸🇦', nativeName: 'العربية', englishName: 'Arabic' },
  hi: { flag: '🇮🇳', nativeName: 'हिन्दी', englishName: 'Hindi' },
  th: { flag: '🇹🇭', nativeName: 'ไทย', englishName: 'Thai' },
};

interface SimpleLanguageSwitcherProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function SimpleLanguageSwitcher({
  showLabel = true,
  size = 'md',
  className = '',
}: SimpleLanguageSwitcherProps) {
  const { currentLanguage, changeLanguage, t } = useI18nContext();
  const [isOpen, setIsOpen] = useState(false);

  const currentConfig =
    LANGUAGE_CONFIGS[currentLanguage as keyof typeof LANGUAGE_CONFIGS];

  const sizeClasses = {
    sm: 'text-sm py-1 px-2',
    md: 'text-base py-2 px-3',
    lg: 'text-lg py-3 px-4',
  };

  const dropdownSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const handleLanguageChange = (language: SupportedLanguage) => {
    changeLanguage(language);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between rounded-lg border border-gray-300 bg-white shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${sizeClasses[size]}`}
        aria-label={t('common.selectLanguage')}
      >
        <div className="flex items-center">
          <span className="mr-2">{currentConfig.flag}</span>
          {showLabel && (
            <span className="mr-2 font-medium">{currentConfig.nativeName}</span>
          )}
        </div>
        <svg
          className={`h-4 w-4 transform transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
          <div className="max-h-64 overflow-y-auto">
            {Object.entries(LANGUAGE_CONFIGS).map(([langCode, config]) => (
              <button
                key={langCode}
                onClick={() =>
                  handleLanguageChange(langCode as SupportedLanguage)
                }
                className={`flex w-full items-center px-4 py-2 transition-colors hover:bg-gray-50 ${dropdownSizeClasses[size]} ${
                  currentLanguage === langCode
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700'
                }`}
              >
                <span className="mr-3">{config.flag}</span>
                <div className="flex flex-col items-start">
                  <span className="font-medium">{config.nativeName}</span>
                  <span className="text-xs text-gray-500">
                    {config.englishName}
                  </span>
                </div>
                {currentLanguage === langCode && (
                  <svg
                    className="ml-auto h-4 w-4 text-indigo-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 点击外部关闭下拉菜单 */}
      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      )}
    </div>
  );
}
