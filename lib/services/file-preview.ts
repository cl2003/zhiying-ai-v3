import { isImageFile, isDocumentFile } from './file-validation';

// 预览配置
export const PREVIEW_CONFIG = {
  IMAGE: {
    MAX_WIDTH: 800,
    MAX_HEIGHT: 600,
    QUALITY: 0.8,
    THUMBNAIL_SIZE: 150,
  },
  DOCUMENT: {
    PREVIEW_PAGES: 1, // PDF预览页数
  },
} as const;

// 预览结果接口
export interface PreviewResult {
  success: boolean;
  previewUrl?: string;
  thumbnailUrl?: string;
  error?: string;
  metadata?: {
    width?: number;
    height?: number;
    pages?: number;
    fileSize: number;
  };
}

/**
 * 生成图片预览
 */
export async function generateImagePreview(file: File): Promise<PreviewResult> {
  try {
    if (!isImageFile(file)) {
      throw new Error('不是图片文件');
    }

    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = () => {
          try {
            // 创建canvas进行图片处理
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            if (!ctx) {
              throw new Error('无法创建canvas上下文');
            }

            // 计算预览尺寸
            const { width: previewWidth, height: previewHeight } =
              calculatePreviewSize(
                img.width,
                img.height,
                PREVIEW_CONFIG.IMAGE.MAX_WIDTH,
                PREVIEW_CONFIG.IMAGE.MAX_HEIGHT
              );

            // 设置canvas尺寸
            canvas.width = previewWidth;
            canvas.height = previewHeight;

            // 绘制图片
            ctx.drawImage(img, 0, 0, previewWidth, previewHeight);

            // 生成预览URL
            const previewUrl = canvas.toDataURL(
              'image/jpeg',
              PREVIEW_CONFIG.IMAGE.QUALITY
            );

            // 生成缩略图
            const thumbnailCanvas = document.createElement('canvas');
            const thumbnailCtx = thumbnailCanvas.getContext('2d');

            if (thumbnailCtx) {
              const thumbnailSize = PREVIEW_CONFIG.IMAGE.THUMBNAIL_SIZE;
              const { width: thumbWidth, height: thumbHeight } =
                calculatePreviewSize(
                  img.width,
                  img.height,
                  thumbnailSize,
                  thumbnailSize
                );

              thumbnailCanvas.width = thumbWidth;
              thumbnailCanvas.height = thumbHeight;
              thumbnailCtx.drawImage(img, 0, 0, thumbWidth, thumbHeight);
            }

            const thumbnailUrl = thumbnailCanvas.toDataURL(
              'image/jpeg',
              PREVIEW_CONFIG.IMAGE.QUALITY
            );

            resolve({
              success: true,
              previewUrl,
              thumbnailUrl,
              metadata: {
                width: img.width,
                height: img.height,
                fileSize: file.size,
              },
            });
          } catch (error) {
            resolve({
              success: false,
              error: `图片处理失败: ${error instanceof Error ? error.message : '未知错误'}`,
            });
          }
        };

        img.onerror = () => {
          resolve({
            success: false,
            error: '图片加载失败',
          });
        };

        img.src = e.target?.result as string;
      };

      reader.onerror = () => {
        resolve({
          success: false,
          error: '文件读取失败',
        });
      };

      reader.readAsDataURL(file);
    });
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '生成预览失败',
    };
  }
}

/**
 * 生成文档预览
 */
