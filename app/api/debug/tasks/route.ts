import { NextRequest, NextResponse } from 'next/server';
import { translationTaskManager } from '@/lib/services/translation-task-manager';

export async function GET(request: NextRequest) {
  try {
    // 获取所有任务的统计信息
    const stats = translationTaskManager.getStatistics();

    // 获取队列状态
    const queueStatus = translationTaskManager.getQueueStatus();

    // 获取所有任务（限制前10个用于调试）
    const allTasks = Array.from(
      (translationTaskManager as any).tasks.values()
    ).slice(0, 10);

    return NextResponse.json({
      success: true,
      data: {
        statistics: stats,
        queueStatus: {
          pending: queueStatus.pending.length,
          processing: queueStatus.processing.length,
          completed: queueStatus.completed.length,
          failed: queueStatus.failed.length,
        },
        recentTasks: allTasks.map((task: any) => ({
          id: task.id,
          status: task.status,
          type: task.type,
          progress: task.progress,
          createdAt: task.createdAt,
          completedAt: task.completedAt,
        })),
      },
    });
  } catch (error) {
    console.error('Debug API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get debug info',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
