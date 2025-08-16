'use client';

import { getSupportedLanguages } from './config';
import { i18n } from './core';

// 翻译键验证结果类型
export interface ValidationResult {
  language: string;
  totalKeys: number;
  missingKeys: string[];
  extraKeys: string[];
  completeness: number;
  issues: ValidationIssue[];
}

// 验证问题类型
interface ValidationIssue {
  type: 'missing' | 'extra' | 'empty' | 'format' | 'interpolation';
  key: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

// 翻译统计类型
interface TranslationStats {
  totalLanguages: number;
  totalKeys: number;
  averageCompleteness: number;
  languageStats: Array<{
    language: string;
    completeness: number;
    missingCount: number;
    totalKeys: number;
  }>;
}

// 翻译管理器类
export class TranslationManager {
  private baseLanguage = 'zh-CN'; // 基准语言
  private cache: Map<string, any> = new Map();

  constructor() {
    this.init();
  }

  // 初始化翻译管理器
  private init(): void {
    // 可以在这里添加初始化逻辑
  }

  // 验证所有语言的翻译完整性
  async validateAllTranslations(): Promise<ValidationResult[]> {
    const supportedLanguages = getSupportedLanguages();
    const results: ValidationResult[] = [];

    // 获取基准语言的所有键
    const baseKeys = await this.getAllKeysForLanguage(this.baseLanguage);

    for (const language of supportedLanguages) {
      if (language === this.baseLanguage) continue;

      const result = await this.validateLanguage(language, baseKeys);
      results.push(result);
    }

    return results;
  }

  // 验证单个语言的翻译
  async validateLanguage(
    language: string,
    baseKeys?: string[]
  ): Promise<ValidationResult> {
    const keys =
      baseKeys || (await this.getAllKeysForLanguage(this.baseLanguage));
    const languageKeys = await this.getAllKeysForLanguage(language);

    const missingKeys = keys.filter((key) => !languageKeys.includes(key));
    const extraKeys = languageKeys.filter((key) => !keys.includes(key));
    const issues: ValidationIssue[] = [];

    // 检查缺失的键
    missingKeys.forEach((key) => {
      issues.push({
        type: 'missing',
        key,
        message: `Missing translation for key: ${key}`,
        severity: 'error',
      });
    });

    // 检查多余的键
    extraKeys.forEach((key) => {
      issues.push({
        type: 'extra',
        key,
        message: `Extra translation key: ${key}`,
        severity: 'warning',
      });
    });

    // 检查空值和格式问题
    for (const key of languageKeys) {
      const value = await this.getTranslationValue(language, key);

      if (!value || (typeof value === 'string' && value.trim() === '')) {
        issues.push({
          type: 'empty',
          key,
          message: `Empty translation for key: ${key}`,
          severity: 'error',
        });
      }

      // 检查插值格式
      if (typeof value === 'string' && value.includes('{{')) {
        const interpolationPattern = /\{\{([^}]+)\}\}/g;
        const matches = value.match(interpolationPattern);

        if (matches) {
          matches.forEach((match) => {
            const paramName = match.replace(/[{}]/g, '');
            if (!paramName.trim()) {
              issues.push({
                type: 'interpolation',
                key,
                message: `Invalid interpolation syntax in key: ${key}`,
                severity: 'warning',
              });
            }
          });
        }
      }
    }

    const completeness = Math.round(
      ((keys.length - missingKeys.length) / keys.length) * 100
    );

    return {
      language,
      totalKeys: keys.length,
      missingKeys,
      extraKeys,
      completeness,
      issues,
    };
  }

