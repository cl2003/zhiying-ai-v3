import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { createClient } from '@supabase/supabase-js';

// 检查环境变量
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// 开发环境的模拟配置
const isDevelopment = process.env.NODE_ENV === 'development';
const mockSupabaseUrl = 'https://mock.supabase.co';
const mockSupabaseKey = 'mock-key';

if (!supabaseUrl || !supabaseAnonKey) {
  if (isDevelopment) {
    console.warn(
      '⚠️ Supabase environment variables not found. Using mock client for development.'
    );
  } else {
    throw new Error(
      'Supabase environment variables are required in production'
    );
  }
}

// 客户端组件使用的Supabase客户端
export const supabase = (() => {
  try {
    if (supabaseUrl && supabaseAnonKey) {
      return createClientComponentClient();
    } else if (isDevelopment) {
      console.warn('Using mock Supabase client for development');
      return createClient(mockSupabaseUrl, mockSupabaseKey);
    } else {
      console.error('Supabase configuration missing in production');
      return null;
    }
  } catch (error) {
    console.error('Failed to create Supabase client:', error);
    if (isDevelopment) {
      console.warn('Falling back to mock Supabase client');
      return createClient(mockSupabaseUrl, mockSupabaseKey);
    }
    return null;
  }
})();

// 服务端使用的Supabase客户端（带服务角色密钥）
export const supabaseAdmin = (() => {
  try {
    if (supabaseUrl && supabaseServiceKey) {
      return createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    } else if (isDevelopment) {
      console.warn('Using mock Supabase admin client for development');
      return createClient(mockSupabaseUrl, mockSupabaseKey);
    } else {
      console.error('Supabase admin configuration missing in production');
      return null;
    }
  } catch (error) {
    console.error('Failed to create Supabase admin client:', error);
    if (isDevelopment) {
      console.warn('Falling back to mock Supabase admin client');
      return createClient(mockSupabaseUrl, mockSupabaseKey);
    }
    return null;
  }
})();

// 数据库表名常量
export const TABLES = {
  VISITORS: 'visitors',
  USERS: 'users',
  DAILY_QUOTAS: 'daily_quotas',
  PROCESSING_TASKS: 'processing_tasks',
  TEMP_FILES: 'temp_files',
} as const;

// Storage桶名常量
export const STORAGE_BUCKETS = {
  FILES: 'zhiying-ai-files',
  AVATARS: 'avatars',
} as const;

// 文件上传配置
export const FILE_UPLOAD_CONFIG = {
  MAX_FILE_SIZE: {
    FREE: 10 * 1024 * 1024, // 10MB
    PREMIUM: 50 * 1024 * 1024, // 50MB
  },
  ALLOWED_TYPES: {
    IMAGES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    DOCUMENTS: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    ALL: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
} as const;

// 错误处理
export class SupabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'SupabaseError';
  }
}

// 通用查询包装器
export async function withErrorHandling<T>(
  operation: () => Promise<{ data: T | null; error: any }>
): Promise<T> {
  try {
    const { data, error } = await operation();

    if (error) {
      throw new SupabaseError(
        error.message || 'Database operation failed',
        error.code,
        error.details
      );
    }

    if (!data) {
      throw new SupabaseError('No data returned from operation');
    }

    return data;
  } catch (error) {
    if (error instanceof SupabaseError) {
      throw error;
    }
    throw new SupabaseError(
      'Unexpected error occurred',
      'UNKNOWN_ERROR',
      error
    );
  }
}
