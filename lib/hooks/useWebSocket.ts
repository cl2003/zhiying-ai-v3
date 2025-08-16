import { useEffect, useRef, useState, useCallback } from 'react';

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
}

export interface UseWebSocketOptions {
  userId?: string;
  visitorId?: string;
  reconnectAttempts?: number;
  reconnectInterval?: number;
  heartbeatInterval?: number;
}

export interface WebSocketState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  lastMessage: WebSocketMessage | null;
  connectionId: string | null;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    userId,
    visitorId,
    reconnectAttempts = 5,
    reconnectInterval = 3000,
    heartbeatInterval = 30000,
  } = options;

  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    lastMessage: null,
    connectionId: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectCountRef = useRef(0);
  const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 连接WebSocket
  const connect = useCallback(async () => {
    if (state.isConnecting || state.isConnected) {
      return;
    }

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      // 获取WebSocket连接信息
      const params = new URLSearchParams();
      if (userId) params.append('userId', userId);
      if (visitorId) params.append('visitorId', visitorId);

      const response = await fetch(`/api/websocket?${params}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to get WebSocket info');
      }

      const { connectionId } = result.data;

      // 由于Next.js的限制，这里使用轮询模拟WebSocket
      // 在实际生产环境中，应该使用真正的WebSocket连接
      setState((prev) => ({
        ...prev,
        isConnected: true,
        isConnecting: false,
        connectionId,
      }));

      reconnectCountRef.current = 0;
      startHeartbeat();
    } catch (error) {
      console.error('WebSocket connection error:', error);
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Connection failed',
      }));

      // 尝试重连
      if (reconnectCountRef.current < reconnectAttempts) {
        reconnectCountRef.current++;
        reconnectTimerRef.current = setTimeout(
          () => {
            connect();
          },
          reconnectInterval * Math.pow(2, reconnectCountRef.current - 1)
        );
      }
    }
  }, [
    userId,
    visitorId,
    reconnectAttempts,
    reconnectInterval,
    state.isConnecting,
    state.isConnected,
  ]);

  // 断开连接
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (heartbeatTimerRef.current) {
      clearTimeout(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }

    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    setState((prev) => ({
      ...prev,
      isConnected: false,
      isConnecting: false,
      connectionId: null,
    }));
  }, []);

  // 发送消息
  const sendMessage = useCallback(
    async (type: string, data: any) => {
      if (!state.connectionId) {
        throw new Error('WebSocket not connected');
      }

      try {
        const response = await fetch('/api/websocket', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            connectionId: state.connectionId,
            type,
            data,
          }),
        });

        const result = await response.json();
        if (!result.success) {
          throw new Error(result.error || 'Failed to send message');
        }

        return result;
      } catch (error) {
        console.error('Send message error:', error);
        throw error;
      }
    },
    [state.connectionId]
  );

  // 订阅任务进度
  const subscribeToTask = useCallback(
    async (taskId: string) => {
      return sendMessage('subscribe_task', { taskId });
    },
    [sendMessage]
  );

  // 取消订阅任务进度
  const unsubscribeFromTask = useCallback(
    async (taskId: string) => {
      return sendMessage('unsubscribe_task', { taskId });
    },
    [sendMessage]
  );

  // 获取任务状态
  const getTaskStatus = useCallback(
    async (taskId: string) => {
      return sendMessage('get_task_status', { taskId });
    },
    [sendMessage]
  );

  // 启动心跳
  const startHeartbeat = useCallback(() => {
    if (heartbeatTimerRef.current) {
      clearTimeout(heartbeatTimerRef.current);
    }

    heartbeatTimerRef.current = setTimeout(async () => {
      try {
        await sendMessage('ping', {});
        startHeartbeat(); // 递归调用以保持心跳
      } catch (error) {
        console.error('Heartbeat failed:', error);
        // 心跳失败，尝试重连
        disconnect();
        connect();
      }
    }, heartbeatInterval);
  }, [sendMessage, heartbeatInterval, disconnect, connect]);

  // 模拟接收消息（轮询）
  const pollMessages = useCallback(async () => {
    if (!state.isConnected || !state.connectionId) {
      return;
    }

    try {
      // 这里应该实现实际的消息轮询逻辑
      // 由于演示目的，暂时跳过
    } catch (error) {
      console.error('Poll messages error:', error);
    }
  }, [state.isConnected, state.connectionId]);

  // 自动连接
  useEffect(() => {
    if (userId || visitorId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [userId, visitorId, connect, disconnect]);

  // 定期轮询消息
  useEffect(() => {
    if (state.isConnected) {
      const pollInterval = setInterval(pollMessages, 1000);
      return () => clearInterval(pollInterval);
    }
  }, [state.isConnected, pollMessages]);

  return {
    ...state,
    connect,
    disconnect,
    sendMessage,
    subscribeToTask,
    unsubscribeFromTask,
    getTaskStatus,
  };
}

// 任务进度监听钩子
export function useTaskProgress(
  taskId: string,
  options: UseWebSocketOptions = {}
) {
  const webSocket = useWebSocket(options);
  const [progress, setProgress] = useState<{
    progress: number;
    stage: string;
    message: string;
    timestamp: Date;
  } | null>(null);

  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (webSocket.isConnected && taskId) {
      // 订阅任务进度
      webSocket.subscribeToTask(taskId).catch(console.error);

      return () => {
        // 取消订阅
        webSocket.unsubscribeFromTask(taskId).catch(console.error);
      };
    }
  }, [webSocket.isConnected, taskId, webSocket]);

  // 监听消息
  useEffect(() => {
    if (webSocket.lastMessage) {
      const { type, data } = webSocket.lastMessage;

      if (type === 'task_progress' && data.taskId === taskId) {
        setProgress({
          progress: data.progress,
          stage: data.stage,
          message: data.message,
          timestamp: new Date(data.timestamp),
        });
      }

      if (type === 'task_status_change' && data.taskId === taskId) {
        setStatus(data.status);
      }
    }
  }, [webSocket.lastMessage, taskId]);

  return {
    progress,
    status,
    isConnected: webSocket.isConnected,
    error: webSocket.error,
  };
}
