import { NextRequest, NextResponse } from 'next/server';

// AI 处理任务类型
export type TaskType = 'translate' | 'watermark' | 'text-edit' | 'ai-edit';

interface ProcessRequest {
  fileId: string;
  taskType: TaskType;
  options?: {
    targetLanguage?: string;
    sourceLanguage?: string;
    text?: string;
    // 其他任务特定选项
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: ProcessRequest = await request.json();
    const { fileId, taskType, options } = body;

    if (!fileId || !taskType) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    // 生成任务ID
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 模拟 AI 处理
    const processResult = await simulateAIProcessing(taskType, fileId, options);

    return NextResponse.json({
      success: true,
      taskId,
      fileId,
      taskType,
      status: 'processing',
      progress: 0,
      startTime: new Date().toISOString(),
      estimatedTime: processResult.estimatedTime,
      message: `开始${getTaskName(taskType)}处理`,
    });
  } catch (error) {
    console.error('Process error:', error);
    return NextResponse.json({ error: 'AI处理失败' }, { status: 500 });
  }
}

// 获取任务进度
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get('taskId');

  if (!taskId) {
    return NextResponse.json({ error: '缺少任务ID' }, { status: 400 });
  }

  // TODO: 从数据库或缓存中获取实际任务状态
  // 这里返回模拟进度
  const progress = Math.min(100, Math.floor(Math.random() * 100) + 1);
  const status = progress === 100 ? 'completed' : 'processing';

  return NextResponse.json({
    taskId,
    status,
    progress,
    message: status === 'completed' ? '处理完成' : '正在处理中...',
    resultUrl: status === 'completed' ? `/api/download?taskId=${taskId}` : null,
  });
}

// 模拟 AI 处理函数
async function simulateAIProcessing(
  taskType: TaskType,
  fileId: string,
  options?: any
) {
  const estimatedTimes = {
    translate: 15,
    watermark: 20,
    'text-edit': 18,
    'ai-edit': 25,
  };

  return {
    estimatedTime: estimatedTimes[taskType] || 20,
  };
}

// 获取任务名称
function getTaskName(taskType: TaskType): string {
  const names = {
    translate: 'AI翻译',
    watermark: '去水印',
    'text-edit': '文字编辑',
    'ai-edit': '图像处理',
  };
  return names[taskType] || '未知';
}
