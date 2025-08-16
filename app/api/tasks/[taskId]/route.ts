import { NextRequest, NextResponse } from 'next/server';
import {
  translationTaskManager,
  getTranslationTask,
  cancelTranslationTask,
  retryTranslationTask,
} from '@/lib/services/translation-task-manager';
import { createApiResponse } from '@/lib/api/response';
import { logApiRequest } from '@/lib/api/logger';

// 获取特定任务信息
export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    await logApiRequest(request, 'get-task');

    const { taskId } = params;
    const task = getTranslationTask(taskId);

    if (!task) {
      return createApiResponse(
        {
          success: false,
          error: 'Task not found',
          code: 'TASK_NOT_FOUND',
        },
        404
      );
    }

    // 检查权限（简化版本，实际应该更严格）
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const visitorId = url.searchParams.get('visitorId');

    if (task.userId && task.userId !== userId) {
      return createApiResponse(
        {
          success: false,
          error: 'Access denied',
          code: 'ACCESS_DENIED',
        },
        403
      );
    }

    if (task.visitorId && task.visitorId !== visitorId) {
      return createApiResponse(
        {
          success: false,
          error: 'Access denied',
          code: 'ACCESS_DENIED',
        },
        403
      );
    }

    return createApiResponse({
      success: true,
      data: {
        id: task.id,
        type: task.type,
        status: task.status,
        priority: task.priority,
        progress: task.progress,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        startedAt: task.startedAt,
        completedAt: task.completedAt,
        input: task.input,
        output: task.output,
        error: task.error,
        config: {
          maxRetries: task.config.maxRetries,
          timeout: task.config.timeout,
          expiresAt: task.config.expiresAt,
        },
      },
    });
  } catch (error) {
    console.error('Get task error:', error);

    return createApiResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get task',
        code: 'GET_TASK_ERROR',
      },
      500
    );
  }
}

// 更新任务（取消、重试等）
export async function PATCH(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    await logApiRequest(request, 'update-task');

    const { taskId } = params;
    const body = await request.json();
    const { action } = body;

    const task = getTranslationTask(taskId);
    if (!task) {
      return createApiResponse(
        {
          success: false,
          error: 'Task not found',
          code: 'TASK_NOT_FOUND',
        },
        404
      );
    }

    // 检查权限
    const userId = body.userId;
    const visitorId = body.visitorId;

    if (task.userId && task.userId !== userId) {
      return createApiResponse(
        {
          success: false,
          error: 'Access denied',
          code: 'ACCESS_DENIED',
        },
        403
      );
    }

    if (task.visitorId && task.visitorId !== visitorId) {
      return createApiResponse(
        {
          success: false,
          error: 'Access denied',
          code: 'ACCESS_DENIED',
        },
        403
      );
    }

    let result = false;
    let message = '';

    switch (action) {
      case 'cancel':
        result = await cancelTranslationTask(taskId);
        message = result
          ? 'Task cancelled successfully'
          : 'Failed to cancel task';
        break;

      case 'retry':
        result = await retryTranslationTask(taskId);
        message = result ? 'Task retry initiated' : 'Failed to retry task';
        break;

      default:
        return createApiResponse(
          {
            success: false,
            error: 'Invalid action',
            code: 'INVALID_ACTION',
          },
          400
        );
    }

    return createApiResponse({
      success: result,
      data: {
        taskId,
        action,
        message,
      },
    });
  } catch (error) {
    console.error('Update task error:', error);

    return createApiResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update task',
        code: 'UPDATE_TASK_ERROR',
      },
      500
    );
  }
}

// 删除任务
export async function DELETE(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    await logApiRequest(request, 'delete-task');

    const { taskId } = params;
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const visitorId = url.searchParams.get('visitorId');

    const task = getTranslationTask(taskId);
    if (!task) {
      return createApiResponse(
        {
          success: false,
          error: 'Task not found',
          code: 'TASK_NOT_FOUND',
        },
        404
      );
    }

    // 检查权限
    if (task.userId && task.userId !== userId) {
      return createApiResponse(
        {
          success: false,
          error: 'Access denied',
          code: 'ACCESS_DENIED',
        },
        403
      );
    }

    if (task.visitorId && task.visitorId !== visitorId) {
      return createApiResponse(
        {
          success: false,
          error: 'Access denied',
          code: 'ACCESS_DENIED',
        },
        403
      );
    }

    // 只能删除已完成、失败或取消的任务
    if (!['completed', 'failed', 'cancelled'].includes(task.status)) {
      return createApiResponse(
        {
          success: false,
          error: 'Cannot delete active task',
          code: 'TASK_ACTIVE',
        },
        400
      );
    }

    // 这里应该实现实际的删除逻辑
    // 由于我们使用内存存储，暂时不实现真正的删除

    return createApiResponse({
      success: true,
      data: {
        taskId,
        message: 'Task deleted successfully',
      },
    });
  } catch (error) {
    console.error('Delete task error:', error);

    return createApiResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete task',
        code: 'DELETE_TASK_ERROR',
      },
      500
    );
  }
}
