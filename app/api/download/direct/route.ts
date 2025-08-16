import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const taskId = searchParams.get('taskId');
    const format = searchParams.get('format');
    const translatedText = searchParams.get('translatedText');
    const originalText = searchParams.get('originalText') || '';
    const sourceLanguage = searchParams.get('sourceLanguage') || '';
    const targetLanguage = searchParams.get('targetLanguage') || '';

    console.log('Direct download request:', {
      taskId,
      format,
      hasTranslatedText: !!translatedText,
    });

    if (!taskId || !format || !translatedText) {
      return new NextResponse('Missing required parameters', { status: 400 });
    }

    // 根据格式生成不同的内容
    let content: string;
    let mimeType: string;
    let downloadFilename: string;

    switch (format.toLowerCase()) {
      case 'txt':
        content = generateTxtContent(
          translatedText,
          originalText,
          sourceLanguage,
          targetLanguage
        );
        mimeType = 'text/plain; charset=utf-8';
        downloadFilename = `translation_${taskId}.txt`;
        break;

      case 'pdf':
        content = generateSimplePdfContent(
          translatedText,
          originalText,
          sourceLanguage,
          targetLanguage
        );
        mimeType = 'application/pdf';
        downloadFilename = `translation_${taskId}.pdf`;
        break;

      case 'docx':
        content = generateSimpleDocxContent(
          translatedText,
          originalText,
          sourceLanguage,
          targetLanguage
        );
        mimeType =
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        downloadFilename = `translation_${taskId}.docx`;
        break;

      default:
        return new NextResponse('Unsupported format', { status: 400 });
    }

    // 返回文件内容
    const response = new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${downloadFilename}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    });

    return response;
  } catch (error) {
    console.error('Direct download error:', error);
    return new NextResponse('Download failed', { status: 500 });
  }
}

// 生成TXT内容
function generateTxtContent(
  translatedText: string,
  originalText: string,
  sourceLanguage: string,
  targetLanguage: string
): string {
  const timestamp = new Date().toLocaleString('zh-CN');

  return `智影AI助手 - 翻译结果
生成时间: ${timestamp}
翻译方向: ${sourceLanguage} → ${targetLanguage}

${'='.repeat(50)}

原文内容:
${originalText || '(无原文内容)'}

翻译结果:
${translatedText}

${'='.repeat(50)}

感谢使用智影AI助手！
`;
}

// 生成简单的PDF内容
function generateSimplePdfContent(
  translatedText: string,
  originalText: string,
  sourceLanguage: string,
  targetLanguage: string
): string {
  const timestamp = new Date().toLocaleString('zh-CN');
  const content = `智影AI助手 - 翻译结果

生成时间: ${timestamp}
翻译方向: ${sourceLanguage} → ${targetLanguage}

原文内容:
${originalText || '(无原文内容)'}

翻译结果:
${translatedText}

感谢使用智影AI助手！`;

  // 简化的PDF结构 - 注意：这只是一个简单的文本文件，实际PDF需要更复杂的结构
  return content;
}

// 生成简单的Word文档内容
function generateSimpleDocxContent(
  translatedText: string,
  originalText: string,
  sourceLanguage: string,
  targetLanguage: string
): string {
  const timestamp = new Date().toLocaleString('zh-CN');

  // 简化的Word XML结构
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr><w:jc w:val="center"/></w:pPr>
      <w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>智影AI助手 - 翻译结果</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>生成时间: ${escapeXml(timestamp)}</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>翻译方向: ${escapeXml(sourceLanguage)} → ${escapeXml(targetLanguage)}</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:b/></w:rPr><w:t>原文内容:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>${escapeXml(originalText || '(无原文内容)')}</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:b/></w:rPr><w:t>翻译结果:</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>${escapeXml(translatedText)}</w:t></w:r>
    </w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    <w:p>
      <w:r><w:rPr><w:i/></w:rPr><w:t>感谢使用智影AI助手！</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`;
}

// XML转义函数
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
