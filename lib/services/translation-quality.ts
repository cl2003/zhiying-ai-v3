// 翻译质量检查服务
export interface QualityMetrics {
  confidence: number;
  accuracy: number;
  fluency: number;
  completeness: number;
  consistency: number;
  terminology: number;
}

export interface QualityIssue {
  type:
    | 'terminology'
    | 'grammar'
    | 'consistency'
    | 'completeness'
    | 'formatting';
  severity: 'low' | 'medium' | 'high' | 'critical';
  position: {
    start: number;
    end: number;
    line?: number;
    column?: number;
  };
  originalText: string;
  translatedText: string;
  suggestion?: string;
  description: string;
}

export interface QualityReport {
  overall: QualityMetrics;
  issues: QualityIssue[];
  suggestions: string[];
  statistics: {
    wordCount: number;
    characterCount: number;
    sentenceCount: number;
    paragraphCount: number;
    processingTime: number;
  };
  languagePair: {
    source: string;
    target: string;
  };
}

// 术语词典接口
export interface TerminologyDictionary {
  domain: string;
  terms: TerminologyEntry[];
}

export interface TerminologyEntry {
  source: string;
  target: string;
  domain: string;
  confidence: number;
  context?: string;
  alternatives?: string[];
}

// 翻译质量检查器类
export class TranslationQualityChecker {
  private static instance: TranslationQualityChecker;
  private terminologyDictionaries: Map<string, TerminologyDictionary> =
    new Map();

  private constructor() {
    this.initializeTerminologyDictionaries();
  }

  public static getInstance(): TranslationQualityChecker {
    if (!TranslationQualityChecker.instance) {
      TranslationQualityChecker.instance = new TranslationQualityChecker();
    }
    return TranslationQualityChecker.instance;
  }

  /**
   * 检查翻译质量
   */
  public async checkTranslationQuality(
    originalText: string,
    translatedText: string,
    sourceLanguage: string,
    targetLanguage: string,
    documentType?: string
  ): Promise<QualityReport> {
    const startTime = Date.now();

    try {
      // 并行执行各种质量检查
      const [
        confidenceScore,
        accuracyScore,
        fluencyScore,
        completenessScore,
        consistencyScore,
        terminologyScore,
        issues,
        suggestions,
      ] = await Promise.all([
        this.checkConfidence(originalText, translatedText),
        this.checkAccuracy(
          originalText,
          translatedText,
          sourceLanguage,
          targetLanguage
        ),
        this.checkFluency(translatedText, targetLanguage),
        this.checkCompleteness(originalText, translatedText),
        this.checkConsistency(originalText, translatedText),
        this.checkTerminology(originalText, translatedText, documentType),
        this.findQualityIssues(
          originalText,
          translatedText,
          sourceLanguage,
          targetLanguage
        ),
        this.generateSuggestions(
          originalText,
          translatedText,
          sourceLanguage,
          targetLanguage
        ),
      ]);

      const processingTime = Date.now() - startTime;

      return {
        overall: {
          confidence: confidenceScore,
          accuracy: accuracyScore,
          fluency: fluencyScore,
          completeness: completenessScore,
          consistency: consistencyScore,
          terminology: terminologyScore,
        },
        issues,
        suggestions,
        statistics: {
          wordCount: this.countWords(translatedText),
          characterCount: translatedText.length,
          sentenceCount: this.countSentences(translatedText),
          paragraphCount: this.countParagraphs(translatedText),
          processingTime,
        },
        languagePair: {
          source: sourceLanguage,
          target: targetLanguage,
        },
      };
    } catch (error) {
      console.error('Quality check error:', error);
      throw error;
    }
  }

  /**
   * 批量质量检查
   */
  public async batchQualityCheck(
    translations: Array<{
      original: string;
      translated: string;
      sourceLanguage: string;
      targetLanguage: string;
      documentType?: string;
    }>,
    onProgress?: (completed: number, total: number) => void
  ): Promise<QualityReport[]> {
    const reports: QualityReport[] = [];

    for (let i = 0; i < translations.length; i++) {
      const translation = translations[i];
      try {
        const report = await this.checkTranslationQuality(
          translation.original,
          translation.translated,
          translation.sourceLanguage,
          translation.targetLanguage,
          translation.documentType
        );
        reports.push(report);
        onProgress?.(i + 1, translations.length);
      } catch (error) {
        console.error(`Quality check failed for translation ${i}:`, error);
        // 继续处理其他翻译
      }
    }

    return reports;
  }

