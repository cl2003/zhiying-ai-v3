// API相关常量

// HTTP状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

// API响应消息
export const API_MESSAGES = {
  SUCCESS: '操作成功',
  CREATED: '创建成功',
  UPDATED: '更新成功',
  DELETED: '删除成功',

  // 错误消息
  BAD_REQUEST: '请求参数错误',
  UNAUTHORIZED: '未授权访问',
  FORBIDDEN: '禁止访问',
  NOT_FOUND: '资源不存在',
  METHOD_NOT_ALLOWED: '请求方法不允许',
  CONFLICT: '资源冲突',
  UNPROCESSABLE_ENTITY: '请求数据无法处理',
  TOO_MANY_REQUESTS: '请求过于频繁',
  INTERNAL_SERVER_ERROR: '服务器内部错误',
  SERVICE_UNAVAILABLE: '服务暂不可用',

  // 业务错误消息
  INVALID_FILE_TYPE: '不支持的文件类型',
  FILE_TOO_LARGE: '文件大小超出限制',
  QUOTA_EXCEEDED: '今日额度已用完',
  RATE_LIMIT_EXCEEDED: '请求频率超出限制',
  PROCESSING_FAILED: '处理失败，请重试',
  TASK_NOT_FOUND: '任务不存在',
  VISITOR_NOT_FOUND: '访客信息不存在',
  USER_NOT_FOUND: '用户不存在',

  // 认证相关
  INVALID_CREDENTIALS: '用户名或密码错误',
  EMAIL_ALREADY_EXISTS: '邮箱已存在',
  INVALID_TOKEN: '无效的令牌',
  TOKEN_EXPIRED: '令牌已过期',

  // 文件相关
  FILE_UPLOAD_FAILED: '文件上传失败',
  FILE_NOT_FOUND: '文件不存在',
  FILE_PROCESSING_FAILED: '文件处理失败',
} as const;

// 请求头常量
export const REQUEST_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  USER_AGENT: 'User-Agent',
  ACCEPT: 'Accept',
  ACCEPT_LANGUAGE: 'Accept-Language',
  X_VISITOR_ID: 'X-Visitor-ID',
  X_REQUEST_ID: 'X-Request-ID',
  X_FORWARDED_FOR: 'X-Forwarded-For',
  X_REAL_IP: 'X-Real-IP',
} as const;

// 内容类型常量
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  FORM_URLENCODED: 'application/x-www-form-urlencoded',
  TEXT_PLAIN: 'text/plain',
  TEXT_HTML: 'text/html',
  IMAGE_JPEG: 'image/jpeg',
  IMAGE_PNG: 'image/png',
  APPLICATION_PDF: 'application/pdf',
} as const;

// API版本
export const API_VERSION = 'v1';

// 请求超时时间（毫秒）
export const REQUEST_TIMEOUT = {
  DEFAULT: 30000, // 30秒
  UPLOAD: 120000, // 2分钟
  PROCESSING: 300000, // 5分钟
} as const;

// 重试配置
export const RETRY_CONFIG = {
  MAX_ATTEMPTS: 3,
  BASE_DELAY: 1000, // 1秒
  MAX_DELAY: 10000, // 10秒
  BACKOFF_FACTOR: 2,
  RETRYABLE_STATUS_CODES: [408, 429, 500, 502, 503, 504],
} as const;

// 分页配置
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// 排序配置
export const SORTING = {
  DEFAULT_ORDER: 'desc',
  DEFAULT_SORT_BY: 'createdAt',
  ALLOWED_ORDERS: ['asc', 'desc'],
} as const;
