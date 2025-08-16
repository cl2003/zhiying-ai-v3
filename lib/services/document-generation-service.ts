import jsPDF from 'jspdf';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from 'docx';

export interface DocumentGenerationRequest {
  title?: string;
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  metadata?: {
    confidence?: number;
    processingTime?: number;
    wordCount?: number;
    characterCount?: number;
    service?: string;
    fileName?: string;
  };
}

export class DocumentGenerationService {
  private static instance: DocumentGenerationService;

  private constructor() {}

  public static getInstance(): DocumentGenerationService {
    if (!DocumentGenerationService.instance) {
      DocumentGenerationService.instance = new DocumentGenerationService();
    }
    return DocumentGenerationService.instance;
  }

  /**
   * 生成PDF文档
   */
  public async generatePDF(
    request: DocumentGenerationRequest
  ): Promise<Buffer> {
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // 设置字体（支持中文）
      // 注意：jsPDF默认不支持中文，需要添加字体文件
      // 这里使用默认字体，实际应用中需要添加中文字体支持

      let yPosition = 20;
      const lineHeight = 8;
      const marginLeft = 20;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const maxWidth = pageWidth - 40;

      // 标题
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('智影AI助手 - 翻译结果', marginLeft, yPosition);
      yPosition += lineHeight * 2;

      // 分隔线
      pdf.setLineWidth(0.5);
      pdf.line(marginLeft, yPosition, pageWidth - marginLeft, yPosition);
      yPosition += lineHeight;

      // 元数据
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');

      const timestamp = new Date().toLocaleString('zh-CN');
      pdf.text(`生成时间: ${timestamp}`, marginLeft, yPosition);
      yPosition += lineHeight;

      pdf.text(
        `翻译方向: ${request.sourceLanguage} → ${request.targetLanguage}`,
        marginLeft,
        yPosition
      );
      yPosition += lineHeight;

      if (request.metadata?.service) {
        pdf.text(
          `翻译服务: ${request.metadata.service}`,
          marginLeft,
          yPosition
        );
        yPosition += lineHeight;
      }

      if (request.metadata?.confidence) {
        pdf.text(
          `置信度: ${Math.round(request.metadata.confidence * 100)}%`,
          marginLeft,
          yPosition
        );
        yPosition += lineHeight;
      }

      yPosition += lineHeight;

      // 原文内容
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('原文内容:', marginLeft, yPosition);
      yPosition += lineHeight;

      pdf.setFont('helvetica', 'normal');
      const originalLines = this.splitTextToLines(
        pdf,
        request.originalText || '(无原文内容)',
        maxWidth
      );
      for (const line of originalLines) {
        if (yPosition > 280) {
          // 换页
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(line, marginLeft, yPosition);
        yPosition += lineHeight;
      }

      yPosition += lineHeight;

      // 翻译结果
      pdf.setFont('helvetica', 'bold');
      pdf.text('翻译结果:', marginLeft, yPosition);
      yPosition += lineHeight;

      pdf.setFont('helvetica', 'normal');
      const translatedLines = this.splitTextToLines(
        pdf,
        request.translatedText,
        maxWidth
      );
      for (const line of translatedLines) {
        if (yPosition > 280) {
          // 换页
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(line, marginLeft, yPosition);
        yPosition += lineHeight;
      }

      // 页脚
      const pageCount = (pdf as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.text(
          `智影AI助手 - 第 ${i} 页，共 ${pageCount} 页`,
          marginLeft,
          pdf.internal.pageSize.getHeight() - 10
        );
      }

      // 返回PDF Buffer
      const pdfOutput = pdf.output('arraybuffer');
      return Buffer.from(pdfOutput);
    } catch (error) {
      console.error('PDF generation failed:', error);
      throw new Error('Failed to generate PDF document');
    }
  }

  /**
   * 生成Word文档
   */
  public async generateWord(
    request: DocumentGenerationRequest
  ): Promise<Buffer> {
    try {
      const timestamp = new Date().toLocaleString('zh-CN');

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: [
              // 标题
              new Paragraph({
                children: [
                  new TextRun({
                    text: '智影AI助手 - 翻译结果',
                    bold: true,
                    size: 32, // 16pt
                  }),
                ],
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
                spacing: {
                  after: 400,
                },
              }),

              // 元数据信息
              new Paragraph({
                children: [
                  new TextRun({
                    text: `生成时间: ${timestamp}`,
                    size: 20, // 10pt
                  }),
                ],
                spacing: { after: 200 },
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: `翻译方向: ${request.sourceLanguage} → ${request.targetLanguage}`,
                    size: 20,
                  }),
                ],
                spacing: { after: 200 },
              }),

              ...(request.metadata?.service
                ? [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: `翻译服务: ${request.metadata.service}`,
                          size: 20,
                        }),
                      ],
                      spacing: { after: 200 },
                    }),
                  ]
                : []),

              ...(request.metadata?.confidence
                ? [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: `置信度: ${Math.round(request.metadata.confidence * 100)}%`,
                          size: 20,
                        }),
                      ],
                      spacing: { after: 400 },
                    }),
                  ]
                : []),

              // 原文标题
              new Paragraph({
                children: [
                  new TextRun({
                    text: '原文内容',
                    bold: true,
                    size: 28, // 14pt
                  }),
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
              }),

              // 原文内容
              new Paragraph({
                children: [
                  new TextRun({
                    text: request.originalText || '(无原文内容)',
                    size: 24, // 12pt
                  }),
                ],
                spacing: { after: 400 },
              }),

              // 翻译结果标题
              new Paragraph({
                children: [
                  new TextRun({
                    text: '翻译结果',
                    bold: true,
                    size: 28,
                  }),
                ],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
              }),

              // 翻译结果内容
              new Paragraph({
                children: [
                  new TextRun({
                    text: request.translatedText,
                    size: 24,
                  }),
                ],
                spacing: { after: 400 },
              }),

              // 页脚信息
              new Paragraph({
                children: [
                  new TextRun({
                    text: '感谢使用智影AI助手！',
                    italics: true,
                    size: 18, // 9pt
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 800 },
              }),
            ],
          },
        ],
        styles: {
          paragraphStyles: [
            {
              id: 'Normal',
              name: 'Normal',
              basedOn: 'Normal',
              next: 'Normal',
              quickFormat: true,
              run: {
                font: 'Microsoft YaHei', // 使用微软雅黑字体支持中文
                size: 24,
              },
              paragraph: {
                spacing: {
                  line: 360, // 1.5倍行距
                },
              },
            },
          ],
        },
      });

      // 生成Word文档Buffer
      const buffer = await Packer.toBuffer(doc);
      return buffer;
    } catch (error) {
      console.error('Word generation failed:', error);
      throw new Error('Failed to generate Word document');
    }
  }

  /**
   * 生成纯文本格式
   */
  public generateText(request: DocumentGenerationRequest): string {
    const timestamp = new Date().toLocaleString('zh-CN');

    const content = `智影AI助手 - 翻译结果
生成时间: ${timestamp}
翻译方向: ${request.sourceLanguage} → ${request.targetLanguage}
${request.metadata?.service ? `翻译服务: ${request.metadata.service}` : ''}
${request.metadata?.confidence ? `置信度: ${Math.round(request.metadata.confidence * 100)}%` : ''}

${'='.repeat(60)}

原文内容:
${request.originalText || '(无原文内容)'}

翻译结果:
${request.translatedText}

${'='.repeat(60)}

感谢使用智影AI助手！

统计信息:
- 原文字符数: ${request.originalText?.length || 0}
- 译文字符数: ${request.translatedText.length}
- 处理时间: ${request.metadata?.processingTime || 0}ms
- 翻译置信度: ${request.metadata?.confidence ? Math.round(request.metadata.confidence * 100) + '%' : 'N/A'}
`;

    return content;
  }

  /**
   * 将文本分割为适合PDF的行
   */
  private splitTextToLines(
    pdf: jsPDF,
    text: string,
    maxWidth: number
  ): string[] {
    const lines: string[] = [];
    const paragraphs = text.split('\n');

    for (const paragraph of paragraphs) {
      if (paragraph.trim() === '') {
        lines.push('');
        continue;
      }

      const words = paragraph.split(' ');
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const textWidth = pdf.getTextWidth(testLine);

        if (textWidth > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        lines.push(currentLine);
      }
    }

    return lines;
  }

  /**
   * 生成多种格式的文档
   */
  public async generateDocuments(request: DocumentGenerationRequest): Promise<
    Array<{
      type: 'pdf' | 'docx' | 'txt';
      filename: string;
      taskId: string;
      downloadUrl: string;
    }>
  > {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const baseFilename = request.metadata?.fileName || 'translation';
    const results = [];

    // 生成PDF
    try {
      const pdfBuffer = await this.generatePDF(request);
      const pdfFilename = `${baseFilename}_translated_${timestamp}.pdf`;
      const pdfTaskId = `pdf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // 这里应该保存文件到临时存储，暂时返回task ID
      results.push({
        type: 'pdf' as const,
        filename: pdfFilename,
        taskId: pdfTaskId,
        downloadUrl: `/api/download?taskId=${encodeURIComponent(pdfTaskId)}&type=pdf`,
      });
    } catch (error) {
      console.error('PDF generation failed:', error);
    }

    // 生成Word文档
    try {
      const docxBuffer = await this.generateWord(request);
      const docxFilename = `${baseFilename}_translated_${timestamp}.docx`;
      const docxTaskId = `docx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      results.push({
        type: 'docx' as const,
        filename: docxFilename,
        taskId: docxTaskId,
        downloadUrl: `/api/download?taskId=${encodeURIComponent(docxTaskId)}&type=docx`,
      });
    } catch (error) {
      console.error('Word generation failed:', error);
    }

    // 生成TXT文件
    try {
      const txtContent = `原文 (${request.sourceLanguage}):\n${request.originalText}\n\n翻译结果 (${request.targetLanguage}):\n${request.translatedText}`;
      const txtFilename = `${baseFilename}_translated_${timestamp}.txt`;
      const txtTaskId = `txt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      results.push({
        type: 'txt' as const,
        filename: txtFilename,
        taskId: txtTaskId,
        downloadUrl: `/api/download?taskId=${encodeURIComponent(txtTaskId)}&type=txt`,
      });
    } catch (error) {
      console.error('TXT generation failed:', error);
    }

    return results;
  }
}

// 导出单例实例
export const documentGenerationService =
  DocumentGenerationService.getInstance();
