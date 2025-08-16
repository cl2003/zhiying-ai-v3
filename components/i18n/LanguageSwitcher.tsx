'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { useI18n } from '@/lib/i18n/hooks';

interface LanguageSwitcherProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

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

export default function LanguageSwitcher({
  showLabel = true,
  size = 'md',
  className = '',
}: LanguageSwitcherProps) {
  const { currentLanguage, changeLanguage, t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 获取支持的语言列表
  const supportedLanguages = Object.entries(LANGUAGE_CONFIGS);

  // 当前语言配置
  const currentConfig =
    LANGUAGE_CONFIGS[currentLanguage as keyof typeof LANGUAGE_CONFIGS];

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // 处理语言切换
  const handleLanguageChange = async (languageCode: string) => {
    if (languageCode !== currentLanguage) {
      await changeLanguage(languageCode);
    }
    setIsOpen(false);
  };

  // 尺寸样式
  const sizeClasses = {
    sm: 'text-sm px-2 py-1',
    md: 'text-base px-3 py-2',
    lg: 'text-lg px-4 py-3',
  };

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div
      className={`relative inline-block text-left ${className}`}
      ref={dropdownRef}
    >
      {/* 触发按钮 */}
      <button
        type="button"
        className={`
          inline-flex items-center justify-center gap-2 
          rounded-lg border border-gray-200 bg-white shadow-sm
          transition-all duration-200
          hover:border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2
          focus:ring-indigo-500 focus:ring-offset-2
          ${sizeClasses[size]}
        `}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {/* 地球图标 */}
        <GlobeAltIcon className={iconSizeClasses[size]} />

        {/* 当前语言 */}
        {showLabel && currentConfig && (
          <span className="font-medium">
            {currentConfig.flag} {currentConfig.nativeName}
          </span>
        )}

        {/* 下拉箭头 */}
        <ChevronDownIcon
          className={`${iconSizeClasses[size]} transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* 下拉菜单 */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-lg border border-gray-200 bg-white shadow-lg ring-1 ring-black ring-opacity-5">
          <div className="max-h-80 overflow-y-auto py-1">
            {/* 标题 */}
            <div className="border-b border-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
              {t('common.selectLanguage') || 'Select Language'}
            </div>

            {/* 语言选项 */}
            {supportedLanguages.map(([code, config]) => (
              <button
                key={code}
                className={`
                  w-full px-4 py-3 text-left text-sm transition-colors duration-150
                  hover:bg-gray-50 focus:bg-gray-50 focus:outline-none
                  ${
                    code === currentLanguage
                      ? 'bg-indigo-50 font-medium text-indigo-700'
                      : 'text-gray-700'
                  }
                `}
                onClick={() => handleLanguageChange(code)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{config.flag}</span>
                    <div>
                      <div className="font-medium">{config.nativeName}</div>
                      <div className="text-xs text-gray-500">
                        {config.englishName}
                      </div>
                    </div>
                  </div>
                  {code === currentLanguage && (
                    <div className="h-2 w-2 rounded-full bg-indigo-600"></div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
