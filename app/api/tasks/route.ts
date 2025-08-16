import { NextRequest, NextResponse } from 'next/server';
import {
  translationTaskManager,
  createTranslationTask,
  type TranslationTask,
} from '@/lib/services/translation-task-manager';
import { createApiResponse } from '@/lib/api/response';
import { logApiRequest } from '@/lib/api/logger';

// 创建翻译任务
export async function POST(request: NextRequest) {
  try {
    await logApiRequest(request, 'create-task');

    const body = await request.json();

    // 验证请求参数
    const validation = validateTaskCreationRequest(body);
    if (!validation.isValid) {
      return createApiResponse(
        {
          success: false,
          error: validation.error,
          code: 'INVALID_REQUEST',
        },
        400
      );
    }

    // 创建任务
    const taskId = await createTranslationTask(body.input, {
      userId: body.userId,
      visitorId: body.visitorId,
      priority: body.priority || 'normal',
      maxRetries: body.maxRetries || 3,
      timeout: body.timeout || 300000,
      expiresIn: body.expiresIn || 3600000,
    });

    return createApiResponse({
      success: true,
      data: {
        taskId,
        message: 'Task created successfully',
      },
    });
  } catch (error) {
    console.error('Task creation error:', error);

    return createApiResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create task',
        code: 'TASK_CREATION_ERROR',
      },
      500
    );
  }
}

// 获取任务列表
export async function GET(request: NextRequest) {
  try {
    await logApiRequest(request, 'get-tasks');

    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const visitorId = url.searchParams.get('visitorId');
    const status = url.searchParams.get('status');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let tasks: TranslationTask[] = [];

    if (userId) {
      tasks = translationTaskManager.getUserTasks(userId);
    } else if (visitorId) {
      tasks = translationTaskManager.getVisitorTasks(visitorId);
    } else {
      return createApiResponse(
        {
          success: false,
          error: 'Either userId or visitorId is required',
          code: 'MISSING_IDENTIFIER',
        },
        400
      );
    }

    // 按状态过滤
    if (status) {
      tasks = tasks.filter((task) => task.status === status);
    }

    // 排序（最新的在前）
    tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // 分页
    const paginatedTasks = tasks.slice(offset, offset + limit);

    // 返回简化的任务信息
    const simplifiedTasks = paginatedTasks.map((task) => ({
      id: task.id,
      type: task.type,
      status: task.status,
      priority: task.priority,
      progress: task.progress,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      startedAt: task.startedAt,
      completedAt: task.completedAt,
      input: {
        sourceLanguage: task.input.sourceLanguage,
        targetLanguage: task.input.targetLanguage,
        documentType: task.input.documentType,
        fileName: task.input.fileName,
      },
      error: task.error
        ? {
            code: task.error.code,
            message: task.error.message,
            retryCount: task.error.retryCount,
          }
        : undefined,
    }));

    return createApiResponse({
      success: true,
      data: {
        tasks: simplifiedTasks,
        pagination: {
          total: tasks.length,
          limit,
          offset,
          hasMore: offset + limit < tasks.length,
        },
      },
    });
  } catch (error) {
    console.error('Get tasks error:', error);

    return createApiResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get tasks',
        code: 'GET_TASKS_ERROR',
      },
      500
    );
  }
}

// 验证任务创建请求
function validateTaskCreationRequest(body: any): {
  isValid: boolean;
  error?: string;
} {
  if (!body.input) {
    return { isValid: false, error: 'Input is required' };
  }

  const { input } = body;

  if (!input.sourceLanguage || !input.targetLanguage) {
    return {
      isValid: false,
      error: 'Source and target languages are required',
    };
  }

  if (!input.text && !input.fileUrl) {
    return { isValid: false, error: 'Either text or fileUrl is required' };
  }

  if (input.text && typeof input.text !== 'string') {
    return { isValid: false, error: 'Text must be a string' };
  }

  if (input.text && input.text.length > 50000) {
    return { isValid: false, error: 'Text is too long (max 50000 characters)' };
  }

  if (input.fileUrl && typeof input.fileUrl !== 'string') {
    return { isValid: false, error: 'File URL must be a string' };
  }

  if (!body.userId && !body.visitorId) {
    return { isValid: false, error: 'Either userId or visitorId is required' };
  }

  return { isValid: true };
}
