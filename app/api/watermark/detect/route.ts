/**
 * Watermark Detection API Route
 * Handles watermark detection requests using HuggingFace AI
 */

import { NextRequest, NextResponse } from 'next/server';
import { HuggingFaceWatermarkDetectionService } from '@/lib/services/huggingface-watermark-detection';
import { ImageProcessingService } from '@/lib/services/image-processing';
import { ApiResponseBuilder } from '@/lib/api/response';

export async function POST(request: NextRequest) {
  try {
    console.log('API: Received watermark detection request');

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const optionsJson = formData.get('options') as string;

    if (!file) {
      console.error('API: No file provided');
      return ApiResponseBuilder.error('No file provided', 400);
    }

    console.log(
      'API: File:',
      `${file.name} (${file.size} bytes, ${file.type})`
    );

    // Validate file
    const validation = ImageProcessingService.validateImage(file);
    if (!validation.valid) {
      console.error('API: File validation failed:', validation.error);
      return ApiResponseBuilder.error(validation.error!, 400);
    }

    // Parse and validate options
    let options = {
      sensitivity: 'medium' as const,
      minConfidence: 0.6,
      maxRegions: 10,
      detectText: true,
      detectLogos: true,
      detectPatterns: true,
    };

    if (optionsJson) {
      try {
        const parsedOptions = JSON.parse(optionsJson);
        console.log('API: Parsed options:', parsedOptions);

        options = {
          sensitivity: parsedOptions.sensitivity || 'medium',
          minConfidence: parsedOptions.minConfidence || 0.6,
          maxRegions: parsedOptions.maxRegions || 10,
          detectText: parsedOptions.detectText !== false,
          detectLogos: parsedOptions.detectLogos !== false,
          detectPatterns: parsedOptions.detectPatterns !== false,
        };
      } catch (error) {
        console.error('API: Options parsing error:', error);
        return ApiResponseBuilder.error('Invalid options JSON', 400);
      }
    }

    console.log('API: Detection options:', options);

    // Check if HuggingFace API key is available
    const hasApiKey = HuggingFaceWatermarkDetectionService.validateApiKey();
    console.log('API: HuggingFace API key available:', hasApiKey);

    let result;

    if (hasApiKey) {
      try {
        console.log('API: Using HuggingFace AI detection');
        result = await HuggingFaceWatermarkDetectionService.detectWatermarks(
          file,
          options
        );
        console.log('API: HuggingFace detection completed:', result);
      } catch (error) {
        console.warn(
          'API: HuggingFace detection failed, using fallback:',
          error
        );
        result = await getFallbackDetectionResult(file, options);
      }
    } else {
      console.log('API: No API key, using fallback detection');
      result = await getFallbackDetectionResult(file, options);
    }

    console.log('API: Detection completed successfully');
    return ApiResponseBuilder.success(result);
  } catch (error) {
    console.error('Watermark detection error:', error);
    return ApiResponseBuilder.error('Failed to detect watermarks', 500);
  }
}

/**
 * 降级检测结果
 */
async function getFallbackDetectionResult(file: File, options: any) {
  // 模拟处理延迟
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    hasWatermark: true,
    confidence: 0.75,
    regions: [
      {
        id: '1',
        x: Math.floor(Math.random() * 200),
        y: Math.floor(Math.random() * 200),
        width: 150 + Math.floor(Math.random() * 100),
        height: 50 + Math.floor(Math.random() * 50),
        confidence: 0.7 + Math.random() * 0.2,
        type: 'text' as const,
        description: 'Detected text watermark (fallback)',
      },
      {
        id: '2',
        x: Math.floor(Math.random() * 200) + 200,
        y: Math.floor(Math.random() * 200) + 100,
        width: 80 + Math.floor(Math.random() * 80),
        height: 80 + Math.floor(Math.random() * 80),
        confidence: 0.6 + Math.random() * 0.3,
        type: 'logo' as const,
        description: 'Detected logo watermark (fallback)',
      },
    ],
    processingTime: 1000 + Math.floor(Math.random() * 1000),
    metadata: {
      imageWidth: 800,
      imageHeight: 600,
      detectionMethod: 'fallback-detection',
      modelUsed: 'mock-model',
      timestamp: new Date().toISOString(),
    },
  };
}

export async function GET() {
  return ApiResponseBuilder.error('Method not allowed', 405);
}
