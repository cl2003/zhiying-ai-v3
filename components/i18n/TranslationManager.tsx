'use client';

import React, { useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n/hooks';
import {
  translationManager,
  type ValidationResult,
} from '@/lib/i18n/translation-manager';
import { versionManager } from '@/lib/i18n/version-manager';
import { cacheManager } from '@/lib/i18n/cache-manager';
import { getSupportedLanguages, getLanguageConfig } from '@/lib/i18n/config';

interface TranslationManagerProps {
  className?: string;
}

export default function TranslationManager({
  className = '',
}: TranslationManagerProps) {
  const { t, currentLanguage } = useI18n();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'validation' | 'cache' | 'versions'
  >('overview');
  const [validationResults, setValidationResults] = useState<
    ValidationResult[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);

  // 加载统计数据
  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const translationStats =
        await translationManager.generateTranslationStats();
      const cacheStats = cacheManager.getStats();

      setStats({
        translation: translationStats,
        cache: cacheStats,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const runValidation = async () => {
    setIsLoading(true);
    try {
      const results = await translationManager.validateAllTranslations();
      setValidationResults(results);
    } catch (error) {
      console.error('Failed to run validation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearCache = () => {
    cacheManager.clear();
    loadStats();
  };

  const generateReport = async () => {
    try {
      const report = await translationManager.generateReport();

      // 创建下载链接
      const blob = new Blob([report], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `translation-report-${new Date().toISOString().split('T')[0]}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate report:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: '概览', icon: '📊' },
    { id: 'validation', label: '验证', icon: '✅' },
    { id: 'cache', label: '缓存', icon: '💾' },
    { id: 'versions', label: '版本', icon: '🔄' },
  ];

  return (
    <div className={`rounded-lg border bg-white shadow-sm ${className}`}>
      {/* 标签页导航 */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                border-b-2 px-1 py-4 text-sm font-medium transition-colors
                ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }
              `}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-6">
        {/* 概览标签页 */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                翻译系统概览
              </h3>
              <div className="flex space-x-3">
                <button
                  onClick={loadStats}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200"
                >
                  刷新数据
                </button>
                <button
                  onClick={generateReport}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
                >
                  生成报告
                </button>
              </div>
            </div>

            {stats && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* 翻译统计 */}
                <div className="rounded-lg bg-blue-50 p-4">
                  <h4 className="mb-3 font-medium text-blue-900">翻译统计</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">支持语言:</span>
                      <span className="font-medium">
                        {stats.translation.totalLanguages}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">翻译键总数:</span>
                      <span className="font-medium">
                        {stats.translation.totalKeys}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">平均完整度:</span>
                      <span className="font-medium">
                        {stats.translation.averageCompleteness}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* 缓存统计 */}
                <div className="rounded-lg bg-green-50 p-4">
                  <h4 className="mb-3 font-medium text-green-900">缓存统计</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-green-700">缓存项数:</span>
                      <span className="font-medium">
                        {stats.cache.totalItems}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-700">缓存大小:</span>
                      <span className="font-medium">
                        {Math.round(stats.cache.totalSize / 1024)} KB
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-700">命中率:</span>
                      <span className="font-medium">
                        {stats.cache.hitRate}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* 当前语言信息 */}
                <div className="rounded-lg bg-purple-50 p-4">
                  <h4 className="mb-3 font-medium text-purple-900">当前语言</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-purple-700">语言代码:</span>
                      <span className="font-medium">{currentLanguage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-700">语言名称:</span>
                      <span className="font-medium">
                        {getLanguageConfig(currentLanguage)?.nativeName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-700">文本方向:</span>
                      <span className="font-medium">
                        {getLanguageConfig(
                          currentLanguage
                        )?.direction.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 语言完整度列表 */}
            {stats && (
              <div>
                <h4 className="mb-4 font-medium text-gray-900">语言完整度</h4>
                <div className="space-y-3">
                  {stats.translation.languageStats.map((lang: any) => (
                    <div
                      key={lang.language}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">
                          {getLanguageConfig(lang.language)?.flag}
                        </span>
                        <div>
                          <div className="font-medium text-gray-900">
                            {getLanguageConfig(lang.language)?.nativeName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {lang.language}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {lang.completeness}%
                          </div>
                          <div className="text-xs text-gray-500">
                            {lang.missingCount} 缺失
                          </div>
                        </div>
                        <div className="h-2 w-20 rounded-full bg-gray-200">
                          <div
                            className="h-2 rounded-full bg-indigo-600"
                            style={{ width: `${lang.completeness}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 验证标签页 */}
        {activeTab === 'validation' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">翻译验证</h3>
              <button
                onClick={runValidation}
                disabled={isLoading}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isLoading ? '验证中...' : '运行验证'}
              </button>
            </div>

            {validationResults.length > 0 && (
              <div className="space-y-4">
                {validationResults.map((result) => (
                  <div key={result.language} className="rounded-lg border p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">
                          {getLanguageConfig(result.language)?.flag}
                        </span>
                        <span className="font-medium">
                          {getLanguageConfig(result.language)?.nativeName}
                        </span>
                        <span className="text-sm text-gray-500">
                          ({result.language})
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            result.completeness >= 90
                              ? 'bg-green-100 text-green-800'
                              : result.completeness >= 70
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {result.completeness}% 完整
                        </span>
                      </div>
                    </div>

                    {result.issues.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="text-sm font-medium text-gray-700">
                          问题列表:
                        </h5>
                        <div className="max-h-40 space-y-1 overflow-y-auto">
                          {result.issues.map((issue, index) => (
                            <div
                              key={index}
                              className={`rounded p-2 text-xs ${
                                issue.severity === 'error'
                                  ? 'bg-red-50 text-red-700'
                                  : issue.severity === 'warning'
                                    ? 'bg-yellow-50 text-yellow-700'
                                    : 'bg-blue-50 text-blue-700'
                              }`}
                            >
                              <span className="font-medium">
                                [{issue.type.toUpperCase()}]
                              </span>{' '}
                              {issue.message}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 缓存标签页 */}
        {activeTab === 'cache' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">缓存管理</h3>
              <button
                onClick={clearCache}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
              >
                清空缓存
              </button>
            </div>

            {stats && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">缓存统计</h4>
                  <div className="space-y-3 rounded-lg bg-gray-50 p-4">
                    <div className="flex justify-between">
                      <span>缓存项数:</span>
                      <span className="font-medium">
                        {stats.cache.totalItems}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>总大小:</span>
                      <span className="font-medium">
                        {Math.round(stats.cache.totalSize / 1024)} KB
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>命中率:</span>
                      <span className="font-medium text-green-600">
                        {stats.cache.hitRate}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>未命中率:</span>
                      <span className="font-medium text-red-600">
                        {stats.cache.missRate}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">缓存键列表</h4>
                  <div className="max-h-60 overflow-y-auto rounded-lg bg-gray-50 p-4">
                    <div className="space-y-1 text-sm">
                      {cacheManager.getKeys().map((key) => (
                        <div
                          key={key}
                          className="flex items-center justify-between py-1"
                        >
                          <span className="font-mono text-xs">{key}</span>
                          <button
                            onClick={() => {
                              const [language] = key.split(':');
                              cacheManager.delete(language);
                              loadStats();
                            }}
                            className="text-xs text-red-600 hover:text-red-800"
                          >
                            删除
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 版本标签页 */}
        {activeTab === 'versions' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">版本管理</h3>
            </div>

            <div className="py-8 text-center text-gray-500">
              <div className="mb-4 text-4xl">🔄</div>
              <p>版本管理功能正在开发中...</p>
              <p className="mt-2 text-sm">
                将支持翻译版本历史、回滚和变更日志功能
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
