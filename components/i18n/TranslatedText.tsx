'use client';

import { useI18nContext } from './I18nProvider';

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
  const { t } = useI18nContext();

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
