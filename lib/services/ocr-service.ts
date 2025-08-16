import { createWorker } from 'tesseract.js';
import axios from 'axios';
import { TRANSLATION_CONFIG } from '@/lib/constants/translation';
import {
  BAIDU_OCR_CONFIG,
  DOCUMENT_TYPE_TO_API_MAP,
  BAIDU_LANGUAGE_CODE_MAP,
} from '@/lib/constants/baidu-ocr';

export interface OCRRequest {
  imageData: string | Buffer; // base64 string or buffer
  language?: string;
  documentType?:
    | 'general'
    | 'license'
    | 'passport'
    | 'idcard'
    | 'business_license'
    | 'vehicle_license'
    | 'transcript'
    | 'other';
  service?: 'tesseract' | 'baidu' | 'auto';
}

export interface OCRResult {
  text: string;
  confidence: number;
  service: string;
  metadata: {
    processingTime: number;
    detectedLanguage?: string;
    documentType?: string; // 新增文档类型
    structuredData?: any; // 结构化数据
    boundingBoxes?: Array<{
      text: string;
      confidence: number;
      bbox: { x: number; y: number; w: number; h: number };
    }>;
  };
}

export class OCRService {
  private static instance: OCRService;
  private tesseractWorker: any = null;

  private constructor() {}

  public static getInstance(): OCRService {
    if (!OCRService.instance) {
      OCRService.instance = new OCRService();
    }
    return OCRService.instance;
  }

  /**
   * 主要OCR方法 - 自动选择最佳服务
   */
  public async extractText(request: OCRRequest): Promise<OCRResult> {
    const startTime = Date.now();

    try {
      // 如果指定了服务，直接使用
      if (request.service && request.service !== 'auto') {
        return await this.extractWithService(request, request.service);
      }

      // 尝试百度OCR（如果配置了）
      if (TRANSLATION_CONFIG.ocr.baidu.enabled) {
        try {
          const result = await this.extractWithBaidu(request);
          result.metadata.processingTime = Date.now() - startTime;
          return result;
        } catch (error) {
          console.warn('Baidu OCR failed:', error);
        }
      }

      // 使用Tesseract.js作为后备
      const result = await this.extractWithTesseract(request);
      result.metadata.processingTime = Date.now() - startTime;
      return result;
    } catch (error) {
      console.error('OCR extraction failed:', error);
      throw error;
    }
  }

  /**
   * 使用指定服务进行OCR
   */
  private async extractWithService(
    request: OCRRequest,
    service: 'tesseract' | 'baidu'
  ): Promise<OCRResult> {
    switch (service) {
      case 'baidu':
        return await this.extractWithBaidu(request);
      case 'tesseract':
        return await this.extractWithTesseract(request);
      default:
        throw new Error(`Unsupported OCR service: ${service}`);
    }
  }

