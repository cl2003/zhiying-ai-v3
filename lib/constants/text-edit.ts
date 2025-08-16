// 百度OCR配置
export const BAIDU_OCR_CONFIG = {
  API_KEY: process.env.BAIDU_OCR_API_KEY,
  SECRET_KEY: process.env.BAIDU_OCR_SECRET_KEY,
  TOKEN_URL: 'https://aip.baidubce.com/oauth/2.0/token',
  GRANT_TYPE: 'client_credentials',
};

// 百度OCR API接口配置
export const BAIDU_OCR_APIS = {
  // 通用文字识别（高精度含位置版）
  GENERAL_ENHANCED: 'https://aip.baidubce.com/rest/2.0/ocr/v1/general',

  // 网络图片文字识别（含位置版）
  WEB_IMAGE: 'https://aip.baidubce.com/rest/2.0/ocr/v1/webimage_loc',

  // 手写文字识别
  HANDWRITING: 'https://aip.baidubce.com/rest/2.0/ocr/v1/handwriting',

  // 表格文字识别V2
  TABLE: 'https://aip.baidubce.com/rest/2.0/ocr/v1/table',

  // 门脸文字识别
  FACADE: 'https://aip.baidubce.com/rest/2.0/ocr/v1/facade',

  // 词典笔文字识别
  DICT_PEN: 'https://aip.baidubce.com/rest/2.0/ocr/v1/dict_pen',
} as const;

// OCR识别类型枚举
export enum OCR_TYPE {
  GENERAL_ENHANCED = 'general_enhanced',
  WEB_IMAGE = 'web_image',
  HANDWRITING = 'handwriting',
  TABLE = 'table',
  FACADE = 'facade',
  DICT_PEN = 'dict_pen',
}

// OCR识别结果接口
export interface OCRResult {
  words: string;
  location: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  probability?: {
    average: number;
    variance: number;
    min: number;
  };
}

// 文字编辑操作类型
export enum TEXT_EDIT_TYPE {
  REPLACE = 'replace',
  ADD = 'add',
  DELETE = 'delete',
}

// 文字编辑参数接口
export interface TextEditOperation {
  id: string;
  type: TEXT_EDIT_TYPE;
  originalText?: string;
  newText?: string;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  bbox?: number[]; // 添加bbox信息，格式为[x1, y1, x2, y2]
  style?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    fontWeight?: string;
    fontStyle?: string;
  };
}

// 文字编辑结果接口
export interface TextEditResult {
  success: boolean;
  processedImageUrl?: string;
  operations: TextEditOperation[];
  detectedTexts: OCRResult[];
  error?: string;
  processingTime?: number;
}
