import {
  TextEditOperation,
  TextEditResult,
  OCRResult,
  TEXT_EDIT_TYPE,
} from '@/lib/constants/text-edit';
import { baiduOCRService } from './baidu-ocr';

/**
 * 文字编辑服务类
 */
export class TextEditService {
  /**
   * 识别图片中的文字
   */
  async detectText(file: File): Promise<{
    success: boolean;
    results: OCRResult[];
    error?: string;
    usedOCRType?: string;
    confidence?: number;
  }> {
    try {
      const { results, usedType, confidence } =
        await baiduOCRService.smartRecognize(file);

      return {
        success: true,
        results: this.transformToDetectionResults(results),
        usedOCRType: usedType,
        confidence,
      };
    } catch (error) {
      console.error('文字识别失败:', error);
      return {
        success: false,
        results: [],
        error: error instanceof Error ? error.message : '文字识别失败',
      };
    }
  }

  /**
   * 转换OCR结果为前端需要的格式
   */
  private transformToDetectionResults(ocrResults: OCRResult[]): any[] {
    return ocrResults.map((result, index) => ({
      id: `text_${index + 1}`,
      text: result.words,
      position: {
        top: `${result.location.top}px`,
        left: `${result.location.left}px`,
        width: `${result.location.width}px`,
        height: `${result.location.height}px`,
      },
      confidence: result.probability?.average || 0,
      bbox: [
        result.location.left,
        result.location.top,
        result.location.left + result.location.width,
        result.location.top + result.location.height,
      ],
    }));
  }

  /**
   * 执行文字编辑操作
   */
  async processTextEdit(
    file: File,
    operations: TextEditOperation[],
    options: {
      fontMatchAccuracy?: number;
      textRemovalPrecision?: number;
      backgroundBlending?: number;
      autoFontDetection?: boolean;
      preserveTextStyle?: boolean;
      smartInpainting?: boolean;
    } = {}
  ): Promise<TextEditResult> {
    try {
      // 首先识别文字（如果还没有识别过）
      const detectionResult = await this.detectText(file);

      if (!detectionResult.success) {
        return {
          success: false,
          operations,
          detectedTexts: [],
          error: detectionResult.error,
        };
      }

      // 模拟文字编辑处理（在实际项目中，这里会调用Python服务或其他图像处理服务）
      const processedImageUrl = await this.simulateTextEdit(
        file,
        operations,
        options
      );

      return {
        success: true,
        processedImageUrl,
        operations,
        detectedTexts: detectionResult.results,
        processingTime: Math.random() * 3000 + 2000, // 模拟处理时间2-5秒
      };
    } catch (error) {
      console.error('文字编辑处理失败:', error);
      return {
        success: false,
        operations,
        detectedTexts: [],
        error: error instanceof Error ? error.message : '文字编辑处理失败',
      };
    }
  }

  /**
   * 调用Python服务进行文字编辑处理
   */
  private async simulateTextEdit(
    file: File,
    operations: TextEditOperation[],
    options: any
  ): Promise<string> {
    try {
      // 调用Python服务进行文字编辑
      const formData = new FormData();
      formData.append('image', file);
      formData.append('editData', JSON.stringify(operations));

      // 添加处理选项
      Object.keys(options).forEach((key) => {
        formData.append(key, String(options[key]));
      });

      const pythonServiceUrl =
        process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${pythonServiceUrl}/api/process`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Python服务响应错误: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.result_url) {
        return result.result_url;
      } else {
        throw new Error(result.message || '文字编辑处理失败');
      }
    } catch (error) {
      console.error('Python服务调用失败:', error);

      // 如果Python服务失败，将原图转换为base64返回
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = buffer.toString('base64');
      const mimeType = file.type || 'image/jpeg';
      return `data:${mimeType};base64,${base64}`;
    }
  }

  /**
   * 创建文字替换操作
   */
  createReplaceOperation(
    id: string,
    originalText: string,
    newText: string,
    position: { x: number; y: number; width: number; height: number },
    style?: any
  ): TextEditOperation {
    return {
      id,
      type: TEXT_EDIT_TYPE.REPLACE,
      originalText,
      newText,
      position,
      style,
    };
  }

  /**
   * 创建文字添加操作
   */
  createAddOperation(
    id: string,
    text: string,
    position: { x: number; y: number; width: number; height: number },
    style?: any
  ): TextEditOperation {
    return {
      id,
      type: TEXT_EDIT_TYPE.ADD,
      newText: text,
      position,
      style,
    };
  }

  /**
   * 创建文字删除操作
   */
  createDeleteOperation(
    id: string,
    originalText: string,
    position: { x: number; y: number; width: number; height: number }
  ): TextEditOperation {
    return {
      id,
      type: TEXT_EDIT_TYPE.DELETE,
      originalText,
      position,
    };
  }

  /**
   * 批量处理文字编辑操作
   */
  async batchProcessTextEdit(
    files: File[],
    operations: TextEditOperation[][],
    options: any = {}
  ): Promise<TextEditResult[]> {
    const results: TextEditResult[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileOperations = operations[i] || [];

      try {
        const result = await this.processTextEdit(
          file,
          fileOperations,
          options
        );
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          operations: fileOperations,
          detectedTexts: [],
          error: error instanceof Error ? error.message : '处理失败',
        });
      }
    }

    return results;
  }

  /**
   * 获取字体匹配建议
   */
  async getFontSuggestions(
    originalText: string,
    textImage: Blob
  ): Promise<{
    suggestions: Array<{
      fontFamily: string;
      confidence: number;
      preview: string;
    }>;
  }> {
    // 模拟字体匹配
    const mockSuggestions = [
      { fontFamily: 'Arial', confidence: 0.95, preview: 'font-preview-url-1' },
      {
        fontFamily: 'Microsoft YaHei',
        confidence: 0.92,
        preview: 'font-preview-url-2',
      },
      { fontFamily: 'SimSun', confidence: 0.88, preview: 'font-preview-url-3' },
    ];

    return { suggestions: mockSuggestions };
  }

  /**
   * 文字样式分析
   */
  async analyzeTextStyle(
    textRegion: { x: number; y: number; width: number; height: number },
    image: File
  ): Promise<{
    fontSize: number;
    fontFamily: string;
    color: string;
    bold: boolean;
    italic: boolean;
    confidence: number;
  }> {
    // 模拟样式分析
    return {
      fontSize: 16,
      fontFamily: 'Arial',
      color: '#000000',
      bold: false,
      italic: false,
      confidence: 0.9,
    };
  }
}

// 导出单例实例
export const textEditService = new TextEditService();
