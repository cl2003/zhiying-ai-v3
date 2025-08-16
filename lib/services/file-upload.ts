import { supabase, STORAGE_BUCKETS } from '@/lib/supabase/client';
import { validateFile, FileValidationError } from './file-validation';
import { v4 as uuidv4 } from 'uuid';

// 上传进度回调类型
export type UploadProgressCallback = (progress: number) => void;

// 上传结果接口
export interface UploadResult {
  success: boolean;
  fileId?: string;
  fileName?: string;
  filePath?: string;
  publicUrl?: string;
  error?: string;
  fileSize?: number;
  fileType?: string;
}

// 文件上传错误类
export class FileUploadError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'FileUploadError';
  }
}

/**
 * 生成唯一的文件路径
 */
function generateFilePath(file: File, userId?: string): string {
  const fileId = uuidv4();
  const timestamp = Date.now();
  const extension = file.name.split('.').pop() || '';
  const userPrefix = userId ? `users/${userId}` : 'visitors';

  return `${userPrefix}/translations/${timestamp}_${fileId}.${extension}`;
}

/**
 * 上传文件到Supabase Storage
 */
export async function uploadFileToStorage(
  file: File,
  options: {
    userId?: string;
    userTier?: 'free' | 'premium';
    onProgress?: UploadProgressCallback;
  } = {}
): Promise<UploadResult> {
  const { userId, userTier = 'free', onProgress } = options;

  try {
    // 验证文件
    const validationResult = validateFile(file, userTier);
    if (!validationResult.isValid) {
      throw new FileUploadError(
        validationResult.error!.message,
        validationResult.error!.code,
        validationResult.error!.details
      );
    }

    // 生成文件路径
    const filePath = generateFilePath(file, userId);

    // 模拟上传进度（实际项目中Supabase不直接支持进度回调）
    if (onProgress) {
      onProgress(0);
      const progressInterval = setInterval(() => {
        // 这里只是模拟，实际应该根据真实上传进度
      }, 100);

      setTimeout(() => {
        clearInterval(progressInterval);
      }, 2000);
    }

    // 检查Supabase是否可用
    if (!supabase) {
      throw new FileUploadError('Supabase配置不可用', 'CONFIG_ERROR');
    }

    // 上传文件到Supabase Storage
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKETS.FILES)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      throw new FileUploadError(
        `文件上传失败: ${error.message}`,
        'UPLOAD_FAILED',
        error
      );
    }

    // 获取公共URL
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKETS.FILES)
      .getPublicUrl(filePath);

    if (onProgress) {
      onProgress(100);
    }

    return {
      success: true,
      fileId: data.path.split('/').pop()?.split('.')[0],
      fileName: file.name,
      filePath: data.path,
      publicUrl: urlData.publicUrl,
      fileSize: file.size,
      fileType: file.type,
    };
  } catch (error) {
    if (onProgress) {
      onProgress(0);
    }

    if (error instanceof FileUploadError) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: `上传过程中发生未知错误: ${error instanceof Error ? error.message : '未知错误'}`,
    };
  }
}

/**
 * 批量上传文件
 */
export async function uploadMultipleFiles(
  files: File[],
  options: {
    userId?: string;
    userTier?: 'free' | 'premium';
    onProgress?: (fileIndex: number, progress: number) => void;
    onFileComplete?: (fileIndex: number, result: UploadResult) => void;
  } = {}
): Promise<UploadResult[]> {
  const { userId, userTier = 'free', onProgress, onFileComplete } = options;
  const results: UploadResult[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    try {
      const result = await uploadFileToStorage(file, {
        userId,
        userTier,
        onProgress: (progress) => {
          onProgress?.(i, progress);
        },
      });

      results.push(result);
      onFileComplete?.(i, result);
    } catch (error) {
      const errorResult: UploadResult = {
        success: false,
        error: error instanceof Error ? error.message : '上传失败',
      };

      results.push(errorResult);
      onFileComplete?.(i, errorResult);
    }
  }

  return results;
}

/**
 * 删除上传的文件
 */
export async function deleteUploadedFile(filePath: string): Promise<boolean> {
  try {
    if (!supabase) {
      throw new Error('Supabase配置不可用');
    }

    const { error } = await supabase.storage
      .from(STORAGE_BUCKETS.FILES)
      .remove([filePath]);

    if (error) {
      console.error('删除文件失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('删除文件过程中发生错误:', error);
    return false;
  }
}

/**
 * 获取文件下载URL
 */
export async function getFileDownloadUrl(
  filePath: string,
  expiresIn: number = 3600
): Promise<string | null> {
  try {
    if (!supabase) {
      throw new Error('Supabase配置不可用');
    }

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKETS.FILES)
      .createSignedUrl(filePath, expiresIn);

    if (error) {
      console.error('获取下载URL失败:', error);
      return null;
    }

    return data.signedUrl;
  } catch (error) {
    console.error('获取下载URL过程中发生错误:', error);
    return null;
  }
}

/**
 * 检查文件是否存在
 */
export async function checkFileExists(filePath: string): Promise<boolean> {
  try {
    if (!supabase) {
      return false;
    }

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKETS.FILES)
      .list(filePath.split('/').slice(0, -1).join('/'));

    if (error) {
      return false;
    }

    const fileName = filePath.split('/').pop();
    return data.some((file) => file.name === fileName);
  } catch (error) {
    return false;
  }
}

/**
 * 获取文件元数据
 */
export async function getFileMetadata(filePath: string) {
  try {
    if (!supabase) {
      throw new Error('Supabase配置不可用');
    }

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKETS.FILES)
      .list(filePath.split('/').slice(0, -1).join('/'));

    if (error) {
      throw new Error(`获取文件元数据失败: ${error.message}`);
    }

    const fileName = filePath.split('/').pop();
    const fileData = data.find((file) => file.name === fileName);

    if (!fileData) {
      throw new Error('文件不存在');
    }

    return {
      name: fileData.name,
      size: fileData.metadata?.size,
      lastModified: fileData.updated_at,
      contentType: fileData.metadata?.mimetype,
    };
  } catch (error) {
    throw error;
  }
}

/**
 * 清理过期的临时文件
 */
export async function cleanupExpiredFiles(
  olderThanHours: number = 24
): Promise<number> {
  try {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - olderThanHours);

    // 这里需要根据实际的文件管理策略来实现
    // 可以通过数据库记录来跟踪文件的创建时间
    console.log(`清理 ${olderThanHours} 小时前的文件`);

    return 0; // 返回清理的文件数量
  } catch (error) {
    console.error('清理过期文件失败:', error);
    return 0;
  }
}
