/**
 * Watermark Task Manager
 * Manages watermark removal task queue and processing flow
 */

import { WatermarkRegion } from './watermark-detection';
import {
  RemovalOptions,
  RemovalResult,
  RemovalProgress,
} from './watermark-removal';
import {
  AdvancedWatermarkRemovalService,
  AdvancedRemovalOptions,
} from './advanced-watermark-removal';

export interface WatermarkTask {
  id: string;
  userId?: string;
  visitorId: string;
  file: File;
  regions: WatermarkRegion[];
  options: AdvancedRemovalOptions;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  priority: 'low' | 'normal' | 'high';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  progress?: RemovalProgress;
  result?: RemovalResult;
  error?: string;
  retryCount: number;
  maxRetries: number;
  estimatedTime?: number;
  actualTime?: number;
}

export interface TaskQueueStats {
  totalTasks: number;
  pendingTasks: number;
  processingTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageProcessingTime: number;
  queueWaitTime: number;
}

export interface QualityAssessment {
  score: number;
  metrics: {
    ssim: number;
    psnr: number;
    mse: number;
    visualQuality: number;
  };
  issues: string[];
  recommendations: string[];
}

export class WatermarkTaskManager {
  private static instance: WatermarkTaskManager;
  private taskQueue: Map<string, WatermarkTask> = new Map();
  private processingTasks: Set<string> = new Set();
  private maxConcurrentTasks = 3;
  private taskListeners: Map<string, (task: WatermarkTask) => void> = new Map();
  private queueListeners: Set<(stats: TaskQueueStats) => void> = new Set();

  private constructor() {
    // Start processing queue
    this.startQueueProcessor();
  }

  static getInstance(): WatermarkTaskManager {
    if (!WatermarkTaskManager.instance) {
      WatermarkTaskManager.instance = new WatermarkTaskManager();
    }
    return WatermarkTaskManager.instance;
  }

  /**
   * Add task to queue
   */
  async addTask(
    file: File,
    regions: WatermarkRegion[],
    options: Partial<AdvancedRemovalOptions> = {},
    visitorId: string,
    userId?: string,
    priority: 'low' | 'normal' | 'high' = 'normal'
  ): Promise<string> {
    const taskId = this.generateTaskId();

    // Estimate processing time
    const estimatedTime = this.estimateProcessingTime(file, regions, options);

    const task: WatermarkTask = {
      id: taskId,
      userId,
      visitorId,
      file,
      regions,
      options: {
        method: 'inpainting',
        quality: 'balanced',
        preserveDetails: true,
        iterations: 3,
        textWatermarkStrategy: 'edge_detection',
        logoWatermarkStrategy: 'feature_detection',
        patternWatermarkStrategy: 'texture_synthesis',
        enableDenoising: true,
        enableSharpening: false,
        enableColorCorrection: true,
        multiScale: true,
        adaptiveThreshold: true,
        contextAware: true,
        ...options,
      },
      status: 'pending',
      priority,
      createdAt: new Date(),
      retryCount: 0,
      maxRetries: 2,
      estimatedTime,
    };

    this.taskQueue.set(taskId, task);
    this.notifyQueueListeners();

    // Try to start processing immediately if capacity allows
    this.processNextTask();

    return taskId;
  }

  /**
   * Get task by ID
   */
  getTask(taskId: string): WatermarkTask | undefined {
    return this.taskQueue.get(taskId);
  }

