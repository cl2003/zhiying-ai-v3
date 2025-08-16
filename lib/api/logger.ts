import { NextRequest } from 'next/server';
import type { AuthContext } from '@/types';

// 日志级别
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

// 日志条目接口
interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  requestId?: string;
  userId?: string;
  visitorId?: string;
  method?: string;
  url?: string;
  userAgent?: string;
  ip?: string;
  duration?: number;
  statusCode?: number;
  error?: any;
  metadata?: Record<string, any>;
}

// API日志记录器
export class ApiLogger {
  private static readonly LOG_LEVEL = process.env.LOG_LEVEL || LogLevel.INFO;

  // 生成请求ID
  static generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // 记录API请求开始
  static logRequestStart(
    request: NextRequest,
    context?: AuthContext,
    requestId?: string
  ): string {
    const id = requestId || this.generateRequestId();

    const logEntry: LogEntry = {
      level: LogLevel.INFO,
      message: 'API Request Started',
      timestamp: new Date().toISOString(),
      requestId: id,
      userId: context?.type === 'user' ? context.userId : undefined,
      visitorId: context?.type === 'visitor' ? context.visitorId : undefined,
      method: request.method,
      url: request.url,
      userAgent: request.headers.get('user-agent') || undefined,
      ip: this.getClientIP(request),
    };

    this.writeLog(logEntry);
    return id;
  }

  // 记录API请求完成
  static logRequestEnd(
    requestId: string,
    statusCode: number,
    duration: number,
    metadata?: Record<string, any>
  ): void {
    const logEntry: LogEntry = {
      level: statusCode >= 400 ? LogLevel.WARN : LogLevel.INFO,
      message: 'API Request Completed',
      timestamp: new Date().toISOString(),
      requestId,
      statusCode,
      duration,
      metadata,
    };

    this.writeLog(logEntry);
  }

  // 记录错误
  static logError(
    message: string,
    error: any,
    requestId?: string,
    context?: AuthContext,
    metadata?: Record<string, any>
  ): void {
    const logEntry: LogEntry = {
      level: LogLevel.ERROR,
      message,
      timestamp: new Date().toISOString(),
      requestId,
      userId: context?.type === 'user' ? context.userId : undefined,
      visitorId: context?.type === 'visitor' ? context.visitorId : undefined,
      error: {
        name: error?.name,
        message: error?.message,
        stack: error?.stack,
      },
      metadata,
    };

    this.writeLog(logEntry);
  }

  // 记录警告
  static logWarning(
    message: string,
    requestId?: string,
    context?: AuthContext,
    metadata?: Record<string, any>
  ): void {
    const logEntry: LogEntry = {
      level: LogLevel.WARN,
      message,
      timestamp: new Date().toISOString(),
      requestId,
      userId: context?.type === 'user' ? context.userId : undefined,
      visitorId: context?.type === 'visitor' ? context.visitorId : undefined,
      metadata,
    };

    this.writeLog(logEntry);
  }

  // 记录信息
  static logInfo(
    message: string,
    requestId?: string,
    context?: AuthContext,
    metadata?: Record<string, any>
  ): void {
    const logEntry: LogEntry = {
      level: LogLevel.INFO,
      message,
      timestamp: new Date().toISOString(),
      requestId,
      userId: context?.type === 'user' ? context.userId : undefined,
      visitorId: context?.type === 'visitor' ? context.visitorId : undefined,
      metadata,
    };

    this.writeLog(logEntry);
  }

  // 记录调试信息
  static logDebug(
    message: string,
    requestId?: string,
    context?: AuthContext,
    metadata?: Record<string, any>
  ): void {
    if (process.env.NODE_ENV !== 'development') {
      return;
    }

    const logEntry: LogEntry = {
      level: LogLevel.DEBUG,
      message,
      timestamp: new Date().toISOString(),
      requestId,
      userId: context?.type === 'user' ? context.userId : undefined,
      visitorId: context?.type === 'visitor' ? context.visitorId : undefined,
      metadata,
    };

    this.writeLog(logEntry);
  }

  // 写入日志
  private static writeLog(entry: LogEntry): void {
    // 检查日志级别
    if (!this.shouldLog(entry.level)) {
      return;
    }

    // 格式化日志输出
    const logMessage = this.formatLogMessage(entry);

    // 根据级别选择输出方式
    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(logMessage);
        break;
      case LogLevel.WARN:
        console.warn(logMessage);
        break;
      case LogLevel.DEBUG:
        console.debug(logMessage);
        break;
      default:
        console.log(logMessage);
    }