  /**
   * 百度OCR API - 支持不同文档类型
   */
  private async extractWithBaidu(request: OCRRequest): Promise<OCRResult> {
    // 使用百度OCR配置
    const { appKey, secretKey } = BAIDU_OCR_CONFIG;
    if (!appKey || !secretKey) {
      throw new Error('Baidu OCR not configured properly');
    }

    // 获取访问令牌
    const accessToken = await this.getBaiduAccessToken(appKey, secretKey);

    // 准备图片数据
    let imageBase64: string;
    if (typeof request.imageData === 'string') {
      // 如果是base64字符串，去掉前缀
      imageBase64 = request.imageData.replace(
        /^data:image\/[a-z]+;base64,/,
        ''
      );
    } else {
      // 如果是Buffer，转换为base64
      imageBase64 = request.imageData.toString('base64');
    }

    // 根据文档类型选择对应的API端点
    const documentType = request.documentType || 'general';
    const endpoint =
      DOCUMENT_TYPE_TO_API_MAP[documentType] || BAIDU_OCR_CONFIG.generalOcrUrl;

    console.log(`Using Baidu OCR endpoint for ${documentType}: ${endpoint}`);

    const params = new URLSearchParams({
      image: imageBase64,
    });

    // 为通用文字识别添加语言类型参数
    if (documentType === 'general') {
      const languageCode =
        BAIDU_LANGUAGE_CODE_MAP[request.language || 'auto'] || 'CHN_ENG';
      params.append('language_type', languageCode);
    }

    // 为身份证识别添加面部类型参数
    if (documentType === 'idcard') {
      params.append('id_card_side', 'front'); // 默认正面
    }

    try {
      const response = await axios.post(
        `${endpoint}?access_token=${accessToken}`,
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 15000, // 增加超时时间
        }
      );

      if (response.data.error_code) {
        throw new Error(`Baidu OCR error: ${response.data.error_msg}`);
      }

      // 根据文档类型解析不同的响应格式
      const result = this.parseBaiduOCRResponse(
        response.data,
        request.documentType || 'general'
      );

      return {
        text: result.text,
        confidence: result.confidence,
        service: 'baidu',
        metadata: {
          processingTime: 0,
          detectedLanguage: request.language,
          documentType: request.documentType,
          structuredData: result.structuredData, // 结构化数据（针对驾照、护照等）
          boundingBoxes: result.boundingBoxes,
        },
      };
    } catch (error) {
      console.error('Baidu OCR API error:', error);
      throw new Error(
        `Baidu OCR failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * 获取百度OCR的不同端点 - 已弃用，使用DOCUMENT_TYPE_TO_API_MAP替代
   * @deprecated
   */
  private getBaiduOCREndpoint(documentType: string): string {
    return (
      DOCUMENT_TYPE_TO_API_MAP[documentType] || BAIDU_OCR_CONFIG.generalOcrUrl
    );
  }

  /**
   * 解析百度OCR响应
   */
  private parseBaiduOCRResponse(
    data: any,
    documentType: string
  ): {
    text: string;
    confidence: number;
    structuredData?: any;
    boundingBoxes: any[];
  } {
    let text = '';
    let structuredData = {};
    let boundingBoxes: any[] = [];
    const confidence = 0.95;

    switch (documentType) {
      case 'license':
        // 驾驶证结构化数据解析
        if (data.words_result) {
          const licenseData = data.words_result;
          structuredData = {
            name: licenseData.姓名?.words || '',
            licenseNumber: licenseData.证号?.words || '',
            vehicleType: licenseData.准驾车型?.words || '',
            validFrom: licenseData.有效起始日期?.words || '',
            validTo: licenseData.有效期限?.words || '',
            issuingAuthority: licenseData.发证机关?.words || '',
            address: licenseData.住址?.words || '',
            dateOfBirth: licenseData.出生日期?.words || '',
            nationality: licenseData.国籍?.words || '',
            gender: licenseData.性别?.words || '',
            issueDate: licenseData.初次领证日期?.words || '',
          };

          // 生成易读的文本
          text = this.formatLicenseText(structuredData);

          // 生成边界框信息
          Object.entries(licenseData).forEach(([key, value]: [string, any]) => {
            if (value && value.words) {
              boundingBoxes.push({
                text: `${key}: ${value.words}`,
                confidence: 0.95,
                bbox: value.location || { x: 0, y: 0, w: 0, h: 0 },
              });
            }
          });
        }
        break;

      case 'passport':
        // 护照结构化数据解析
        if (data.words_result) {
          const passportData = data.words_result;
          structuredData = {
            name: passportData.姓名?.words || '',
            nameEn:
              passportData.姓名拼音?.words ||
              passportData.英文姓名?.words ||
              '',
            passportNumber:
              passportData.护照号码?.words || passportData.护照ID?.words || '',
            nationality:
              passportData.国籍?.words || passportData.国籍代码?.words || '',
            dateOfBirth: passportData.出生日期?.words || '',
            sex: passportData.性别?.words || '',
            placeOfBirth: passportData.出生地点?.words || '',
            issuingCountry: passportData.签发国?.words || '',
            issuingAuthority:
              passportData.签发机关?.words ||
              passportData.签发地点?.words ||
              '',
            dateOfIssue: passportData.签发日期?.words || '',
            expiryDate:
              passportData.有效期至?.words || passportData.有效期?.words || '',
            passportType: passportData.护照类型?.words || '',
            machineReadableZone: passportData.机读码?.words || '',
            dateOfExpiry: passportData.到期日期?.words || '',
            type: passportData.护照类型?.words || '',
          };

          // 生成易读的文本
          text = this.formatPassportText(structuredData);

          // 生成边界框信息
          Object.entries(passportData).forEach(
            ([key, value]: [string, any]) => {
              if (value && value.words) {
                boundingBoxes.push({
                  text: `${key}: ${value.words}`,
                  confidence: 0.95,
                  bbox: value.location || { x: 0, y: 0, w: 0, h: 0 },
                });
              }
            }
          );
        }
        break;

      case 'idcard':
        // 身份证结构化数据解析
        if (data.words_result) {
          const idCardData = data.words_result;
          structuredData = {
            name: idCardData.姓名?.words || '',
            gender: idCardData.性别?.words || '',
            nationality: idCardData.民族?.words || '',
            birthDate: idCardData.出生?.words || '',
            address: idCardData.住址?.words || '',
            idNumber: idCardData.公民身份号码?.words || '',
            issuingAuthority: idCardData.签发机关?.words || '',
            validPeriod: idCardData.有效期限?.words || '',
          };

          // 生成易读的文本
          text = this.formatIdCardText(structuredData);

          // 生成边界框信息
          Object.entries(idCardData).forEach(([key, value]: [string, any]) => {
            if (value && value.words) {
              boundingBoxes.push({
                text: `${key}: ${value.words}`,
                confidence: 0.95,
                bbox: value.location || { x: 0, y: 0, w: 0, h: 0 },
              });
            }
          });
        }
        break;

      default:
        // 通用文字识别
        const wordsResult = data.words_result || [];
        text = wordsResult.map((item: any) => item.words).join('\n');
        boundingBoxes = wordsResult.map((item: any) => ({
          text: item.words,
          confidence: 0.95,
          bbox: item.location || { x: 0, y: 0, w: 0, h: 0 },
        }));
        break;
    }

    return {
      text: text || '未能识别到文字内容',
      confidence,
      structuredData,
      boundingBoxes,
    };
  }

  /**
   * 格式化驾驶证文本
   */
  private formatLicenseText(data: any): string {
    const lines = [];
    if (data.name) lines.push(`姓名：${data.name}`);
    if (data.licenseNumber) lines.push(`证号：${data.licenseNumber}`);
    if (data.vehicleType) lines.push(`准驾车型：${data.vehicleType}`);
    if (data.validFrom) lines.push(`有效起始日期：${data.validFrom}`);
    if (data.validTo) lines.push(`有效期限：${data.validTo}`);
    if (data.issuingAuthority) lines.push(`发证机关：${data.issuingAuthority}`);
    if (data.address) lines.push(`住址：${data.address}`);
    if (data.dateOfBirth) lines.push(`出生日期：${data.dateOfBirth}`);
    if (data.nationality) lines.push(`国籍：${data.nationality}`);
    if (data.gender) lines.push(`性别：${data.gender}`);
    if (data.issueDate) lines.push(`初次领证日期：${data.issueDate}`);

    return lines.join('\n');
  }

  /**
   * 格式化身份证文本
   */
  private formatIdCardText(data: any): string {
    const lines = [];
    if (data.name) lines.push(`姓名：${data.name}`);
    if (data.gender) lines.push(`性别：${data.gender}`);
    if (data.nationality) lines.push(`民族：${data.nationality}`);
    if (data.birthDate) lines.push(`出生日期：${data.birthDate}`);
    if (data.address) lines.push(`住址：${data.address}`);
    if (data.idNumber) lines.push(`身份证号码：${data.idNumber}`);
    if (data.issuingAuthority) lines.push(`签发机关：${data.issuingAuthority}`);
    if (data.validPeriod) lines.push(`有效期限：${data.validPeriod}`);

    return lines.join('\n');
  }

  /**
   * 格式化护照文本
   */
  private formatPassportText(data: any): string {
    const lines = [];
    if (data.name) lines.push(`姓名：${data.name}`);
    if (data.nameEn) lines.push(`英文姓名：${data.nameEn}`);
    if (data.passportNumber) lines.push(`护照号码：${data.passportNumber}`);
    if (data.nationality) lines.push(`国籍：${data.nationality}`);
    if (data.dateOfBirth) lines.push(`出生日期：${data.dateOfBirth}`);
    if (data.sex) lines.push(`性别：${data.sex}`);
    if (data.placeOfBirth) lines.push(`出生地点：${data.placeOfBirth}`);
    if (data.issuingCountry) lines.push(`签发国：${data.issuingCountry}`);
    if (data.issuingAuthority) lines.push(`签发机关：${data.issuingAuthority}`);
    if (data.dateOfIssue) lines.push(`签发日期：${data.dateOfIssue}`);
    if (data.expiryDate) lines.push(`有效期至：${data.expiryDate}`);
    if (data.passportType) lines.push(`护照类型：${data.passportType}`);
    if (data.machineReadableZone)
      lines.push(`机读码：${data.machineReadableZone}`);
    if (data.issuingCountry) lines.push(`签发国：${data.issuingCountry}`);
    if (data.issuingAuthority) lines.push(`签发机关：${data.issuingAuthority}`);
    if (data.dateOfIssue) lines.push(`签发日期：${data.dateOfIssue}`);
    if (data.dateOfExpiry) lines.push(`到期日期：${data.dateOfExpiry}`);
    if (data.type) lines.push(`护照类型：${data.type}`);

    return lines.join('\n');
  }

  /**
   * Tesseract.js OCR
   */
  private async extractWithTesseract(request: OCRRequest): Promise<OCRResult> {
    try {
      // 初始化Tesseract worker（如果还没有）
      if (!this.tesseractWorker) {
        this.tesseractWorker = await createWorker();
        const language = this.mapLanguageForTesseract(
          request.language || 'auto'
        );
        await this.tesseractWorker.loadLanguage(language);
        await this.tesseractWorker.initialize(language);
      }

      // 进行OCR识别
      const result = await this.tesseractWorker.recognize(request.imageData);

      return {
        text: result.data.text,
        confidence: result.data.confidence / 100, // Tesseract返回0-100的置信度
        service: 'tesseract',
        metadata: {
          processingTime: 0,
          detectedLanguage: request.language,
          boundingBoxes:
            result.data.words?.map((word: any) => ({
              text: word.text,
              confidence: word.confidence / 100,
              bbox: word.bbox,
            })) || [],
        },
      };
    } catch (error) {
      console.error('Tesseract OCR failed:', error);
      throw error;
    }
  }

  /**
   * 获取百度API访问令牌
   */
  private async getBaiduAccessToken(
    apiKey?: string,
    secretKey?: string
  ): Promise<string> {
    const clientId = apiKey || BAIDU_OCR_CONFIG.appKey;
    const clientSecret = secretKey || BAIDU_OCR_CONFIG.secretKey;

    if (!clientId || !clientSecret) {
      throw new Error('Baidu OCR API credentials not provided');
    }

    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    });

    const response = await axios.post(
      'https://aip.baidubce.com/oauth/2.0/token',
      params
    );

    if (response.data.error) {
      throw new Error(`Baidu auth error: ${response.data.error_description}`);
    }

    return response.data.access_token;
  }

  /**
   * 语言代码映射 - 百度OCR
   * @deprecated 使用BAIDU_LANGUAGE_CODE_MAP替代
   */
  private mapLanguageForBaiduOCR(language: string): string {
    return BAIDU_LANGUAGE_CODE_MAP[language] || 'CHN_ENG';
  }

  /**
   * 旧的语言代码映射 - 已弃用
   * @deprecated
   */
  private _oldMapLanguageForBaiduOCR(language: string): string {
    const mapping: Record<string, string> = {
      auto: 'auto_detect',
      'zh-CN': 'CHN_ENG',
      'zh-TW': 'CHN_ENG',
      en: 'ENG',
      ja: 'JAP',
      ko: 'KOR',
    };
    return mapping[language] || 'auto_detect';
  }

  /**
   * 语言代码映射 - Tesseract
   */
  private mapLanguageForTesseract(language: string): string {
    const mapping: Record<string, string> = {
      auto: 'eng',
      'zh-CN': 'chi_sim',
      'zh-TW': 'chi_tra',
      en: 'eng',
      ja: 'jpn',
      ko: 'kor',
    };
    return mapping[language] || 'eng';
  }

  /**
   * 清理资源
   */
  public async cleanup(): Promise<void> {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
      this.tesseractWorker = null;
    }
  }
}

// 导出单例实例
export const ocrService = OCRService.getInstance();
