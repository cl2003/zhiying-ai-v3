'use client';

import { i18n } from './core';

// HTML翻译器类
export class HtmlTranslator {
  private observer: MutationObserver | null = null;
  private isInitialized = false;

  constructor() {
    this.init();
  }

  // 初始化HTML翻译器
  init(): void {
    if (typeof window === 'undefined' || this.isInitialized) return;

    // 初始翻译页面
    this.translatePage();

    // 监听语言变化
    window.addEventListener('languageChange', () => {
      this.translatePage();
    });

    // 监听DOM变化，自动翻译新添加的元素
    this.setupMutationObserver();

    this.isInitialized = true;
  }

  // 翻译整个页面
  translatePage(): void {
    if (typeof document === 'undefined') return;

    // 翻译所有带有data-i18n属性的元素
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach((element) =>
      this.translateElement(element as HTMLElement)
    );

    // 翻译页面标题
    this.translatePageTitle();

    // 翻译meta标签
    this.translateMetaTags();

    // 翻译表单占位符
    this.translatePlaceholders();

    // 翻译alt属性
    this.translateAltAttributes();
  }

  // 翻译单个元素
  translateElement(element: HTMLElement): void {
    const key = element.getAttribute('data-i18n');
    if (!key) return;

    // 获取插值参数
    const params = this.getInterpolationParams(element);

    // 获取翻译文本
    const translation = i18n.t(key, params);

    // 根据元素类型设置翻译
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      const inputElement = element as HTMLInputElement;
      if (inputElement.type === 'submit' || inputElement.type === 'button') {
        inputElement.value = translation;
      } else {
        inputElement.placeholder = translation;
      }
    } else {
      // 检查是否包含HTML标记
      if (this.containsHtml(translation)) {
        element.innerHTML = translation;
      } else {
        element.textContent = translation;
      }
    }

