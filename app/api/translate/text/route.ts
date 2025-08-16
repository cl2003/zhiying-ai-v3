import { NextRequest, NextResponse } from 'next/server';
import { translationService } from '@/lib/services/translation-service';

export async function POST(request: NextRequest) {
  try {
    // 解析请求体
    const body = await request.json();
    const { text, sourceLanguage, targetLanguage, service } = body;

    if (!text) {
      return NextResponse.json(
        {
          success: false,
          error: 'Text is required',
          code: 'MISSING_TEXT',
        },
        { status: 400 }
      );
    }

    console.log('Translating text:', {
      text,
      sourceLanguage,
      targetLanguage,
      service,
    });

    // 使用高级翻译服务
    const result = await translationService.translate({
      text,
      sourceLanguage: sourceLanguage === 'auto' ? 'auto' : sourceLanguage,
      targetLanguage,
      service: service as 'google' | 'deepl' | 'baidu' | undefined,
    });

    console.log('Translation result:', result);

    // 返回翻译结果
    return NextResponse.json({
      success: true,
      data: {
        translatedText: result.translatedText,
        detectedLanguage: result.detectedLanguage || sourceLanguage,
        confidence: result.confidence,
        service: result.service,
        metadata: result.metadata,
      },
    });
  } catch (error) {
    console.error('Text translation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Translation failed',
        code: 'TRANSLATION_ERROR',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
