'use client';

import { useState, useEffect } from 'react';
import { useSafeI18n } from './SafeI18nProvider';

type SupportedLanguage = 'zh-CN' | 'en';

// 支持的语言配置
const LANGUAGE_CONFIGS = {
  'zh-CN': { flag: '🇨🇳', nativeName: '中文', englishName: 'Chinese' },
  en: { flag: '🇺🇸', nativeName: 'English', englishName: 'English' },
};

interface SafeLanguageSwitcherProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function SafeLanguageSwitcher({
  showLabel = true,
  size = 'md',
  className = '',
}: SafeLanguageSwitcherProps) {
  const { currentLanguage, changeLanguage, isLoaded } = useSafeI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 在加载期间不渲染，避免不匹配
  if (!mounted || !isLoaded) {
    return (
      <div className={`inline-flex items-center space-x-1 ${className}`}>
        <span>🇨🇳</span>
        {showLabel && <span className="text-sm">中文</span>}
      </div>
    );
  }

  const currentConfig =
    LANGUAGE_CONFIGS[currentLanguage as keyof typeof LANGUAGE_CONFIGS] ||
    LANGUAGE_CONFIGS['zh-CN'];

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

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center space-x-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ${sizeClasses[size]} ${className}`}
      >
        <span>{currentConfig.flag}</span>
        {showLabel && (
          <span className={dropdownSizeClasses[size]}>
            {currentConfig.nativeName}
          </span>
        )}
        <svg
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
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
        <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {Object.entries(LANGUAGE_CONFIGS).map(([code, config]) => (
            <button
              key={code}
              onClick={() => {
                changeLanguage(code as SupportedLanguage);
                setIsOpen(false);
              }}
              className={`flex w-full items-center space-x-3 px-4 py-2 text-left hover:bg-gray-50 ${dropdownSizeClasses[size]} ${
                currentLanguage === code
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-700'
              }`}
            >
              <span>{config.flag}</span>
              <div className="flex flex-col">
                <span className="font-medium">{config.nativeName}</span>
                <span className="text-xs text-gray-500">
                  {config.englishName}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
