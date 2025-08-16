# 智影AI助手 - 多语言国际化系统 (i18n)

## 概述

智影AI助手的多语言国际化系统是一个完整的、生产就绪的i18n解决方案，支持12种语言，包括RTL语言支持、SEO优化、缓存管理和版本控制。

## 功能特性

### ✅ 已完成功能

#### 1. 核心架构 (Core Architecture)

- **轻量级i18n核心库** (`core.ts`)
  - 支持动态语言切换
  - 智能语言检测（URL参数、Cookie、LocalStorage、浏览器语言）
  - 插值和嵌套翻译键支持
  - 回退语言机制

- **HTML自动翻译系统** (`html-translator.ts`)
  - 基于`data-i18n`属性的自动翻译
  - DOM变化监听和实时翻译
  - 支持表单占位符、alt属性、meta标签翻译
  - 翻译完整性验证

#### 2. 多语言内容管理 (Content Management)

- **12种语言支持**
  - 中文（简体）、英语、日语、韩语、西班牙语、法语
  - 德语、葡萄牙语、俄语、阿拉伯语、印地语、泰语

- **动态加载和缓存** (`cache-manager.ts`)
  - 智能缓存策略（LRU淘汰、大小限制）
  - 压缩存储支持
  - 缓存统计和监控
  - 预热和批量加载

- **翻译验证工具** (`translation-manager.ts`)
  - 翻译完整性检查
  - 缺失键检测
  - 插值语法验证
  - 翻译统计报告

- **版本管理系统** (`version-manager.ts`)
  - 翻译版本历史
  - 变更日志生成
  - 版本比较和回滚
  - 统计分析

#### 3. 语言切换器组件 (Language Switcher)

- **下拉菜单组件** (`LanguageSwitcher.tsx`)
  - 国旗图标和语言名称显示
  - 搜索和过滤功能
  - 平滑动画过渡效果
  - 本地存储语言偏好

- **多种变体支持**
  - 完整版（带标签）
  - 紧凑版（仅图标）
  - 内联版（按钮组）

#### 4. RTL语言支持 (RTL Support)

- **布局适配**
  - 自动文本方向切换
  - RTL特定的CSS样式
  - 间距和边距调整
  - 边框圆角适配

- **多语言格式化工具** (`hooks.ts`)
  - 货币格式化
  - 日期时间格式化
  - 数字格式化
  - 相对时间格式化

- **字体优化**
  - 语言特定字体加载
  - 行高和字间距调整
  - 多语言字体回退

#### 5. SEO多语言优化 (SEO Optimization)

- **动态Meta标签** (`seo.ts`)
  - 自动生成hreflang标签
  - 多语言meta描述和关键词
  - Open Graph和Twitter Card支持
  - 结构化数据多语言支持

- **Sitemap生成**
  - 多语言URL映射
  - 自动canonical URL设置
  - 搜索引擎优化

#### 6. React集成 (React Integration)

- **Provider组件** (`I18nProvider.tsx`)
  - 全局状态管理
  - 自动初始化
  - 错误边界处理

- **自定义Hooks** (`hooks.ts`)
  - `useI18n()` - 基础翻译功能
  - `useLanguageDirection()` - 文本方向
  - `useCurrencyFormatter()` - 货币格式化
  - `useDateFormatter()` - 日期格式化
  - `useNumberFormatter()` - 数字格式化
  - `useRelativeTimeFormatter()` - 相对时间

#### 7. 管理界面 (Management UI)

- **翻译管理器** (`TranslationManager.tsx`)
  - 翻译统计概览
  - 验证结果展示
  - 缓存管理界面
  - 版本历史查看

## 文件结构

```
lib/i18n/
├── config.ts              # i18n配置
├── core.ts                # 核心i18n类
├── hooks.ts               # React Hooks
├── html-translator.ts     # HTML自动翻译
├── seo.ts                 # SEO管理器
├── cache-manager.ts       # 缓存管理器
├── translation-manager.ts # 翻译管理器
├── version-manager.ts     # 版本管理器
├── languages/             # 翻译文件目录
│   ├── zh-CN.json        # 中文（简体）
│   ├── en.json           # 英语
│   ├── ja.json           # 日语
│   ├── ar.json           # 阿拉伯语
│   └── ...               # 其他语言
└── README.md             # 说明文档

components/i18n/
├── I18nProvider.tsx       # i18n提供者组件
├── LanguageSwitcher.tsx   # 语言切换器
└── TranslationManager.tsx # 翻译管理界面
```