  /**
   * 添加术语词典
   */
  public addTerminologyDictionary(dictionary: TerminologyDictionary): void {
    this.terminologyDictionaries.set(dictionary.domain, dictionary);
  }

  /**
   * 获取术语建议
   */
  public getTerminologySuggestions(
    text: string,
    domain?: string
  ): TerminologyEntry[] {
    const suggestions: TerminologyEntry[] = [];
    const dictionaries = domain
      ? [this.terminologyDictionaries.get(domain)].filter(Boolean)
      : Array.from(this.terminologyDictionaries.values());

    for (const dictionary of dictionaries) {
      if (!dictionary) continue;

      for (const term of dictionary.terms) {
        if (text.toLowerCase().includes(term.source.toLowerCase())) {
          suggestions.push(term);
        }
      }
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }

  // 私有方法：检查置信度
  private async checkConfidence(
    originalText: string,
    translatedText: string
  ): Promise<number> {
    // 基于长度比例、字符分布等因素计算置信度
    const lengthRatio = translatedText.length / originalText.length;
    const lengthScore = Math.max(0, 1 - Math.abs(lengthRatio - 1));

    // 检查是否有明显的翻译错误标志
    const errorPatterns = [
      /\[.*?\]/g, // 方括号内容（通常是未翻译的标记）
      /\{.*?\}/g, // 花括号内容
      /ERROR/gi,
      /TRANSLATION/gi,
    ];

    let errorPenalty = 0;
    for (const pattern of errorPatterns) {
      const matches = translatedText.match(pattern);
      if (matches) {
        errorPenalty += matches.length * 0.1;
      }
    }

    return Math.max(0, Math.min(1, lengthScore - errorPenalty));
  }

  // 私有方法：检查准确性
  private async checkAccuracy(
    originalText: string,
    translatedText: string,
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<number> {
    // 模拟准确性检查
    // 实际实现可能需要调用专门的评估API

    // 检查数字、日期、专有名词是否保持一致
    const numbers = this.extractNumbers(originalText);
    const translatedNumbers = this.extractNumbers(translatedText);
    const numberAccuracy = this.calculateSetSimilarity(
      numbers,
      translatedNumbers
    );

    const dates = this.extractDates(originalText);
    const translatedDates = this.extractDates(translatedText);
    const dateAccuracy = this.calculateSetSimilarity(dates, translatedDates);

    // 综合评分
    return (numberAccuracy + dateAccuracy) / 2;
  }

  // 私有方法：检查流畅性
  private async checkFluency(
    translatedText: string,
    targetLanguage: string
  ): Promise<number> {
    // 检查语法和流畅性
    const fluencyScore = 0.9; // 基础分数

    // 检查重复词汇
    const words = translatedText.toLowerCase().split(/\s+/);
    const wordFreq = new Map<string, number>();
    for (const word of words) {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    }

    // 计算重复度惩罚
    let repetitionPenalty = 0;
    for (const [word, freq] of wordFreq) {
      if (freq > 3 && word.length > 3) {
        repetitionPenalty += (freq - 3) * 0.02;
      }
    }

    // 检查句子长度分布
    const sentences = translatedText.split(/[.!?]+/).filter((s) => s.trim());
    const avgSentenceLength =
      sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
    const lengthVariation = this.calculateVariation(
      sentences.map((s) => s.length)
    );

    const lengthScore = lengthVariation > 10 ? 0.1 : -0.1; // 适当的长度变化是好的

    return Math.max(
      0,
      Math.min(1, fluencyScore - repetitionPenalty + lengthScore)
    );
  }

  // 私有方法：检查完整性
  private async checkCompleteness(
    originalText: string,
    translatedText: string
  ): Promise<number> {
    // 检查翻译是否完整
    const originalSentences = originalText
      .split(/[.!?]+/)
      .filter((s) => s.trim());
    const translatedSentences = translatedText
      .split(/[.!?]+/)
      .filter((s) => s.trim());

    const sentenceRatio = Math.min(
      1,
      translatedSentences.length / originalSentences.length
    );

    // 检查是否有明显的遗漏标志
    const incompletionMarkers = [
      '...',
      '[...]',
      '（省略）',
      '(omitted)',
      '未翻译',
      'untranslated',
    ];

    let incompletionPenalty = 0;
    for (const marker of incompletionMarkers) {
      if (translatedText.toLowerCase().includes(marker.toLowerCase())) {
        incompletionPenalty += 0.2;
      }
    }

    return Math.max(0, Math.min(1, sentenceRatio - incompletionPenalty));
  }

  // 私有方法：检查一致性
  private async checkConsistency(
    originalText: string,
    translatedText: string
  ): Promise<number> {
    // 检查术语翻译的一致性
    const originalTerms = this.extractTerms(originalText);
    const translatedTerms = this.extractTerms(translatedText);

    // 检查重复术语是否翻译一致
    const consistencyScore = 1.0;
    const termTranslations = new Map<string, Set<string>>();

    // 这里需要更复杂的对齐算法，暂时使用简化版本
    for (const term of originalTerms) {
      if (!termTranslations.has(term)) {
        termTranslations.set(term, new Set());
      }
      // 简化：假设对应位置的术语是翻译关系
      // 实际实现需要更精确的对齐
    }

    return consistencyScore;
  }

  // 私有方法：检查术语准确性
  private async checkTerminology(
    originalText: string,
    translatedText: string,
    documentType?: string
  ): Promise<number> {
    if (!documentType) return 0.9; // 默认分数

    const dictionary = this.terminologyDictionaries.get(documentType);
    if (!dictionary) return 0.9;

    let correctTerms = 0;
    let totalTerms = 0;

    for (const entry of dictionary.terms) {
      if (originalText.toLowerCase().includes(entry.source.toLowerCase())) {
        totalTerms++;
        if (translatedText.toLowerCase().includes(entry.target.toLowerCase())) {
          correctTerms++;
        }
      }
    }

    return totalTerms > 0 ? correctTerms / totalTerms : 0.9;
  }

  // 私有方法：查找质量问题
  private async findQualityIssues(
    originalText: string,
    translatedText: string,
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<QualityIssue[]> {
    const issues: QualityIssue[] = [];

    // 检查未翻译的内容
    const untranslatedPatterns = [
      /\[.*?\]/g,
      /\{.*?\}/g,
      /ERROR/gi,
      /UNTRANSLATED/gi,
    ];

    for (const pattern of untranslatedPatterns) {
      const matches = Array.from(translatedText.matchAll(pattern));
      for (const match of matches) {
        issues.push({
          type: 'completeness',
          severity: 'high',
          position: {
            start: match.index || 0,
            end: (match.index || 0) + match[0].length,
          },
          originalText: match[0],
          translatedText: match[0],
          description: '检测到未翻译的内容',
          suggestion: '请完成此部分的翻译',
        });
      }
    }

    // 检查格式问题
    const formatIssues = this.checkFormatting(originalText, translatedText);
    issues.push(...formatIssues);

    return issues;
  }

  // 私有方法：生成改进建议
  private async generateSuggestions(
    originalText: string,
    translatedText: string,
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<string[]> {
    const suggestions: string[] = [];

    // 基于检测到的问题生成建议
    if (translatedText.length < originalText.length * 0.5) {
      suggestions.push('翻译内容可能过于简短，建议检查是否有遗漏的内容');
    }

    if (translatedText.length > originalText.length * 2) {
      suggestions.push('翻译内容可能过于冗长，建议精简表达');
    }

    const repetitiveWords = this.findRepetitiveWords(translatedText);
    if (repetitiveWords.length > 0) {
      suggestions.push(
        `检测到重复词汇：${repetitiveWords.join(', ')}，建议使用同义词替换`
      );
    }

    return suggestions;
  }

  // 工具方法：提取数字
  private extractNumbers(text: string): string[] {
    const numberPattern = /\d+(?:\.\d+)?/g;
    return text.match(numberPattern) || [];
  }

  // 工具方法：提取日期
  private extractDates(text: string): string[] {
    const datePatterns = [
      /\d{4}[-/]\d{1,2}[-/]\d{1,2}/g,
      /\d{1,2}[-/]\d{1,2}[-/]\d{4}/g,
      /\d{4}年\d{1,2}月\d{1,2}日/g,
    ];

    const dates: string[] = [];
    for (const pattern of datePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        dates.push(...matches);
      }
    }

    return dates;
  }

  // 工具方法：计算集合相似度
  private calculateSetSimilarity(set1: string[], set2: string[]): number {
    if (set1.length === 0 && set2.length === 0) return 1;
    if (set1.length === 0 || set2.length === 0) return 0;

    const intersection = set1.filter((item) => set2.includes(item));
    const union = [...new Set([...set1, ...set2])];

    return intersection.length / union.length;
  }

  // 工具方法：计算变异度
  private calculateVariation(numbers: number[]): number {
    if (numbers.length === 0) return 0;

    const mean = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
    const variance =
      numbers.reduce((sum, n) => sum + Math.pow(n - mean, 2), 0) /
      numbers.length;

    return Math.sqrt(variance);
  }

  // 工具方法：提取术语
  private extractTerms(text: string): string[] {
    // 简化的术语提取，实际应该使用更复杂的NLP技术
    const words = text.split(/\s+/).filter((word) => word.length > 3);
    return [...new Set(words)];
  }

  // 工具方法：检查格式问题
  private checkFormatting(
    originalText: string,
    translatedText: string
  ): QualityIssue[] {
    const issues: QualityIssue[] = [];

    // 检查标点符号
    const originalPunctuation = originalText.match(/[.!?;:,]/g) || [];
    const translatedPunctuation = translatedText.match(/[.!?;:,]/g) || [];

    if (
      Math.abs(originalPunctuation.length - translatedPunctuation.length) > 2
    ) {
      issues.push({
        type: 'formatting',
        severity: 'medium',
        position: { start: 0, end: translatedText.length },
        originalText: originalText,
        translatedText: translatedText,
        description: '标点符号数量差异较大',
        suggestion: '检查标点符号的使用是否正确',
      });
    }

    return issues;
  }

  // 工具方法：查找重复词汇
  private findRepetitiveWords(text: string): string[] {
    const words = text.toLowerCase().split(/\s+/);
    const wordFreq = new Map<string, number>();

    for (const word of words) {
      if (word.length > 3) {
        wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
      }
    }

    return Array.from(wordFreq.entries())
      .filter(([word, freq]) => freq > 3)
      .map(([word]) => word);
  }

  // 工具方法：统计词数
  private countWords(text: string): number {
    return text.split(/\s+/).filter((word) => word.trim()).length;
  }

  // 工具方法：统计句数
  private countSentences(text: string): number {
    return text.split(/[.!?]+/).filter((s) => s.trim()).length;
  }

  // 工具方法：统计段落数
  private countParagraphs(text: string): number {
    return text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  }

  // 初始化术语词典
  private initializeTerminologyDictionaries(): void {
    // 添加一些基础术语词典
    this.addTerminologyDictionary({
      domain: 'legal',
      terms: [
        {
          source: '合同',
          target: 'contract',
          domain: 'legal',
          confidence: 0.95,
        },
        {
          source: '协议',
          target: 'agreement',
          domain: 'legal',
          confidence: 0.95,
        },
        { source: '条款', target: 'clause', domain: 'legal', confidence: 0.9 },
        { source: '当事人', target: 'party', domain: 'legal', confidence: 0.9 },
      ],
    });

    this.addTerminologyDictionary({
      domain: 'academic',
      terms: [
        {
          source: '研究',
          target: 'research',
          domain: 'academic',
          confidence: 0.95,
        },
        {
          source: '方法',
          target: 'method',
          domain: 'academic',
          confidence: 0.9,
        },
        {
          source: '结果',
          target: 'result',
          domain: 'academic',
          confidence: 0.9,
        },
        {
          source: '结论',
          target: 'conclusion',
          domain: 'academic',
          confidence: 0.9,
        },
      ],
    });

    this.addTerminologyDictionary({
      domain: 'business',
      terms: [
        {
          source: '公司',
          target: 'company',
          domain: 'business',
          confidence: 0.95,
        },
        {
          source: '业务',
          target: 'business',
          domain: 'business',
          confidence: 0.9,
        },
        {
          source: '客户',
          target: 'customer',
          domain: 'business',
          confidence: 0.9,
        },
        {
          source: '市场',
          target: 'market',
          domain: 'business',
          confidence: 0.9,
        },
      ],
    });
  }
}

// 导出单例实例
export const translationQualityChecker =
  TranslationQualityChecker.getInstance();
