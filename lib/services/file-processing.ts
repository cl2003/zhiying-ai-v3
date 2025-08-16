import {
  supabase,
  STORAGE_BUCKETS,
  FILE_UPLOAD_CONFIG,
} from '@/lib/supabase/client';
import { SupabaseError } from '@/lib/supabase/client';

// 支持的文件类型
export const SUPPORTED_FILE_TYPES = {
  TRANSLATION: {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      '.docx',
  },
  IMAGES: {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
  },
} as const;

// 文件验证结果接口
export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  fileInfo?: {
    name: string;
    size: number;
    type: string;
    extension: string;
  };
}

// 文件上传结果接口
export interface FileUploadResult {
  success: boolean;
  fileId?: string;
  filePath?: string;
  publicUrl?: string;
  error?: string;
}

// 文件预览信息接口
export interface FilePreviewInfo {
  type: 'image' | 'document' | 'unsupported';
  previewUrl?: string;
  thumbnailUrl?: string;
  metadata: {
    name: string;
    size: number;
    type: string;
    lastModified: number;
  };
}

export class FileProcessingService {
  /**
   * 验证文件类型和大小
   */
  static validateFile(
    file: File,
    allowedTypes: Record<string, string> = SUPPORTED_FILE_TYPES.TRANSLATION,
    maxSize: number = FILE_UPLOAD_CONFIG.MAX_FILE_SIZE.FREE
  ): FileValidationResult {
    try {
      // 检查文件类型
      if (!allowedTypes[file.type]) {
        const supportedExtensions = Object.values(allowedTypes).join(', ');
        return {
          isValid: false,
          error: `不支持的文件类型。支持的格式：${supportedExtensions}`,
        };
      }

      // 检查文件大小
      if (file.size > maxSize) {
        const maxSizeMB = Math.round(maxSize / (1024 * 1024));
        return {
          isValid: false,
          error: `文件大小超过限制。最大支持 ${maxSizeMB}MB`,
        };
      }

      // 检查文件名
      if (!file.name || file.name.length > 255) {
        return {
          isValid: false,
          error: '文件名无效或过长',
        };
      }

      const extension = allowedTypes[file.type];

      return {
        isValid: true,
        fileInfo: {
          name: file.name,
          size: file.size,
          type: file.type,
          extension,
        },
      };
    } catch (error) {
      return {
        isValid: false,
        error: '文件验证失败',
      };
    }
  }

  /**
   * 上传文件到 Supabase Storage
   */
  static async uploadFile(
    file: File,
    userId?: string,
    visitorId?: string
  ): Promise<FileUploadResult> {
    try {
      // 验证文件
      const validation = this.validateFile(file);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error,
        };
      }

      // 生成唯一文件名
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2);
      const extension = validation.fileInfo!.extension;
      const fileName = `${timestamp}_${randomId}${extension}`;

      // 确定文件路径
      const userPrefix = userId ? `users/${userId}` : `visitors/${visitorId}`;
      const filePath = `${userPrefix}/uploads/${fileName}`;

      // 检查Supabase是否可用
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      // 上传文件
      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKETS.FILES)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        throw new SupabaseError('文件上传失败', error.message);
      }

      // 获取公共URL
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKETS.FILES)
        .getPublicUrl(filePath);

      return {
        success: true,
        fileId: data.id,
        filePath: data.path,
        publicUrl: urlData.publicUrl,
      };
    } catch (error) {
      console.error('File upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '文件上传失败',
      };
    }
  }

  /**
   * 生成文件预览信息
   */
  static async generatePreview(file: File): Promise<FilePreviewInfo> {
    const metadata = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
    };

    // 图片文件预览
    if (file.type.startsWith('image/')) {
      try {
        const previewUrl = await this.createImagePreview(file);
        const thumbnailUrl = await this.createImageThumbnail(file);

        return {
          type: 'image',
          previewUrl,
          thumbnailUrl,
          metadata,
        };
      } catch (error) {
        console.error('Image preview generation failed:', error);
      }
    }

    // PDF 文件预览
    if (file.type === 'application/pdf') {
      return {
        type: 'document',
        metadata,
      };
    }

    // Word 文档预览
    if (
      file.type === 'application/msword' ||
      file.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return {
        type: 'document',
        metadata,
      };
    }

    return {
      type: 'unsupported',
      metadata,
    };
  }

  /**
   * 创建图片预览
   */
  private static createImagePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          resolve(e.target.result as string);
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * 创建图片缩略图
   */
  private static createImageThumbnail(
    file: File,
    maxWidth: number = 200,
    maxHeight: number = 200
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            reject(new Error('Canvas context not available'));
            return;
          }

          // 计算缩略图尺寸
          const ratio = Math.min(maxWidth / img.width, maxHeight / img.height);
          canvas.width = img.width * ratio;
          canvas.height = img.height * ratio;

          // 绘制缩略图
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          // 转换为 data URL
          const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.8);
          resolve(thumbnailUrl);
        };
        img.onerror = () => reject(new Error('Image loading failed'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * 删除临时文件
   */
  static async deleteFile(filePath: string): Promise<boolean> {
    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { error } = await supabase.storage
        .from(STORAGE_BUCKETS.FILES)
        .remove([filePath]);

      if (error) {
        console.error('File deletion error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('File deletion failed:', error);
      return false;
    }
  }

  /**
   * 批量删除文件
   */
  static async deleteFiles(filePaths: string[]): Promise<{
    success: string[];
    failed: string[];
  }> {
    const success: string[] = [];
    const failed: string[] = [];

    for (const filePath of filePaths) {
      const deleted = await this.deleteFile(filePath);
      if (deleted) {
        success.push(filePath);
      } else {
        failed.push(filePath);
      }
    }

    return { success, failed };
  }

  /**
   * 获取文件信息
   */
  static async getFileInfo(filePath: string) {
    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKETS.FILES)
        .list(filePath.split('/').slice(0, -1).join('/'), {
          search: filePath.split('/').pop(),
        });

      if (error || !data || data.length === 0) {
        return null;
      }

      return data[0];
    } catch (error) {
      console.error('Get file info error:', error);
      return null;
    }
  }

  /**
   * 检查文件是否存在
   */
  static async fileExists(filePath: string): Promise<boolean> {
    const fileInfo = await this.getFileInfo(filePath);
    return fileInfo !== null;
  }
}
