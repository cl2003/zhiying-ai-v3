import { NextRequest, NextResponse } from 'next/server';
import { translationTaskManager } from '@/lib/services/translation-task-manager';
import { webSocketManager } from '@/lib/services/websocket-manager';
import { createApiResponse } from '@/lib/api/response';
import { logApiRequest } from '@/lib/api/logger';

// 获取任务统计信息
export async function GET(request: NextRequest) {
  try {
    await logApiRequest(request, 'get-task-stats');

    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const visitorId = url.searchParams.get('visitorId');
    const timeRange = url.searchParams.get('timeRange') || '24h'; // 24h, 7d, 30d

    // 获取基础统计信息
    const basicStats = translationTaskManager.getStatistics();
    const queueStatus = translationTaskManager.getQueueStatus();
    const wsStats = webSocketManager.getStats();

    // 获取用户或访客的任务
    let userTasks: any[] = [];
    if (userId) {
      userTasks = translationTaskManager.getUserTasks(userId);
    } else if (visitorId) {
      userTasks = translationTaskManager.getVisitorTasks(visitorId);
    }

    // 计算时间范围
    const now = new Date();
    const timeRangeMs = getTimeRangeMs(timeRange);
    const startTime = new Date(now.getTime() - timeRangeMs);

    // 过滤时间范围内的任务
    const recentTasks = userTasks.filter((task) => task.createdAt >= startTime);

    // 计算用户/访客统计
    const userStats = {
      total: userTasks.length,
      recent: recentTasks.length,
      completed: userTasks.filter((task) => task.status === 'completed').length,
      failed: userTasks.filter((task) => task.status === 'failed').length,
      processing: userTasks.filter((task) => task.status === 'processing')
        .length,
      pending: userTasks.filter((task) => task.status === 'pending').length,
    };

    // 计算成功率
    const totalProcessed = userStats.completed + userStats.failed;
    const successRate =
      totalProcessed > 0 ? (userStats.completed / totalProcessed) * 100 : 0;

    // 计算平均处理时间
    const completedTasks = userTasks.filter(
      (task) =>
        task.status === 'completed' && task.startedAt && task.completedAt
    );
    const avgProcessingTime =
      completedTasks.length > 0
        ? completedTasks.reduce((sum, task) => {
            return (
              sum + (task.completedAt!.getTime() - task.startedAt!.getTime())
            );
          }, 0) / completedTasks.length
        : 0;

    // 按类型统计
    const tasksByType = {
      text: userTasks.filter((task) => task.type === 'text').length,
      document: userTasks.filter((task) => task.type === 'document').length,
    };

    // 按语言对统计
    const languagePairs: Record<string, number> = {};
    userTasks.forEach((task) => {
      const pair = `${task.input.sourceLanguage}-${task.input.targetLanguage}`;
      languagePairs[pair] = (languagePairs[pair] || 0) + 1;
    });

    // 最近活动
    const recentActivity = recentTasks
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 10)
      .map((task) => ({
        id: task.id,
        type: task.type,
        status: task.status,
        sourceLanguage: task.input.sourceLanguage,
        targetLanguage: task.input.targetLanguage,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      }));

    return createApiResponse({
      success: true,
      data: {
        // 系统整体统计
        system: {
          ...basicStats,
          queue: {
            pending: queueStatus.pending.length,
            processing: queueStatus.processing.length,
            completed: queueStatus.completed.length,
            failed: queueStatus.failed.length,
          },
          websocket: wsStats,
        },

        // 用户/访客统计
        user: {
          ...userStats,
          successRate: Math.round(successRate * 100) / 100,
          avgProcessingTime: Math.round(avgProcessingTime),
          tasksByType,
          languagePairs,
        },

        // 时间范围统计
        timeRange: {
          range: timeRange,
          startTime,
          endTime: now,
          recentTasks: recentTasks.length,
        },

        // 最近活动
        recentActivity,
      },
    });
  } catch (error) {
    console.error('Get task stats error:', error);

    return createApiResponse(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to get task statistics',
        code: 'GET_STATS_ERROR',
      },
      500
    );
  }
}

// 获取时间范围的毫秒数
function getTimeRangeMs(timeRange: string): number {
  switch (timeRange) {
    case '1h':
      return 60 * 60 * 1000;
    case '24h':
      return 24 * 60 * 60 * 1000;
    case '7d':
      return 7 * 24 * 60 * 60 * 1000;
    case '30d':
      return 30 * 24 * 60 * 60 * 1000;
    default:
      return 24 * 60 * 60 * 1000; // 默认24小时
  }
}
