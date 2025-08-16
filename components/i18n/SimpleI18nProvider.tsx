'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { simpleI18n, SupportedLanguage } from '@/lib/i18n/simple';

interface I18nContextType {
  currentLanguage: SupportedLanguage;
  changeLanguage: (language: SupportedLanguage) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

interface SimpleI18nProviderProps {
  children: ReactNode;
}

export function SimpleI18nProvider({ children }: SimpleI18nProviderProps) {
  const [currentLanguage, setCurrentLanguage] =
    useState<SupportedLanguage>('zh-CN');

  useEffect(() => {
    setCurrentLanguage(simpleI18n.getCurrentLanguage());
  }, []);

  const changeLanguage = (language: SupportedLanguage) => {
    simpleI18n.setLanguage(language);
    setCurrentLanguage(language);
  };

  const t = (key: string, params?: Record<string, string | number>) => {
    return simpleI18n.t(key, params);
  };

  return (
    <I18nContext.Provider value={{ currentLanguage, changeLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useSimpleI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useSimpleI18n must be used within a SimpleI18nProvider');
  }
  return context;
}
