/**
 * Image Export Service
 * Handles exporting processed images in multiple formats with quality optimization
 */

export interface ExportOptions {
  format: 'jpeg' | 'png' | 'webp' | 'tiff';
  quality: number; // 0-1 for lossy formats
  compression?: 'none' | 'lossless' | 'lossy';
  resolution?: {
    width: number;
    height: number;
    maintainAspectRatio: boolean;
  };
  metadata?: {
    title?: string;
    description?: string;
    author?: string;
    copyright?: string;
  };
}

export interface ExportResult {
  blob: Blob;
  dataUrl: string;
  filename: string;
  size: number;
  format: string;
  dimensions: {
    width: number;
    height: number;
  };
}

export class ImageExportService {
  /**
   * Export image data in specified format
   */
  static async exportImage(
    imageData: ImageData,
    options: ExportOptions
  ): Promise<ExportResult> {
    const canvas = this.createCanvas(imageData);

    // Apply resolution changes if specified
    const processedCanvas = options.resolution
      ? this.resizeCanvas(canvas, options.resolution)
      : canvas;

    // Generate blob based on format
    const blob = await this.generateBlob(processedCanvas, options);

    // Create data URL
    const dataUrl = await this.blobToDataUrl(blob);

    // Generate filename
    const filename = this.generateFilename(options.format);

    return {
      blob,
      dataUrl,
      filename,
      size: blob.size,
      format: options.format,
      dimensions: {
        width: processedCanvas.width,
        height: processedCanvas.height,
      },
    };
  }

  /**
   * Export in multiple formats simultaneously
   */
  static async exportMultipleFormats(
    imageData: ImageData,
    formats: Array<Pick<ExportOptions, 'format' | 'quality'>>
  ): Promise<ExportResult[]> {
    const results: ExportResult[] = [];

    for (const formatOption of formats) {
      try {
        const result = await this.exportImage(imageData, {
          ...formatOption,
          compression: 'lossy',
        });
        results.push(result);
      } catch (error) {
        console.error(`Failed to export in ${formatOption.format}:`, error);
      }
    }

    return results;
  }

  /**
   * Create canvas from image data
   */
  private static createCanvas(imageData: ImageData): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    canvas.width = imageData.width;
    canvas.height = imageData.height;
    ctx.putImageData(imageData, 0, 0);

