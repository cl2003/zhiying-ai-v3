/**
 * Batch Watermark Detection API Route
 * Handles batch watermark detection requests for multiple images
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  WatermarkDetectionService,
  DetectionOptions,
} from '@/lib/services/watermark-detection';
import { ImageProcessingService } from '@/lib/services/image-processing';
import { apiResponse } from '@/lib/api/response';
import { validateRequest } from '@/lib/api/validation';
import { z } from 'zod';

const batchDetectRequestSchema = z.object({
  sensitivity: z.enum(['low', 'medium', 'high']).optional(),
  minConfidence: z.number().min(0).max(1).optional(),
  maxRegions: z.number().min(1).max(20).optional(),
  detectText: z.boolean().optional(),
  detectLogos: z.boolean().optional(),
  detectPatterns: z.boolean().optional(),
  maxFiles: z.number().min(1).max(10).optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Parse form data
    const formData = await request.formData();
    const files: File[] = [];
    const optionsJson = formData.get('options') as string;

    // Extract all files from form data
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('file') && value instanceof File) {
        files.push(value);
      }
    }

    if (files.length === 0) {
      return apiResponse.error('No files provided', 400);
    }

    // Parse and validate options
    let options: Partial<DetectionOptions> = {};
    let maxFiles = 10;

    if (optionsJson) {
      try {
        const parsedOptions = JSON.parse(optionsJson);
        const validatedOptions =
          batchDetectRequestSchema.safeParse(parsedOptions);
        if (!validatedOptions.success) {
          return apiResponse.error(
            'Invalid options',
            400,
            validatedOptions.error.issues
          );
        }
        options = validatedOptions.data;
        maxFiles = validatedOptions.data.maxFiles || 10;
      } catch (error) {
        return apiResponse.error('Invalid options JSON', 400);
      }
    }

    // Limit number of files
    if (files.length > maxFiles) {
      return apiResponse.error(
        `Too many files. Maximum ${maxFiles} files allowed.`,
        400
      );
    }

    // Process files in batch
    const results = await ImageProcessingService.batchProcessImages(
      files,
      async (file: File) => {
        // Validate each file
        const validation = ImageProcessingService.validateImage(file);
        if (!validation.valid) {
          throw new Error(validation.error!);
        }

        // Get image metadata
        const metadata = await ImageProcessingService.getImageMetadata(file);

        // Optimize image for detection
        const optimized =
          await ImageProcessingService.optimizeForDetection(file);

        // Create a File object from the optimized blob
        const optimizedFile = new File([optimized.blob], file.name, {
          type: optimized.metadata.format,
        });

        // Detect watermarks
        const detectionResult =
          await WatermarkDetectionService.detectWatermarks(
            optimizedFile,
            options
          );

        // Merge overlapping regions
        const mergedRegions = WatermarkDetectionService.mergeOverlappingRegions(
          detectionResult.regions
        );

        return {
          fileName: file.name,
          fileSize: file.size,
          detectionResult: {
            ...detectionResult,
            regions: mergedRegions,
          },
          imageMetadata: metadata,
          optimizedMetadata: optimized.metadata,
        };
      }
    );

    // Separate successful and failed results
    const successful = results.filter((r) => r.result).map((r) => r.result);
    const failed = results
      .filter((r) => r.error)
      .map((r) => ({
        fileName: r.file.name,
        error: r.error,
      }));

    // Calculate summary statistics
    const totalRegions = successful.reduce(
      (sum, result) => sum + result.detectionResult.regions.length,
      0
    );

    const avgConfidence =
      successful.length > 0
        ? successful.reduce(
            (sum, result) => sum + result.detectionResult.confidence,
            0
          ) / successful.length
        : 0;

    const response = {
      summary: {
        totalFiles: files.length,
        successfulFiles: successful.length,
        failedFiles: failed.length,
        totalRegionsDetected: totalRegions,
        averageConfidence: avgConfidence,
        processingTime: successful.reduce(
          (sum, result) => sum + result.detectionResult.processingTime,
          0
        ),
      },
      results: successful,
      errors: failed,
    };

    return apiResponse.success(response);
  } catch (error) {
    console.error('Batch watermark detection error:', error);
    return apiResponse.error(
      'Failed to process batch watermark detection',
      500
    );
  }
}

export async function GET() {
  return apiResponse.error('Method not allowed', 405);
}
