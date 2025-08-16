'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useI18n } from '@/lib/i18n/hooks';
import { useAuth } from '@/stores/auth';
import {
  translationTaskManager,
  type TranslationTask,
} from '@/lib/services/translation-task-manager';

interface TranslationHistoryProps {
  onSelectTask?: (task: TranslationTask) => void;
  onDeleteTask?: (taskId: string) => void;
  className?: string;
}

interface HistoryFilter {
  status: 'all' | 'completed' | 'failed' | 'processing';
  type: 'all' | 'text' | 'document';
  timeRange: '24h' | '7d' | '30d' | 'all';
  searchQuery: string;
}

export function TranslationHistory({
  onSelectTask,
  onDeleteTask,
  className = '',
}: TranslationHistoryProps) {
  const { t } = useI18n();
  const { user, visitorId } = useAuth();
  const [tasks, setTasks] = useState<TranslationTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<HistoryFilter>({
    status: 'all',
    type: 'all',
    timeRange: '30d',
    searchQuery: '',
  });
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  // 获取语言名称
  const getLanguageName = useCallback((code: string) => {
    const languages: Record<string, string> = {
      'zh-CN': '中文（简体）',
      'zh-TW': '中文（繁体）',
      en: 'English',
      ja: '日本語',
      ko: '한국어',
      es: 'Español',
      fr: 'Français',
      de: 'Deutsch',
      pt: 'Português',
      ru: 'Русский',
      ar: 'العربية',
      hi: 'हिन्दी',
      th: 'ไทย',
    };
    return languages[code] || code;
  }, []);

  // 获取任务列表
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      let allTasks: TranslationTask[] = [];

      if (user?.id) {
        allTasks = translationTaskManager.getUserTasks(user.id);
      } else if (visitorId) {
        allTasks = translationTaskManager.getVisitorTasks(visitorId);
      }

      // 应用过滤器
      let filteredTasks = allTasks;

      // 状态过滤
      if (filter.status !== 'all') {
        filteredTasks = filteredTasks.filter(
          (task) => task.status === filter.status
        );
      }

      // 类型过滤
      if (filter.type !== 'all') {
        filteredTasks = filteredTasks.filter(
          (task) => task.type === filter.type
        );
      }

      // 时间范围过滤
      if (filter.timeRange !== 'all') {
        const now = new Date();
        const timeRangeMs = getTimeRangeMs(filter.timeRange);
        const startTime = new Date(now.getTime() - timeRangeMs);
        filteredTasks = filteredTasks.filter(
          (task) => task.createdAt >= startTime
        );
      }

      // 搜索过滤
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter((task) => {
          const searchText = [
            task.input.text || '',
            task.input.fileName || '',
            getLanguageName(task.input.sourceLanguage),
            getLanguageName(task.input.targetLanguage),
          ]
            .join(' ')
            .toLowerCase();
          return searchText.includes(query);
        });
      }

      // 按创建时间排序（最新的在前）
      filteredTasks.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );

      setTasks(filteredTasks);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id, visitorId, filter, getLanguageName]);

  // 获取时间范围毫秒数
  const getTimeRangeMs = (timeRange: string): number => {
    switch (timeRange) {
      case '24h':
        return 24 * 60 * 60 * 1000;
      case '7d':
        return 7 * 24 * 60 * 60 * 1000;
      case '30d':
        return 30 * 24 * 60 * 60 * 1000;
      default:
        return Infinity;
    }
  };

  // 格式化时间
  const formatTime = useCallback((date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  }, []);

  // 获取状态显示
  const getStatusDisplay = useCallback((status: string) => {
    const statusMap = {
      pending: { text: '等待中', color: 'text-yellow-600 bg-yellow-100' },
      processing: { text: '处理中', color: 'text-blue-600 bg-blue-100' },
      completed: { text: '已完成', color: 'text-green-600 bg-green-100' },
      failed: { text: '失败', color: 'text-red-600 bg-red-100' },
      cancelled: { text: '已取消', color: 'text-gray-600 bg-gray-100' },
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.pending;
  }, []);

  // 处理任务选择
  const handleTaskSelect = useCallback(
    (task: TranslationTask) => {
      onSelectTask?.(task);
    },
    [onSelectTask]
  );

  // 处理批量选择
  const handleBatchSelect = useCallback((taskId: string, selected: boolean) => {
    setSelectedTasks((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(taskId);
      } else {
        newSet.delete(taskId);
      }
      return newSet;
    });
  }, []);

  // 处理全选
  const handleSelectAll = useCallback(
    (selected: boolean) => {
      if (selected) {
        setSelectedTasks(new Set(tasks.map((task) => task.id)));
      } else {
        setSelectedTasks(new Set());
      }
    },
    [tasks]
  );

  // 处理批量删除
  const handleBatchDelete = useCallback(async () => {
    if (selectedTasks.size === 0) return;

    const confirmed = window.confirm(
      `确定要删除选中的 ${selectedTasks.size} 个任务吗？`
    );
    if (!confirmed) return;

    const taskIds = Array.from(selectedTasks);
    for (const taskId of taskIds) {
      try {
        await onDeleteTask?.(taskId);
      } catch (error) {
        console.error(`Failed to delete task ${taskId}:`, error);
      }
    }

    setSelectedTasks(new Set());
    fetchTasks();
  }, [selectedTasks, onDeleteTask, fetchTasks]);

  // 重试任务
  const handleRetryTask = useCallback(
    async (taskId: string) => {
      try {
        await translationTaskManager.retryTask(taskId);
        fetchTasks();
      } catch (error) {
        console.error('Failed to retry task:', error);
      }
    },
    [fetchTasks]
  );

  // 取消任务
  const handleCancelTask = useCallback(
    async (taskId: string) => {
      try {
        await translationTaskManager.cancelTask(taskId);
        fetchTasks();
      } catch (error) {
        console.error('Failed to cancel task:', error);
      }
    },
    [fetchTasks]
  );

  // 初始加载和过滤器变化时重新获取数据
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className={`rounded-2xl bg-white p-6 shadow-sm ${className}`}>
      {/* 头部 */}
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">翻译历史</h3>
        <button
          onClick={fetchTasks}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <svg
            className="mr-1 inline h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          刷新
        </button>
      </div>

      {/* 过滤器 */}
      <div className="mb-6 space-y-4">
        {/* 搜索框 */}
        <div className="relative">
          <input
            type="text"
            placeholder="搜索翻译记录..."
            value={filter.searchQuery}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, searchQuery: e.target.value }))
            }
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
          />
          <svg
            className="absolute left-3 top-2.5 h-4 w-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* 过滤选项 */}
        <div className="flex flex-wrap gap-4">
          {/* 状态过滤 */}
          <select
            value={filter.status}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, status: e.target.value as any }))
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="all">所有状态</option>
            <option value="completed">已完成</option>
            <option value="processing">处理中</option>
            <option value="failed">失败</option>
          </select>

          {/* 类型过滤 */}
          <select
            value={filter.type}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, type: e.target.value as any }))
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="all">所有类型</option>
            <option value="text">文本翻译</option>
            <option value="document">文档翻译</option>
          </select>

          {/* 时间范围过滤 */}
          <select
            value={filter.timeRange}
            onChange={(e) =>
              setFilter((prev) => ({
                ...prev,
                timeRange: e.target.value as any,
              }))
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="24h">最近24小时</option>
            <option value="7d">最近7天</option>
            <option value="30d">最近30天</option>
            <option value="all">全部时间</option>
          </select>
        </div>
      </div>

      {/* 批量操作 */}
      {selectedTasks.size > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 p-3">
          <span className="text-sm text-blue-700">
            已选择 {selectedTasks.size} 个任务
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleBatchDelete}
              className="rounded-md bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
            >
              批量删除
            </button>
            <button
              onClick={() => setSelectedTasks(new Set())}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
            >
              取消选择
            </button>
          </div>
        </div>
      )}

      {/* 任务列表 */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-8 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="mt-2 text-sm text-gray-500">暂无翻译记录</p>
          </div>
        ) : (
          <>
            {/* 全选选项 */}
            <div className="flex items-center space-x-3 border-b border-gray-200 pb-3">
              <input
                type="checkbox"
                checked={
                  selectedTasks.size === tasks.length && tasks.length > 0
                }
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">全选</span>
            </div>

            {/* 任务项 */}
            {tasks.map((task) => {
              const statusDisplay = getStatusDisplay(task.status);
              return (
                <div
                  key={task.id}
                  className="flex items-center space-x-4 rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
                >
                  {/* 选择框 */}
                  <input
                    type="checkbox"
                    checked={selectedTasks.has(task.id)}
                    onChange={(e) =>
                      handleBatchSelect(task.id, e.target.checked)
                    }
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />

                  {/* 任务信息 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-3">
                      {/* 类型图标 */}
                      <div className="flex-shrink-0">
                        {task.type === 'text' ? (
                          <svg
                            className="h-5 w-5 text-blue-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="h-5 w-5 text-green-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>

                      {/* 内容预览 */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {task.input.fileName ||
                            task.input.text?.substring(0, 50) + '...' ||
                            '未知内容'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {getLanguageName(task.input.sourceLanguage)} →{' '}
                          {getLanguageName(task.input.targetLanguage)}
                        </p>
                      </div>

                      {/* 状态标签 */}
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusDisplay.color}`}
                      >
                        {statusDisplay.text}
                      </span>

                      {/* 时间 */}
                      <span className="text-xs text-gray-500">
                        {formatTime(task.createdAt)}
                      </span>
                    </div>

                    {/* 进度条（处理中的任务） */}
                    {task.status === 'processing' && (
                      <div className="mt-2">
                        <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-blue-500 transition-all duration-300"
                            style={{ width: `${task.progress}%` }}
                          ></div>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          {task.progress}% 完成
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center space-x-2">
                    {task.status === 'completed' && (
                      <button
                        onClick={() => handleTaskSelect(task)}
                        className="rounded-md bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                      >
                        查看
                      </button>
                    )}
                    {task.status === 'failed' && (
                      <button
                        onClick={() => handleRetryTask(task.id)}
                        className="rounded-md bg-yellow-600 px-3 py-1 text-xs text-white hover:bg-yellow-700"
                      >
                        重试
                      </button>
                    )}
                    {task.status === 'processing' && (
                      <button
                        onClick={() => handleCancelTask(task.id)}
                        className="rounded-md bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700"
                      >
                        取消
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteTask?.(task.id)}
                      className="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-50"
                    >
                      删除
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* 分页（如果需要） */}
      {tasks.length > 0 && (
        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
          <p className="text-sm text-gray-700">共 {tasks.length} 条记录</p>
          <div className="flex items-center space-x-2">
            <button className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
              上一页
            </button>
            <button className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
              下一页
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
