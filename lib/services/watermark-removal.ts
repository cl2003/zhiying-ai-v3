/**
 * Watermark Removal Service
 * Handles AI-powered watermark removal and image inpainting
 */

import { WatermarkRegion } from './watermark-detection';
import { AIWatermarkRemovalService } from './ai-watermark-removal';

export interface RemovalOptions {
  method: 'lama' | 'ldm' | 'inpainting' | 'content_aware' | 'patch_match';
  quality: 'fast' | 'balanced' | 'high';
  provider?: 'huggingface' | 'replicate' | 'local';
  preserveDetails: boolean;
  iterations: number;
}

export interface RemovalResult {
  success: boolean;
  processedImageUrl: string;
  processingTime: number;
  qualityScore: number;
  metadata: {
    originalSize: number;
    processedSize: number;
    regionsProcessed: number;
    method: string;
    timestamp: string;
  };
  error?: string;
}

export interface RemovalProgress {
  stage: 'analyzing' | 'removing' | 'refining' | 'finalizing';
  progress: number;
  message: string;
  estimatedTimeRemaining?: number;
}

export class WatermarkRemovalService {
  private static readonly DEFAULT_OPTIONS: RemovalOptions = {
    method: 'lama',
    quality: 'balanced',
    provider: 'huggingface',
    preserveDetails: true,
    iterations: 3,
  };

  /**
   * Remove watermarks from image
   */
  static async removeWatermarks(
    file: File,
    regions: WatermarkRegion[],
    options: Partial<RemovalOptions> = {},
    onProgress?: (progress: RemovalProgress) => void
  ): Promise<RemovalResult> {
    const startTime = Date.now();
    const opts = { ...this.DEFAULT_OPTIONS, ...options };

    try {
      // Stage 1: Analyzing
      onProgress?.({
        stage: 'analyzing',
        progress: 10,
        message: 'Analyzing watermark regions...',
      });

      const imageData = await this.loadImageForProcessing(file);

      // Stage 2: Removing
      onProgress?.({
        stage: 'removing',
        progress: 30,
        message: 'Removing watermarks...',
      });

      let processedImageData = imageData;

      // Process each region
      for (let i = 0; i < regions.length; i++) {
        const region = regions[i];

        onProgress?.({
          stage: 'removing',
          progress: 30 + (40 * (i + 1)) / regions.length,
          message: `Processing region ${i + 1} of ${regions.length}...`,
        });

        processedImageData = await this.removeWatermarkFromRegion(
          processedImageData,
          region,
          opts
        );
      }

      // Stage 3: Refining
      onProgress?.({
        stage: 'refining',
        progress: 80,
        message: 'Refining image quality...',
      });

      if (opts.preserveDetails) {
        processedImageData = await this.enhanceImageDetails(processedImageData);
      }

      // Stage 4: Finalizing
      onProgress?.({
        stage: 'finalizing',
        progress: 95,
        message: 'Finalizing result...',
      });

      const resultBlob = await this.imageDataToBlob(
        processedImageData,
        file.type
      );
      const processedImageUrl = URL.createObjectURL(resultBlob);
      const qualityScore = await this.assessImageQuality(
        processedImageData,
        imageData
      );

      const processingTime = Date.now() - startTime;

      onProgress?.({
        stage: 'finalizing',
        progress: 100,
        message: 'Complete!',
      });

      return {
        success: true,
        processedImageUrl,
        processingTime,
        qualityScore,
        metadata: {
          originalSize: file.size,
          processedSize: resultBlob.size,
          regionsProcessed: regions.length,
          method: opts.method,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        success: false,
        processedImageUrl: '',
        processingTime: Date.now() - startTime,
        qualityScore: 0,
        metadata: {
          originalSize: file.size,
          processedSize: 0,
          regionsProcessed: 0,
          method: opts.method,
          timestamp: new Date().toISOString(),
        },
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Load image for processing
   */
  private static async loadImageForProcessing(file: File): Promise<ImageData> {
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
        resolve(imageData);
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Remove watermark from specific region
   */
  private static async removeWatermarkFromRegion(
    imageData: ImageData,
    region: WatermarkRegion,
    options: RemovalOptions
  ): Promise<ImageData> {
    const { data, width, height } = imageData;
    const newData = new Uint8ClampedArray(data);

    // Use AI models for advanced removal
    if (options.method === 'lama' || options.method === 'ldm') {
      try {
        // Convert ImageData to File for AI processing
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.putImageData(imageData, 0, 0);

        // Create file from canvas
        const fileBlob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((blob) => resolve(blob!), 'image/png');
        });
        const file = new File([fileBlob], 'image.png', { type: 'image/png' });

        // Process with AI
        const result = await AIWatermarkRemovalService.removeWatermarks(
          file,
          [region],
          {
            method: options.method,
            quality: options.quality,
            provider: options.provider || 'huggingface',
          }
        );

        // Convert result back to ImageData
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const resultCanvas = document.createElement('canvas');
            resultCanvas.width = width;
            resultCanvas.height = height;
            const resultCtx = resultCanvas.getContext('2d')!;
            resultCtx.drawImage(img, 0, 0);
            resolve(resultCtx.getImageData(0, 0, width, height));
          };
          img.src = result.processedImageUrl;
        });
      } catch (error) {
        console.warn(
          'AI processing failed, falling back to traditional method:',
          error
        );
        // Fall back to traditional inpainting
      }
    }

    // Traditional methods
    switch (options.method) {
      case 'inpainting':
      case 'lama': // fallback
      case 'ldm': // fallback
        return this.inpaintRegion(newData, width, height, region, options);
      case 'content_aware':
        return this.contentAwareFill(newData, width, height, region, options);
      case 'patch_match':
        return this.patchMatchFill(newData, width, height, region, options);
      default:
        return this.inpaintRegion(newData, width, height, region, options);
    }
  }

