# 智影AI助手 V3.0 - 设计文档

## 概述

智影AI助手 V3.0 是一个基于 Next.js 15 + Supabase 的现代化AI图像处理平台，采用"永久免费免登录"的创新模式，通过"简单方便快捷质量好"的设计理念，为全球用户提供专业级的AI图像处理服务。

## 架构概览

### 技术栈选择

#### 前端技术栈

- **Next.js 15**: 提供SSR/SSG优化，App Router架构
- **React 18**: 现代化组件开发，支持并发特性
- **Tailwind CSS**: 原子化CSS，快速样式开发
- **Shadcn/ui**: 高质量UI组件库，保证设计一致性
- **TypeScript**: 全栈类型安全，提升开发效率

#### 后端服务

- **Supabase**: 完整的BaaS解决方案
  - PostgreSQL: 主数据库
  - Auth: 用户认证系统
  - Storage: 文件存储服务
  - Realtime: 实时数据同步
  - Edge Functions: 服务端逻辑

#### 部署架构

- **Vercel**: 前端部署，全球CDN加速
- **Supabase Cloud**: 数据库和后端服务
- **Railway/Fly.io**: AI处理服务部署

### 系统架构图

````mermaid
graph TB
    subgraph "用户层"
        A[Web浏览器]
        B[移动设备]
    end

    subgraph "CDN层"
        C[Vercel CDN]
    end

    subgraph "前端应用层"
        D[Next.js App]
        E[React组件]
        F[Tailwind UI]
    end

    subgraph "API网关层"
        G[Next.js API Routes]
        H[访客管理中间件]
        I[限流中间件]
    end

    subgraph "后端服务层"
        J[Supabase]
        K[Edge Functions]
        L[AI处理服务]
    end

    subgraph "数据存储层"
        M[PostgreSQL]
        N[Supabase Storage]
        O[Redis缓存]
    end

    A --> C
    B --> C
    C --> D
    D --> E
    D --> F
    E --> G
    G --> H
    G --> I
    H --> J
    I --> K
    K --> L
    J --> M
    J --> N
    L --> O
```#
# 组件架构设计

### 项目结构

````

zhiying-ai/
├── app/ # Next.js App Router
│ ├── (auth)/ # 认证相关页面组
│ │ ├── login/ # 登录页面
│ │ └── register/ # 注册页面
│ ├── (dashboard)/ # 仪表板页面组
│ │ ├── dashboard/ # 用户控制台
│ │ └── profile/ # 用户资料
│ ├── (features)/ # 功能页面组
│ │ ├── translate/ # AI翻译功能
│ │ ├── watermark/ # 去水印功能
│ │ ├── text-edit/ # 文字编辑功能
│ │ └── ai-edit/ # AI图像处理
│ ├── api/ # API路由
│ │ ├── auth/ # 认证API
│ │ ├── upload/ # 文件上传API
│ │ ├── process/ # 处理任务API
│ │ └── quota/ # 额度管理API
│ ├── globals.css # 全局样式
│ ├── layout.tsx # 根布局
│ └── page.tsx # 首页
├── components/ # React组件
│ ├── ui/ # Shadcn/ui基础组件
│ ├── layout/ # 布局组件
│ ├── features/ # 功能组件
│ ├── forms/ # 表单组件
│ └── common/ # 通用组件
├── lib/ # 工具库
│ ├── supabase/ # Supabase客户端配置
│ ├── utils/ # 工具函数
│ ├── validations/ # 数据验证
│ └── constants/ # 常量定义
├── stores/ # Zustand状态管理
│ ├── auth.ts # 认证状态
│ ├── quota.ts # 额度状态
│ └── ui.ts # UI状态
├── types/ # TypeScript类型定义
├── public/ # 静态资源
│ ├── images/ # 图片资源
│ └── icons/ # 图标资源
└── supabase/ # Supabase配置
├── migrations/ # 数据库迁移
├── functions/ # Edge Functions
└── config.toml # Supabase配置

````

### 核心组件设计

#### 1. 布局组件 (Layout Components)

**RootLayout** - 根布局组件
```typescript
interface RootLayoutProps {
  children: React.ReactNode;
  params: { locale?: string };
}

