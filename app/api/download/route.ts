import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get('taskId');

  if (!taskId) {
    return NextResponse.json({ error: '缺少任务ID' }, { status: 400 });
  }

  try {
    // TODO: 从存储中获取处理后的文件
    // 这里返回模拟的下载链接
    const downloadUrl = generateDownloadUrl(taskId);

    return NextResponse.json({
      success: true,
      taskId,
      downloadUrl,
      fileName: `processed_${taskId}.jpg`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24小时后过期
      message: '文件准备完成，可以下载',
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json({ error: '文件下载失败' }, { status: 500 });
  }
}

// 生成下载链接（临时实现）
function generateDownloadUrl(taskId: string): string {
  // 在实际实现中，这应该是一个安全的、有时效性的下载链接
  return `/api/files/${taskId}`;
}