    // 在生产环境中，这里可以集成外部日志服务
    // 如 Winston, Pino, 或云日志服务
    if (process.env.NODE_ENV === 'production') {
      this.sendToExternalLogger(entry);
    }
  }

  // 检查是否应该记录日志
  private static shouldLog(level: LogLevel): boolean {
    const levels = [
      LogLevel.DEBUG,
      LogLevel.INFO,
      LogLevel.WARN,
      LogLevel.ERROR,
    ];
    const currentLevelIndex = levels.indexOf(this.LOG_LEVEL as LogLevel);
    const logLevelIndex = levels.indexOf(level);

    return logLevelIndex >= currentLevelIndex;
  }

  // 格式化日志消息
  private static formatLogMessage(entry: LogEntry): string {
    const parts = [
      `[${entry.timestamp}]`,
      `[${entry.level.toUpperCase()}]`,
      entry.requestId ? `[${entry.requestId}]` : '',
      entry.message,
    ].filter(Boolean);

    let message = parts.join(' ');

    // 添加上下文信息
    const context: string[] = [];
    if (entry.userId) context.push(`user:${entry.userId}`);
    if (entry.visitorId) context.push(`visitor:${entry.visitorId}`);
    if (entry.method && entry.url) context.push(`${entry.method} ${entry.url}`);
    if (entry.statusCode) context.push(`status:${entry.statusCode}`);
    if (entry.duration) context.push(`duration:${entry.duration}ms`);

    if (context.length > 0) {
      message += ` (${context.join(', ')})`;
    }

    // 添加错误信息
    if (entry.error) {
      message += `\nError: ${entry.error.message}`;
      if (process.env.NODE_ENV === 'development' && entry.error.stack) {
        message += `\nStack: ${entry.error.stack}`;
      }
    }

    // 添加元数据
    if (entry.metadata && Object.keys(entry.metadata).length > 0) {
      message += `\nMetadata: ${JSON.stringify(entry.metadata, null, 2)}`;
    }

    return message;
  }

  // 发送到外部日志服务
  private static sendToExternalLogger(entry: LogEntry): void {
    // 这里可以集成外部日志服务
    // 例如：Datadog, New Relic, CloudWatch, etc.

    // 示例：发送到 webhook
    if (process.env.LOG_WEBHOOK_URL && entry.level === LogLevel.ERROR) {
      fetch(process.env.LOG_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry),
      }).catch((error) => {
        console.error('Failed to send log to webhook:', error);
      });
    }
  }

  // 获取客户端IP
  private static getClientIP(request: NextRequest): string | undefined {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    const remoteAddr = request.headers.get('remote-addr');

    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }

    return realIP || remoteAddr || undefined;
  }
}

// 日志装饰器
export function withLogging<T extends any[], R>(
  handler: (...args: T) => Promise<R>,
  operationName?: string
) {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now();
    const requestId = ApiLogger.generateRequestId();

    try {
      ApiLogger.logInfo(
        `${operationName || 'Operation'} started`,
        requestId,
        undefined,
        { args: args.length }
      );

      const result = await handler(...args);
      const duration = Date.now() - startTime;

      ApiLogger.logInfo(
        `${operationName || 'Operation'} completed`,
        requestId,
        undefined,
        { duration, success: true }
      );

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      ApiLogger.logError(
        `${operationName || 'Operation'} failed`,
        error,
        requestId,
        undefined,
        { duration, success: false }
      );

      throw error;
    }
  };
}

// 性能监控装饰器
export function withPerformanceMonitoring<T extends any[], R>(
  handler: (...args: T) => Promise<R>,
  operationName: string,
  slowThreshold: number = 1000 // 1秒
) {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now();
    const requestId = ApiLogger.generateRequestId();

    try {
      const result = await handler(...args);
      const duration = Date.now() - startTime;

      if (duration > slowThreshold) {
        ApiLogger.logWarning(
          `Slow operation detected: ${operationName}`,
          requestId,
          undefined,
          { duration, threshold: slowThreshold }
        );
      }

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      ApiLogger.logError(
        `Operation failed: ${operationName}`,
        error,
        requestId,
        undefined,
        { duration }
      );

      throw error;
    }
  };
}

// 兼容性函数 - 为了向后兼容
export async function logApiRequest(
  request: NextRequest,
  operationName: string,
  context?: AuthContext
): Promise<string> {
  return ApiLogger.logRequestStart(request, context);
}
