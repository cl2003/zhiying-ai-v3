/**
 * Enhanced Watermark Processing Hook with Task Management
 * Integrates watermark removal with task queue and real-time progress updates
 */

import { useState, useCallback, useEffect } from 'react';
import {
  WatermarkTaskManager,
  WatermarkTask,
} from '@/lib/services/watermark-task-manager';
import { WatermarkRegion } from '@/lib/services/watermark-detection';
import { RemovalOptions } from '@/lib/services/watermark-removal';
import { webSocketManager } from '@/lib/services/websocket-manager';
import { useAuth } from '@/stores/auth';

export interface EnhancedWatermarkProcessingState {
  // Task management
  currentTask: WatermarkTask | null;
  taskHistory: WatermarkTask[];

  // Queue status
  queuePosition: number;
  estimatedWaitTime: number;

  // Real-time progress
  isConnected: boolean;
  connectionId: string | null;

  // Results
  processedImages: Array<{
    taskId: string;
    originalImageUrl: string;
    processedImageUrl: string;
    qualityScore: number;
    timestamp: Date;
  }>;
}

export interface EnhancedWatermarkProcessingActions {
  // Task operations
  createRemovalTask: (
    file: File,
    regions: WatermarkRegion[],
    options?: Partial<RemovalOptions>
  ) => Promise<string>;

  cancelTask: (taskId: string) => Promise<boolean>;
  retryTask: (taskId: string) => Promise<boolean>;

  // Real-time updates
  subscribeToTask: (taskId: string) => void;
  unsubscribeFromTask: (taskId: string) => void;

  // History management
  getTaskHistory: () => WatermarkTask[];
  clearHistory: () => void;

  // Connection management
  connect: () => Promise<void>;
  disconnect: () => void;
}

const initialState: EnhancedWatermarkProcessingState = {
  currentTask: null,
  taskHistory: [],
  queuePosition: 0,
  estimatedWaitTime: 0,
  isConnected: false,
  connectionId: null,
  processedImages: [],
};