    return canvas;
  }

  /**
   * Resize canvas to specified resolution
   */
  private static resizeCanvas(
    originalCanvas: HTMLCanvasElement,
    resolution: ExportOptions['resolution']
  ): HTMLCanvasElement {
    if (!resolution) return originalCanvas;

    const {
      width: targetWidth,
      height: targetHeight,
      maintainAspectRatio,
    } = resolution;

    let finalWidth = targetWidth;
    let finalHeight = targetHeight;

    if (maintainAspectRatio) {
      const aspectRatio = originalCanvas.width / originalCanvas.height;

      if (targetWidth / targetHeight > aspectRatio) {
        finalWidth = targetHeight * aspectRatio;
      } else {
        finalHeight = targetWidth / aspectRatio;
      }
    }

    const resizedCanvas = document.createElement('canvas');
    const ctx = resizedCanvas.getContext('2d');

    if (!ctx) {
      throw new Error('Failed to get resize canvas context');
    }

    resizedCanvas.width = finalWidth;
    resizedCanvas.height = finalHeight;

    // Use high-quality scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(originalCanvas, 0, 0, finalWidth, finalHeight);

    return resizedCanvas;
  }

  /**
   * Generate blob based on format and options
   */
  private static async generateBlob(
    canvas: HTMLCanvasElement,
    options: ExportOptions
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      try {
        switch (options.format) {
          case 'jpeg':
            canvas.toBlob(
              (blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Failed to create JPEG blob'));
              },
              'image/jpeg',
              options.quality
            );
            break;

          case 'png':
            // PNG doesn't support quality, always lossless
            canvas.toBlob((blob) => {
              if (blob) resolve(blob);
              else reject(new Error('Failed to create PNG blob'));
            }, 'image/png');
            break;

          case 'webp':
            canvas.toBlob(
              (blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Failed to create WebP blob'));
              },
              'image/webp',
              options.quality
            );
            break;

          case 'tiff':
            // TIFF support is limited in browsers, fallback to PNG
            console.warn('TIFF format not fully supported, using PNG instead');
            canvas.toBlob((blob) => {
              if (blob) resolve(blob);
              else reject(new Error('Failed to create TIFF blob'));
            }, 'image/png');
            break;

          default:
            reject(new Error(`Unsupported format: ${options.format}`));
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Convert blob to data URL
   */
  private static async blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () =>
        reject(new Error('Failed to convert blob to data URL'));
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Generate filename with timestamp
   */
  private static generateFilename(format: string): string {
    const timestamp = new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/[:-]/g, '');
    return `watermark_removed_${timestamp}.${format}`;
  }

  /**
   * Download image file
   */
  static downloadImage(result: ExportResult): void {
    const link = document.createElement('a');
    link.href = result.dataUrl;
    link.download = result.filename;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Download multiple images as ZIP (requires additional library)
   */
  static async downloadAsZip(
    results: ExportResult[],
    zipFilename?: string
  ): Promise<void> {
    // This would require a ZIP library like JSZip
    // For now, download individually
    console.warn(
      'ZIP download not implemented, downloading files individually'
    );

    results.forEach((result, index) => {
      setTimeout(() => {
        this.downloadImage(result);
      }, index * 500); // Stagger downloads
    });
  }

  /**
   * Get optimal export settings for different use cases
   */
  static getOptimalSettings(
    useCase: 'web' | 'print' | 'archive' | 'social'
  ): ExportOptions {
    switch (useCase) {
      case 'web':
        return {
          format: 'webp',
          quality: 0.8,
          compression: 'lossy',
        };

      case 'print':
        return {
          format: 'tiff',
          quality: 1.0,
          compression: 'lossless',
          resolution: {
            width: 3000,
            height: 3000,
            maintainAspectRatio: true,
          },
        };

      case 'archive':
        return {
          format: 'png',
          quality: 1.0,
          compression: 'lossless',
        };

      case 'social':
        return {
          format: 'jpeg',
          quality: 0.9,
          compression: 'lossy',
          resolution: {
            width: 1080,
            height: 1080,
            maintainAspectRatio: true,
          },
        };

      default:
        return {
          format: 'jpeg',
          quality: 0.8,
          compression: 'lossy',
        };
    }
  }

  /**
   * Estimate file size before export
   */
  static estimateFileSize(
    imageData: ImageData,
    options: ExportOptions
  ): { estimated: number; range: { min: number; max: number } } {
    const pixelCount = imageData.width * imageData.height;

    let bytesPerPixel: number;
    let compressionFactor: number;

    switch (options.format) {
      case 'png':
        bytesPerPixel = 4; // RGBA
        compressionFactor = 0.5; // PNG compression
        break;

      case 'jpeg':
        bytesPerPixel = 3; // RGB
        compressionFactor = options.quality * 0.3; // JPEG compression varies with quality
        break;

      case 'webp':
        bytesPerPixel = 3; // RGB
        compressionFactor = options.quality * 0.25; // WebP has better compression
        break;

      case 'tiff':
        bytesPerPixel = 4; // RGBA
        compressionFactor = 0.8; // Minimal compression
        break;

      default:
        bytesPerPixel = 3;
        compressionFactor = 0.5;
    }

    const baseSize = pixelCount * bytesPerPixel * compressionFactor;

    return {
      estimated: Math.round(baseSize),
      range: {
        min: Math.round(baseSize * 0.7),
        max: Math.round(baseSize * 1.3),
      },
    };
  }

  /**
   * Validate export options
   */
  static validateExportOptions(options: ExportOptions): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!['jpeg', 'png', 'webp', 'tiff'].includes(options.format)) {
      errors.push(`Unsupported format: ${options.format}`);
    }

    if (options.quality < 0 || options.quality > 1) {
      errors.push('Quality must be between 0 and 1');
    }

    if (options.resolution) {
      if (options.resolution.width <= 0 || options.resolution.height <= 0) {
        errors.push('Resolution dimensions must be positive');
      }

      if (
        options.resolution.width > 10000 ||
        options.resolution.height > 10000
      ) {
        errors.push('Resolution too large (max 10000x10000)');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
