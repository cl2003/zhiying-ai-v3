// 数据验证工具

// 邮箱验证
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// 密码强度验证
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('密码长度至少8位');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('密码必须包含至少一个大写字母');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('密码必须包含至少一个小写字母');
  }

  if (!/\d/.test(password)) {
    errors.push('密码必须包含至少一个数字');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('密码必须包含至少一个特殊字符');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// URL验证
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// 手机号验证（中国大陆）
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

// 文件名验证
export function isValidFileName(fileName: string): boolean {
  // 不允许的字符
  const invalidChars = /[<>:"/\\|?*\x00-\x1f]/;

  // 不允许的文件名
  const reservedNames = [
    'CON',
    'PRN',
    'AUX',
    'NUL',
    'COM1',
    'COM2',
    'COM3',
    'COM4',
    'COM5',
    'COM6',
    'COM7',
    'COM8',
    'COM9',
    'LPT1',
    'LPT2',
    'LPT3',
    'LPT4',
    'LPT5',
    'LPT6',
    'LPT7',
    'LPT8',
    'LPT9',
  ];

  if (!fileName || fileName.length === 0) {
    return false;
  }

  if (fileName.length > 255) {
    return false;
  }

  if (invalidChars.test(fileName)) {
    return false;
  }

  if (fileName.endsWith('.') || fileName.endsWith(' ')) {
    return false;
  }

  const nameWithoutExt = fileName.split('.')[0].toUpperCase();
  if (reservedNames.includes(nameWithoutExt)) {
    return false;
  }

  return true;
}

// 访客ID验证
export function isValidVisitorId(visitorId: string): boolean {
  // 访客ID应该是32位十六进制字符串
  const visitorIdRegex = /^[a-f0-9]{32}$/;
  return visitorIdRegex.test(visitorId);
}

// UUID验证
export function isValidUUID(uuid: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// 语言代码验证
export function isValidLanguageCode(code: string): boolean {
  // ISO 639-1 语言代码格式
  const languageCodeRegex = /^[a-z]{2}(-[A-Z]{2})?$/;
  return languageCodeRegex.test(code);
}

// 任务类型验证
export function isValidTaskType(taskType: string): boolean {
  const validTypes = ['translate', 'watermark', 'text-edit', 'ai-edit'];
  return validTypes.includes(taskType);
}

// 订阅层级验证
export function isValidSubscriptionTier(tier: string): boolean {
  const validTiers = ['free', 'basic', 'professional', 'enterprise'];
  return validTiers.includes(tier);
}

// 文件MIME类型验证
export function isValidMimeType(
  mimeType: string,
  allowedTypes: string[]
): boolean {
  return allowedTypes.includes(mimeType);
}

// 数字范围验证
export function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

// 字符串长度验证
export function isValidLength(str: string, min: number, max: number): boolean {
  return str.length >= min && str.length <= max;
}

// 清理和验证用户输入
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // 移除潜在的HTML标签
    .replace(/javascript:/gi, '') // 移除JavaScript协议
    .replace(/on\w+=/gi, ''); // 移除事件处理器
}

// 验证JSON字符串
export function isValidJSON(str: string): boolean {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

// 验证Base64字符串
export function isValidBase64(str: string): boolean {
  try {
    return btoa(atob(str)) === str;
  } catch {
    return false;
  }
}

// 验证颜色值（十六进制）
export function isValidHexColor(color: string): boolean {
  const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexColorRegex.test(color);
}