export async function generateDocumentPreview(
  file: File
): Promise<PreviewResult> {
  try {
    if (!isDocumentFile(file)) {
      throw new Error('不是文档文件');
    }

    // 对于PDF文件，可以使用PDF.js库来生成预览
    // 这里先返回基本信息，实际实现需要集成PDF.js
    if (file.type === 'application/pdf') {
      return generatePDFPreview(file);
    }

    // 对于其他文档类型，返回文件图标
    return {
      success: true,
      previewUrl: getDocumentIcon(file.type),
      thumbnailUrl: getDocumentIcon(file.type),
      metadata: {
        fileSize: file.size,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '生成文档预览失败',
    };
  }
}

/**
 * 生成PDF预览（需要PDF.js库）
 */
async function generatePDFPreview(file: File): Promise<PreviewResult> {
  try {
    // 这里应该使用PDF.js来渲染PDF的第一页
    // 由于PDF.js比较复杂，这里先返回PDF图标
    return {
      success: true,
      previewUrl: getDocumentIcon('application/pdf'),
      thumbnailUrl: getDocumentIcon('application/pdf'),
      metadata: {
        fileSize: file.size,
        pages: 1, // 实际应该通过PDF.js获取页数
      },
    };
  } catch (error) {
    return {
      success: false,
      error: 'PDF预览生成失败',
    };
  }
}

/**
 * 获取文档类型图标
 */
function getDocumentIcon(mimeType: string): string {
  // 返回base64编码的文档图标
  const icons: Record<string, string> = {
    'application/pdf':
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggNkM4IDQuODk1NDMgOC44OTU0MyA0IDEwIDRIMjhMMzYgMTJWNDJDMzYgNDMuMTA0NiAzNS4xMDQ2IDQ0IDM0IDQ0SDEwQzguODk1NDMgNDQgOCA0My4xMDQ2IDggNDJWNloiIGZpbGw9IiNGRjU3MjIiLz4KPHBhdGggZD0iTTI4IDRMMzYgMTJIMjhWNFoiIGZpbGw9IiNGRkY1RjUiLz4KPHRleHQgeD0iMjIiIHk9IjI4IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTAiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5QREY8L3RleHQ+Cjwvc3ZnPgo=',
    'application/msword':
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggNkM4IDQuODk1NDMgOC44OTU0MyA0IDEwIDRIMjhMMzYgMTJWNDJDMzYgNDMuMTA0NiAzNS4xMDQ2IDQ0IDM0IDQ0SDEwQzguODk1NDMgNDQgOCA0My4xMDQ2IDggNDJWNloiIGZpbGw9IiMyQjU3OTciLz4KPHBhdGggZD0iTTI4IDRMMzYgMTJIMjhWNFoiIGZpbGw9IiNGRkY1RjUiLz4KPHRleHQgeD0iMjIiIHk9IjI4IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTAiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5ET0M8L3RleHQ+Cjwvc3ZnPgo=',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggNkM4IDQuODk1NDMgOC44OTU0MyA0IDEwIDRIMjhMMzYgMTJWNDJDMzYgNDMuMTA0NiAzNS4xMDQ2IDQ0IDM0IDQ0SDEwQzguODk1NDMgNDQgOCA0My4xMDQ2IDggNDJWNloiIGZpbGw9IiMyQjU3OTciLz4KPHBhdGggZD0iTTI4IDRMMzYgMTJIMjhWNFoiIGZpbGw9IiNGRkY1RjUiLz4KPHRleHQgeD0iMjIiIHk9IjI4IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iOCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkRPQ1g8L3RleHQ+Cjwvc3ZnPgo=',
    'text/plain':
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggNkM4IDQuODk1NDMgOC44OTU0MyA0IDEwIDRIMjhMMzYgMTJWNDJDMzYgNDMuMTA0NiAzNS4xMDQ2IDQ0IDM0IDQ0SDEwQzguODk1NDMgNDQgOCA0My4xMDQ2IDggNDJWNloiIGZpbGw9IiM2QjczODAiLz4KPHBhdGggZD0iTTI4IDRMMzYgMTJIMjhWNFoiIGZpbGw9IiNGRkY1RjUiLz4KPHRleHQgeD0iMjIiIHk9IjI4IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTAiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5UWFQ8L3RleHQ+Cjwvc3ZnPgo=',
  };

  return icons[mimeType] || icons['text/plain'];
}

/**
 * 计算预览尺寸
 */
function calculatePreviewSize(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight;

  let width = originalWidth;
  let height = originalHeight;

  // 如果原始尺寸超过最大尺寸，则按比例缩放
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspectRatio;
  }

  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

/**
 * 生成文件预览
 */
export async function generateFilePreview(file: File): Promise<PreviewResult> {
  try {
    if (isImageFile(file)) {
      return await generateImagePreview(file);
    } else if (isDocumentFile(file)) {
      return await generateDocumentPreview(file);
    } else {
      throw new Error('不支持的文件类型');
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '生成预览失败',
    };
  }
}

/**
 * 批量生成文件预览
 */
export async function generateMultipleFilePreviews(
  files: File[],
  onProgress?: (index: number, result: PreviewResult) => void
): Promise<PreviewResult[]> {
  const results: PreviewResult[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const result = await generateFilePreview(file);

    results.push(result);
    onProgress?.(i, result);
  }

  return results;
}

/**
 * 清理预览URL
 */
export function cleanupPreviewUrls(results: PreviewResult[]): void {
  results.forEach((result) => {
    if (result.previewUrl && result.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(result.previewUrl);
    }
    if (result.thumbnailUrl && result.thumbnailUrl.startsWith('blob:')) {
      URL.revokeObjectURL(result.thumbnailUrl);
    }
  });
}

/**
 * 获取文件预览信息
 */
export function getFilePreviewInfo(file: File): {
  canPreview: boolean;
  previewType: 'image' | 'document' | 'none';
  needsProcessing: boolean;
} {
  if (isImageFile(file)) {
    return {
      canPreview: true,
      previewType: 'image',
      needsProcessing: false,
    };
  }

  if (isDocumentFile(file)) {
    return {
      canPreview: true,
      previewType: 'document',
      needsProcessing: file.type === 'application/pdf',
    };
  }

  return {
    canPreview: false,
    previewType: 'none',
    needsProcessing: false,
  };
}
