/**
 * Result Quality Assessment Service
 * Evaluates watermark removal quality and provides optimization suggestions
 */

export interface QualityMetrics {
  overallScore: number; // 0-1
  structuralSimilarity: number; // SSIM
  peakSignalToNoiseRatio: number; // PSNR
  visualQuality: number; // Subjective quality score
  artifactLevel: number; // Artifact detection score
  colorConsistency: number; // Color consistency score
}

export interface QualityAssessment {
  metrics: QualityMetrics;
  recommendation: 'excellent' | 'good' | 'acceptable' | 'poor';
  suggestions: string[];
  needsManualReview: boolean;
  improvementAreas: string[];
}

export interface OptimizationSuggestion {
  type: 'parameter' | 'method' | 'postprocess';
  description: string;
  action: string;
  expectedImprovement: number; // 0-1
}

export class ResultQualityService {
  /**
   * Assess the quality of watermark removal result
   */
  static async assessQuality(
    originalImage: ImageData,
    processedImage: ImageData,
    watermarkRegions: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
    }>
  ): Promise<QualityAssessment> {
    try {
      // Calculate quality metrics
      const metrics = await this.calculateMetrics(
        originalImage,
        processedImage,
        watermarkRegions
      );

      // Generate recommendation
      const recommendation = this.getRecommendation(metrics);

      // Generate suggestions
      const suggestions = this.generateSuggestions(metrics, watermarkRegions);

      // Determine if manual review is needed
      const needsManualReview = this.needsManualReview(metrics);

      // Identify improvement areas
      const improvementAreas = this.identifyImprovementAreas(metrics);

      return {
        metrics,
        recommendation,
        suggestions,
        needsManualReview,
        improvementAreas,
      };
    } catch (error) {
      console.error('Quality assessment failed:', error);
      return this.getDefaultAssessment();
    }
  }

  /**
   * Calculate quality metrics
   */
  private static async calculateMetrics(
    original: ImageData,
    processed: ImageData,
    regions: Array<{ x: number; y: number; width: number; height: number }>
  ): Promise<QualityMetrics> {
    // 计算结构相似性指数 (SSIM)
    const ssim = this.calculateSSIM(original, processed);

    // 计算峰值信噪比 (PSNR)
    const psnr = this.calculatePSNR(original, processed);

    // 计算视觉质量分数
    const visualQuality = this.calculateVisualQuality(
      original,
      processed,
      regions
    );

    // 计算伪影水平
    const artifactLevel = this.calculateArtifactLevel(processed, regions);

    // 计算颜色一致性
    const colorConsistency = this.calculateColorConsistency(
      original,
      processed,
      regions
    );

    // 计算总体分数
    const overallScore =
      ssim * 0.3 +
      visualQuality * 0.25 +
      (1 - artifactLevel) * 0.25 +
      colorConsistency * 0.2;

    return {
      overallScore,
      structuralSimilarity: ssim,
      peakSignalToNoiseRatio: psnr,
      visualQuality,
      artifactLevel,
      colorConsistency,
    };
  }

  /**
   * Calculate Structural Similarity Index (SSIM)
   */
  private static calculateSSIM(img1: ImageData, img2: ImageData): number {
    // 简化的SSIM计算
    const c1 = 0.01 ** 2;
    const c2 = 0.03 ** 2;

    let mu1 = 0,
      mu2 = 0;
    let sigma1 = 0,
      sigma2 = 0,
      sigma12 = 0;

    const pixels = img1.width * img1.height;

    // 计算均值
    for (let i = 0; i < pixels * 4; i += 4) {
      const gray1 =
        (img1.data[i] + img1.data[i + 1] + img1.data[i + 2]) / 3 / 255;
      const gray2 =
        (img2.data[i] + img2.data[i + 1] + img2.data[i + 2]) / 3 / 255;

      mu1 += gray1;
      mu2 += gray2;
    }

    mu1 /= pixels;
    mu2 /= pixels;

    // 计算方差和协方差
    for (let i = 0; i < pixels * 4; i += 4) {
      const gray1 =
        (img1.data[i] + img1.data[i + 1] + img1.data[i + 2]) / 3 / 255;
      const gray2 =
        (img2.data[i] + img2.data[i + 1] + img2.data[i + 2]) / 3 / 255;

      const diff1 = gray1 - mu1;
      const diff2 = gray2 - mu2;

      sigma1 += diff1 * diff1;
      sigma2 += diff2 * diff2;
      sigma12 += diff1 * diff2;
    }

    sigma1 /= pixels - 1;
    sigma2 /= pixels - 1;
    sigma12 /= pixels - 1;

    // 计算SSIM
    const numerator = (2 * mu1 * mu2 + c1) * (2 * sigma12 + c2);
    const denominator = (mu1 * mu1 + mu2 * mu2 + c1) * (sigma1 + sigma2 + c2);

    return numerator / denominator;
  }

  /**
   * Calculate Peak Signal-to-Noise Ratio (PSNR)
   */
  private static calculatePSNR(img1: ImageData, img2: ImageData): number {
    let mse = 0;
    const pixels = img1.width * img1.height;

    for (let i = 0; i < pixels * 4; i += 4) {
      const r1 = img1.data[i],
        g1 = img1.data[i + 1],
        b1 = img1.data[i + 2];
      const r2 = img2.data[i],
        g2 = img2.data[i + 1],
        b2 = img2.data[i + 2];

      mse += (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2;
    }

    mse /= pixels * 3;

    if (mse === 0) return 100; // Perfect match

    return 20 * Math.log10(255 / Math.sqrt(mse));
  }

  /**
   * Calculate visual quality score
   */
  private static calculateVisualQuality(
    original: ImageData,
    processed: ImageData,
    regions: Array<{ x: number; y: number; width: number; height: number }>
  ): number {
    let totalScore = 0;
    let regionCount = 0;

    // 评估每个水印区域的质量
    for (const region of regions) {
      const regionScore = this.evaluateRegionQuality(
        original,
        processed,
        region
      );
      totalScore += regionScore;
      regionCount++;
    }

    return regionCount > 0 ? totalScore / regionCount : 0.8;
  }

  /**
   * Evaluate quality in a specific region
   */
  private static evaluateRegionQuality(
    original: ImageData,
    processed: ImageData,
    region: { x: number; y: number; width: number; height: number }
  ): number {
    // 检查区域边界
    const startX = Math.max(0, Math.floor(region.x));
    const startY = Math.max(0, Math.floor(region.y));
    const endX = Math.min(original.width, Math.ceil(region.x + region.width));
    const endY = Math.min(original.height, Math.ceil(region.y + region.height));

    let smoothnessScore = 0;
    let consistencyScore = 0;
    let pixelCount = 0;

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const idx = (y * original.width + x) * 4;

        // 检查平滑度
        if (x > startX && y > startY) {
          const currentR = processed.data[idx];
          const leftR = processed.data[idx - 4];
          const topR = processed.data[(y - 1) * original.width * 4 + x * 4];

          const smoothness =
            1 -
            Math.abs(currentR - leftR) / 255 -
            Math.abs(currentR - topR) / 255;
          smoothnessScore += Math.max(0, smoothness);
        }

        // 检查颜色一致性
        const r = processed.data[idx];
        const g = processed.data[idx + 1];
        const b = processed.data[idx + 2];

        const grayValue = (r + g + b) / 3;
        const colorBalance =
          1 -
          (Math.abs(r - grayValue) +
            Math.abs(g - grayValue) +
            Math.abs(b - grayValue)) /
            (3 * 255);
        consistencyScore += colorBalance;

        pixelCount++;
      }
    }

    if (pixelCount === 0) return 0.8;

    const avgSmoothness = smoothnessScore / pixelCount;
    const avgConsistency = consistencyScore / pixelCount;

    return avgSmoothness * 0.6 + avgConsistency * 0.4;
  }

  /**
   * Calculate artifact level
   */
  private static calculateArtifactLevel(
    processed: ImageData,
    regions: Array<{ x: number; y: number; width: number; height: number }>
  ): number {
    let artifactScore = 0;
    const totalRegions = regions.length;

    for (const region of regions) {
      // 检测伪影：边缘不连续、颜色突变等
      const regionArtifacts = this.detectRegionArtifacts(processed, region);
      artifactScore += regionArtifacts;
    }

    return totalRegions > 0 ? artifactScore / totalRegions : 0;
  }

  /**
   * Detect artifacts in a region
   */
  private static detectRegionArtifacts(
    image: ImageData,
    region: { x: number; y: number; width: number; height: number }
  ): number {
    // 简化的伪影检测
    let artifactLevel = 0;
    let edgeCount = 0;

    const startX = Math.max(0, Math.floor(region.x));
    const startY = Math.max(0, Math.floor(region.y));
    const endX = Math.min(image.width - 1, Math.ceil(region.x + region.width));
    const endY = Math.min(
      image.height - 1,
      Math.ceil(region.y + region.height)
    );

    // 检测边缘不连续性
    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const idx = (y * image.width + x) * 4;

        if (x < endX - 1 && y < endY - 1) {
          const current = image.data[idx];
          const right = image.data[idx + 4];
          const bottom = image.data[(y + 1) * image.width * 4 + x * 4];

          const horizontalDiff = Math.abs(current - right);
          const verticalDiff = Math.abs(current - bottom);

          if (horizontalDiff > 50 || verticalDiff > 50) {
            artifactLevel += (horizontalDiff + verticalDiff) / (2 * 255);
            edgeCount++;
          }
        }
      }
    }

    return edgeCount > 0 ? artifactLevel / edgeCount : 0;
  }

  /**
   * Calculate color consistency
   */
  private static calculateColorConsistency(
    original: ImageData,
    processed: ImageData,
    regions: Array<{ x: number; y: number; width: number; height: number }>
  ): number {
    // 检查处理区域与周围区域的颜色一致性
    let consistencyScore = 0;
    let regionCount = 0;

    for (const region of regions) {
      const score = this.evaluateRegionColorConsistency(
        original,
        processed,
        region
      );
      consistencyScore += score;
      regionCount++;
    }

    return regionCount > 0 ? consistencyScore / regionCount : 0.8;
  }

  /**
   * Evaluate color consistency in a region
   */
  private static evaluateRegionColorConsistency(
    original: ImageData,
    processed: ImageData,
    region: { x: number; y: number; width: number; height: number }
  ): number {
    // 比较处理区域边界与周围区域的颜色过渡
    const boundary = 5; // 边界宽度
    let consistencySum = 0;
    let sampleCount = 0;

    // 采样边界像素
    const startX = Math.max(boundary, Math.floor(region.x));
    const startY = Math.max(boundary, Math.floor(region.y));
    const endX = Math.min(
      processed.width - boundary,
      Math.ceil(region.x + region.width)
    );
    const endY = Math.min(
      processed.height - boundary,
      Math.ceil(region.y + region.height)
    );

    // 检查上边界
    for (let x = startX; x < endX; x += 5) {
      const insideIdx = (startY * processed.width + x) * 4;
      const outsideIdx = ((startY - boundary) * processed.width + x) * 4;

      const insideColor = [
        processed.data[insideIdx],
        processed.data[insideIdx + 1],
        processed.data[insideIdx + 2],
      ];
      const outsideColor = [
        processed.data[outsideIdx],
        processed.data[outsideIdx + 1],
        processed.data[outsideIdx + 2],
      ];

      const colorDiff = Math.sqrt(
        (insideColor[0] - outsideColor[0]) ** 2 +
          (insideColor[1] - outsideColor[1]) ** 2 +
          (insideColor[2] - outsideColor[2]) ** 2
      );

      consistencySum += Math.max(0, 1 - colorDiff / (255 * Math.sqrt(3)));
      sampleCount++;
    }

    return sampleCount > 0 ? consistencySum / sampleCount : 0.8;
  }

  /**
   * Get quality recommendation
   */
  private static getRecommendation(
    metrics: QualityMetrics
  ): 'excellent' | 'good' | 'acceptable' | 'poor' {
    if (metrics.overallScore >= 0.9) return 'excellent';
    if (metrics.overallScore >= 0.75) return 'good';
    if (metrics.overallScore >= 0.6) return 'acceptable';
    return 'poor';
  }

  /**
   * Generate improvement suggestions
   */
  private static generateSuggestions(
    metrics: QualityMetrics,
    regions: Array<{ x: number; y: number; width: number; height: number }>
  ): string[] {
    const suggestions: string[] = [];

    if (metrics.structuralSimilarity < 0.8) {
      suggestions.push(
        'Consider using a higher quality removal method to preserve image structure'
      );
    }

    if (metrics.visualQuality < 0.7) {
      suggestions.push(
        'The removed areas may benefit from additional smoothing or inpainting iterations'
      );
    }

    if (metrics.artifactLevel > 0.3) {
      suggestions.push(
        'Visible artifacts detected. Try using a different removal algorithm or increase processing quality'
      );
    }

    if (metrics.colorConsistency < 0.7) {
      suggestions.push(
        'Color inconsistencies found. Consider color correction post-processing'
      );
    }

    if (regions.length > 5) {
      suggestions.push(
        'Large number of watermark regions detected. Consider manual review for optimal results'
      );
    }

    return suggestions;
  }

  /**
   * Determine if manual review is needed
   */
  private static needsManualReview(metrics: QualityMetrics): boolean {
    return (
      metrics.overallScore < 0.7 ||
      metrics.artifactLevel > 0.4 ||
      metrics.colorConsistency < 0.6
    );
  }

  /**
   * Identify improvement areas
   */
  private static identifyImprovementAreas(metrics: QualityMetrics): string[] {
    const areas: string[] = [];

    if (metrics.structuralSimilarity < 0.8)
      areas.push('Structure preservation');
    if (metrics.visualQuality < 0.7) areas.push('Visual quality');
    if (metrics.artifactLevel > 0.3) areas.push('Artifact reduction');
    if (metrics.colorConsistency < 0.7) areas.push('Color consistency');
    if (metrics.peakSignalToNoiseRatio < 30) areas.push('Signal quality');

    return areas;
  }

  /**
   * Get default assessment for error cases
   */
  private static getDefaultAssessment(): QualityAssessment {
    return {
      metrics: {
        overallScore: 0.5,
        structuralSimilarity: 0.5,
        peakSignalToNoiseRatio: 25,
        visualQuality: 0.5,
        artifactLevel: 0.5,
        colorConsistency: 0.5,
      },
      recommendation: 'acceptable',
      suggestions: ['Quality assessment failed. Manual review recommended.'],
      needsManualReview: true,
      improvementAreas: ['Quality assessment'],
    };
  }

  /**
   * Generate optimization suggestions based on assessment
   */
  static generateOptimizationSuggestions(
    assessment: QualityAssessment
  ): OptimizationSuggestion[] {
    const suggestions: OptimizationSuggestion[] = [];

    if (assessment.metrics.artifactLevel > 0.3) {
      suggestions.push({
        type: 'method',
        description: 'Switch to higher quality removal method',
        action: 'Use inpainting instead of patch matching',
        expectedImprovement: 0.2,
      });
    }

    if (assessment.metrics.colorConsistency < 0.7) {
      suggestions.push({
        type: 'postprocess',
        description: 'Apply color correction',
        action: 'Perform color histogram matching with surrounding areas',
        expectedImprovement: 0.15,
      });
    }

    if (assessment.metrics.visualQuality < 0.7) {
      suggestions.push({
        type: 'parameter',
        description: 'Increase processing iterations',
        action: 'Set iterations to 5-7 for better results',
        expectedImprovement: 0.1,
      });
    }

    return suggestions;
  }
}
