// 翻译服务配置
export const TRANSLATION_CONFIG = {
  // 离线翻译配置
  offline: {
    enabled: true, // 始终启用离线翻译作为后备
    enhancedMode: true, // 启用增强离线翻译模式
  },

  // Google Translate API 配置
  google: {
    enabled: process.env.GOOGLE_TRANSLATE_API_KEY ? true : false,
    apiKey: process.env.GOOGLE_TRANSLATE_API_KEY,
    endpoint: 'https://translation.googleapis.com/language/translate/v2',
  },

  // DeepL API 配置
  deepl: {
    enabled: process.env.DEEPL_API_KEY ? true : false,
    apiKey: process.env.DEEPL_API_KEY,
    endpoint: 'https://api-free.deepl.com/v2/translate', // 免费版
    // endpoint: 'https://api.deepl.com/v2/translate', // 付费版
  },

  // 百度翻译API 配置
  baidu: {
    enabled:
      process.env.BAIDU_APP_ID && process.env.BAIDU_APP_SECRET ? true : false,
    appId: process.env.BAIDU_APP_ID,
    appSecret: process.env.BAIDU_APP_SECRET,
    endpoint: 'https://fanyi-api.baidu.com/api/trans/vip/translate',
  },

  // OCR服务配置
  ocr: {
    // 百度OCR
    baidu: {
      enabled:
        process.env.BAIDU_OCR_API_KEY && process.env.BAIDU_OCR_SECRET_KEY
          ? true
          : true, // 使用配置文件中的key
      apiKey: process.env.BAIDU_OCR_API_KEY || 'xfKglwfzsRaAl6ep6ZFwjOqg',
      secretKey:
        process.env.BAIDU_OCR_SECRET_KEY || '5hpkdgNX5ZXocJyjtgmTFFw7uQbDkkwP',
      endpoint: 'https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic', // 通用API，具体端点在baidu-ocr.ts中定义
    },

    // Tesseract.js (本地OCR)
    tesseract: {
      enabled: true,
      languages: ['eng', 'chi_sim', 'chi_tra', 'jpn', 'kor'],
    },
  },

  // 默认翻译服务优先级 (优先使用免费稳定的服务)
  priority: ['baidu', 'google-free', 'mymemory', 'deepl', 'google'],

  // 免费翻译服务配置
  free: {
    // Google Translate免费版
    googleFree: {
      enabled: true,
      endpoint: 'https://translate.googleapis.com/translate_a/single',
      note: '免费但有使用限制',
    },

    // MyMemory免费翻译
    myMemory: {
      enabled: true,
      endpoint: 'https://api.mymemory.translated.net/get',
      note: '每天免费10000字符',
    },
  },

  // 语言代码映射
  languageMapping: {
    google: {
      'zh-CN': 'zh',
      'zh-TW': 'zh-tw',
      en: 'en',
      ja: 'ja',
      ko: 'ko',
      fr: 'fr',
      de: 'de',
      es: 'es',
      ru: 'ru',
      ar: 'ar',
      hi: 'hi',
      th: 'th',
    },
    deepl: {
      'zh-CN': 'ZH',
      'zh-TW': 'ZH',
      en: 'EN',
      ja: 'JA',
      ko: 'KO',
      fr: 'FR',
      de: 'DE',
      es: 'ES',
      ru: 'RU',
    },
    baidu: {
      'zh-CN': 'zh',
      'zh-TW': 'cht',
      en: 'en',
      ja: 'jp',
      ko: 'kor',
      fr: 'fra',
      de: 'de',
      es: 'spa',
      ru: 'ru',
      ar: 'ara',
      hi: 'hi',
      th: 'th',
    },
  },
};

// 支持的文件类型
export const SUPPORTED_FILE_TYPES = {
  images: ['.jpg', '.jpeg', '.png', '.bmp', '.gif', '.tiff'],
  documents: ['.pdf', '.doc', '.docx', '.txt'],
  all: [
    '.jpg',
    '.jpeg',
    '.png',
    '.bmp',
    '.gif',
    '.tiff',
    '.pdf',
    '.doc',
    '.docx',
    '.txt',
  ],
};

// 文件大小限制 (bytes)
export const FILE_SIZE_LIMITS = {
  free: 10 * 1024 * 1024, // 10MB
  premium: 50 * 1024 * 1024, // 50MB
};
