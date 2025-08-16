import {
  BAIDU_OCR_CONFIG,
  BAIDU_OCR_APIS,
  OCR_TYPE,
  OCRResult,
} from '@/lib/constants/text-edit';

/**
 * 百度OCR服务类
 */
export class BaiduOCRService {
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  /**
   * 获取百度API访问令牌
   */
  private async getAccessToken(): Promise<string> {
    // 检查token是否还有效
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    const params = new URLSearchParams({
      grant_type: BAIDU_OCR_CONFIG.GRANT_TYPE,
      client_id: BAIDU_OCR_CONFIG.API_KEY!,
      client_secret: BAIDU_OCR_CONFIG.SECRET_KEY!,
    });

    try {
      const response = await fetch(BAIDU_OCR_CONFIG.TOKEN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(`百度API错误: ${data.error_description || data.error}`);
      }

      this.accessToken = data.access_token;
      // token有效期为30天，我们设置为29天
      this.tokenExpiry = Date.now() + (data.expires_in - 86400) * 1000;

      return this.accessToken!;
    } catch (error) {
      console.error('获取百度API token失败:', error);
      throw new Error('获取百度API访问令牌失败');
    }
  }

  /**
   * 将图片文件转换为base64
   */
  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // 移除data:image/...;base64,前缀
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * 通用OCR识别方法
   */
  private async performOCR(
    imageData: string,
    apiUrl: string,
    additionalParams: Record<string, any> = {}
  ): Promise<OCRResult[]> {
    try {
      const accessToken = await this.getAccessToken();

      const params = new URLSearchParams({
        access_token: accessToken,
        image: imageData,
        ...additionalParams,
      });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.error_code) {
        throw new Error(`百度OCR错误: ${data.error_msg}`);
      }

      // 转换百度API结果格式
      return this.transformBaiduResults(data.words_result || []);
    } catch (error) {
      console.error('OCR识别失败:', error);
      throw error;
    }
  }

  /**
   * 转换百度API结果格式
   */
  private transformBaiduResults(results: any[]): OCRResult[] {
    return results.map((result, index) => ({
      words: result.words,
      location: {
        left: result.location?.left || 0,
        top: result.location?.top || 0,
        width: result.location?.width || 0,
        height: result.location?.height || 0,
      },
      probability: result.probability
        ? {
            average: result.probability.average,
            variance: result.probability.variance,
            min: result.probability.min,
          }
        : undefined,
    }));
  }

  /**
   * 通用文字识别（高精度含位置版）
   */
  async recognizeGeneral(file: File): Promise<OCRResult[]> {
    const imageBase64 = await this.fileToBase64(file);
    return this.performOCR(imageBase64, BAIDU_OCR_APIS.GENERAL_ENHANCED, {
      recognize_granularity: 'big',
      language_type: 'CHN_ENG',
      detect_direction: 'true',
      detect_language: 'true',
      paragraph: 'false',
      probability: 'true',
    });
  }

  /**
   * 网络图片文字识别（含位置版）
   */
  async recognizeWebImage(file: File): Promise<OCRResult[]> {
    const imageBase64 = await this.fileToBase64(file);
    return this.performOCR(imageBase64, BAIDU_OCR_APIS.WEB_IMAGE, {
      detect_direction: 'true',
      paragraph: 'false',
      probability: 'true',
    });
  }

  /**
   * 手写文字识别
   */
  async recognizeHandwriting(file: File): Promise<OCRResult[]> {
    const imageBase64 = await this.fileToBase64(file);
    return this.performOCR(imageBase64, BAIDU_OCR_APIS.HANDWRITING, {
      recognize_granularity: 'big',
      probability: 'true',
    });
  }

  /**
   * 表格文字识别V2
   */
  async recognizeTable(file: File): Promise<OCRResult[]> {
    const imageBase64 = await this.fileToBase64(file);
    return this.performOCR(imageBase64, BAIDU_OCR_APIS.TABLE, {
      format: 'json',
      finance: 'false',
      probability: 'true',
    });
  }

  /**
   * 门脸文字识别
   */
  async recognizeFacade(file: File): Promise<OCRResult[]> {
    const imageBase64 = await this.fileToBase64(file);
    return this.performOCR(imageBase64, BAIDU_OCR_APIS.FACADE);
  }

  /**
   * 词典笔文字识别
   */
  async recognizeDictPen(file: File): Promise<OCRResult[]> {
    const imageBase64 = await this.fileToBase64(file);
    return this.performOCR(imageBase64, BAIDU_OCR_APIS.DICT_PEN);
  }

  /**
   * 智能选择OCR类型进行识别
   */
  async smartRecognize(
    file: File,
    preferredType?: OCR_TYPE
  ): Promise<{
    results: OCRResult[];
    usedType: OCR_TYPE;
    confidence: number;
  }> {
    let ocrType = preferredType;

    // 如果没有指定类型，根据图片特征智能选择
    if (!ocrType) {
      ocrType = await this.detectBestOCRType(file);
    }

    let results: OCRResult[] = [];

    try {
      switch (ocrType) {
        case OCR_TYPE.GENERAL_ENHANCED:
          results = await this.recognizeGeneral(file);
          break;
        case OCR_TYPE.WEB_IMAGE:
          results = await this.recognizeWebImage(file);
          break;
        case OCR_TYPE.HANDWRITING:
          results = await this.recognizeHandwriting(file);
          break;
        case OCR_TYPE.TABLE:
          results = await this.recognizeTable(file);
          break;
        case OCR_TYPE.FACADE:
          results = await this.recognizeFacade(file);
          break;
        case OCR_TYPE.DICT_PEN:
          results = await this.recognizeDictPen(file);
          break;
        default:
          results = await this.recognizeGeneral(file);
          ocrType = OCR_TYPE.GENERAL_ENHANCED;
      }

      // 计算平均置信度
      const confidence =
        results.length > 0
          ? results.reduce(
              (sum, result) => sum + (result.probability?.average || 0),
              0
            ) / results.length
          : 0;

      return {
        results,
        usedType: ocrType,
        confidence,
      };
    } catch (error) {
      // 如果指定类型失败，尝试通用识别
      if (ocrType !== OCR_TYPE.GENERAL_ENHANCED) {
        console.warn(`OCR类型 ${ocrType} 识别失败，尝试通用识别:`, error);
        results = await this.recognizeGeneral(file);
        return {
          results,
          usedType: OCR_TYPE.GENERAL_ENHANCED,
          confidence:
            results.length > 0
              ? results.reduce(
                  (sum, result) => sum + (result.probability?.average || 0),
                  0
                ) / results.length
              : 0,
        };
      }
      throw error;
    }
  }

  /**
   * 检测最适合的OCR类型
   */
  private async detectBestOCRType(file: File): Promise<OCR_TYPE> {
    // 这里可以根据图片特征、文件名等信息智能判断
    // 暂时返回通用高精度识别
    return OCR_TYPE.GENERAL_ENHANCED;
  }
}

// 导出单例实例
export const baiduOCRService = new BaiduOCRService();