    // 标记为已翻译
    element.setAttribute('data-i18n-translated', 'true');
  }

  // 获取插值参数
  private getInterpolationParams(
    element: HTMLElement
  ): Record<string, string | number> {
    const params: Record<string, string | number> = {};

    // 从data-i18n-*属性获取参数
    Array.from(element.attributes).forEach((attr) => {
      if (attr.name.startsWith('data-i18n-param-')) {
        const paramName = attr.name.replace('data-i18n-param-', '');
        params[paramName] = attr.value;
      }
    });

    // 从子元素获取动态值
    const dynamicElements = element.querySelectorAll('[data-i18n-dynamic]');
    dynamicElements.forEach((dynElement) => {
      const paramName = dynElement.getAttribute('data-i18n-dynamic');
      if (paramName) {
        params[paramName] = dynElement.textContent || '';
      }
    });

    return params;
  }

  // 检查文本是否包含HTML标记
  private containsHtml(text: string): boolean {
    return /<[^>]*>/g.test(text);
  }

  // 翻译页面标题
  private translatePageTitle(): void {
    const titleElement = document.querySelector('[data-i18n-page-title]');
    if (titleElement) {
      const key = titleElement.getAttribute('data-i18n-page-title');
      if (key) {
        document.title = i18n.t(key);
      }
    }
  }

  // 翻译meta标签
  private translateMetaTags(): void {
    // 翻译description
    const descriptionMeta = document.querySelector(
      'meta[name="description"][data-i18n]'
    );
    if (descriptionMeta) {
      const key = descriptionMeta.getAttribute('data-i18n');
      if (key) {
        descriptionMeta.setAttribute('content', i18n.t(key));
      }
    }

    // 翻译keywords
    const keywordsMeta = document.querySelector(
      'meta[name="keywords"][data-i18n]'
    );
    if (keywordsMeta) {
      const key = keywordsMeta.getAttribute('data-i18n');
      if (key) {
        keywordsMeta.setAttribute('content', i18n.t(key));
      }
    }

    // 翻译Open Graph标签
    const ogTags = document.querySelectorAll(
      'meta[property^="og:"][data-i18n]'
    );
    ogTags.forEach((tag) => {
      const key = tag.getAttribute('data-i18n');
      if (key) {
        tag.setAttribute('content', i18n.t(key));
      }
    });

    // 翻译Twitter Card标签
    const twitterTags = document.querySelectorAll(
      'meta[name^="twitter:"][data-i18n]'
    );
    twitterTags.forEach((tag) => {
      const key = tag.getAttribute('data-i18n');
      if (key) {
        tag.setAttribute('content', i18n.t(key));
      }
    });
  }

  // 翻译表单占位符
  private translatePlaceholders(): void {
    const elements = document.querySelectorAll('[data-i18n-placeholder]');
    elements.forEach((element) => {
      const key = element.getAttribute('data-i18n-placeholder');
      if (key) {
        (element as HTMLInputElement).placeholder = i18n.t(key);
      }
    });
  }

  // 翻译alt属性
  private translateAltAttributes(): void {
    const elements = document.querySelectorAll('[data-i18n-alt]');
    elements.forEach((element) => {
      const key = element.getAttribute('data-i18n-alt');
      if (key) {
        element.setAttribute('alt', i18n.t(key));
      }
    });
  }

  // 设置DOM变化监听器
  private setupMutationObserver(): void {
    if (typeof window === 'undefined' || !window.MutationObserver) return;

    this.observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        // 处理新添加的节点
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as HTMLElement;

            // 翻译新添加的元素
            if (element.hasAttribute('data-i18n')) {
              this.translateElement(element);
            }

            // 翻译新添加元素的子元素
            const childElements = element.querySelectorAll('[data-i18n]');
            childElements.forEach((child) =>
              this.translateElement(child as HTMLElement)
            );
          }
        });

        // 处理属性变化
        if (
          mutation.type === 'attributes' &&
          mutation.attributeName === 'data-i18n'
        ) {
          const element = mutation.target as HTMLElement;
          this.translateElement(element);
        }
      });
    });

    // 开始监听
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-i18n'],
    });
  }

  // 手动翻译指定元素
  translateElementById(elementId: string): void {
    const element = document.getElementById(elementId);
    if (element && element.hasAttribute('data-i18n')) {
      this.translateElement(element);
    }
  }

  // 手动翻译指定选择器的元素
  translateElementsBySelector(selector: string): void {
    const elements = document.querySelectorAll(selector);
    elements.forEach((element) => {
      if (element.hasAttribute('data-i18n')) {
        this.translateElement(element as HTMLElement);
      }
    });
  }

  // 批量翻译元素
  translateElements(elements: HTMLElement[]): void {
    elements.forEach((element) => {
      if (element.hasAttribute('data-i18n')) {
        this.translateElement(element);
      }
    });
  }

  // 获取元素的翻译键
  getTranslationKey(element: HTMLElement): string | null {
    return element.getAttribute('data-i18n');
  }

  // 设置元素的翻译键
  setTranslationKey(element: HTMLElement, key: string): void {
    element.setAttribute('data-i18n', key);
    this.translateElement(element);
  }

  // 移除元素的翻译
  removeTranslation(element: HTMLElement): void {
    element.removeAttribute('data-i18n');
    element.removeAttribute('data-i18n-translated');
  }

  // 检查元素是否已翻译
  isElementTranslated(element: HTMLElement): boolean {
    return element.hasAttribute('data-i18n-translated');
  }

  // 强制重新翻译所有元素
  forceRetranslate(): void {
    // 移除所有翻译标记
    const translatedElements = document.querySelectorAll(
      '[data-i18n-translated]'
    );
    translatedElements.forEach((element) => {
      element.removeAttribute('data-i18n-translated');
    });

    // 重新翻译页面
    this.translatePage();
  }

  // 销毁翻译器
  destroy(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }

    window.removeEventListener('languageChange', () => {
      this.translatePage();
    });

    this.isInitialized = false;
  }

  // 获取页面中所有的翻译键
  getAllTranslationKeys(): string[] {
    const keys: string[] = [];
    const elements = document.querySelectorAll('[data-i18n]');

    elements.forEach((element) => {
      const key = element.getAttribute('data-i18n');
      if (key && !keys.includes(key)) {
        keys.push(key);
      }
    });

    return keys;
  }

  // 验证页面翻译完整性
  validateTranslations(): {
    total: number;
    translated: number;
    missing: string[];
  } {
    const elements = document.querySelectorAll('[data-i18n]');
    const missing: string[] = [];
    let translated = 0;

    elements.forEach((element) => {
      const key = element.getAttribute('data-i18n');
      if (key) {
        const translation = i18n.t(key);
        if (translation === key) {
          // 翻译缺失
          missing.push(key);
        } else {
          translated++;
        }
      }
    });

    return {
      total: elements.length,
      translated,
      missing,
    };
  }
}

// 创建全局HTML翻译器实例
export const htmlTranslator = new HtmlTranslator();

// 导出便捷函数
export const translatePage = () => htmlTranslator.translatePage();
export const translateElement = (element: HTMLElement) =>
  htmlTranslator.translateElement(element);
export const translateElementById = (id: string) =>
  htmlTranslator.translateElementById(id);
export const translateElementsBySelector = (selector: string) =>
  htmlTranslator.translateElementsBySelector(selector);
