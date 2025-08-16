/**
 * 百度OCR API配置和常量
 */

// 百度OCR API配置
export const BAIDU_OCR_CONFIG = {
  // API凭证
  appKey: 'xfKglwfzsRaAl6ep6ZFwjOqg',
  secretKey: '5hpkdgNX5ZXocJyjtgmTFFw7uQbDkkwP',

  // API端点
  tokenUrl: 'https://aip.baidubce.com/oauth/2.0/token',
  generalOcrUrl: 'https://aip.baidubce.com/rest/2.0/ocr/v1/general',

  // 专门的文档OCR端点
  licenseUrl: 'https://aip.baidubce.com/rest/2.0/ocr/v1/driving_license', // 驾照识别
  passportUrl: 'https://aip.baidubce.com/rest/2.0/ocr/v1/passport', // 护照识别
  idCardUrl: 'https://aip.baidubce.com/rest/2.0/ocr/v1/idcard', // 身份证识别
  businessLicenseUrl:
    'https://aip.baidubce.com/rest/2.0/ocr/v1/business_license', // 营业执照识别
  vehicleLicenseUrl: 'https://aip.baidubce.com/rest/2.0/ocr/v1/vehicle_license', // 行驶证识别

  // 请求配置
  timeout: 30000, // 30秒超时
};

// 文档类型映射到对应的API端点
export const DOCUMENT_TYPE_TO_API_MAP: Record<string, string> = {
  license: BAIDU_OCR_CONFIG.licenseUrl,
  passport: BAIDU_OCR_CONFIG.passportUrl,
  idcard: BAIDU_OCR_CONFIG.idCardUrl,
  business_license: BAIDU_OCR_CONFIG.businessLicenseUrl,
  vehicle_license: BAIDU_OCR_CONFIG.vehicleLicenseUrl,
  general: BAIDU_OCR_CONFIG.generalOcrUrl,
};

// 语言代码映射
export const BAIDU_LANGUAGE_CODE_MAP: Record<string, string> = {
  zh: 'CHN_ENG', // 中英文
  en: 'ENG', // 英文
  ja: 'JPN', // 日语
  ko: 'KOR', // 韩语
  fr: 'FRE', // 法语
  es: 'SPA', // 西班牙语
  ru: 'RUS', // 俄语
  de: 'GER', // 德语
  it: 'ITA', // 意大利语
  pt: 'POR', // 葡萄牙语
  auto: 'auto', // 自动检测
};

// 文档类型显示名称
export const DOCUMENT_TYPE_DISPLAY_NAMES: Record<string, string> = {
  license: '驾照',
  passport: '护照',
  idcard: '身份证',
  business_license: '营业执照',
  vehicle_license: '行驶证',
  general: '通用文档',
};