// 功能：
// - 多语言支持
// - 全局状态初始化
// - SEO元数据管理
// - 主题配置
````

**Navigation** - 导航组件

```typescript
interface NavigationProps {
  user?: User | null;
  quotaInfo?: QuotaInfo;
  currentPath: string;
}

// 功能：
// - 响应式导航菜单
// - 用户状态显示
// - 语言切换器
// - 额度显示
```

#### 2. 功能组件 (Feature Components)

**FileUploader** - 文件上传组件

```typescript
interface FileUploaderProps {
  acceptedTypes: string[];
  maxSize: number;
  maxFiles: number;
  onUpload: (files: File[]) => void;
  onError: (error: string) => void;
}

// 功能：
// - 拖拽上传支持
// - 文件类型验证
// - 大小限制检查
// - 进度显示
// - 批量上传
```

**ProcessingStatus** - 处理状态组件

```typescript
interface ProcessingStatusProps {
  taskId: string;
  onComplete: (result: ProcessResult) => void;
  onError: (error: string) => void;
}

// 功能：
// - 实时进度更新
// - 处理状态显示
// - 错误处理
// - 取消操作
```

**ResultPreview** - 结果预览组件

```typescript
interface ResultPreviewProps {
  original: File | string;
  result: ProcessResult;
  onDownload: () => void;
  onReprocess: () => void;
}

// 功能：
// - 前后对比显示
// - 缩放预览
// - 下载操作
// - 重新处理
```

#### 3. 表单组件 (Form Components)

**TranslationForm** - 翻译设置表单

```typescript
interface TranslationFormProps {
  onSubmit: (settings: TranslationSettings) => void;
  defaultSettings?: Partial<TranslationSettings>;
}

// 功能：
// - 语言选择
// - 文档类型选择
// - 高级选项配置
// - 表单验证
```

**PaymentForm** - 支付表单

````typescript
interface PaymentFormProps {
  plan: PricingPlan;
  onSuccess: (payment: PaymentResult) => void;
  onError: (error: string) => void;
}

