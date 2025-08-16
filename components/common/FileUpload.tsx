'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  FileProcessingService,
  SUPPORTED_FILE_TYPES,
  type FilePreviewInfo,
} from '@/lib/services/file-processing';
import { useAuth } from '@/stores/auth';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileSelect?: (file: File, preview: FilePreviewInfo) => void;
  onFileUpload?: (result: any) => void;
  onError?: (error: string) => void;
  acceptedFileTypes?: Record<string, string>;
  maxFileSize?: number;
  multiple?: boolean;
  className?: string;
  disabled?: boolean;
}

interface UploadedFile {
  file: File;
  preview: FilePreviewInfo;
  uploadResult?: any;
  uploading?: boolean;
  error?: string;
}

export function FileUpload({
  onFileSelect,
  onFileUpload,
  onError,
  acceptedFileTypes = SUPPORTED_FILE_TYPES.TRANSLATION,
  maxFileSize,
  multiple = false,
  className,
  disabled = false,
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const { user, visitorId } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件选择
  const handleFiles = useCallback(
    async (files: File[]) => {
      if (disabled) return;

      const newFiles: UploadedFile[] = [];

      for (const file of files) {
        // 验证文件
        const validation = FileProcessingService.validateFile(
          file,
          acceptedFileTypes,
          maxFileSize
        );

        if (!validation.isValid) {
          onError?.(validation.error || '文件验证失败');
          continue;
        }

        try {
          // 生成预览
          const preview = await FileProcessingService.generatePreview(file);

          const uploadedFile: UploadedFile = {
            file,
            preview,
            uploading: false,
          };

          newFiles.push(uploadedFile);
          onFileSelect?.(file, preview);
        } catch (error) {
          console.error('File preview generation failed:', error);
          onError?.('文件预览生成失败');
        }
      }

      if (!multiple) {
        setUploadedFiles(newFiles.slice(0, 1));
      } else {
        setUploadedFiles((prev) => [...prev, ...newFiles]);
      }
    },
    [acceptedFileTypes, maxFileSize, multiple, disabled, onFileSelect, onError]
  );

  // 上传文件到服务器
  const uploadFile = useCallback(
    async (fileIndex: number) => {
      const uploadedFile = uploadedFiles[fileIndex];
      if (!uploadedFile || uploadedFile.uploading) return;

      // 更新上传状态
      setUploadedFiles((prev) =>
        prev.map((f, i) =>
          i === fileIndex ? { ...f, uploading: true, error: undefined } : f
        )
      );

      try {
        const result = await FileProcessingService.uploadFile(
          uploadedFile.file,
          user?.id,
          visitorId || undefined
        );

        if (result.success) {
          setUploadedFiles((prev) =>
            prev.map((f, i) =>
              i === fileIndex
                ? { ...f, uploading: false, uploadResult: result }
                : f
            )
          );
          onFileUpload?.(result);
        } else {
          setUploadedFiles((prev) =>
            prev.map((f, i) =>
              i === fileIndex
                ? { ...f, uploading: false, error: result.error }
                : f
            )
          );
          onError?.(result.error || '文件上传失败');
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : '文件上传失败';
        setUploadedFiles((prev) =>
          prev.map((f, i) =>
            i === fileIndex
              ? { ...f, uploading: false, error: errorMessage }
              : f
          )
        );
        onError?.(errorMessage);
      }
    },
    [uploadedFiles, user?.id, visitorId, onFileUpload, onError]
  );

  // 删除文件
  const removeFile = useCallback((fileIndex: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== fileIndex));
  }, []);

  // 转换文件类型格式为 react-dropzone 需要的格式
  const convertToDropzoneAccept = (types: Record<string, string>) => {
    const result: Record<string, string[]> = {};
    Object.entries(types).forEach(([mimeType, extension]) => {
      result[mimeType] = [extension];
    });
    return result;
  };

  // 使用 react-dropzone
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFiles,
    accept: convertToDropzoneAccept(acceptedFileTypes),
    maxSize: maxFileSize,
    multiple,
    disabled,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 获取支持的文件类型文本
  const getSupportedTypesText = (): string => {
    const extensions = Object.values(acceptedFileTypes);
    return extensions.join(', ').toUpperCase();
  };

  return (
    <div className={cn('w-full', className)}>
      {/* 文件上传区域 */}
      <div
        {...getRootProps()}
        className={cn(
          'relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300',
          {
            'border-indigo-500 bg-indigo-50': isDragActive || dragActive,
            'border-gray-300 hover:border-indigo-400 hover:bg-gray-50':
              !isDragActive && !disabled,
            'cursor-not-allowed border-gray-200 bg-gray-100': disabled,
          }
        )}
      >
        <input {...getInputProps()} ref={fileInputRef} />

        <div className="flex flex-col items-center space-y-4">
          <div
            className={cn(
              'flex h-16 w-16 items-center justify-center rounded-full',
              {
                'bg-indigo-100': isDragActive || dragActive,
                'bg-gray-100': !isDragActive && !disabled,
                'bg-gray-200': disabled,
              }
            )}
          >
            <svg
              className={cn('h-8 w-8', {
                'text-indigo-600': isDragActive || dragActive,
                'text-gray-400': !isDragActive && !disabled,
                'text-gray-300': disabled,
              })}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>

          <div>
            <p
              className={cn('text-lg font-medium', {
                'text-indigo-600': isDragActive || dragActive,
                'text-gray-700': !isDragActive && !disabled,
                'text-gray-400': disabled,
              })}
            >
              {isDragActive ? '释放文件到此处' : '拖拽文件到此处'}
            </p>
            <p
              className={cn('mt-1 text-sm', {
                'text-gray-500': !disabled,
                'text-gray-400': disabled,
              })}
            >
              或点击选择文件
            </p>
          </div>

          <div className="text-xs text-gray-400">
            <p>支持格式: {getSupportedTypesText()}</p>
            {maxFileSize && <p>最大大小: {formatFileSize(maxFileSize)}</p>}
          </div>
        </div>
      </div>

      {/* 文件列表 */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6 space-y-4">
          <h4 className="text-sm font-medium text-gray-700">已选择的文件</h4>

          {uploadedFiles.map((uploadedFile, index) => (
            <div
              key={index}
              className="flex items-center space-x-4 rounded-lg border border-gray-200 bg-white p-4"
            >
              {/* 文件预览 */}
              <div className="flex-shrink-0">
                {uploadedFile.preview.type === 'image' &&
                uploadedFile.preview.thumbnailUrl ? (
                  <img
                    src={uploadedFile.preview.thumbnailUrl}
                    alt="预览"
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                    <svg
                      className="h-6 w-6 text-gray-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* 文件信息 */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {uploadedFile.file.name}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(uploadedFile.file.size)} •{' '}
                  {uploadedFile.file.type}
                </p>

                {uploadedFile.error && (
                  <p className="mt-1 text-xs text-red-600">
                    {uploadedFile.error}
                  </p>
                )}
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center space-x-2">
                {!uploadedFile.uploadResult && !uploadedFile.uploading && (
                  <button
                    onClick={() => uploadFile(index)}
                    className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    上传
                  </button>
                )}

                {uploadedFile.uploading && (
                  <div className="flex items-center space-x-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
                    <span className="text-xs text-gray-500">上传中...</span>
                  </div>
                )}

                {uploadedFile.uploadResult && (
                  <div className="flex items-center space-x-1">
                    <svg
                      className="h-4 w-4 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-xs text-green-600">已上传</span>
                  </div>
                )}

                <button
                  onClick={() => removeFile(index)}
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
