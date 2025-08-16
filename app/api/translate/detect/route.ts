import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // 解析请求体
    const body = await request.json();

    // 验证请求参数
    if (!body.text || typeof body.text !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: 'Text is required and must be a string',
          code: 'INVALID_REQUEST',
        },
        { status: 400 }
      );
    }

    // 模拟语言检测
    await new Promise((resolve) => setTimeout(resolve, 200));

    // 简单的语言检测逻辑
    const text = body.text;
    let detectedLanguage = 'en';
    let confidence = 0.9;

    // 检测中文
    if (/[\u4e00-\u9fff]/.test(text)) {
      detectedLanguage = 'zh-CN';
      confidence = 0.95;
    }
    // 检测日文
    else if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) {
      detectedLanguage = 'ja';
      confidence = 0.92;
    }
    // 检测韩文
    else if (/[\uac00-\ud7af]/.test(text)) {
      detectedLanguage = 'ko';
      confidence = 0.9;
    }

    return NextResponse.json({
      success: true,
      data: {
        detectedLanguage,
        confidence,
        alternatives: [{ language: detectedLanguage, confidence }],
      },
    });
  } catch (error) {
    console.error('Language detection error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Language detection failed',
        code: 'DETECTION_ERROR',
      },
      { status: 500 }
    );
  }
}
