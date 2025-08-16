/**
 * Image Processing Service
 * Handles image format validation, conversion, and basic processing operations
 */

export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
  size: number;
  hasAlpha: boolean;
}

export interface ProcessedImage {
  blob: Blob;
  dataUrl: string;
  metadata: ImageMetadata;
}

export class ImageProcessingService {
  private static readonly SUPPORTED_FORMATS = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
  ];

  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private static readonly MAX_DIMENSIONS = { width: 4096, height: 4096 };

  /**
   * Validate image file format and size
   */
  static validateImage(file: File): { valid: boolean; error?: string } {
    // Check file type
    if (!this.SUPPORTED_FORMATS.includes(file.type)) {
      return {
        valid: false,
        error: 'Unsupported image format. Please use JPG, PNG, WEBP, or GIF.',
      };
    }

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      return {
        valid: false,
        error: 'File size too large. Maximum size is 10MB.',
      };
    }

    return { valid: true };
  }

  /**
   * Get image metadata
   */
  static async getImageMetadata(file: File): Promise<ImageMetadata> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0);

        // Check for alpha channel
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        let hasAlpha = false;

        for (let i = 3; i < imageData.data.length; i += 4) {
          if (imageData.data[i] < 255) {
            hasAlpha = true;
            break;
          }
        }

        resolve({
          width: img.width,
          height: img.height,
          format: file.type,
          size: file.size,
          hasAlpha,
        });
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Resize image if it exceeds maximum dimensions
   */
  static async resizeImage(
    file: File,
    maxWidth?: number,
    maxHeight?: number
  ): Promise<ProcessedImage> {
    const maxW = maxWidth || this.MAX_DIMENSIONS.width;
    const maxH = maxHeight || this.MAX_DIMENSIONS.height;

    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        let { width, height } = img;

        // Calculate new dimensions
        if (width > maxW || height > maxH) {
          const ratio = Math.min(maxW / width, maxH / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Draw resized image
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to create blob'));
              return;
            }

            const dataUrl = canvas.toDataURL(file.type, 0.9);

            resolve({
              blob,
              dataUrl,
              metadata: {
                width,
                height,
                format: file.type,
                size: blob.size,
                hasAlpha:
                  file.type === 'image/png' || file.type === 'image/gif',
              },
            });
          },
          file.type,
          0.9
        );
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Convert image to different format
   */
  static async convertFormat(
    file: File,
    targetFormat: string,
    quality = 0.9
  ): Promise<ProcessedImage> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Fill white background for JPEG conversion
        if (targetFormat === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to create blob'));
              return;
            }

            const dataUrl = canvas.toDataURL(targetFormat, quality);

            resolve({
              blob,
              dataUrl,
              metadata: {
                width: img.width,
                height: img.height,
                format: targetFormat,
                size: blob.size,
                hasAlpha: targetFormat !== 'image/jpeg',
              },
            });
          },
          targetFormat,
          quality
        );
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Create thumbnail
   */
  static async createThumbnail(file: File, size = 200): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        const { width, height } = img;
        const ratio = Math.min(size / width, size / height);
        const newWidth = width * ratio;
        const newHeight = height * ratio;

        canvas.width = size;
        canvas.height = size;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Fill background
        ctx.fillStyle = '#f3f4f6';
        ctx.fillRect(0, 0, size, size);

        // Center the image
        const x = (size - newWidth) / 2;
        const y = (size - newHeight) / 2;

        ctx.drawImage(img, x, y, newWidth, newHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve(dataUrl);
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Extract image regions for watermark detection
   */
  static async extractRegions(
    file: File,
    regions: Array<{ x: number; y: number; width: number; height: number }>
  ): Promise<string[]> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        const results: string[] = [];

        regions.forEach((region) => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }

          canvas.width = region.width;
          canvas.height = region.height;

          ctx.drawImage(
            img,
            region.x,
            region.y,
            region.width,
            region.height,
            0,
            0,
            region.width,
            region.height
          );

          results.push(canvas.toDataURL('image/png'));
        });

        resolve(results);
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Batch process multiple images
   */
  static async batchProcessImages(
    files: File[],
    processor: (file: File) => Promise<any>
  ): Promise<Array<{ file: File; result?: any; error?: string }>> {
    const results: Array<{ file: File; result?: any; error?: string }> = [];

    for (const file of files) {
      try {
        const result = await processor(file);
        results.push({ file, result });
      } catch (error) {
        results.push({
          file,
          error: error instanceof Error ? error.message : 'Processing failed',
        });
      }
    }

    return results;
  }

  /**
   * Optimize image for watermark detection
   */
  static async optimizeForDetection(file: File): Promise<ProcessedImage> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        let { width, height } = img;

        // Resize if too large for efficient processing
        const maxSize = 1920;
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Draw image with enhanced contrast for better detection
        ctx.filter = 'contrast(1.2) brightness(1.1)';
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to create optimized blob'));
              return;
            }

            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

            resolve({
              blob,
              dataUrl,
              metadata: {
                width,
                height,
                format: 'image/jpeg',
                size: blob.size,
                hasAlpha: false,
              },
            });
          },
          'image/jpeg',
          0.9
        );
      };

      img.onerror = () => {
        reject(new Error('Failed to load image for optimization'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Convert image to grayscale for analysis
   */
  static async convertToGrayscale(file: File): Promise<ProcessedImage> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const data = imageData.data;

        // Convert to grayscale
        for (let i = 0; i < data.length; i += 4) {
          const gray = Math.round(
            0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
          );
          data[i] = gray; // Red
          data[i + 1] = gray; // Green
          data[i + 2] = gray; // Blue
          // Alpha channel remains unchanged
        }

        ctx.putImageData(imageData, 0, 0);

        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to create grayscale blob'));
            return;
          }

          const dataUrl = canvas.toDataURL('image/png');

          resolve({
            blob,
            dataUrl,
            metadata: {
              width: img.width,
              height: img.height,
              format: 'image/png',
              size: blob.size,
              hasAlpha: true,
            },
          });
        }, 'image/png');
      };

      img.onerror = () => {
        reject(new Error('Failed to load image for grayscale conversion'));
      };

      img.src = URL.createObjectURL(file);
    });
  }
}
