'use client';

import React, { useState } from 'react';
import { type FilePreviewInfo } from '@/lib/services/file-processing';
import { cn } from '@/lib/utils';

interface FilePreviewProps {
  file: File;
  preview: FilePreviewInfo;
  className?: string;
  showMetadata?: boolean;
  onRemove?: () => void;
}

export function FilePreview({
  file,
  preview,
  className,
  showMetadata = true,
  onRemove,
}: FilePreviewProps) {
  const [imageError, setImageError] = useState(false);

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 格式化日期
  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  // 获取文件图标
  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return (
        <svg
          className="h-8 w-8 text-blue-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    if (type === 'application/pdf') {
      return (
        <svg
          className="h-8 w-8 text-red-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    if (
      type === 'application/msword' ||
      type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return (
        <svg
          className="h-8 w-8 text-blue-600"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    return (
      <svg
        className="h-8 w-8 text-gray-500"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
          clipRule="evenodd"
        />
      </svg>
    );
  };

  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4',
        className
      )}
    >
      <div className="flex items-start space-x-4">
        {/* 文件预览/图标 */}
        <div className="flex-shrink-0">
          {preview.type === 'image' && preview.previewUrl && !imageError ? (
            <div className="relative">
              <img
                src={preview.previewUrl}
                alt={file.name}
                className="h-20 w-20 rounded-lg object-cover"
                onError={() => setImageError(true)}
              />
              {preview.thumbnailUrl && (
                <div className="absolute inset-0 rounded-lg bg-black bg-opacity-0 transition-opacity hover:bg-opacity-10" />
              )}
            </div>
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-50">
              {getFileIcon(file.type)}
            </div>
          )}
        </div>

        {/* 文件信息 */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <h4 className="truncate text-sm font-medium text-gray-900">
                {file.name}
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                {formatFileSize(file.size)} • {file.type}
              </p>
            </div>

            {/* 删除按钮 */}
            {onRemove && (
              <button
                onClick={onRemove}
                className="ml-2 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                title="删除文件"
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
            )}
          </div>

          {/* 详细信息 */}
          {showMetadata && (
            <div className="mt-3 space-y-1">
              <div className="flex items-center text-xs text-gray-500">
                <span className="font-medium">类型:</span>
                <span className="ml-1">
                  {preview.type === 'image' && '图片文件'}
                  {preview.type === 'document' && '文档文件'}
                  {preview.type === 'unsupported' && '不支持预览'}
                </span>
              </div>

              <div className="flex items-center text-xs text-gray-500">
                <span className="font-medium">修改时间:</span>
                <span className="ml-1">{formatDate(file.lastModified)}</span>
              </div>

              {preview.type === 'image' && (
                <div className="flex items-center text-xs text-gray-500">
                  <span className="font-medium">预览:</span>
                  <span className="ml-1">
                    {preview.previewUrl ? '可预览' : '无法生成预览'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 处理状态指示器 */}
          <div className="mt-3 flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <span className="text-xs text-green-600">已准备</span>
            </div>
          </div>
        </div>
      </div>

      {/* 图片预览模态框 */}
      {preview.type === 'image' && preview.previewUrl && (
        <ImagePreviewModal
          src={preview.previewUrl}
          alt={file.name}
          trigger={
            <button className="mt-3 w-full rounded-md bg-gray-50 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
              点击查看大图
            </button>
          }
        />
      )}
    </div>
  );
}

// 图片预览模态框组件
interface ImagePreviewModalProps {
  src: string;
  alt: string;
  trigger: React.ReactNode;
}

function ImagePreviewModal({ src, alt, trigger }: ImagePreviewModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div onClick={() => setIsOpen(true)}>{trigger}</div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative max-h-[90vh] max-w-[90vw]">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300"
            >
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <img
              src={src}
              alt={alt}
              className="max-h-full max-w-full rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
}
