import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // 解析请求体
    const body = await request.json();

    // 验证请求参数
    if (!body.originalText || !body.translatedText) {
      return NextResponse.json(
        {
          success: false,
          error: 'Original text and translated text are required',
          code: 'INVALID_REQUEST',
        },
        { status: 400 }
      );
    }

    // 模拟质量评估
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 简单的质量评估逻辑
    const originalLength = body.originalText.length;
    const translatedLength = body.translatedText.length;
    const lengthRatio = translatedLength / originalLength;

    // 基于长度比例计算质量分数
    let confidence = 0.9;
    let accuracy = 0.85;
    const fluency = 0.88;

    // 调整分数
    if (lengthRatio > 0.5 && lengthRatio < 2.0) {
      confidence += 0.05;
      accuracy += 0.05;
    }

    return NextResponse.json({
      success: true,
      data: {
        overall: {
          confidence: Math.min(confidence, 1.0),
          accuracy: Math.min(accuracy, 1.0),
          fluency: Math.min(fluency, 1.0),
        },
        details: {
          lengthRatio,
          wordCount: body.originalText.split(/\s+/).length,
          characterCount: originalLength,
        },
        suggestions: ['翻译质量良好', '建议检查专业术语的准确性'],
      },
    });
  } catch (error) {
    console.error('Quality assessment error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Quality assessment failed',
        code: 'ASSESSMENT_ERROR',
      },
      { status: 500 }
    );
  }
}
