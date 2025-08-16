import { NextRequest } from 'next/server';
import { ApiError } from './response';
import {
  isValidEmail,
  validatePassword,
  isValidFileName,
  isValidTaskType,
  isValidLanguageCode,
  sanitizeInput,
} from '@/lib/utils/validation';

// 请求体验证接口
interface ValidationRule {
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'array' | 'object';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  validator?: (value: any) => boolean | string;
  sanitizer?: (value: any) => any;
}

export interface ValidationSchema {
  [key: string]: ValidationRule;
}

// 请求验证器
export class RequestValidator {
  // 验证请求体
  static async validateBody(
    request: NextRequest,
    schema: ValidationSchema
  ): Promise<Record<string, any>> {
    let body: Record<string, any>;

    try {
      body = await request.json();
    } catch (error) {
      throw ApiError.badRequest('请求体格式错误，必须是有效的JSON');
    }

    return this.validateData(body, schema);
  }

  // 验证查询参数
  static validateQuery(
    request: NextRequest,
    schema: ValidationSchema
  ): Record<string, any> {
    const { searchParams } = new URL(request.url);
    const query: Record<string, any> = {};

    // 将URLSearchParams转换为普通对象
    searchParams.forEach((value, key) => {
      query[key] = value;
    });

    return this.validateData(query, schema);
  }

  // 验证路径参数
  static validateParams(
    params: Record<string, string>,
    schema: ValidationSchema
  ): Record<string, any> {
    return this.validateData(params, schema);
  }

  // 核心数据验证方法
  private static validateData(
    data: Record<string, any>,
    schema: ValidationSchema
  ): Record<string, any> {
    const result: Record<string, any> = {};
    const errors: Record<string, string> = {};

    // 验证每个字段
    for (const [field, rule] of Object.entries(schema)) {
      const value = data[field];

      // 检查必填字段
      if (
        rule.required &&
        (value === undefined || value === null || value === '')
      ) {
        errors[field] = `${field} 是必填字段`;
        continue;
      }

      // 如果字段不存在且不是必填，跳过验证
      if (value === undefined || value === null) {
        continue;
      }

      // 类型验证
      if (rule.type && !this.validateType(value, rule.type)) {
        errors[field] = `${field} 类型错误，期望 ${rule.type}`;
        continue;
      }

      // 字符串长度验证
      if (rule.type === 'string' && typeof value === 'string') {
        if (rule.minLength && value.length < rule.minLength) {
          errors[field] = `${field} 长度不能少于 ${rule.minLength} 个字符`;
          continue;
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          errors[field] = `${field} 长度不能超过 ${rule.maxLength} 个字符`;
          continue;
        }
      }

      // 数字范围验证
      if (rule.type === 'number' && typeof value === 'number') {
        if (rule.min !== undefined && value < rule.min) {
          errors[field] = `${field} 不能小于 ${rule.min}`;
          continue;
        }
        if (rule.max !== undefined && value > rule.max) {
          errors[field] = `${field} 不能大于 ${rule.max}`;
          continue;
        }
      }

      // 正则表达式验证
      if (
        rule.pattern &&
        typeof value === 'string' &&
        !rule.pattern.test(value)
      ) {
        errors[field] = `${field} 格式不正确`;
        continue;
      }

      // 自定义验证器
      if (rule.validator) {
        const validationResult = rule.validator(value);
        if (validationResult !== true) {
          errors[field] =
            typeof validationResult === 'string'
              ? validationResult
              : `${field} 验证失败`;
          continue;
        }
      }

      // 数据清理
      let cleanValue = value;
      if (rule.sanitizer) {
        cleanValue = rule.sanitizer(value);
      } else if (rule.type === 'string' && typeof value === 'string') {
        cleanValue = sanitizeInput(value.trim());
      }

      result[field] = cleanValue;
    }

    // 如果有验证错误，抛出异常
    if (Object.keys(errors).length > 0) {
      throw ApiError.badRequest('请求参数验证失败', errors);
    }

    return result;
  }

  // 类型验证
  private static validateType(value: any, type: string): boolean {
    switch (type) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return typeof value === 'number' && !isNaN(value);
      case 'boolean':
        return typeof value === 'boolean';
      case 'array':
        return Array.isArray(value);
      case 'object':
        return (
          typeof value === 'object' && value !== null && !Array.isArray(value)
        );
      default:
        return true;
    }
  }
}

// 常用验证规则
export const CommonValidationRules = {
  // 邮箱验证
  email: {
    required: true,
    type: 'string' as const,
    validator: (value: string) => isValidEmail(value) || '邮箱格式不正确',
    sanitizer: (value: string) => value.toLowerCase().trim(),
  },

  // 密码验证
  password: {
    required: true,
    type: 'string' as const,
    minLength: 8,
    validator: (value: string) => {
      const result = validatePassword(value);
      return result.isValid || result.errors[0];
    },
  },

  // 显示名称验证
  displayName: {
    type: 'string' as const,
    minLength: 1,
    maxLength: 50,
    sanitizer: (value: string) => sanitizeInput(value.trim()),
  },

  // 文件名验证
  fileName: {
    required: true,
    type: 'string' as const,
    validator: (value: string) => isValidFileName(value) || '文件名格式不正确',
  },

  // 任务类型验证
  taskType: {
    required: true,
    type: 'string' as const,
    validator: (value: string) => isValidTaskType(value) || '任务类型不正确',
  },

  // 语言代码验证
  languageCode: {
    required: true,
    type: 'string' as const,
    validator: (value: string) =>
      isValidLanguageCode(value) || '语言代码格式不正确',
  },

  // 文件大小验证
  fileSize: {
    required: true,
    type: 'number' as const,
    min: 1,
    max: 100 * 1024 * 1024, // 100MB
  },

  // 分页参数验证
  page: {
    type: 'number' as const,
    min: 1,
    sanitizer: (value: any) => parseInt(value) || 1,
  },

  limit: {
    type: 'number' as const,
    min: 1,
    max: 100,
    sanitizer: (value: any) => parseInt(value) || 20,
  },

  // UUID验证
  uuid: {
    required: true,
    type: 'string' as const,
    pattern:
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  },

  // 访客ID验证
  visitorId: {
    required: true,
    type: 'string' as const,
    pattern: /^[a-f0-9]{32}$/,
  },
};

// 预定义的验证模式
export const ValidationSchemas = {
  // 用户注册
  register: {
    email: CommonValidationRules.email,
    password: CommonValidationRules.password,
    displayName: CommonValidationRules.displayName,
  },

  // 用户登录
  login: {
    email: CommonValidationRules.email,
    password: {
      required: true,
      type: 'string' as const,
      minLength: 1,
    },
  },

  // 文件上传
  fileUpload: {
    fileName: CommonValidationRules.fileName,
    fileSize: CommonValidationRules.fileSize,
    mimeType: {
      required: true,
      type: 'string' as const,
    },
  },

  // 翻译任务
  translateTask: {
    fileKey: {
      required: true,
      type: 'string' as const,
    },
    sourceLanguage: CommonValidationRules.languageCode,
    targetLanguage: CommonValidationRules.languageCode,
    documentType: {
      type: 'string' as const,
      validator: (value: string) =>
        ['license', 'passport', 'transcript', 'other'].includes(value) ||
        '文档类型不正确',
    },
  },

  // 分页查询
  pagination: {
    page: CommonValidationRules.page,
    limit: CommonValidationRules.limit,
  },
};

// 导出 validateRequest 别名
export const validateRequest = RequestValidator;
