'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import FunctionTabs from '@/components/common/FunctionTabs';
import { useToast } from '@/components/ui/simple-toast';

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

interface RecognitionResult {
  id: string;
  text: string;
  confidence: number;
  bbox: number[];
  position: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
}

export default function TextEditPage() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [currentText, setCurrentText] = useState('');
  const [newText, setNewText] = useState('');
  const [selectedFont, setSelectedFont] = useState('SimHei');
  const [fontSize, setFontSize] = useState(48);
  const [textColor, setTextColor] = useState('#1F2937');
  const [keepOriginalStyle, setKeepOriginalStyle] = useState(true);
  const [smartAlign, setSmartAlign] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(
    null
  );
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null); // 保存原始图片URL
  const [processingStep, setProcessingStep] = useState<
    'upload' | 'recognition' | 'editing' | 'completed'
  >('upload');
  const [ocrType, setOcrType] = useState<
    'auto' | 'accurate' | 'webimage' | 'handwriting'
  >('auto');
  const [recognitionMethod, setRecognitionMethod] = useState<string>('');
  const [showTextBoxes, setShowTextBoxes] = useState<boolean>(true);
  const [imageNaturalSize, setImageNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [imageDisplaySize, setImageDisplaySize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  // 历史记录管理
  const [history, setHistory] = useState<TextBox[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [historyIndex, history.length]);

  // 清理blob URLs
  useEffect(() => {
    return () => {
      // 组件卸载时清理所有blob URLs
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
      if (processedImageUrl && processedImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(processedImageUrl);
      }
      if (originalImageUrl && originalImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(originalImageUrl);
      }
    };
  }, [imageUrl, processedImageUrl, originalImageUrl]);

  // 保存当前状态到历史记录
  const saveToHistory = (newTextBoxes: TextBox[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newTextBoxes]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    // 限制历史记录数量，避免内存过多占用
    if (newHistory.length > 50) {
      const trimmedHistory = newHistory.slice(-50);
      setHistory(trimmedHistory);
      setHistoryIndex(trimmedHistory.length - 1);
    }
  };

  // 撤销操作
  const handleUndo = () => {
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1];
      setTextBoxes([...previousState]);
      setHistoryIndex(historyIndex - 1);
      showInfo('已撤销上一步操作');
    } else {
      showWarning('没有可撤销的操作');
    }
  };

  // 重做操作
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setTextBoxes([...nextState]);
      setHistoryIndex(historyIndex + 1);
      showInfo('已重做操作');
    } else {
      showWarning('没有可重做的操作');
    }
  };

  // 更新文字框内容的新方法
  const updateTextBoxText = (id: string, newContent: string) => {
    setTextBoxes((prev) => {
      const newTextBoxes = prev.map((box) =>
        box.id === id ? { ...box, text: newContent } : box
      );
      // 如果更新的是当前选中的文字框，同时更新输入框
      if (textBoxes.find((box) => box.id === id && box.selected)) {
        setCurrentText(newContent);
        setNewText(newContent);
      }
      // 保存到历史记录
      saveToHistory(newTextBoxes);
      return newTextBoxes;
    });
  };

  // 更新文字框内容并保存到历史记录
  const updateTextBoxContent = (id: string, newContent: string) => {
    updateTextBoxText(id, newContent);
  };

  // 删除文字框并保存到历史记录
  const deleteTextBox = (id: string) => {
    setTextBoxes((prev) => {
      const newTextBoxes = prev.filter((box) => box.id !== id);
      // 保存到历史记录
      saveToHistory(newTextBoxes);
      return newTextBoxes;
    });
    showSuccess('已删除文字区域');
  };

  // 重置到原始图片
  const resetToOriginal = () => {
    if (uploadedFile) {
      // 清理旧的 blob URL
      if (processedImageUrl) {
        URL.revokeObjectURL(processedImageUrl);
      }

      const originalUrl = URL.createObjectURL(uploadedFile);
      setImageUrl(originalUrl);
      setOriginalImageUrl(originalUrl);
      setProcessedImageUrl(null);
      setShowPreview(false);
      setProcessingStep('editing'); // 确保状态正确
      showInfo('已重置到原始图片');
    }
  };

  // 获取当前显示的图片作为File对象
  const getCurrentImageAsFile = async (): Promise<File | null> => {
    if (!imageUrl) return null;

    try {
      // 如果是blob URL，直接获取
      if (imageUrl.startsWith('blob:')) {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        return new File([blob], uploadedFile?.name || 'edited_image.jpg', {
          type: blob.type || 'image/jpeg',
        });
      }

      // 如果是data URL，转换为blob
      if (imageUrl.startsWith('data:')) {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        return new File([blob], uploadedFile?.name || 'edited_image.jpg', {
          type: blob.type || 'image/jpeg',
        });
      }

      // 其他情况返回原始文件
      return uploadedFile;
    } catch (error) {
      console.error('获取当前图片失败:', error);
      return uploadedFile;
    }
  };

  // 强制刷新当前图片
  const forceRefreshImage = () => {
    if (uploadedFile) {
      // 重新创建 blob URL
      const newUrl = URL.createObjectURL(uploadedFile);
      setImageUrl(newUrl);
      setOriginalImageUrl(newUrl);
      console.log('强制刷新图片 - 重新生成URL:', newUrl);
      showInfo('图片已刷新');
    } else if (imageUrl) {
      // 如果没有原始文件，尝试强制重新加载当前URL
      const currentUrl = imageUrl;
      setImageUrl('');
      setTimeout(() => {
        setImageUrl(currentUrl);
        console.log('强制刷新图片 - 重新设置URL:', currentUrl);
      }, 100);
    }
  };

  // 处理图片加载完成，获取尺寸信息
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.target as HTMLImageElement;
    const naturalWidth = img.naturalWidth;
    const naturalHeight = img.naturalHeight;
    const displayWidth = img.clientWidth;
    const displayHeight = img.clientHeight;

    setImageNaturalSize({ width: naturalWidth, height: naturalHeight });
    setImageDisplaySize({ width: displayWidth, height: displayHeight });
    setImageLoading(false); // 图片加载完成

    console.log('图片尺寸信息:', {
      natural: { width: naturalWidth, height: naturalHeight },
      display: { width: displayWidth, height: displayHeight },
      scale: {
        x: displayWidth / naturalWidth,
        y: displayHeight / naturalHeight,
      },
    });
  };

  // 处理图片开始加载
  const handleImageLoadStart = () => {
    setImageLoading(true);
  };

  // 计算缩放后的位置
  const getScaledPosition = (box: TextBox) => {
    if (!imageNaturalSize || !imageDisplaySize || !box.location) {
      return {
        left: '0px',
        top: '0px',
        width: '0px',
        height: '0px',
      };
    }

    const scaleX = imageDisplaySize.width / imageNaturalSize.width;
    const scaleY = imageDisplaySize.height / imageNaturalSize.height;

    return {
      left: `${box.location.left * scaleX}px`,
      top: `${box.location.top * scaleY}px`,
      width: `${box.location.width * scaleX}px`,
      height: `${box.location.height * scaleY}px`,
    };
  };

  // 处理文件上传的通用函数
  const processFile = async (file: File) => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      showError('请选择图片文件');
      return;
    }

    // 验证文件大小 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      showError('图片文件不能超过10MB');
      return;
    }

    setUploadedFile(file);
    setIsProcessing(true);
    setProcessingStep('recognition');

    // 显示上传的图片
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImageUrl(result);
      setOriginalImageUrl(result); // 保存原始图片URL
    };
    reader.readAsDataURL(file);

    try {
      // 根据选择的模式调用不同的OCR API
      const formData = new FormData();
      formData.append('file', file);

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
          // 转换API返回的数据格式
          const convertedBoxes: TextBox[] = data.text_boxes.map(
            (box: any, index: number) => ({
              id: box.id,
              text: box.text,
              confidence: box.confidence,
              selected: index === 0,
              location: box.location,
              bbox: box.location
                ? [
                    box.location.left,
                    box.location.top,
                    box.location.left + box.location.width,
                    box.location.top + box.location.height,
                  ]
                : [0, 0, 0, 0],
              // 直接使用像素值，不转换为百分比
              position: box.location
                ? {
                    left: `${box.location.left}px`,
                    top: `${box.location.top}px`,
                    width: `${box.location.width}px`,
                    height: `${box.location.height}px`,
                  }
                : { left: '0px', top: '0px', width: '0px', height: '0px' },
            })
          );

          // 调试信息
          console.log('OCR识别结果:', {
            total: convertedBoxes.length,
            method: data.method_used || data.message,
            boxes: convertedBoxes.map((box) => ({
              text: box.text,
              position: box.position,
              location: box.location,
            })),
          });

          setTextBoxes(convertedBoxes);
          // 保存初始识别结果到历史记录
          saveToHistory(convertedBoxes);
          setProcessingStep('editing');
          setRecognitionMethod(data.method_used || data.message || '识别完成');

          if (convertedBoxes.length > 0) {
            setCurrentText(convertedBoxes[0].text);
            setNewText(convertedBoxes[0].text); // 初始化newText为第一个识别到的文字

            // 智能设置初始字体大小
            if (convertedBoxes[0].location) {
              const height = convertedBoxes[0].location.height;
              const estimatedSize = Math.max(
                20,
                Math.min(Math.floor(height * 0.6), 200)
              );
              setFontSize(estimatedSize);
              console.log(
                `初始字体大小: 区域高度${height} -> 字体大小${estimatedSize}`
              );
            }
          }
        }
      } else {
        throw new Error('API请求失败');
      }
    } catch (error) {
      console.error('文字识别失败:', error);
      // 如果API不可用，使用模拟数据
      const mockTextBoxes: TextBox[] = [
        {
          id: 'text_0',
          text: '智影AI助手',
          confidence: 96.8,
          location: { left: 120, top: 80, width: 180, height: 35 },
          selected: true,
          bbox: [120, 80, 300, 115],
          position: {
            left: '120px',
            top: '80px',
            width: '180px',
            height: '35px',
          },
        },
        {
          id: 'text_1',
          text: 'AI Text Editor',
          confidence: 94.2,
          location: { left: 150, top: 130, width: 160, height: 28 },
          selected: false,
          bbox: [150, 130, 310, 158],
          position: {
            left: '150px',
            top: '130px',
            width: '160px',
            height: '28px',
          },
        },
        {
          id: 'text_2',
          text: '让图片编辑更简单',
          confidence: 92.5,
          location: { left: 80, top: 180, width: 220, height: 25 },
          selected: false,
          bbox: [80, 180, 300, 205],
          position: {
            left: '80px',
            top: '180px',
            width: '220px',
            height: '25px',
          },
        },
        {
          id: 'text_3',
          text: 'www.example.com',
          confidence: 89.3,
          location: { left: 160, top: 230, width: 140, height: 20 },
          selected: false,
          bbox: [160, 230, 300, 250],
          position: {
            left: '160px',
            top: '230px',
            width: '140px',
            height: '20px',
          },
        },
        {
          id: 'text_4',
          text: '版权所有 © 2024',
          confidence: 87.1,
          location: { left: 200, top: 280, width: 120, height: 18 },
          selected: false,
          bbox: [200, 280, 320, 298],
          position: {
            left: '200px',
            top: '280px',
            width: '120px',
            height: '18px',
          },
        },
      ];
      setTextBoxes(mockTextBoxes);
      // 保存模拟数据到历史记录
      saveToHistory(mockTextBoxes);
      setCurrentText(mockTextBoxes[0].text);
      setNewText(mockTextBoxes[0].text); // 初始化newText为第一个模拟文字
      setProcessingStep('editing');
      setRecognitionMethod('模拟数据（API服务不可用）');
      showWarning(
        `API服务提醒：API服务不可用，正在使用模拟数据。请启动后端服务：scripts/start_text_edit_api.bat。当前选择模式：${ocrType === 'auto' ? '智能选择' : ocrType === 'accurate' ? '高精度' : ocrType === 'webimage' ? '网络图片' : '手写文字'}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // 拖拽事件处理函数
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      processFile(file);
    }
  };

  // 上传图片并识别文字
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    await processFile(file);
  };

  const selectTextBox = (id: string) => {
    setTextBoxes((prev) =>
      prev.map((box) => ({
        ...box,
        selected: box.id === id,
      }))
    );
    const selectedBox = textBoxes.find((box) => box.id === id);
    if (selectedBox) {
      setCurrentText(selectedBox.text);
      // 总是用当前文字框的文字填充newText，这样可以显示最新的内容
      setNewText(selectedBox.text);

      // 智能计算字体大小
      if (selectedBox.location) {
        const height = selectedBox.location.height;
        const estimatedSize = Math.max(
          20,
          Math.min(Math.floor(height * 0.6), 200)
        );
        setFontSize(estimatedSize);
        console.log(
          `智能字体大小: 区域高度${height} -> 字体大小${estimatedSize}`
        );
      }
    }
  };

  // 批量应用所有更改
  const handleApplyAllChanges = async () => {
    try {
      if (!uploadedFile) {
        showWarning('请先上传图片');
        return;
      }

      // 检查是否有修改
      const modifiedBoxes = textBoxes.filter((box, index) => {
        // 这里可以添加更复杂的逻辑来检测哪些文字被修改了
        return true; // 暂时处理所有文字框
      });

      if (modifiedBoxes.length === 0) {
        showWarning('没有需要应用的更改');
        return;
      }

      setIsProcessing(true);

      // 获取当前显示的图片作为基础图片
      const currentImageFile = await getCurrentImageAsFile();
      if (!currentImageFile) {
        showError('无法获取当前图片');
        setIsProcessing(false);
        return;
      }

      // 准备所有文字的编辑数据
      const editData = {
        remove_text: modifiedBoxes.map((box) => ({
          location: box.location,
        })),
        add_text: modifiedBoxes.map((box) => ({
          text: box.text, // 使用当前文字框中的文字（已包含用户的修改）
          location: box.location,
          font_size: fontSize,
          color: textColor,
          font_family: selectedFont === 'smart' ? 'smart' : selectedFont,
        })),
      };

      console.log('批量应用编辑数据:', editData);

      const formData = new FormData();
      formData.append('file', currentImageFile); // 使用当前图片而不是原始图片
      formData.append('edit_data', JSON.stringify(editData));

      const response = await fetch(
        'http://localhost:8001/api/text-edit/process',
        {
          method: 'POST',
          body: formData,
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        console.log(
          '批量应用 - 收到blob:',
          blob.size,
          '字节, 类型:',
          blob.type
        );

        // 清理旧的processed URL
        if (processedImageUrl) {
          URL.revokeObjectURL(processedImageUrl);
        }

        const url = URL.createObjectURL(blob);
        console.log('批量应用 - 创建blob URL:', url);

        // 先设置处理后的图片URL
        setProcessedImageUrl(url);

        // 验证blob URL是否有效
        const img = new Image();
        img.onload = () => {
          // blob URL有效，应用到界面
          setImageUrl(url);

          // 清空所有文字框，因为它们都已经应用到图片中
          setTextBoxes([]);
          saveToHistory([]);

          // 清空编辑状态
          setCurrentText('');
          setNewText('');

          setProcessingStep('completed');
          setIsProcessing(false);
          showSuccess('所有文字修改已成功应用！');
          console.log('批量应用成功');
        };

        img.onerror = () => {
          console.error('生成的blob URL无效');
          showError('图片处理完成但显示失败，请重新尝试批量应用');
          // 不要回退到原始图片，保持当前状态
          setIsProcessing(false);
        };

        img.src = url;
      } else {
        const errorText = await response.text();
        console.error('批量应用失败:', response.status, errorText);
        showError(`批量应用失败: HTTP ${response.status} - ${errorText}`);
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('批量应用错误:', error);
      showError(
        '批量应用失败: ' + (error instanceof Error ? error.message : '未知错误')
      );
      setIsProcessing(false);
    }
  };

  // 应用文字更改
  const handleApplyChanges = async () => {
    try {
      if (!uploadedFile) {
        showWarning('请先上传图片');
        return;
      }

      if (!newText.trim()) {
        showWarning('请输入新文字');
        return;
      }

      // 准备编辑数据
      const selectedBoxes = textBoxes.filter((box) => box.selected);
      if (selectedBoxes.length === 0) {
        showWarning('请选择要编辑的文字');
        return;
      }

      // 如果有预处理的图片，直接使用（类似预览弹框的逻辑）
      if (processedImageUrl) {
        console.log('使用已预处理的图片，直接应用更改');

        // 将预处理结果应用到编辑区域
        setImageUrl(processedImageUrl);

        // 更新文字框的内容为新文字
        const updatedTextBoxes = textBoxes.map((box) => {
          if (box.selected) {
            return { ...box, text: newText, selected: false };
          }
          return { ...box, selected: false };
        });
        setTextBoxes(updatedTextBoxes);
        // 保存到历史记录
        saveToHistory(updatedTextBoxes);

        // 清空当前编辑状态
        setCurrentText('');
        setNewText('');

        // 清理预处理的URL
        URL.revokeObjectURL(processedImageUrl);
        setProcessedImageUrl(null);

        showSuccess('文字修改已成功应用！');
        return;
      }

      // 如果没有预处理图片，直接调用处理API（不是预览API）
      console.log('没有预处理图片，直接处理应用更改');
      setIsProcessing(true);

      // 获取当前显示的图片作为基础图片
      const currentImageFile = await getCurrentImageAsFile();
      if (!currentImageFile) {
        showError('无法获取当前图片');
        setIsProcessing(false);
        return;
      }

      const editData = {
        remove_text: selectedBoxes.map((box) => ({
          location: box.location,
        })),
        add_text: selectedBoxes.map((box) => ({
          text: newText || box.text,
          location: box.location,
          font_size: fontSize,
          color: textColor,
          font_family: selectedFont === 'smart' ? 'smart' : selectedFont,
        })),
      };

      console.log('应用更改的编辑数据:', editData);

      const formData = new FormData();
      formData.append('file', currentImageFile); // 使用当前图片而不是原始图片
      formData.append('edit_data', JSON.stringify(editData));

      const response = await fetch(
        'http://localhost:8001/api/text-edit/process',
        {
          method: 'POST',
          body: formData,
        }
      );

      console.log('应用更改API响应状态:', response.status);

      if (response.ok) {
        const blob = await response.blob();
        console.log(
          '应用更改 - 收到blob:',
          blob.size,
          '字节, 类型:',
          blob.type
        );

        // 清理旧的processed URL
        if (processedImageUrl) {
          URL.revokeObjectURL(processedImageUrl);
        }

        const url = URL.createObjectURL(blob);
        console.log('应用更改 - 创建blob URL:', url);

        // 先设置处理后的图片URL
        setProcessedImageUrl(url);

        // 验证blob URL是否有效
        const img = new Image();
        img.onload = () => {
          // blob URL有效，应用到界面
          setImageUrl(url);

          // 关键修复：移除已处理的文字框，避免在处理后的图片上重复操作
          const remainingTextBoxes = textBoxes.filter((box) => !box.selected);
          setTextBoxes(remainingTextBoxes);
          // 保存到历史记录
          saveToHistory(remainingTextBoxes);

          // 清空当前编辑状态
          setCurrentText('');
          setNewText('');

          setProcessingStep('editing'); // 保持在编辑状态而不是completed
          setIsProcessing(false);
          showSuccess('处理完成！文字已永久应用到图片中');

          // 如果还有剩余文字框，自动选择第一个
          if (remainingTextBoxes.length > 0) {
            const firstBox = remainingTextBoxes[0];
            setTextBoxes((prev) =>
              prev.map((box) => ({
                ...box,
                selected: box.id === firstBox.id,
              }))
            );
            setCurrentText(firstBox.text);
            setNewText(firstBox.text);
          }

          console.log('应用更改成功，已移除处理完成的文字框');
        };

        img.onerror = () => {
          console.error('生成的blob URL无效');
          showError('图片处理完成但显示失败，请重新尝试应用更改');
          // 不要回退到原始图片，保持当前状态
          setIsProcessing(false);
        };

        img.src = url;
      } else {
        const errorText = await response.text();
        console.error('应用更改API请求失败:', response.status, errorText);
        showError(`处理失败: HTTP ${response.status} - ${errorText}`);
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('处理错误:', error);
      showError(
        '处理失败: ' + (error instanceof Error ? error.message : '未知错误')
      );
      setIsProcessing(false);
    }
  };

  // 预览效果
  const handlePreview = async () => {
    try {
      if (!uploadedFile) {
        showWarning('请先上传图片');
        return;
      }

      if (!newText.trim()) {
        showWarning('请输入新文字');
        return;
      }

      setIsProcessing(true);

      // 获取当前显示的图片作为基础图片
      const currentImageFile = await getCurrentImageAsFile();
      if (!currentImageFile) {
        showError('无法获取当前图片');
        setIsProcessing(false);
        return;
      }

      // 准备编辑数据
      const selectedBoxes = textBoxes.filter((box) => box.selected);

      console.log('当前textBoxes:', textBoxes);
      console.log('选中的文字框:', selectedBoxes);
      console.log('新文字:', newText);

      if (selectedBoxes.length === 0) {
        showWarning('请选择要编辑的文字区域');
        setIsProcessing(false);
        return;
      }

      const editData = {
        remove_text: selectedBoxes.map((box) => ({
          location: box.location,
        })),
        add_text: selectedBoxes.map((box) => ({
          text: newText || box.text,
          location: box.location,
          font_size: fontSize,
          color: textColor,
          font_family: selectedFont === 'smart' ? 'smart' : selectedFont,
        })),
      };

      console.log('发送的编辑数据:', editData);
      console.log('选中的文字框数量:', selectedBoxes.length);
      console.log('新文字内容:', newText);

      const formData = new FormData();
      formData.append('file', currentImageFile); // 使用当前图片
      formData.append('edit_data', JSON.stringify(editData));

      console.log('FormData内容:');
      // 不直接遍历FormData，改为打印关键信息
      console.log('文件名:', currentImageFile.name);
      console.log('编辑数据:', JSON.stringify(editData));

      const response = await fetch(
        'http://localhost:8001/api/text-edit/preview',
        {
          method: 'POST',
          body: formData,
        }
      );

      console.log('API响应状态:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('API响应数据:', data);

        if (data.success && data.preview_image) {
          setProcessedImageUrl(data.preview_image);
          setShowPreview(true);
          console.log('预览生成成功');
        } else {
          console.error('API返回失败或无预览图片:', data);
          showError('预览生成失败: ' + (data.detail || '未知错误'));
        }
      } else {
        const errorText = await response.text();
        console.error('API请求失败:', response.status, errorText);
        showError(`预览生成失败: HTTP ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('预览生成错误:', error);
      showError(
        '预览生成失败: ' + (error instanceof Error ? error.message : '未知错误')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // 字体大小调整
  const adjustFontSize = (increment: boolean) => {
    setFontSize((prev) => {
      if (increment) {
        return Math.min(72, prev + 1);
      } else {
        return Math.max(12, prev - 1);
      }
    });
  };

  // 快捷操作函数
  const handleSpellCheck = () => {
    if (textBoxes.length === 0) {
      showWarning('请先上传图片并识别文字');
      return;
    }

    if (!newText.trim()) {
      showWarning('请在"新文字"输入框中输入要检查的文字');
      return;
    }

    // 简单的拼写检查逻辑（这里可以集成更高级的拼写检查API）
    const commonErrors = {
      你吼: '你好',
      在件: '再见',
      什莫: '什么',
      哪里: '那里',
      这里: '这里',
      明天见: '明天见',
      teh: 'the',
      recieve: 'receive',
      seperate: 'separate',
    };

    let correctedText = newText;
    const foundErrors: string[] = [];

    for (const [error, correction] of Object.entries(commonErrors)) {
      if (correctedText.includes(error)) {
        correctedText = correctedText.replace(
          new RegExp(error, 'g'),
          correction
        );
        foundErrors.push(`"${error}" → "${correction}"`);
      }
    }

    if (foundErrors.length > 0) {
      const confirmed = confirm(
        `发现 ${foundErrors.length} 个拼写错误：\n${foundErrors.join('\n')}\n\n是否应用修正？`
      );
      if (confirmed) {
        setNewText(correctedText);
        showSuccess('拼写错误已修正！');
      }
    } else {
      showInfo('未发现明显的拼写错误。');
    }
  };

  // 批量编辑功能 (原名批量翻译)
  const handleBatchTranslate = () => {
    setShowUpgradeModal(true);
  };

  const handleUnifySize = () => {
    if (textBoxes.length === 0) {
      showWarning('请先上传图片并识别文字');
      return;
    }

    // 获取当前选中文字框的字体大小，如果没有选中则使用当前设置的字体大小
    const selectedBox = textBoxes.find((box) => box.selected);
    let targetSize = fontSize;

    if (selectedBox && selectedBox.location) {
      // 根据选中文字框的尺寸计算合适的字体大小
      targetSize = Math.max(
        20,
        Math.min(Math.floor(selectedBox.location.height * 0.6), 200)
      );
    }

    setFontSize(targetSize);

    // 显示确认信息
    const selectedCount = textBoxes.filter((box) => box.selected).length;
    if (selectedCount > 0) {
      showSuccess(
        `已将字体大小统一设置为 ${targetSize}px，将应用到当前选中的 ${selectedCount} 个文字区域`
      );
    } else {
      showInfo(
        `已将字体大小统一设置为 ${targetSize}px，请选择文字区域后点击预览查看效果`
      );
    }
  };

  const handleUnifyColor = () => {
    if (textBoxes.length === 0) {
      showWarning('请先上传图片并识别文字');
      return;
    }

    // 显示确认信息
    const selectedCount = textBoxes.filter((box) => box.selected).length;
    if (selectedCount > 0) {
      showSuccess(
        `已将文字颜色统一设置为 ${textColor}，将应用到当前选中的 ${selectedCount} 个文字区域`
      );
    } else {
      showInfo(
        `已将文字颜色统一设置为 ${textColor}，请选择文字区域后点击预览查看效果`
      );
    }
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
                <i className="fas fa-edit text-xl text-emerald-600"></i>
                <span className="text-lg font-semibold text-gray-900">
                  AI文字编辑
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
                  <span>12</span>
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
              AI文字编辑
            </h1>
            <p className="text-gray-600">
              精准识别图片文字，智能匹配字体样式，编辑效果自然
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* 左侧：编辑区域 */}
            <div className="space-y-6 lg:col-span-2">
              {/* 图片编辑区域 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    编辑区域
                  </h3>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleUndo}
                      disabled={historyIndex <= 0}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                      title="撤销 (Ctrl+Z)"
                    >
                      <i className="fas fa-undo mr-1"></i>撤销
                    </button>
                    <button
                      onClick={handleRedo}
                      disabled={historyIndex >= history.length - 1}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                      title="重做 (Ctrl+Y)"
                    >
                      <i className="fas fa-redo mr-1"></i>重做
                    </button>
                    {history.length > 0 && (
                      <span className="text-xs text-gray-500">
                        {historyIndex + 1}/{history.length}
                      </span>
                    )}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-600 transition-colors hover:bg-emerald-100"
                    >
                      <i className="fas fa-sync-alt mr-1"></i>重新识别
                    </button>
                    <button
                      onClick={resetToOriginal}
                      className="rounded-lg bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-100"
                      title="恢复到原始图片"
                    >
                      <i className="fas fa-undo-alt mr-1"></i>重置图片
                    </button>
                  </div>
                </div>

                {/* 隐藏的文件输入 */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {/* OCR模式选择 */}
                <div className="mb-4 rounded-lg bg-gradient-to-r from-emerald-50 to-blue-50 p-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    识别模式
                  </label>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                    <button
                      onClick={() => setOcrType('auto')}
                      className={`rounded-lg p-3 text-sm font-medium transition-all ${
                        ocrType === 'auto'
                          ? 'bg-emerald-500 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-emerald-50'
                      }`}
                    >
                      <i className="fas fa-magic mb-1 block"></i>
                      智能选择
                    </button>
                    <button
                      onClick={() => setOcrType('accurate')}
                      className={`rounded-lg p-3 text-sm font-medium transition-all ${
                        ocrType === 'accurate'
                          ? 'bg-blue-500 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-blue-50'
                      }`}
                    >
                      <i className="fas fa-search-plus mb-1 block"></i>
                      高精度
                    </button>
                    <button
                      onClick={() => setOcrType('webimage')}
                      className={`rounded-lg p-3 text-sm font-medium transition-all ${
                        ocrType === 'webimage'
                          ? 'bg-purple-500 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-purple-50'
                      }`}
                    >
                      <i className="fas fa-globe mb-1 block"></i>
                      网络图片
                    </button>
                    <button
                      onClick={() => setOcrType('handwriting')}
                      className={`rounded-lg p-3 text-sm font-medium transition-all ${
                        ocrType === 'handwriting'
                          ? 'bg-orange-500 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-orange-50'
                      }`}
                    >
                      <i className="fas fa-pen mb-1 block"></i>
                      手写文字
                    </button>
                  </div>
                  {recognitionMethod && (
                    <div className="mt-2 text-xs text-emerald-600">
                      <i className="fas fa-check-circle mr-1"></i>
                      {recognitionMethod}
                    </div>
                  )}
                </div>

                {/* 图片展示区域 */}
                <div className="relative overflow-hidden rounded-xl bg-gray-100">
                  {imageUrl ? (
                    <div className="relative">
                      <img
                        ref={imageRef}
                        src={imageUrl}
                        alt="编辑图片"
                        className="block w-full"
                        onLoadStart={handleImageLoadStart}
                        onLoad={handleImageLoad}
                        onError={(e) => {
                          console.error('图片加载失败:', imageUrl);
                          setImageLoading(false); // 加载失败也要清除loading状态

                          // 错误处理策略
                          if (uploadedFile && originalImageUrl !== imageUrl) {
                            // 如果当前显示的不是原始图片，回退到原始图片
                            console.log('回退到原始图片');
                            setTimeout(() => {
                              const newOriginalUrl =
                                URL.createObjectURL(uploadedFile);
                              setImageUrl(newOriginalUrl);
                              setOriginalImageUrl(newOriginalUrl);
                            }, 500);
                          } else if (
                            processedImageUrl &&
                            imageUrl !== processedImageUrl
                          ) {
                            // 如果有处理后的图片URL，尝试重新加载
                            console.log('尝试加载处理后的图片');
                            setTimeout(() => {
                              setImageUrl(processedImageUrl);
                            }, 1000);
                          } else {
                            // 显示错误提示
                            showError('图片加载失败，请尝试重新上传或刷新页面');
                          }
                        }}
                      />

                      {/* 图片加载中的提示 */}
                      {imageLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80">
                          <div className="text-center">
                            <i className="fas fa-spinner fa-spin mb-2 text-2xl text-gray-500"></i>
                            <p className="text-sm text-gray-600">
                              图片加载中...
                            </p>
                          </div>
                        </div>
                      )}

                      {/* 图片错误时的提示 */}
                      {!imageLoading && !imageUrl && (
                        <div className="absolute inset-0 flex items-center justify-center bg-red-50">
                          <div className="text-center">
                            <i className="fas fa-exclamation-triangle mb-2 text-2xl text-red-500"></i>
                            <p className="text-sm text-red-600">图片加载失败</p>
                            <button
                              onClick={forceRefreshImage}
                              className="mt-2 rounded bg-red-500 px-3 py-1 text-xs text-white hover:bg-red-600"
                            >
                              重新加载
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 文字识别框 */}
                      {showTextBoxes &&
                        textBoxes.map((box, index) => {
                          const scaledPosition = getScaledPosition(box);
                          return (
                            <div
                              key={box.id}
                              className={`group absolute cursor-pointer border-2 transition-all ${
                                box.selected
                                  ? 'border-blue-500 bg-blue-500/20 shadow-lg'
                                  : 'border-emerald-500 bg-emerald-500/10 hover:border-emerald-600 hover:bg-emerald-500/20'
                              }`}
                              style={{
                                left: scaledPosition.left,
                                top: scaledPosition.top,
                                width: scaledPosition.width,
                                height: scaledPosition.height,
                              }}
                              onClick={() => selectTextBox(box.id)}
                              title={`文字: ${box.text}\n原始位置: (${box.location?.left}, ${box.location?.top})\n原始尺寸: ${box.location?.width} × ${box.location?.height}\n置信度: ${box.confidence.toFixed(1)}%`}
                            >
                              {/* 序号标签 */}
                              <div
                                className={`absolute -left-1 -top-7 flex items-center space-x-1 ${
                                  box.selected
                                    ? 'opacity-100'
                                    : 'opacity-0 group-hover:opacity-100'
                                } z-20 transition-opacity`}
                              >
                                <span
                                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white shadow-lg ${
                                    box.selected
                                      ? 'bg-blue-500'
                                      : 'bg-emerald-500'
                                  }`}
                                >
                                  {index + 1}
                                </span>
                                {/* 删除按钮 */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTextBox(box.id);
                                  }}
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white shadow-lg transition-colors hover:bg-red-600"
                                  title="删除此文字区域"
                                >
                                  ×
                                </button>
                                {/* 置信度指示器 */}
                                <span
                                  className={`rounded px-2 py-0.5 text-xs font-medium text-white shadow-lg ${
                                    box.confidence > 95
                                      ? 'bg-green-500'
                                      : box.confidence > 85
                                        ? 'bg-yellow-500'
                                        : 'bg-red-500'
                                  }`}
                                >
                                  {box.confidence.toFixed(0)}%
                                </span>
                                {/* 缩放信息（调试用） */}
                                {process.env.NODE_ENV === 'development' &&
                                  imageNaturalSize &&
                                  imageDisplaySize && (
                                    <span className="rounded bg-gray-800 px-1 py-0.5 text-xs text-white shadow-lg">
                                      {(
                                        imageDisplaySize.width /
                                        imageNaturalSize.width
                                      ).toFixed(2)}
                                      x
                                    </span>
                                  )}
                              </div>

                              {/* 文字内容预览 */}
                              {box.selected && (
                                <div className="absolute -bottom-10 left-0 right-0 z-10 max-w-xs rounded bg-blue-600 px-2 py-1 text-xs text-white shadow-lg">
                                  <div className="truncate font-medium">
                                    {box.text}
                                  </div>
                                  <div className="text-xs text-blue-200">
                                    原始: {box.location?.width} ×{' '}
                                    {box.location?.height}px
                                  </div>
                                </div>
                              )}

                              {/* 悬浮时显示文字 */}
                              <div
                                className={`absolute inset-0 flex items-center justify-center ${
                                  box.selected
                                    ? 'opacity-0'
                                    : 'opacity-0 group-hover:opacity-100'
                                } z-10 transition-opacity`}
                              >
                                <div className="max-w-full rounded bg-black/80 px-2 py-1 text-xs text-white">
                                  <div className="truncate font-medium">
                                    {box.text}
                                  </div>
                                </div>
                              </div>

                              {/* 边角拖拽点（选中时显示） */}
                              {box.selected && (
                                <>
                                  <div className="absolute -left-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-blue-500 shadow-lg"></div>
                                  <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-blue-500 shadow-lg"></div>
                                  <div className="absolute -bottom-1 -left-1 h-3 w-3 rounded-full border-2 border-white bg-blue-500 shadow-lg"></div>
                                  <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-blue-500 shadow-lg"></div>
                                </>
                              )}
                            </div>
                          );
                        })}

                      {/* 处理状态覆盖层 */}
                      {isProcessing && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <div className="rounded-lg bg-white p-6 text-center">
                            <i className="fas fa-spinner fa-spin mb-3 text-3xl text-emerald-600"></i>
                            <p className="font-medium text-gray-700">
                              {processingStep === 'recognition'
                                ? '正在识别文字...'
                                : '正在处理图片...'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`flex h-96 cursor-pointer flex-col items-center justify-center border-2 border-dashed transition-all ${
                        isDragOver
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-300 hover:border-emerald-500 hover:bg-gray-50'
                      }`}
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <i
                        className={`fas fa-cloud-upload-alt mb-4 text-4xl ${
                          isDragOver ? 'text-emerald-500' : 'text-gray-400'
                        }`}
                      ></i>
                      <p
                        className={`mb-2 text-lg font-medium ${
                          isDragOver ? 'text-emerald-600' : 'text-gray-600'
                        }`}
                      >
                        {isDragOver
                          ? '松开鼠标上传图片'
                          : '点击上传图片或拖拽到此处'}
                      </p>
                      <p className="text-sm text-gray-500">
                        支持 JPG、PNG、BMP 格式
                      </p>
                    </div>
                  )}
                </div>

                {/* 工具栏 */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex space-x-2">
                    <button
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        showTextBoxes
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      onClick={() => setShowTextBoxes(!showTextBoxes)}
                    >
                      <i
                        className={`fas ${showTextBoxes ? 'fa-eye' : 'fa-eye-slash'} mr-1`}
                      ></i>
                      {showTextBoxes ? '隐藏标注' : '显示标注'}
                    </button>
                    <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200">
                      <i className="fas fa-plus-square mr-1"></i>添加文字
                    </button>
                    <button
                      onClick={() => {
                        setTextBoxes((prev) =>
                          prev.map((box) => ({ ...box, selected: false }))
                        );
                        setCurrentText('');
                      }}
                      className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                    >
                      <i className="fas fa-times mr-1"></i>取消选择
                    </button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {textBoxes.length > 0 &&
                        `已识别 ${textBoxes.length} 个文字区域`}
                    </span>
                  </div>
                </div>
              </div>

              {/* 文字编辑面板 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  文字编辑
                </h3>

                {/* 当前选中的文字 */}
                <div className="mb-6">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    原文字
                  </label>
                  <div className="rounded-lg bg-gray-50 p-3 text-gray-700">
                    {currentText || '请选择要编辑的文字'}
                  </div>
                </div>

                {/* 新文字输入 */}
                <div className="mb-6">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    新文字
                    {newText.trim() && (
                      <span className="ml-2 text-green-600">
                        <i className="fas fa-check mr-1"></i>已输入
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                    placeholder="输入要替换的文字"
                  />
                  {!newText.trim() && (
                    <p className="mt-1 text-sm text-amber-600">
                      <i className="fas fa-exclamation-triangle mr-1"></i>
                      请输入新文字内容
                    </p>
                  )}
                </div>

                {/* 样式设置 */}
                <div className="mb-6 grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      字体大小
                    </label>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => adjustFontSize(false)}
                        className="rounded border border-gray-300 p-2 hover:bg-gray-50"
                      >
                        <i className="fas fa-minus text-sm"></i>
                      </button>
                      <input
                        type="number"
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-16 rounded border border-gray-300 text-center"
                      />
                      <button
                        onClick={() => adjustFontSize(true)}
                        className="rounded border border-gray-300 p-2 hover:bg-gray-50"
                      >
                        <i className="fas fa-plus text-sm"></i>
                      </button>
                      <span className="text-sm text-gray-600">px</span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      文字颜色
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="h-10 w-12 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* 字体选择 */}
                <div className="mb-6">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    字体样式
                  </label>
                  <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-gray-200 p-2">
                    <div
                      onClick={() => setSelectedFont('smart')}
                      className={`cursor-pointer rounded p-3 transition-colors ${
                        selectedFont === 'smart'
                          ? 'border border-emerald-200 bg-emerald-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <p className="font-medium text-gray-900">智能匹配字体</p>
                      <p className="text-xs text-gray-600">
                        AI自动匹配原图字体 (推荐中文)
                      </p>
                    </div>
                    <div
                      onClick={() => setSelectedFont('SimHei')}
                      className={`cursor-pointer rounded p-3 transition-colors ${
                        selectedFont === 'SimHei'
                          ? 'border border-emerald-200 bg-emerald-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <p className="font-medium text-gray-900">黑体 (SimHei)</p>
                      <p className="text-xs text-gray-600">
                        你好世界 Hello World
                      </p>
                    </div>
                    <div
                      onClick={() => setSelectedFont('SimSun')}
                      className={`cursor-pointer rounded p-3 transition-colors ${
                        selectedFont === 'SimSun'
                          ? 'border border-emerald-200 bg-emerald-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <p className="font-medium text-gray-900">宋体 (SimSun)</p>
                      <p className="text-xs text-gray-600">
                        你好世界 Hello World
                      </p>
                    </div>
                    <div
                      onClick={() => setSelectedFont('Microsoft YaHei')}
                      className={`cursor-pointer rounded p-3 transition-colors ${
                        selectedFont === 'Microsoft YaHei'
                          ? 'border border-emerald-200 bg-emerald-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <p className="font-medium text-gray-900">
                        微软雅黑 (Microsoft YaHei)
                      </p>
                      <p className="text-xs text-gray-600">
                        你好世界 Hello World
                      </p>
                    </div>
                    <div
                      onClick={() => setSelectedFont('Arial')}
                      className={`cursor-pointer rounded p-3 transition-colors ${
                        selectedFont === 'Arial'
                          ? 'border border-emerald-200 bg-emerald-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <p
                        style={{ fontFamily: 'Arial' }}
                        className="text-gray-900"
                      >
                        Arial (英文)
                      </p>
                      <p className="text-xs text-gray-600">
                        The quick brown fox jumps
                      </p>
                    </div>
                  </div>
                </div>

                {/* 高级选项 */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={keepOriginalStyle}
                      onChange={(e) => setKeepOriginalStyle(e.target.checked)}
                      className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="ml-2 text-gray-700">保持原有样式</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={smartAlign}
                      onChange={(e) => setSmartAlign(e.target.checked)}
                      className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="ml-2 text-gray-700">智能对齐</span>
                  </label>
                </div>
              </div>

              {/* 应用更改按钮 */}
              <div className="space-y-3">
                {/* 预览按钮 */}
                <button
                  onClick={handlePreview}
                  disabled={
                    isProcessing || !textBoxes.some((box) => box.selected)
                  }
                  className="w-full rounded-xl bg-emerald-600 py-4 text-lg font-medium text-white shadow-xl transition-all hover:scale-105 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  <i className="fas fa-eye mr-2"></i>预览效果
                </button>
              </div>
            </div>

            {/* 右侧：识别结果和工具 */}
            <div className="space-y-6">
              {/* 识别结果 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    <i className="fas fa-list-alt mr-2 text-emerald-600"></i>
                    识别结果
                  </h3>
                  {recognitionMethod && (
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-700">
                      {recognitionMethod}
                    </span>
                  )}
                </div>

                {textBoxes.length > 0 ? (
                  <>
                    {/* 识别统计 */}
                    <div className="mb-4 rounded-lg bg-gradient-to-r from-blue-50 to-emerald-50 p-3">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-lg font-bold text-blue-600">
                            {textBoxes.length}
                          </div>
                          <div className="text-xs text-gray-600">文字区域</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-emerald-600">
                            {
                              textBoxes.filter((box) => box.confidence > 90)
                                .length
                            }
                          </div>
                          <div className="text-xs text-gray-600">高置信度</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-purple-600">
                            {textBoxes.reduce(
                              (total, box) => total + box.text.length,
                              0
                            )}
                          </div>
                          <div className="text-xs text-gray-600">总字符数</div>
                        </div>
                      </div>
                    </div>

                    {/* 文字列表 */}
                    <div className="max-h-80 space-y-2 overflow-y-auto">
                      {textBoxes.map((box, index) => (
                        <div
                          key={box.id}
                          onClick={() => selectTextBox(box.id)}
                          className={`cursor-pointer rounded-lg p-3 transition-all hover:shadow-md ${
                            box.selected
                              ? 'border-2 border-blue-200 bg-blue-50 shadow-md'
                              : 'border border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex items-center">
                                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                                  {index + 1}
                                </span>
                                <p className="truncate text-sm font-medium text-gray-900">
                                  {box.text}
                                </p>
                              </div>

                              {/* 详细信息 */}
                              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-500">
                                <div className="flex items-center">
                                  <i className="fas fa-percentage mr-1 w-3"></i>
                                  <span
                                    className={`font-medium ${
                                      box.confidence > 95
                                        ? 'text-green-600'
                                        : box.confidence > 85
                                          ? 'text-yellow-600'
                                          : 'text-red-600'
                                    }`}
                                  >
                                    {box.confidence.toFixed(1)}%
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  <i className="fas fa-expand-arrows-alt mr-1 w-3"></i>
                                  <span>
                                    {box.location
                                      ? `${box.location.width}×${box.location.height}`
                                      : 'N/A'}
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  <i className="fas fa-map-marker-alt mr-1 w-3"></i>
                                  <span>
                                    {box.location
                                      ? `(${box.location.left}, ${box.location.top})`
                                      : 'N/A'}
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  <i className="fas fa-font mr-1 w-3"></i>
                                  <span>{box.text.length} 字符</span>
                                </div>
                              </div>
                            </div>

                            {/* 操作按钮 */}
                            <div className="ml-2 flex space-x-1">
                              {box.selected && (
                                <div className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-600">
                                  <i className="fas fa-edit mr-1"></i>
                                  编辑中
                                </div>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(box.text);
                                  showSuccess('已复制到剪贴板');
                                }}
                                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                title="复制文字"
                              >
                                <i className="fas fa-copy text-xs"></i>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteTextBox(box.id);
                                }}
                                className="rounded p-1 text-gray-400 hover:bg-red-100 hover:text-red-600"
                                title="删除文字区域"
                              >
                                <i className="fas fa-trash text-xs"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 底部操作 */}
                    <div className="mt-4 border-t border-gray-200 pt-4">
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => {
                            const allText = textBoxes
                              .map((box) => box.text)
                              .join('\n');
                            navigator.clipboard.writeText(allText);
                            showSuccess('所有文字已复制到剪贴板');
                          }}
                          className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                        >
                          <i className="fas fa-copy mr-1"></i>
                          复制全部文字
                        </button>
                        <button
                          onClick={() => {
                            const jsonData = JSON.stringify(textBoxes, null, 2);
                            const blob = new Blob([jsonData], {
                              type: 'application/json',
                            });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = 'ocr-results.json';
                            link.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="text-sm font-medium text-gray-600 hover:text-gray-700"
                        >
                          <i className="fas fa-download mr-1"></i>
                          导出数据
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-12 text-center text-gray-500">
                    <i className="fas fa-upload mb-3 text-4xl text-gray-300"></i>
                    <p className="mb-2 text-lg">请上传图片进行文字识别</p>
                    <p className="text-sm">支持多种OCR模式，识别准确率高</p>
                  </div>
                )}
              </div>

              {/* 快捷操作 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-bolt mr-2 text-emerald-600"></i>快捷操作
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleSpellCheck}
                    className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-emerald-50 hover:text-emerald-600"
                  >
                    <i className="fas fa-spell-check mb-2 text-xl text-gray-600 group-hover:text-emerald-600"></i>
                    <p className="text-sm font-medium">拼写检查</p>
                  </button>
                  <button
                    onClick={handleBatchTranslate}
                    className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-emerald-50 hover:text-emerald-600"
                  >
                    <i className="fas fa-edit mb-2 text-xl text-gray-600 group-hover:text-emerald-600"></i>
                    <p className="text-sm font-medium">批量编辑</p>
                    <div className="mt-1 flex items-center justify-center">
                      <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">
                        <i className="fas fa-crown mr-1"></i>专业版
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={handleUnifySize}
                    className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-emerald-50 hover:text-emerald-600"
                  >
                    <i className="fas fa-text-height mb-2 text-xl text-gray-600 group-hover:text-emerald-600"></i>
                    <p className="text-sm font-medium">统一大小</p>
                  </button>
                  <button
                    onClick={handleUnifyColor}
                    className="group rounded-lg bg-gray-50 p-3 transition-all hover:bg-emerald-50 hover:text-emerald-600"
                  >
                    <i className="fas fa-palette mb-2 text-xl text-gray-600 group-hover:text-emerald-600"></i>
                    <p className="text-sm font-medium">统一颜色</p>
                  </button>
                </div>
              </div>

              {/* 常用文字样式 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-star mr-2 text-emerald-600"></i>常用样式
                </h3>
                <div className="space-y-3">
                  <div
                    onClick={() => {
                      setFontSize(28);
                      setTextColor('#1F2937');
                      setSelectedFont('Arial');
                    }}
                    className="cursor-pointer rounded-lg border border-gray-200 p-3 transition-colors hover:border-emerald-300"
                  >
                    <p className="mb-1 text-lg font-bold">标题样式</p>
                    <p className="text-xs text-gray-600">Bold, 28px, #1F2937</p>
                  </div>
                  <div
                    onClick={() => {
                      setFontSize(16);
                      setTextColor('#4B5563');
                      setSelectedFont('Arial');
                    }}
                    className="cursor-pointer rounded-lg border border-gray-200 p-3 transition-colors hover:border-emerald-300"
                  >
                    <p className="mb-1 text-base">正文样式</p>
                    <p className="text-xs text-gray-600">
                      Regular, 16px, #4B5563
                    </p>
                  </div>
                  <div
                    onClick={() => {
                      setFontSize(14);
                      setTextColor('#9CA3AF');
                      setSelectedFont('Arial');
                    }}
                    className="cursor-pointer rounded-lg border border-gray-200 p-3 transition-colors hover:border-emerald-300"
                  >
                    <p className="mb-1 text-sm text-gray-600">注释样式</p>
                    <p className="text-xs text-gray-600">
                      Regular, 14px, #9CA3AF
                    </p>
                  </div>
                </div>
              </div>

              {/* 使用技巧 */}
              <div className="rounded-2xl bg-emerald-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-gray-900">
                  <i className="fas fa-info-circle mr-2 text-emerald-600"></i>
                  使用技巧
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-emerald-500"></i>
                    <span>点击图片上的文字框即可编辑该处文字</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-emerald-500"></i>
                    <span>应用更改后，已编辑的文字将永久保存到图片中</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-emerald-500"></i>
                    <span>智能匹配字体功能适合中文内容</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-lightbulb mr-2 mt-0.5 text-yellow-500"></i>
                    <span>支持Ctrl+Z撤销和Ctrl+Y重做操作</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 预览模态框 */}
      {showPreview && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex min-h-full items-center justify-center p-4 py-8">
            <div className="flex w-full max-w-4xl flex-col rounded-3xl bg-white">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-6">
                <h3 className="text-xl font-bold text-gray-900">效果预览</h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>

              <div className="max-h-[70vh] overflow-y-auto p-6">
                <div className="mb-6 overflow-hidden rounded-xl">
                  {processedImageUrl ? (
                    <img
                      src={processedImageUrl}
                      alt="预览效果"
                      className="w-full"
                    />
                  ) : (
                    <div className="flex h-96 items-center justify-center bg-gray-200">
                      <span className="text-gray-500">暂无预览图片</span>
                    </div>
                  )}
                </div>

                <div className="sticky bottom-0 flex items-center justify-between bg-white pt-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      编辑了 {textBoxes.filter((box) => box.selected).length}{' '}
                      处文字
                    </span>
                    <span className="text-sm text-emerald-600">
                      <i className="fas fa-check-circle mr-1"></i>效果自然
                    </span>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowPreview(false)}
                      className="rounded-lg border border-gray-300 px-6 py-2 text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      继续编辑
                    </button>
                    <button
                      onClick={() => {
                        if (processedImageUrl) {
                          // 将预览结果应用到编辑区域
                          setImageUrl(processedImageUrl);

                          // 更新文字框的内容为新文字
                          const updatedTextBoxes = textBoxes.map((box) => {
                            if (box.selected) {
                              return { ...box, text: newText, selected: false };
                            }
                            return { ...box, selected: false };
                          });
                          setTextBoxes(updatedTextBoxes);
                          // 保存到历史记录
                          saveToHistory(updatedTextBoxes);

                          // 清空当前编辑状态
                          setCurrentText('');
                          setNewText('');

                          setShowPreview(false);
                          showSuccess('预览效果已应用到编辑区域');
                        }
                      }}
                      className="rounded-lg bg-blue-600 px-6 py-2 text-white transition-all hover:scale-105 hover:bg-blue-700"
                    >
                      <i className="fas fa-check mr-2"></i>应用更改
                    </button>
                    <button
                      onClick={() => {
                        if (processedImageUrl) {
                          const link = document.createElement('a');
                          link.href = processedImageUrl;
                          link.download = 'edited-image.jpg';
                          link.click();
                        }
                      }}
                      className="rounded-lg bg-emerald-600 px-6 py-2 text-white transition-all hover:scale-105 hover:bg-emerald-700"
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
                批量编辑功能仅限专业版用户使用
              </p>

              {/* 专业版特权 */}
              <div className="mb-6 text-left">
                <h4 className="mb-3 text-lg font-semibold text-gray-900">
                  专业版特权
                </h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>批量编辑文字内容</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>高级文字识别算法</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>更多字体和样式选择</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>无水印高清输出</span>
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
    </div>
  );
}
