/**
 * Text Watermark Removal API Route
 * Handles OCR-based text watermark removal using Python algorithms
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const textRegionSchema = z.object({
  id: z.string(),
  x: z.number().min(0),
  y: z.number().min(0),
  width: z.number().min(1),
  height: z.number().min(1),
  confidence: z.number().min(0).max(1),
  text: z.string(),
  type: z.literal('text'),
});

const removeTextRequestSchema = z.object({
  regions: z.array(textRegionSchema).min(1),
  method: z
    .enum(['inpainting', 'patch_match', 'cv2_inpaint', 'lama'])
    .optional()
    .default('inpainting'),
  preserveBackground: z.boolean().optional().default(true),
  iterations: z.number().min(1).max(3).optional().default(1),
});

export async function POST(request: NextRequest) {
  try {
    console.log('API: Received text watermark removal request');

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const requestDataJson = formData.get('requestData') as string;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: '未提供图片文件',
          code: 'NO_FILE',
        },
        { status: 400 }
      );
    }

    if (!requestDataJson) {
      return NextResponse.json(
        {
          success: false,
          error: '未提供请求参数',
          code: 'NO_REQUEST_DATA',
        },
        { status: 400 }
      );
    }

    // Parse and validate request data
    let requestData;
    try {
      requestData = JSON.parse(requestDataJson);
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: '请求参数格式错误',
          code: 'INVALID_JSON',
        },
        { status: 400 }
      );
    }

    // Validate request data
    const validationResult = removeTextRequestSchema.safeParse(requestData);
    if (!validationResult.success) {
      console.error('API: Validation errors:', validationResult.error.issues);
      return NextResponse.json(
        {
          success: false,
          error: '请求参数验证失败',
          details: validationResult.error.issues,
          code: 'VALIDATION_ERROR',
        },
        { status: 400 }
      );
    }

    const { regions, method, preserveBackground, iterations } =
      validationResult.data;

    console.log('API: Processing request:', {
      fileName: file.name,
      fileSize: file.size,
      regionsCount: regions.length,
      method,
      preserveBackground,
      iterations,
    });

    try {
      // Convert file to buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Call text edit API for text removal
      const textEditFormData = new FormData();
      const blob = new Blob([buffer], { type: file.type });
      textEditFormData.append('file', blob, file.name);

      // Convert regions to text edit format
      const textEditData = {
        text_boxes: regions.map((region) => ({
          id: region.id,
          text: region.text,
          location: {
            left: region.x,
            top: region.y,
            width: region.width,
            height: region.height,
          },
          confidence: region.confidence * 100,
          operation: 'remove', // 标记为删除操作
        })),
        method: method,
        preserve_background: preserveBackground,
        iterations: iterations,
      };

      textEditFormData.append('edit_data', JSON.stringify(textEditData));

      // Call the text edit API
      const textEditApiUrl =
        'http://localhost:8001/api/text-edit/remove-watermark';
      const response = await fetch(textEditApiUrl, {
        method: 'POST',
        body: textEditFormData,
      });

      if (!response.ok) {
        throw new Error(`文字处理API返回错误: ${response.status}`);
      }

      const result = await response.json();
      console.log('API: Python API响应:', {
        success: result.success,
        hasProcessedImageUrl: !!result.processed_image_url,
        processedImageUrlType: typeof result.processed_image_url,
        processedImageUrlLength: result.processed_image_url?.length,
        processedImageUrlPrefix: result.processed_image_url?.substring(0, 50),
        message: result.message,
      });

      if (result.success && result.processed_image_url) {
        console.log('API: Text removal successful');
        return NextResponse.json({
          success: true,
          data: {
            processedImageUrl: result.processed_image_url,
            originalImageUrl: result.original_image_url,
            processingDetails: {
              method: method,
              regionsProcessed: regions.length,
              preserveBackground: preserveBackground,
              iterations: iterations,
            },
            message: `成功去除 ${regions.length} 个文字水印区域`,
          },
        });
      } else {
        throw new Error(result.error || '文字处理失败');
      }
    } catch (error) {
      console.error('API: Error calling text edit service:', error);

      // 不再使用fallback mock响应，直接抛出错误
      throw new Error(
        `文字处理服务调用失败: ${error instanceof Error ? error.message : '未知错误'}`
      );
    }
  } catch (error) {
    console.error('API: Unexpected error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '服务器内部错误',
        details: error instanceof Error ? error.message : '未知错误',
        code: 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Text Watermark Removal API is running',
    version: '1.0.0',
    endpoints: {
      POST: 'Remove text watermarks from images using OCR detection',
    },
    supportedMethods: ['inpainting', 'patch_match', 'cv2_inpaint', 'lama'],
  });
}
