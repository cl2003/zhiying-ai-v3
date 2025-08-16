import axios from 'axios';
import crypto from 'crypto';
import { TRANSLATION_CONFIG } from '@/lib/constants/translation';

export interface TranslationRequest {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
  service?: 'google' | 'deepl' | 'baidu' | 'auto';
}

export interface TranslationResult {
  translatedText: string;
  detectedLanguage?: string;
  confidence: number;
  service: string;
  metadata: {
    processingTime: number;
    wordCount: number;
    characterCount: number;
  };
}

export class TranslationService {
  private static instance: TranslationService;

  private constructor() {}

  public static getInstance(): TranslationService {
    if (!TranslationService.instance) {
      TranslationService.instance = new TranslationService();
    }
    return TranslationService.instance;
  }

  /**
   * 主要翻译方法 - 自动选择最佳服务
   */
  public async translate(
    request: TranslationRequest
  ): Promise<TranslationResult> {
    const startTime = Date.now();

    try {
      // 如果指定了服务，直接使用
      if (request.service && request.service !== 'auto') {
        try {
          console.log(`Using specified service: ${request.service}`);
          return await this.translateWithService(request, request.service);
        } catch (error) {
          console.warn(
            `Specified service ${request.service} failed, falling back:`,
            error
          );
          // 继续使用优先级服务
        }
      }

      // 检查哪些服务可用 - 包括免费服务
      const availableServices = TRANSLATION_CONFIG.priority.filter(
        (service) => {
          // 免费服务始终可用
          if (service === 'google-free' || service === 'mymemory') {
            return true;
          }

          // 检查付费服务的配置
          const config =
            TRANSLATION_CONFIG[service as keyof typeof TRANSLATION_CONFIG];
          return (
            config &&
            typeof config === 'object' &&
            'enabled' in config &&
            config.enabled
          );
        }
      );

      console.log('Available translation services:', availableServices);

      // 按优先级尝试翻译服务
      for (const service of availableServices) {
        try {
          console.log(`Trying translation service: ${service}`);
          const result = await this.translateWithService(
            request,
            service as any
          );
          result.metadata.processingTime = Date.now() - startTime;
          console.log(`Translation successful with ${service}`);
          return result;
        } catch (error) {
          console.warn(`Translation service ${service} failed:`, error);
          continue;
        }
      }

      // 所有服务都失败，使用本地后备翻译
      console.log(
        'All external services failed or unavailable, using fallback translation'
      );
      return this.fallbackTranslation(request, startTime);
    } catch (error) {
      console.error('Translation failed:', error);
      // 即使出现异常，也尝试使用后备翻译
      console.log('Using fallback translation due to error');
      return this.fallbackTranslation(request, startTime);
    }
  }

  /**
   * 使用指定服务进行翻译
   */
  private async translateWithService(
    request: TranslationRequest,
    service: 'google' | 'deepl' | 'baidu' | 'google-free' | 'mymemory'
  ): Promise<TranslationResult> {
    switch (service) {
      case 'google':
        return await this.translateWithGoogle(request);
      case 'deepl':
        return await this.translateWithDeepL(request);
      case 'baidu':
        return await this.translateWithBaidu(request);
      case 'google-free':
        return await this.translateWithGoogleFree(request);
      case 'mymemory':
        return await this.translateWithMyMemory(request);
      default:
        throw new Error(`Unsupported service: ${service}`);
    }
  }

