'use client';

import React from 'react';
import { Inter, Noto_Sans_SC } from 'next/font/google';
import { SimpleI18nProvider } from '@/components/i18n/SimpleI18nProvider';
import { SimpleToastProvider } from '@/components/ui/simple-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  variable: '--font-noto-sans-sc',
  display: 'swap',
});

interface RootProviderProps {
  children: React.ReactNode;
}

export function RootProvider({ children }: RootProviderProps) {
  return (
    <div
      className={`${inter.variable} ${notoSansSC.variable} font-sans antialiased`}
    >
      <SimpleToastProvider>
        <SimpleI18nProvider>{children}</SimpleI18nProvider>
      </SimpleToastProvider>
    </div>
  );
}
