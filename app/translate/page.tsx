'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import FunctionTabs from '@/components/common/FunctionTabs';
import {
  TRANSLATION_TEMPLATES,
  TranslationTemplate,
  TranslationSubTemplate,
  getTemplateById,
  getSubTemplateById,
  getDocumentTypeDisplayName,
} from '@/lib/constants/translation-templates';
import DOCUMENT_TEMPLATES from '@/lib/constants/document-templates';
import { useToast } from '@/components/ui/simple-toast';

interface UploadedFile {
  file: File;
  preview: string;
  id: string;
}

// 最近翻译记录接口
interface RecentTranslation {
  id: string;
  fileName: string;
  sourceLanguage: string;
  targetLanguage: string;
  originalText: string;
  translatedText: string;
  timestamp: number;
  template?: string;
  confidence?: number;
  fileType: string;
  fileSize: number;
}

export default function TranslatePage() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [documentType, setDocumentType] = useState('license');
  const [quotaCount, setQuotaCount] = useState(10);
  const [dragActive, setDragActive] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<TranslationTemplate | null>(null);
  const [selectedSubTemplate, setSelectedSubTemplate] =
    useState<TranslationSubTemplate | null>(null);
  const [showSubTemplateModal, setShowSubTemplateModal] = useState(false);
  const [useTemplate, setUseTemplate] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [totalTime, setTotalTime] = useState(30);
  const [translationResult, setTranslationResult] = useState<any>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [progressStatus, setProgressStatus] = useState('准备中...');

  // 翻译选项状态
  const [keepOriginalFormat, setKeepOriginalFormat] = useState(false);
  const [useOfficialTemplate, setUseOfficialTemplate] = useState(false);
  const [addCertificationStamp, setAddCertificationStamp] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // 编辑功能状态
  const [isEditing, setIsEditing] = useState(false);
  const [editedTranslatedText, setEditedTranslatedText] = useState('');

  // 最近翻译功能状态
  const [recentTranslations, setRecentTranslations] = useState<
    RecentTranslation[]
  >([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 初始化默认选项
  useEffect(() => {
    setKeepOriginalFormat(true);
    setUseOfficialTemplate(true);
  }, []);

  // 语言名称转换
  const getLanguageName = (code: string): string => {
    const languageNames: Record<string, string> = {
      auto: '自动检测',
      zh: '中文',
      'zh-CN': '简体中文',
      'zh-TW': '繁体中文',
      en: '英语',
      ja: '日语',
      ko: '韩语',
      fr: '法语',
      de: '德语',
      es: '西班牙语',
      ru: '俄语',
      ar: '阿拉伯语',
      th: '泰语',
    };
    return languageNames[code] || code.toUpperCase();
  };

  // 获取翻译服务的友好名称
  const getServiceName = (service: string): string => {
    const serviceNames: Record<string, string> = {
      baidu: '百度翻译',
      google: 'Google翻译',
      'google-free': 'Google翻译',
      deepl: 'DeepL翻译',
      mymemory: 'MyMemory翻译',
      fallback: '本地翻译引擎',
    };
    return serviceNames[service] || service;
  };

  // 格式化时间显示
  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) {
      return `${minutes}分钟前`;
    } else if (hours < 24) {
      return `${hours}小时前`;
    } else if (days === 1) {
      return '昨天';
    } else {
      return `${days}天前`;
    }
  };

  // 格式化驾照翻译结果
  const formatLicenseTranslation = (translatedText: string): string => {
    const today = new Date().toLocaleDateString('en-US');
    const template = `
CERTIFIED TRANSLATION - DRIVER'S LICENSE

Document Type: People's Republic of China Driver's License
Translation Date: ${today}
Purpose: International Use / Official Documentation

TRANSLATOR'S CERTIFICATION:
This is to certify that this is a true and accurate translation from Chinese to English
of the original driver's license issued by the Chinese authorities.

=== DRIVER'S LICENSE TRANSLATION ===

${translatedText}

=== END OF TRANSLATION ===

Translator Certification:
This translation has been completed by a qualified translator and meets
international standards for official document translation.

Date: ${today}
Translation Service: 智影AI翻译服务
    `;
    return template.trim();
  };

  // 格式化护照翻译结果
  const formatPassportTranslation = (translatedText: string): string => {
    const today = new Date().toLocaleDateString('en-US');
    const template = `
CERTIFIED TRANSLATION - PASSPORT

Document Type: People's Republic of China Passport
Translation Date: ${today}
Purpose: Visa Application / International Travel

TRANSLATOR'S CERTIFICATION:
This is to certify that this is a true and accurate translation from Chinese to English
of the original passport issued by the Ministry of Public Security of the People's Republic of China.

=== PASSPORT TRANSLATION ===

${translatedText}

=== END OF TRANSLATION ===

Translator Certification:
This translation has been completed by a qualified translator and meets
the requirements for visa application and international travel documentation.

Date: ${today}
Translation Service: 智影AI翻译服务
    `;
    return template.trim();
  };

  // 获取文档类型图标
  const getDocumentTypeIcon = (type: string): string => {
    const icons: { [key: string]: string } = {
      license: 'fas fa-id-card',
      passport: 'fas fa-passport',
      transcript: 'fas fa-graduation-cap',
      certificate: 'fas fa-certificate',
      birth_certificate: 'fas fa-baby',
      marriage_certificate: 'fas fa-heart',
      other: 'fas fa-file-alt',
    };
    return icons[type] || 'fas fa-file-alt';
  };

  // 最近翻译管理功能
  const loadRecentTranslations = (): RecentTranslation[] => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem('recentTranslations');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load recent translations:', error);
      return [];
    }
  };

  const saveRecentTranslation = (translation: RecentTranslation) => {
    if (typeof window === 'undefined') return;
    try {
      const current = loadRecentTranslations();
      // 添加新翻译到开头，保持最近2条记录
      const updated = [
        translation,
        ...current.filter((t) => t.id !== translation.id),
      ].slice(0, 2);
      localStorage.setItem('recentTranslations', JSON.stringify(updated));
      setRecentTranslations(updated);
    } catch (error) {
      console.error('Failed to save recent translation:', error);
    }
  };

  const loadRecentTranslation = (translation: RecentTranslation) => {
    // 恢复翻译状态
    setSourceLanguage(translation.sourceLanguage);
    setTargetLanguage(translation.targetLanguage);

    // 创建模拟的翻译结果
    const mockResult = {
      translatedText: translation.translatedText,
      extractedText: translation.originalText,
      sourceLanguage: translation.sourceLanguage,
      targetLanguage: translation.targetLanguage,
      confidence: translation.confidence || 0.95,
      service: 'cached',
      template: translation.template,
      metadata: {
        originalFileName: translation.fileName,
        fileSize: translation.fileSize,
        wordCount: translation.translatedText.split(/\s+/).length,
        characterCount: translation.translatedText.length,
        processingTime: 0,
      },
      downloadUrl: null,
    };

    setTranslationResult(mockResult);
    setShowResultModal(true);

    // 重置编辑状态
    setIsEditing(false);
    setEditedTranslatedText('');

    // 显示加载提示
    const toast = document.createElement('div');
    toast.className =
      'fixed top-4 right-4 z-50 rounded bg-blue-500 px-4 py-2 text-white text-sm shadow-lg';
    toast.textContent = '已加载历史翻译记录';
    document.body.appendChild(toast);
    setTimeout(() => document.body.removeChild(toast), 2000);
  };

  // 组件初始化时加载最近翻译
  useEffect(() => {
    const recent = loadRecentTranslations();
    setRecentTranslations(recent);
  }, []);

  // 增强的下载处理函数
  const handleDownload = async (format: string = 'pdf') => {
    if (!translationResult) {
      showNotification('请先完成翻译再下载', 'error');
      return;
    }

    try {
      // 隐藏下拉菜单
      const dropdown = document.getElementById('download-dropdown');
      if (dropdown) {
        dropdown.classList.add('hidden');
      }

      // 显示下载开始提示
      showNotification('正在准备下载...', 'info');

      // 获取当前要下载的内容（可能是编辑后的）
      const currentContent = getCurrentTranslatedText();
      const isContentEdited =
        translationResult.translatedText !== currentContent;

      // 如果内容被编辑过，需要创建新的下载请求
      if (isContentEdited) {
        // 创建新的翻译结果对象，包含编辑后的内容
        const updatedTranslationData = {
          ...translationResult,
          translatedText: currentContent,
          sourceLanguage: translationResult.sourceLanguage || sourceLanguage,
          targetLanguage: translationResult.targetLanguage || targetLanguage,
          isEdited: true,
          editedAt: new Date().toISOString(),
          downloadOptions: {
            keepOriginalFormat,
            useOfficialTemplate,
            addCertificationStamp,
          },
        };

        // 发送到下载API生成新文档
        const downloadResponse = await fetch('/api/download/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            translationData: updatedTranslationData,
            format: format,
            originalFileName: uploadedFile?.file.name || 'document',
          }),
        });

        if (!downloadResponse.ok) {
          const errorData = await downloadResponse.json();
          throw new Error(
            errorData.error || 'Failed to generate download file'
          );
        }

        const downloadResult = await downloadResponse.json();
        const downloadUrl = downloadResult.downloadUrl;

        // 创建下载链接
        const link = document.createElement('a');
        link.href = downloadUrl;

        // 生成文件名
        const timestamp = new Date().toISOString().slice(0, 10);
        const templateSuffix = translationResult.template
          ? `_${translationResult.template}`
          : '';

        let optionsSuffix = '';
        if (keepOriginalFormat) optionsSuffix += '_格式保持';
        if (useOfficialTemplate) optionsSuffix += '_官方模板';
        if (addCertificationStamp) optionsSuffix += '_认证版';
        if (isContentEdited) optionsSuffix += '_已编辑';

        link.download = `翻译文档_${timestamp}${templateSuffix}${optionsSuffix}.${format}`;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification(`文档下载成功 (${format.toUpperCase()})`, 'success');
        return;
      }

      // 如果内容没有被编辑，使用原有的下载逻辑
      const downloadUrl = translationResult.downloadUrl;
      if (!downloadUrl) {
        showNotification('下载链接不可用，请重新翻译', 'error');
        return;
      }

      // 根据格式调整下载URL
      let finalUrl = downloadUrl;
      if (format !== 'pdf') {
        finalUrl = downloadUrl.replace('.pdf', `.${format}`);
      }

      // 使用fetch检查文件是否存在
      const response = await fetch(finalUrl, { method: 'HEAD' });
      if (!response.ok) {
        throw new Error(`文件不存在或服务器错误 (${response.status})`);
      }

      // 创建下载链接
      const link = document.createElement('a');
      link.href = finalUrl;

      // 根据格式设置文件名
      const timestamp = new Date().toISOString().slice(0, 10);
      const templateSuffix = translationResult.template
        ? `_${translationResult.template}`
        : '';

      // 添加选项后缀
      let optionsSuffix = '';
      if (keepOriginalFormat) optionsSuffix += '_格式保持';
      if (useOfficialTemplate) optionsSuffix += '_官方模板';
      if (addCertificationStamp) optionsSuffix += '_认证版';

      link.download = `翻译文档_${timestamp}${templateSuffix}${optionsSuffix}.${format}`;

      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // 显示成功提示
      showNotification(`文档下载成功 (${format.toUpperCase()})`, 'success');
    } catch (error) {
      console.error('Download failed:', error);
      const errorMessage =
        error instanceof Error ? error.message : '下载失败，请稍后重试';
      showNotification(errorMessage, 'error');
    }
  };

  // 通知函数
  const showNotification = (
    message: string,
    type: 'success' | 'error' | 'info'
  ) => {
    // 移除已存在的通知
    const existingNotification = document.querySelector(
      '.download-notification'
    );
    if (existingNotification) {
      existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `download-notification fixed top-4 right-4 z-[10000] rounded-lg px-6 py-3 text-white shadow-xl transform transition-all duration-300 translate-x-full`;

    // 根据类型设置颜色
    const bgColor = {
      success: 'bg-green-500',
      error: 'bg-red-500',
      info: 'bg-blue-500',
    }[type];

    const icon = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      info: 'fas fa-info-circle',
    }[type];

    notification.className += ` ${bgColor}`;
    notification.innerHTML = `
      <div class="flex items-center">
        <i class="${icon} mr-2"></i>
        <span>${message}</span>
      </div>
    `;

    document.body.appendChild(notification);

    // 动画显示
    setTimeout(() => {
      notification.classList.remove('translate-x-full');
    }, 100);

    // 自动隐藏
    setTimeout(
      () => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
          if (document.body.contains(notification)) {
            document.body.removeChild(notification);
          }
        }, 300);
      },
      type === 'error' ? 5000 : 3000
    );
  };

  // 模板选择处理
  const handleTemplateSelect = (template: TranslationTemplate) => {
    setSelectedTemplate(template);
    setSelectedSubTemplate(null); // 重置子模板
    setSourceLanguage(template.sourceLanguage);
    setTargetLanguage(template.targetLanguage);
    setUseTemplate(true);
    setShowTemplateModal(false);

    // 如果有子模板，显示子模板选择
    if (template.subTemplates && template.subTemplates.length > 0) {
      setShowSubTemplateModal(true);
    } else {
      // 如果模板有推荐的文档类型，建议但不自动设置
      if (template.documentTypes.length > 0) {
        const recommendedType = template.documentTypes[0];
        if (recommendedType !== documentType) {
          showInfo(
            `该模板推荐使用"${getDocumentTypeDisplayName(recommendedType)}"文档类型`
          );
          // 不自动设置文档类型，避免干扰用户选择
          // setDocumentType(recommendedType);
        }
      }
    }
  };

  const handleSubTemplateSelect = (subTemplate: TranslationSubTemplate) => {
    setSelectedSubTemplate(subTemplate);

    // 不再自动设置文档类型，而是提示用户
    if (subTemplate.documentType !== documentType) {
      showInfo(
        `该子模板推荐使用"${getDocumentTypeDisplayName(subTemplate.documentType)}"文档类型`
      );
      // 不自动设置文档类型，让用户自己选择
      // setDocumentType(subTemplate.documentType);
    }

    setShowSubTemplateModal(false);
  };

  const resetTemplate = () => {
    setSelectedTemplate(null);
    setSelectedSubTemplate(null);
    setUseTemplate(false);
  };

  // 检查文档类型是否需要高亮"其他"
  const shouldHighlightOther = () => {
    const knownTypes = ['license', 'passport', 'idcard', 'transcript'];
    return !knownTypes.includes(documentType);
  };

  // 处理文件上传
  const handleFiles = useCallback((files: FileList) => {
    const file = files[0];
    if (!file) return;

    // 检查文件大小
    if (file.size > 10 * 1024 * 1024) {
      showError('文件大小不能超过10MB，升级专业版支持50MB文件');
      return;
    }

    const newFile: UploadedFile = {
      file,
      preview: URL.createObjectURL(file),
      id: Date.now().toString(),
    };
    setUploadedFile(newFile);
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

    if (quotaCount <= 0) {
      showWarning('今日翻译次数已用完，请明天再试或升级专业版');
      return;
    }

    setIsTranslating(true);
    setShowProgressModal(true);
    setProgressStatus('准备翻译...');

    // 根据文件大小估算翻译时间
    const estimatedTime = Math.max(
      10,
      Math.min(60, Math.ceil(uploadedFile.file.size / (1024 * 100)))
    ); // 10-60秒
    setTotalTime(estimatedTime);
    setTimeRemaining(estimatedTime);

    let progressTimer: NodeJS.Timeout | null = null;

    try {
      const formData = new FormData();
      formData.append('file', uploadedFile.file);
      formData.append('sourceLanguage', sourceLanguage);
      formData.append('targetLanguage', targetLanguage);
      formData.append('documentType', documentType);

      // 添加翻译选项
      formData.append('keepOriginalFormat', keepOriginalFormat.toString());
      formData.append('useOfficialTemplate', useOfficialTemplate.toString());
      formData.append(
        'addCertificationStamp',
        addCertificationStamp.toString()
      );

      // 如果使用模板，添加模板信息
      if (useTemplate && selectedTemplate) {
        formData.append('templateId', selectedTemplate.id);
        formData.append('useTemplate', 'true');

        if (selectedSubTemplate) {
          formData.append('subTemplateId', selectedSubTemplate.id);
        }
      } else {
        // 自动根据文档类型选择相应的文档模板
        const documentTemplate = DOCUMENT_TEMPLATES.find((template) =>
          template.documentTypes.includes(documentType)
        );

        if (documentTemplate) {
          formData.append('templateId', documentTemplate.id);
          formData.append('documentTemplateId', documentTemplate.id);
          formData.append('useDocumentTemplate', 'true');
        }
      }

      console.log('Starting translation with:', {
        fileName: uploadedFile.file.name,
        sourceLanguage,
        targetLanguage,
        documentType,
        estimatedTime,
      });

      setProgressStatus('文档解析中...');

      // 启动倒计时
      progressTimer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            if (progressTimer) clearInterval(progressTimer);
            setProgressStatus('翻译完成中...');
            return 0;
          }

          // 根据剩余时间更新状态
          const progress = (estimatedTime - prev) / estimatedTime;
          if (progress < 0.3) {
            setProgressStatus('文档解析中...');
          } else if (progress < 0.7) {
            setProgressStatus('AI翻译中...');
          } else {
            setProgressStatus('生成译文中...');
          }

          return prev - 1;
        });
      }, 1000);

      const response = await fetch('/api/translate/document', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      // 清除计时器并确保进度条完成
      if (progressTimer) {
        clearInterval(progressTimer);
      }

      // 显示完成状态
      setProgressStatus('翻译完成！');
      setTimeRemaining(0);

      // 短暂显示100%完成状态
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Translation failed');
      }

      console.log('Translation completed successfully:', result);

      // 更新状态
      setTranslationResult(result.data);
      setShowProgressModal(false);
      setShowResultModal(true);
      setQuotaCount((prev) => prev - 1);

      // 重置编辑状态
      setIsEditing(false);
      setEditedTranslatedText('');

      // 保存到最近翻译记录
      if (uploadedFile && result.data) {
        const recentTranslation: RecentTranslation = {
          id: Date.now().toString(),
          fileName: uploadedFile.file.name,
          sourceLanguage: sourceLanguage,
          targetLanguage: targetLanguage,
          originalText: result.data.extractedText || '',
          translatedText: result.data.translatedText || '',
          timestamp: Date.now(),
          template: selectedTemplate?.name,
          confidence: result.data.confidence,
          fileType: uploadedFile.file.type,
          fileSize: uploadedFile.file.size,
        };
        saveRecentTranslation(recentTranslation);
      }

      // 存储翻译结果供结果页面使用
      sessionStorage.setItem('translationResult', JSON.stringify(result.data));
    } catch (error) {
      console.error('Translation error:', error);
      if (progressTimer) {
        clearInterval(progressTimer);
      }
      setShowProgressModal(false);

      const errorMessage =
        error instanceof Error ? error.message : '翻译失败，请重试';
      showError(`翻译失败: ${errorMessage}`);
    } finally {
      setIsTranslating(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const closeResultModal = () => {
    setShowResultModal(false);
    // 重置编辑状态
    setIsEditing(false);
    setEditedTranslatedText('');
  };

  // 编辑功能相关函数
  const handleEditToggle = () => {
    if (isEditing) {
      // 保存编辑
      if (translationResult) {
        setTranslationResult({
          ...translationResult,
          translatedText: editedTranslatedText,
        });
      }
      setIsEditing(false);
    } else {
      // 开始编辑
      setEditedTranslatedText(getCurrentTranslatedText());
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedTranslatedText('');
  };

  // 获取当前显示的翻译文本（应用选项后的）
  const getCurrentTranslatedText = () => {
    if (!translationResult?.translatedText) return '';

    let content = translationResult.translatedText;

    // 应用官方模板选项
    if (useOfficialTemplate) {
      content = `【官方翻译模板】\n\n${content}\n\n---\n本翻译采用官方认证模板，确保格式规范性和专业性。`;
    }

    return content;
  };

  const handleDocumentTypeSelect = (type: string) => {
    // 防止重复选择同一类型
    if (documentType === type) {
      return;
    }

    // 设置新的文档类型
    setDocumentType(type);

    // 提供用户反馈
    showInfo(`已选择文档类型: ${getDocumentTypeDisplayName(type)}`);

    // 根据文档类型更新相关设置
    if (type === 'idcard') {
      // 为身份证设置特定的翻译选项
      setKeepOriginalFormat(true);
      console.log(`已选择文档类型: ${type}`);
    } else if (type === 'license') {
      console.log(`已选择文档类型: ${type}`);
    } else if (type === 'passport') {
      console.log(`已选择文档类型: ${type}`);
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
                <i className="fas fa-language text-xl text-blue-600"></i>
                <span className="text-lg font-semibold text-gray-900">
                  AI智能翻译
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
                  <span>{quotaCount}</span>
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
              AI智能翻译
            </h1>
            <p className="text-gray-600">
              支持150+语言，完美保持原始格式，专为证件和文档优化
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* 左侧：上传和设置区域 */}
            <div className="space-y-6 lg:col-span-2">
              {/* 文件上传区域 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  上传文件
                </h3>
                <div
                  className={`upload-area cursor-pointer rounded-xl p-8 text-center ${
                    dragActive ? 'dragging' : ''
                  }`}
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
                    <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                      <div className="flex items-center">
                        <i className="fas fa-file-pdf mr-3 text-red-500"></i>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {uploadedFile.file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(uploadedFile.file.size / 1024 / 1024).toFixed(1)}{' '}
                            MB
                          </p>
                        </div>
                      </div>
                      <button
                        className="text-gray-400 hover:text-red-500"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile();
                        }}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ) : (
                    <>
                      <i className="fas fa-cloud-upload-alt mb-4 text-5xl text-gray-400"></i>
                      <p className="mb-2 font-medium text-gray-700">
                        拖拽文件到此处或点击上传
                      </p>
                      <p className="text-sm text-gray-500">
                        支持 PDF、JPG、PNG、DOC、DOCX 格式，最大 10MB
                      </p>
                      <p className="mt-1 text-xs text-green-600">
                        <i className="fas fa-check mr-1"></i>
                        已配置百度OCR，支持图片文字识别
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* 翻译设置 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  翻译设置
                </h3>

                {/* 语言选择 */}
                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      源语言
                    </label>
                    <select
                      value={sourceLanguage}
                      onChange={(e) => setSourceLanguage(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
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
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      目标语言
                    </label>
                    <select
                      value={targetLanguage}
                      onChange={(e) => setTargetLanguage(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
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

                {/* 文档类型 */}
                <div className="mb-6">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    文档类型
                    {selectedTemplate && selectedSubTemplate && (
                      <span className="ml-2 text-sm text-indigo-600">
                        (模板推荐:{' '}
                        {getDocumentTypeDisplayName(
                          selectedSubTemplate.documentType
                        )}
                        )
                      </span>
                    )}
                  </label>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <button
                      onClick={() => handleDocumentTypeSelect('license')}
                      className={`hover-scale rounded-lg border-2 px-4 py-3 text-sm font-medium transition-all ${
                        documentType === 'license'
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                          : 'border-gray-300 text-gray-700 hover:border-indigo-500 hover:text-indigo-600'
                      }`}
                    >
                      <i className="fas fa-id-card mr-1"></i>驾照
                      <div className="mt-1 text-xs text-gray-500">
                        智能识别驾照信息
                      </div>
                    </button>
                    <button
                      onClick={() => handleDocumentTypeSelect('passport')}
                      className={`hover-scale rounded-lg ${documentType === 'passport' ? 'border-2' : 'border'} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${
                        documentType === 'passport'
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                          : 'border-gray-300 text-gray-700'
                      }`}
                    >
                      <i className="fas fa-passport mr-1"></i>护照
                      <div className="mt-1 text-xs text-gray-500">
                        智能识别护照信息
                      </div>
                    </button>
                    <button
                      onClick={() => handleDocumentTypeSelect('idcard')}
                      className={`hover-scale rounded-lg ${documentType === 'idcard' ? 'border-2' : 'border'} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${
                        documentType === 'idcard'
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                          : 'border-gray-300 text-gray-700'
                      }`}
                    >
                      <i className="fas fa-id-badge mr-1"></i>身份证
                      <div className="mt-1 text-xs text-gray-500">
                        智能识别身份证信息
                      </div>
                    </button>
                    <button
                      onClick={() => handleDocumentTypeSelect('transcript')}
                      className={`hover-scale rounded-lg ${documentType === 'transcript' ? 'border-2' : 'border'} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${
                        documentType === 'transcript'
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                          : 'border-gray-300 text-gray-700'
                      }`}
                    >
                      <i className="fas fa-graduation-cap mr-1"></i>成绩单
                    </button>
                    <button
                      onClick={() => handleDocumentTypeSelect('other')}
                      className={`hover-scale rounded-lg ${documentType === 'other' || shouldHighlightOther() ? 'border-2' : 'border'} px-4 py-3 text-sm font-medium transition-all hover:border-indigo-500 hover:text-indigo-600 ${
                        documentType === 'other' || shouldHighlightOther()
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                          : 'border-gray-300 text-gray-700'
                      }`}
                    >
                      <i className="fas fa-file-alt mr-1"></i>其他
                      {shouldHighlightOther() && documentType !== 'other' && (
                        <div className="mt-1 text-xs text-indigo-600">
                          当前: {getDocumentTypeDisplayName(documentType)}
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* 高级选项 */}
                <div className="space-y-3">
                  <label className="flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={keepOriginalFormat}
                      onChange={(e) => setKeepOriginalFormat(e.target.checked)}
                      className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-2 text-gray-700">保持原文档格式</span>
                  </label>
                  <label className="flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={useOfficialTemplate}
                      onChange={(e) => setUseOfficialTemplate(e.target.checked)}
                      className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-2 text-gray-700">使用官方翻译模板</span>
                  </label>
                  <label className="flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={addCertificationStamp}
                      onChange={(e) => {
                        // 如果是普通用户点击认证印章，显示升级提示
                        if (e.target.checked) {
                          setShowUpgradeModal(true);
                          return;
                        }
                        setAddCertificationStamp(e.target.checked);
                      }}
                      className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-2 text-gray-700">添加翻译认证印章</span>
                    <span className="ml-1 inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                      专业版
                    </span>
                  </label>
                </div>
              </div>

              {/* 开始翻译按钮 */}
              <button
                onClick={startTranslation}
                disabled={!uploadedFile || isTranslating}
                className="gradient-bg hover-scale w-full rounded-xl py-4 text-lg font-medium text-white shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isTranslating ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>正在翻译...
                  </>
                ) : (
                  <>
                    <i className="fas fa-language mr-2"></i>开始翻译
                  </>
                )}
              </button>
            </div>

            {/* 右侧：使用说明和历史记录 */}
            <div className="space-y-6">
              {/* 使用说明 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-info-circle mr-2 text-indigo-600"></i>
                  使用说明
                </h3>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-green-500"></i>
                    <span>支持图片OCR识别，自动提取文字进行翻译</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-green-500"></i>
                    <span>AI智能识别文档类型，自动优化翻译结果</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-green-500"></i>
                    <span>官方翻译模板符合各国签证要求</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check-circle mr-2 mt-0.5 text-green-500"></i>
                    <span>翻译结果支持在线预览和编辑</span>
                  </li>
                </ul>
              </div>

              {/* 常用模板 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    <i className="fas fa-bookmark mr-2 text-indigo-600"></i>
                    常用模板
                    {selectedTemplate && (
                      <span className="ml-2 text-sm font-normal text-indigo-600">
                        已选择: {selectedTemplate.name}
                        {selectedSubTemplate &&
                          ` - ${selectedSubTemplate.name}`}
                      </span>
                    )}
                  </h3>
                  <button
                    onClick={() => setShowTemplateModal(true)}
                    className="text-sm text-indigo-600 hover:text-indigo-700"
                  >
                    查看全部
                  </button>
                </div>

                <div className="space-y-3">
                  {TRANSLATION_TEMPLATES.slice(0, 3).map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className={`group w-full rounded-lg p-3 text-left transition-colors hover:bg-gray-50 ${
                        selectedTemplate?.id === template.id
                          ? 'border-2 border-indigo-200 bg-indigo-50'
                          : 'border border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <i
                            className={`${template.icon} mr-3 ${
                              template.color === 'blue'
                                ? 'text-blue-600'
                                : template.color === 'green'
                                  ? 'text-green-600'
                                  : template.color === 'red'
                                    ? 'text-red-600'
                                    : template.color === 'orange'
                                      ? 'text-orange-600'
                                      : 'text-gray-600'
                            }`}
                          ></i>
                          <div>
                            <p
                              className={`font-medium ${
                                selectedTemplate?.id === template.id
                                  ? 'text-indigo-900'
                                  : 'text-gray-900'
                              }`}
                            >
                              {template.name}
                              {selectedTemplate?.id === template.id && (
                                <i className="fas fa-check ml-2 text-indigo-600"></i>
                              )}
                            </p>
                            <p
                              className={`text-xs ${
                                selectedTemplate?.id === template.id
                                  ? 'text-indigo-600'
                                  : 'text-gray-500'
                              }`}
                            >
                              {template.description}
                              {selectedTemplate?.id === template.id &&
                                selectedSubTemplate && (
                                  <span className="mt-1 block font-medium">
                                    已选: {selectedSubTemplate.name}
                                  </span>
                                )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          {selectedTemplate?.id === template.id ? (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                resetTemplate();
                              }}
                              className="mr-2 cursor-pointer text-indigo-600 hover:text-indigo-700"
                            >
                              <i className="fas fa-times"></i>
                            </div>
                          ) : null}
                          <i className="fas fa-chevron-right text-gray-400 group-hover:text-indigo-600"></i>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 历史记录 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                  <i className="fas fa-history mr-2 text-indigo-600"></i>
                  最近翻译
                </h3>
                <div className="space-y-3">
                  {recentTranslations.length > 0 ? (
                    recentTranslations.slice(0, 2).map((translation) => (
                      <div
                        key={translation.id}
                        className="cursor-pointer rounded-lg p-3 transition-colors hover:bg-gray-50"
                        onClick={() => loadRecentTranslation(translation)}
                      >
                        <div className="mb-1 flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900">
                            {translation.fileName}
                          </p>
                          <span className="text-xs text-gray-500">
                            {formatTimeAgo(translation.timestamp)}
                          </span>
                        </div>
                        <div className="flex items-center text-xs text-gray-500">
                          <i className="fas fa-check-circle mr-1 text-green-500"></i>
                          <span>翻译完成</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-4 text-center text-gray-500">
                      <i className="fas fa-history mb-2 text-2xl opacity-50"></i>
                      <p className="text-sm">暂无翻译记录</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 处理进度模态框 */}
      {showProgressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="slide-in mx-4 w-full max-w-md rounded-3xl bg-white p-8">
            <div className="text-center">
              <div className="gradient-bg mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full">
                <i className="fas fa-language text-3xl text-white"></i>
              </div>
              <h3 className="mb-2 text-2xl font-bold text-gray-900">
                正在翻译中...
              </h3>
              <p className="mb-6 text-gray-600">{progressStatus}</p>

              {/* 进度条 */}
              <div className="mb-4">
                <div className="mb-2 text-center text-sm text-gray-600">
                  <span>翻译进度</span>
                </div>
                <div className="h-3 w-full rounded-full bg-gray-200">
                  <div
                    className="gradient-bg h-3 rounded-full transition-all duration-1000 ease-linear"
                    style={{
                      width: `${totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
              </div>

              <p className="text-sm text-gray-500">
                {timeRemaining > 0
                  ? `预计剩余时间：${timeRemaining}秒`
                  : '处理完成，正在生成结果...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 结果预览模态框 - 优化版 */}
      {showResultModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 p-4 backdrop-blur-sm">
          <div className="flex h-full items-center justify-center">
            <div className="slide-in max-h-[95vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              {/* 头部 - 模板化设计 */}
              <div className="gradient-bg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white bg-opacity-20">
                      <i className="fas fa-language text-xl"></i>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">翻译完成</h3>
                      <div className="flex items-center space-x-4 text-sm opacity-90">
                        {translationResult?.template && (
                          <span className="flex items-center rounded-full bg-white bg-opacity-20 px-3 py-1 text-xs">
                            <i className="fas fa-certificate mr-1"></i>
                            {translationResult.template}
                          </span>
                        )}
                        {/* 显示文档类型 */}
                        <span className="flex items-center rounded-full bg-white bg-opacity-20 px-3 py-1 text-xs">
                          <i
                            className={`${getDocumentTypeIcon(documentType)} mr-1`}
                          ></i>
                          {getDocumentTypeDisplayName(documentType)}
                        </span>
                        <span className="flex items-center">
                          <i className="fas fa-star mr-1"></i>
                          准确度:{' '}
                          {translationResult?.confidence
                            ? Math.round(translationResult.confidence * 100)
                            : 95}
                          %
                        </span>
                        <span className="flex items-center">
                          <i className="fas fa-file-word mr-1"></i>
                          {translationResult?.metadata?.wordCount || 0} 词
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={closeResultModal}
                    className="rounded-full bg-white bg-opacity-20 p-2 transition-colors hover:bg-opacity-30"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              </div>

              {/* 主内容区域 - 修复高度计算 */}
              <div className="flex h-[calc(95vh-200px)] flex-col lg:flex-row">
                {/* 原文显示区 - 模板化设计 */}
                <div className="flex-1 border-r border-gray-200 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                        <i className="fas fa-file-alt text-blue-600"></i>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">
                          原文档
                        </h4>
                        {translationResult?.detectedLanguage && (
                          <span className="text-xs text-gray-500">
                            {getLanguageName(
                              translationResult.detectedLanguage
                            )}{' '}
                            ·{translationResult.metadata?.characterCount || 0}{' '}
                            字符
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(
                          translationResult?.extractedText || ''
                        );
                        // 显示复制成功提示
                        const toast = document.createElement('div');
                        toast.className =
                          'fixed top-4 right-4 z-50 rounded bg-green-500 px-3 py-2 text-white text-sm shadow-lg';
                        toast.textContent = '原文已复制';
                        document.body.appendChild(toast);
                        setTimeout(
                          () => document.body.removeChild(toast),
                          2000
                        );
                      }}
                      className="rounded-lg bg-blue-50 p-2 text-blue-600 transition-colors hover:bg-blue-100"
                      title="复制原文"
                    >
                      <i className="fas fa-copy text-sm"></i>
                    </button>
                  </div>

                  <div className="h-[calc(100%-60px)] overflow-auto rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-4">
                    {uploadedFile?.file.type.startsWith('image/') ? (
                      <div className="text-center">
                        <img
                          src={uploadedFile.preview}
                          alt="原文档"
                          className="mx-auto max-h-full rounded-lg shadow-sm"
                        />
                        <p className="mt-2 text-xs text-gray-500">
                          原始图片文档
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="rounded-lg bg-white p-4 shadow-sm">
                          <pre className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
                            {translationResult?.extractedText ||
                              '正在提取文本...'}
                          </pre>
                        </div>
                        {translationResult?.metadata && (
                          <div className="rounded-lg bg-blue-50 p-3">
                            <div className="flex items-center text-xs text-blue-700">
                              <i className="fas fa-info-circle mr-2"></i>
                              文档信息:{' '}
                              {translationResult.metadata.originalFileName}(
                              {(
                                translationResult.metadata.fileSize /
                                1024 /
                                1024
                              ).toFixed(2)}
                              MB)
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 译文显示区 - 模板化设计 */}
                <div className="flex-1 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-green-100">
                        <i className="fas fa-language text-green-600"></i>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">
                          翻译结果
                        </h4>
                        <span className="text-xs text-gray-500">
                          {getLanguageName(targetLanguage)} ·
                          {translationResult?.confidence
                            ? Math.round(translationResult.confidence * 100)
                            : 95}
                          % 准确度
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          const textToCopy = isEditing
                            ? editedTranslatedText
                            : getCurrentTranslatedText();
                          navigator.clipboard.writeText(textToCopy);
                          const toast = document.createElement('div');
                          toast.className =
                            'fixed top-4 right-4 z-50 rounded bg-green-500 px-3 py-2 text-white text-sm shadow-lg';
                          toast.textContent = '译文已复制';
                          document.body.appendChild(toast);
                          setTimeout(
                            () => document.body.removeChild(toast),
                            2000
                          );
                        }}
                        className="rounded-lg bg-green-50 p-2 text-green-600 transition-colors hover:bg-green-100"
                        title="复制译文"
                      >
                        <i className="fas fa-copy text-sm"></i>
                      </button>
                      <button
                        onClick={handleEditToggle}
                        className={`rounded-lg p-2 text-sm transition-colors ${
                          isEditing
                            ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                        }`}
                        title={isEditing ? '保存编辑' : '编辑译文'}
                      >
                        <i
                          className={`fas ${isEditing ? 'fa-save' : 'fa-edit'} text-sm`}
                        ></i>
                      </button>
                      {isEditing && (
                        <button
                          onClick={handleCancelEdit}
                          className="rounded-lg bg-gray-50 p-2 text-gray-600 transition-colors hover:bg-gray-100"
                          title="取消编辑"
                        >
                          <i className="fas fa-times text-sm"></i>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="h-[calc(100%-60px)] overflow-auto rounded-xl border border-gray-200 bg-gradient-to-br from-green-50 to-white p-4">
                    <div className="space-y-4">
                      {/* 主要翻译内容 */}
                      <div className="rounded-lg bg-white p-4 shadow-sm">
                        {isEditing && (
                          <div className="mb-3 flex items-center rounded-lg bg-blue-50 p-3">
                            <i className="fas fa-edit mr-2 text-blue-600"></i>
                            <span className="text-sm text-blue-800">
                              正在编辑模式 -
                              点击保存按钮确认修改，或点击取消按钮恢复原文
                            </span>
                          </div>
                        )}
                        <div className="prose max-w-none">
                          {isEditing ? (
                            <textarea
                              value={editedTranslatedText}
                              onChange={(e) =>
                                setEditedTranslatedText(e.target.value)
                              }
                              className="resize-vertical min-h-[200px] w-full rounded-lg border border-gray-300 p-3 text-sm leading-relaxed text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                              placeholder="在此编辑翻译结果..."
                            />
                          ) : (
                            <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
                              {(() => {
                                let content =
                                  translationResult?.translatedText ||
                                  '翻译中...';

                                // 根据文档类型应用相应的模板结构
                                if (
                                  documentType === 'license' &&
                                  translationResult?.translatedText
                                ) {
                                  content = formatLicenseTranslation(content);
                                } else if (
                                  documentType === 'passport' &&
                                  translationResult?.translatedText
                                ) {
                                  content = formatPassportTranslation(content);
                                }

                                // 应用格式保持选项
                                if (
                                  keepOriginalFormat &&
                                  translationResult?.translatedText
                                ) {
                                  content = translationResult.translatedText;
                                }

                                // 应用官方模板选项
                                if (
                                  useOfficialTemplate &&
                                  translationResult?.translatedText
                                ) {
                                  content = `【官方翻译模板】\n\n${content}\n\n---\n本翻译采用官方认证模板，确保格式规范性和专业性。`;
                                }

                                return content;
                              })()}
                            </div>
                          )}
                        </div>

                        {/* 认证印章 - 仅专业版 */}
                        {addCertificationStamp && (
                          <div className="mt-6 flex justify-center">
                            <div className="relative">
                              <div className="rounded-full border-4 border-red-600 bg-white p-6 shadow-lg">
                                <div className="text-center">
                                  <div className="text-lg font-bold text-red-600">
                                    官方认证
                                  </div>
                                  <div className="text-xs text-red-600">
                                    CERTIFIED TRANSLATION
                                  </div>
                                  <div className="mt-1 text-xs text-gray-600">
                                    智影AI翻译
                                  </div>
                                  <div className="text-xs text-gray-600">
                                    {new Date().toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className="absolute -bottom-2 -right-2 rounded-full bg-yellow-400 p-2">
                                <i className="fas fa-crown text-xs text-white"></i>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 文档模板信息 - 仅针对驾照和护照 */}
                      {(documentType === 'license' ||
                        documentType === 'passport') && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                          <h5 className="mb-3 flex items-center text-sm font-semibold text-amber-800">
                            <i
                              className={`${getDocumentTypeIcon(documentType)} mr-2`}
                            ></i>
                            {getDocumentTypeDisplayName(documentType)}
                            专业翻译模板
                          </h5>
                          <div className="space-y-3">
                            <div className="rounded-lg bg-white p-3 shadow-sm">
                              <h6 className="mb-2 text-xs font-medium text-amber-700">
                                模板特色：
                              </h6>
                              <div className="grid gap-2 text-xs text-amber-600 md:grid-cols-2">
                                {documentType === 'license' && (
                                  <>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>符合国际驾照翻译标准</span>
                                    </div>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>包含准驾车型说明</span>
                                    </div>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>官方认证格式</span>
                                    </div>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>适用于海外驾照申请</span>
                                    </div>
                                  </>
                                )}
                                {documentType === 'passport' && (
                                  <>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>符合签证申请要求</span>
                                    </div>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>包含个人信息页翻译</span>
                                    </div>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>领事馆认可格式</span>
                                    </div>
                                    <div className="flex items-center">
                                      <i className="fas fa-check-circle mr-1 text-green-500"></i>
                                      <span>适用于各国签证申请</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center justify-between rounded-lg bg-amber-100 p-3">
                              <div className="flex items-center text-xs text-amber-700">
                                <i className="fas fa-certificate mr-2"></i>
                                <span>已应用专业翻译模板，确保格式规范性</span>
                              </div>
                              <span className="rounded-full bg-amber-200 px-2 py-1 text-xs font-medium text-amber-800">
                                专业版
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 翻译选项状态显示 */}
                      {(keepOriginalFormat ||
                        useOfficialTemplate ||
                        addCertificationStamp) && (
                        <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
                          <h5 className="mb-3 flex items-center text-sm font-semibold text-indigo-800">
                            <i className="fas fa-cogs mr-2"></i>
                            应用的翻译选项
                          </h5>
                          <div className="space-y-2">
                            {keepOriginalFormat && (
                              <div className="flex items-center text-sm text-indigo-700">
                                <i className="fas fa-check-circle mr-2 text-green-500"></i>
                                <span>保持原文档格式</span>
                              </div>
                            )}
                            {useOfficialTemplate && (
                              <div className="flex items-center text-sm text-indigo-700">
                                <i className="fas fa-check-circle mr-2 text-green-500"></i>
                                <span>使用官方翻译模板</span>
                              </div>
                            )}
                            {addCertificationStamp && (
                              <div className="flex items-center text-sm text-indigo-700">
                                <i className="fas fa-check-circle mr-2 text-yellow-500"></i>
                                <span>添加翻译认证印章</span>
                                <span className="ml-2 inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                                  专业版
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* 翻译质量评估 - 模板化显示 */}
                      {translationResult?.quality && (
                        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                          <h5 className="mb-3 flex items-center text-sm font-semibold text-green-800">
                            <i className="fas fa-chart-line mr-2"></i>
                            翻译质量评估
                          </h5>
                          <div className="grid gap-3 md:grid-cols-3">
                            <div className="text-center">
                              <div className="mb-1 text-xs text-green-700">
                                准确度
                              </div>
                              <div className="text-lg font-bold text-green-800">
                                {Math.round(
                                  (translationResult.quality.accuracy || 0.9) *
                                    100
                                )}
                                %
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="mb-1 text-xs text-green-700">
                                完整度
                              </div>
                              <div className="text-lg font-bold text-green-800">
                                {Math.round(
                                  (translationResult.quality.completeness ||
                                    0.95) * 100
                                )}
                                %
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="mb-1 text-xs text-green-700">
                                流畅度
                              </div>
                              <div className="text-lg font-bold text-green-800">
                                {Math.round(
                                  (translationResult.confidence || 0.92) * 100
                                )}
                                %
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 服务信息 - 模板化显示 */}
                      {translationResult?.service && (
                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center text-blue-700">
                              <i className="fas fa-robot mr-2"></i>
                              <span className="font-medium">
                                翻译引擎:{' '}
                                {getServiceName(translationResult.service)}
                              </span>
                              {/* 如果使用OCR，显示OCR信息 */}
                              {uploadedFile?.file.type.startsWith('image/') && (
                                <span className="ml-2 rounded bg-blue-100 px-2 py-1 text-xs text-blue-600">
                                  图像识别: 百度OCR
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-3 text-xs text-blue-600">
                              {translationResult.metadata?.wordCount && (
                                <span>
                                  <i className="fas fa-file-word mr-1"></i>
                                  {translationResult.metadata.wordCount} 词
                                </span>
                              )}
                              {translationResult.metadata?.processingTime && (
                                <span>
                                  <i className="fas fa-clock mr-1"></i>
                                  {Math.round(
                                    translationResult.metadata.processingTime /
                                      1000
                                  )}
                                  s
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部操作区 - 修复重合问题 */}
              <div className="border-t bg-gradient-to-r from-gray-50 to-gray-100 p-4">
                <div className="flex items-center justify-between">
                  {/* 左侧提示信息 */}
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <i className="fas fa-check-circle mr-2 text-green-500"></i>
                      <span>翻译已完成</span>
                    </div>
                    {translationResult?.template && (
                      <div className="flex items-center text-sm text-blue-600">
                        <i className="fas fa-bookmark mr-1"></i>
                        <span>使用模板: {translationResult.template}</span>
                      </div>
                    )}
                  </div>

                  {/* 右侧分享和下载区 */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                        const url = window.location.href;
                        navigator.clipboard.writeText(url);
                        const toast = document.createElement('div');
                        toast.className =
                          'fixed top-4 right-4 z-50 rounded bg-green-500 px-3 py-2 text-white text-sm shadow-lg';
                        toast.textContent = '分享链接已复制';
                        document.body.appendChild(toast);
                        setTimeout(
                          () => document.body.removeChild(toast),
                          2000
                        );
                      }}
                      className="flex items-center rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-700 transition-all hover:bg-gray-300 hover:shadow-sm"
                    >
                      <i className="fas fa-share-alt mr-2 text-indigo-600"></i>
                      分享链接
                    </button>

                    {/* 下载按钮组 - 修复遮挡问题 */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const dropdown =
                            document.getElementById('download-dropdown');
                          if (dropdown) {
                            dropdown.classList.toggle('hidden');
                          }
                        }}
                        className="gradient-bg flex items-center rounded-lg px-5 py-2 text-sm text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                      >
                        <i className="fas fa-download mr-2"></i>
                        下载文档
                        <i className="fas fa-chevron-up ml-2 text-xs"></i>
                      </button>

                      {/* 下载选项 - 向上弹出避免遮挡 */}
                      <div
                        id="download-dropdown"
                        className="absolute bottom-full right-0 z-[70] mb-2 hidden w-72 rounded-xl border border-gray-200 bg-white shadow-2xl"
                        style={{ zIndex: 70 }}
                      >
                        <div className="p-4">
                          <div className="mb-3 text-center">
                            <h5 className="text-sm font-semibold text-gray-900">
                              选择下载格式
                            </h5>
                            <p className="text-xs text-gray-500">
                              根据您的需要选择合适的文档格式
                            </p>
                          </div>

                          <div className="space-y-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload('pdf');
                                document
                                  .getElementById('download-dropdown')
                                  ?.classList.add('hidden');
                              }}
                              className="flex min-h-[4rem] w-full items-center rounded-lg border border-red-200 bg-red-50 p-3 text-left transition-all hover:border-red-300 hover:bg-red-100 hover:shadow-sm"
                            >
                              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                                <i className="fas fa-file-pdf text-red-600"></i>
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">
                                  PDF 格式
                                </div>
                                <div className="text-xs text-gray-600">
                                  标准文档格式，适合打印
                                </div>
                              </div>
                              <i className="fas fa-arrow-right text-gray-400"></i>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload('docx');
                                document
                                  .getElementById('download-dropdown')
                                  ?.classList.add('hidden');
                              }}
                              className="flex min-h-[4rem] w-full items-center rounded-lg border border-blue-200 bg-blue-50 p-3 text-left transition-all hover:border-blue-300 hover:bg-blue-100 hover:shadow-sm"
                            >
                              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                                <i className="fas fa-file-word text-blue-600"></i>
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">
                                  Word 文档
                                </div>
                                <div className="text-xs text-gray-600">
                                  可编辑格式，便于修改
                                </div>
                              </div>
                              <i className="fas fa-arrow-right text-gray-400"></i>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload('txt');
                                document
                                  .getElementById('download-dropdown')
                                  ?.classList.add('hidden');
                              }}
                              className="flex min-h-[4rem] w-full items-center rounded-lg border border-gray-200 bg-gray-50 p-3 text-left transition-all hover:border-gray-300 hover:bg-gray-100 hover:shadow-sm"
                            >
                              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                                <i className="fas fa-file-alt text-gray-600"></i>
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">
                                  纯文本
                                </div>
                                <div className="text-xs text-gray-600">
                                  轻量格式，兼容性好
                                </div>
                              </div>
                              <i className="fas fa-arrow-right text-gray-400"></i>
                            </button>

                            {translationResult?.template && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownload('pdf');
                                  document
                                    .getElementById('download-dropdown')
                                    ?.classList.add('hidden');
                                }}
                                className="flex min-h-[4rem] w-full items-center rounded-lg border border-green-200 bg-green-50 p-3 text-left transition-all hover:border-green-300 hover:bg-green-100 hover:shadow-sm"
                              >
                                <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                                  <i className="fas fa-certificate text-green-600"></i>
                                </div>
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900">
                                    认证格式
                                  </div>
                                  <div className="text-xs text-gray-600">
                                    包含 {translationResult.template} 模板
                                  </div>
                                </div>
                                <i className="fas fa-arrow-right text-gray-400"></i>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 底部状态提示 - 模板化设计 */}
                <div className="mt-4 rounded-xl bg-gradient-to-r from-blue-50 to-green-50 p-3">
                  <div className="flex items-center justify-center space-x-6 text-xs">
                    <div className="flex items-center text-blue-700">
                      <i className="fas fa-check-circle mr-2 text-green-500"></i>
                      <span>翻译已完成并自动保存</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <i className="fas fa-shield-alt mr-1 text-blue-500"></i>
                      <span>数据安全加密</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <i className="fas fa-clock mr-1 text-purple-500"></i>
                      <span>7天内可重新下载</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 点击外部关闭下载下拉框 */}
      {showResultModal && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            const dropdown = document.getElementById('download-dropdown');
            if (dropdown && !dropdown.classList.contains('hidden')) {
              dropdown.classList.add('hidden');
            }
          }}
        />
      )}

      {/* 模板选择模态框 */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-6">
              <h3 className="text-xl font-semibold text-gray-900">
                <i className="fas fa-bookmark mr-2 text-indigo-600"></i>
                选择翻译模板
              </h3>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-6">
              <div className="grid gap-4 md:grid-cols-2">
                {TRANSLATION_TEMPLATES.map((template) => (
                  <div
                    key={template.id}
                    className={`group cursor-pointer rounded-xl border-2 p-4 transition-all hover:border-indigo-300 hover:shadow-md ${
                      selectedTemplate?.id === template.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200'
                    }`}
                    onClick={() => handleTemplateSelect(template)}
                  >
                    <div className="mb-3 flex items-center">
                      <div
                        className={`mr-3 flex h-10 w-10 items-center justify-center rounded-lg ${
                          template.color === 'blue'
                            ? 'bg-blue-100'
                            : template.color === 'green'
                              ? 'bg-green-100'
                              : template.color === 'red'
                                ? 'bg-red-100'
                                : template.color === 'orange'
                                  ? 'bg-orange-100'
                                  : 'bg-gray-100'
                        }`}
                      >
                        <i
                          className={`${template.icon} ${
                            template.color === 'blue'
                              ? 'text-blue-600'
                              : template.color === 'green'
                                ? 'text-green-600'
                                : template.color === 'red'
                                  ? 'text-red-600'
                                  : template.color === 'orange'
                                    ? 'text-orange-600'
                                    : 'text-gray-600'
                          }`}
                        ></i>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {template.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {template.description}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3 flex items-center text-sm text-gray-600">
                      <span className="mr-4">
                        <i className="fas fa-language mr-1"></i>
                        {template.sourceLanguage === 'zh'
                          ? '中文'
                          : template.sourceLanguage.toUpperCase()}{' '}
                        →{' '}
                        {template.targetLanguage === 'en'
                          ? '英语'
                          : template.targetLanguage === 'ja'
                            ? '日语'
                            : template.targetLanguage.toUpperCase()}
                      </span>
                    </div>

                    <div className="mb-3">
                      <p className="mb-2 text-sm font-medium text-gray-700">
                        模板特点：
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {template.requirements.slice(0, 3).map((req, index) => (
                          <span
                            key={index}
                            className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                          >
                            {req}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="mr-3 flex-1 text-xs text-gray-500">
                        适用文档: {template.documentTypes.join('、')}
                      </span>
                      <button
                        className={`min-w-[4rem] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          selectedTemplate?.id === template.id
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-700 group-hover:bg-indigo-100 group-hover:text-indigo-700'
                        }`}
                      >
                        {selectedTemplate?.id === template.id
                          ? '已选择'
                          : '选择'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t bg-gray-50 px-6 py-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  <i className="fas fa-info-circle mr-1"></i>
                  模板会自动设置语言对和格式要求
                </p>
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 子模板选择模态框 */}
      {showSubTemplateModal &&
        selectedTemplate &&
        selectedTemplate.subTemplates && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="max-h-[80vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b p-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  <i
                    className={`${selectedTemplate.icon} mr-2 text-indigo-600`}
                  ></i>
                  选择 {selectedTemplate.name} 子类型
                </h3>
                <button
                  onClick={() => setShowSubTemplateModal(false)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto p-6">
                <div className="grid gap-4">
                  {selectedTemplate.subTemplates.map((subTemplate) => (
                    <div
                      key={subTemplate.id}
                      className={`group cursor-pointer rounded-xl border-2 p-4 transition-all hover:border-indigo-300 hover:shadow-md ${
                        selectedSubTemplate?.id === subTemplate.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200'
                      }`}
                      onClick={() => handleSubTemplateSelect(subTemplate)}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {subTemplate.name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {subTemplate.description}
                          </p>
                        </div>
                        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                          {getDocumentTypeDisplayName(subTemplate.documentType)}
                        </span>
                      </div>

                      <div className="mb-3">
                        <p className="mb-2 text-sm font-medium text-gray-700">
                          特殊要求：
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {subTemplate.requirements.map((req, index) => (
                            <span
                              key={index}
                              className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                            >
                              {req}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-end">
                        <button
                          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                            selectedSubTemplate?.id === subTemplate.id
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-700 group-hover:bg-indigo-100 group-hover:text-indigo-700'
                          }`}
                        >
                          {selectedSubTemplate?.id === subTemplate.id
                            ? '已选择'
                            : '选择'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t bg-gray-50 px-6 py-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    <i className="fas fa-info-circle mr-1"></i>
                    选择具体的翻译类型以获得最佳翻译效果
                  </p>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowSubTemplateModal(false)}
                      className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
                    >
                      稍后选择
                    </button>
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
                翻译认证印章功能仅限专业版用户使用
              </p>

              {/* 专业版特权 */}
              <div className="mb-6 text-left">
                <h4 className="mb-3 text-lg font-semibold text-gray-900">
                  专业版特权
                </h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>添加官方翻译认证印章</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>无限次翻译</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>优先处理速度</span>
                  </li>
                  <li className="flex items-center">
                    <i className="fas fa-check-circle mr-2 text-green-500"></i>
                    <span>专业翻译模板</span>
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