  /**
   * Inpainting-based watermark removal
   */
  private static async inpaintRegion(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    region: WatermarkRegion,
    options: RemovalOptions
  ): Promise<ImageData> {
    // Create mask for the watermark region
    const mask = new Uint8Array(width * height);

    // Mark watermark region in mask
    for (let y = region.y; y < region.y + region.height && y < height; y++) {
      for (let x = region.x; x < region.x + region.width && x < width; x++) {
        mask[y * width + x] = 255;
      }
    }

    // Perform iterative inpainting
    for (let iter = 0; iter < options.iterations; iter++) {
      await this.inpaintIteration(data, mask, width, height);
    }

    const imageData = new ImageData(width, height);
    imageData.data.set(data);
    return imageData;
  }

  /**
   * Single inpainting iteration
   */
  private static async inpaintIteration(
    data: Uint8ClampedArray,
    mask: Uint8Array,
    width: number,
    height: number
  ): Promise<void> {
    const newData = new Uint8ClampedArray(data);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;

        if (mask[idx] === 255) {
          // Pixel needs inpainting
          const pixelIdx = idx * 4;

          // Collect neighboring pixels
          const neighbors: Array<{
            r: number;
            g: number;
            b: number;
            a: number;
            weight: number;
          }> = [];

          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;

              const nx = x + dx;
              const ny = y + dy;
              const nIdx = ny * width + nx;

              if (
                nx >= 0 &&
                nx < width &&
                ny >= 0 &&
                ny < height &&
                mask[nIdx] === 0
              ) {
                const nPixelIdx = nIdx * 4;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const weight = 1 / distance;

                neighbors.push({
                  r: data[nPixelIdx],
                  g: data[nPixelIdx + 1],
                  b: data[nPixelIdx + 2],
                  a: data[nPixelIdx + 3],
                  weight,
                });
              }
            }
          }

