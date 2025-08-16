// 访客类型
export interface Visitor {
  id: string;
  visitorId: string;
  ipAddress?: string;
  deviceFingerprint?: Record<string, any>;
  firstVisit: string;
  lastVisit: string;
  totalUsage: number;
  createdAt: string;
  updatedAt: string;
}

// 用户类型
export interface User {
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
export interface ProcessingTask {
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
export interface QuotaInfo {
  dailyLimit: number;
  dailyUsed: number;
  remaining: number;
  resetTime: string;
  subscriptionTier: string;
}

// 翻译设置类型
export interface TranslationSettings {
  sourceLanguage: string;
  targetLanguage: string;
  documentType: 'license' | 'passport' | 'transcript' | 'other';
  preserveFormat: boolean;
  useOfficialTemplate: boolean;
  addCertification: boolean;
}

// 处理结果类型
export interface ProcessResult {
  taskId: string;
  outputFileUrl: string;
  originalFileUrl: string;
  processingTime: number;
  settings: Record<string, any>;
  metadata?: Record<string, any>;
}

// 临时文件类型
export interface TempFile {
  id: string;
  fileKey: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  visitorId?: string;
  userId?: string;
  expiresAt: string;
  downloadCount: number;
  createdAt: string;
}

// 每日额度类型
export interface DailyQuota {
  id: string;
  visitorId?: string;
  userId?: string;
  date: string;
  usedCount: number;
  quotaLimit: number;
  createdAt: string;
  updatedAt: string;
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 文件上传类型
export interface FileUploadResponse {
  fileKeys: string[];
  uploadUrls: string[];
}

// 认证上下文类型
export interface AuthContext {
  type: 'visitor' | 'user';
  visitorId?: string;
  userId?: string;
  user?: User;
  permissions: string[];
}

// 语言配置类型
export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  direction: 'ltr' | 'rtl';
  dateFormat: string;
  currency: string;
  currencySymbol: string;
}

// 定价方案类型
export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    dailyQuota: number;
    fileSize: number;
    batchSize: number;
  };
}

// WebSocket事件类型
export type WebSocketEvent =
  | { type: 'processing_status'; data: ProcessingStatusUpdate }
  | { type: 'quota_update'; data: QuotaUpdateNotification }
  | { type: 'error'; data: { message: string } };

export interface ProcessingStatusUpdate {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  message?: string;
  result?: ProcessResult;
}

export interface QuotaUpdateNotification {
  visitorId?: string;
  userId?: string;
  quotaInfo: QuotaInfo;
}
