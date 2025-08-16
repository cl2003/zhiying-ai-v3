'use client';

// 翻译版本信息类型
interface TranslationVersion {
  version: string;
  timestamp: number;
  language: string;
  changes: TranslationChange[];
  author?: string;
  description?: string;
}

// 翻译变更类型
interface TranslationChange {
  type: 'added' | 'modified' | 'deleted';
  key: string;
  oldValue?: any;
  newValue?: any;
}

// 版本历史类型
interface VersionHistory {
  language: string;
  versions: TranslationVersion[];
  currentVersion: string;
}

// 翻译版本管理器类
export class TranslationVersionManager {
  private storageKey = 'zhiying_translation_versions';
  private currentVersions: Map<string, string> = new Map();

  constructor() {
    this.loadVersionHistory();
  }

  // 加载版本历史
  private loadVersionHistory(): void {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const histories: VersionHistory[] = JSON.parse(stored);
        histories.forEach((history) => {
          this.currentVersions.set(history.language, history.currentVersion);
        });
      }
    } catch (error) {
      console.error('Failed to load translation version history:', error);
    }
  }

  // 保存版本历史
  private saveVersionHistory(histories: VersionHistory[]): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(histories));
    } catch (error) {
      console.error('Failed to save translation version history:', error);
    }
  }

  // 获取所有版本历史
  getAllVersionHistories(): VersionHistory[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get version histories:', error);
      return [];
    }
  }

  // 获取指定语言的版本历史
  getVersionHistory(language: string): VersionHistory | null {
    const histories = this.getAllVersionHistories();
    return histories.find((h) => h.language === language) || null;
  }

  // 创建新版本
  createVersion(
    language: string,
    changes: TranslationChange[],
    options: {
      author?: string;
      description?: string;
      version?: string;
    } = {}
  ): string {
    const timestamp = Date.now();
    const version = options.version || this.generateVersionNumber(language);

    const newVersion: TranslationVersion = {
      version,
      timestamp,
      language,
      changes,
      author: options.author,
      description: options.description,
    };

    const histories = this.getAllVersionHistories();
    let languageHistory = histories.find((h) => h.language === language);

    if (!languageHistory) {
      languageHistory = {
        language,
        versions: [],
        currentVersion: version,
      };
      histories.push(languageHistory);
    } else {
      languageHistory.currentVersion = version;
    }

    languageHistory.versions.push(newVersion);

    // 保持最近50个版本
    if (languageHistory.versions.length > 50) {
      languageHistory.versions = languageHistory.versions.slice(-50);
    }

    this.saveVersionHistory(histories);
    this.currentVersions.set(language, version);

    return version;
  }

  // 生成版本号
  private generateVersionNumber(language: string): string {
    const history = this.getVersionHistory(language);
    if (!history || history.versions.length === 0) {
      return '1.0.0';
    }

    const lastVersion = history.versions[history.versions.length - 1].version;
    const parts = lastVersion.split('.').map(Number);

    // 简单的版本递增逻辑：递增补丁版本
    parts[2] = (parts[2] || 0) + 1;

    return parts.join('.');
  }

  // 比较两个版本的差异
  compareVersions(
    language: string,
    version1: string,
    version2: string
  ): TranslationChange[] {
    const history = this.getVersionHistory(language);
    if (!history) return [];

    const v1 = history.versions.find((v) => v.version === version1);
    const v2 = history.versions.find((v) => v.version === version2);

    if (!v1 || !v2) return [];

    // 简化的比较逻辑，实际应用中可能需要更复杂的算法
    const allChanges: TranslationChange[] = [];

    // 获取两个版本之间的所有变更
    const v1Index = history.versions.indexOf(v1);
    const v2Index = history.versions.indexOf(v2);

    const startIndex = Math.min(v1Index, v2Index);
    const endIndex = Math.max(v1Index, v2Index);

    for (let i = startIndex + 1; i <= endIndex; i++) {
      allChanges.push(...history.versions[i].changes);
    }

    return allChanges;
  }

  // 回滚到指定版本
  async rollbackToVersion(language: string, version: string): Promise<boolean> {
    const history = this.getVersionHistory(language);
    if (!history) return false;

    const targetVersion = history.versions.find((v) => v.version === version);
    if (!targetVersion) return false;

    try {
      // 这里应该实际恢复翻译数据
      // 由于我们使用的是静态JSON文件，这个功能在生产环境中需要服务端支持
      console.warn(
        'Rollback functionality requires server-side implementation'
      );

      // 更新当前版本标记
      const histories = this.getAllVersionHistories();
      const languageHistory = histories.find((h) => h.language === language);
      if (languageHistory) {
        languageHistory.currentVersion = version;
        this.saveVersionHistory(histories);
        this.currentVersions.set(language, version);
      }

      return true;
    } catch (error) {
      console.error('Failed to rollback to version:', error);
      return false;
    }
  }

  // 获取当前版本
  getCurrentVersion(language: string): string {
    return this.currentVersions.get(language) || '1.0.0';
  }

  // 检查是否有新版本
  hasNewVersion(language: string, currentVersion: string): boolean {
    const latestVersion = this.getCurrentVersion(language);
    return this.compareVersionNumbers(latestVersion, currentVersion) > 0;
  }

  // 比较版本号
  private compareVersionNumbers(version1: string, version2: string): number {
    const v1Parts = version1.split('.').map(Number);
    const v2Parts = version2.split('.').map(Number);

    const maxLength = Math.max(v1Parts.length, v2Parts.length);

    for (let i = 0; i < maxLength; i++) {
      const v1Part = v1Parts[i] || 0;
      const v2Part = v2Parts[i] || 0;

      if (v1Part > v2Part) return 1;
      if (v1Part < v2Part) return -1;
    }

    return 0;
  }

  // 获取版本变更日志
  getChangelog(
    language: string,
    fromVersion?: string,
    toVersion?: string
  ): string {
    const history = this.getVersionHistory(language);
    if (!history) return '';

    let versions = history.versions;

    if (fromVersion || toVersion) {
      const fromIndex = fromVersion
        ? versions.findIndex((v) => v.version === fromVersion)
        : 0;
      const toIndex = toVersion
        ? versions.findIndex((v) => v.version === toVersion)
        : versions.length - 1;

      if (fromIndex >= 0 && toIndex >= 0) {
        versions = versions.slice(fromIndex, toIndex + 1);
      }
    }

    let changelog = `# Changelog for ${language}\n\n`;

    versions.reverse().forEach((version) => {
      changelog += `## Version ${version.version}\n`;
      changelog += `*Released: ${new Date(version.timestamp).toISOString().split('T')[0]}*\n`;

      if (version.author) {
        changelog += `*Author: ${version.author}*\n`;
      }

      if (version.description) {
        changelog += `\n${version.description}\n`;
      }

      changelog += `\n### Changes\n`;

      const addedChanges = version.changes.filter((c) => c.type === 'added');
      const modifiedChanges = version.changes.filter(
        (c) => c.type === 'modified'
      );
      const deletedChanges = version.changes.filter(
        (c) => c.type === 'deleted'
      );

      if (addedChanges.length > 0) {
        changelog += `\n**Added:**\n`;
        addedChanges.forEach((change) => {
          changelog += `- ${change.key}\n`;
        });
      }

      if (modifiedChanges.length > 0) {
        changelog += `\n**Modified:**\n`;
        modifiedChanges.forEach((change) => {
          changelog += `- ${change.key}\n`;
        });
      }

      if (deletedChanges.length > 0) {
        changelog += `\n**Deleted:**\n`;
        deletedChanges.forEach((change) => {
          changelog += `- ${change.key}\n`;
        });
      }

      changelog += `\n---\n\n`;
    });

    return changelog;
  }

  // 导出版本历史
  exportVersionHistory(language?: string): any {
    if (language) {
      return this.getVersionHistory(language);
    }
    return this.getAllVersionHistories();
  }

  // 导入版本历史
  importVersionHistory(data: VersionHistory | VersionHistory[]): boolean {
    try {
      const histories = this.getAllVersionHistories();
      const importData = Array.isArray(data) ? data : [data];

      importData.forEach((importHistory) => {
        const existingIndex = histories.findIndex(
          (h) => h.language === importHistory.language
        );
        if (existingIndex >= 0) {
          histories[existingIndex] = importHistory;
        } else {
          histories.push(importHistory);
        }

        this.currentVersions.set(
          importHistory.language,
          importHistory.currentVersion
        );
      });

      this.saveVersionHistory(histories);
      return true;
    } catch (error) {
      console.error('Failed to import version history:', error);
      return false;
    }
  }

  // 清理旧版本
  cleanupOldVersions(language: string, keepCount: number = 10): void {
    const history = this.getVersionHistory(language);
    if (!history || history.versions.length <= keepCount) return;

    history.versions = history.versions.slice(-keepCount);

    const histories = this.getAllVersionHistories();
    const index = histories.findIndex((h) => h.language === language);
    if (index >= 0) {
      histories[index] = history;
      this.saveVersionHistory(histories);
    }
  }

  // 获取版本统计信息
  getVersionStats(language: string): {
    totalVersions: number;
    firstVersion: string;
    latestVersion: string;
    totalChanges: number;
    changesByType: Record<string, number>;
  } {
    const history = this.getVersionHistory(language);
    if (!history || history.versions.length === 0) {
      return {
        totalVersions: 0,
        firstVersion: '',
        latestVersion: '',
        totalChanges: 0,
        changesByType: {},
      };
    }

    const totalChanges = history.versions.reduce(
      (sum, v) => sum + v.changes.length,
      0
    );
    const changesByType: Record<string, number> = {};

    history.versions.forEach((version) => {
      version.changes.forEach((change) => {
        changesByType[change.type] = (changesByType[change.type] || 0) + 1;
      });
    });

    return {
      totalVersions: history.versions.length,
      firstVersion: history.versions[0].version,
      latestVersion: history.versions[history.versions.length - 1].version,
      totalChanges,
      changesByType,
    };
  }
}

// 创建全局版本管理器实例
export const versionManager = new TranslationVersionManager();

// 导出便捷函数
export const createTranslationVersion = (
  language: string,
  changes: TranslationChange[],
  options?: { author?: string; description?: string; version?: string }
) => versionManager.createVersion(language, changes, options);

export const getCurrentTranslationVersion = (language: string) =>
  versionManager.getCurrentVersion(language);

export const getTranslationChangelog = (
  language: string,
  fromVersion?: string,
  toVersion?: string
) => versionManager.getChangelog(language, fromVersion, toVersion);
