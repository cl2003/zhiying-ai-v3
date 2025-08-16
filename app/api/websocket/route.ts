import { NextRequest, NextResponse } from 'next/server';
import { webSocketManager } from '@/lib/services/websocket-manager';
import { translationTaskManager } from '@/lib/services/translation-task-manager';

// WebSocket连接处理
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const visitorId = url.searchParams.get('visitorId');

    // 生成连接ID
    const connectionId = `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 在实际的WebSocket实现中，这里应该升级HTTP连接为WebSocket
    // 由于Next.js的限制，这里返回连接信息供客户端使用
    return NextResponse.json({
      success: true,
      data: {
        connectionId,
        endpoint: `/api/websocket/connect`,
        protocols: ['translation-progress'],
      },
    });
  } catch (error) {
    console.error('WebSocket setup error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to setup WebSocket connection',
        code: 'WEBSOCKET_ERROR',
      },
      { status: 500 }
    );
  }
}

// WebSocket消息处理
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { connectionId, type, data } = body;

    switch (type) {
      case 'subscribe_task':
        const subscribed = webSocketManager.subscribeToTask(
          connectionId,
          data.taskId
        );
        return NextResponse.json({
          success: subscribed,
          message: subscribed ? 'Subscribed to task' : 'Failed to subscribe',
        });

      case 'unsubscribe_task':
        const unsubscribed = webSocketManager.unsubscribeFromTask(
          connectionId,
          data.taskId
        );
        return NextResponse.json({
          success: unsubscribed,
          message: unsubscribed
            ? 'Unsubscribed from task'
            : 'Failed to unsubscribe',
        });

      case 'get_task_status':
        const task = translationTaskManager.getTask(data.taskId);
        return NextResponse.json({
          success: true,
          data: task
            ? {
                id: task.id,
                status: task.status,
                progress: task.progress,
                createdAt: task.createdAt,
                updatedAt: task.updatedAt,
              }
            : null,
        });

      case 'ping':
        return NextResponse.json({
          success: true,
          type: 'pong',
          timestamp: Date.now(),
        });

      default:
        return NextResponse.json(
          {
            success: false,
            error: 'Unknown message type',
            code: 'UNKNOWN_MESSAGE_TYPE',
          },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('WebSocket message handling error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to handle WebSocket message',
        code: 'MESSAGE_HANDLING_ERROR',
      },
      { status: 500 }
    );
  }
}