## 使用方法

### 1. 基础设置

```tsx
// app/layout.tsx
import { I18nProvider } from '@/components/i18n/I18nProvider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
```

### 2. 使用翻译

```tsx
// 在React组件中
import { useI18n } from '@/lib/i18n/hooks';

function MyComponent() {
  const { t, currentLanguage, changeLanguage } = useI18n();

  return (
    <div>
      <h1>{t('home.title')}</h1>
      <p>{t('home.welcome', { name: 'John' })}</p>
      <button onClick={() => changeLanguage('en')}>Switch to English</button>
    </div>
  );
}
```

### 3. HTML自动翻译

```html
<!-- 在HTML中使用data-i18n属性 -->
<h1 data-i18n="home.title">默认标题</h1>
<p data-i18n="home.description">默认描述</p>
<input data-i18n-placeholder="common.search" placeholder="搜索" />
<img data-i18n-alt="common.logo" alt="Logo" />
```

### 4. 语言切换器

```tsx
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';

function Navigation() {
  return (
    <nav>
      <LanguageSwitcher />
      {/* 或者使用紧凑版 */}
      <LanguageSwitcher showLabel={false} size="sm" />
    </nav>
  );
}
```

### 5. 格式化工具

```tsx
import { useCurrencyFormatter, useDateFormatter } from '@/lib/i18n/hooks';

function PriceDisplay({ amount, date }) {
  const { formatCurrency } = useCurrencyFormatter();
  const { formatDate } = useDateFormatter();

  return (
    <div>
      <span>{formatCurrency(amount)}</span>
      <span>{formatDate(date)}</span>
    </div>
  );
}
```

## 配置选项

### i18n配置 (`config.ts`)

```typescript
export const I18N_CONFIG = {
  defaultLanguage: 'zh-CN',
  languages: SUPPORTED_LANGUAGES,
  detectionOrder: ['querystring', 'cookie', 'localStorage', 'navigator'],
  cache: {
    enabled: true,
    maxAge: 60 * 60 * 1000, // 1小时
  },
  // ... 其他配置
};
```

### 缓存配置

```typescript
const cacheManager = new TranslationCacheManager({
  maxSize: 5 * 1024 * 1024, // 5MB
  maxItems: 500,
  defaultTTL: 30 * 60 * 1000, // 30分钟
  compressionEnabled: true,
});
```

## 性能优化

1. **懒加载**: 翻译文件按需加载
2. **缓存策略**: 智能缓存和LRU淘汰
3. **压缩存储**: 可选的数据压缩
4. **预加载**: 常用语言预热
5. **代码分割**: 按语言分割代码

## 开发工具

### 翻译验证

```typescript
import { validateTranslations } from '@/lib/i18n/translation-manager';

// 验证所有语言的翻译完整性
const results = await validateTranslations();
console.log(results);
```

### 缓存管理

```typescript
import { getCacheStats, clearCache } from '@/lib/i18n/cache-manager';

// 获取缓存统计
const stats = getCacheStats();
console.log(`缓存命中率: ${stats.hitRate}%`);

// 清空缓存
clearCache();
```

### 生成报告

```typescript
import { generateTranslationReport } from '@/lib/i18n/translation-manager';

// 生成翻译报告
const report = await generateTranslationReport();
console.log(report);
```

## 测试页面

- **基础测试**: `/test-i18n` - 测试翻译功能和语言切换
- **首页演示**: `/` - 完整的多语言首页展示

## 浏览器支持

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 注意事项

1. **RTL语言**: 阿拉伯语等RTL语言需要特殊的CSS样式处理
2. **字体加载**: 某些语言需要特定字体，确保字体文件可用
3. **缓存清理**: 定期清理过期的缓存项
4. **版本管理**: 翻译更新时记得更新版本号
5. **SEO优化**: 确保hreflang标签正确设置

## 未来计划

- [ ] 翻译编辑器界面
- [ ] 自动翻译建议
- [ ] 翻译质量评分
- [ ] 协作翻译功能
- [ ] 翻译API集成
- [ ] 性能监控仪表板

## 贡献指南

1. 添加新语言时，请在`SUPPORTED_LANGUAGES`中添加配置
2. 创建对应的JSON翻译文件
3. 更新测试用例
4. 运行翻译验证工具确保完整性

## 许可证

MIT License - 详见项目根目录的LICENSE文件。
