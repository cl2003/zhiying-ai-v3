/**
 * Watermark Detection Service
 * Handles AI-powered watermark detection and analysis
 */

export interface WatermarkRegion {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  type: 'text' | 'logo' | 'pattern' | 'unknown';
  description?: string;
}

export interface WatermarkDetectionResult {
  hasWatermark: boolean;
  confidence: number;
  regions: WatermarkRegion[];
  processingTime: number;
  metadata: {
    imageWidth: number;
    imageHeight: number;
    detectionMethod: string;
    timestamp: string;
  };
}

export interface DetectionOptions {
  sensitivity: 'low' | 'medium' | 'high';
  minConfidence: number;
  maxRegions: number;
  detectText: boolean;
  detectLogos: boolean;
  detectPatterns: boolean;
}

export class WatermarkDetectionService {
  private static readonly DEFAULT_OPTIONS: DetectionOptions = {
    sensitivity: 'medium',
    minConfidence: 0.6,
    maxRegions: 10,
    detectText: true,
    detectLogos: true,
    detectPatterns: true,
  };

  /**
   * Detect watermarks in an image using client-side analysis
   */
  static async detectWatermarks(
    file: File,
    options: Partial<DetectionOptions> = {}
  ): Promise<WatermarkDetectionResult> {
    const startTime = Date.now();
    const opts = { ...this.DEFAULT_OPTIONS, ...options };

    try {
      // Load image for analysis
      const imageData = await this.loadImageData(file);
      const regions: WatermarkRegion[] = [];

      // Detect different types of watermarks
      if (opts.detectText) {
        const textRegions = await this.detectTextWatermarks(imageData, opts);
        regions.push(...textRegions);
      }

      if (opts.detectLogos) {
        const logoRegions = await this.detectLogoWatermarks(imageData, opts);
        regions.push(...logoRegions);
      }

      if (opts.detectPatterns) {
        const patternRegions = await this.detectPatternWatermarks(
          imageData,
          opts
        );
        regions.push(...patternRegions);
      }

      // Filter by confidence and limit results
      const filteredRegions = regions
        .filter((region) => region.confidence >= opts.minConfidence)
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, opts.maxRegions);

      const processingTime = Date.now() - startTime;
      const hasWatermark = filteredRegions.length > 0;
      const overallConfidence = hasWatermark
        ? filteredRegions.reduce((sum, r) => sum + r.confidence, 0) /
          filteredRegions.length
        : 0;

      return {
        hasWatermark,
        confidence: overallConfidence,
        regions: filteredRegions,
        processingTime,
        metadata: {
          imageWidth: imageData.width,
          imageHeight: imageData.height,
          detectionMethod: 'client-side-analysis',
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      throw new Error(
        `Watermark detection failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Load image data for analysis
   */
  private static async loadImageData(file: File): Promise<ImageData> {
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
   * Detect text-based watermarks
   */
  private static async detectTextWatermarks(
    imageData: ImageData,
    options: DetectionOptions
  ): Promise<WatermarkRegion[]> {
    const regions: WatermarkRegion[] = [];
    const { width, height, data } = imageData;

    // Convert to grayscale for text detection
    const grayscale = new Uint8Array(width * height);
    for (let i = 0; i < data.length; i += 4) {
      const gray = Math.round(
        0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
      );
      grayscale[i / 4] = gray;
    }

    // Detect text regions using edge detection and pattern analysis
    const textRegions = this.findTextRegions(grayscale, width, height);

    textRegions.forEach((region, index) => {
      const confidence = this.calculateTextConfidence(region, grayscale, width);

      if (confidence >= options.minConfidence) {
        regions.push({
          id: `text_${index}`,
          x: region.x,
          y: region.y,
          width: region.width,
          height: region.height,
          confidence,
          type: 'text',
          description: 'Detected text watermark',
        });
      }
    });

    return regions;
  }

  /**
   * Detect logo-based watermarks
   */
  private static async detectLogoWatermarks(
    imageData: ImageData,
    options: DetectionOptions
  ): Promise<WatermarkRegion[]> {
    const regions: WatermarkRegion[] = [];
    const { width, height, data } = imageData;

    // Look for logo patterns (typically in corners or center)
    const logoAreas = [
      {
        x: 0,
        y: 0,
        width: Math.floor(width * 0.3),
        height: Math.floor(height * 0.3),
      }, // Top-left
      {
        x: Math.floor(width * 0.7),
        y: 0,
        width: Math.floor(width * 0.3),
        height: Math.floor(height * 0.3),
      }, // Top-right
      {
        x: 0,
        y: Math.floor(height * 0.7),
        width: Math.floor(width * 0.3),
        height: Math.floor(height * 0.3),
      }, // Bottom-left
      {
        x: Math.floor(width * 0.7),
        y: Math.floor(height * 0.7),
        width: Math.floor(width * 0.3),
        height: Math.floor(height * 0.3),
      }, // Bottom-right
      {
        x: Math.floor(width * 0.35),
        y: Math.floor(height * 0.35),
        width: Math.floor(width * 0.3),
        height: Math.floor(height * 0.3),
      }, // Center
    ];

    logoAreas.forEach((area, index) => {
      const logoConfidence = this.detectLogoInArea(data, width, height, area);

      if (logoConfidence >= options.minConfidence) {
        regions.push({
          id: `logo_${index}`,
          x: area.x,
          y: area.y,
          width: area.width,
          height: area.height,
          confidence: logoConfidence,
          type: 'logo',
          description: 'Detected logo watermark',
        });
      }
    });

    return regions;
  }

  /**
   * Detect pattern-based watermarks
   */
  private static async detectPatternWatermarks(
    imageData: ImageData,
    options: DetectionOptions
  ): Promise<WatermarkRegion[]> {
    const regions: WatermarkRegion[] = [];
    const { width, height, data } = imageData;

    // Look for repeating patterns or semi-transparent overlays
    const patternRegions = this.findRepeatingPatterns(data, width, height);

    patternRegions.forEach((region, index) => {
      const confidence = this.calculatePatternConfidence(region, data, width);

      if (confidence >= options.minConfidence) {
        regions.push({
          id: `pattern_${index}`,
          x: region.x,
          y: region.y,
          width: region.width,
          height: region.height,
          confidence,
          type: 'pattern',
          description: 'Detected pattern watermark',
        });
      }
    });

    return regions;
  }

  /**
   * Find text regions using edge detection
   */
  private static findTextRegions(
    grayscale: Uint8Array,
    width: number,
    height: number
  ): Array<{ x: number; y: number; width: number; height: number }> {
    const regions: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
    }> = [];

    // Simple edge detection for text
    const edges = new Uint8Array(width * height);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        const gx = grayscale[idx + 1] - grayscale[idx - 1];
        const gy = grayscale[idx + width] - grayscale[idx - width];
        edges[idx] = Math.sqrt(gx * gx + gy * gy) > 30 ? 255 : 0;
      }
    }

    // Find connected components that might be text
    const visited = new Set<number>();

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;

        if (edges[idx] === 255 && !visited.has(idx)) {
          const component = this.floodFill(edges, width, height, x, y, visited);

          if (component.length > 50 && component.length < 5000) {
            // Text-like size
            const bounds = this.getBounds(component, width);
            const aspectRatio = bounds.width / bounds.height;

            // Text typically has certain aspect ratios
            if (aspectRatio > 0.1 && aspectRatio < 10) {
              regions.push(bounds);
            }
          }
        }
      }
    }

    return regions;
  }

  /**
   * Flood fill algorithm for connected components
   */
  private static floodFill(
    edges: Uint8Array,
    width: number,
    height: number,
    startX: number,
    startY: number,
    visited: Set<number>
  ): number[] {
    const component: number[] = [];
    const stack: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];

    while (stack.length > 0) {
      const { x, y } = stack.pop()!;
      const idx = y * width + x;

      if (
        x < 0 ||
        x >= width ||
        y < 0 ||
        y >= height ||
        visited.has(idx) ||
        edges[idx] !== 255
      ) {
        continue;
      }

      visited.add(idx);
      component.push(idx);

      // Add neighbors
      stack.push(
        { x: x + 1, y },
        { x: x - 1, y },
        { x, y: y + 1 },
        { x, y: y - 1 }
      );
    }

    return component;
  }

  /**
   * Get bounding box of component
   */
  private static getBounds(
    component: number[],
    width: number
  ): { x: number; y: number; width: number; height: number } {
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    component.forEach((idx) => {
      const x = idx % width;
      const y = Math.floor(idx / width);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    };
  }

  /**
   * Calculate confidence for text regions
   */
  private static calculateTextConfidence(
    region: { x: number; y: number; width: number; height: number },
    grayscale: Uint8Array,
    width: number
  ): number {
    // Analyze text-like characteristics
    let confidence = 0.5; // Base confidence

    // Aspect ratio check
    const aspectRatio = region.width / region.height;
    if (aspectRatio > 2 && aspectRatio < 8) confidence += 0.2;

    // Size check (text watermarks are usually medium-sized)
    const area = region.width * region.height;
    if (area > 500 && area < 10000) confidence += 0.2;

    // Position check (watermarks often in corners or center)
    const centerX = region.x + region.width / 2;
    const centerY = region.y + region.height / 2;
    const imageWidth = width;
    const imageHeight = grayscale.length / width;

    if (
      centerX < imageWidth * 0.2 ||
      centerX > imageWidth * 0.8 ||
      centerY < imageHeight * 0.2 ||
      centerY > imageHeight * 0.8
    ) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }

  /**
   * Detect logo in specific area
   */
  private static detectLogoInArea(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    area: { x: number; y: number; width: number; height: number }
  ): number {
    let confidence = 0;

    // Check for consistent patterns or shapes in the area
    const samples = [];
    const step = Math.max(
      1,
      Math.floor(Math.min(area.width, area.height) / 10)
    );

    for (let y = area.y; y < area.y + area.height; y += step) {
      for (let x = area.x; x < area.x + area.width; x += step) {
        if (x < width && y < height) {
          const idx = (y * width + x) * 4;
          const alpha = data[idx + 3];
          samples.push(alpha);
        }
      }
    }

    // Check for semi-transparency (common in watermarks)
    const semiTransparent = samples.filter(
      (alpha) => alpha > 50 && alpha < 200
    ).length;
    const transparencyRatio = semiTransparent / samples.length;

    if (transparencyRatio > 0.3) confidence += 0.4;
    if (transparencyRatio > 0.5) confidence += 0.3;

    return confidence;
  }

  /**
   * Find repeating patterns
   */
  private static findRepeatingPatterns(
    data: Uint8ClampedArray,
    width: number,
    height: number
  ): Array<{ x: number; y: number; width: number; height: number }> {
    const patterns: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
    }> = [];

    // Look for repeating patterns across the image
    const blockSize = 32;
    const blocks: Map<string, Array<{ x: number; y: number }>> = new Map();

    for (let y = 0; y < height - blockSize; y += blockSize) {
      for (let x = 0; x < width - blockSize; x += blockSize) {
        const signature = this.getBlockSignature(data, width, x, y, blockSize);

        if (!blocks.has(signature)) {
          blocks.set(signature, []);
        }
        blocks.get(signature)!.push({ x, y });
      }
    }

    // Find blocks that repeat (potential watermark patterns)
    blocks.forEach((positions, signature) => {
      if (positions.length > 2) {
        // Pattern repeats at least 3 times
        positions.forEach((pos) => {
          patterns.push({
            x: pos.x,
            y: pos.y,
            width: blockSize,
            height: blockSize,
          });
        });
      }
    });

    return patterns;
  }

  /**
   * Get signature for image block
   */
  private static getBlockSignature(
    data: Uint8ClampedArray,
    width: number,
    startX: number,
    startY: number,
    blockSize: number
  ): string {
    const signature: number[] = [];
    const step = Math.max(1, Math.floor(blockSize / 8));

    for (let y = 0; y < blockSize; y += step) {
      for (let x = 0; x < blockSize; x += step) {
        const idx = ((startY + y) * width + (startX + x)) * 4;
        if (idx < data.length) {
          // Use luminance
          const lum = Math.round(
            0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]
          );
          signature.push(Math.floor(lum / 32)); // Quantize to reduce noise
        }
      }
    }

    return signature.join(',');
  }

  /**
   * Calculate confidence for pattern regions
   */
  private static calculatePatternConfidence(
    region: { x: number; y: number; width: number; height: number },
    data: Uint8ClampedArray,
    width: number
  ): number {
    // Base confidence for detected patterns
    return 0.7;
  }

  /**
   * Merge overlapping regions
   */
  static mergeOverlappingRegions(
    regions: WatermarkRegion[]
  ): WatermarkRegion[] {
    const merged: WatermarkRegion[] = [];
    const used = new Set<number>();

    for (let i = 0; i < regions.length; i++) {
      if (used.has(i)) continue;

      const current = regions[i];
      const overlapping = [current];
      used.add(i);

      for (let j = i + 1; j < regions.length; j++) {
        if (used.has(j)) continue;

        const other = regions[j];
        if (this.regionsOverlap(current, other)) {
          overlapping.push(other);
          used.add(j);
        }
      }

      // Merge overlapping regions
      if (overlapping.length > 1) {
        const mergedRegion = this.mergeRegions(overlapping);
        merged.push(mergedRegion);
      } else {
        merged.push(current);
      }
    }

    return merged;
  }

  /**
   * Check if two regions overlap
   */
  private static regionsOverlap(
    a: WatermarkRegion,
    b: WatermarkRegion
  ): boolean {
    return !(
      a.x + a.width < b.x ||
      b.x + b.width < a.x ||
      a.y + a.height < b.y ||
      b.y + b.height < a.y
    );
  }

  /**
   * Merge multiple regions into one
   */
  private static mergeRegions(regions: WatermarkRegion[]): WatermarkRegion {
    const minX = Math.min(...regions.map((r) => r.x));
    const minY = Math.min(...regions.map((r) => r.y));
    const maxX = Math.max(...regions.map((r) => r.x + r.width));
    const maxY = Math.max(...regions.map((r) => r.y + r.height));

    const avgConfidence =
      regions.reduce((sum, r) => sum + r.confidence, 0) / regions.length;
    const types = [...new Set(regions.map((r) => r.type))];

    return {
      id: `merged_${Date.now()}`,
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      confidence: avgConfidence,
      type: types.length === 1 ? types[0] : 'unknown',
      description: `Merged region containing ${types.join(', ')}`,
    };
  }
}
