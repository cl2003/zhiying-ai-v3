// 翻译任务管理系统
export type TaskStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface TranslationTask {
  id: string;
  userId?: string;
  visitorId?: string;
  type: 'text' | 'document';
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;

  // 任务输入
  input: {
    text?: string;
    fileUrl?: string;
    fileName?: string;
    fileType?: string;
    sourceLanguage: string;
    targetLanguage: string;
    documentType?: string;
    preserveFormat?: boolean;
    quality?: string;
  };

  // 任务输出
  output?: {
    translatedText?: string;
    translatedFileUrl?: string;
    downloadUrl?: string;
    previewUrl?: string;
    metadata?: any;
    quality?: any;
  };

  // 任务结果（用于UI展示）
  result?: any;

  // 错误信息
  error?: {
    code: string;
    message: string;
    details?: any;
    retryCount: number;
    lastRetryAt?: Date;
  };

  // 配置
  config: {
    maxRetries: number;
    timeout: number;
    expiresAt: Date;
  };
}

export interface TaskProgress {
  taskId: string;
  progress: number;
  stage: string;
  message: string;
  timestamp: Date;
}

export interface TaskQueue {
  pending: TranslationTask[];
  processing: TranslationTask[];
  completed: TranslationTask[];
  failed: TranslationTask[];
}

// 任务事件类型
export type TaskEvent =
  | { type: 'task_created'; task: TranslationTask }
  | { type: 'task_started'; taskId: string }
  | { type: 'task_progress'; taskId: string; progress: TaskProgress }
  | { type: 'task_completed'; taskId: string; result: any }
  | { type: 'task_failed'; taskId: string; error: any }
  | { type: 'task_cancelled'; taskId: string };

