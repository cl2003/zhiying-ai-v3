/**
 * Batch Watermark Detection Hook
 * Manages batch watermark detection state and operations
 */

import { useState, useCallback } from 'react';
import {
  WatermarkDetectionResult,
  DetectionOptions,
} from '@/lib/services/watermark-detection';

export interface BatchDetectionFile {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  result?: WatermarkDetectionResult;
  error?: string;
}

export interface BatchDetectionOptions extends Partial<DetectionOptions> {
  maxFiles?: number;
}

export interface BatchDetectionSummary {
  totalFiles: number;
  successfulFiles: number;
  failedFiles: number;
  totalRegionsDetected: number;
  averageConfidence: number;
  processingTime: number;
}

export function useBatchWatermarkDetection(
  options: BatchDetectionOptions = {}
) {
  const [files, setFiles] = useState<BatchDetectionFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [summary, setSummary] = useState<BatchDetectionSummary | null>(null);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });

  const maxFiles = options.maxFiles || 10;

  // Add files to batch
  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      const newFiles: BatchDetectionFile[] = [];
      const filesToAdd = Array.from(fileList).slice(0, maxFiles - files.length);

      filesToAdd.forEach((file, index) => {
        const preview = URL.createObjectURL(file);
        newFiles.push({
          id: `${Date.now()}_${index}`,
          file,
          preview,
          status: 'pending',
        });
      });

      setFiles((prev) => [...prev, ...newFiles]);
      return newFiles.length;
    },
    [files.length, maxFiles]
  );

  // Remove file from batch
  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      const fileToRemove = prev.find((f) => f.id === id);
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return updated;
    });
  }, []);

  // Clear all files
  const clearAll = useCallback(() => {
    files.forEach((f) => {
      if (f.preview) {
        URL.revokeObjectURL(f.preview);
      }
    });
    setFiles([]);
    setSummary(null);
    setProgress({ completed: 0, total: 0 });
  }, [files]);

  // Update file status
  const updateFileStatus = useCallback(
    (
      id: string,
      status: BatchDetectionFile['status'],
      result?: WatermarkDetectionResult,
      error?: string
    ) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status, result, error } : f))
      );
    },
    []
  );

  // Start batch detection
  const startBatchDetection = useCallback(async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setProgress({ completed: 0, total: files.length });

    // Reset all files to processing status
    setFiles((prev) =>
      prev.map((f) => ({ ...f, status: 'processing' as const }))
    );

    try {
      // Prepare form data
      const formData = new FormData();
      files.forEach((batchFile, index) => {
        formData.append(`file${index}`, batchFile.file);
      });

      // Add detection options
      const detectionOptions = {
        sensitivity: options.sensitivity || 'medium',
        minConfidence: options.minConfidence || 0.6,
        maxRegions: options.maxRegions || 10,
        detectText: options.detectText !== false,
        detectLogos: options.detectLogos !== false,
        detectPatterns: options.detectPatterns !== false,
        maxFiles: maxFiles,
      };
      formData.append('options', JSON.stringify(detectionOptions));

      // Call batch detection API
      const response = await fetch('/api/watermark/batch-detect', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Batch detection failed');
      }

      // Update files with results
      setFiles((prev) =>
        prev.map((batchFile) => {
          const result = data.data.results?.find(
            (r: any) => r.fileName === batchFile.file.name
          );
          const error = data.data.errors?.find(
            (e: any) => e.fileName === batchFile.file.name
          );

          if (result) {
            return {
              ...batchFile,
              status: 'completed' as const,
              result: result.detectionResult,
            };
          } else if (error) {
            return {
              ...batchFile,
              status: 'error' as const,
              error: error.error,
            };
          } else {
            return {
              ...batchFile,
              status: 'error' as const,
              error: 'Unknown error occurred',
            };
          }
        })
      );

      // Set summary
      setSummary(data.data.summary);
      setProgress({ completed: files.length, total: files.length });
    } catch (error) {
      console.error('Batch detection error:', error);

      // Mark all files as error
      setFiles((prev) =>
        prev.map((f) => ({
          ...f,
          status: 'error' as const,
          error: error instanceof Error ? error.message : 'Processing failed',
        }))
      );

      setProgress({ completed: 0, total: files.length });
    } finally {
      setIsProcessing(false);
    }
  }, [files, options, isProcessing, maxFiles]);

  // Get files by status
  const getFilesByStatus = useCallback(
    (status: BatchDetectionFile['status']) => {
      return files.filter((f) => f.status === status);
    },
    [files]
  );

  // Get files with watermarks
  const getFilesWithWatermarks = useCallback(() => {
    return files.filter((f) => f.result?.hasWatermark);
  }, [files]);

  // Get files without watermarks
  const getCleanFiles = useCallback(() => {
    return files.filter((f) => f.result && !f.result.hasWatermark);
  }, [files]);

  // Get total regions detected
  const getTotalRegions = useCallback(() => {
    return files.reduce((sum, f) => sum + (f.result?.regions.length || 0), 0);
  }, [files]);

  // Get average confidence
  const getAverageConfidence = useCallback(() => {
    const completedFiles = files.filter((f) => f.result);
    if (completedFiles.length === 0) return 0;

    const totalConfidence = completedFiles.reduce(
      (sum, f) => sum + (f.result?.confidence || 0),
      0
    );
    return totalConfidence / completedFiles.length;
  }, [files]);

  // Check if can add more files
  const canAddMoreFiles = useCallback(() => {
    return files.length < maxFiles && !isProcessing;
  }, [files.length, maxFiles, isProcessing]);

  // Get processing progress percentage
  const getProgressPercentage = useCallback(() => {
    if (progress.total === 0) return 0;
    return Math.round((progress.completed / progress.total) * 100);
  }, [progress]);

  // Export results for further processing
  const exportResults = useCallback(() => {
    return {
      files: files.map((f) => ({
        fileName: f.file.name,
        fileSize: f.file.size,
        status: f.status,
        hasWatermark: f.result?.hasWatermark || false,
        confidence: f.result?.confidence || 0,
        regionsCount: f.result?.regions.length || 0,
        regions: f.result?.regions || [],
        error: f.error,
      })),
      summary: {
        totalFiles: files.length,
        completedFiles: getFilesByStatus('completed').length,
        errorFiles: getFilesByStatus('error').length,
        filesWithWatermarksCount: getFilesWithWatermarks().length,
        cleanFilesCount: getCleanFiles().length,
        totalRegions: getTotalRegions(),
        averageConfidence: getAverageConfidence(),
      },
    };
  }, [
    files,
    getFilesByStatus,
    getFilesWithWatermarks,
    getCleanFiles,
    getTotalRegions,
    getAverageConfidence,
  ]);

  return {
    // State
    files,
    isProcessing,
    summary,
    progress,
    maxFiles,

    // Actions
    addFiles,
    removeFile,
    clearAll,
    updateFileStatus,
    startBatchDetection,

    // Computed values
    getFilesByStatus,
    getFilesWithWatermarks,
    getCleanFiles,
    getTotalRegions,
    getAverageConfidence,
    canAddMoreFiles,
    getProgressPercentage,
    exportResults,

    // Status counts
    pendingCount: getFilesByStatus('pending').length,
    processingCount: getFilesByStatus('processing').length,
    completedCount: getFilesByStatus('completed').length,
    errorCount: getFilesByStatus('error').length,
    watermarkCount: getFilesWithWatermarks().length,
    cleanCount: getCleanFiles().length,
  };
}

// Hook for single file detection with batch capabilities
export function useWatermarkDetection() {
  const batchHook = useBatchWatermarkDetection({ maxFiles: 1 });

  const detectSingle = useCallback(
    async (file: File, options?: Partial<DetectionOptions>) => {
      batchHook.clearAll();
      batchHook.addFiles([file]);

      // Update options if provided
      if (options) {
        Object.assign(batchHook, { options });
      }

      await batchHook.startBatchDetection();

      const result = batchHook.files[0];
      return result?.result || null;
    },
    [batchHook]
  );

  return {
    ...batchHook,
    detectSingle,
  };
}
