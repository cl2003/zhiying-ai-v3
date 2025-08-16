import { FILE_UPLOAD_CONFIG } from '@/lib/supabase/client';

// 支持的文件类型
export const SUPPORTED_FILE_TYPES = {
  TRANSLATION: {
    IMAGES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    DOCUMENTS: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
  },
} as const;

// 文件验证错误类型
export class FileValidationError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'FileValidationError';
  }
}

// 文件验证结果接口
export interface FileValidationResult {
  isValid: boolean;
  error?: FileValidationError;
  fileInfo?: {
    name: string;
    size: number;
    type: string;
    category: 'image' | 'document';
  };
}

// 文件大小限制（字节）
export const FILE_SIZE_LIMITS = {
  FREE_USER: 10 * 1024 * 1024, // 10MB
  PREMIUM_USER: 50 * 1024 * 1024, // 50MB
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB 绝对上限
} as const;

/**
 * 验证文件类型是否支持翻译
 */
export function validateFileType(file: File): boolean {
  const supportedTypes = [
    ...SUPPORTED_FILE_TYPES.TRANSLATION.IMAGES,
    ...SUPPORTED_FILE_TYPES.TRANSLATION.DOCUMENTS,
  ];

  return supportedTypes.includes(file.type as any);
}

/**
 * 验证文件大小
 */
export function validateFileSize(
  file: File,
  userTier: 'free' | 'premium' = 'free'
): boolean {
  const maxSize =
    userTier === 'premium'
      ? FILE_SIZE_LIMITS.PREMIUM_USER
      : FILE_SIZE_LIMITS.FREE_USER;

  return file.size <= maxSize;
}

/**
 * 获取文件类别
 */
export function getFileCategory(file: File): 'image' | 'document' | 'unknown' {
  if (SUPPORTED_FILE_TYPES.TRANSLATION.IMAGES.includes(file.type as any)) {
    return 'image';
  }
  if (SUPPORTED_FILE_TYPES.TRANSLATION.DOCUMENTS.includes(file.type as any)) {
    return 'document';
  }
  return 'unknown';
}

/**
 * 格式化文件大小显示
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 获取文件扩展名
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

/**
 * 验证文件名
 */
export function validateFileName(filename: string): boolean {
  // 检查文件名长度
  if (filename.length > 255) return false;

  // 检查非法字符
  const illegalChars = /[<>:"/\\|?*]/;
  if (illegalChars.test(filename)) return false;

  // 检查保留名称
  const reservedNames = [
    'CON',
    'PRN',
    'AUX',
    'NUL',
    'COM1',
    'COM2',
    'COM3',
    'COM4',
    'COM5',
    'COM6',
    'COM7',
    'COM8',
    'COM9',
    'LPT1',
    'LPT2',
    'LPT3',
    'LPT4',
    'LPT5',
    'LPT6',
    'LPT7',
    'LPT8',
    'LPT9',
  ];
  const nameWithoutExt = filename.split('.')[0].toUpperCase();
  if (reservedNames.includes(nameWithoutExt)) return false;

  return true;
}

/**
 * 综合文件验证
 */
export function validateFile(
  file: File,
  userTier: 'free' | 'premium' = 'free'
): FileValidationResult {
  try {
    // 验证文件名
    if (!validateFileName(file.name)) {
      return {
        isValid: false,
        error: new FileValidationError(
          '文件名包含非法字符或过长',
          'INVALID_FILENAME'
        ),
      };
    }

    // 验证文件类型
    if (!validateFileType(file)) {
      return {
        isValid: false,
        error: new FileValidationError(
          '不支持的文件类型。支持的格式：PDF、DOC、DOCX、TXT、JPG、PNG、WEBP',
          'UNSUPPORTED_FILE_TYPE',
          { supportedTypes: SUPPORTED_FILE_TYPES.TRANSLATION }
        ),
      };
    }

    // 验证文件大小
    if (!validateFileSize(file, userTier)) {
      const maxSize =
        userTier === 'premium'
          ? FILE_SIZE_LIMITS.PREMIUM_USER
          : FILE_SIZE_LIMITS.FREE_USER;

      return {
        isValid: false,
        error: new FileValidationError(
          `文件大小超过限制。${userTier === 'free' ? '免费用户' : '专业版用户'}最大支持 ${formatFileSize(maxSize)}`,
          'FILE_TOO_LARGE',
          { maxSize, currentSize: file.size, userTier }
        ),
      };
    }

    // 验证通过
    return {
      isValid: true,
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type,
        category:
          getFileCategory(file) === 'unknown'
            ? 'document'
            : (getFileCategory(file) as 'image' | 'document'),
      },
    };
  } catch (error) {
    return {
      isValid: false,
      error: new FileValidationError(
        '文件验证过程中发生错误',
        'VALIDATION_ERROR',
        error
      ),
    };
  }
}

/**
 * 批量文件验证
 */
export function validateFiles(
  files: File[],
  userTier: 'free' | 'premium' = 'free'
): { valid: File[]; invalid: { file: File; error: FileValidationError }[] } {
  const valid: File[] = [];
  const invalid: { file: File; error: FileValidationError }[] = [];

  files.forEach((file) => {
    const result = validateFile(file, userTier);
    if (result.isValid) {
      valid.push(file);
    } else {
      invalid.push({ file, error: result.error! });
    }
  });

  return { valid, invalid };
}

/**
 * 检查文件是否为图片
 */
export function isImageFile(file: File): boolean {
  return SUPPORTED_FILE_TYPES.TRANSLATION.IMAGES.includes(file.type as any);
}

/**
 * 检查文件是否为文档
 */
export function isDocumentFile(file: File): boolean {
  return SUPPORTED_FILE_TYPES.TRANSLATION.DOCUMENTS.includes(file.type as any);
}

/**
 * 生成文件预览URL
 */
export function generateFilePreviewUrl(file: File): string | null {
  if (isImageFile(file)) {
    return URL.createObjectURL(file);
  }
  return null;
}

/**
 * 清理文件预览URL
 */
export function cleanupFilePreviewUrl(url: string): void {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}
