import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

interface TranslationData {
  translatedText: string;
  extractedText?: string;
  sourceLanguage: string;
  targetLanguage: string;
  confidence?: number;
  service?: string;
  template?: string;
  isEdited?: boolean;
  editedAt?: string;
  downloadOptions?: {
    keepOriginalFormat: boolean;
    useOfficialTemplate: boolean;
    addCertificationStamp: boolean;
  };
}

interface RequestBody {
  translationData: TranslationData;
  format: string;
  originalFileName: string;
}

// 语言代码到名称的映射（使用英文避免编码问题）
const getLanguageName = (code: string | undefined): string => {
  if (!code) return 'Unknown';

  const languageNames: Record<string, string> = {
    auto: 'Auto Detect',
    zh: 'Chinese',
    'zh-CN': 'Simplified Chinese',
    'zh-TW': 'Traditional Chinese',
    en: 'English',
    ja: 'Japanese',
    ko: 'Korean',
    fr: 'French',
    de: 'German',
    es: 'Spanish',
    ru: 'Russian',
    ar: 'Arabic',
    th: 'Thai',
  };
  return languageNames[code] || code.toUpperCase();
};

// 生成PDF内容
async function generatePDF(data: TranslationData): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.276, 841.89]); // A4 size
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();
  let yPosition = height - 50;

  // 辅助函数：将文本转换为ASCII兼容格式
  const toAsciiCompatible = (text: string): string => {
    // 将中文和其他非ASCII字符转换为拼音或英文描述
    return (
      text
        .replace(/智影AI翻译文档/g, 'ZhiYing AI Translation Document')
        .replace(/翻译服务/g, 'Translation Service')
        .replace(/语言方向/g, 'Language Direction')
        .replace(/翻译准确度/g, 'Translation Accuracy')
        .replace(/此文档已被编辑/g, 'This document has been edited')
        .replace(/原文内容/g, 'Original Content')
        .replace(/翻译结果/g, 'Translation Result')
        .replace(/官方认证翻译/g, 'Official Certified Translation')
        .replace(/简体中文/g, 'Simplified Chinese')
        .replace(/繁体中文/g, 'Traditional Chinese')
        .replace(/自动检测/g, 'Auto Detect')
        .replace(/中文/g, 'Chinese')
        .replace(/英语/g, 'English')
        .replace(/日语/g, 'Japanese')
        .replace(/韩语/g, 'Korean')
        .replace(/法语/g, 'French')
        .replace(/德语/g, 'German')
        .replace(/西班牙语/g, 'Spanish')
        .replace(/俄语/g, 'Russian')
        .replace(/阿拉伯语/g, 'Arabic')
        .replace(/泰语/g, 'Thai')
        // 将剩余的非ASCII字符替换为问号或移除
        .replace(/[^\x00-\x7F]/g, '?')
    );
  };

  // 标题
  page.drawText('ZhiYing AI Translation Document', {
    x: 50,
    y: yPosition,
    size: 20,
    font: boldFont,
    color: rgb(0.2, 0.2, 0.8),
  });
  yPosition -= 40;

  // 翻译信息
  page.drawText(`Translation Service: ${data.service || 'ZhiYing AI'}`, {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0.4, 0.4, 0.4),
  });
  yPosition -= 20;

  page.drawText(
    `Language Direction: ${getLanguageName(data.sourceLanguage)} -> ${getLanguageName(data.targetLanguage)}`,
    {
      x: 50,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0.4, 0.4, 0.4),
    }
  );
  yPosition -= 20;

  if (data.confidence) {
    page.drawText(
      `Translation Accuracy: ${Math.round(data.confidence * 100)}%`,
      {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: rgb(0.4, 0.4, 0.4),
      }
    );
    yPosition -= 20;
  }

  if (data.isEdited) {
    page.drawText(
      `* This document has been edited (${new Date(data.editedAt || Date.now()).toLocaleString()})`,
      {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: rgb(0.8, 0.4, 0.2),
      }
    );
    yPosition -= 30;
  } else {
    yPosition -= 10;
  }

  // 分隔线
  page.drawLine({
    start: { x: 50, y: yPosition },
    end: { x: width - 50, y: yPosition },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  });
  yPosition -= 30;

  // 原文部分（如果有）
  if (data.extractedText) {
    page.drawText('Original Content', {
      x: 50,
      y: yPosition,
      size: 14,
      font: boldFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    yPosition -= 25;

    // 原文内容 - 转换为ASCII兼容格式
    const originalLines = data.extractedText.split('\n');
    for (const line of originalLines.slice(0, 8)) {
      // 限制行数
      if (yPosition < 100) break;
      const asciiLine = toAsciiCompatible(line).substring(0, 80);
      if (asciiLine.trim()) {
        page.drawText(asciiLine, {
          x: 60,
          y: yPosition,
          size: 10,
          font: font,
          color: rgb(0.3, 0.3, 0.3),
        });
      }
      yPosition -= 15;
    }
    yPosition -= 20;
  }

  // 译文部分标题
  page.drawText('Translation Result', {
    x: 50,
    y: yPosition,
    size: 14,
    font: boldFont,
    color: rgb(0.2, 0.2, 0.2),
  });
  yPosition -= 25;

  // 翻译内容 - 转换为ASCII兼容格式
  const translatedLines = data.translatedText.split('\n');
  let currentPage = page;

  for (const line of translatedLines) {
    if (yPosition < 50) {
      // 如果空间不够，添加新页面
      currentPage = pdfDoc.addPage([595.276, 841.89]);
      yPosition = height - 50;
    }

    const asciiLine = toAsciiCompatible(line).substring(0, 80);
    if (asciiLine.trim()) {
      currentPage.drawText(asciiLine, {
        x: 60,
        y: yPosition,
        size: 11,
        font: font,
        color: rgb(0.1, 0.1, 0.1),
      });
    }
    yPosition -= 15;
  }

  // 添加认证印章（如果启用）
  if (data.downloadOptions?.addCertificationStamp) {
    page.drawText('* Official Certified Translation', {
      x: width - 250,
      y: 50,
      size: 12,
      font: boldFont,
      color: rgb(0.8, 0.2, 0.2),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// 生成文本文件
function generateText(data: TranslationData): string {
  let content = '';

  // 文件头信息
  content += '=== ZhiYing AI Translation Document ===\n\n';
  content += `Translation Service: ${data.service || 'ZhiYing AI'}\n`;
  content += `Language Direction: ${getLanguageName(data.sourceLanguage)} -> ${getLanguageName(data.targetLanguage)}\n`;
  if (data.confidence) {
    content += `Translation Accuracy: ${Math.round(data.confidence * 100)}%\n`;
  }
  if (data.isEdited) {
    content += `* This document has been edited (${new Date(data.editedAt || Date.now()).toLocaleString()})\n`;
  }
  content += `Generated Time: ${new Date().toLocaleString()}\n\n`;

  content += '=== Translation Result ===\n\n';
  content += data.translatedText;

  if (data.extractedText) {
    content += '\n\n=== Original Content ===\n\n';
    content += data.extractedText;
  }

  return content;
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json();
    const { translationData, format, originalFileName } = body;

    if (!translationData || !translationData.translatedText) {
      return NextResponse.json(
        { success: false, error: 'Translation data is required' },
        { status: 400 }
      );
    }

    console.log('Generating download file:', {
      format,
      originalFileName,
      isEdited: translationData.isEdited,
      hasOptions: !!translationData.downloadOptions,
    });

    // 生成唯一的文件ID
    const fileId = `edited_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    let fileBuffer: Buffer;
    let mimeType: string;
    let fileExtension: string;

    if (format === 'pdf') {
      fileBuffer = await generatePDF(translationData);
      mimeType = 'application/pdf';
      fileExtension = 'pdf';
    } else if (format === 'txt') {
      const textContent = generateText(translationData);
      fileBuffer = Buffer.from(textContent, 'utf-8');
      mimeType = 'text/plain';
      fileExtension = 'txt';
    } else if (format === 'docx') {
      // 对于DOCX，我们先生成文本格式
      const textContent = generateText(translationData);
      fileBuffer = Buffer.from(textContent, 'utf-8');
      mimeType =
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      fileExtension = 'docx';
    } else {
      return NextResponse.json(
        { success: false, error: `Unsupported format: ${format}` },
        { status: 400 }
      );
    }

    // 生成下载URL - 直接返回文件数据作为blob URL
    const base64Data = fileBuffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64Data}`;

    return NextResponse.json({
      success: true,
      downloadUrl: dataUrl,
      fileId: fileId,
      fileName: `${originalFileName}_translated_edited.${fileExtension}`,
      fileSize: fileBuffer.length,
    });
  } catch (error) {
    console.error('Download generation failed:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}
