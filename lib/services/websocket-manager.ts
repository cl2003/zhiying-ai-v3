// WebSocket管理器，用于实时进度更新
export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
}

export interface ClientConnection {
  id: string;
  userId?: string;
  visitorId?: string;
  socket: WebSocket | null;
  subscriptions: Set<string>;
  lastPing: number;
  isAlive: boolean;
}

// WebSocket管理器类
export class WebSocketManager {
  private static instance: WebSocketManager;
  private connections: Map<string, ClientConnection> = new Map();
  private taskSubscriptions: Map<string, Set<string>> = new Map(); // taskId -> connectionIds
  private heartbeatInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.startHeartbeat();
  }

  public static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }

  /**
   * 添加客户端连接
   */
  public addConnection(
    connectionId: string,
    socket: WebSocket | null,
    userId?: string,
    visitorId?: string
  ): void {
    const connection: ClientConnection = {
      id: connectionId,
      userId,
      visitorId,
      socket,
      subscriptions: new Set(),
      lastPing: Date.now(),
      isAlive: true,
    };

    this.connections.set(connectionId, connection);

    // 设置WebSocket事件处理
    if (socket) {
      socket.onmessage = (event) => {
        this.handleMessage(connectionId, event.data);
      };

      socket.onclose = () => {
        this.removeConnection(connectionId);
      };

      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.removeConnection(connectionId);
      };

      // 发送连接确认
      this.sendToConnection(connectionId, {
        type: 'connection_established',
        data: { connectionId },
        timestamp: Date.now(),
      });
    }
  }

  /**
   * 移除客户端连接
   */
  public removeConnection(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    // 清理任务订阅
    for (const taskId of connection.subscriptions) {
      this.unsubscribeFromTask(connectionId, taskId);
    }

    // 关闭WebSocket连接
    if (connection.socket && connection.socket.readyState === WebSocket.OPEN) {
      connection.socket.close();
    }

    this.connections.delete(connectionId);
  }

  /**
   * 订阅任务进度更新
   */
  public subscribeToTask(connectionId: string, taskId: string): boolean {
    const connection = this.connections.get(connectionId);
    if (!connection) return false;

    connection.subscriptions.add(taskId);

    if (!this.taskSubscriptions.has(taskId)) {
      this.taskSubscriptions.set(taskId, new Set());
    }
    this.taskSubscriptions.get(taskId)!.add(connectionId);

    // 发送订阅确认
    this.sendToConnection(connectionId, {
      type: 'task_subscribed',
      data: { taskId },
      timestamp: Date.now(),
    });

    return true;
  }

  /**
   * 取消订阅任务进度更新
   */
  public unsubscribeFromTask(connectionId: string, taskId: string): boolean {
    const connection = this.connections.get(connectionId);
    if (!connection) return false;

    connection.subscriptions.delete(taskId);

    const taskSubscriptions = this.taskSubscriptions.get(taskId);
    if (taskSubscriptions) {
      taskSubscriptions.delete(connectionId);
      if (taskSubscriptions.size === 0) {
        this.taskSubscriptions.delete(taskId);
      }
    }

    // 发送取消订阅确认
    this.sendToConnection(connectionId, {
      type: 'task_unsubscribed',
      data: { taskId },
      timestamp: Date.now(),
    });

    return true;
  }

  /**
   * 广播任务进度更新
   */
  public broadcastTaskProgress(
    taskId: string,
    progress: {
      progress: number;
      stage: string;
      message: string;
      timestamp: Date;
    }
  ): void {
    const subscribers = this.taskSubscriptions.get(taskId);
    if (!subscribers) return;

    const message: WebSocketMessage = {
      type: 'task_progress',
      data: {
        taskId,
        ...progress,
      },
      timestamp: Date.now(),
    };

    for (const connectionId of subscribers) {
      this.sendToConnection(connectionId, message);
    }
  }

  /**
   * 广播任务状态变更
   */
  public broadcastTaskStatusChange(
    taskId: string,
    status: string,
    data?: any
  ): void {
    const subscribers = this.taskSubscriptions.get(taskId);
    if (!subscribers) return;

    const message: WebSocketMessage = {
      type: 'task_status_change',
      data: {
        taskId,
        status,
        ...data,
      },
      timestamp: Date.now(),
    };

    for (const connectionId of subscribers) {
      this.sendToConnection(connectionId, message);
    }
  }

  /**
   * 发送消息给特定连接
   */
  public sendToConnection(
    connectionId: string,
    message: WebSocketMessage
  ): boolean {
    const connection = this.connections.get(connectionId);
    if (
      !connection ||
      !connection.socket ||
      connection.socket.readyState !== WebSocket.OPEN
    ) {
      return false;
    }

    try {
      connection.socket.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Failed to send WebSocket message:', error);
      this.removeConnection(connectionId);
      return false;
    }
  }

  /**
   * 广播消息给所有连接
   */
  public broadcast(message: WebSocketMessage): void {
    for (const connectionId of this.connections.keys()) {
      this.sendToConnection(connectionId, message);
    }
  }

  /**
   * 广播消息给特定用户
   */
  public broadcastToUser(userId: string, message: WebSocketMessage): void {
    for (const connection of this.connections.values()) {
      if (connection.userId === userId) {
        this.sendToConnection(connection.id, message);
      }
    }
  }

  /**
   * 广播消息给特定访客
   */
  public broadcastToVisitor(
    visitorId: string,
    message: WebSocketMessage
  ): void {
    for (const connection of this.connections.values()) {
      if (connection.visitorId === visitorId) {
        this.sendToConnection(connection.id, message);
      }
    }
  }

  /**
   * 获取连接统计信息
   */
  public getStats(): {
    totalConnections: number;
    activeConnections: number;
    taskSubscriptions: number;
    userConnections: number;
    visitorConnections: number;
  } {
    const activeConnections = Array.from(this.connections.values()).filter(
      (conn) => conn.isAlive
    );

    return {
      totalConnections: this.connections.size,
      activeConnections: activeConnections.length,
      taskSubscriptions: this.taskSubscriptions.size,
      userConnections: activeConnections.filter((conn) => conn.userId).length,
      visitorConnections: activeConnections.filter((conn) => conn.visitorId)
        .length,
    };
  }

  /**
   * 获取用户的所有连接
   */
  public getUserConnections(userId: string): ClientConnection[] {
    return Array.from(this.connections.values()).filter(
      (conn) => conn.userId === userId
    );
  }

  /**
   * 获取访客的所有连接
   */
  public getVisitorConnections(visitorId: string): ClientConnection[] {
    return Array.from(this.connections.values()).filter(
      (conn) => conn.visitorId === visitorId
    );
  }

  // 私有方法：处理客户端消息
  private handleMessage(connectionId: string, data: string): void {
    try {
      const message = JSON.parse(data);

      switch (message.type) {
        case 'ping':
          this.handlePing(connectionId);
          break;
        case 'subscribe_task':
          this.subscribeToTask(connectionId, message.data.taskId);
          break;
        case 'unsubscribe_task':
          this.unsubscribeFromTask(connectionId, message.data.taskId);
          break;
        default:
          console.warn('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  // 私有方法：处理心跳
  private handlePing(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (connection) {
      connection.lastPing = Date.now();
      connection.isAlive = true;

      // 发送pong响应
      this.sendToConnection(connectionId, {
        type: 'pong',
        data: {},
        timestamp: Date.now(),
      });
    }
  }

  // 私有方法：启动心跳检测
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      const now = Date.now();
      const timeout = 30000; // 30秒超时

      for (const [connectionId, connection] of this.connections) {
        if (now - connection.lastPing > timeout) {
          connection.isAlive = false;
          this.removeConnection(connectionId);
        }
      }
    }, 10000); // 每10秒检查一次
  }

  // 清理资源
  public destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    // 关闭所有连接
    for (const connection of this.connections.values()) {
      if (
        connection.socket &&
        connection.socket.readyState === WebSocket.OPEN
      ) {
        connection.socket.close();
      }
    }

    this.connections.clear();
    this.taskSubscriptions.clear();
  }
}

// 导出单例实例
export const webSocketManager = WebSocketManager.getInstance();

// 便捷函数
export function addWebSocketConnection(
  connectionId: string,
  socket: WebSocket | null,
  userId?: string,
  visitorId?: string
): void {
  webSocketManager.addConnection(connectionId, socket, userId, visitorId);
}

export function removeWebSocketConnection(connectionId: string): void {
  webSocketManager.removeConnection(connectionId);
}

export function subscribeToTaskProgress(
  connectionId: string,
  taskId: string
): boolean {
  return webSocketManager.subscribeToTask(connectionId, taskId);
}

export function broadcastTaskProgress(
  taskId: string,
  progress: {
    progress: number;
    stage: string;
    message: string;
    timestamp: Date;
  }
): void {
  webSocketManager.broadcastTaskProgress(taskId, progress);
}

export function broadcastTaskStatusChange(
  taskId: string,
  status: string,
  data?: any
): void {
  webSocketManager.broadcastTaskStatusChange(taskId, status, data);
}
