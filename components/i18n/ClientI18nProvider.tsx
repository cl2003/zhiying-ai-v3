'use client';

import { ReactNode } from 'react';
import { I18nProvider } from './I18nProvider';

interface ClientI18nProviderProps {
  children: ReactNode;
  initialLanguage?: string;
}

export function ClientI18nProvider({
  children,
  initialLanguage = 'zh-CN',
}: ClientI18nProviderProps) {
  return (
    <I18nProvider initialLanguage={initialLanguage}>{children}</I18nProvider>
  );
}
