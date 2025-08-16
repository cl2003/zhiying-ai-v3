'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import FunctionTabs from '@/components/common/FunctionTabs';
import { FileUpload } from '@/components/common/FileUpload';
import { SUPPORTED_FILE_TYPES } from '@/lib/services/file-processing';

export default function AIEditPage() {
  // 基础状态
  const [hasImage, setHasImage] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [processedImage, setProcessedImage] = useState<string>('');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState('');
  const [showComparison, setShowComparison] = useState(false);

  // 参数调节
  const [edgeSmooth, setEdgeSmooth] = useState(50);
  const [featherAmount, setFeatherAmount] = useState(30);
  const [cutoutPrecision, setCutoutPrecision] = useState(80);
  const [preserveHairDetail, setPreserveHairDetail] = useState(true);
  const [smartEdgeDetection, setSmartEdgeDetection] = useState(true);
  const [selectedBackground, setSelectedBackground] =
    useState<string>('transparent');

  const imageRef = useRef<HTMLImageElement>(null);

  // 工具配置
  const toolConfig = {
    portrait: [
      { id: 'beautify', icon: 'fas fa-magic', label: '一键美颜' },
      { id: 'bigEyes', icon: 'fas fa-eye', label: '大眼' },
      { id: 'slimFace', icon: 'fas fa-smile', label: '瘦脸' },
      { id: 'whitening', icon: 'fas fa-sun', label: '美白' },
    ],
    background: [
      { id: 'cutout', icon: 'fas fa-cut', label: '智能抠图' },
      { id: 'changeBackground', icon: 'fas fa-exchange-alt', label: '换背景' },
      { id: 'blur', icon: 'fas fa-blur', label: '背景虚化' },
      { id: 'sceneTransform', icon: 'fas fa-moon', label: '场景转换' },
    ],
    enhance: [
      { id: 'superResolution', icon: 'fas fa-expand', label: '超分辨率' },
      { id: 'oldPhotoRestore', icon: 'fas fa-history', label: '老照片修复' },
      { id: 'colorize', icon: 'fas fa-palette', label: '黑白上色' },
      { id: 'denoise', icon: 'fas fa-adjust', label: '去噪优化' },
    ],
    creative: [
      { id: 'oilPainting', icon: 'fas fa-brush', label: '油画风格' },
      { id: 'sketch', icon: 'fas fa-pencil-alt', label: '素描风格' },
      { id: 'smartFilter', icon: 'fas fa-filter', label: '智能滤镜' },
      { id: 'creativeCompose', icon: 'fas fa-layer-group', label: '创意合成' },
    ],
  };

  // 预设模板
  const presetTemplates = [
    {
      id: 'idPhoto',
      image:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=100&fit=crop',
      label: '证件照',
    },
    {
      id: 'socialAvatar',
      image:
        'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=150&h=100&fit=crop',
      label: '社交头像',
    },
    {
      id: 'resumePhoto',
      image:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=100&fit=crop',
      label: '简历照片',
    },
    {
      id: 'artisticPhoto',
      image:
        'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=100&fit=crop',
      label: '艺术写真',
    },
  ];

  // 背景库
  const backgroundLibrary = [
    { id: 'transparent', type: 'color', value: 'transparent', label: '透明' },
    {
      id: 'gradient1',
      type: 'image',
      value:
        'https://images.unsplash.com/photo-1557683316-973673baf926?w=100&h=64&fit=crop',
      label: '渐变背景',
    },
    {
      id: 'gradient2',
      type: 'image',
      value:
        'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=100&h=64&fit=crop',
      label: '渐变背景',
    },
    {
      id: 'nature',
      type: 'image',
      value:
        'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=100&h=64&fit=crop',
      label: '自然背景',
    },
    {
      id: 'starry',
      type: 'image',
      value:
        'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=100&h=64&fit=crop',
      label: '星空背景',
    },
  ];

  // 事件处理函数
  const handleToolSelect = (toolId: string) => {
    setSelectedTool(toolId);
  };

  const handleFileSelect = (file: File, preview: any) => {
    if (preview.thumbnailUrl) {
      setUploadedImage(preview.thumbnailUrl);
      setHasImage(true);
      setProcessedImage('');
    }
  };

  const handleFileUpload = (result: any) => {
    console.log('File uploaded:', result);
  };

  const handleUploadError = (error: string) => {
    console.error('Upload error:', error);
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 25, 25));
  };

  const handleApplyEffect = async () => {
    if (!uploadedImage || !selectedTool) return;

    setIsProcessing(true);
    setProcessingProgress(0);
    setProcessingStep('准备处理...');

    try {
      const steps = [
        '分析图像内容...',
        '应用AI算法...',
        '优化处理效果...',
        '生成最终结果...',
      ];

      for (let i = 0; i < steps.length; i++) {
        setProcessingStep(steps[i]);
        setProcessingProgress((i + 1) * 25);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      setProcessedImage(uploadedImage);
      setProcessingProgress(100);
      setProcessingStep('处理完成！');
    } catch (error) {
      console.error('Processing error:', error);
      alert('处理失败，请重试');
    } finally {
      setTimeout(() => {
        setIsProcessing(false);
        setProcessingProgress(0);
        setProcessingStep('');
      }, 1000);
    }
  };

  const handlePreviewEffect = () => {
    setShowComparison(true);
  };

  const handleDownload = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = 'ai-edited-image.jpg';
      link.click();
    }
  };

  const handleReset = () => {
    setProcessedImage('');
    setSelectedTool(null);
    setShowComparison(false);
  };

  const handleUndo = () => {
    console.log('Undo');
  };

  const handleRedo = () => {
    console.log('Redo');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="mr-4 text-gray-500 hover:text-gray-700">
                <i className="fas fa-arrow-left text-lg"></i>
              </Link>
              <div className="flex items-center space-x-2">
                <i className="fas fa-wand-magic-sparkles text-xl text-indigo-600"></i>
                <span className="text-lg font-semibold text-gray-900">
                  AI图像处理
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="free-badge rounded-full px-3 py-1 text-xs text-white">
                永久免费
              </span>
              <div className="text-right">
                <p className="text-xs text-gray-500">今日剩余</p>
                <p className="text-sm font-semibold text-gray-900">
                  <span>10</span>
                  <span>次</span>
                </p>
              </div>
              <Link
                href="/pricing"
                className="text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                升级专业版
              </Link>
              <Link
                href="/login"
                className="text-sm text-gray-500 hover:text-indigo-600"
              >
                <i className="fas fa-user-circle text-xl"></i>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="pb-10 pt-20">
        {/* 功能导航Tab栏 */}
        <FunctionTabs />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold text-gray-900">
              AI图像处理
            </h1>
            <p className="text-gray-600">
              智能人像美化、背景处理、图像增强、创意效果，一键搞定专业级图片
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            {/* 左侧：工具面板 */}
            <div className="space-y-6 lg:col-span-1">
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  功能选择
                </h3>

                {/* 人像美化 */}
                <div className="mb-6">
                  <h4 className="mb-3 text-sm font-medium text-gray-700">
                    <i className="fas fa-user-circle mr-2 text-pink-500"></i>
                    人像美化
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {toolConfig.portrait.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleToolSelect(tool.id)}
                        className={`rounded-lg p-3 text-center transition-all hover:scale-105 hover:shadow-md ${
                          selectedTool === tool.id
                            ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg'
                            : 'bg-gray-50 hover:bg-pink-50'
                        }`}
                      >
                        <i
                          className={`${tool.icon} text-xl ${selectedTool === tool.id ? 'text-white' : 'text-gray-600'} mb-1`}
                        ></i>
                        <p className="text-xs">{tool.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 背景处理 */}
                <div className="mb-6">
                  <h4 className="mb-3 text-sm font-medium text-gray-700">
                    <i className="fas fa-image mr-2 text-blue-500"></i>背景处理
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {toolConfig.background.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleToolSelect(tool.id)}
                        className={`rounded-lg p-3 text-center transition-all hover:scale-105 hover:shadow-md ${
                          selectedTool === tool.id
                            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                            : 'bg-gray-50 hover:bg-blue-50'
                        }`}
                      >
                        <i
                          className={`${tool.icon} text-xl ${selectedTool === tool.id ? 'text-white' : 'text-gray-600'} mb-1`}
                        ></i>
                        <p className="text-xs">{tool.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 图像增强 */}
                <div className="mb-6">
                  <h4 className="mb-3 text-sm font-medium text-gray-700">
                    <i className="fas fa-sparkles mr-2 text-green-500"></i>
                    图像增强
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {toolConfig.enhance.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleToolSelect(tool.id)}
                        className={`rounded-lg p-3 text-center transition-all hover:scale-105 hover:shadow-md ${
                          selectedTool === tool.id
                            ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                            : 'bg-gray-50 hover:bg-green-50'
                        }`}
                      >
                        <i
                          className={`${tool.icon} text-xl ${selectedTool === tool.id ? 'text-white' : 'text-gray-600'} mb-1`}
                        ></i>
                        <p className="text-xs">{tool.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 创意效果 */}
                <div>
                  <h4 className="mb-3 text-sm font-medium text-gray-700">
                    <i className="fas fa-paint-brush mr-2 text-purple-500"></i>
                    创意效果
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {toolConfig.creative.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleToolSelect(tool.id)}
                        className={`rounded-lg p-3 text-center transition-all hover:scale-105 hover:shadow-md ${
                          selectedTool === tool.id
                            ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                            : 'bg-gray-50 hover:bg-purple-50'
                        }`}
                      >
                        <i
                          className={`${tool.icon} text-xl ${selectedTool === tool.id ? 'text-white' : 'text-gray-600'} mb-1`}
                        ></i>
                        <p className="text-xs">{tool.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 中间：编辑区域 */}
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    编辑区域
                  </h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={handleUndo}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                    >
                      <i className="fas fa-undo mr-1"></i>撤销
                    </button>
                    <button
                      onClick={handleRedo}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                    >
                      <i className="fas fa-redo mr-1"></i>重做
                    </button>
                    <button
                      onClick={handleReset}
                      className="rounded-lg bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-100"
                    >
                      <i className="fas fa-sync-alt mr-1"></i>重置
                    </button>
                  </div>
                </div>

                {/* 图片展示区域 */}
                {!hasImage ? (
                  <div className="rounded-xl border-2 border-dashed border-gray-300 p-8 text-center transition-all hover:border-orange-400 hover:bg-orange-50">
                    <FileUpload
                      acceptedFileTypes={SUPPORTED_FILE_TYPES.IMAGES}
                      maxFileSize={10 * 1024 * 1024}
                      onFileSelect={handleFileSelect}
                      onFileUpload={handleFileUpload}
                      onError={handleUploadError}
                    />
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-xl bg-gray-100">
                    <div className="relative">
                      <img
                        ref={imageRef}
                        src={processedImage || uploadedImage}
                        alt="编辑图片"
                        className="w-full"
                        style={{ transform: `scale(${zoomLevel / 100})` }}
                      />

                      {/* 处理中的覆盖层 */}
                      {isProcessing && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <div className="max-w-sm rounded-lg bg-white p-6">
                            <div className="text-center">
                              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-orange-600"></div>
                              <p className="mb-2 text-sm font-medium text-gray-900">
                                {processingStep}
                              </p>
                              <div className="h-2 w-full rounded-full bg-gray-200">
                                <div
                                  className="h-2 rounded-full bg-orange-600 transition-all duration-300"
                                  style={{ width: `${processingProgress}%` }}
                                ></div>
                              </div>
                              <p className="mt-2 text-xs text-gray-500">
                                {processingProgress}%
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 工具栏 */}
                {hasImage && (
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={handleZoomOut}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <i className="fas fa-search-minus text-lg"></i>
                      </button>
                      <span className="text-sm text-gray-600">
                        {zoomLevel}%
                      </span>
                      <button
                        onClick={handleZoomIn}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <i className="fas fa-search-plus text-lg"></i>
                      </button>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={handlePreviewEffect}
                        className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                      >
                        <i className="fas fa-columns mr-1"></i>对比
                      </button>
                      <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200">
                        <i className="fas fa-expand mr-1"></i>全屏
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 应用效果按钮 */}
              {hasImage && selectedTool && (
                <div className="flex space-x-4">
                  <button
                    onClick={handlePreviewEffect}
                    className="flex-1 rounded-xl bg-gray-200 py-4 text-lg font-medium text-gray-700 transition-colors hover:bg-gray-300"
                  >
                    <i className="fas fa-eye mr-2"></i>预览效果
                  </button>
                  <button
                    onClick={handleApplyEffect}
                    disabled={isProcessing}
                    className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 py-4 text-lg font-medium text-white shadow-xl transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <i className="fas fa-check mr-2"></i>应用效果
                  </button>
                </div>
              )}
            </div>

            {/* 右侧：参数调节 */}
            <div className="space-y-6 lg:col-span-1">
              {/* 参数调节面板 */}
              {selectedTool === 'cutout' && (
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    <i className="fas fa-sliders-h mr-2 text-orange-600"></i>
                    参数调节
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        边缘平滑度
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={edgeSmooth}
                          onChange={(e) =>
                            setEdgeSmooth(Number(e.target.value))
                          }
                          className="flex-1"
                          style={{
                            background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${edgeSmooth}%, #E5E7EB ${edgeSmooth}%, #E5E7EB 100%)`,
                          }}
                        />
                        <span className="w-12 text-right text-sm text-gray-600">
                          {edgeSmooth}%
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        羽化程度
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={featherAmount}
                          onChange={(e) =>
                            setFeatherAmount(Number(e.target.value))
                          }
                          className="flex-1"
                          style={{
                            background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${featherAmount}%, #E5E7EB ${featherAmount}%, #E5E7EB 100%)`,
                          }}
                        />
                        <span className="w-12 text-right text-sm text-gray-600">
                          {featherAmount}%
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        抠图精度
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={cutoutPrecision}
                          onChange={(e) =>
                            setCutoutPrecision(Number(e.target.value))
                          }
                          className="flex-1"
                          style={{
                            background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${cutoutPrecision}%, #E5E7EB ${cutoutPrecision}%, #E5E7EB 100%)`,
                          }}
                        />
                        <span className="w-12 text-right text-sm text-gray-600">
                          {cutoutPrecision}%
                        </span>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={preserveHairDetail}
                          onChange={(e) =>
                            setPreserveHairDetail(e.target.checked)
                          }
                          className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-2 text-gray-700">保留头发细节</span>
                      </label>
                      <label className="mt-2 flex items-center">
                        <input
                          type="checkbox"
                          checked={smartEdgeDetection}
                          onChange={(e) =>
                            setSmartEdgeDetection(e.target.checked)
                          }
                          className="h-4 w-4 rounded text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-2 text-gray-700">智能边缘检测</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* 预设模板 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-star mr-2 text-orange-600"></i>预设模板
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {presetTemplates.map((template) => (
                    <button
                      key={template.id}
                      className="group relative overflow-hidden rounded-lg transition-transform hover:scale-105"
                    >
                      <img
                        src={template.image}
                        alt={template.label}
                        className="h-20 w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent">
                        <p className="p-2 text-xs text-white">
                          {template.label}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 背景选择 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-images mr-2 text-orange-600"></i>背景库
                </h3>
                <div className="mb-4 grid grid-cols-3 gap-2">
                  {backgroundLibrary.map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setSelectedBackground(bg.id)}
                      className={`relative overflow-hidden rounded-lg ${
                        selectedBackground === bg.id
                          ? 'border-2 border-orange-500'
                          : 'border border-gray-200'
                      }`}
                    >
                      {bg.type === 'color' ? (
                        <div className="flex h-16 w-full items-center justify-center bg-white">
                          <i className="fas fa-times text-gray-400"></i>
                        </div>
                      ) : (
                        <img
                          src={bg.value}
                          alt={bg.label}
                          className="h-16 w-full object-cover"
                        />
                      )}
                      {bg.id === 'transparent' && (
                        <p className="absolute bottom-0 left-0 right-0 bg-black/50 p-1 text-xs text-white">
                          透明
                        </p>
                      )}
                    </button>
                  ))}
                  <button className="group relative overflow-hidden rounded-lg border border-gray-200 hover:border-gray-300">
                    <div className="flex h-16 w-full items-center justify-center bg-gray-100 group-hover:bg-gray-200">
                      <i className="fas fa-plus text-gray-400"></i>
                    </div>
                  </button>
                </div>
                <button className="w-full text-sm font-medium text-orange-600 hover:text-orange-700">
                  浏览更多背景 →
                </button>
              </div>

              {/* 使用技巧 */}
              <div className="rounded-2xl bg-orange-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-gray-900">
                  <i className="fas fa-lightbulb mr-2 text-orange-600"></i>
                  使用技巧
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-orange-500"></i>
                    <span>抠图时确保主体边缘清晰，效果更佳</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-orange-500"></i>
                    <span>人像美化建议使用轻度参数，保持自然</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-orange-500"></i>
                    <span>批量处理时可保存预设，提高效率</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 效果对比模态框 */}
      {showComparison && processedImage && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="flex h-full items-center justify-center p-4">
            <div className="max-h-[90vh] w-full max-w-6xl overflow-hidden rounded-3xl bg-white">
              <div className="flex items-center justify-between border-b p-6">
                <h3 className="text-xl font-bold text-gray-900">效果对比</h3>
                <button
                  onClick={() => setShowComparison(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>

              <div className="p-6">
                <div
                  className="relative mb-6 overflow-hidden rounded-xl"
                  style={{ height: '500px' }}
                >
                  <img
                    src={processedImage}
                    alt="处理后"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 w-1/2 overflow-hidden border-r-2 border-white">
                    <img
                      src={uploadedImage}
                      alt="原图"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 rounded-lg bg-black/50 px-3 py-1 text-sm text-white">
                      原图
                    </div>
                  </div>
                  <div className="absolute right-4 top-4 rounded-lg bg-black/50 px-3 py-1 text-sm text-white">
                    处理后
                  </div>
                  <div className="absolute inset-y-0 left-1/2 flex -translate-x-1/2 transform items-center">
                    <div className="cursor-ew-resize rounded-full bg-white p-2 shadow-lg">
                      <i className="fas fa-arrows-alt-h text-gray-600"></i>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      <i className="fas fa-info-circle mr-1 text-orange-500"></i>
                      拖动中间滑块对比效果
                    </span>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleReset}
                      className="rounded-lg border border-gray-300 px-6 py-2 text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      重新编辑
                    </button>
                    <button
                      onClick={handleDownload}
                      className="rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-6 py-2 text-white transition-transform hover:scale-105"
                    >
                      <i className="fas fa-download mr-2"></i>保存图片
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
