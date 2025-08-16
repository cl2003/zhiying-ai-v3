'use client';

import { useState, useCallback } from 'react';
import { useI18n } from '@/lib/i18n/hooks';
import { ImageProcessingService } from '@/lib/services/image-processing';
import {
  WatermarkDetectionService,
  WatermarkDetectionResult,
  DetectionOptions,
} from '@/lib/services/watermark-detection';

interface BatchFile {
  file: File;
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: WatermarkDetectionResult;
  error?: string;
}

interface BatchWatermarkDetectionProps {
  maxFiles?: number;
  onComplete?: (results: BatchFile[]) => void;
  onProgress?: (completed: number, total: number) => void;
}

export function BatchWatermarkDetection({
  maxFiles = 10,
  onComplete,
  onProgress,
}: BatchWatermarkDetectionProps) {
  const { t } = useI18n();
  const [files, setFiles] = useState<BatchFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const addFiles = useCallback(
    (fileList: FileList) => {
      const newFiles: BatchFile[] = [];

      for (
        let i = 0;
        i < Math.min(fileList.length, maxFiles - files.length);
        i++
      ) {
        const file = fileList[i];

        // 验证文件
        const validation = ImageProcessingService.validateImage(file);
        if (validation.valid) {
          newFiles.push({
            file,
            id: `${Date.now()}_${i}`,
            status: 'pending',
            progress: 0,
          });
        }
      }

      setFiles((prev) => [...prev, ...newFiles]);
    },
    [files.length, maxFiles]
  );

  const removeFile = useCallback((fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  }, []);

  const startBatchDetection = useCallback(async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    const updatedFiles = [...files];

    try {
      for (let i = 0; i < updatedFiles.length; i++) {
        const file = updatedFiles[i];

        // 更新状态为处理中
        file.status = 'processing';
        file.progress = 0;
        setFiles([...updatedFiles]);

        try {
          // 执行水印检测
          const result = await WatermarkDetectionService.detectWatermarks(
            file.file,
            {
              sensitivity: 'medium',
              minConfidence: 0.6,
              maxRegions: 10,
              detectText: true,
              detectLogos: true,
              detectPatterns: true,
            }
          );

          file.status = 'completed';
          file.progress = 100;
          file.result = result;
        } catch (error) {
          file.status = 'failed';
          file.error =
            error instanceof Error ? error.message : 'Detection failed';
        }

        setFiles([...updatedFiles]);
        onProgress?.(i + 1, updatedFiles.length);
      }

      onComplete?.(updatedFiles);
    } catch (error) {
      console.error('Batch detection failed:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [files, isProcessing, onComplete, onProgress]);

  const clearAll = useCallback(() => {
    setFiles([]);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        addFiles(e.target.files);
      }
    },
    [addFiles]
  );

  const getStatusIcon = (status: BatchFile['status']) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'processing':
        return '🔄';
      case 'completed':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '⏳';
    }
  };

  const getStatusText = (file: BatchFile) => {
    switch (file.status) {
      case 'pending':
        return t('watermark.batch.pending');
      case 'processing':
        return `${t('watermark.batch.processing')} ${file.progress}%`;
      case 'completed':
        const watermarkCount = file.result?.regions?.length || 0;
        return `${t('watermark.batch.completed')} - ${watermarkCount} ${t('watermark.batch.watermarksFound')}`;
      case 'failed':
        return `${t('watermark.batch.failed')}: ${file.error}`;
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* 文件上传区域 */}
      <div
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="space-y-4">
          <div className="text-4xl">📁</div>
          <div>
            <p className="text-lg font-medium text-gray-700">
              {t('watermark.batch.uploadTitle')}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {t('watermark.batch.uploadDescription', { max: maxFiles })}
            </p>
          </div>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
            id="batch-file-input"
          />
          <button
            type="button"
            onClick={() => document.getElementById('batch-file-input')?.click()}
            className="rounded-lg bg-blue-500 px-6 py-2 text-white transition-colors hover:bg-blue-600"
            disabled={files.length >= maxFiles}
          >
            {t('watermark.batch.selectFiles')}
          </button>
        </div>
      </div>

      {/* 文件列表 */}
      {files.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {t('watermark.batch.fileList')} ({files.length}/{maxFiles})
            </h3>
            <div className="space-x-3">
              <button
                onClick={startBatchDetection}
                disabled={isProcessing}
                className="rounded-lg bg-green-500 px-4 py-2 text-white transition-colors hover:bg-green-600 disabled:opacity-50"
              >
                {isProcessing
                  ? t('watermark.batch.processing')
                  : t('watermark.batch.startDetection')}
              </button>
              <button
                onClick={clearAll}
                disabled={isProcessing}
                className="rounded-lg bg-red-500 px-4 py-2 text-white transition-colors hover:bg-red-600 disabled:opacity-50"
              >
                {t('watermark.batch.clearAll')}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-lg bg-gray-50 p-4"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{getStatusIcon(file.status)}</span>
                  <div>
                    <p className="font-medium text-gray-800">
                      {file.file.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {(file.file.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {getStatusText(file)}
                    </p>
                    {file.status === 'processing' && (
                      <div className="mt-1 h-2 w-32 rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all"
                          style={{ width: `${file.progress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {!isProcessing && (
                    <button
                      onClick={() => removeFile(file.id)}
                      className="text-xl text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
