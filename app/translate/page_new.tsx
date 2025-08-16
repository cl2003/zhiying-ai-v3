'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useToast } from '@/components/ui/simple-toast';

interface UploadFile {
  file: File;
  preview: string;
  id: string;
}

export default function TranslatePage() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const [uploadedFile, setUploadedFile] = useState<UploadFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [showPreview, setShowPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((files: FileList) => {
    const file = files[0];
    if (!file) return;

    // 验证文件类型 - 支持更多格式
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.type)) {
      showError('请上传 PDF、JPG、PNG、DOC 或 DOCX 文件');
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

  const startTranslation = async () => {
    if (!uploadedFile) return;

    setIsProcessing(true);
    setProgress(0);

    // 模拟处理过程
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          setResult('translation_complete');
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const resetTranslation = () => {
    setUploadedFile(null);
    setResult(null);
    setProgress(0);
    setIsProcessing(false);
    setShowPreview(false);
  };

  const removeFile = () => {
    setUploadedFile(null);
    setResult(null);
  };

  const togglePreview = () => {
    setShowPreview(!showPreview);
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
                <span className="text-xl text-blue-600">🌐</span>
                <span className="text-lg font-semibold text-gray-900">
                  AI智能翻译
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
        {/* 简单的三步提示 */}
        <div className="mb-8 flex items-center justify-between rounded-xl bg-blue-50 p-4">
          <div className="flex items-center space-x-8">
            <div className="flex items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                1
              </div>
              <span className="ml-2 text-sm text-gray-700">上传文件</span>
            </div>
            <span className="text-gray-400">→</span>
            <div className="flex items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                2
              </div>
              <span className="ml-2 text-sm text-gray-700">AI翻译</span>
            </div>
            <span className="text-gray-400">→</span>
            <div className="flex items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                3
              </div>
              <span className="ml-2 text-sm text-gray-700">下载结果</span>
            </div>
          </div>
          <button className="text-sm text-blue-600 hover:text-blue-700">
            <span className="mr-1">❓</span>帮助
          </button>
        </div>

        {!isProcessing && !result && (
          /* 主要上传区域 */
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            {/* 上传区域 */}
            <div
              className={`border-3 relative cursor-pointer rounded-xl border-dashed p-12 text-center transition-all ${
                dragActive
                  ? 'border-solid border-blue-600 bg-blue-50'
                  : uploadedFile
                    ? 'border-gray-300'
                    : 'border-gray-300 hover:border-blue-600 hover:bg-gray-50'
              }`}
              style={{ minHeight: '300px' }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => !uploadedFile && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleFileInput}
              />

              {uploadedFile ? (
                <div className="flex items-center justify-center">
                  <span className="mr-4 text-4xl text-blue-600">📄</span>
                  <div className="text-left">
                    <p className="font-medium text-gray-900">
                      {uploadedFile.file.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {(uploadedFile.file.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                  <button
                    className="ml-4 text-sm text-red-600 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile();
                    }}
                  >
                    <span className="mr-1">✖️</span>更换文件
                  </button>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center">
                  <span className="mb-4 text-6xl text-gray-300">☁️</span>
                  <h3 className="mb-2 text-xl font-semibold text-gray-700">
                    拖拽文件到此处
                  </h3>
                  <p className="mb-4 text-gray-500">或点击选择文件</p>
                  <p className="text-sm text-gray-400">
                    支持 PDF、JPG、PNG、DOC、DOCX 格式，最大 10MB
                  </p>
                </div>
              )}
            </div>

            {/* 简化的语言选择 */}
            {uploadedFile && (
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm text-gray-600">
                    源语言
                  </label>
                  <select
                    value={sourceLanguage}
                    onChange={(e) => setSourceLanguage(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="auto">自动检测</option>
                    <option value="zh">中文</option>
                    <option value="en">英语</option>
                    <option value="ja">日语</option>
                    <option value="ko">韩语</option>
                    <option value="fr">法语</option>
                    <option value="de">德语</option>
                    <option value="es">西班牙语</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm text-gray-600">
                    目标语言
                  </label>
                  <select
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="en">英语</option>
                    <option value="zh">中文</option>
                    <option value="ja">日语</option>
                    <option value="ko">韩语</option>
                    <option value="fr">法语</option>
                    <option value="de">德语</option>
                    <option value="es">西班牙语</option>
                  </select>
                </div>
              </div>
            )}

            {/* 开始翻译按钮 */}
            <button
              onClick={startTranslation}
              disabled={!uploadedFile}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-4 text-lg font-medium text-white transition-all hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="mr-2">🌐</span>开始翻译
            </button>
          </div>
        )}

        {/* 处理中状态 */}
        {isProcessing && (
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600">
                <span className="animate-pulse text-3xl text-white">🌐</span>
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                正在翻译中...
              </h3>
              <p className="mb-6 text-gray-600">AI正在处理您的文档，请稍候</p>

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
                <span>{Math.max(0, Math.ceil((100 - progress) * 0.1))}</span> 秒
              </p>
            </div>
          </div>
        )}

        {/* 结果展示 */}
        {result && (
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                <span className="mr-2 text-green-500">✅</span>翻译完成！
              </h3>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={resetTranslation}
              >
                <span>🔄</span>
              </button>
            </div>

            {/* 结果预览区 */}
            <div className="mb-6 rounded-xl bg-gray-50 p-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  翻译预览
                </span>
                <button
                  className="text-sm text-blue-600 hover:text-blue-700"
                  onClick={togglePreview}
                >
                  <span className="mr-1">👁️</span>查看详情
                </button>
              </div>

              {/* 简单预览 */}
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <span className="mb-3 block text-4xl text-green-600">📄</span>
                  <p className="font-medium text-gray-900">
                    document_translated.pdf
                  </p>
                  <p className="text-sm text-gray-500">3.1 MB</p>
                </div>
              </div>

              {/* 详细预览 */}
              {showPreview && (
                <div className="mt-4 border-t pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="mb-2 text-sm text-gray-600">原文（中文）</p>
                      <div className="rounded-lg bg-white p-4 text-sm">
                        <p>这是一份示例文档...</p>
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-sm text-gray-600">译文（英文）</p>
                      <div className="rounded-lg bg-white p-4 text-sm">
                        <p>This is a sample document...</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 下载按钮 */}
            <button className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
              <span className="mr-2">⬇️</span>下载翻译文件
            </button>

            {/* 满意度反馈 */}
            <div className="mt-6 text-center">
              <p className="mb-2 text-sm text-gray-600">翻译效果如何？</p>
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
      </main>
    </div>
  );
}
