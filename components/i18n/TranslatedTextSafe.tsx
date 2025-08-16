'use client';

import React, { useEffect, useState } from 'react';
import { useSafeI18n } from './SafeI18nProvider';

interface TranslatedTextProps {
  translationKey: string;
  fallback?: string;
  params?: Record<string, string | number>;
  className?: string;
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export function TranslatedText({
  translationKey,
  fallback = '',
  params,
  className,
  as: Component = 'span',
}: TranslatedTextProps) {
  const { t, isLoaded } = useSafeI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 在加载期间显示 fallback，避免不匹配
  if (!mounted || !isLoaded) {
    return <Component className={className}>{fallback}</Component>;
  }

  const translatedText = t(translationKey, params) || fallback;

  return <Component className={className}>{translatedText}</Component>;
}

// 简化版本，用于快速替换文本
export function T({
  k,
  f,
  p,
  className,
  as,
}: {
  k: string;
  f?: string;
  p?: Record<string, string | number>;
  className?: string;
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}) {
  return (
    <TranslatedText
      translationKey={k}
      fallback={f}
      params={p}
      className={className}
      as={as}
    />
  );
}
