import { NextRequest, NextResponse } from 'next/server';
import { AuthMiddleware, RateLimitMiddleware } from '@/lib/middleware/auth';
import { ApiResponseBuilder, withErrorHandling } from './response';
import { RequestValidator, ValidationSchema } from './validation';
import { ApiLogger } from './logger';
import type { AuthContext } from '@/types';

// API处理函数类型
export type ApiHandler = (
  request: NextRequest,
  context: AuthContext,
  params?: Record<string, any>
) => Promise<NextResponse>;

// 中间件选项
interface MiddlewareOptions {
  auth?: boolean;
  rateLimit?: number;
  requiredPermission?: string;
  bodyValidation?: ValidationSchema;
  queryValidation?: ValidationSchema;
  paramsValidation?: ValidationSchema;
  logging?: boolean;
  cors?: boolean;
}

// API中间件组合器
export class ApiMiddleware {
  // 创建完整的API处理器
  static create(handler: ApiHandler, options: MiddlewareOptions = {}) {
    return withErrorHandling(
      async (request: NextRequest, params?: Record<string, any>) => {
        const startTime = Date.now();
        let requestId: string | undefined;
        let authContext: AuthContext | undefined;

        try {
          // 1. 生成请求ID和开始日志记录
          if (options.logging !== false) {
            requestId = ApiLogger.generateRequestId();
          }

          // 2. CORS处理
          if (options.cors) {
            const corsResponse = this.handleCors(request);
            if (corsResponse) {
              return corsResponse;
            }
          }

          // 3. 身份验证
          if (options.auth !== false) {
            authContext = await AuthMiddleware.authenticate(request);

            if (options.logging !== false) {
              ApiLogger.logRequestStart(request, authContext, requestId);
            }

            // 权限检查
            if (options.requiredPermission) {
              if (
                !AuthMiddleware.authorize(
                  authContext,
                  options.requiredPermission
                )
              ) {
                return ApiResponseBuilder.forbidden('权限不足');
              }
            }
          }

          // 4. 限流检查
          if (options.rateLimit) {
            const rateLimitPassed = await this.checkRateLimit(
              request,
              authContext,
              options.rateLimit
            );

            if (!rateLimitPassed) {
              return ApiResponseBuilder.tooManyRequests();
            }
          }

          // 5. 请求验证
          const validatedData: Record<string, any> = {};

          if (options.bodyValidation) {
            validatedData.body = await RequestValidator.validateBody(
              request,
              options.bodyValidation
            );
          }

          if (options.queryValidation) {
            validatedData.query = RequestValidator.validateQuery(
              request,
              options.queryValidation
            );
          }

          if (options.paramsValidation && params) {
            validatedData.params = RequestValidator.validateParams(
              params,
              options.paramsValidation
            );
          }

          // 6. 调用处理函数
          const response = await handler(request, authContext!, {
            ...params,
            ...validatedData,
          });

          // 7. 记录请求完成
          if (options.logging !== false && requestId) {
            const duration = Date.now() - startTime;
            ApiLogger.logRequestEnd(requestId, response.status, duration, {
              method: request.method,
              url: request.url,
              userAgent: request.headers.get('user-agent'),
            });
          }

          // 8. 添加认证相关响应头
          if (authContext) {
            const authHeaders = AuthMiddleware.createAuthHeaders(authContext);
            Object.entries(authHeaders).forEach(([key, value]) => {
              response.headers.set(key, value);
            });
          }

          // 9. 添加安全头
          this.addSecurityHeaders(response);

          return response;
        } catch (error) {
          // 错误日志记录
          if (options.logging !== false && requestId) {
            const duration = Date.now() - startTime;
            ApiLogger.logError(
              'API request failed',
              error,
              requestId,
              authContext,
              {
                method: request.method,
                url: request.url,
                duration,
              }
            );
          }

          throw error;
        }
      }
    );
  }

  // CORS处理
  private static handleCors(request: NextRequest): NextResponse | null {
    // 预检请求处理
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers':
            'Content-Type, Authorization, X-Visitor-ID',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    return null;
  }

