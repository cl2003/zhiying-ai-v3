'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useToast } from '@/components/ui/simple-toast';

interface UploadFile {
  file: File;
  preview: string;
  id: string;
}

export default function WatermarkPage() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const [uploadedFile, setUploadedFile] = useState<UploadFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((files: FileList) => {
    const file = files[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      showError('请上传图片文件');
      return;
    }

    // 验证文件大小 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      showError('文件大小不能超过 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const newFile: UploadFile = {
        file,
        preview: e.target?.result as string,
        id: Date.now().toString(),
      };
      setUploadedFile(newFile);
      setResult(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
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
        handleFiles(e.target.files);
      }
    },
    [handleFiles]
  );

  const startRemoval = async () => {
    if (!uploadedFile) return;

    setIsProcessing(true);
    setProgress(0);

    // 模拟处理过程
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          setResult('watermark_removed');
          return 100;
        }
        return prev + 8;
      });
    }, 400);
  };

  const resetRemoval = () => {
    setUploadedFile(null);
    setResult(null);
    setProgress(0);
    setIsProcessing(false);
    setShowComparison(false);
  };

  const removeImage = () => {
    setUploadedFile(null);
    setResult(null);
  };

  const toggleComparison = () => {
    setShowComparison(!showComparison);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 简化的顶部导航 */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                ←
              </Link>
              <div className="flex items-center space-x-2">
                <span className="text-xl text-purple-600">🧹</span>
                <span className="text-lg font-semibold text-gray-900">
                  AI去水印
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="animate-pulse rounded-full bg-gradient-to-r from-green-500 to-green-600 px-3 py-1 text-xs text-white">
                永久免费
              </span>
              <div className="text-right">
                <p className="text-xs text-gray-500">今日剩余</p>
                <p className="text-sm font-semibold text-gray-900">10次</p>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容区域 */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* 简单的说明 */}
        <div className="mb-8 flex items-center justify-between rounded-xl bg-purple-50 p-4">
          <div className="flex items-center space-x-2">
            <span className="text-lg text-purple-600">🪄</span>
            <span className="text-sm text-gray-700">
              AI自动识别水印，智能修复背景，效果自然无痕
            </span>
          </div>
          <button className="text-sm text-purple-600 hover:text-purple-700">
            <span className="mr-1">▶️</span>查看示例
          </button>
        </div>

        {!isProcessing && !result && (
          /* 主要上传区域 */
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            {/* 上传区域 */}
            <div
              className={`relative cursor-pointer rounded-xl p-12 text-center transition-all ${
                dragActive
                  ? 'bg-purple-50'
                  : uploadedFile
                    ? ''
                    : 'hover:bg-gray-50'
              }`}
              style={{
                minHeight: '300px',
                border: dragActive ? '3px solid #8b5cf6' : '3px dashed #e5e7eb',
              }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => !uploadedFile && fileInputRef.current?.click()}
              onMouseEnter={(e) => {
                if (!uploadedFile && !dragActive) {
                  e.currentTarget.style.borderColor = '#8b5cf6';
                }
              }}
              onMouseLeave={(e) => {
                if (!uploadedFile && !dragActive) {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileInput}
              />

              {uploadedFile ? (
                <div className="text-center">
                  <img
                    src={uploadedFile.preview}
                    alt="预览图片"
                    className="mx-auto mb-4 max-h-64 rounded-lg shadow-lg"
                  />
                  <button
                    className="text-sm text-red-600 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage();
                    }}
                  >
                    <span className="mr-1">❌</span>更换图片
                  </button>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center">
                  <span className="mb-4 text-6xl text-gray-300">🖼️</span>
                  <h3 className="mb-2 text-xl font-semibold text-gray-700">
                    拖拽图片到此处
                  </h3>
                  <p className="mb-4 text-gray-500">或点击选择图片</p>
                  <p className="text-sm text-gray-400">
                    支持 JPG、PNG、WEBP 格式，最大 10MB
                  </p>
                </div>
              )}
            </div>

            {/* 开始处理按钮 */}
            <button
              onClick={startRemoval}
              disabled={!uploadedFile}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-4 text-lg font-medium text-white transition-all hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="mr-2">🧹</span>去除水印
            </button>

            {/* 示例效果展示 */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="mb-2 text-sm text-gray-600">处理前</p>
                <div className="relative overflow-hidden rounded-lg bg-gray-100 p-4">
                  <div className="relative flex h-32 w-full items-center justify-center rounded bg-gradient-to-br from-blue-200 to-purple-200">
                    <span className="absolute rotate-45 transform text-xl font-bold text-red-500 opacity-50">
                      WATERMARK
                    </span>
                    <span className="text-gray-600">原图示例</span>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <p className="mb-2 text-sm text-gray-600">处理后</p>
                <div className="rounded-lg bg-gray-100 p-4">
                  <div className="flex h-32 w-full items-center justify-center rounded bg-gradient-to-br from-blue-200 to-purple-200">
                    <span className="text-gray-600">清洁效果</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 处理中状态 */}
        {isProcessing && (
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600">
                <span className="animate-pulse text-3xl text-white">🧹</span>
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                正在去除水印...
              </h3>
              <p className="mb-6 text-gray-600">AI正在智能识别并清除图片水印</p>

              {/* 进度条 */}
              <div className="mb-4 h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="relative h-3 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 animate-pulse bg-white opacity-30"></div>
                </div>
              </div>

              <p className="text-sm text-gray-500">
                预计剩余{' '}
                <span>{Math.max(0, Math.ceil((100 - progress) * 0.12))}</span>{' '}
                秒
              </p>
            </div>
          </div>
        )}

        {/* 结果展示 */}
        {result && (
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                <span className="mr-2 text-green-500">✅</span>水印去除完成！
              </h3>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={resetRemoval}
              >
                <span>🔄</span>
              </button>
            </div>

            {/* 对比展示 */}
            <div className="mb-6 rounded-xl bg-gray-50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  效果对比
                </span>
                <button
                  className="text-sm text-purple-600 hover:text-purple-700"
                  onClick={toggleComparison}
                >
                  <span className="mr-1">👁️</span>查看对比
                </button>
              </div>

              {/* 对比图展示 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="mb-2 text-sm text-gray-600">处理前</p>
                  <div className="rounded-lg bg-white p-2">
                    {uploadedFile && (
                      <img
                        src={uploadedFile.preview}
                        alt="原图"
                        className="h-40 w-full rounded object-cover"
                      />
                    )}
                  </div>
                </div>
                <div className="text-center">
                  <p className="mb-2 text-sm text-gray-600">处理后</p>
                  <div className="rounded-lg bg-white p-2">
                    {uploadedFile && (
                      <img
                        src={uploadedFile.preview}
                        alt="处理后"
                        className="h-40 w-full rounded object-cover brightness-105 filter"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* 详细对比 */}
              {showComparison && (
                <div className="mt-4 border-t pt-4">
                  <div className="grid grid-cols-3 gap-4 text-center text-sm">
                    <div>
                      <p className="mb-1 text-gray-600">识别精度</p>
                      <p className="font-semibold text-green-600">99.8%</p>
                    </div>
                    <div>
                      <p className="mb-1 text-gray-600">清除效果</p>
                      <p className="font-semibold text-green-600">完美</p>
                    </div>
                    <div>
                      <p className="mb-1 text-gray-600">处理时间</p>
                      <p className="font-semibold text-green-600">12秒</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 下载按钮 */}
            <button className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
              <span className="mr-2">⬇️</span>下载处理后图片
            </button>

            {/* 满意度反馈 */}
            <div className="mt-6 text-center">
              <p className="mb-2 text-sm text-gray-600">处理效果如何？</p>
              <div className="flex items-center justify-center space-x-2">
                <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
                  <span className="mr-1">👍</span>满意
                </button>
                <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
                  <span className="mr-1">👎</span>不满意
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 升级提示 */}
        {result && (
          <div className="mt-8 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="mb-1 font-semibold text-gray-900">
                  想要更多？升级专业版
                </h4>
                <p className="text-sm text-gray-600">
                  批量处理 · 高分辨率 · 复杂水印 · 优先处理
                </p>
              </div>
              <button className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2 text-sm font-medium text-white hover:shadow-lg">
                ¥29/月
              </button>
            </div>
          </div>
        )}

        {/* 底部说明 */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p>智能识别各类水印 · 自然修复背景 · 保持图片质量</p>
          <p className="mt-2">
            <Link
              href="/features#watermark"
              className="text-purple-600 hover:text-purple-700"
            >
              了解更多功能
            </Link>
            <span className="mx-2">·</span>
            <Link
              href="/help"
              className="text-purple-600 hover:text-purple-700"
            >
              常见问题
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