// 翻译任务管理器类
export class TranslationTaskManager {
  private static instance: TranslationTaskManager;
  private tasks: Map<string, TranslationTask> = new Map();
  private queue: TranslationTask[] = [];
  private processing: Set<string> = new Set();
  private eventListeners: Map<string, ((event: TaskEvent) => void)[]> =
    new Map();
  private maxConcurrentTasks = 3;
  private cleanupInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.startCleanupTimer();
    this.startTaskProcessor();
  }

  public static getInstance(): TranslationTaskManager {
    if (!TranslationTaskManager.instance) {
      TranslationTaskManager.instance = new TranslationTaskManager();
    }
    return TranslationTaskManager.instance;
  }

  /**
   * 创建翻译任务
   */
  public async createTask(
    input: TranslationTask['input'],
    options: {
      userId?: string;
      visitorId?: string;
      priority?: TaskPriority;
      maxRetries?: number;
      timeout?: number;
      expiresIn?: number;
    } = {}
  ): Promise<string> {
    const taskId = this.generateTaskId();
    const now = new Date();

    const task: TranslationTask = {
      id: taskId,
      userId: options.userId,
      visitorId: options.visitorId,
      type: input.text ? 'text' : 'document',
      status: 'pending',
      priority: options.priority || 'normal',
      progress: 0,
      createdAt: now,
      updatedAt: now,
      input,
      config: {
        maxRetries: options.maxRetries || 3,
        timeout: options.timeout || 300000, // 5分钟
        expiresAt: new Date(now.getTime() + (options.expiresIn || 3600000)), // 1小时
      },
    };

    this.tasks.set(taskId, task);
    this.addToQueue(task);

    this.emitEvent({ type: 'task_created', task });

    return taskId;
  }

  /**
   * 获取任务信息
   */
  public getTask(taskId: string): TranslationTask | null {
    return this.tasks.get(taskId) || null;
  }

  /**
   * 获取用户的所有任务
   */
  public getUserTasks(userId: string): TranslationTask[] {
    return Array.from(this.tasks.values()).filter(
      (task) => task.userId === userId
    );
  }

  /**
   * 获取访客的所有任务
   */
  public getVisitorTasks(visitorId: string): TranslationTask[] {
    return Array.from(this.tasks.values()).filter(
      (task) => task.visitorId === visitorId
    );
  }

  /**
   * 取消任务
   */
  public async cancelTask(taskId: string): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task) return false;

    if (task.status === 'completed' || task.status === 'failed') {
      return false; // 已完成或失败的任务不能取消
    }

    task.status = 'cancelled';
    task.updatedAt = new Date();

    // 从队列中移除
    this.removeFromQueue(taskId);
    this.processing.delete(taskId);

    this.emitEvent({ type: 'task_cancelled', taskId });

    return true;
  }

  /**
   * 重试失败的任务
   */
  public async retryTask(taskId: string): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task || task.status !== 'failed') return false;

    if (task.error && task.error.retryCount >= task.config.maxRetries) {
      return false; // 已达到最大重试次数
    }

    // 重置任务状态
    task.status = 'pending';
    task.progress = 0;
    task.updatedAt = new Date();
    task.error = undefined;

    this.addToQueue(task);

    return true;
  }

  /**
   * 删除任务
   */
  public async deleteTask(taskId: string): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task) return false;

    // 如果任务正在处理中，先取消它
    if (task.status === 'processing') {
      await this.cancelTask(taskId);
    }

    // 从所有数据结构中移除任务
    this.tasks.delete(taskId);
    this.removeFromQueue(taskId);
    this.processing.delete(taskId);

    return true;
  }

  /**
   * 更新任务进度
   */
  public updateTaskProgress(
    taskId: string,
    progress: number,
    stage: string,
    message: string
  ): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    task.progress = Math.max(0, Math.min(100, progress));
    task.updatedAt = new Date();

    const progressUpdate: TaskProgress = {
      taskId,
      progress,
      stage,
      message,
      timestamp: new Date(),
    };

    this.emitEvent({ type: 'task_progress', taskId, progress: progressUpdate });
  }

  /**
   * 完成任务
   */
  public completeTask(taskId: string, result: any): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    task.status = 'completed';
    task.progress = 100;
    task.completedAt = new Date();
    task.updatedAt = new Date();
    task.output = result;
    task.result = result; // 保存结果用于UI展示

    this.processing.delete(taskId);

    this.emitEvent({ type: 'task_completed', taskId, result });
  }

  /**
   * 任务失败
   */
  public failTask(
    taskId: string,
    error: { code: string; message: string; details?: any }
  ): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    const retryCount = (task.error?.retryCount || 0) + 1;

    task.status = 'failed';
    task.updatedAt = new Date();
    task.error = {
      ...error,
      retryCount,
      lastRetryAt: new Date(),
    };

    this.processing.delete(taskId);

    // 如果还有重试机会，自动重试
    if (retryCount < task.config.maxRetries) {
      setTimeout(
        () => {
          this.retryTask(taskId);
        },
        Math.pow(2, retryCount) * 1000
      ); // 指数退避
    }

    this.emitEvent({ type: 'task_failed', taskId, error });
  }

  /**
   * 获取队列状态
   */
  public getQueueStatus(): TaskQueue {
    const allTasks = Array.from(this.tasks.values());

    return {
      pending: allTasks.filter((task) => task.status === 'pending'),
      processing: allTasks.filter((task) => task.status === 'processing'),
      completed: allTasks.filter((task) => task.status === 'completed'),
      failed: allTasks.filter((task) => task.status === 'failed'),
    };
  }

  /**
   * 获取统计信息
   */
  public getStatistics(): {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    cancelled: number;
    averageProcessingTime: number;
  } {
    const allTasks = Array.from(this.tasks.values());
    const completedTasks = allTasks.filter(
      (task) => task.status === 'completed'
    );

    const averageProcessingTime =
      completedTasks.length > 0
        ? completedTasks.reduce((sum, task) => {
            if (task.startedAt && task.completedAt) {
              return (
                sum + (task.completedAt.getTime() - task.startedAt.getTime())
              );
            }
            return sum;
          }, 0) / completedTasks.length
        : 0;

    return {
      total: allTasks.length,
      pending: allTasks.filter((task) => task.status === 'pending').length,
      processing: allTasks.filter((task) => task.status === 'processing')
        .length,
      completed: completedTasks.length,
      failed: allTasks.filter((task) => task.status === 'failed').length,
      cancelled: allTasks.filter((task) => task.status === 'cancelled').length,
      averageProcessingTime,
    };
  }

  /**
   * 添加事件监听器
   */
  public addEventListener(
    eventType: string,
    listener: (event: TaskEvent) => void
  ): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    this.eventListeners.get(eventType)!.push(listener);
  }

  /**
   * 移除事件监听器
   */
  public removeEventListener(
    eventType: string,
    listener: (event: TaskEvent) => void
  ): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * 清理过期任务
   */
  public cleanupExpiredTasks(): number {
    const now = new Date();
    let cleanedCount = 0;

    for (const [taskId, task] of this.tasks) {
      if (now > task.config.expiresAt) {
        // 清理过期任务
        this.tasks.delete(taskId);
        this.removeFromQueue(taskId);
        this.processing.delete(taskId);
        cleanedCount++;
      }
    }

    return cleanedCount;
  }

  // 私有方法：生成任务ID
  private generateTaskId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // 私有方法：添加到队列
  private addToQueue(task: TranslationTask): void {
    // 按优先级排序插入队列
    const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 };
    const taskPriority = priorityOrder[task.priority];

    let insertIndex = this.queue.length;
    for (let i = 0; i < this.queue.length; i++) {
      if (priorityOrder[this.queue[i].priority] > taskPriority) {
        insertIndex = i;
        break;
      }
    }

    this.queue.splice(insertIndex, 0, task);
  }

  // 私有方法：从队列中移除
  private removeFromQueue(taskId: string): void {
    const index = this.queue.findIndex((task) => task.id === taskId);
    if (index > -1) {
      this.queue.splice(index, 1);
    }
  }

  // 私有方法：发送事件
  private emitEvent(event: TaskEvent): void {
    const listeners = this.eventListeners.get(event.type) || [];
    listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        console.error('Event listener error:', error);
      }
    });

    // 发送到所有监听器
    const allListeners = this.eventListeners.get('*') || [];
    allListeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        console.error('Global event listener error:', error);
      }
    });

    // 通过WebSocket广播事件
    this.broadcastEventViaWebSocket(event);
  }

  // 私有方法：通过WebSocket广播事件
  private async broadcastEventViaWebSocket(event: TaskEvent): Promise<void> {
    try {
      const { webSocketManager } = await import('./websocket-manager');

      switch (event.type) {
        case 'task_started':
          webSocketManager.broadcastTaskStatusChange(
            event.taskId,
            'processing'
          );
          break;
        case 'task_completed':
          webSocketManager.broadcastTaskStatusChange(
            event.taskId,
            'completed',
            event.result
          );
          break;
        case 'task_failed':
          webSocketManager.broadcastTaskStatusChange(
            event.taskId,
            'failed',
            event.error
          );
          break;
        case 'task_cancelled':
          webSocketManager.broadcastTaskStatusChange(event.taskId, 'cancelled');
          break;
        case 'task_progress':
          webSocketManager.broadcastTaskProgress(event.taskId, event.progress);
          break;
      }
    } catch (error) {
      console.error('WebSocket broadcast error:', error);
    }
  }

  // 私有方法：启动任务处理器
  private startTaskProcessor(): void {
    setInterval(() => {
      this.processQueue();
    }, 1000); // 每秒检查一次队列
  }

  // 私有方法：处理队列
  private async processQueue(): Promise<void> {
    if (this.processing.size >= this.maxConcurrentTasks) {
      return; // 已达到最大并发数
    }

    const availableSlots = this.maxConcurrentTasks - this.processing.size;
    const tasksToProcess = this.queue.splice(0, availableSlots);

    for (const task of tasksToProcess) {
      if (task.status === 'pending') {
        this.processTask(task);
      }
    }
  }

  // 私有方法：处理单个任务
  private async processTask(task: TranslationTask): Promise<void> {
    try {
      task.status = 'processing';
      task.startedAt = new Date();
      task.updatedAt = new Date();
      this.processing.add(task.id);

      this.emitEvent({ type: 'task_started', taskId: task.id });

      // 设置超时
      const timeoutId = setTimeout(() => {
        this.failTask(task.id, {
          code: 'TIMEOUT',
          message: 'Task execution timeout',
        });
      }, task.config.timeout);

      try {
        // 根据任务类型执行不同的处理逻辑
        let result;
        if (task.type === 'text') {
          result = await this.processTextTranslation(task);
        } else {
          result = await this.processDocumentTranslation(task);
        }

        clearTimeout(timeoutId);
        this.completeTask(task.id, result);
      } catch (error) {
        clearTimeout(timeoutId);
        this.failTask(task.id, {
          code: 'PROCESSING_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: error,
        });
      }
    } catch (error) {
      console.error('Task processing error:', error);
      this.failTask(task.id, {
        code: 'SYSTEM_ERROR',
        message: 'System error during task processing',
        details: error,
      });
    }
  }

  // 私有方法：处理文本翻译
  private async processTextTranslation(task: TranslationTask): Promise<any> {
    const { translateText } = await import('./translation-engine');

    this.updateTaskProgress(task.id, 10, 'preparing', '准备翻译...');

    const result = await translateText({
      text: task.input.text!,
      sourceLanguage: task.input.sourceLanguage,
      targetLanguage: task.input.targetLanguage,
      documentType: task.input.documentType as
        | 'general'
        | 'certificate'
        | 'academic'
        | 'business'
        | 'legal'
        | undefined,
      preserveFormat: task.input.preserveFormat,
      quality: task.input.quality as
        | 'high'
        | 'standard'
        | 'premium'
        | undefined,
    });

    this.updateTaskProgress(task.id, 90, 'finalizing', '完成翻译...');

    return {
      translatedText: result.translatedText,
      metadata: {
        confidence: result.confidence,
        detectedLanguage: result.detectedLanguage,
        processingTime: result.processingTime,
        wordCount: result.wordCount,
        characterCount: result.characterCount,
      },
    };
  }

  // 私有方法：处理文档翻译
  private async processDocumentTranslation(
    task: TranslationTask
  ): Promise<any> {
    const { translateDocument } = await import('./translation-engine');

    this.updateTaskProgress(task.id, 10, 'preparing', '准备处理文档...');

    const result = await translateDocument({
      fileUrl: task.input.fileUrl!,
      fileName: task.input.fileName!,
      fileType: task.input.fileType!,
      sourceLanguage: task.input.sourceLanguage,
      targetLanguage: task.input.targetLanguage,
      documentType: task.input.documentType as
        | 'general'
        | 'certificate'
        | 'academic'
        | 'business'
        | 'legal'
        | undefined,
      preserveFormat: task.input.preserveFormat,
      quality: task.input.quality as
        | 'high'
        | 'standard'
        | 'premium'
        | undefined,
    });

    this.updateTaskProgress(task.id, 90, 'finalizing', '生成最终文档...');

    return {
      translatedFileUrl: result.translatedFileUrl,
      downloadUrl: result.downloadUrl,
      previewUrl: result.previewUrl,
      metadata: result.metadata,
      quality: result.quality,
    };
  }

  // 私有方法：启动清理定时器
  private startCleanupTimer(): void {
    this.cleanupInterval = setInterval(() => {
      const cleanedCount = this.cleanupExpiredTasks();
      if (cleanedCount > 0) {
        console.log(`Cleaned up ${cleanedCount} expired tasks`);
      }
    }, 300000); // 每5分钟清理一次
  }

  // 清理资源
  public destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.tasks.clear();
    this.queue.length = 0;
    this.processing.clear();
    this.eventListeners.clear();
  }
}

// 导出单例实例
export const translationTaskManager = TranslationTaskManager.getInstance();

// 便捷函数
export async function createTranslationTask(
  input: TranslationTask['input'],
  options?: Parameters<TranslationTaskManager['createTask']>[1]
): Promise<string> {
  return translationTaskManager.createTask(input, options);
}

export function getTranslationTask(taskId: string): TranslationTask | null {
  return translationTaskManager.getTask(taskId);
}

export function cancelTranslationTask(taskId: string): Promise<boolean> {
  return translationTaskManager.cancelTask(taskId);
}

export function retryTranslationTask(taskId: string): Promise<boolean> {
  return translationTaskManager.retryTask(taskId);
}