          if (neighbors.length > 0) {
            // Weighted average of neighbors
            const totalWeight = neighbors.reduce((sum, n) => sum + n.weight, 0);

            newData[pixelIdx] = Math.round(
              neighbors.reduce((sum, n) => sum + n.r * n.weight, 0) /
                totalWeight
            );
            newData[pixelIdx + 1] = Math.round(
              neighbors.reduce((sum, n) => sum + n.g * n.weight, 0) /
                totalWeight
            );
            newData[pixelIdx + 2] = Math.round(
              neighbors.reduce((sum, n) => sum + n.b * n.weight, 0) /
                totalWeight
            );
            newData[pixelIdx + 3] = Math.round(
              neighbors.reduce((sum, n) => sum + n.a * n.weight, 0) /
                totalWeight
            );
          }
        }
      }
    }

    // Copy back the results
    for (let i = 0; i < data.length; i++) {
      data[i] = newData[i];
    }
  }

  /**
   * Content-aware fill
   */
  private static async contentAwareFill(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    region: WatermarkRegion,
    options: RemovalOptions
  ): Promise<ImageData> {
    // Find best matching patches from surrounding areas
    const patchSize = 9;
    const searchRadius = Math.max(region.width, region.height) * 2;

    for (let y = region.y; y < region.y + region.height && y < height; y++) {
      for (let x = region.x; x < region.x + region.width && x < width; x++) {
        const bestPatch = this.findBestMatchingPatch(
          data,
          width,
          height,
          x,
          y,
          patchSize,
          searchRadius,
          region
        );

        if (bestPatch) {
          this.copyPatch(
            data,
            width,
            bestPatch.x,
            bestPatch.y,
            x,
            y,
            patchSize
          );
        }
      }
    }

    const imageData = new ImageData(width, height);
    imageData.data.set(data);
    return imageData;
  }

  /**
   * Find best matching patch
   */
  private static findBestMatchingPatch(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    targetX: number,
    targetY: number,
    patchSize: number,
    searchRadius: number,
    excludeRegion: WatermarkRegion
  ): { x: number; y: number } | null {
    let bestMatch: { x: number; y: number } | null = null;
    let bestScore = Infinity;

    const halfPatch = Math.floor(patchSize / 2);

    for (
      let sy = Math.max(0, targetY - searchRadius);
      sy < Math.min(height - patchSize, targetY + searchRadius);
      sy++
    ) {
      for (
        let sx = Math.max(0, targetX - searchRadius);
        sx < Math.min(width - patchSize, targetX + searchRadius);
        sx++
      ) {
        // Skip if patch overlaps with watermark region
        if (this.patchOverlapsRegion(sx, sy, patchSize, excludeRegion)) {
          continue;
        }

        const score = this.calculatePatchSimilarity(
          data,
          width,
          targetX,
          targetY,
          sx,
          sy,
          patchSize
        );

        if (score < bestScore) {
          bestScore = score;
          bestMatch = { x: sx, y: sy };
        }
      }
    }

    return bestMatch;
  }

  /**
   * Check if patch overlaps with region
   */
  private static patchOverlapsRegion(
    patchX: number,
    patchY: number,
    patchSize: number,
    region: WatermarkRegion
  ): boolean {
    return !(
      patchX + patchSize < region.x ||
      region.x + region.width < patchX ||
      patchY + patchSize < region.y ||
      region.y + region.height < patchY
    );
  }

  /**
   * Calculate patch similarity
   */
  private static calculatePatchSimilarity(
    data: Uint8ClampedArray,
    width: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    patchSize: number
  ): number {
    let totalDiff = 0;
    let count = 0;

    const halfPatch = Math.floor(patchSize / 2);

    for (let dy = -halfPatch; dy <= halfPatch; dy++) {
      for (let dx = -halfPatch; dx <= halfPatch; dx++) {
        const idx1 = ((y1 + dy) * width + (x1 + dx)) * 4;
        const idx2 = ((y2 + dy) * width + (x2 + dx)) * 4;

        if (
          idx1 >= 0 &&
          idx1 < data.length &&
          idx2 >= 0 &&
          idx2 < data.length
        ) {
          const dr = data[idx1] - data[idx2];
          const dg = data[idx1 + 1] - data[idx2 + 1];
          const db = data[idx1 + 2] - data[idx2 + 2];

          totalDiff += Math.sqrt(dr * dr + dg * dg + db * db);
          count++;
        }
      }
    }

    return count > 0 ? totalDiff / count : Infinity;
  }

  /**
   * Copy patch from source to target
   */
  private static copyPatch(
    data: Uint8ClampedArray,
    width: number,
    srcX: number,
    srcY: number,
    targetX: number,
    targetY: number,
    patchSize: number
  ): void {
    const halfPatch = Math.floor(patchSize / 2);

    for (let dy = -halfPatch; dy <= halfPatch; dy++) {
      for (let dx = -halfPatch; dx <= halfPatch; dx++) {
        const srcIdx = ((srcY + dy) * width + (srcX + dx)) * 4;
        const targetIdx = ((targetY + dy) * width + (targetX + dx)) * 4;

        if (
          srcIdx >= 0 &&
          srcIdx < data.length &&
          targetIdx >= 0 &&
          targetIdx < data.length
        ) {
          data[targetIdx] = data[srcIdx];
          data[targetIdx + 1] = data[srcIdx + 1];
          data[targetIdx + 2] = data[srcIdx + 2];
          data[targetIdx + 3] = data[srcIdx + 3];
        }
      }
    }
  }

  /**
   * Patch match fill (simplified PatchMatch algorithm)
   */
  private static async patchMatchFill(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    region: WatermarkRegion,
    options: RemovalOptions
  ): Promise<ImageData> {
    // This is a simplified version of PatchMatch
    // In a real implementation, you would use a more sophisticated algorithm
    return this.contentAwareFill(data, width, height, region, options);
  }

  /**
   * Enhance image details after watermark removal
   */
  private static async enhanceImageDetails(
    imageData: ImageData
  ): Promise<ImageData> {
    const { data, width, height } = imageData;
    const enhanced = new Uint8ClampedArray(data);

    // Apply unsharp mask for detail enhancement
    const kernel = [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ];

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;

        for (let c = 0; c < 3; c++) {
          // RGB channels
          let sum = 0;

          for (let ky = 0; ky < 3; ky++) {
            for (let kx = 0; kx < 3; kx++) {
              const pixelIdx = ((y + ky - 1) * width + (x + kx - 1)) * 4;
              sum += data[pixelIdx + c] * kernel[ky][kx];
            }
          }

          enhanced[idx + c] = Math.max(0, Math.min(255, sum));
        }
      }
    }

    return new ImageData(enhanced, width, height);
  }

  /**
   * Assess image quality after processing
   */
  private static async assessImageQuality(
    processed: ImageData,
    original: ImageData
  ): Promise<number> {
    // Simple quality assessment based on structural similarity
    const { data: processedData } = processed;
    const { data: originalData } = original;

    let totalDiff = 0;
    let count = 0;

    for (let i = 0; i < processedData.length; i += 4) {
      const pLum =
        0.299 * processedData[i] +
        0.587 * processedData[i + 1] +
        0.114 * processedData[i + 2];
      const oLum =
        0.299 * originalData[i] +
        0.587 * originalData[i + 1] +
        0.114 * originalData[i + 2];

      totalDiff += Math.abs(pLum - oLum);
      count++;
    }

    const avgDiff = totalDiff / count;
    const quality = Math.max(0, Math.min(1, 1 - avgDiff / 255));

    return quality;
  }

  /**
   * Convert ImageData to Blob
   */
  private static async imageDataToBlob(
    imageData: ImageData,
    mimeType: string
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      canvas.width = imageData.width;
      canvas.height = imageData.height;
      ctx.putImageData(imageData, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        mimeType,
        0.9
      );
    });
  }

  /**
   * Estimate processing time based on image size and regions
   */
  static estimateProcessingTime(
    imageSize: { width: number; height: number },
    regionsCount: number,
    options: RemovalOptions
  ): number {
    const pixelCount = imageSize.width * imageSize.height;
    const baseTime = Math.max(2000, pixelCount / 1000); // Base time in ms

    const qualityMultiplier = {
      fast: 0.5,
      balanced: 1.0,
      high: 2.0,
    }[options.quality];

    const regionMultiplier = 1 + regionsCount * 0.3;
    const iterationMultiplier = options.iterations * 0.2;

    return Math.round(
      baseTime *
        qualityMultiplier *
        regionMultiplier *
        (1 + iterationMultiplier)
    );
  }
}