  /**
   * Get tasks by visitor ID
   */
  getTasksByVisitor(visitorId: string): WatermarkTask[] {
    return Array.from(this.taskQueue.values())
      .filter((task) => task.visitorId === visitorId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Get tasks by user ID
   */
  getTasksByUser(userId: string): WatermarkTask[] {
    return Array.from(this.taskQueue.values())
      .filter((task) => task.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Cancel task
   */
  async cancelTask(taskId: string): Promise<boolean> {
    const task = this.taskQueue.get(taskId);
    if (!task) return false;

    if (task.status === 'processing') {
      // Mark for cancellation - the processing will check this flag
      task.status = 'cancelled';
      this.processingTasks.delete(taskId);
    } else if (task.status === 'pending') {
      task.status = 'cancelled';
    } else {
      return false; // Cannot cancel completed or failed tasks
    }

    this.notifyTaskListeners(task);
    this.notifyQueueListeners();
    return true;
  }

  /**
   * Retry failed task
   */
  async retryTask(taskId: string): Promise<boolean> {
    const task = this.taskQueue.get(taskId);
    if (!task || task.status !== 'failed') return false;

    if (task.retryCount >= task.maxRetries) return false;

    task.status = 'pending';
    task.retryCount++;
    task.error = undefined;
    task.progress = undefined;

    this.notifyTaskListeners(task);
    this.notifyQueueListeners();

    // Try to start processing
    this.processNextTask();

    return true;
  }

  /**
   * Get queue statistics
   */
  getQueueStats(): TaskQueueStats {
    const tasks = Array.from(this.taskQueue.values());
    const completedTasks = tasks.filter((t) => t.status === 'completed');

    const averageProcessingTime =
      completedTasks.length > 0
        ? completedTasks.reduce((sum, t) => sum + (t.actualTime || 0), 0) /
          completedTasks.length
        : 0;

    const pendingTasks = tasks.filter((t) => t.status === 'pending');
    const queueWaitTime =
      pendingTasks.length > 0
        ? pendingTasks.reduce(
            (sum, t) => sum + (Date.now() - t.createdAt.getTime()),
            0
          ) / pendingTasks.length
        : 0;

    return {
      totalTasks: tasks.length,
      pendingTasks: pendingTasks.length,
      processingTasks: tasks.filter((t) => t.status === 'processing').length,
      completedTasks: completedTasks.length,
      failedTasks: tasks.filter((t) => t.status === 'failed').length,
      averageProcessingTime,
      queueWaitTime,
    };
  }

  /**
   * Subscribe to task updates
   */
  subscribeToTask(
    taskId: string,
    callback: (task: WatermarkTask) => void
  ): () => void {
    this.taskListeners.set(taskId, callback);

    // Send current state immediately
    const task = this.taskQueue.get(taskId);
    if (task) {
      callback(task);
    }

    return () => {
      this.taskListeners.delete(taskId);
    };
  }

  /**
   * Subscribe to queue updates
   */
  subscribeToQueue(callback: (stats: TaskQueueStats) => void): () => void {
    this.queueListeners.add(callback);

    // Send current stats immediately
    callback(this.getQueueStats());

    return () => {
      this.queueListeners.delete(callback);
    };
  }

  /**
   * Clean up old tasks
   */
  cleanupOldTasks(maxAge: number = 24 * 60 * 60 * 1000): number {
    const cutoffTime = Date.now() - maxAge;
    let cleanedCount = 0;

    for (const [taskId, task] of this.taskQueue.entries()) {
      if (
        task.createdAt.getTime() < cutoffTime &&
        (task.status === 'completed' ||
          task.status === 'failed' ||
          task.status === 'cancelled')
      ) {
        // Clean up file URLs
        if (task.result?.processedImageUrl) {
          URL.revokeObjectURL(task.result.processedImageUrl);
        }

        this.taskQueue.delete(taskId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.notifyQueueListeners();
    }

    return cleanedCount;
  }

  /**
   * Start queue processor
   */
  private startQueueProcessor(): void {
    setInterval(() => {
      this.processNextTask();

      // Clean up old tasks every hour
      if (Math.random() < 0.1) {
        // 10% chance each interval
        this.cleanupOldTasks();
      }
    }, 1000); // Check every second
  }

  /**
   * Process next task in queue
   */
  private async processNextTask(): Promise<void> {
    if (this.processingTasks.size >= this.maxConcurrentTasks) {
      return; // At capacity
    }

    // Find next task to process (by priority and creation time)
    const pendingTasks = Array.from(this.taskQueue.values())
      .filter((task) => task.status === 'pending')
      .sort((a, b) => {
        // Sort by priority first, then by creation time
        const priorityOrder = { high: 3, normal: 2, low: 1 };
        const priorityDiff =
          priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return a.createdAt.getTime() - b.createdAt.getTime();
      });

    const nextTask = pendingTasks[0];
    if (!nextTask) return;

    // Start processing
    this.processingTasks.add(nextTask.id);
    nextTask.status = 'processing';
    nextTask.startedAt = new Date();

    this.notifyTaskListeners(nextTask);
    this.notifyQueueListeners();

    try {
      await this.processTask(nextTask);
    } catch (error) {
      console.error(`Task ${nextTask.id} processing error:`, error);
      nextTask.status = 'failed';
      nextTask.error = error instanceof Error ? error.message : 'Unknown error';
    } finally {
      this.processingTasks.delete(nextTask.id);
      nextTask.completedAt = new Date();

      if (nextTask.startedAt) {
        nextTask.actualTime =
          nextTask.completedAt.getTime() - nextTask.startedAt.getTime();
      }

      this.notifyTaskListeners(nextTask);
      this.notifyQueueListeners();
    }
  }

  /**
   * Process individual task
   */
  private async processTask(task: WatermarkTask): Promise<void> {
    const progressCallback = (progress: RemovalProgress) => {
      // Check if task was cancelled
      if (task.status === 'cancelled') {
        throw new Error('Task was cancelled');
      }

      task.progress = progress;
      this.notifyTaskListeners(task);
    };

    // Perform watermark removal
    const result =
      await AdvancedWatermarkRemovalService.removeWatermarksAdvanced(
        task.file,
        task.regions,
        task.options,
        progressCallback
      );

    if (result.success) {
      // Assess quality
      const qualityAssessment = await this.assessResultQuality(task, result);

      // Check if quality is acceptable
      if (qualityAssessment.score < 0.6 && task.retryCount < task.maxRetries) {
        // Quality too low, retry with different settings
        task.status = 'pending';
        task.retryCount++;
        task.options = this.adjustOptionsForRetry(
          task.options,
          qualityAssessment
        );
        return;
      }

      task.status = 'completed';
      task.result = {
        ...result,
        qualityAssessment,
      } as any;
    } else {
      throw new Error(result.error || 'Processing failed');
    }
  }

  /**
   * Assess result quality
   */
  private async assessResultQuality(
    task: WatermarkTask,
    result: RemovalResult
  ): Promise<QualityAssessment> {
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Basic quality checks
    const visualQuality = result.qualityScore;

    if (result.qualityScore < 0.7) {
      issues.push('Low overall quality score');
      recommendations.push('Try higher quality settings');
    }

    if (result.processingTime > (task.estimatedTime || 0) * 2) {
      issues.push('Processing took longer than expected');
    }

    // Check file size change
    const sizeRatio =
      result.metadata.processedSize / result.metadata.originalSize;
    if (sizeRatio > 1.5) {
      issues.push('Processed file is significantly larger');
      recommendations.push('Consider compression options');
    } else if (sizeRatio < 0.5) {
      issues.push('Processed file is significantly smaller');
      recommendations.push('Check if quality was preserved');
    }

    // Simulate advanced quality metrics
    const ssim = Math.max(
      0,
      Math.min(1, result.qualityScore + (Math.random() - 0.5) * 0.2)
    );
    const psnr = Math.max(20, Math.min(50, 30 + result.qualityScore * 20));
    const mse = Math.max(0, (1 - result.qualityScore) * 1000);

    const overallScore =
      (result.qualityScore + ssim + Math.min(psnr / 40, 1)) / 3;

    return {
      score: overallScore,
      metrics: {
        ssim,
        psnr,
        mse,
        visualQuality,
      },
      issues,
      recommendations,
    };
  }

  /**
   * Adjust options for retry based on quality assessment
   */
  private adjustOptionsForRetry(
    options: AdvancedRemovalOptions,
    assessment: QualityAssessment
  ): AdvancedRemovalOptions {
    const newOptions = { ...options };

    // If quality is low, try higher quality settings
    if (assessment.score < 0.6) {
      newOptions.quality = 'high';
      newOptions.iterations = Math.min(options.iterations + 1, 5);
      newOptions.preserveDetails = true;
      newOptions.enableDenoising = true;
      newOptions.enableColorCorrection = true;
    }

    // If processing was too slow, try faster settings
    if (assessment.issues.includes('Processing took longer than expected')) {
      newOptions.quality = 'balanced';
      newOptions.iterations = Math.max(options.iterations - 1, 1);
    }

    return newOptions;
  }

  /**
   * Estimate processing time
   */
  private estimateProcessingTime(
    file: File,
    regions: WatermarkRegion[],
    options: Partial<AdvancedRemovalOptions>
  ): number {
    const baseTime = 2000; // 2 seconds base
    const sizeMultiplier = Math.sqrt(file.size / (1024 * 1024)); // Size in MB
    const regionMultiplier = 1 + regions.length * 0.5;

    const qualityMultiplier = {
      fast: 0.5,
      balanced: 1.0,
      high: 2.0,
    }[options.quality || 'balanced'];

    const iterationMultiplier = 1 + (options.iterations || 3) * 0.3;

    return Math.round(
      baseTime *
        sizeMultiplier *
        regionMultiplier *
        qualityMultiplier *
        iterationMultiplier
    );
  }

  /**
   * Generate unique task ID
   */
  private generateTaskId(): string {
    return `wm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Notify task listeners
   */
  private notifyTaskListeners(task: WatermarkTask): void {
    const listener = this.taskListeners.get(task.id);
    if (listener) {
      listener(task);
    }
  }

  /**
   * Notify queue listeners
   */
  private notifyQueueListeners(): void {
    const stats = this.getQueueStats();
    this.queueListeners.forEach((listener) => listener(stats));
  }

  /**
   * Get task history for analytics
   */
  getTaskHistory(limit: number = 100): WatermarkTask[] {
    return Array.from(this.taskQueue.values())
      .filter((task) => task.status === 'completed' || task.status === 'failed')
      .sort(
        (a, b) =>
          (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0)
      )
      .slice(0, limit);
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): {
    averageProcessingTime: number;
    successRate: number;
    averageQualityScore: number;
    throughput: number; // tasks per hour
  } {
    const completedTasks = Array.from(this.taskQueue.values()).filter(
      (task) => task.status === 'completed'
    );

    const failedTasks = Array.from(this.taskQueue.values()).filter(
      (task) => task.status === 'failed'
    );

    const totalTasks = completedTasks.length + failedTasks.length;

    const averageProcessingTime =
      completedTasks.length > 0
        ? completedTasks.reduce((sum, t) => sum + (t.actualTime || 0), 0) /
          completedTasks.length
        : 0;

    const successRate = totalTasks > 0 ? completedTasks.length / totalTasks : 0;

    const averageQualityScore =
      completedTasks.length > 0
        ? completedTasks.reduce(
            (sum, t) => sum + (t.result?.qualityScore || 0),
            0
          ) / completedTasks.length
        : 0;

    // Calculate throughput based on last 24 hours
    const last24Hours = Date.now() - 24 * 60 * 60 * 1000;
    const recentTasks = completedTasks.filter(
      (t) => (t.completedAt?.getTime() || 0) > last24Hours
    );
    const throughput = recentTasks.length; // tasks per 24 hours

    return {
      averageProcessingTime,
      successRate,
      averageQualityScore,
      throughput,
    };
  }

  /**
   * Set maximum concurrent tasks
   */
  setMaxConcurrentTasks(max: number): void {
    this.maxConcurrentTasks = Math.max(1, Math.min(10, max));
  }

  /**
   * Get current processing capacity
   */
  getProcessingCapacity(): {
    current: number;
    maximum: number;
    available: number;
  } {
    return {
      current: this.processingTasks.size,
      maximum: this.maxConcurrentTasks,
      available: this.maxConcurrentTasks - this.processingTasks.size,
    };
  }
}