  // 限流检查
  private static async checkRateLimit(
    request: NextRequest,
    context?: AuthContext,
    limit?: number
  ): Promise<boolean> {
    if (!limit) return true;

    // 检查访客限流
    if (context?.type === 'visitor' && context.visitorId) {
      const allowed = await RateLimitMiddleware.checkVisitorRateLimit(
        context.visitorId,
        limit
      );
      if (!allowed) return false;
    }

    // 检查IP限流
    const clientIP =
      request.headers.get('x-forwarded-for')?.split(',')[0] ||
      request.headers.get('x-real-ip') ||
      'unknown';

    return await RateLimitMiddleware.checkIPRateLimit(clientIP, limit);
  }

  // 添加安全头
  private static addSecurityHeaders(response: NextResponse): void {
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    // 在生产环境中添加更严格的安全头
    if (process.env.NODE_ENV === 'production') {
      response.headers.set(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      );
      response.headers.set(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
      );
    }
  }
}

// 便捷的中间件预设
export const MiddlewarePresets = {
  // 公开API（无需认证）
  public: (options: Omit<MiddlewareOptions, 'auth'> = {}) => ({
    auth: false,
    cors: true,
    logging: true,
    ...options,
  }),

  // 需要认证的API
  authenticated: (options: Omit<MiddlewareOptions, 'auth'> = {}) => ({
    auth: true,
    cors: true,
    logging: true,
    rateLimit: 100,
    ...options,
  }),

  // 需要特定权限的API
  protected: (
    permission: string,
    options: Omit<MiddlewareOptions, 'auth' | 'requiredPermission'> = {}
  ) => ({
    auth: true,
    requiredPermission: permission,
    cors: true,
    logging: true,
    rateLimit: 100,
    ...options,
  }),

  // 高频率限制的API
  restricted: (options: Omit<MiddlewareOptions, 'rateLimit'> = {}) => ({
    auth: true,
    cors: true,
    logging: true,
    rateLimit: 10,
    ...options,
  }),

  // 文件上传API
  upload: (options: MiddlewareOptions = {}) => ({
    auth: true,
    cors: true,
    logging: true,
    rateLimit: 20,
    requiredPermission: 'basic_usage',
    ...options,
  }),

  // 管理员API
  admin: (options: Omit<MiddlewareOptions, 'requiredPermission'> = {}) => ({
    auth: true,
    requiredPermission: 'admin_access',
    cors: false,
    logging: true,
    rateLimit: 50,
    ...options,
  }),
};

// 便捷的处理器创建函数
export function createApiHandler(
  handler: ApiHandler,
  preset: keyof typeof MiddlewarePresets,
  options: MiddlewareOptions = {}
) {
  const presetOptions = MiddlewarePresets[preset](options as any);
  return ApiMiddleware.create(handler, presetOptions);
}

// HTTP方法装饰器
export function GET(handler: ApiHandler, options?: MiddlewareOptions) {
  return ApiMiddleware.create(async (request, context, params) => {
    if (request.method !== 'GET') {
      return ApiResponseBuilder.error('Method not allowed', 405);
    }
    return handler(request, context, params);
  }, options);
}

export function POST(handler: ApiHandler, options?: MiddlewareOptions) {
  return ApiMiddleware.create(async (request, context, params) => {
    if (request.method !== 'POST') {
      return ApiResponseBuilder.error('Method not allowed', 405);
    }
    return handler(request, context, params);
  }, options);
}

export function PUT(handler: ApiHandler, options?: MiddlewareOptions) {
  return ApiMiddleware.create(async (request, context, params) => {
    if (request.method !== 'PUT') {
      return ApiResponseBuilder.error('Method not allowed', 405);
    }
    return handler(request, context, params);
  }, options);
}

export function DELETE(handler: ApiHandler, options?: MiddlewareOptions) {
  return ApiMiddleware.create(async (request, context, params) => {
    if (request.method !== 'DELETE') {
      return ApiResponseBuilder.error('Method not allowed', 405);
    }
    return handler(request, context, params);
  }, options);
}