export function useEnhancedWatermarkProcessing(): EnhancedWatermarkProcessingState &
  EnhancedWatermarkProcessingActions {
  const [state, setState] =
    useState<EnhancedWatermarkProcessingState>(initialState);
  const { user, visitorId } = useAuth();
  const taskManager = WatermarkTaskManager.getInstance();

  // Initialize WebSocket connection
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [user?.id, visitorId]);

  // Listen for task updates
  useEffect(() => {
    if (!state.currentTask) return;

    const unsubscribe = taskManager.subscribeToTask(
      state.currentTask.id,
      (updatedTask) => {
        setState((prev) => ({
          ...prev,
          currentTask: updatedTask,
        }));

        // Update history
        setState((prev) => ({
          ...prev,
          taskHistory: prev.taskHistory.map((task) =>
            task.id === updatedTask.id ? updatedTask : task
          ),
        }));

        // Add to processed images if completed successfully
        if (
          updatedTask.status === 'completed' &&
          updatedTask.result?.processedImageUrl
        ) {
          const newProcessedImage = {
            taskId: updatedTask.id,
            originalImageUrl: URL.createObjectURL(updatedTask.file),
            processedImageUrl: updatedTask.result.processedImageUrl,
            qualityScore: updatedTask.result.qualityScore || 0.8,
            timestamp: new Date(),
          };

          setState((prev) => ({
            ...prev,
            processedImages: [newProcessedImage, ...prev.processedImages],
          }));
        }
      }
    );

    return unsubscribe;
  }, [state.currentTask?.id, taskManager]);

  // Listen for queue updates
  useEffect(() => {
    const unsubscribe = taskManager.subscribeToQueue((stats) => {
      if (state.currentTask) {
        const queuePosition = stats.pendingTasks;
        const estimatedWaitTime = stats.queueWaitTime;

        setState((prev) => ({
          ...prev,
          queuePosition,
          estimatedWaitTime,
        }));
      }
    });

    return unsubscribe;
  }, [state.currentTask?.id, taskManager]);

  const connect = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        userId: user?.id || '',
        visitorId: visitorId || '',
      });

      const response = await fetch(`/api/websocket?${params}`);
      const data = await response.json();

      if (data.success) {
        setState((prev) => ({
          ...prev,
          connectionId: data.data.connectionId,
          isConnected: true,
        }));
      }
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
    }
  }, [user?.id, visitorId]);

  const disconnect = useCallback(() => {
    if (state.connectionId) {
      // Close WebSocket connection
      setState((prev) => ({
        ...prev,
        isConnected: false,
        connectionId: null,
      }));
    }
  }, [state.connectionId]);

  const createRemovalTask = useCallback(
    async (
      file: File,
      regions: WatermarkRegion[],
      options: Partial<RemovalOptions> = {}
    ): Promise<string> => {
      try {
        // Upload file first
        const formData = new FormData();
        formData.append('file', file);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(uploadData.error || 'File upload failed');
        }

        // Create task
        const taskId = await taskManager.addTask(
          file,
          regions,
          {
            method: 'inpainting',
            quality: 'balanced',
            preserveDetails: true,
            iterations: 3,
            ...options,
          },
          visitorId || 'anonymous',
          user?.id,
          'normal'
        );

        const task = taskManager.getTask(taskId);

        if (task) {
          setState((prev) => ({
            ...prev,
            currentTask: task,
            taskHistory: [task, ...prev.taskHistory],
          }));

          // Subscribe to real-time updates
          subscribeToTask(taskId);
        }

        return taskId;
      } catch (error) {
        console.error('Failed to create removal task:', error);
        throw error;
      }
    },
    [user?.id, visitorId, taskManager]
  );

  const cancelTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      try {
        const success = await taskManager.cancelTask(taskId);

        if (success && state.currentTask?.id === taskId) {
          setState((prev) => ({
            ...prev,
            currentTask: null,
          }));
        }

        return success;
      } catch (error) {
        console.error('Failed to cancel task:', error);
        return false;
      }
    },
    [taskManager, state.currentTask?.id]
  );

  const retryTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      try {
        const success = await taskManager.retryTask(taskId);

        if (success) {
          const task = taskManager.getTask(taskId);
          if (task) {
            setState((prev) => ({
              ...prev,
              currentTask: task,
            }));
            subscribeToTask(taskId);
          }
        }

        return success;
      } catch (error) {
        console.error('Failed to retry task:', error);
        return false;
      }
    },
    [taskManager]
  );

  const subscribeToTask = useCallback(
    (taskId: string) => {
      if (!state.connectionId) return;

      webSocketManager.subscribeToTask(state.connectionId, taskId);
    },
    [state.connectionId]
  );

  const unsubscribeFromTask = useCallback(
    (taskId: string) => {
      if (!state.connectionId) return;

      webSocketManager.unsubscribeFromTask(state.connectionId, taskId);
    },
    [state.connectionId]
  );

  const getTaskHistory = useCallback((): WatermarkTask[] => {
    const userTasks = user?.id
      ? taskManager.getTasksByUser(user.id)
      : taskManager.getTasksByVisitor(visitorId || '');

    return userTasks;
  }, [user?.id, visitorId, taskManager]);

  const clearHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      taskHistory: [],
      processedImages: [],
    }));
  }, []);

  return {
    ...state,
    createRemovalTask,
    cancelTask,
    retryTask,
    subscribeToTask,
    unsubscribeFromTask,
    getTaskHistory,
    clearHistory,
    connect,
    disconnect,
  };
}

// Helper hook that combines basic watermark processing with enhanced task management
export function useWatermarkProcessingWithTaskManagement() {
  const enhancedProcessing = useEnhancedWatermarkProcessing();
  const [quotaUsed, setQuotaUsed] = useState(0);
  const [dailyLimit] = useState(10);

  const processWithQuotaAndTaskManagement = useCallback(
    async (
      file: File,
      regions: WatermarkRegion[],
      options?: Partial<RemovalOptions>
    ) => {
      if (quotaUsed >= dailyLimit) {
        throw new Error('Daily quota exceeded. Please upgrade to continue.');
      }

      const taskId = await enhancedProcessing.createRemovalTask(
        file,
        regions,
        options
      );

      // Wait for task completion or failure
      return new Promise<void>((resolve, reject) => {
        const checkTask = () => {
          const task = enhancedProcessing.currentTask;

          if (task?.id === taskId) {
            if (task.status === 'completed') {
              setQuotaUsed((prev) => prev + 1);
              resolve();
            } else if (task.status === 'failed') {
              reject(new Error(task.error || 'Task failed'));
            } else {
              // Still processing, check again later
              setTimeout(checkTask, 1000);
            }
          }
        };

        checkTask();
      });
    },
    [enhancedProcessing, quotaUsed, dailyLimit]
  );

  return {
    ...enhancedProcessing,
    processWithQuotaAndTaskManagement,
    quotaUsed,
    quotaRemaining: Math.max(0, dailyLimit - quotaUsed),
    dailyLimit,
    isQuotaExceeded: quotaUsed >= dailyLimit,
  };
}
