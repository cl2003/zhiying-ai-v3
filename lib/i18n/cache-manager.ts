'use client';

// 缓存项类型
interface CacheItem<T = any> {
  data: T;
  timestamp: number;
  expiry: number;
  version?: string;
  size?: number;
}

// 缓存统计类型
interface CacheStats {
  totalItems: number;
  totalSize: number;
  hitRate: number;
  missRate: number;
  oldestItem: number;
  newestItem: number;
}

// 缓存配置类型
interface CacheConfig {
  maxSize: number; // 最大缓存大小（字节）
  maxItems: number; // 最大缓存项数
  defaultTTL: number; // 默认过期时间（毫秒）
  cleanupInterval: number; // 清理间隔（毫秒）
  compressionEnabled: boolean; // 是否启用压缩
}

// 翻译缓存管理器类
export class TranslationCacheManager {
  private cache: Map<string, CacheItem> = new Map();
  private stats = {
    hits: 0,
    misses: 0,
    totalRequests: 0,
  };
  private cleanupTimer: NodeJS.Timeout | null = null;
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      maxSize: 10 * 1024 * 1024, // 10MB
      maxItems: 1000,
      defaultTTL: 60 * 60 * 1000, // 1小时
      cleanupInterval: 5 * 60 * 1000, // 5分钟
      compressionEnabled: false,
      ...config,
    };

    this.startCleanupTimer();
  }

  // 启动清理定时器
  private startCleanupTimer(): void {
    if (typeof window === 'undefined') return;

    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  // 停止清理定时器
  private stopCleanupTimer(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  // 生成缓存键
  private generateKey(
    language: string,
    namespace?: string,
    version?: string
  ): string {
    const parts = [language];
    if (namespace) parts.push(namespace);
    if (version) parts.push(version);
    return parts.join(':');
  }

  // 计算数据大小
  private calculateSize(data: any): number {
    try {
      return new Blob([JSON.stringify(data)]).size;
    } catch {
      // 简单估算
      return JSON.stringify(data).length * 2;
    }
  }

  // 压缩数据（简单的JSON字符串压缩）
  private compressData(data: any): string {
    if (!this.config.compressionEnabled) {
      return JSON.stringify(data);
    }

    // 这里可以使用更高级的压缩算法，如LZ-string
    const jsonString = JSON.stringify(data);

    // 简单的重复字符压缩示例
    return jsonString.replace(/(.)\1{2,}/g, (match, char) => {
      return `${char}*${match.length}`;
    });
  }

  // 解压数据
  private decompressData(compressedData: string): any {
    if (!this.config.compressionEnabled) {
      return JSON.parse(compressedData);
    }

    // 解压重复字符
    const decompressed = compressedData.replace(
      /(.)\*(\d+)/g,
      (match, char, count) => {
        return char.repeat(parseInt(count));
      }
    );

    return JSON.parse(decompressed);
  }

  // 设置缓存
  set(
    language: string,
    data: any,
    options: {
      namespace?: string;
      ttl?: number;
      version?: string;
    } = {}
  ): boolean {
    const key = this.generateKey(language, options.namespace, options.version);
    const now = Date.now();
    const ttl = options.ttl || this.config.defaultTTL;
    const size = this.calculateSize(data);

    // 检查是否超过最大项数限制
    if (this.cache.size >= this.config.maxItems && !this.cache.has(key)) {
      this.evictLRU();
    }

    // 检查是否超过最大大小限制
    const currentSize = this.getCurrentSize();
    if (currentSize + size > this.config.maxSize && !this.cache.has(key)) {
      this.evictBySize(size);
    }

    try {
      const compressedData = this.compressData(data);

      const cacheItem: CacheItem = {
        data: compressedData,
        timestamp: now,
        expiry: now + ttl,
        version: options.version,
        size,
      };

      this.cache.set(key, cacheItem);
      return true;
    } catch (error) {
      console.error('Failed to set cache item:', error);
      return false;
    }
  }

  // 获取缓存
  get(
    language: string,
    options: {
      namespace?: string;
      version?: string;
    } = {}
  ): any | null {
    this.stats.totalRequests++;

    const key = this.generateKey(language, options.namespace, options.version);
    const item = this.cache.get(key);

    if (!item) {
      this.stats.misses++;
      return null;
    }

    const now = Date.now();

    // 检查是否过期
    if (now > item.expiry) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    // 检查版本是否匹配
    if (options.version && item.version && item.version !== options.version) {
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;

    try {
      return this.decompressData(item.data);
    } catch (error) {
      console.error('Failed to decompress cache item:', error);
      this.cache.delete(key);
      return null;
    }
  }

  // 检查缓存是否存在
  has(
    language: string,
    options: {
      namespace?: string;
      version?: string;
    } = {}
  ): boolean {
    const key = this.generateKey(language, options.namespace, options.version);
    const item = this.cache.get(key);

    if (!item) return false;

    const now = Date.now();
    if (now > item.expiry) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  // 删除缓存
  delete(
    language: string,
    options: {
      namespace?: string;
      version?: string;
    } = {}
  ): boolean {
    const key = this.generateKey(language, options.namespace, options.version);
    return this.cache.delete(key);
  }

  // 清空指定语言的所有缓存
  clearLanguage(language: string): number {
    let deletedCount = 0;

    const keys = Array.from(this.cache.keys());
    for (const key of keys) {
      if (key.startsWith(`${language}:`)) {
        this.cache.delete(key);
        deletedCount++;
      }
    }

    return deletedCount;
  }

  // 清空所有缓存
  clear(): void {
    this.cache.clear();
    this.stats = { hits: 0, misses: 0, totalRequests: 0 };
  }

  // 获取当前缓存大小
  private getCurrentSize(): number {
    let totalSize = 0;
    for (const [, item] of this.cache) {
      totalSize += item.size || 0;
    }
    return totalSize;
  }

  // LRU淘汰策略
  private evictLRU(): void {
    let oldestKey: string | null = null;
    let oldestTime = Date.now();

    for (const [key, item] of this.cache) {
      if (item.timestamp < oldestTime) {
        oldestTime = item.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  // 按大小淘汰
  private evictBySize(requiredSize: number): void {
    const items = Array.from(this.cache.entries()).sort(
      ([, a], [, b]) => a.timestamp - b.timestamp
    );

    let freedSize = 0;
    for (const [key, item] of items) {
      this.cache.delete(key);
      freedSize += item.size || 0;

      if (freedSize >= requiredSize) {
        break;
      }
    }
  }

  // 清理过期项
  private cleanup(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, item] of this.cache) {
      if (now > item.expiry) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach((key) => this.cache.delete(key));

    if (expiredKeys.length > 0) {
      console.log(`Cleaned up ${expiredKeys.length} expired cache items`);
    }
  }

  // 获取缓存统计
  getStats(): CacheStats {
    const items = Array.from(this.cache.values());
    const totalSize = this.getCurrentSize();
    const hitRate =
      this.stats.totalRequests > 0
        ? (this.stats.hits / this.stats.totalRequests) * 100
        : 0;
    const missRate = 100 - hitRate;

    const timestamps = items.map((item) => item.timestamp);
    const oldestItem = timestamps.length > 0 ? Math.min(...timestamps) : 0;
    const newestItem = timestamps.length > 0 ? Math.max(...timestamps) : 0;

    return {
      totalItems: this.cache.size,
      totalSize,
      hitRate: Math.round(hitRate * 100) / 100,
      missRate: Math.round(missRate * 100) / 100,
      oldestItem,
      newestItem,
    };
  }

  // 获取缓存键列表
  getKeys(): string[] {
    return Array.from(this.cache.keys());
  }

  // 获取指定语言的缓存键
  getLanguageKeys(language: string): string[] {
    return this.getKeys().filter((key) => key.startsWith(`${language}:`));
  }

  // 预热缓存
  async warmup(
    languages: string[],
    loader: (language: string) => Promise<any>
  ): Promise<void> {
    const promises = languages.map(async (language) => {
      try {
        if (!this.has(language)) {
          const data = await loader(language);
          this.set(language, data);
        }
      } catch (error) {
        console.error(
          `Failed to warmup cache for language ${language}:`,
          error
        );
      }
    });

    await Promise.all(promises);
  }

  // 导出缓存数据
  export(): Record<string, any> {
    const exportData: Record<string, any> = {};

    for (const [key, item] of this.cache) {
      try {
        exportData[key] = {
          data: this.decompressData(item.data),
          timestamp: item.timestamp,
          expiry: item.expiry,
          version: item.version,
          size: item.size,
        };
      } catch (error) {
        console.error(`Failed to export cache item ${key}:`, error);
      }
    }

    return exportData;
  }

  // 导入缓存数据
  import(data: Record<string, any>): number {
    let importedCount = 0;

    for (const [key, itemData] of Object.entries(data)) {
      try {
        const now = Date.now();

        // 跳过已过期的项
        if (itemData.expiry && now > itemData.expiry) {
          continue;
        }

        const compressedData = this.compressData(itemData.data);
        const cacheItem: CacheItem = {
          data: compressedData,
          timestamp: itemData.timestamp || now,
          expiry: itemData.expiry || now + this.config.defaultTTL,
          version: itemData.version,
          size: itemData.size || this.calculateSize(itemData.data),
        };

        this.cache.set(key, cacheItem);
        importedCount++;
      } catch (error) {
        console.error(`Failed to import cache item ${key}:`, error);
      }
    }

    return importedCount;
  }

  // 更新配置
  updateConfig(newConfig: Partial<CacheConfig>): void {
    this.config = { ...this.config, ...newConfig };

    // 重启清理定时器
    this.stopCleanupTimer();
    this.startCleanupTimer();
  }

  // 销毁缓存管理器
  destroy(): void {
    this.stopCleanupTimer();
    this.clear();
  }

  // 获取内存使用情况
  getMemoryUsage(): {
    used: number;
    available: number;
    percentage: number;
  } {
    const used = this.getCurrentSize();
    const available = this.config.maxSize - used;
    const percentage = (used / this.config.maxSize) * 100;

    return {
      used,
      available: Math.max(0, available),
      percentage: Math.round(percentage * 100) / 100,
    };
  }
}

// 创建全局缓存管理器实例
export const cacheManager = new TranslationCacheManager({
  maxSize: 5 * 1024 * 1024, // 5MB
  maxItems: 500,
  defaultTTL: 30 * 60 * 1000, // 30分钟
  cleanupInterval: 10 * 60 * 1000, // 10分钟
  compressionEnabled: true,
});

// 导出便捷函数
export const setCacheItem = (language: string, data: any, options?: any) =>
  cacheManager.set(language, data, options);

export const getCacheItem = (language: string, options?: any) =>
  cacheManager.get(language, options);

export const clearCache = () => cacheManager.clear();

export const getCacheStats = () => cacheManager.getStats();
