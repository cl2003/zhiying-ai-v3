import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { VisitorManager } from '@/lib/services/visitor';
import { UserService } from '@/lib/supabase/database';
import type { AuthContext } from '@/types';

// 认证中间件
export class AuthMiddleware {
  // 验证访客或用户身份
  static async authenticate(request: NextRequest): Promise<AuthContext> {
    const headers = request.headers;
    const cookies = request.cookies;

    try {
      // 首先尝试验证用户身份（JWT Token）
      const authHeader = headers.get('authorization');
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const supabase = createServerSupabaseClient();

        const {
          data: { user },
          error,
        } = await supabase.auth.getUser(token);

        if (!error && user) {
          const userRecord = await UserService.getUser(user.id);
          if (userRecord) {
            return {
              type: 'user',
              userId: user.id,
              user: userRecord,
              permissions: this.getUserPermissions(userRecord),
            };
          }
        }
      }

      // 尝试从请求头获取访客ID
      let visitorId = VisitorManager.getVisitorIdFromHeaders(headers);

      // 如果请求头没有，尝试从Cookie获取
      if (!visitorId) {
        const cookieString = cookies.toString();
        visitorId = VisitorManager.getVisitorIdFromCookie(cookieString);
      }

      // 如果有访客ID，验证其有效性
      if (visitorId) {
        const visitor = await VisitorManager.getVisitorInfo(visitorId);
        if (visitor) {
          return {
            type: 'visitor',
            visitorId,
            permissions: ['basic_usage'],
          };
        }
      }

      // 如果没有有效的访客ID，创建新的
      const clientIP = this.getClientIP(request);
      const userAgent = headers.get('user-agent') || undefined;
      const newVisitorId = await VisitorManager.getOrCreateVisitorId(
        clientIP,
        userAgent
      );

      return {
        type: 'visitor',
        visitorId: newVisitorId,
        permissions: ['basic_usage'],
      };
    } catch (error) {
      console.error('Authentication error:', error);
      throw new Error('Authentication failed');
    }
  }

  // 验证用户权限
  static authorize(context: AuthContext, permission: string): boolean {
    return context.permissions.includes(permission);
  }

  // 获取用户权限列表
  private static getUserPermissions(user: any): string[] {
    const permissions = ['basic_usage'];

    if (['professional', 'enterprise'].includes(user.subscriptionTier)) {
      permissions.push('advanced_features');
    }

    if (
      ['basic', 'professional', 'enterprise'].includes(user.subscriptionTier)
    ) {
      permissions.push('batch_processing');
    }

    if (user.subscriptionTier === 'enterprise') {
      permissions.push('api_access');
    }

    return permissions;
  }

  // 获取客户端IP地址
  private static getClientIP(request: NextRequest): string | undefined {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    const remoteAddr = request.headers.get('remote-addr');

    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }

    return realIP || remoteAddr || undefined;
  }

  // 创建认证响应头
  static createAuthHeaders(context: AuthContext): Record<string, string> {
    const headers: Record<string, string> = {};

    if (context.type === 'visitor' && context.visitorId) {
      headers['Set-Cookie'] = VisitorManager.setVisitorIdCookie(
        context.visitorId
      );
    }

    return headers;
  }

  // 验证API密钥（企业版用户）
  static async validateApiKey(apiKey: string): Promise<AuthContext | null> {
    try {
      // 这里应该实现API密钥验证逻辑
      // 暂时返回null，表示不支持API密钥认证
      return null;
    } catch (error) {
      console.error('API key validation error:', error);
      return null;
    }
  }
}

// 认证装饰器函数
export function withAuth(
  handler: (
    request: NextRequest,
    context: AuthContext
  ) => Promise<NextResponse>,
  requiredPermission?: string
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      // 验证身份
      const authContext = await AuthMiddleware.authenticate(request);

      // 检查权限
      if (
        requiredPermission &&
        !AuthMiddleware.authorize(authContext, requiredPermission)
      ) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      // 调用处理函数
      const response = await handler(request, authContext);

      // 添加认证相关的响应头
      const authHeaders = AuthMiddleware.createAuthHeaders(authContext);
      Object.entries(authHeaders).forEach(([key, value]) => {
        response.headers.set(key, value);
      });

      return response;
    } catch (error) {
      console.error('Auth middleware error:', error);
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }
  };
}

// 限流中间件
export class RateLimitMiddleware {
  private static readonly RATE_LIMIT_WINDOW = 3600; // 1小时
  private static readonly DEFAULT_LIMIT = 100; // 每小时100次请求

  // 检查访客限流
  static async checkVisitorRateLimit(
    visitorId: string,
    limit: number = this.DEFAULT_LIMIT
  ): Promise<boolean> {
    try {
      // 这里应该使用Redis或其他缓存系统实现限流
      // 暂时返回true，表示不限流
      return true;
    } catch (error) {
      console.error('Rate limit check error:', error);
      return false;
    }
  }

  // 检查IP限流
  static async checkIPRateLimit(
    ipAddress: string,
    limit: number = this.DEFAULT_LIMIT
  ): Promise<boolean> {
    try {
      // 这里应该使用Redis或其他缓存系统实现限流
      // 暂时返回true，表示不限流
      return true;
    } catch (error) {
      console.error('IP rate limit check error:', error);
      return false;
    }
  }
}

// 限流装饰器函数
export function withRateLimit(
  handler: (
    request: NextRequest,
    context: AuthContext
  ) => Promise<NextResponse>,
  limit?: number
) {
  return withAuth(
    async (
      request: NextRequest,
      context: AuthContext
    ): Promise<NextResponse> => {
      try {
        // 检查访客限流
        if (context.type === 'visitor' && context.visitorId) {
          const allowed = await RateLimitMiddleware.checkVisitorRateLimit(
            context.visitorId,
            limit
          );
          if (!allowed) {
            return NextResponse.json(
              { error: 'Rate limit exceeded' },
              { status: 429 }
            );
          }
        }

        // 检查IP限流
        const clientIP =
          request.headers.get('x-forwarded-for') ||
          request.headers.get('x-real-ip') ||
          'unknown';

        const ipAllowed = await RateLimitMiddleware.checkIPRateLimit(
          clientIP,
          limit
        );
        if (!ipAllowed) {
          return NextResponse.json(
            { error: 'IP rate limit exceeded' },
            { status: 429 }
          );
        }

        return await handler(request, context);
      } catch (error) {
        console.error('Rate limit middleware error:', error);
        return NextResponse.json(
          { error: 'Internal server error' },
          { status: 500 }
        );
      }
    }
  );
}
