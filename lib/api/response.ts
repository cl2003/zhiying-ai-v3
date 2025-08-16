import { NextResponse } from 'next/server';
import { HTTP_STATUS, API_MESSAGES } from '@/lib/constants/api';
import type { ApiResponse } from '@/types';

// 统一的API响应格式
export class ApiResponseBuilder {
  // 成功响应
  static success<T>(
    data?: T,
    message?: string,
    status: number = HTTP_STATUS.OK
  ): NextResponse {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message: message || API_MESSAGES.SUCCESS,
    };

    return NextResponse.json(response, { status });
  }

  // 创建成功响应
  static created<T>(data?: T, message?: string): NextResponse {
    return this.success(
      data,
      message || API_MESSAGES.CREATED,
      HTTP_STATUS.CREATED
    );
  }

  // 错误响应
  static error(
    error: string,
    status: number = HTTP_STATUS.BAD_REQUEST,
    details?: any
  ): NextResponse {
    const response: ApiResponse = {
      success: false,
      error,
      ...(details && { details }),
    };

    return NextResponse.json(response, { status });
  }

  // 验证错误响应
  static validationError(error: string, details?: any): NextResponse {
    return this.error(error, HTTP_STATUS.UNPROCESSABLE_ENTITY, details);
  }

  // 未授权响应
  static unauthorized(error: string = API_MESSAGES.UNAUTHORIZED): NextResponse {
    return this.error(error, HTTP_STATUS.UNAUTHORIZED);
  }

  // 禁止访问响应
  static forbidden(error: string = API_MESSAGES.FORBIDDEN): NextResponse {
    return this.error(error, HTTP_STATUS.FORBIDDEN);
  }

  // 资源不存在响应
  static notFound(error: string = API_MESSAGES.NOT_FOUND): NextResponse {
    return this.error(error, HTTP_STATUS.NOT_FOUND);
  }

  // 冲突响应
  static conflict(error: string = API_MESSAGES.CONFLICT): NextResponse {
    return this.error(error, HTTP_STATUS.CONFLICT);
  }

  // 请求过于频繁响应
  static tooManyRequests(
    error: string = API_MESSAGES.TOO_MANY_REQUESTS
  ): NextResponse {
    return this.error(error, HTTP_STATUS.TOO_MANY_REQUESTS);
  }

  // 服务器内部错误响应
  static internalError(
    error: string = API_MESSAGES.INTERNAL_SERVER_ERROR,
    details?: any
  ): NextResponse {
    return this.error(error, HTTP_STATUS.INTERNAL_SERVER_ERROR, details);
  }

  // 服务不可用响应
  static serviceUnavailable(
    error: string = API_MESSAGES.SERVICE_UNAVAILABLE
  ): NextResponse {
    return this.error(error, HTTP_STATUS.SERVICE_UNAVAILABLE);
  }

  // 分页响应
  static paginated<T>(
    data: T[],
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    },
    message?: string
  ): NextResponse {
    const response: ApiResponse<{
      items: T[];
      pagination: typeof pagination;
    }> = {
      success: true,
      data: {
        items: data,
        pagination,
      },
      message: message || API_MESSAGES.SUCCESS,
    };

    return NextResponse.json(response);
  }
}

// 错误处理装饰器
export function withErrorHandling<T extends any[], R>(
  handler: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R | NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error('API Error:', error);

      if (error instanceof ApiError) {
        return ApiResponseBuilder.error(
          error.message,
          error.statusCode,
          error.details
        );
      }

      if (error instanceof Error) {
        // 处理已知错误类型
        if (error.message.includes('duplicate key')) {
          return ApiResponseBuilder.conflict('资源已存在');
        }

        if (error.message.includes('not found')) {
          return ApiResponseBuilder.notFound('资源不存在');
        }

        if (error.message.includes('unauthorized')) {
          return ApiResponseBuilder.unauthorized('未授权访问');
        }

        if (error.message.includes('forbidden')) {
          return ApiResponseBuilder.forbidden('禁止访问');
        }

        return ApiResponseBuilder.internalError(
          process.env.NODE_ENV === 'development'
            ? error.message
            : '服务器内部错误'
        );
      }

      return ApiResponseBuilder.internalError();
    }
  };
}

// 自定义API错误类
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = HTTP_STATUS.BAD_REQUEST,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static badRequest(message: string, details?: any) {
    return new ApiError(message, HTTP_STATUS.BAD_REQUEST, details);
  }

  static unauthorized(message: string = API_MESSAGES.UNAUTHORIZED) {
    return new ApiError(message, HTTP_STATUS.UNAUTHORIZED);
  }

  static forbidden(message: string = API_MESSAGES.FORBIDDEN) {
    return new ApiError(message, HTTP_STATUS.FORBIDDEN);
  }

  static notFound(message: string = API_MESSAGES.NOT_FOUND) {
    return new ApiError(message, HTTP_STATUS.NOT_FOUND);
  }

  static conflict(message: string = API_MESSAGES.CONFLICT) {
    return new ApiError(message, HTTP_STATUS.CONFLICT);
  }

  static tooManyRequests(message: string = API_MESSAGES.TOO_MANY_REQUESTS) {
    return new ApiError(message, HTTP_STATUS.TOO_MANY_REQUESTS);
  }

  static internalError(message: string = API_MESSAGES.INTERNAL_SERVER_ERROR) {
    return new ApiError(message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}

// 兼容性函数 - 为了向后兼容
export function createApiResponse(
  response: { success: boolean; data?: any; error?: string; code?: string },
  status?: number
): NextResponse {
  if (response.success) {
    return ApiResponseBuilder.success(response.data, undefined, status);
  } else {
    return ApiResponseBuilder.error(
      response.error || 'Unknown error',
      status || HTTP_STATUS.BAD_REQUEST
    );
  }
}

// 导出 apiResponse 别名
export const apiResponse = ApiResponseBuilder;