// 功能：
// - 支付方式选择
// - 价格计算
// - 优惠码应用
// - 支付处理
```## 数据
模型设计

### 数据库架构

#### 核心表结构

**visitors** - 访客表（支持免登录用户）
```sql
CREATE TABLE visitors (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    visitor_id VARCHAR(64) UNIQUE NOT NULL,
    ip_address INET,
    device_fingerprint JSONB,
    first_visit TIMESTAMPTZ DEFAULT NOW(),
    last_visit TIMESTAMPTZ DEFAULT NOW(),
    total_usage INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_visitors_visitor_id ON visitors(visitor_id);
CREATE INDEX idx_visitors_ip_address ON visitors(ip_address);
````

**users** - 注册用户表

```sql
CREATE TABLE users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    display_name VARCHAR(100),
    avatar_url TEXT,
    subscription_tier VARCHAR(20) DEFAULT 'free',
    subscription_expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription ON users(subscription_tier);
```

**daily_quotas** - 每日额度表

```sql
CREATE TABLE daily_quotas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    visitor_id VARCHAR(64),
    user_id UUID REFERENCES users(id),
    date DATE DEFAULT CURRENT_DATE,
    used_count INTEGER DEFAULT 0,
    quota_limit INTEGER DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(visitor_id, date),
    UNIQUE(user_id, date)
);

CREATE INDEX idx_daily_quotas_visitor_date ON daily_quotas(visitor_id, date);
CREATE INDEX idx_daily_quotas_user_date ON daily_quotas(user_id, date);
```

**processing_tasks** - 处理任务表

```sql
CREATE TABLE processing_tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    visitor_id VARCHAR(64),
    user_id UUID REFERENCES users(id),
    task_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    input_file_url TEXT NOT NULL,
    output_file_url TEXT,
    settings JSONB,
    error_message TEXT,
    processing_time INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_processing_tasks_visitor ON processing_tasks(visitor_id);
CREATE INDEX idx_processing_tasks_user ON processing_tasks(user_id);
CREATE INDEX idx_processing_tasks_status ON processing_tasks(status);
CREATE INDEX idx_processing_tasks_type ON processing_tasks(task_type);
```

**temp_files** - 临时文件表

```sql
CREATE TABLE temp_files (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    file_key TEXT UNIQUE NOT NULL,
    original_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    visitor_id VARCHAR(64),
    user_id UUID REFERENCES users(id),
    expires_at TIMESTAMPTZ NOT NULL,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_temp_files_expires ON temp_files(expires_at);
CREATE INDEX idx_temp_files_visitor ON temp_files(visitor_id);
```

#### 数据关系图

```mermaid
erDiagram
    VISITORS ||--o{ DAILY_QUOTAS : has
    VISITORS ||--o{ PROCESSING_TASKS : creates
    VISITORS ||--o{ TEMP_FILES : uploads

    USERS ||--o{ DAILY_QUOTAS : has
    USERS ||--o{ PROCESSING_TASKS : creates
    USERS ||--o{ TEMP_FILES : uploads
    USERS ||--o{ SUBSCRIPTIONS : has

    PROCESSING_TASKS ||--o{ TEMP_FILES : generates

    VISITORS {
        uuid id PK
        varchar visitor_id UK
        inet ip_address
        jsonb device_fingerprint
        timestamptz first_visit
        timestamptz last_visit
        integer total_usage
    }

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar display_name
        text avatar_url
        varchar subscription_tier
        timestamptz subscription_expires_at
    }

    DAILY_QUOTAS {
        uuid id PK
        varchar visitor_id FK
        uuid user_id FK
        date date
        integer used_count
        integer quota_limit
    }

    PROCESSING_TASKS {
        uuid id PK
        varchar visitor_id FK
        uuid user_id FK
        varchar task_type
        varchar status
        text input_file_url
        text output_file_url
        jsonb settings
    }

    TEMP_FILES {
        uuid id PK
        text file_key UK
        text original_name
        integer file_size
        text mime_type
        varchar visitor_id FK
        uuid user_id FK
        timestamptz expires_at
    }
```

### TypeScript 类型定义

#### 核心数据类型

````typescript
// 访客类型
interface Visitor {
  id: string;
  visitorId: string;
  ipAddress?: string;
  deviceFingerprint?: Record<string, any>;
  firstVisit: string;
  lastVisit: string;
  totalUsage: number;
}

// 用户类型
interface User {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  subscriptionTier: 'free' | 'basic' | 'professional' | 'enterprise';
  subscriptionExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 处理任务类型
interface ProcessingTask {
  id: string;
  visitorId?: string;
  userId?: string;
  taskType: 'translate' | 'watermark' | 'text-edit' | 'ai-edit';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  inputFileUrl: string;
  outputFileUrl?: string;
  settings?: Record<string, any>;
  errorMessage?: string;
  processingTime?: number;
  createdAt: string;
  updatedAt: string;
}

// 额度信息类型
interface QuotaInfo {
  dailyLimit: number;
  dailyUsed: number;
  remaining: number;
  resetTime: string;
  subscriptionTier: string;
}

// 翻译设置类型
interface TranslationSettings {
  sourceLanguage: string;
  targetLanguage: string;
  documentType: 'license' | 'passport' | 'transcript' | 'other';
  preserveFormat: boolean;
  useOfficialTemplate: boolean;
  addCertification: boolean;
}

// 处理结果类型
interface ProcessResult {
  taskId: string;
  outputFileUrl: string;
  originalFileUrl: string;
  processingTime: number;
  settings: Record<string, any>;
  metadata?: Record<string, any>;
}
```## 接口设计


### API 架构

#### RESTful API 设计

**认证相关 API**
```typescript
// POST /api/auth/visitor
// 创建访客身份
interface CreateVisitorRequest {
  deviceFingerprint: Record<string, any>;
}

interface CreateVisitorResponse {
  visitorId: string;
  quotaInfo: QuotaInfo;
}

// POST /api/auth/register
// 用户注册
interface RegisterRequest {
  email: string;
  password: string;
  displayName?: string;
}

interface RegisterResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// POST /api/auth/login
// 用户登录
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
````

**文件处理 API**

```typescript
// POST /api/upload
// 文件上传
interface UploadRequest {
  files: File[];
  taskType: string;
}

interface UploadResponse {
  fileKeys: string[];
  uploadUrls: string[];
}

// POST /api/process/translate
// AI翻译处理
interface TranslateRequest {
  fileKey: string;
  settings: TranslationSettings;
  visitorId?: string;
  userId?: string;
}

interface TranslateResponse {
  taskId: string;
  estimatedTime: number;
}

// POST /api/process/watermark
// 去水印处理
interface WatermarkRequest {
  fileKey: string;
  visitorId?: string;
  userId?: string;
}

interface WatermarkResponse {
  taskId: string;
  estimatedTime: number;
}

// GET /api/process/status/:taskId
// 获取处理状态
interface ProcessStatusResponse {
  taskId: string;
  status: string;
  progress: number;
  result?: ProcessResult;
  error?: string;
}
```

**额度管理 API**

```typescript
// GET /api/quota/info
// 获取额度信息
interface QuotaInfoRequest {
  visitorId?: string;
  userId?: string;
}

interface QuotaInfoResponse {
  quotaInfo: QuotaInfo;
}

// POST /api/quota/consume
// 消费额度
interface ConsumeQuotaRequest {
  visitorId?: string;
  userId?: string;
  taskType: string;
}

interface ConsumeQuotaResponse {
  success: boolean;
  remainingQuota: number;
}
```

### 实时通信设计

#### WebSocket 连接

```typescript
// 处理状态实时更新
interface ProcessingStatusUpdate {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  message?: string;
  result?: ProcessResult;
}

// 额度更新通知
interface QuotaUpdateNotification {
  visitorId?: string;
  userId?: string;
  quotaInfo: QuotaInfo;
}

// WebSocket 事件类型
type WebSocketEvent =
  | { type: 'processing_status'; data: ProcessingStatusUpdate }
  | { type: 'quota_update'; data: QuotaUpdateNotification }
  | { type: 'error'; data: { message: string } };
```

### 中间件设计

#### 访客识别中间件

```typescript
interface VisitorMiddleware {
  // 生成访客ID
  generateVisitorId(req: Request): string;

  // 验证访客身份
  validateVisitor(visitorId: string): Promise<boolean>;

  // 获取访客信息
  getVisitorInfo(visitorId: string): Promise<Visitor | null>;
}

// 实现示例
const visitorMiddleware: VisitorMiddleware = {
  generateVisitorId(req) {
    const fingerprint = {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      acceptLanguage: req.headers['accept-language'],
    };
    return crypto
      .createHash('sha256')
      .update(JSON.stringify(fingerprint))
      .digest('hex')
      .substring(0, 32);
  },

  async validateVisitor(visitorId) {
    const visitor = await supabase
      .from('visitors')
      .select('id')
      .eq('visitor_id', visitorId)
      .single();
    return !!visitor.data;
  },

  async getVisitorInfo(visitorId) {
    const { data } = await supabase
      .from('visitors')
      .select('*')
      .eq('visitor_id', visitorId)
      .single();
    return data;
  },
};
```

#### 限流中间件

```typescript
interface RateLimitMiddleware {
  // 检查访客限流
  checkVisitorRateLimit(visitorId: string): Promise<boolean>;

  // 检查用户限流
  checkUserRateLimit(userId: string): Promise<boolean>;

  // 检查IP限流
  checkIPRateLimit(ip: string): Promise<boolean>;
}

// 实现示例
const rateLimitMiddleware: RateLimitMiddleware = {
  async checkVisitorRateLimit(visitorId) {
    const quota = await getQuotaInfo(visitorId);
    return quota.remaining > 0;
  },

  async checkUserRateLimit(userId) {
    const quota = await getUserQuotaInfo(userId);
    return quota.remaining > 0;
  },

  async checkIPRateLimit(ip) {
    // Redis 实现IP限流
    const key = `rate_limit:${ip}`;
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, 3600); // 1小时窗口
    }
    return current <= 100; // 每小时最多100次请求
  },
};
```

#### 认证中间件

````typescript
interface AuthMiddleware {
  // 验证访客或用户身份
  authenticate(req: Request): Promise<AuthContext>;

  // 验证用户权限
  authorize(context: AuthContext, permission: string): boolean;
}

interface AuthContext {
  type: 'visitor' | 'user';
  visitorId?: string;
  userId?: string;
  user?: User;
  permissions: string[];
}

// 实现示例
const authMiddleware: AuthMiddleware = {
  async authenticate(req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const visitorId = req.headers['x-visitor-id'] as string;

    if (token) {
      // 验证用户token
      const { data: user } = await supabase.auth.getUser(token);
      if (user) {
        return {
          type: 'user',
          userId: user.id,
          user: user as User,
          permissions: getUserPermissions(user)
        };
      }
    }

    if (visitorId) {
      // 验证访客ID
      const visitor = await visitorMiddleware.getVisitorInfo(visitorId);
      if (visitor) {
        return {
          type: 'visitor',
          visitorId,
          permissions: ['basic_usage']
        };
      }
    }

    throw new Error('Authentication required');
  },

  authorize(context, permission) {
    return context.permissions.includes(permission);
  }
};
```##
 用户界面设计

### 设计系统

#### 品牌色彩规范
```css
:root {
  /* 主色调 */
  --primary: #6366F1;        /* Indigo-500 */
  --primary-dark: #4F46E5;   /* Indigo-600 */
  --primary-light: #A5B4FC;  /* Indigo-300 */

  /* 渐变色 */
  --gradient-primary: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
  --gradient-secondary: linear-gradient(135deg, #10B981 0%, #059669 100%);

  /* 中性色 */
  --text-primary: #1F2937;   /* Gray-800 */
  --text-secondary: #6B7280; /* Gray-500 */
  --background: #FFFFFF;
  --background-secondary: #F9FAFB; /* Gray-50 */
  --border: #E5E7EB;         /* Gray-200 */

  /* 功能色 */
  --success: #10B981;        /* Emerald-500 */
  --warning: #F59E0B;        /* Amber-500 */
  --error: #EF4444;          /* Red-500 */
  --info: #3B82F6;           /* Blue-500 */
}
````

#### 字体系统

```css
/* 字体家族 */
.font-primary {
  font-family:
    'Inter',
    'Noto Sans SC',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
}

/* 字体大小 */
.text-display-1 {
  font-size: 3rem;
  line-height: 1.2;
} /* 48px */
.text-display-2 {
  font-size: 2.25rem;
  line-height: 1.2;
} /* 36px */
.text-heading-1 {
  font-size: 1.875rem;
  line-height: 1.3;
} /* 30px */
.text-heading-2 {
  font-size: 1.5rem;
  line-height: 1.3;
} /* 24px */
.text-heading-3 {
  font-size: 1.25rem;
  line-height: 1.4;
} /* 20px */
.text-body {
  font-size: 1rem;
  line-height: 1.5;
} /* 16px */
.text-small {
  font-size: 0.875rem;
  line-height: 1.5;
} /* 14px */
.text-caption {
  font-size: 0.75rem;
  line-height: 1.4;
} /* 12px */
```

#### 组件样式规范

**按钮组件**

```css
/* 主要按钮 */
.btn-primary {
  background: var(--gradient-primary);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(99, 102, 241, 0.4);
}

/* 次要按钮 */
.btn-secondary {
  background: white;
  color: var(--primary);
  border: 1.5px solid var(--border);
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  border-color: var(--primary);
  background: #f8fafc;
}
```

**卡片组件**

```css
.card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border);
  transition: all 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.card-feature {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.card-feature::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gradient-primary);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card-feature:hover::before {
  opacity: 0.1;
}
```

### 页面布局设计

#### 响应式断点

```css
/* 移动端优先设计 */
@media (min-width: 640px) {
  /* sm */
}
@media (min-width: 768px) {
  /* md */
}
@media (min-width: 1024px) {
  /* lg */
}
@media (min-width: 1280px) {
  /* xl */
}
@media (min-width: 1536px) {
  /* 2xl */
}
```

#### 网格系统

```css
/* 12列网格系统 */
.grid-12 {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1.5rem;
}

/* 响应式网格 */
.grid-responsive {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .grid-responsive {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .grid-responsive {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

### 关键页面设计

#### 首页布局

```typescript
interface HomePageLayout {
  header: {
    navigation: NavigationComponent;
    languageSwitcher: LanguageSwitcherComponent;
    quotaDisplay: QuotaDisplayComponent;
  };
  hero: {
    title: string;
    subtitle: string;
    features: string[];
  };
  features: {
    grid: '2x2';
    cards: FeatureCardComponent[];
  };
  stats: {
    activeUsers: number;
    todayProcessed: number;
    averageTime: string;
    satisfaction: string;
  };
  steps: {
    title: string;
    steps: StepComponent[];
  };
  footer: FooterComponent;
}
```

#### 功能页面布局

```typescript
interface FeaturePageLayout {
  header: NavigationComponent;
  sidebar: {
    instructions: InstructionComponent;
    templates: TemplateComponent;
    history: HistoryComponent;
  };
  main: {
    uploader: FileUploaderComponent;
    settings: SettingsFormComponent;
    processor: ProcessorComponent;
  };
  modals: {
    progress: ProgressModalComponent;
    result: ResultModalComponent;
  };
}
```

### 交互设计

#### 动画效果

```css
/* 页面加载动画 */
@keyframes slideInUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.animate-slide-in-up {
  animation: slideInUp 0.6s ease-out;
}

/* 悬停效果 */
@keyframes hover-scale {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.05);
  }
}

.hover-scale:hover {
  animation: hover-scale 0.3s ease-out forwards;
}

/* 进度条动画 */
@keyframes progress {
  from {
    width: 0%;
  }
  to {
    width: var(--progress-width);
  }
}

.progress-bar {
  animation: progress 2s ease-out;
}
```

#### 状态反馈

```typescript
interface FeedbackStates {
  loading: {
    skeleton: boolean;
    spinner: boolean;
    progressBar: boolean;
  };
  success: {
    checkmark: boolean;
    message: string;
    duration: number;
  };
  error: {
    icon: boolean;
    message: string;
    retry: boolean;
  };
  empty: {
    illustration: boolean;
    message: string;
    action: boolean;
  };
}
```

### 多语言界面适配

#### RTL语言支持

```css
/* RTL布局支持 */
[dir='rtl'] {
  direction: rtl;
}

[dir='rtl'] .flex-row {
  flex-direction: row-reverse;
}

[dir='rtl'] .text-left {
  text-align: right;
}

[dir='rtl'] .ml-4 {
  margin-left: 0;
  margin-right: 1rem;
}

/* 阿拉伯语字体优化 */
[lang='ar'] {
  font-family: 'Noto Sans Arabic', 'Arial', sans-serif;
  line-height: 1.8;
}

/* 中文字体优化 */
[lang='zh'] {
  font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
```

#### 语言切换器设计

````typescript
interface LanguageSwitcher {
  trigger: {
    flag: string;
    name: string;
    code: string;
  };
  dropdown: {
    languages: Array<{
      code: string;
      name: string;
      nativeName: string;
      flag: string;
      direction: 'ltr' | 'rtl';
    }>;
    search: boolean;
    grouping: boolean;
  };
  animation: {
    enter: 'slideDown';
    exit: 'slideUp';
    duration: 200;
  };
}
```## 错
误处理设计

### 错误分类体系

#### 客户端错误处理
```typescript
enum ClientErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  FILE_SIZE_ERROR = 'FILE_SIZE_ERROR',
  FILE_TYPE_ERROR = 'FILE_TYPE_ERROR',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR'
}

interface ClientError {
  type: ClientErrorType;
  message: string;
  details?: Record<string, any>;
  recoverable: boolean;
  retryable: boolean;
}

// 错误处理策略
const errorHandlers = {
  [ClientErrorType.VALIDATION_ERROR]: (error: ClientError) => {
    showFormValidationError(error.message);
  },

  [ClientErrorType.NETWORK_ERROR]: (error: ClientError) => {
    if (error.retryable) {
      showRetryDialog(error.message);
    } else {
      showErrorToast('网络连接失败，请检查网络设置');
    }
  },

  [ClientErrorType.QUOTA_EXCEEDED]: (error: ClientError) => {
    showUpgradeDialog('今日免费额度已用完');
  }
};
````

#### 服务端错误处理

```typescript
enum ServerErrorType {
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  FILE_CORRUPTED = 'FILE_CORRUPTED',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

interface ServerError {
  type: ServerErrorType;
  message: string;
  code: string;
  statusCode: number;
  timestamp: string;
  requestId: string;
}

// 全局错误处理中间件
const errorHandler = (error: ServerError, req: Request, res: Response) => {
  // 记录错误日志
  logger.error('Server error occurred', {
    error: error.type,
    message: error.message,
    requestId: error.requestId,
    userId: req.user?.id,
    visitorId: req.visitorId,
    stack: error.stack,
  });

  // 返回用户友好的错误信息
  const userMessage = getUserFriendlyMessage(error.type);

  res.status(error.statusCode).json({
    error: {
      type: error.type,
      message: userMessage,
      code: error.code,
      requestId: error.requestId,
    },
  });
};
```

### 用户体验优化

#### 错误提示设计

```typescript
interface ErrorNotification {
  type: 'toast' | 'modal' | 'inline' | 'banner';
  severity: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  actions?: Array<{
    label: string;
    action: () => void;
    style: 'primary' | 'secondary';
  }>;
  duration?: number;
  dismissible: boolean;
}

// 错误提示组件
const ErrorNotificationComponent = ({ notification }: { notification: ErrorNotification }) => {
  const icons = {
    error: <ExclamationCircleIcon className="text-red-500" />,
    warning: <ExclamationTriangleIcon className="text-yellow-500" />,
    info: <InformationCircleIcon className="text-blue-500" />
  };

  return (
    <div className={`notification notification-${notification.type} notification-${notification.severity}`}>
      <div className="flex items-start">
        {icons[notification.severity]}
        <div className="ml-3">
          <h3 className="font-medium">{notification.title}</h3>
          <p className="text-sm text-gray-600">{notification.message}</p>
          {notification.actions && (
            <div className="mt-3 flex space-x-2">
              {notification.actions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.action}
                  className={`btn btn-${action.style} btn-sm`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
```

#### 重试机制设计

```typescript
interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffFactor: number;
  retryableErrors: string[];
}

class RetryManager {
  private config: RetryConfig;

  constructor(config: RetryConfig) {
    this.config = config;
  }

  async executeWithRetry<T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= this.config.maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;

        // 检查是否可重试
        if (
          !this.isRetryableError(error as Error) ||
          attempt === this.config.maxAttempts
        ) {
          throw error;
        }

        // 计算延迟时间
        const delay = Math.min(
          this.config.baseDelay *
            Math.pow(this.config.backoffFactor, attempt - 1),
          this.config.maxDelay
        );

        // 记录重试日志
        logger.warn(
          `Retrying operation (${attempt}/${this.config.maxAttempts})`,
          {
            context,
            error: error.message,
            delay,
          }
        );

        await this.delay(delay);
      }
    }

    throw lastError!;
  }

  private isRetryableError(error: Error): boolean {
    return this.config.retryableErrors.some((retryableError) =>
      error.message.includes(retryableError)
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// 使用示例
const retryManager = new RetryManager({
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
  retryableErrors: ['NETWORK_ERROR', 'SERVICE_UNAVAILABLE', 'TIMEOUT'],
});

// 在API调用中使用
const processFile = async (fileKey: string) => {
  return await retryManager.executeWithRetry(
    () => apiClient.processFile(fileKey),
    'file_processing'
  );
};
```

## 测试策略

### 测试金字塔

#### 单元测试 (70%)

```typescript
// 工具函数测试
describe('visitorIdGenerator', () => {
  it('should generate consistent visitor ID for same fingerprint', () => {
    const fingerprint = {
      ip: '192.168.1.1',
      userAgent: 'Mozilla/5.0...',
      acceptLanguage: 'zh-CN,zh;q=0.9'
    };

    const id1 = generateVisitorId(fingerprint);
    const id2 = generateVisitorId(fingerprint);

    expect(id1).toBe(id2);
    expect(id1).toHaveLength(32);
  });
});

// 组件测试
describe('FileUploader', () => {
  it('should validate file type and size', async () => {
    const onError = jest.fn();
    const { getByTestId } = render(
      <FileUploader
        acceptedTypes={['image/jpeg', 'image/png']}
        maxSize={10 * 1024 * 1024}
        onError={onError}
      />
    );

    const file = new File([''], 'test.txt', { type: 'text/plain' });
    const input = getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    expect(onError).toHaveBeenCalledWith('不支持的文件类型');
  });
});
```

#### 集成测试 (20%)

```typescript
// API集成测试
describe('Translation API', () => {
  it('should process translation request end-to-end', async () => {
    // 创建测试访客
    const visitor = await createTestVisitor();

    // 上传测试文件
    const uploadResponse = await request(app)
      .post('/api/upload')
      .set('x-visitor-id', visitor.visitorId)
      .attach('file', 'test/fixtures/sample.pdf')
      .expect(200);

    // 提交翻译任务
    const processResponse = await request(app)
      .post('/api/process/translate')
      .set('x-visitor-id', visitor.visitorId)
      .send({
        fileKey: uploadResponse.body.fileKeys[0],
        settings: {
          sourceLanguage: 'zh',
          targetLanguage: 'en',
          documentType: 'license',
        },
      })
      .expect(200);

    // 等待处理完成
    const taskId = processResponse.body.taskId;
    await waitForTaskCompletion(taskId);

    // 验证结果
    const statusResponse = await request(app)
      .get(`/api/process/status/${taskId}`)
      .expect(200);

    expect(statusResponse.body.status).toBe('completed');
    expect(statusResponse.body.result.outputFileUrl).toBeDefined();
  });
});
```

#### E2E测试 (10%)

```typescript
// Playwright E2E测试
describe('User Journey', () => {
  test('visitor can translate document without registration', async ({
    page,
  }) => {
    // 访问首页
    await page.goto('/');

    // 点击翻译功能
    await page.click('[data-testid="translate-feature"]');

    // 上传文件
    await page.setInputFiles(
      '[data-testid="file-input"]',
      'test/fixtures/license.pdf'
    );

    // 选择目标语言
    await page.selectOption('[data-testid="target-language"]', 'en');

    // 开始翻译
    await page.click('[data-testid="start-translate"]');

    // 等待处理完成
    await page.waitForSelector('[data-testid="download-button"]', {
      timeout: 30000,
    });

    // 验证结果
    const downloadButton = page.locator('[data-testid="download-button"]');
    await expect(downloadButton).toBeVisible();

    // 验证额度消耗
    const quotaDisplay = page.locator('[data-testid="quota-display"]');
    await expect(quotaDisplay).toContainText('剩余 9 次');
  });
});
```

### 性能测试

#### 负载测试

```typescript
// K6负载测试脚本
import http from 'k6/http';
import { check } from 'k6';

export let options = {
  stages: [
    { duration: '2m', target: 100 }, // 2分钟内增加到100用户
    { duration: '5m', target: 100 }, // 保持100用户5分钟
    { duration: '2m', target: 200 }, // 2分钟内增加到200用户
    { duration: '5m', target: 200 }, // 保持200用户5分钟
    { duration: '2m', target: 0 }, // 2分钟内减少到0用户
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95%的请求在2秒内完成
    http_req_failed: ['rate<0.1'], // 错误率低于10%
  },
};

export default function () {
  // 测试首页加载
  let response = http.get('https://zhiying-ai.com');
  check(response, {
    'homepage loads successfully': (r) => r.status === 200,
    'homepage loads within 2s': (r) => r.timings.duration < 2000,
  });

  // 测试文件上传
  let uploadResponse = http.post('https://zhiying-ai.com/api/upload', {
    file: http.file(open('sample.jpg', 'b'), 'sample.jpg', 'image/jpeg'),
  });
  check(uploadResponse, {
    'upload successful': (r) => r.status === 200,
  });
}
```

### 安全测试

#### 安全扫描配置

```yaml
# OWASP ZAP配置
security_scan:
  target: 'https://zhiying-ai.com'
  authentication:
    method: 'form'
    loginUrl: '/api/auth/login'
    usernameField: 'email'
    passwordField: 'password'

  scan_policies:
    - 'SQL Injection'
    - 'Cross Site Scripting'
    - 'Path Traversal'
    - 'Command Injection'
    - 'File Upload Vulnerabilities'

  exclusions:
    - '/api/health'
    - '/static/*'

  reporting:
    format: ['html', 'json']
    threshold: 'medium'
```

这个设计文档涵盖了智影AI助手 V3.0 的完整技术架构、数据模型、接口设计、用户界面设计、错误处理和测试策略。设计遵循了现代化的开发最佳实践，确保系统的可扩展性、可维护性和用户体验。