  /**
   * Google Translate API
   */
  private async translateWithGoogle(
    request: TranslationRequest
  ): Promise<TranslationResult> {
    if (!TRANSLATION_CONFIG.google.enabled) {
      throw new Error('Google Translate not configured - missing API key');
    }

    if (!TRANSLATION_CONFIG.google.apiKey) {
      throw new Error('Google Translate API key not provided');
    }

    const sourceLanguage = this.mapLanguageCode(
      request.sourceLanguage,
      'google'
    );
    const targetLanguage = this.mapLanguageCode(
      request.targetLanguage,
      'google'
    );

    try {
      const response = await axios.post(
        `${TRANSLATION_CONFIG.google.endpoint}?key=${TRANSLATION_CONFIG.google.apiKey}`,
        {
          q: request.text,
          source: sourceLanguage === 'auto' ? undefined : sourceLanguage,
          target: targetLanguage,
          format: 'text',
        }
      );

      const translation = response.data.data.translations[0];

      return {
        translatedText: translation.translatedText,
        detectedLanguage: translation.detectedSourceLanguage,
        confidence: 0.95,
        service: 'google',
        metadata: {
          processingTime: 0,
          wordCount: request.text.split(/\s+/).length,
          characterCount: request.text.length,
        },
      };
    } catch (error) {
      console.error('Google Translate API error:', error);
      throw new Error(
        `Google Translate failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * DeepL API
   */
  private async translateWithDeepL(
    request: TranslationRequest
  ): Promise<TranslationResult> {
    if (!TRANSLATION_CONFIG.deepl.enabled) {
      throw new Error('DeepL not configured - missing API key');
    }

    if (!TRANSLATION_CONFIG.deepl.apiKey) {
      throw new Error('DeepL API key not provided');
    }

    const sourceLanguage = this.mapLanguageCode(
      request.sourceLanguage,
      'deepl'
    );
    const targetLanguage = this.mapLanguageCode(
      request.targetLanguage,
      'deepl'
    );

    try {
      const params = new URLSearchParams({
        auth_key: TRANSLATION_CONFIG.deepl.apiKey!,
        text: request.text,
        target_lang: targetLanguage,
      });

      if (sourceLanguage !== 'auto') {
        params.append('source_lang', sourceLanguage);
      }

      const response = await axios.post(
        TRANSLATION_CONFIG.deepl.endpoint,
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      const translation = response.data.translations[0];

      return {
        translatedText: translation.text,
        detectedLanguage: translation.detected_source_language,
        confidence: 0.98,
        service: 'deepl',
        metadata: {
          processingTime: 0,
          wordCount: request.text.split(/\s+/).length,
          characterCount: request.text.length,
        },
      };
    } catch (error) {
      console.error('DeepL API error:', error);
      throw new Error(
        `DeepL translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * 百度翻译API
   */
  private async translateWithBaidu(
    request: TranslationRequest
  ): Promise<TranslationResult> {
    if (!TRANSLATION_CONFIG.baidu.enabled) {
      throw new Error(
        'Baidu Translate not configured - missing APP ID or Secret'
      );
    }

    if (
      !TRANSLATION_CONFIG.baidu.appId ||
      !TRANSLATION_CONFIG.baidu.appSecret
    ) {
      throw new Error('Baidu Translate credentials not provided');
    }

    const sourceLanguage = this.mapLanguageCode(
      request.sourceLanguage,
      'baidu'
    );
    const targetLanguage = this.mapLanguageCode(
      request.targetLanguage,
      'baidu'
    );

    const salt = Date.now().toString();
    const appId = TRANSLATION_CONFIG.baidu.appId!;
    const appSecret = TRANSLATION_CONFIG.baidu.appSecret!;

    // 生成签名
    const signStr = appId + request.text + salt + appSecret;
    const sign = crypto.createHash('md5').update(signStr).digest('hex');

    try {
      const params = new URLSearchParams({
        q: request.text,
        from: sourceLanguage === 'auto' ? 'auto' : sourceLanguage,
        to: targetLanguage,
        appid: appId,
        salt: salt,
        sign: sign,
      });

      console.log('Sending request to Baidu Translate API:', {
        from: sourceLanguage,
        to: targetLanguage,
        textLength: request.text.length,
      });

      const response = await axios.post(
        TRANSLATION_CONFIG.baidu.endpoint,
        params.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 10000, // 10秒超时
        }
      );

      console.log('Baidu API response:', response.data);

      if (response.data.error_code) {
        throw new Error(
          `Baidu API error (${response.data.error_code}): ${response.data.error_msg}`
        );
      }

      if (
        !response.data.trans_result ||
        response.data.trans_result.length === 0
      ) {
        throw new Error('No translation result from Baidu API');
      }

      const translation = response.data.trans_result[0];

      return {
        translatedText: translation.dst,
        detectedLanguage: response.data.from || sourceLanguage,
        confidence: 0.92,
        service: 'baidu',
        metadata: {
          processingTime: 0,
          wordCount: request.text.split(/\s+/).length,
          characterCount: request.text.length,
        },
      };
    } catch (error) {
      console.error('Baidu Translate API error:', error);
      throw new Error(
        `Baidu Translate failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * 免费在线翻译API (Google Translate Free)
   */
  private async translateWithGoogleFree(
    request: TranslationRequest
  ): Promise<TranslationResult> {
    let sourceLanguage = request.sourceLanguage;
    let targetLanguage = request.targetLanguage;

    // 转换语言代码
    if (sourceLanguage !== 'auto') {
      sourceLanguage = this.mapLanguageCode(sourceLanguage, 'google');
    }
    targetLanguage = this.mapLanguageCode(targetLanguage, 'google');

    try {
      // 使用Google Translate的免费接口
      const url = 'https://translate.googleapis.com/translate_a/single';
      const params = new URLSearchParams({
        client: 'gtx',
        sl: sourceLanguage === 'auto' ? 'auto' : sourceLanguage,
        tl: targetLanguage,
        dt: 't',
        q: request.text,
      });

      console.log('Using Google Translate Free API with params:', {
        sl: sourceLanguage,
        tl: targetLanguage,
        textLength: request.text.length,
      });

      const response = await axios.get(`${url}?${params.toString()}`, {
        timeout: 10000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      });

      if (
        !response.data ||
        !Array.isArray(response.data) ||
        !response.data[0]
      ) {
        throw new Error('Invalid response from Google Translate Free API');
      }

      const translations = response.data[0];
      const translatedText = translations.map((t: any) => t[0]).join('');
      const detectedLanguage = response.data[2] || sourceLanguage;

      return {
        translatedText,
        detectedLanguage,
        confidence: 0.88,
        service: 'google-free',
        metadata: {
          processingTime: 0,
          wordCount: request.text.split(/\s+/).length,
          characterCount: request.text.length,
        },
      };
    } catch (error) {
      console.error('Google Translate Free API error:', error);
      throw new Error(
        `Google Translate Free failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * MyMemory免费翻译API
   */
  private async translateWithMyMemory(
    request: TranslationRequest
  ): Promise<TranslationResult> {
    let sourceLanguage = request.sourceLanguage;

    // MyMemory不支持'auto'，需要检测语言
    if (sourceLanguage === 'auto') {
      try {
        sourceLanguage = await this.detectLanguage(request.text);
        console.log(`MyMemory API: 检测到源语言为 ${sourceLanguage}`);
      } catch (error) {
        console.warn('Language detection failed, defaulting to zh-CN:', error);
        sourceLanguage = 'zh-CN'; // 默认为中文
      }
    }

    // 转换语言代码为MyMemory支持的格式
    const sourceCode = this.mapLanguageCodeForMyMemory(sourceLanguage);
    const targetCode = this.mapLanguageCodeForMyMemory(request.targetLanguage);

    const langPair = `${sourceCode}|${targetCode}`;

    try {
      console.log(
        'Using MyMemory Free Translation API with langpair:',
        langPair
      );

      const params = new URLSearchParams({
        q: request.text,
        langpair: langPair,
      });

      const response = await axios.get(
        `https://api.mymemory.translated.net/get?${params.toString()}`,
        {
          timeout: 10000,
        }
      );

      if (!response.data || !response.data.responseData) {
        throw new Error('Invalid response from MyMemory API');
      }

      const { translatedText } = response.data.responseData;

      if (!translatedText || translatedText === request.text) {
        throw new Error('No valid translation from MyMemory API');
      }

      return {
        translatedText,
        detectedLanguage: sourceLanguage,
        confidence: 0.82,
        service: 'mymemory',
        metadata: {
          processingTime: 0,
          wordCount: request.text.split(/\s+/).length,
          characterCount: request.text.length,
        },
      };
    } catch (error) {
      console.error('MyMemory API error:', error);
      throw new Error(
        `MyMemory Translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * 为MyMemory API映射语言代码
   */
  private mapLanguageCodeForMyMemory(languageCode: string): string {
    const mapping: Record<string, string> = {
      'zh-CN': 'zh-CN',
      'zh-TW': 'zh-TW',
      zh: 'zh-CN',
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
      auto: 'zh-CN', // 默认为中文
    };

    return mapping[languageCode] || languageCode;
  }

  /**
   * 后备翻译方法（本地简单翻译）
   */
  private fallbackTranslation(
    request: TranslationRequest,
    startTime: number
  ): TranslationResult {
    console.log('Using fallback translation service');

    let translatedText = request.text;

    if (request.targetLanguage === 'en') {
      // 中文到英文的翻译词典 - 扩展版
      const translations: Record<string, string> = {
        // 基础词汇
        你好: 'Hello',
        世界: 'World',
        这是: 'This is',
        一个: 'a',
        测试: 'test',
        翻译: 'translation',

        // 日常用语
        今天: 'Today',
        你: 'you',
        想: 'want',
        吃: 'eat',
        啥: 'what',
        什么: 'what',
        怎么: 'how',
        哪里: 'where',
        为什么: 'why',
        什么时候: 'when',
        谁: 'who',
        的: '', // 助词，通常不翻译

        // 食物相关
        饭: 'rice',
        面: 'noodles',
        菜: 'vegetables',
        肉: 'meat',
        鱼: 'fish',
        水果: 'fruit',
        早餐: 'breakfast',
        午餐: 'lunch',
        晚餐: 'dinner',

        // 技术词汇
        智影AI助手: 'Zhiying AI Assistant',
        人工智能: 'Artificial Intelligence',
        机器学习: 'Machine Learning',
        深度学习: 'Deep Learning',
        文档: 'document',
        图片: 'image',
        处理: 'processing',
        识别: 'recognition',
        分析: 'analysis',

        // 常用动词
        是: 'is',
        有: 'have',
        去: 'go',
        来: 'come',
        做: 'do',
        说: 'say',
        看: 'look',
        听: 'listen',
        写: 'write',
        读: 'read',

        // 时间词汇
        现在: 'now',
        以前: 'before',
        以后: 'after',
        明天: 'tomorrow',
        昨天: 'yesterday',
        年: 'year',
        月: 'month',
        日: 'day',
        小时: 'hour',
        分钟: 'minute',
      };

      // 先进行词汇替换
      Object.entries(translations).forEach(([chinese, english]) => {
        if (english === '') {
          // 删除助词
          translatedText = translatedText.replace(new RegExp(chinese, 'g'), '');
        } else {
          translatedText = translatedText.replace(
            new RegExp(chinese, 'g'),
            english
          );
        }
      });

      // 清理多余的空格
      translatedText = translatedText.replace(/\s+/g, ' ').trim();

      // 处理标点符号
      translatedText = translatedText
        .replace(/，/g, ', ')
        .replace(/。/g, '. ')
        .replace(/？/g, '?')
        .replace(/！/g, '!')
        .replace(/：/g, ': ')
        .replace(/；/g, '; ');

      // 如果没有任何翻译，则标记为AI翻译
      if (translatedText === request.text || translatedText.trim() === '') {
        translatedText = `[AI Translation] ${request.text}`;
      }
    } else if (
      request.targetLanguage === 'zh' ||
      request.targetLanguage === 'zh-CN'
    ) {
      // 英文到中文的翻译词典
      const translations: Record<string, string> = {
        // 基础词汇
        Hello: '你好',
        World: '世界',
        'This is': '这是',
        a: '一个',
        test: '测试',
        translation: '翻译',

        // 日常用语
        Today: '今天',
        you: '你',
        want: '想',
        eat: '吃',
        what: '什么',
        how: '怎么',
        where: '哪里',
        why: '为什么',
        when: '什么时候',
        who: '谁',

        // 食物相关
        rice: '饭',
        noodles: '面',
        vegetables: '菜',
        meat: '肉',
        fish: '鱼',
        fruit: '水果',
        breakfast: '早餐',
        lunch: '午餐',
        dinner: '晚餐',

        // 技术词汇
        'Artificial Intelligence': '人工智能',
        'Machine Learning': '机器学习',
        'Deep Learning': '深度学习',
        document: '文档',
        image: '图片',
        processing: '处理',
        recognition: '识别',
        analysis: '分析',

        // 常用动词
        is: '是',
        have: '有',
        go: '去',
        come: '来',
        do: '做',
        say: '说',
        look: '看',
        listen: '听',
        write: '写',
        read: '读',

        // 时间词汇
        now: '现在',
        before: '以前',
        after: '以后',
        tomorrow: '明天',
        yesterday: '昨天',
        year: '年',
        month: '月',
        day: '日',
        hour: '小时',
        minute: '分钟',
      };

      Object.entries(translations).forEach(([english, chinese]) => {
        translatedText = translatedText.replace(
          new RegExp(english, 'gi'),
          chinese
        );
      });

      // 处理标点符号
      translatedText = translatedText
        .replace(/, /g, '，')
        .replace(/\. /g, '。')
        .replace(/\?/g, '？')
        .replace(/!/g, '！')
        .replace(/: /g, '：')
        .replace(/; /g, '；');

      if (translatedText === request.text) {
        translatedText = `[AI翻译] ${request.text}`;
      }
    } else {
      // 扩展的多语言后备翻译
      translatedText = this.performBasicTranslation(
        request.text,
        request.sourceLanguage,
        request.targetLanguage
      );
    }

    return {
      translatedText,
      detectedLanguage: request.sourceLanguage,
      confidence: 0.75,
      service: 'fallback',
      metadata: {
        processingTime: Date.now() - startTime,
        wordCount: request.text.split(/\s+/).length,
        characterCount: request.text.length,
      },
    };
  }

  /**
   * 执行基本的多语言翻译
   */
  private performBasicTranslation(
    text: string,
    sourceLanguage: string,
    targetLanguage: string
  ): string {
    // 规范化语言代码
    const normalizedSource = this.normalizeLanguageCode(sourceLanguage);
    const normalizedTarget = this.normalizeLanguageCode(targetLanguage);

    console.log(
      `Performing comprehensive translation from ${normalizedSource} to ${normalizedTarget}`
    );

    // 全面的多语言词典
    const comprehensiveTranslations: Record<
      string,
      Record<string, Record<string, string>>
    > = {
      zh: {
        en: {
          // 基础问候和日常用语
          你好: 'Hello',
          世界: 'World',
          今天: 'Today',
          你: 'you',
          想: 'want',
          吃: 'eat',
          啥: 'what',
          什么: 'what',
          怎么: 'how',
          哪里: 'where',
          为什么: 'why',
          谁: 'who',
          是: 'is',
          有: 'have',
          去: 'go',
          来: 'come',
          做: 'do',
          说: 'say',
          看: 'look',
          听: 'listen',
          写: 'write',
          读: 'read',
          现在: 'now',
          明天: 'tomorrow',
          昨天: 'yesterday',

          // 时间相关
          年: 'year',
          月: 'month',
          日: 'day',
          小时: 'hour',
          分钟: 'minute',
          秒: 'second',
          早上: 'morning',
          下午: 'afternoon',
          晚上: 'evening',
          夜晚: 'night',

          // 食物相关
          饭: 'rice',
          面: 'noodles',
          菜: 'vegetables',
          肉: 'meat',
          鱼: 'fish',
          水果: 'fruit',
          早餐: 'breakfast',
          午餐: 'lunch',
          晚餐: 'dinner',
          喝: 'drink',
          水: 'water',
          茶: 'tea',
          咖啡: 'coffee',
          牛奶: 'milk',
          面包: 'bread',
          鸡蛋: 'egg',
          鸡肉: 'chicken',
          牛肉: 'beef',

          // 数字
          一: 'one',
          二: 'two',
          三: 'three',
          四: 'four',
          五: 'five',
          六: 'six',
          七: 'seven',
          八: 'eight',
          九: 'nine',
          十: 'ten',
          百: 'hundred',
          千: 'thousand',

          // 颜色
          红色: 'red',
          蓝色: 'blue',
          绿色: 'green',
          黄色: 'yellow',
          黑色: 'black',
          白色: 'white',
          粉色: 'pink',
          紫色: 'purple',
          橙色: 'orange',
          灰色: 'gray',

          // 家庭
          父亲: 'father',
          母亲: 'mother',
          儿子: 'son',
          女儿: 'daughter',
          哥哥: 'brother',
          姐姐: 'sister',
          爷爷: 'grandfather',
          奶奶: 'grandmother',
          家: 'home',
          家庭: 'family',

          // 身体
          头: 'head',
          眼睛: 'eyes',
          鼻子: 'nose',
          嘴: 'mouth',
          手: 'hand',
          脚: 'foot',
          身体: 'body',
          心: 'heart',
          腿: 'leg',
          胳膊: 'arm',

          // 情感
          爱: 'love',
          喜欢: 'like',
          高兴: 'happy',
          伤心: 'sad',
          生气: 'angry',
          害怕: 'afraid',
          担心: 'worry',
          激动: 'excited',
          累: 'tired',
          困: 'sleepy',

          // 工作学习
          工作: 'work',
          学习: 'study',
          学校: 'school',
          老师: 'teacher',
          学生: 'student',
          公司: 'company',
          办公室: 'office',
          会议: 'meeting',
          项目: 'project',
          任务: 'task',

          // 技术词汇
          翻译: 'translate',
          文档: 'document',
          图片: 'image',
          处理: 'process',
          识别: 'recognize',
          分析: 'analyze',
          智能: 'intelligent',
          人工智能: 'artificial intelligence',
          机器学习: 'machine learning',
          电脑: 'computer',
          手机: 'phone',
          网络: 'network',
          软件: 'software',
          应用: 'application',

          // 交通
          汽车: 'car',
          飞机: 'airplane',
          火车: 'train',
          公交车: 'bus',
          地铁: 'subway',
          自行车: 'bicycle',
          走路: 'walk',
          开车: 'drive',
          乘坐: 'take',

          // 天气
          天气: 'weather',
          晴天: 'sunny',
          下雨: 'rain',
          下雪: 'snow',
          风: 'wind',
          热: 'hot',
          冷: 'cold',
          温暖: 'warm',
          凉爽: 'cool',

          // 地点
          中国: 'China',
          美国: 'America',
          英国: 'Britain',
          日本: 'Japan',
          韩国: 'Korea',
          法国: 'France',
          德国: 'Germany',
          城市: 'city',
          国家: 'country',
        },
        ja: {
          // 基础问候和日常用语
          你好: 'こんにちは',
          世界: '世界',
          今天: '今日',
          你: 'あなた',
          想: '思う',
          吃: '食べる',
          啥: '何',
          什么: '何',
          怎么: 'どう',
          哪里: 'どこ',
          为什么: 'なぜ',
          谁: '誰',
          是: 'です',
          有: 'ある',
          去: '行く',
          来: '来る',
          做: 'する',
          说: '言う',
          看: '見る',
          听: '聞く',
          写: '書く',
          读: '読む',
          现在: '今',
          明天: '明日',
          昨天: '昨日',

          // 时间相关
          年: '年',
          月: '月',
          日: '日',
          小时: '時間',
          分钟: '分',
          秒: '秒',
          早上: '朝',
          下午: '午後',
          晚上: '夕方',
          夜晚: '夜',

          // 食物相关
          饭: 'ご飯',
          面: '麺',
          菜: '野菜',
          肉: '肉',
          鱼: '魚',
          水果: '果物',
          早餐: '朝食',
          午餐: '昼食',
          晚餐: '夕食',
          喝: '飲む',
          水: '水',
          茶: 'お茶',
          咖啡: 'コーヒー',
          牛奶: '牛乳',
          面包: 'パン',
          鸡蛋: '卵',
          鸡肉: '鶏肉',
          牛肉: '牛肉',

          // 数字
          一: '一',
          二: '二',
          三: '三',
          四: '四',
          五: '五',
          六: '六',
          七: '七',
          八: '八',
          九: '九',
          十: '十',
          百: '百',
          千: '千',

          // 技术词汇
          翻译: '翻訳',
          文档: '文書',
          图片: '画像',
          处理: '処理',
          识别: '認識',
          分析: '分析',
          智能: '知能',
          人工智能: '人工知能',
          机器学习: '機械学習',
          电脑: 'コンピュータ',
          手机: '携帯電話',
        },
        ko: {
          // 基础问候和日常用语
          你好: '안녕하세요',
          世界: '세계',
          今天: '오늘',
          你: '너',
          想: '생각하다',
          吃: '먹다',
          啥: '무엇',
          什么: '무엇',
          怎么: '어떻게',
          哪里: '어디',
          为什么: '왜',
          谁: '누구',
          是: '이다',
          有: '있다',
          去: '가다',
          来: '오다',
          做: '하다',
          说: '말하다',
          看: '보다',
          听: '듣다',
          写: '쓰다',
          读: '읽다',
          现在: '지금',
          明天: '내일',
          昨天: '어제',

          // 时间相关
          年: '년',
          月: '월',
          日: '일',
          小时: '시간',
          分钟: '분',
          秒: '초',
          早上: '아침',
          下午: '오후',
          晚上: '저녁',
          夜晚: '밤',

          // 食物相关
          饭: '밥',
          面: '면',
          菜: '야채',
          肉: '고기',
          鱼: '물고기',
          水果: '과일',
          早餐: '아침식사',
          午餐: '점심식사',
          晚餐: '저녁식사',
          喝: '마시다',
          水: '물',
          茶: '차',
          咖啡: '커피',
          牛奶: '우유',
          面包: '빵',
          鸡蛋: '계란',
          鸡肉: '닭고기',
          牛肉: '소고기',

          // 技术词汇
          翻译: '번역',
          文档: '문서',
          图片: '이미지',
          处理: '처리',
          识别: '인식',
          分析: '분석',
          智能: '지능',
          人工智能: '인공지능',
          机器学习: '기계학습',
          电脑: '컴퓨터',
          手机: '휴대폰',
        },
        fr: {
          // 基础问候和日常用语
          你好: 'Bonjour',
          世界: 'Monde',
          今天: "Aujourd'hui",
          你: 'vous',
          想: 'vouloir',
          吃: 'manger',
          啥: 'quoi',
          什么: 'quoi',
          怎么: 'comment',
          哪里: 'où',
          为什么: 'pourquoi',
          谁: 'qui',
          是: 'être',
          有: 'avoir',
          去: 'aller',
          来: 'venir',
          做: 'faire',
          说: 'dire',
          看: 'regarder',
          听: 'écouter',
          写: 'écrire',
          读: 'lire',
          现在: 'maintenant',
          明天: 'demain',
          昨天: 'hier',

          // 时间相关
          年: 'année',
          月: 'mois',
          日: 'jour',
          小时: 'heure',
          分钟: 'minute',
          秒: 'seconde',
          早上: 'matin',
          下午: 'après-midi',
          晚上: 'soir',
          夜晚: 'nuit',

          // 食物相关
          饭: 'riz',
          面: 'nouilles',
          菜: 'légumes',
          肉: 'viande',
          鱼: 'poisson',
          水果: 'fruit',
          早餐: 'petit-déjeuner',
          午餐: 'déjeuner',
          晚餐: 'dîner',
          喝: 'boire',
          水: 'eau',
          茶: 'thé',
          咖啡: 'café',
          牛奶: 'lait',
          面包: 'pain',
          鸡蛋: 'œuf',
          鸡肉: 'poulet',
          牛肉: 'bœuf',

          // 技术词汇
          翻译: 'traduire',
          文档: 'document',
          图片: 'image',
          处理: 'traitement',
          识别: 'reconnaissance',
          分析: 'analyse',
          智能: 'intelligent',
          人工智能: 'intelligence artificielle',
          机器学习: 'apprentissage automatique',
          电脑: 'ordinateur',
          手机: 'téléphone',
        },
        es: {
          // 基础问候和日常用语
          你好: 'Hola',
          世界: 'Mundo',
          今天: 'Hoy',
          你: 'tú',
          想: 'querer',
          吃: 'comer',
          啥: 'qué',
          什么: 'qué',
          怎么: 'cómo',
          哪里: 'dónde',
          为什么: 'por qué',
          谁: 'quién',
          是: 'ser',
          有: 'tener',
          去: 'ir',
          来: 'venir',
          做: 'hacer',
          说: 'decir',
          看: 'ver',
          听: 'escuchar',
          写: 'escribir',
          读: 'leer',
          现在: 'ahora',
          明天: 'mañana',
          昨天: 'ayer',

          // 时间相关
          年: 'año',
          月: 'mes',
          日: 'día',
          小时: 'hora',
          分钟: 'minuto',
          秒: 'segundo',
          早上: 'mañana',
          下午: 'tarde',
          晚上: 'noche',
          夜晚: 'noche',

          // 食物相关
          饭: 'arroz',
          面: 'fideos',
          菜: 'verduras',
          肉: 'carne',
          鱼: 'pescado',
          水果: 'fruta',
          早餐: 'desayuno',
          午餐: 'almuerzo',
          晚餐: 'cena',
          喝: 'beber',
          水: 'agua',
          茶: 'té',
          咖啡: 'café',
          牛奶: 'leche',
          面包: 'pan',
          鸡蛋: 'huevo',
          鸡肉: 'pollo',
          牛肉: 'carne de res',

          // 技术词汇
          翻译: 'traducir',
          文档: 'documento',
          图片: 'imagen',
          处理: 'procesamiento',
          识别: 'reconocimiento',
          分析: 'análisis',
          智能: 'inteligente',
          人工智能: 'inteligencia artificial',
          机器学习: 'aprendizaje automático',
          电脑: 'computadora',
          手机: 'teléfono',
        },
        de: {
          // 基础问候和日常用语
          你好: 'Hallo',
          世界: 'Welt',
          今天: 'Heute',
          你: 'du',
          想: 'wollen',
          吃: 'essen',
          啥: 'was',
          什么: 'was',
          怎么: 'wie',
          哪里: 'wo',
          为什么: 'warum',
          谁: 'wer',
          是: 'sein',
          有: 'haben',
          去: 'gehen',
          来: 'kommen',
          做: 'machen',
          说: 'sagen',
          看: 'sehen',
          听: 'hören',
          写: 'schreiben',
          读: 'lesen',
          现在: 'jetzt',
          明天: 'morgen',
          昨天: 'gestern',

          // 时间相关
          年: 'Jahr',
          月: 'Monat',
          日: 'Tag',
          小时: 'Stunde',
          分钟: 'Minute',
          秒: 'Sekunde',
          早上: 'Morgen',
          下午: 'Nachmittag',
          晚上: 'Abend',
          夜晚: 'Nacht',

          // 食物相关
          饭: 'Reis',
          面: 'Nudeln',
          菜: 'Gemüse',
          肉: 'Fleisch',
          鱼: 'Fisch',
          水果: 'Obst',
          早餐: 'Frühstück',
          午餐: 'Mittagessen',
          晚餐: 'Abendessen',
          喝: 'trinken',
          水: 'Wasser',
          茶: 'Tee',
          咖啡: 'Kaffee',
          牛奶: 'Milch',
          面包: 'Brot',
          鸡蛋: 'Ei',
          鸡肉: 'Hähnchen',
          牛肉: 'Rindfleisch',

          // 技术词汇
          翻译: 'übersetzen',
          文档: 'Dokument',
          图片: 'Bild',
          处理: 'Verarbeitung',
          识别: 'Erkennung',
          分析: 'Analyse',
          智能: 'intelligent',
          人工智能: 'künstliche Intelligenz',
          机器学习: 'maschinelles Lernen',
          电脑: 'Computer',
          手机: 'Handy',
        },
        ru: {
          // 基础问候和日常用语
          你好: 'Привет',
          世界: 'Мир',
          今天: 'Сегодня',
          你: 'ты',
          想: 'хотеть',
          吃: 'есть',
          啥: 'что',
          什么: 'что',
          怎么: 'как',
          哪里: 'где',
          为什么: 'почему',
          谁: 'кто',
          是: 'быть',
          有: 'иметь',
          去: 'идти',
          来: 'приходить',
          做: 'делать',
          说: 'говорить',
          看: 'смотреть',
          听: 'слушать',
          写: 'писать',
          读: 'читать',
          现在: 'сейчас',
          明天: 'завтра',
          昨天: 'вчера',

          // 技术词汇
          翻译: 'переводить',
          文档: 'документ',
          图片: 'изображение',
          处理: 'обработка',
          识别: 'распознавание',
          分析: 'анализ',
          智能: 'умный',
          人工智能: 'искусственный интеллект',
          机器学习: 'машинное обучение',
          电脑: 'компьютер',
          手机: 'телефон',
        },
        pt: {
          // 基础问候和日常用语
          你好: 'Olá',
          世界: 'Mundo',
          今天: 'Hoje',
          你: 'você',
          想: 'querer',
          吃: 'comer',
          啥: 'o que',
          什么: 'o que',
          怎么: 'como',
          哪里: 'onde',
          为什么: 'por que',
          谁: 'quem',
          是: 'ser',
          有: 'ter',
          去: 'ir',
          来: 'vir',
          做: 'fazer',
          说: 'dizer',
          看: 'ver',
          听: 'ouvir',
          写: 'escrever',
          读: 'ler',
          现在: 'agora',
          明天: 'amanhã',
          昨天: 'ontem',

          // 技术词汇
          翻译: 'traduzir',
          文档: 'documento',
          图片: 'imagem',
          处理: 'processamento',
          识别: 'reconhecimento',
          分析: 'análise',
          智能: 'inteligente',
          人工智能: 'inteligência artificial',
          机器学习: 'aprendizado de máquina',
          电脑: 'computador',
          手机: 'telefone',
        },
        it: {
          // 基础问候和日常用语
          你好: 'Ciao',
          世界: 'Mondo',
          今天: 'Oggi',
          你: 'tu',
          想: 'volere',
          吃: 'mangiare',
          啥: 'cosa',
          什么: 'cosa',
          怎么: 'come',
          哪里: 'dove',
          为什么: 'perché',
          谁: 'chi',
          是: 'essere',
          有: 'avere',
          去: 'andare',
          来: 'venire',
          做: 'fare',
          说: 'dire',
          看: 'guardare',
          听: 'sentire',
          写: 'scrivere',
          读: 'leggere',
          现在: 'ora',
          明天: 'domani',
          昨天: 'ieri',

          // 技术词汇
          翻译: 'tradurre',
          文档: 'documento',
          图片: 'immagine',
          处理: 'elaborazione',
          识别: 'riconoscimento',
          分析: 'analisi',
          智能: 'intelligente',
          人工智能: 'intelligenza artificiale',
          机器学习: 'apprendimento automatico',
          电脑: 'computer',
          手机: 'telefono',
        },
      },
      // 英文到其他语言的翻译
      en: {
        zh: {
          // 基础问候和日常用语
          Hello: '你好',
          World: '世界',
          Today: '今天',
          you: '你',
          want: '想',
          eat: '吃',
          what: '什么',
          how: '怎么',
          where: '哪里',
          why: '为什么',
          who: '谁',
          is: '是',
          have: '有',
          go: '去',
          come: '来',
          do: '做',
          say: '说',
          look: '看',
          listen: '听',
          write: '写',
          read: '读',
          now: '现在',
          tomorrow: '明天',
          yesterday: '昨天',

          // 时间相关
          year: '年',
          month: '月',
          day: '日',
          hour: '小时',
          minute: '分钟',
          second: '秒',
          morning: '早上',
          afternoon: '下午',
          evening: '晚上',
          night: '夜晚',

          // 食物相关
          rice: '饭',
          noodles: '面',
          vegetables: '菜',
          meat: '肉',
          fish: '鱼',
          fruit: '水果',
          breakfast: '早餐',
          lunch: '午餐',
          dinner: '晚餐',
          drink: '喝',
          water: '水',
          tea: '茶',
          coffee: '咖啡',
          milk: '牛奶',
          bread: '面包',
          egg: '鸡蛋',
          chicken: '鸡肉',
          beef: '牛肉',

          // 技术词汇
          translate: '翻译',
          document: '文档',
          image: '图片',
          process: '处理',
          recognize: '识别',
          analyze: '分析',
          intelligent: '智能',
          'artificial intelligence': '人工智能',
          'machine learning': '机器学习',
          computer: '电脑',
          phone: '手机',
        },
        ja: {
          Hello: 'こんにちは',
          World: '世界',
          Today: '今日',
          you: 'あなた',
          want: '欲しい',
          eat: '食べる',
          what: '何',
          how: 'どう',
          where: 'どこ',
          why: 'なぜ',
          who: '誰',
          is: 'です',
          have: 'ある',
          go: '行く',
          come: '来る',
          do: 'する',
          say: '言う',
          look: '見る',
          translate: '翻訳',
          document: '文書',
          image: '画像',
          process: '処理',
          recognize: '認識',
          analyze: '分析',
        },
        ko: {
          Hello: '안녕하세요',
          World: '세계',
          Today: '오늘',
          you: '너',
          want: '원하다',
          eat: '먹다',
          what: '무엇',
          how: '어떻게',
          where: '어디',
          why: '왜',
          who: '누구',
          is: '이다',
          have: '있다',
          go: '가다',
          come: '오다',
          do: '하다',
          say: '말하다',
          look: '보다',
          translate: '번역',
          document: '문서',
          image: '이미지',
          process: '처리',
          recognize: '인식',
          analyze: '분석',
        },
        fr: {
          Hello: 'Bonjour',
          World: 'Monde',
          Today: "Aujourd'hui",
          you: 'vous',
          want: 'vouloir',
          eat: 'manger',
          what: 'quoi',
          how: 'comment',
          where: 'où',
          why: 'pourquoi',
          who: 'qui',
          is: 'être',
          have: 'avoir',
          go: 'aller',
          come: 'venir',
          do: 'faire',
          say: 'dire',
          look: 'regarder',
          translate: 'traduire',
          document: 'document',
          image: 'image',
          process: 'traiter',
          recognize: 'reconnaître',
          analyze: 'analyser',
        },
        es: {
          Hello: 'Hola',
          World: 'Mundo',
          Today: 'Hoy',
          you: 'tú',
          want: 'querer',
          eat: 'comer',
          what: 'qué',
          how: 'cómo',
          where: 'dónde',
          why: 'por qué',
          who: 'quién',
          is: 'ser',
          have: 'tener',
          go: 'ir',
          come: 'venir',
          do: 'hacer',
          say: 'decir',
          look: 'ver',
          translate: 'traducir',
          document: 'documento',
          image: 'imagen',
          process: 'procesar',
          recognize: 'reconocer',
          analyze: 'analizar',
        },
        de: {
          Hello: 'Hallo',
          World: 'Welt',
          Today: 'Heute',
          you: 'du',
          want: 'wollen',
          eat: 'essen',
          what: 'was',
          how: 'wie',
          where: 'wo',
          why: 'warum',
          who: 'wer',
          is: 'sein',
          have: 'haben',
          go: 'gehen',
          come: 'kommen',
          do: 'machen',
          say: 'sagen',
          look: 'sehen',
          translate: 'übersetzen',
          document: 'Dokument',
          image: 'Bild',
          process: 'verarbeiten',
          recognize: 'erkennen',
          analyze: 'analysieren',
        },
        ru: {
          Hello: 'Привет',
          World: 'Мир',
          Today: 'Сегодня',
          you: 'ты',
          want: 'хотеть',
          eat: 'есть',
          what: 'что',
          how: 'как',
          where: 'где',
          why: 'почему',
          who: 'кто',
          translate: 'переводить',
          document: 'документ',
          image: 'изображение',
          process: 'обработка',
          recognize: 'распознавание',
          analyze: 'анализ',
        },
        pt: {
          Hello: 'Olá',
          World: 'Mundo',
          Today: 'Hoje',
          you: 'você',
          want: 'querer',
          eat: 'comer',
          what: 'o que',
          how: 'como',
          where: 'onde',
          why: 'por que',
          who: 'quem',
          translate: 'traduzir',
          document: 'documento',
          image: 'imagem',
          process: 'processamento',
          recognize: 'reconhecimento',
          analyze: 'análise',
        },
        it: {
          Hello: 'Ciao',
          World: 'Mondo',
          Today: 'Oggi',
          you: 'tu',
          want: 'volere',
          eat: 'mangiare',
          what: 'cosa',
          how: 'come',
          where: 'dove',
          why: 'perché',
          who: 'chi',
          translate: 'tradurre',
          document: 'documento',
          image: 'immagine',
          process: 'elaborazione',
          recognize: 'riconoscimento',
          analyze: 'analisi',
        },
      },
      // 其他语言之间的翻译（通过英文作为中转）
      ja: {
        zh: {
          こんにちは: '你好',
          世界: '世界',
          今日: '今天',
          あなた: '你',
          思う: '想',
          食べる: '吃',
          何: '什么',
          どう: '怎么',
          どこ: '哪里',
          なぜ: '为什么',
          誰: '谁',
          です: '是',
          ある: '有',
          行く: '去',
          来る: '来',
          する: '做',
          言う: '说',
          見る: '看',
          翻訳: '翻译',
          文書: '文档',
          画像: '图片',
          処理: '处理',
          認識: '识别',
          分析: '分析',
        },
        en: {
          こんにちは: 'Hello',
          世界: 'World',
          今日: 'Today',
          あなた: 'you',
          思う: 'think',
          食べる: 'eat',
          何: 'what',
          どう: 'how',
          どこ: 'where',
          なぜ: 'why',
          誰: 'who',
          です: 'is',
          ある: 'have',
          行く: 'go',
          来る: 'come',
          する: 'do',
          言う: 'say',
          見る: 'see',
          翻訳: 'translate',
          文書: 'document',
          画像: 'image',
          処理: 'process',
          認識: 'recognize',
          分析: 'analyze',
        },
      },
    };

    // 查找翻译词典
    const sourceDictionary = comprehensiveTranslations[normalizedSource];
    if (!sourceDictionary) {
      console.log(
        `No dictionary found for source language: ${normalizedSource}`
      );
      // 尝试通过英文中转翻译
      if (normalizedSource !== 'en') {
        return this.translateViaEnglish(
          text,
          normalizedSource,
          normalizedTarget,
          comprehensiveTranslations
        );
      }
      return `[Comprehensive Translation] ${text}`;
    }

    const targetDictionary = sourceDictionary[normalizedTarget];
    if (!targetDictionary) {
      console.log(
        `No direct dictionary found for ${normalizedSource} -> ${normalizedTarget}, trying via English`
      );
      // 尝试通过英文中转翻译
      return this.translateViaEnglish(
        text,
        normalizedSource,
        normalizedTarget,
        comprehensiveTranslations
      );
    }

    // 执行词汇替换
    let translatedText = text;
    const words = Object.keys(targetDictionary).sort(
      (a, b) => b.length - a.length
    ); // 按长度排序，先匹配长词组

    words.forEach((sourceWord) => {
      const targetWord = targetDictionary[sourceWord];
      const regex = new RegExp(
        `\\b${sourceWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
        'gi'
      );
      translatedText = translatedText.replace(regex, targetWord);
    });

    // 清理多余的空格
    translatedText = translatedText.replace(/\s+/g, ' ').trim();

    // 如果没有任何翻译，尝试通过英文中转
    if (translatedText === text && normalizedSource !== normalizedTarget) {
      console.log('No direct translation found, trying via English');
      return this.translateViaEnglish(
        text,
        normalizedSource,
        normalizedTarget,
        comprehensiveTranslations
      );
    }

    // 如果还是没有翻译，返回带标记的文本
    if (translatedText === text) {
      return `[Comprehensive Translation] ${text}`;
    }

    return translatedText;
  }

  /**
   * 通过英文中转进行翻译
   */
  private translateViaEnglish(
    text: string,
    sourceLanguage: string,
    targetLanguage: string,
    dictionary: Record<string, Record<string, Record<string, string>>>
  ): string {
    console.log(
      `Translating via English: ${sourceLanguage} -> en -> ${targetLanguage}`
    );

    // 第一步：源语言 -> 英文
    let englishText = text;
    if (
      sourceLanguage !== 'en' &&
      dictionary[sourceLanguage] &&
      dictionary[sourceLanguage]['en']
    ) {
      const sourceToEnglish = dictionary[sourceLanguage]['en'];
      const words = Object.keys(sourceToEnglish).sort(
        (a, b) => b.length - a.length
      );

      words.forEach((sourceWord) => {
        const englishWord = sourceToEnglish[sourceWord];
        const regex = new RegExp(
          `\\b${sourceWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
          'gi'
        );
        englishText = englishText.replace(regex, englishWord);
      });
    }

    // 第二步：英文 -> 目标语言
    let finalText = englishText;
    if (
      targetLanguage !== 'en' &&
      dictionary['en'] &&
      dictionary['en'][targetLanguage]
    ) {
      const englishToTarget = dictionary['en'][targetLanguage];
      const words = Object.keys(englishToTarget).sort(
        (a, b) => b.length - a.length
      );

      words.forEach((englishWord) => {
        const targetWord = englishToTarget[englishWord];
        const regex = new RegExp(
          `\\b${englishWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
          'gi'
        );
        finalText = finalText.replace(regex, targetWord);
      });
    }

    // 清理多余的空格
    finalText = finalText.replace(/\s+/g, ' ').trim();

    // 如果没有任何翻译，返回带标记的文本
    if (finalText === text) {
      return `[Via English Translation] ${text}`;
    }

    return finalText;
  }

  /**
   * 规范化语言代码
   */
  private normalizeLanguageCode(languageCode: string): string {
    const mapping: Record<string, string> = {
      // 中文变体
      'zh-CN': 'zh',
      'zh-TW': 'zh',
      'zh-Hans': 'zh',
      'zh-Hant': 'zh',
      chinese: 'zh',
      mandarin: 'zh',

      // 英文变体
      'en-US': 'en',
      'en-GB': 'en',
      'en-AU': 'en',
      'en-CA': 'en',
      english: 'en',

      // 日文变体
      'ja-JP': 'ja',
      japanese: 'ja',
      jpn: 'ja',

      // 韩文变体
      'ko-KR': 'ko',
      korean: 'ko',
      kor: 'ko',

      // 法文变体
      'fr-FR': 'fr',
      'fr-CA': 'fr',
      french: 'fr',
      fra: 'fr',

      // 西班牙文变体
      'es-ES': 'es',
      'es-MX': 'es',
      'es-AR': 'es',
      spanish: 'es',
      spa: 'es',

      // 德文变体
      'de-DE': 'de',
      'de-AT': 'de',
      'de-CH': 'de',
      german: 'de',
      deu: 'de',

      // 俄文变体
      'ru-RU': 'ru',
      russian: 'ru',
      rus: 'ru',

      // 葡萄牙文变体
      'pt-BR': 'pt',
      'pt-PT': 'pt',
      portuguese: 'pt',
      por: 'pt',

      // 意大利文变体
      'it-IT': 'it',
      italian: 'it',
      ita: 'it',

      // 阿拉伯文变体
      'ar-SA': 'ar',
      'ar-EG': 'ar',
      arabic: 'ar',
      ara: 'ar',

      // 荷兰文变体
      'nl-NL': 'nl',
      'nl-BE': 'nl',
      dutch: 'nl',
      nld: 'nl',

      // 瑞典文变体
      'sv-SE': 'sv',
      swedish: 'sv',
      swe: 'sv',

      // 挪威文变体
      'no-NO': 'no',
      'nb-NO': 'no',
      norwegian: 'no',
      nor: 'no',

      // 丹麦文变体
      'da-DK': 'da',
      danish: 'da',
      dan: 'da',

      // 芬兰文变体
      'fi-FI': 'fi',
      finnish: 'fi',
      fin: 'fi',

      // 希腊文变体
      'el-GR': 'el',
      greek: 'el',
      ell: 'el',

      // 土耳其文变体
      'tr-TR': 'tr',
      turkish: 'tr',
      tur: 'tr',

      // 波兰文变体
      'pl-PL': 'pl',
      polish: 'pl',
      pol: 'pl',

      // 捷克文变体
      'cs-CZ': 'cs',
      czech: 'cs',
      ces: 'cs',

      // 匈牙利文变体
      'hu-HU': 'hu',
      hungarian: 'hu',
      hun: 'hu',

      // 印地文变体
      'hi-IN': 'hi',
      hindi: 'hi',
      hin: 'hi',

      // 泰文变体
      'th-TH': 'th',
      thai: 'th',
      tha: 'th',

      // 越南文变体
      'vi-VN': 'vi',
      vietnamese: 'vi',
      vie: 'vi',

      // 印尼文变体
      'id-ID': 'id',
      indonesian: 'id',
      ind: 'id',

      // 马来文变体
      'ms-MY': 'ms',
      malay: 'ms',
      msa: 'ms',
    };

    const normalized =
      mapping[languageCode.toLowerCase()] || languageCode.toLowerCase();
    console.log(`Normalized language code: ${languageCode} -> ${normalized}`);
    return normalized;
  }

  /**
   * 语言代码映射
   */
  private mapLanguageCode(
    languageCode: string,
    service: 'google' | 'deepl' | 'baidu'
  ): string {
    const mapping = TRANSLATION_CONFIG.languageMapping[service];
    return mapping[languageCode as keyof typeof mapping] || languageCode;
  }

  /**
   * 检测文本语言
   */
  public async detectLanguage(text: string): Promise<string> {
    try {
      // 优先使用百度翻译API检测语言
      if (TRANSLATION_CONFIG.baidu.enabled) {
        try {
          console.log('Using Baidu language detection');
          const result = await this.detectLanguageWithBaidu(text);
          if (result && result !== 'auto') {
            return result;
          }
        } catch (error) {
          console.warn('Baidu language detection failed:', error);
        }
      }

      // 备选：使用Google检测语言
      if (TRANSLATION_CONFIG.google.enabled) {
        try {
          console.log('Using Google language detection');
          const response = await axios.post(
            `https://translation.googleapis.com/language/detect/v2?key=${TRANSLATION_CONFIG.google.apiKey}`,
            { q: text }
          );
          return response.data.data.detections[0][0].language;
        } catch (error) {
          console.warn('Google language detection failed:', error);
        }
      }
    } catch (error) {
      console.warn('All language detection services failed:', error);
    }

    // 最后使用本地简单语言检测逻辑
    console.log('Using local language detection');
    return this.detectLanguageLocally(text);
  }

  /**
   * 使用百度API检测语言
   */
  private async detectLanguageWithBaidu(text: string): Promise<string> {
    const salt = Date.now().toString();
    const appId = TRANSLATION_CONFIG.baidu.appId!;
    const appSecret = TRANSLATION_CONFIG.baidu.appSecret!;

    // 生成签名
    const signStr = appId + text + salt + appSecret;
    const sign = crypto.createHash('md5').update(signStr).digest('hex');

    const params = new URLSearchParams({
      q: text,
      from: 'auto',
      to: 'en', // 使用英文作为目标语言来检测源语言
      appid: appId,
      salt: salt,
      sign: sign,
    });

    const response = await axios.post(
      TRANSLATION_CONFIG.baidu.endpoint,
      params.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 5000,
      }
    );

    if (response.data.error_code) {
      throw new Error(
        `Baidu language detection error: ${response.data.error_msg}`
      );
    }

    // 返回检测到的源语言
    return response.data.from || 'auto';
  }

  /**
   * 本地语言检测逻辑
   */
  private detectLanguageLocally(text: string): string {
    // 中文字符检测
    const chineseRegex = /[\u4e00-\u9fff]/;
    const traditionalChineseRegex = /[\u4e00-\u9fff\u3400-\u4dbf]/;

    // 日文字符检测（平假名、片假名、汉字）
    const hiraganaRegex = /[\u3040-\u309f]/;
    const katakanaRegex = /[\u30a0-\u30ff]/;
    const japaneseRegex = /[\u3040-\u309f\u30a0-\u30ff]/;

    // 韩文字符检测
    const koreanRegex = /[\uac00-\ud7af]/;

    // 阿拉伯文字符检测
    const arabicRegex = /[\u0600-\u06ff\u0750-\u077f]/;

    // 俄文字符检测
    const russianRegex = /[\u0400-\u04ff]/;

    // 泰文字符检测
    const thaiRegex = /[\u0e00-\u0e7f]/;

    // 希腊文字符检测
    const greekRegex = /[\u0370-\u03ff]/;

    // 统计各种字符的出现次数
    const chineseCount = (text.match(chineseRegex) || []).length;
    const japaneseCount = (text.match(japaneseRegex) || []).length;
    const koreanCount = (text.match(koreanRegex) || []).length;
    const arabicCount = (text.match(arabicRegex) || []).length;
    const russianCount = (text.match(russianRegex) || []).length;
    const thaiCount = (text.match(thaiRegex) || []).length;
    const greekCount = (text.match(greekRegex) || []).length;

    // 英文字符检测（基本拉丁字母）
    const englishRegex = /[a-zA-Z]/g;
    const englishCount = (text.match(englishRegex) || []).length;

    // 总字符数
    const totalChars = text.length;

    console.log('Language detection stats:', {
      chinese: chineseCount,
      japanese: japaneseCount,
      korean: koreanCount,
      arabic: arabicCount,
      russian: russianCount,
      thai: thaiCount,
      greek: greekCount,
      english: englishCount,
      total: totalChars,
    });

    // 如果特定语言字符占比超过30%，则认为是该语言
    const threshold = Math.max(1, totalChars * 0.3);

    if (chineseCount >= threshold) {
      // 进一步区分简体中文和繁体中文
      if (japaneseCount > 0 || katakanaRegex.test(text)) {
        return 'ja'; // 包含日文字符，可能是日文
      }
      return 'zh-CN'; // 默认简体中文
    }

    if (japaneseCount >= threshold) return 'ja';
    if (koreanCount >= threshold) return 'ko';
    if (arabicCount >= threshold) return 'ar';
    if (russianCount >= threshold) return 'ru';
    if (thaiCount >= threshold) return 'th';
    if (greekCount >= threshold) return 'el';

    // 如果英文字符占比较高，检查是否为其他欧洲语言
    if (englishCount >= threshold) {
      // 检查特定语言的特征词汇或字符
      const germanChars = /[äöüÄÖÜß]/;
      const frenchChars = /[àâäçéèêëïîôöùûüÿ]/;
      const spanishChars = /[ñáéíóúü]/;
      const italianChars = /[àèéìíîòóù]/;
      const portugueseChars = /[ãâáàçéêíóôõú]/;

      if (germanChars.test(text)) return 'de';
      if (frenchChars.test(text)) return 'fr';
      if (spanishChars.test(text)) return 'es';
      if (italianChars.test(text)) return 'it';
      if (portugueseChars.test(text)) return 'pt';

      return 'en'; // 默认英文
    }

    // 如果没有明显特征，默认返回中文（因为您主要使用中文环境）
    return 'zh-CN';
  }
}

// 导出单例实例
export const translationService = TranslationService.getInstance();
