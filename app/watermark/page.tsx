'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import FunctionTabs from '@/components/common/FunctionTabs';
import { WatermarkRegion } from '@/lib/services/watermark-detection';
import { useToast } from '@/components/ui/simple-toast';

interface UploadFile {
  file: File;
  preview: string;
  id: string;
}

interface ProcessingProgress {
  stage:
    | 'preparing'
    | 'uploading'
    | 'processing'
    | 'downloading'
    | 'finalizing';
  progress: number;
  message: string;
  estimatedTimeRemaining?: number;
}

interface TextBox {
  id: string;
  text: string;
  position: { top: string; left: string; width: string; height: string };
  confidence: number;
  selected: boolean;
  bbox: number[];
  location?: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
}

export default function WatermarkPage() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const [uploadedFile, setUploadedFile] = useState<UploadFile | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [processingMode, setProcessingMode] = useState('smart');
  const [repairStrength, setRepairStrength] = useState(80);
  const [edgeSmooth, setEdgeSmooth] = useState(60);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [processingStep, setProcessingStep] = useState(1);
  const [processingProgress, setProcessingProgress] =
    useState<ProcessingProgress | null>(null);
  const [detectedWatermarks, setDetectedWatermarks] = useState<
    WatermarkRegion[]
  >([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  // 新增OCR相关状态
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [ocrType, setOcrType] = useState<
    'auto' | 'accurate' | 'webimage' | 'handwriting'
  >('accurate'); // 默认高精度
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [showTextDetection, setShowTextDetection] = useState(true); // 默认启用水印识别
  const [imageNaturalSize, setImageNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [imageDisplaySize, setImageDisplaySize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  // 处理历史状态
  const [processingHistory, setProcessingHistory] = useState<
    Array<{
      id: string;
      filename: string;
      originalImage: string;
      processedImage: string;
      timestamp: Date;
      watermarkCount: number;
    }>
  >([]);

  // 示例效果状态
  const [showExampleModal, setShowExampleModal] = useState(false);
  const [selectedExample, setSelectedExample] = useState<{
    id: string;
    title: string;
    beforeImage: string;
    afterImage: string;
    description: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // 处理图片加载，获取尺寸信息
  const handleImageLoad = useCallback(() => {
    if (imageRef.current) {
      const naturalWidth = imageRef.current.naturalWidth;
      const naturalHeight = imageRef.current.naturalHeight;
      const displayWidth = imageRef.current.clientWidth;
      const displayHeight = imageRef.current.clientHeight;

      setImageNaturalSize({ width: naturalWidth, height: naturalHeight });
      setImageDisplaySize({ width: displayWidth, height: displayHeight });

      console.log('图片尺寸信息:', {
        natural: `${naturalWidth}x${naturalHeight}`,
        display: `${displayWidth}x${displayHeight}`,
        scale: {
          x: displayWidth / naturalWidth,
          y: displayHeight / naturalHeight,
        },
      });
    }
  }, []);

  // 监听窗口大小变化，重新计算图片显示尺寸
  useEffect(() => {
    const handleResize = () => {
      if (imageRef.current) {
        const displayWidth = imageRef.current.clientWidth;
        const displayHeight = imageRef.current.clientHeight;
        setImageDisplaySize({ width: displayWidth, height: displayHeight });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 坐标转换函数：将OCR坐标转换为显示坐标
  const convertCoordinates = useCallback(
    (ocrBox: any) => {
      if (!imageNaturalSize || !imageDisplaySize || !ocrBox.location) {
        return ocrBox.location || { left: 0, top: 0, width: 0, height: 0 };
      }

      const scaleX = imageDisplaySize.width / imageNaturalSize.width;
      const scaleY = imageDisplaySize.height / imageNaturalSize.height;

      return {
        left: Math.round(ocrBox.location.left * scaleX),
        top: Math.round(ocrBox.location.top * scaleY),
        width: Math.round(ocrBox.location.width * scaleX),
        height: Math.round(ocrBox.location.height * scaleY),
      };
    },
    [imageNaturalSize, imageDisplaySize]
  );

  // 坐标转换函数：将显示坐标转换回原始坐标
  const convertToOriginalCoordinates = useCallback(
    (displayRegion: WatermarkRegion) => {
      if (!imageNaturalSize || !imageDisplaySize) {
        return displayRegion;
      }

      const scaleX = imageNaturalSize.width / imageDisplaySize.width;
      const scaleY = imageNaturalSize.height / imageDisplaySize.height;

      return {
        ...displayRegion,
        x: Math.round(displayRegion.x * scaleX),
        y: Math.round(displayRegion.y * scaleY),
        width: Math.round(displayRegion.width * scaleX),
        height: Math.round(displayRegion.height * scaleY),
      };
    },
    [imageNaturalSize, imageDisplaySize]
  );

  // OCR水印识别功能
  const detectTextWatermarks = useCallback(async () => {
    if (!uploadedFile) return;

    setIsOcrProcessing(true);
    console.log('开始OCR水印识别...');

    try {
      const formData = new FormData();
      formData.append('file', uploadedFile.file);

      // 根据选择的模式调用不同的OCR API
      const endpoint =
        ocrType === 'auto'
          ? 'http://localhost:8001/api/text-edit/detect-auto'
          : `http://localhost:8001/api/text-edit/detect?ocr_type=${ocrType}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.text_boxes) {
          // 确保图片尺寸信息已获取
          if (!imageNaturalSize || !imageDisplaySize) {
            console.warn('图片尺寸信息未获取，使用原始坐标');
          }

          // 转换文字识别结果为水印区域
          const textRegions: WatermarkRegion[] = data.text_boxes.map(
            (box: any) => {
              const convertedLocation = convertCoordinates(box);
              return {
                id: `text_${box.id}`,
                x: convertedLocation.left,
                y: convertedLocation.top,
                width: convertedLocation.width,
                height: convertedLocation.height,
                confidence: box.confidence / 100, // 转换为0-1范围
                type: 'text' as const,
                description: `文字: "${box.text}" (置信度: ${box.confidence.toFixed(1)}%)`,
              };
            }
          );

          // 转换为TextBox格式用于显示
          const convertedBoxes: TextBox[] = data.text_boxes.map((box: any) => {
            const convertedLocation = convertCoordinates(box);
            return {
              id: box.id,
              text: box.text,
              confidence: box.confidence,
              selected: false,
              location: convertedLocation,
              bbox: [
                convertedLocation.left,
                convertedLocation.top,
                convertedLocation.left + convertedLocation.width,
                convertedLocation.top + convertedLocation.height,
              ],
              position: {
                left: `${convertedLocation.left}px`,
                top: `${convertedLocation.top}px`,
                width: `${convertedLocation.width}px`,
                height: `${convertedLocation.height}px`,
              },
            };
          });

          console.log('OCR识别结果:', {
            total: textRegions.length,
            method: data.method_used || data.message,
            regions: textRegions,
            imageSize: imageNaturalSize,
            displaySize: imageDisplaySize,
            coordinateConversion:
              textRegions.length > 0
                ? {
                    originalFirst: data.text_boxes[0]?.location,
                    convertedFirst: textRegions[0],
                  }
                : null,
          });

          setTextBoxes(convertedBoxes);
          setDetectedWatermarks(textRegions);

          if (textRegions.length > 0) {
            showSuccess(`成功识别到 ${textRegions.length} 个水印区域`);
          } else {
            showInfo('未识别到水印内容');
          }
        }
      } else {
        throw new Error('OCR API请求失败');
      }
    } catch (error) {
      console.error('水印识别失败:', error);
      showError(
        `水印识别失败: ${error instanceof Error ? error.message : '未知错误'}`
      );

      // 如果API不可用，提供模拟数据
      const mockTextRegions: WatermarkRegion[] = [
        {
          id: 'text_mock_1',
          x: 120,
          y: 80,
          width: 180,
          height: 35,
          confidence: 0.95,
          type: 'text' as const,
          description: '模拟水印 (API服务不可用)',
        },
      ];
      setDetectedWatermarks(mockTextRegions);
      showWarning(
        'OCR服务不可用，请启动后端服务：scripts/start_text_edit_api.bat'
      );
    } finally {
      setIsOcrProcessing(false);
    }
  }, [uploadedFile, ocrType, convertCoordinates]);

  // 智能识别水印
  const detectWatermarks = useCallback(async () => {
    if (!uploadedFile) return;

    setIsDetecting(true);
    console.log('开始检测水印...');

    try {
      // 直接使用OCR识别文字作为水印
      await detectTextWatermarks();
      return;
    } catch (error) {
      console.error('水印识别错误:', error);
      showError(
        `水印识别失败: ${error instanceof Error ? error.message : '未知错误'}`
      );

      // 提供降级选项：添加示例水印区域
      const fallbackRegions: WatermarkRegion[] = [
        {
          id: 'manual-1',
          x: 50,
          y: 50,
          width: 150,
          height: 50,
          confidence: 0.5,
          type: 'text' as const,
          description: '请手动调整此区域',
        },
      ];
      setDetectedWatermarks(fallbackRegions);
    } finally {
      setIsDetecting(false);
    }
  }, [uploadedFile, detectTextWatermarks]);

  // 开始处理水印
  const startProcessing = useCallback(async () => {
    if (!uploadedFile) return;

    // 如果是智能模式且没有检测到水印，先进行检测
    if (processingMode === 'smart' && detectedWatermarks.length === 0) {
      await detectWatermarks();
      return;
    }

    // 如果没有水印区域，提示用户
    if (detectedWatermarks.length === 0) {
      showWarning('请先检测水印或手动标记水印区域');
      return;
    }

    setProcessing(true);
    setShowProcessingModal(true);
    setProcessingStep(1);

    try {
      const formData = new FormData();
      formData.append('file', uploadedFile.file);

      // 使用文字水印去除模式
      const textRegions = detectedWatermarks.filter(
        (region) => region.type === 'text'
      );

      if (textRegions.length === 0) {
        // 如果没有文字区域，将所有区域都当作文字处理
        const allAsTextRegions = detectedWatermarks.map((region) => {
          const originalCoords = convertToOriginalCoordinates(region);
          return {
            id: originalCoords.id,
            x: originalCoords.x,
            y: originalCoords.y,
            width: originalCoords.width,
            height: originalCoords.height,
            confidence: originalCoords.confidence,
            text:
              originalCoords.description?.match(/文字: "(.*?)"/)?.[1] ||
              'Unknown',
            type: 'text' as const,
          };
        });

        const requestData = {
          regions: allAsTextRegions,
          method: 'inpainting',
          preserveBackground: true,
          iterations: 1,
        };

        formData.append('requestData', JSON.stringify(requestData));
      } else {
        // 有文字区域时，只处理文字区域
        const requestData = {
          regions: textRegions.map((region) => {
            const originalCoords = convertToOriginalCoordinates(region);
            return {
              id: originalCoords.id,
              x: originalCoords.x,
              y: originalCoords.y,
              width: originalCoords.width,
              height: originalCoords.height,
              confidence: originalCoords.confidence,
              text:
                originalCoords.description?.match(/文字: "(.*?)"/)?.[1] ||
                'Unknown',
              type: 'text' as const,
            };
          }),
          method: 'inpainting',
          preserveBackground: true,
          iterations: 1,
        };

        formData.append('requestData', JSON.stringify(requestData));
      }

      // 模拟处理步骤 - 水印识别处理
      const processingSteps = [
        { step: 1, message: '准备水印蒙版...', delay: 1000 },
        { step: 2, message: '分析水印区域...', delay: 2000 },
        { step: 3, message: 'AI算法去除水印...', delay: 3000 },
      ];

      for (const { step, message, delay } of processingSteps) {
        setProcessingStep(step);
        setProcessingProgress({
          stage:
            step === 1 ? 'preparing' : step === 2 ? 'uploading' : 'processing',
          progress: (step / 3) * 80,
          message,
        });
        await new Promise((resolve) => setTimeout(resolve, delay));
      }

      const response = await fetch('/api/watermark/remove-text', {
        method: 'POST',
        body: formData,
      });

      console.log('API响应状态:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API返回错误:', errorText);
        throw new Error(
          `文字去除处理失败: ${response.status} ${response.statusText}`
        );
      }

      const result = await response.json();
      console.log('文字去除API响应:', result);

      if (result.success && result.data) {
        console.log('文字去除成功:', result.data.processedImageUrl);
        console.log('处理后图片URL类型:', typeof result.data.processedImageUrl);
        console.log(
          '处理后图片URL长度:',
          result.data.processedImageUrl?.length
        );
        console.log(
          '处理后图片URL前缀:',
          result.data.processedImageUrl?.substring(0, 50)
        );

        // 确保有有效的处理后图片URL
        if (
          result.data.processedImageUrl &&
          result.data.processedImageUrl.trim() !== ''
        ) {
          setProcessedImageUrl(result.data.processedImageUrl);
          console.log('设置处理后图片URL成功');

          // 添加到处理历史
          if (uploadedFile?.preview) {
            addToHistory(
              uploadedFile.preview,
              result.data.processedImageUrl,
              uploadedFile.file.name,
              detectedWatermarks.length
            );
          }
        } else {
          console.error('处理后图片URL为空或无效');
          throw new Error('处理后图片URL无效');
        }

        showSuccess(result.data.message || '水印去除成功！');
        setShowProcessingModal(false);
        setShowResultModal(true);
      } else {
        throw new Error(result.error || '文字去除失败');
      }
    } catch (error) {
      console.error('去水印处理错误:', error);
      showError('去水印处理失败，请重试');
      setShowProcessingModal(false);
    } finally {
      setProcessing(false);
    }
  }, [uploadedFile, processingMode, detectedWatermarks, detectWatermarks]);

  // 清除检测结果
  const clearDetection = useCallback(() => {
    setDetectedWatermarks([]);
  }, []);

  // 添加手动标记区域
  const addManualRegion = useCallback((x: number, y: number) => {
    const newRegion: WatermarkRegion = {
      id: `manual-${Date.now()}`,
      x: Math.max(0, x - 75), // 以点击位置为中心
      y: Math.max(0, y - 25),
      width: 150,
      height: 50,
      confidence: 1.0, // 手动标记的置信度设为1
      type: 'unknown', // 使用允许的类型
      description: '手动标记区域',
    };

    setDetectedWatermarks((prev) => [...prev, newRegion]);
  }, []);

  // 删除指定的水印区域
  const removeWatermarkRegion = useCallback((regionId: string) => {
    setDetectedWatermarks((prev) =>
      prev.filter((region) => region.id !== regionId)
    );
  }, []);

  // 处理图片点击事件（手动标记）
  const handleImageClick = useCallback(
    (event: React.MouseEvent<HTMLImageElement>) => {
      if (processingMode !== 'manual') return;

      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // 计算相对于图片实际尺寸的坐标
      const scaleX = event.currentTarget.naturalWidth / rect.width;
      const scaleY = event.currentTarget.naturalHeight / rect.height;

      const actualX = x * scaleX;
      const actualY = y * scaleY;

      addManualRegion(actualX, actualY);
    },
    [processingMode, addManualRegion]
  );

  // 处理文件上传
  const handleFiles = useCallback((files: FileList) => {
    const file = files[0];
    if (!file) return;

    // 检查文件大小
    if (file.size > 20 * 1024 * 1024) {
      showError('文件大小不能超过20MB');
      return;
    }

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      showError('请上传图片文件');
      return;
    }

    const newFile: UploadFile = {
      file,
      preview: URL.createObjectURL(file),
      id: Date.now().toString(),
    };
    setUploadedFile(newFile);
    // 清除之前的检测结果
    setDetectedWatermarks([]);
    setProcessedImageUrl('');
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

  const handleModeSelect = (mode: string) => {
    setProcessingMode(mode);
  };

  const handleDownload = async () => {
    if (!processedImageUrl) {
      showWarning('没有可下载的处理结果');
      return;
    }

    try {
      let downloadUrl = processedImageUrl;
      const filename = `processed_${uploadedFile?.file.name || 'image.png'}`;

      // 如果是data URL，需要转换为blob
      if (processedImageUrl.startsWith('data:')) {
        const response = await fetch(processedImageUrl);
        const blob = await response.blob();
        downloadUrl = URL.createObjectURL(blob);
      }

      // 创建下载链接
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // 清理临时URL
      if (downloadUrl !== processedImageUrl) {
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 100);
      }
    } catch (error) {
      console.error('下载失败:', error);
      showError('下载失败，请重试');
    }
  };

  // 重新处理函数
  const handleReprocess = useCallback(() => {
    // 重置处理相关状态
    setProcessedImageUrl('');
    setShowResultModal(false);
    setProcessing(false);
    setShowProcessingModal(false);

    // 清除检测结果，让用户重新开始
    setDetectedWatermarks([]);

    showInfo('已重置，请重新识别水印后再次处理');
  }, []);

  // 关闭结果模态框
  const closeResultModal = useCallback(() => {
    setShowResultModal(false);
  }, []);

  // 示例效果数据
  const exampleEffects = [
    {
      id: 'example1',
      title: '文字水印去除',
      beforeImage:
        'https://images.unsplash.com/photo-1579353977828-2a4eab540b9a?w=300&h=200&fit=crop',
      afterImage:
        'https://images.unsplash.com/photo-1579353977828-2a4eab540b9a?w=300&h=200&fit=crop&blur=0',
      description: '智能识别图片中的文字水印，使用AI算法完美去除，保持背景自然',
    },
    {
      id: 'example2',
      title: 'Logo水印处理',
      beforeImage:
        'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=100&fit=crop&crop=center',
      afterImage:
        'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=100&fit=crop&crop=center',
      description: '精确定位Logo位置，智能修复背景，无缝去除品牌标识',
    },
    {
      id: 'example3',
      title: '复杂水印去除',
      beforeImage:
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=150&h=100&fit=crop',
      afterImage:
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=150&h=100&fit=crop&blur=0',
      description: '处理半透明、多层叠等复杂水印，AI算法深度学习，效果自然',
    },
  ];

  // 处理示例点击
  const handleExampleClick = useCallback(
    (example: (typeof exampleEffects)[0]) => {
      setSelectedExample(example);
      setShowExampleModal(true);
    },
    []
  );

  // 关闭示例模态框
  const closeExampleModal = useCallback(() => {
    setShowExampleModal(false);
    setSelectedExample(null);
  }, []);

  // 添加到处理历史
  const addToHistory = useCallback(
    (
      originalImage: string,
      processedImage: string,
      filename: string,
      watermarkCount: number
    ) => {
      const newRecord = {
        id: Date.now().toString(),
        filename,
        originalImage,
        processedImage,
        timestamp: new Date(),
        watermarkCount,
      };
      setProcessingHistory((prev) => [newRecord, ...prev.slice(0, 9)]); // 只保留最近10条
    },
    []
  );

  // 从历史记录下载
  const downloadFromHistory = useCallback(
    async (record: (typeof processingHistory)[0]) => {
      try {
        const response = await fetch(record.processedImage);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `processed_${record.filename}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => URL.revokeObjectURL(url), 100);
        showSuccess('下载成功！');
      } catch (error) {
        console.error('下载失败:', error);
        showError('下载失败，请重试');
      }
    },
    []
  );

  // 格式化时间显示
  const formatTimeAgo = useCallback((date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return '刚刚';
    if (diffInMinutes < 60) return `${diffInMinutes}分钟前`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}小时前`;
    return `${Math.floor(diffInMinutes / 1440)}天前`;
  }, []);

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
                <i className="fas fa-eraser text-xl text-purple-600"></i>
                <span className="text-lg font-semibold text-gray-900">
                  AI去水印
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
                  <span>8</span>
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
            <h1 className="mb-2 text-3xl font-bold text-gray-900">AI去水印</h1>
            <p className="text-gray-600">
              OCR智能识别水印，AI修复背景，效果自然无痕
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* 左侧：上传和编辑区域 */}
            <div className="space-y-6 lg:col-span-2">
              {/* 图片上传/编辑区域 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    上传图片
                  </h3>
                  <div className="flex space-x-2">
                    <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200">
                      <i className="fas fa-undo mr-1"></i>撤销
                    </button>
                    <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200">
                      <i className="fas fa-redo mr-1"></i>重做
                    </button>
                  </div>
                </div>

                {/* 上传区域 */}
                {!uploadedFile ? (
                  <div
                    className={`upload-area cursor-pointer rounded-xl p-16 text-center ${
                      dragActive ? 'dragging' : ''
                    }`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <i className="fas fa-image mb-4 text-6xl text-gray-400"></i>
                    <p className="mb-2 font-medium text-gray-700">
                      拖拽图片到此处或点击上传
                    </p>
                    <p className="text-sm text-gray-500">
                      支持 JPG、PNG、WEBP 格式，最大 20MB
                    </p>
                    <button className="mt-4 rounded-lg bg-purple-100 px-6 py-2 font-medium text-purple-600 transition-colors hover:bg-purple-200">
                      选择图片
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileInput}
                    />
                  </div>
                ) : (
                  /* 图片编辑区域（上传后显示） */
                  <div>
                    <div className="relative overflow-hidden rounded-xl">
                      <img
                        ref={imageRef}
                        src={uploadedFile.preview}
                        alt="上传的图片"
                        className={`w-full ${processingMode === 'manual' ? 'cursor-crosshair' : ''}`}
                        onClick={handleImageClick}
                        onLoad={handleImageLoad}
                      />
                      {/* 检测到的水印区域标记 */}
                      {detectedWatermarks.map((region) => (
                        <div
                          key={region.id}
                          className="marker-area group"
                          style={{
                            top: `${region.y}px`,
                            left: `${region.x}px`,
                            width: `${region.width}px`,
                            height: `${region.height}px`,
                          }}
                        >
                          <div className="absolute -top-6 left-0 max-w-xs truncate rounded bg-purple-500 px-2 py-1 text-xs text-white">
                            {region.description ||
                              `${region.type} (${Math.round(region.confidence * 100)}%)`}
                          </div>

                          {/* 删除按钮 */}
                          <button
                            className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-red-500 text-xs text-white opacity-0 transition-opacity hover:bg-red-600 group-hover:opacity-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeWatermarkRegion(region.id);
                            }}
                          >
                            ×
                          </button>

                          <div
                            className="marker-handle"
                            style={{ top: '-5px', left: '-5px' }}
                          ></div>
                          <div
                            className="marker-handle"
                            style={{ top: '-5px', right: '-5px' }}
                          ></div>
                          <div
                            className="marker-handle"
                            style={{ bottom: '-5px', left: '-5px' }}
                          ></div>
                          <div
                            className="marker-handle"
                            style={{ bottom: '-5px', right: '-5px' }}
                          ></div>
                        </div>
                      ))}
                    </div>

                    {/* 工具栏 */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex space-x-2">
                        <button
                          onClick={detectTextWatermarks}
                          disabled={isDetecting || isOcrProcessing}
                          className="rounded-lg bg-purple-100 px-4 py-2 text-sm font-medium text-purple-600 transition-colors hover:bg-purple-200 disabled:opacity-50"
                        >
                          <i
                            className={`fas ${isDetecting || isOcrProcessing ? 'fa-spinner fa-spin' : 'fa-font'} mr-1`}
                          ></i>
                          {isDetecting || isOcrProcessing
                            ? '识别中...'
                            : '识别水印'}
                        </button>
                        <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200">
                          <i className="fas fa-draw-polygon mr-1"></i>手动标记
                        </button>
                        <button
                          onClick={clearDetection}
                          className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                        >
                          <i className="fas fa-eraser mr-1"></i>清除标记
                        </button>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600">
                          {detectedWatermarks.length > 0 &&
                            `检测到 ${detectedWatermarks.length} 个水印`}
                        </span>
                      </div>
                    </div>

                    {/* 使用提示 */}
                    {processingMode === 'manual' && (
                      <div className="mt-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                        <i className="fas fa-info-circle mr-2"></i>
                        手动模式：点击图片任意位置添加水印标记区域，悬停在标记上可以看到删除按钮
                      </div>
                    )}

                    {detectedWatermarks.length === 0 &&
                      processingMode === 'smart' && (
                        <div className="mt-2 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700">
                          <i className="fas fa-lightbulb mr-2"></i>
                          未检测到水印，您可以点击"识别水印"重新检测，或切换到手动模式进行标记
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* 处理设置 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  处理设置
                </h3>

                {/* 处理模式 */}
                <div className="mb-6">
                  <label className="mb-3 block text-sm font-medium text-gray-700">
                    处理模式
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleModeSelect('smart')}
                      className={`mode-btn rounded-lg p-4 text-center transition-all ${
                        processingMode === 'smart'
                          ? 'border-2 border-purple-500 bg-purple-50'
                          : 'border border-gray-300 hover:border-purple-500'
                      }`}
                    >
                      <i className="fas fa-magic mb-2 text-2xl text-purple-600"></i>
                      <p className="font-medium text-gray-900">智能模式</p>
                      <p className="mt-1 text-xs text-gray-600">
                        OCR识别水印并智能去除
                      </p>
                    </button>
                    <button
                      onClick={() => handleModeSelect('manual')}
                      className={`mode-btn rounded-lg p-4 text-center transition-all ${
                        processingMode === 'manual'
                          ? 'border-2 border-purple-500 bg-purple-50'
                          : 'border border-gray-300 hover:border-purple-500'
                      }`}
                    >
                      <i className="fas fa-hand-pointer mb-2 text-2xl text-gray-600"></i>
                      <p className="font-medium text-gray-900">手动模式</p>
                      <p className="mt-1 text-xs text-gray-600">
                        精确选择去除区域
                      </p>
                    </button>
                  </div>
                </div>

                {/* 高级选项 */}
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      修复强度
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={repairStrength}
                        onChange={(e) =>
                          setRepairStrength(Number(e.target.value))
                        }
                        className="flex-1"
                        style={{
                          background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${repairStrength}%, #E5E7EB ${repairStrength}%, #E5E7EB 100%)`,
                        }}
                      />
                      <span className="w-12 text-right text-sm text-gray-600">
                        {repairStrength}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      边缘平滑
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={edgeSmooth}
                        onChange={(e) => setEdgeSmooth(Number(e.target.value))}
                        className="flex-1"
                        style={{
                          background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${edgeSmooth}%, #E5E7EB ${edgeSmooth}%, #E5E7EB 100%)`,
                        }}
                      />
                      <span className="w-12 text-right text-sm text-gray-600">
                        {edgeSmooth}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 rounded text-purple-600 focus:ring-purple-500"
                      />
                      <span className="ml-2 text-gray-700">保留原图质量</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 rounded text-purple-600 focus:ring-purple-500"
                      />
                      <span className="ml-2 text-gray-700">智能纹理填充</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* 开始处理按钮 */}
              <button
                onClick={startProcessing}
                disabled={!uploadedFile}
                className="hover-scale w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 py-4 text-lg font-medium text-white shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                <i className="fas fa-eraser mr-2"></i>开始去水印
              </button>
            </div>

            {/* 右侧：快捷工具和历史记录 */}
            <div className="space-y-6">
              {/* 快捷工具 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-toolbox mr-2 text-purple-600"></i>
                  快捷工具
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-purple-50 hover:text-purple-600">
                    <i className="fas fa-wand-magic-sparkles mb-2 text-xl text-gray-600 group-hover:text-purple-600"></i>
                    <p className="text-sm font-medium">一键去水印</p>
                  </button>
                  <button
                    className="group relative rounded-lg bg-gray-50 p-3 transition-all hover:bg-purple-50 hover:text-purple-600"
                    onClick={() => setShowUpgradeModal(true)}
                  >
                    <i className="fas fa-layer-group mb-2 text-xl text-gray-600 group-hover:text-purple-600"></i>
                    <p className="text-sm font-medium">批量处理</p>
                    <span className="absolute -right-1 -top-1 inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                      专业版
                    </span>
                  </button>
                  <button className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-purple-50 hover:text-purple-600">
                    <i className="fas fa-font mb-2 text-xl text-gray-600 group-hover:text-purple-600"></i>
                    <p className="text-sm font-medium">水印区域</p>
                  </button>
                  <button className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-purple-50 hover:text-purple-600">
                    <i className="fas fa-shapes mb-2 text-xl text-gray-600 group-hover:text-purple-600"></i>
                    <p className="text-sm font-medium">Logo水印</p>
                  </button>
                </div>
              </div>

              {/* 示例效果 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-images mr-2 text-purple-600"></i>
                  处理效果示例
                </h3>
                <div className="space-y-4">
                  <div
                    className="group relative cursor-pointer"
                    onClick={() => handleExampleClick(exampleEffects[0])}
                  >
                    <img
                      src={exampleEffects[0].beforeImage}
                      alt="示例1"
                      className="w-full rounded-lg transition-transform hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black bg-opacity-50 opacity-0 transition-opacity group-hover:opacity-100">
                      <p className="font-medium text-white">查看详情</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className="group relative cursor-pointer"
                      onClick={() => handleExampleClick(exampleEffects[1])}
                    >
                      <img
                        src={exampleEffects[1].beforeImage}
                        alt="示例2"
                        className="w-full rounded-lg transition-transform hover:scale-105"
                      />
                      <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-black/50 to-transparent">
                        <p className="absolute bottom-1 left-2 text-xs text-white">
                          水印区域
                        </p>
                      </div>
                    </div>
                    <div
                      className="group relative cursor-pointer"
                      onClick={() => handleExampleClick(exampleEffects[2])}
                    >
                      <img
                        src={exampleEffects[2].beforeImage}
                        alt="示例3"
                        className="w-full rounded-lg transition-transform hover:scale-105"
                      />
                      <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-black/50 to-transparent">
                        <p className="absolute bottom-1 left-2 text-xs text-white">
                          Logo水印
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 使用技巧 */}
              <div className="rounded-2xl bg-purple-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-gray-900">
                  <i className="fas fa-lightbulb mr-2 text-purple-600"></i>
                  使用技巧
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-purple-500"></i>
                    <span>复杂水印建议使用手动标记配合智能修复</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-purple-500"></i>
                    <span>处理前先调整图片对比度可提高识别准确率</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-purple-500"></i>
                    <span>批量处理相似水印可节省大量时间</span>
                  </li>
                </ul>
              </div>

              {/* 处理历史 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-clock mr-2 text-purple-600"></i>
                  处理历史
                </h3>
                <div className="space-y-3">
                  {processingHistory.length > 0 ? (
                    processingHistory.map((item) => (
                      <div
                        key={item.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg p-3 hover:bg-gray-50"
                      >
                        <div className="flex items-center">
                          <img
                            src={item.originalImage}
                            alt="缩略图"
                            className="mr-3 h-12 w-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {item.filename}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatTimeAgo(item.timestamp)}
                            </p>
                          </div>
                        </div>
                        <i
                          className="fas fa-download text-gray-400 hover:text-purple-600"
                          onClick={() => downloadFromHistory(item)}
                        ></i>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-gray-500">
                      <i className="fas fa-folder-open mb-3 text-4xl text-gray-300"></i>
                      <p>暂无处理历史</p>
                      <p className="mt-1 text-sm">
                        处理图片后将在这里显示历史记录
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 处理中模态框 */}
      {showProcessingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="mx-4 w-full max-w-md rounded-3xl bg-white p-8">
            <div className="text-center">
              <div className="relative mb-6 inline-block">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-pink-600">
                  <i className="fas fa-eraser pulse text-3xl text-white"></i>
                </div>
                <div className="absolute -bottom-2 -right-2 rounded-full bg-white p-2">
                  <i className="fas fa-spinner fa-spin text-xl text-purple-600"></i>
                </div>
              </div>
              <h3 className="mb-2 text-2xl font-bold text-gray-900">
                正在去除水印...
              </h3>
              <p className="mb-6 text-gray-600">AI正在智能识别并修复图片</p>

              {/* 进度步骤 */}
              <div className="mx-auto max-w-xs space-y-3 text-left">
                <div className="flex items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm text-white ${
                      processingStep >= 1 ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    {processingStep > 1 ? (
                      <i className="fas fa-check"></i>
                    ) : (
                      '1'
                    )}
                  </div>
                  <span
                    className={`ml-3 ${processingStep === 1 ? 'font-medium text-gray-700' : 'text-gray-700'}`}
                  >
                    分析图片内容
                  </span>
                </div>
                <div className="flex items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm text-white ${
                      processingStep >= 2 ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    {processingStep > 2 ? (
                      <i className="fas fa-check"></i>
                    ) : processingStep === 2 ? (
                      <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                      '2'
                    )}
                  </div>
                  <span
                    className={`ml-3 ${processingStep === 2 ? 'font-medium text-gray-700' : 'text-gray-700'}`}
                  >
                    识别水印区域
                  </span>
                </div>
                <div className="flex items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm text-white ${
                      processingStep >= 3 ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    {processingStep === 3 ? (
                      <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                      '3'
                    )}
                  </div>
                  <span
                    className={`ml-3 ${processingStep === 3 ? 'font-medium text-gray-700' : 'text-gray-400'}`}
                  >
                    智能修复背景
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 结果对比模态框 */}
      {showResultModal && processedImageUrl && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="flex h-full items-center justify-center p-4">
            <div className="max-h-[90vh] w-full max-w-6xl overflow-hidden rounded-3xl bg-white">
              <div className="flex items-center justify-between border-b p-6">
                <h3 className="text-xl font-bold text-gray-900">处理结果</h3>
                <button
                  onClick={closeResultModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>

              <div className="p-6">
                {/* 左右对比显示 */}
                <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* 原图 */}
                  <div className="space-y-3">
                    <h4 className="text-center text-lg font-semibold text-gray-800">
                      原图
                    </h4>
                    <div className="relative overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={uploadedFile?.preview}
                        alt="原图"
                        className="h-auto max-h-[60vh] w-full object-contain"
                      />
                    </div>
                  </div>

                  {/* 处理后的图片 */}
                  <div className="space-y-3">
                    <h4 className="text-center text-lg font-semibold text-gray-800">
                      处理后
                    </h4>
                    <div className="relative overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={processedImageUrl}
                        alt="处理后"
                        className="h-auto max-h-[60vh] w-full object-contain"
                        onLoad={() => console.log('处理后图片加载成功')}
                        onError={(e) => {
                          console.error('处理后图片加载失败:', e);
                          console.error('图片URL:', processedImageUrl);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center justify-between">
                  <div className="flex space-x-3">
                    <button
                      onClick={handleReprocess}
                      className="rounded-lg border border-gray-300 px-6 py-2 text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <i className="fas fa-undo mr-2"></i>重新处理
                    </button>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-sm text-gray-600">
                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                      水印去除成功
                    </div>
                    <button
                      onClick={handleDownload}
                      className="hover-scale rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-2 text-white"
                    >
                      <i className="fas fa-download mr-2"></i>下载图片
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 升级专业版提示模态框 */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="slide-in mx-4 w-full max-w-md rounded-3xl bg-white p-8">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-yellow-400 to-orange-500">
                <i className="fas fa-crown text-3xl text-white"></i>
              </div>
              <h3 className="mb-2 text-2xl font-bold text-gray-900">
                升级到专业版
              </h3>
              <p className="mb-6 text-gray-600">
                批量处理功能仅限专业版用户使用
              </p>

              {/* 专业版特权 */}
              <div className="mb-6 text-left">
                <h4 className="mb-3 text-lg font-semibold text-gray-900">
                  专业版特权
                </h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>批量处理多张图片</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>无限次去水印</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>高级AI修复算法</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>优先处理速度</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>24/7技术支持</span>
                  </li>
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex-1 rounded-lg bg-gray-200 px-4 py-3 text-gray-700 transition-colors hover:bg-gray-300"
                >
                  稍后升级
                </button>
                <Link
                  href="/pricing"
                  className="flex-1 rounded-lg bg-gradient-to-r from-yellow-400 to-orange-500 px-4 py-3 text-center font-medium text-white transition-all hover:from-yellow-500 hover:to-orange-600"
                  onClick={() => setShowUpgradeModal(false)}
                >
                  立即升级
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 处理效果示例模态框 */}
      {showExampleModal && selectedExample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
          <div className="relative mx-auto w-full max-w-6xl rounded-3xl bg-white">
            {/* 关闭按钮 */}
            <button
              onClick={closeExampleModal}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg hover:bg-gray-50"
            >
              <i className="fas fa-times text-gray-600"></i>
            </button>

            {/* 模态框内容 */}
            <div className="p-8">
              <div className="mb-6 text-center">
                <h3 className="mb-2 text-2xl font-bold text-gray-900">
                  {selectedExample.title}
                </h3>
                <p className="text-gray-600">{selectedExample.description}</p>
              </div>

              {/* 对比图片 */}
              <div className="grid gap-6 md:grid-cols-2">
                {/* 处理前 */}
                <div className="text-center">
                  <h4 className="mb-4 text-lg font-semibold text-gray-900">
                    <i className="fas fa-image mr-2 text-red-500"></i>
                    处理前
                  </h4>
                  <div className="relative overflow-hidden rounded-xl bg-gray-100 shadow-lg">
                    <img
                      src={selectedExample.beforeImage}
                      alt="处理前"
                      className="h-auto w-full object-contain"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                  </div>
                  <p className="mt-3 text-sm text-gray-500">包含水印内容</p>
                </div>

                {/* 处理后 */}
                <div className="text-center">
                  <h4 className="mb-4 text-lg font-semibold text-gray-900">
                    <i className="fas fa-magic mr-2 text-green-500"></i>
                    处理后
                  </h4>
                  <div className="relative overflow-hidden rounded-xl bg-gray-100 shadow-lg">
                    <img
                      src={selectedExample.afterImage}
                      alt="处理后"
                      className="h-auto w-full object-contain"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                    <div className="absolute right-3 top-3 rounded-full bg-green-500 px-3 py-1 text-xs font-medium text-white">
                      <i className="fas fa-check mr-1"></i>
                      已清除
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-gray-500">
                    水印完全去除，画质无损
                  </p>
                </div>
              </div>

              {/* 处理信息 */}
              <div className="mt-6 rounded-xl bg-gray-50 p-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center">
                    <div className="mb-2 text-2xl font-bold text-purple-600">
                      3.2秒
                    </div>
                    <div className="text-sm text-gray-600">处理时长</div>
                  </div>
                  <div className="text-center">
                    <div className="mb-2 text-2xl font-bold text-blue-600">
                      99.5%
                    </div>
                    <div className="text-sm text-gray-600">识别准确率</div>
                  </div>
                  <div className="text-center">
                    <div className="mb-2 text-2xl font-bold text-green-600">
                      优秀
                    </div>
                    <div className="text-sm text-gray-600">修复质量</div>
                  </div>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="mt-6 flex justify-center space-x-4">
                <button
                  onClick={closeExampleModal}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-300"
                >
                  关闭
                </button>
                <button
                  onClick={() => {
                    closeExampleModal();
                    // 可以添加跳转到上传区域的逻辑
                    document
                      .querySelector('.upload-area')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 font-medium text-white transition-all hover:from-purple-700 hover:to-pink-700"
                >
                  立即体验
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
