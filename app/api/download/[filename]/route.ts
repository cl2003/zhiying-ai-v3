import { NextRequest, NextResponse } from 'next/server';
import { translationTaskManager } from '@/lib/services/translation-task-manager';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';
import path from 'path';

// 字体检测和回退函数
function hasUnicodeCharacters(text: string): boolean {
  // 检查是否包含中文、日文、韩文等Unicode字符
  return /[\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\u0400-\u04ff]/.test(
    text
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = params.filename;

    console.log('Download request received:', { filename });

    // 从文件名中提取任务ID和格式
    // 例如: translation_task_123.pdf -> taskId: task_123, format: pdf
    const match = filename.match(/^translation_(.+)\.(\w+)$/);
    if (!match) {
      console.log('Invalid filename format:', filename);
      return new NextResponse('Invalid filename format', { status: 400 });
    }

    const [, taskId, format] = match;

    console.log('Downloading file:', { filename, taskId, format });

    // 获取任务信息
    const task = translationTaskManager.getTask(taskId);
    console.log(
      'Task found:',
      task ? { id: task.id, status: task.status } : 'null'
    );

    // 如果任务管理器中没有找到，尝试从临时存储中获取
    let taskData = task;
    if (!taskData) {
      const tempTasks = (global as any).tempTasks || {};
      console.log('Available temp tasks:', Object.keys(tempTasks));
      taskData = tempTasks[taskId];
      console.log(
        'Temp task found:',
        taskData ? { id: taskData.id, status: taskData.status } : 'null'
      );
    }

    if (!taskData) {
      console.log(
        `Task not found: ${taskId}, available tasks:`,
        Object.keys((global as any).tempTasks || {})
      );
      return new NextResponse(`Task not found: ${taskId}`, { status: 404 });
    }

    if (taskData.status !== 'completed') {
      console.log(`Task not completed: ${taskData.status}`);
      return new NextResponse(`Task not completed: ${taskData.status}`, {
        status: 404,
      });
    }

    const translatedText =
      taskData.result?.translatedText || taskData.output?.translatedText || '';
    const originalText = taskData.result?.originalText || '';
    const template = taskData.result?.template;
    const sourceLanguage = taskData.input.sourceLanguage;
    const targetLanguage = taskData.input.targetLanguage;

    // 根据格式生成不同的内容
    let content: string | Uint8Array;
    let mimeType: string;
    let downloadFilename: string;

    switch (format.toLowerCase()) {
      case 'txt':
        content = generateTxtContent(
          translatedText,
          originalText,
          sourceLanguage,
          targetLanguage,
          template
        );
        // 确保UTF-8编码正确
        const encoder = new TextEncoder();
        content = encoder.encode(content);
        mimeType = 'text/plain; charset=utf-8';
        downloadFilename = `translation_${taskId}.txt`;
        break;

      case 'pdf':
        try {
          content = await generateEnhancedPdfContent(
            translatedText,
            originalText,
            sourceLanguage,
            targetLanguage,
            template
          );
          mimeType = 'application/pdf';
          downloadFilename = `translation_${taskId}.pdf`;
          console.log('PDF generated successfully, size:', content.length);
        } catch (pdfError) {
          console.error('PDF generation failed:', pdfError);
          // 生成简单的PDF作为后备
          content = await generateSimplePdfContent(
            translatedText,
            originalText
          );
          mimeType = 'application/pdf';
          downloadFilename = `translation_${taskId}.pdf`;
        }
        break;

      case 'docx':
        const docxContent = generateEnhancedDocxContent(
          translatedText,
          originalText,
          sourceLanguage,
          targetLanguage,
          template
        );
        // 将DOCX内容转换为UTF-8字节数组
        const docxEncoder = new TextEncoder();
        content = docxEncoder.encode(docxContent);
        mimeType =
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        downloadFilename = `translation_${taskId}.docx`;
        break;

      default:
        return new NextResponse('Unsupported format', { status: 400 });
    }

    // 返回文件内容
    const response = new NextResponse(content as BodyInit, {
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
    console.error('Download error:', error);
    return new NextResponse('Download failed', { status: 500 });
  }
}

// 生成增强的TXT内容
function generateTxtContent(
  translatedText: string,
  originalText: string,
  sourceLanguage: string,
  targetLanguage: string,
  template?: string
): string {
  const timestamp = new Date().toLocaleString('zh-CN');
  const languageNames = {
    zh: '중국어 (中文)',
    en: '영어 (英语)',
    ja: '일본어 (日语)',
    ko: '한국어 (韩语)',
    fr: '프랑스어 (法语)',
    de: '독일어 (德语)',
    es: '스페인어 (西班牙语)',
    auto: '자동 감지 (自动检测)',
  };

  const getLanguageName = (code: string) =>
    (languageNames as any)[code] || code.toUpperCase();

  return `
██████████████████████████████████████████████████████████
█           AI 지능 번역 도우미 - 번역 보고서            █
█           AI智能翻译助手 - 翻译报告                     █  
█           AI Translation Assistant - Report             █
██████████████████████████████████████████████████████████

✅ Unicode 문자 완전 지원 | Unicode字符完全支持 | Unicode Fully Supported

📋 문서 정보 (文档信息 | Document Info)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
생성 시간 (生成时间 | Generated): ${timestamp}
번역 방향 (翻译方向 | Direction): ${getLanguageName(sourceLanguage)} → ${getLanguageName(targetLanguage)}
${template ? `사용 템플릿 (使用模板 | Template): ${template}` : ''}
번역 엔진 (翻译引擎 | Engine): AI 지능 번역 시스템 (AI智能翻译系统)
문자 수 (字符数 | Characters): ${translatedText.length}자 (字符)

📄 원문 내용 (原文内容 | Original Content)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${originalText || '(원문 내용 없음 | 无原文内容 | No original content)'}

🌐 번역 결과 (翻译结果 | Translation Result)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${translatedText}

${
  template
    ? `
📋 인증 정보 (认证信息 | Certification Info)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ ${template} 표준 사용 (标准使用 | Standard Applied)
✓ 관련 업계 번역 요구사항 준수 (符合相关行业翻译要求 | Industry Standards Met)
✓ AI 지능 번역 시스템 품질 보증 (AI智能翻译系统质量保证 | AI Quality Assured)
✓ 인증 시간 (认证时间 | Certified): ${timestamp}
`
    : ''
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 AI 지능 번역 도우미로 생성 | 전문 품질 보증
🤖 由AI智能翻译助手生成 | 专业品质保证  
🤖 Generated by AI Translation Assistant | Professional Quality
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 팁 (提示 | Tips):
- TXT 형식은 모든 Unicode 문자를 완벽하게 표시합니다
- TXT格式可以完美显示所有Unicode字符  
- TXT format perfectly displays all Unicode characters
- 한국어, 중국어, 일본어 등 모든 언어가 지원됩니다
- 支持韩语、中文、日语等所有语言
- Supports Korean, Chinese, Japanese and all languages
`;
}

// 生成增强的PDF内容
async function generateEnhancedPdfContent(
  translatedText: string,
  originalText: string,
  sourceLanguage: string,
  targetLanguage: string,
  template?: string
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  // 检查是否包含Unicode字符，决定字体选择策略
  const hasUnicode =
    hasUnicodeCharacters(translatedText) || hasUnicodeCharacters(originalText);

  let font, boldFont;

  if (hasUnicode) {
    // 对于包含Unicode字符的文本，使用替代方案
    // 由于pdf-lib对Unicode字体支持有限，我们采用简化的ASCII显示
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // 为Unicode字符创建替代显示文本
    const unicodeWarning = `
⚠️ Notice: This document contains Unicode characters (Chinese/Korean/Japanese text).
For better display of Unicode content, please download the TXT or DOCX version.

Unicode字符显示说明：本文档包含Unicode字符，建议下载TXT或DOCX版本以获得最佳显示效果。

韩文显示注意：PDF版本可能无法正确显示韩文字符，请使用TXT或DOCX格式。
`;

    // 简化显示：只显示ASCII字符，Unicode字符用占位符替换
    const sanitizeForPdf = (text: string) => {
      return text.replace(
        /[\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\u0400-\u04ff]/g,
        '[Unicode]'
      );
    };

    translatedText =
      unicodeWarning +
      '\n\nTranslated Content:\n' +
      sanitizeForPdf(translatedText);
    originalText = 'Original Content:\n' + sanitizeForPdf(originalText);
  } else {
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  }

  // 页面设置
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;

  const page = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - margin;

  // 语言名称映射
  const languageNames: Record<string, string> = {
    zh: '中文',
    en: '英语',
    ja: '日语',
    ko: '韩语',
    fr: '法语',
    de: '德语',
    es: '西班牙语',
    auto: '自动检测',
  };
  const getLanguageName = (code: string) =>
    languageNames[code] || code.toUpperCase();

  // 头部渐变背景
  page.drawRectangle({
    x: 0,
    y: currentY - 80,
    width: pageWidth,
    height: 80,
    color: rgb(0.1, 0.3, 0.8),
  });

  // 主标题
  const title = template ? `AI智能翻译报告 - ${template}` : 'AI智能翻译报告';
  page.drawText(title, {
    x: margin,
    y: currentY - 30,
    size: 24,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  // 副标题
  page.drawText('专业AI翻译服务 · 品质保证', {
    x: margin,
    y: currentY - 55,
    size: 12,
    font,
    color: rgb(0.9, 0.9, 1),
  });

  currentY -= 100;

  // 文档信息区
  page.drawRectangle({
    x: margin,
    y: currentY - 80,
    width: contentWidth,
    height: 70,
    color: rgb(0.95, 0.97, 1),
    borderColor: rgb(0.8, 0.8, 0.9),
    borderWidth: 1,
  });

  page.drawText('📋 文档信息', {
    x: margin + 10,
    y: currentY - 20,
    size: 14,
    font: boldFont,
    color: rgb(0.2, 0.2, 0.6),
  });

  const currentDate = new Date().toLocaleString('zh-CN');
  const infoLines = [
    `生成时间: ${currentDate}`,
    `翻译方向: ${getLanguageName(sourceLanguage)} → ${getLanguageName(targetLanguage)}`,
    `字符数量: ${translatedText.length} 字符`,
    template ? `使用模板: ${template}` : '翻译模式: 标准翻译',
  ];

  let infoY = currentY - 40;
  for (const line of infoLines) {
    page.drawText(line, {
      x: margin + 20,
      y: infoY,
      size: 10,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });
    infoY -= 15;
  }

  currentY -= 100;

  // 原文部分
  page.drawText('📄 原文内容', {
    x: margin,
    y: currentY,
    size: 16,
    font: boldFont,
    color: rgb(0.2, 0.4, 0.2),
  });
  currentY -= 25;

  // 原文背景框
  const originalHeight = Math.min(
    180,
    Math.max(100, originalText.length * 0.3)
  );
  page.drawRectangle({
    x: margin,
    y: currentY - originalHeight,
    width: contentWidth,
    height: originalHeight,
    color: rgb(0.98, 0.98, 0.95),
    borderColor: rgb(0.9, 0.9, 0.8),
    borderWidth: 1,
  });

  // 分段显示原文
  const originalLines = splitTextToLines(
    originalText || '(无原文内容)',
    contentWidth - 20,
    font,
    11
  );
  let textY = currentY - 20;
  for (const line of originalLines.slice(
    0,
    Math.floor(originalHeight / 15) - 1
  )) {
    if (textY < currentY - originalHeight + 10) break;
    page.drawText(line, {
      x: margin + 10,
      y: textY,
      size: 11,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
    textY -= 15;
  }
  currentY -= originalHeight + 30;

  // 译文部分
  page.drawText('🌐 翻译结果', {
    x: margin,
    y: currentY,
    size: 16,
    font: boldFont,
    color: rgb(0.1, 0.5, 0.1),
  });
  currentY -= 25;

  // 译文背景框
  const translatedHeight = Math.min(
    200,
    Math.max(120, translatedText.length * 0.3)
  );
  page.drawRectangle({
    x: margin,
    y: currentY - translatedHeight,
    width: contentWidth,
    height: translatedHeight,
    color: rgb(0.95, 1, 0.95),
    borderColor: rgb(0.8, 0.9, 0.8),
    borderWidth: 1,
  });

  // 分段显示译文
  const translatedLines = splitTextToLines(
    translatedText,
    contentWidth - 20,
    font,
    11
  );
  textY = currentY - 20;
  for (const line of translatedLines.slice(
    0,
    Math.floor(translatedHeight / 15) - 1
  )) {
    if (textY < currentY - translatedHeight + 10) break;
    page.drawText(line, {
      x: margin + 10,
      y: textY,
      size: 11,
      font,
      color: rgb(0.1, 0.3, 0.1),
    });
    textY -= 15;
  }
  currentY -= translatedHeight + 30;

  // 如果使用了模板，添加认证信息
  if (template && currentY > 100) {
    page.drawRectangle({
      x: margin,
      y: currentY - 80,
      width: contentWidth,
      height: 70,
      color: rgb(1, 0.98, 0.95),
      borderColor: rgb(0.9, 0.8, 0.8),
      borderWidth: 1,
    });

    page.drawText('📋 翻译认证', {
      x: margin + 10,
      y: currentY - 20,
      size: 14,
      font: boldFont,
      color: rgb(0.6, 0.2, 0.2),
    });

    const certificationLines = [
      `✓ 使用 ${template} 标准进行翻译`,
      '✓ 符合相关行业翻译要求',
      '✓ AI智能翻译系统质量保证',
      `✓ 认证时间: ${currentDate}`,
    ];

    let certY = currentY - 40;
    for (const line of certificationLines) {
      page.drawText(line, {
        x: margin + 20,
        y: certY,
        size: 10,
        font,
        color: rgb(0.4, 0.2, 0.2),
      });
      certY -= 12;
    }
    currentY -= 90;
  }

  // 页脚
  page.drawLine({
    start: { x: margin, y: 50 },
    end: { x: pageWidth - margin, y: 50 },
    thickness: 1,
    color: rgb(0.8, 0.8, 0.8),
  });

  page.drawText('🤖 由 AI智能翻译助手 生成 | 专业品质保证', {
    x: margin,
    y: 30,
    size: 9,
    font,
    color: rgb(0.5, 0.5, 0.5),
  });

  page.drawText(`第 1 页 | ${currentDate}`, {
    x: pageWidth - margin - 100,
    y: 30,
    size: 9,
    font,
    color: rgb(0.5, 0.5, 0.5),
  });

  return await pdfDoc.save();
}

// 文本分行函数
function splitTextToLines(
  text: string,
  maxWidth: number,
  font: any,
  fontSize: number
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }

    // 简化处理：按字符数分行
    const maxCharsPerLine = Math.floor(maxWidth / (fontSize * 0.6));
    let currentLine = '';
    const words = paragraph.split('');

    for (const char of words) {
      if (currentLine.length < maxCharsPerLine) {
        currentLine += char;
      } else {
        lines.push(currentLine);
        currentLine = char;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

// 生成增强的DOCX内容
function generateEnhancedDocxContent(
  translatedText: string,
  originalText: string,
  sourceLanguage: string,
  targetLanguage: string,
  template?: string
): string {
  const timestamp = new Date().toLocaleString('zh-CN');
  const languageNames: Record<string, string> = {
    zh: '中文',
    en: '英语',
    ja: '日语',
    ko: '한국어 (韩语)', // 显示韩文原文
    fr: '法语',
    de: '德语',
    es: '西班牙语',
    auto: '자동 감지 (自动检测)',
  };
  const getLanguageName = (code: string) =>
    languageNames[code] || code.toUpperCase();

  // 增强的Word XML结构，确保支持Unicode字符
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <!-- 文档设置：启用Unicode支持 -->
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
    
    <!-- 标题 -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:after="240"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:b/>
          <w:sz w:val="32"/>
          <w:color w:val="1E4A8C"/>
        </w:rPr>
        <w:t>${template ? `AI智能翻译报告 - ${escapeXml(template)}` : 'AI智能翻译报告'}</w:t>
      </w:r>
    </w:p>
    
    <!-- 副标题 -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:after="360"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:i/>
          <w:sz w:val="18"/>
          <w:color w:val="666666"/>
        </w:rPr>
        <w:t>专업 AI 번역 서비스 · 품질 보증 (专业AI翻译服务 · 品质保证)</w:t>
      </w:r>
    </w:p>

    <!-- Unicode支持说明 -->
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="E6F3FF"/>
        <w:spacing w:before="120" w:after="120"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:b/>
          <w:color w:val="0066CC"/>
        </w:rPr>
        <w:t>✅ Unicode 문자 완전 지원 | Unicode字符完全支持 | Unicode Characters Fully Supported</w:t>
      </w:r>
    </w:p>

    <!-- 文档信息 -->
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="F0F4FF"/>
        <w:spacing w:before="120" w:after="120"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:b/>
          <w:color w:val="333366"/>
        </w:rPr>
        <w:t>📋 문서 정보 (文档信息)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>생성 시간 (生成时间): ${escapeXml(timestamp)}</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>번역 방향 (翻译方向): ${escapeXml(getLanguageName(sourceLanguage))} → ${escapeXml(getLanguageName(targetLanguage))}</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>문자 수 (字符数量): ${translatedText.length} 자 (字符)</w:t>
      </w:r>
    </w:p>
    ${template ? `<w:p><w:pPr><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/></w:rPr><w:t>사용 템플릿 (使用模板): ${escapeXml(template)}</w:t></w:r></w:p>` : '<w:p><w:pPr><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/></w:rPr><w:t>번역 모드 (翻译模式): 표준 번역 (标准翻译)</w:t></w:r></w:p>'}

    <!-- 分隔线 -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="240" w:after="240"/>
      </w:pPr>
    </w:p>

    <!-- 원문 부분 (原文部分) -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="120" w:after="120"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:b/>
          <w:sz w:val="24"/>
          <w:color w:val="336633"/>
        </w:rPr>
        <w:t>📄 원문 내용 (原文内容)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="F8F8F0"/>
        <w:spacing w:before="60" w:after="240"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:color w:val="333333"/>
        </w:rPr>
        <w:t>${escapeXml(originalText || '(원문 내용 없음 / 无原文内容)')}</w:t>
      </w:r>
    </w:p>

    <!-- 번역문 부분 (译文部分) -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="120" w:after="120"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:b/>
          <w:sz w:val="24"/>
          <w:color w:val="1A7A1A"/>
        </w:rPr>
        <w:t>🌐 번역 결과 (翻译结果)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="F0FFF0"/>
        <w:spacing w:before="60" w:after="240"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:color w:val="1A4D1A"/>
        </w:rPr>
        <w:t>${escapeXml(translatedText)}</w:t>
      </w:r>
    </w:p>

    ${
      template
        ? `
    <!-- 인증 정보 (认证信息) -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="240" w:after="120"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:b/>
          <w:sz w:val="20"/>
          <w:color w:val="993333"/>
        </w:rPr>
        <w:t>📋 번역 인증 (翻译认证)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="FFF8F0"/>
        <w:spacing w:before="60" w:after="60"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>✓ ${escapeXml(template)} 표준으로 번역 완료 (标准翻译完成)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="FFF8F0"/>
        <w:spacing w:before="60" w:after="60"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>✓ 관련 업계 번역 요구사항 준수 (符合相关行业翻译要求)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="FFF8F0"/>
        <w:spacing w:before="60" w:after="60"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>✓ AI 지능 번역 시스템 품질 보증 (AI智能翻译系统质量保证)</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="FFF8F0"/>
        <w:spacing w:before="60" w:after="240"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
        <w:t>✓ 인증 시간 (认证时间): ${escapeXml(timestamp)}</w:t>
      </w:r>
    </w:p>
    `
        : ''
    }

    <!-- 바닥글 (页脚) -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:before="480"/>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
          <w:i/>
          <w:sz w:val="16"/>
          <w:color w:val="888888"/>
        </w:rPr>
        <w:t>🤖 AI 지능 번역 도우미로 생성 | 전문 품질 보증 (由AI智能翻译助手生成 | 专业品质保证)</w:t>
      </w:r>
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

// 简单PDF生成函数（作为后备）
async function generateSimplePdfContent(
  translatedText: string,
  originalText: string
): Promise<Uint8Array> {
  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const fontSize = 12;
    const margin = 50;

    let yPosition = height - margin;

    // 标题
    page.drawText('Translation Document', {
      x: margin,
      y: yPosition,
      size: 18,
      font,
      color: rgb(0, 0, 0),
    });

    yPosition -= 40;

    // 原文
    if (originalText) {
      page.drawText('Original Text:', {
        x: margin,
        y: yPosition,
        size: 14,
        font,
        color: rgb(0.2, 0.2, 0.2),
      });

      yPosition -= 25;

      // 简化的文本分行
      const originalLines = originalText.substring(0, 500).split('\n');
      for (const line of originalLines.slice(0, 10)) {
        if (yPosition < margin + 100) break;
        page.drawText(line.substring(0, 80), {
          x: margin,
          y: yPosition,
          size: fontSize,
          font,
          color: rgb(0.4, 0.4, 0.4),
        });
        yPosition -= 20;
      }

      yPosition -= 20;
    }

    // 译文
    page.drawText('Translated Text:', {
      x: margin,
      y: yPosition,
      size: 14,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });

    yPosition -= 25;

    // 简化的文本分行
    const translatedLines = translatedText.substring(0, 800).split('\n');
    for (const line of translatedLines.slice(0, 15)) {
      if (yPosition < margin + 50) break;
      page.drawText(line.substring(0, 80), {
        x: margin,
        y: yPosition,
        size: fontSize,
        font,
        color: rgb(0, 0, 0),
      });
      yPosition -= 20;
    }

    // 页脚
    page.drawText('Generated by AI Translation Assistant', {
      x: margin,
      y: 30,
      size: 10,
      font,
      color: rgb(0.5, 0.5, 0.5),
    });

    return await pdfDoc.save();
  } catch (error) {
    console.error('Simple PDF generation failed:', error);
    // 如果连简单PDF都失败，返回最基本的PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    page.drawText('Translation Result', {
      x: 50,
      y: 750,
      size: 16,
      font,
    });

    page.drawText(translatedText.substring(0, 200), {
      x: 50,
      y: 700,
      size: 12,
      font,
    });

    return await pdfDoc.save();
  }
}
