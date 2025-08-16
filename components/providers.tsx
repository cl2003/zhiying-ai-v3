'use client';

import React, { useState, useEffect } from 'react';
import { SimpleToastProvider } from '@/components/ui/simple-toast';
import { ThemeProvider } from 'next-themes';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // 确保组件在客户端渲染前不会尝试使用浏览器API
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 客户端挂载后设置状态
    setMounted(true);
  }, []);

  // 保持 DOM 结构一致，确保客户端和服务器端渲染内容相同
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={true}>
      <SimpleToastProvider>{children}</SimpleToastProvider>
    </ThemeProvider>
  );
}

// 自定义的媒体查询钩子，用于响应式设计
/**
 * 自定义媒体查询钩子，用于响应式设计
 * 在组件中可以这样使用：
 * const isMobile = useMediaQuery('(max-width: 640px)');
 */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // 浏览器端才执行媒体查询，避免服务器端渲染问题
    if (typeof window !== 'undefined') {
      const media = window.matchMedia(query);
      // 初始设置
      setMatches(media.matches);

      // 监听媒体查询状态变化
      const listener = (e: MediaQueryListEvent) => {
        setMatches(e.matches);
      };

      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    }
  }, [query]);

  // 在服务器端渲染时返回默认值false，避免水合不匹配
  return mounted ? matches : false;
}