  // 获取指定语言的所有翻译键
  async getAllKeysForLanguage(language: string): Promise<string[]> {
    const cacheKey = `keys_${language}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // 预加载语言资源
      await i18n.preloadLanguage(language);

      // 获取所有可用的键
      const keys = i18n.getAvailableKeys(language);

      this.cache.set(cacheKey, keys);
      return keys;
    } catch (error) {
      console.error(`Failed to get keys for language ${language}:`, error);
      return [];
    }
  }

  // 获取指定键的翻译值
  async getTranslationValue(language: string, key: string): Promise<any> {
    try {
      await i18n.preloadLanguage(language);
      return i18n.t(key, undefined, language);
    } catch (error) {
      console.error(
        `Failed to get translation value for ${language}:${key}:`,
        error
      );
      return null;
    }
  }

  // 生成翻译统计报告
  async generateTranslationStats(): Promise<TranslationStats> {
    const supportedLanguages = getSupportedLanguages();
    const baseKeys = await this.getAllKeysForLanguage(this.baseLanguage);
    const languageStats: TranslationStats['languageStats'] = [];
    let totalCompleteness = 0;

    for (const language of supportedLanguages) {
      if (language === this.baseLanguage) {
        languageStats.push({
          language,
          completeness: 100,
          missingCount: 0,
          totalKeys: baseKeys.length,
        });
        totalCompleteness += 100;
        continue;
      }

      const validation = await this.validateLanguage(language, baseKeys);
      languageStats.push({
        language,
        completeness: validation.completeness,
        missingCount: validation.missingKeys.length,
        totalKeys: validation.totalKeys,
      });
      totalCompleteness += validation.completeness;
    }

    return {
      totalLanguages: supportedLanguages.length,
      totalKeys: baseKeys.length,
      averageCompleteness: Math.round(
        totalCompleteness / supportedLanguages.length
      ),
      languageStats,
    };
  }

  // 查找缺失的翻译
  async findMissingTranslations(
    targetLanguage?: string
  ): Promise<Record<string, string[]>> {
    const supportedLanguages = targetLanguage
      ? [targetLanguage]
      : getSupportedLanguages();
    const baseKeys = await this.getAllKeysForLanguage(this.baseLanguage);
    const missingTranslations: Record<string, string[]> = {};

    for (const language of supportedLanguages) {
      if (language === this.baseLanguage) continue;

      const languageKeys = await this.getAllKeysForLanguage(language);
      const missing = baseKeys.filter((key) => !languageKeys.includes(key));

      if (missing.length > 0) {
        missingTranslations[language] = missing;
      }
    }

    return missingTranslations;
  }

  // 检查翻译键的使用情况
  async checkKeyUsage(searchPath: string = 'app'): Promise<{
    usedKeys: string[];
    unusedKeys: string[];
    undefinedKeys: string[];
  }> {
    // 这个功能需要文件系统访问，在客户端环境中可能受限
    // 可以通过服务端API实现
    console.warn('Key usage checking requires server-side implementation');

    return {
      usedKeys: [],
      unusedKeys: [],
      undefinedKeys: [],
    };
  }

  // 导出翻译数据
  async exportTranslations(language?: string): Promise<Record<string, any>> {
    const languages = language ? [language] : getSupportedLanguages();
    const exportData: Record<string, any> = {};

    for (const lang of languages) {
      try {
        await i18n.preloadLanguage(lang);
        const keys = await this.getAllKeysForLanguage(lang);
        const translations: Record<string, any> = {};

        for (const key of keys) {
          const value = await this.getTranslationValue(lang, key);
          this.setNestedValue(translations, key, value);
        }

        exportData[lang] = translations;
      } catch (error) {
        console.error(`Failed to export translations for ${lang}:`, error);
      }
    }

    return exportData;
  }

  // 设置嵌套对象的值
  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }

    current[keys[keys.length - 1]] = value;
  }

  // 清除缓存
  clearCache(): void {
    this.cache.clear();
  }

  // 获取翻译版本信息
  getTranslationVersion(): string {
    // 可以基于文件修改时间或版本号生成
    return new Date().toISOString().split('T')[0]; // 简单的日期版本
  }

  // 比较两个语言的翻译差异
  async compareLanguages(
    lang1: string,
    lang2: string
  ): Promise<{
    common: string[];
    onlyInLang1: string[];
    onlyInLang2: string[];
    different: Array<{
      key: string;
      value1: any;
      value2: any;
    }>;
  }> {
    const keys1 = await this.getAllKeysForLanguage(lang1);
    const keys2 = await this.getAllKeysForLanguage(lang2);

    const common = keys1.filter((key) => keys2.includes(key));
    const onlyInLang1 = keys1.filter((key) => !keys2.includes(key));
    const onlyInLang2 = keys2.filter((key) => !keys1.includes(key));
    const different: Array<{ key: string; value1: any; value2: any }> = [];

    for (const key of common) {
      const value1 = await this.getTranslationValue(lang1, key);
      const value2 = await this.getTranslationValue(lang2, key);

      if (value1 !== value2) {
        different.push({ key, value1, value2 });
      }
    }

    return {
      common,
      onlyInLang1,
      onlyInLang2,
      different,
    };
  }

  // 生成翻译报告
  async generateReport(): Promise<string> {
    const stats = await this.generateTranslationStats();
    const validations = await this.validateAllTranslations();

    let report = `# Translation Report\n\n`;
    report += `Generated: ${new Date().toISOString()}\n\n`;

    report += `## Overview\n`;
    report += `- Total Languages: ${stats.totalLanguages}\n`;
    report += `- Total Keys: ${stats.totalKeys}\n`;
    report += `- Average Completeness: ${stats.averageCompleteness}%\n\n`;

    report += `## Language Statistics\n`;
    stats.languageStats.forEach((lang) => {
      report += `- **${lang.language}**: ${lang.completeness}% (${lang.missingCount} missing)\n`;
    });

    report += `\n## Validation Issues\n`;
    validations.forEach((validation) => {
      if (validation.issues.length > 0) {
        report += `\n### ${validation.language}\n`;
        validation.issues.forEach((issue) => {
          report += `- [${issue.severity.toUpperCase()}] ${issue.message}\n`;
        });
      }
    });

    return report;
  }
}

// 创建全局翻译管理器实例
export const translationManager = new TranslationManager();

// 导出便捷函数
export const validateTranslations = () =>
  translationManager.validateAllTranslations();
export const getTranslationStats = () =>
  translationManager.generateTranslationStats();
export const findMissingTranslations = (language?: string) =>
  translationManager.findMissingTranslations(language);
export const generateTranslationReport = () =>
  translationManager.generateReport();
