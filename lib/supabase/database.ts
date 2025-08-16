import { supabase, supabaseAdmin, withErrorHandling, TABLES } from './client';
import type {
  Visitor,
  User,
  ProcessingTask,
  TempFile,
  DailyQuota,
  QuotaInfo,
  ApiResponse,
} from '@/types';

// 辅助函数：检查 supabaseAdmin 是否可用
function ensureSupabaseAdmin() {
  if (!supabaseAdmin) {
    throw new Error('Supabase Admin配置不可用');
  }
  return supabaseAdmin;
}

// 访客相关数据库操作
export class VisitorService {
  // 创建访客记录
  static async createVisitor(
    visitorId: string,
    ipAddress?: string,
    deviceFingerprint?: Record<string, any>
  ): Promise<Visitor> {
    return withErrorHandling(async () => {
      return await ensureSupabaseAdmin()
        .from(TABLES.VISITORS)
        .insert({
          visitor_id: visitorId,
          ip_address: ipAddress,
          device_fingerprint: deviceFingerprint,
        })
        .select()
        .single();
    });
  }

  // 获取访客信息
  static async getVisitor(visitorId: string): Promise<Visitor | null> {
    try {
      const { data, error } = await ensureSupabaseAdmin()
        .from(TABLES.VISITORS)
        .select('*')
        .eq('visitor_id', visitorId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error getting visitor:', error);
      return null;
    }
  }

  // 更新访客最后访问时间
  static async updateLastVisit(visitorId: string): Promise<void> {
    const admin = ensureSupabaseAdmin();

    await admin.rpc('update_visitor_last_visit', {
      p_visitor_id: visitorId,
    });
  }
}

// 用户相关数据库操作
export class UserService {
  // 创建用户
  static async createUser(userData: {
    email: string;
    displayName?: string;
    avatarUrl?: string;
  }): Promise<User> {
    return withErrorHandling(async () => {
      return await ensureSupabaseAdmin()
        .from(TABLES.USERS)
        .insert(userData)
        .select()
        .single();
    });
  }

  // 获取用户信息
  static async getUser(userId: string): Promise<User | null> {
    try {
      const { data, error } = await ensureSupabaseAdmin()
        .from(TABLES.USERS)
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  // 更新用户信息
  static async updateUser(
    userId: string,
    updates: Partial<User>
  ): Promise<User> {
    return withErrorHandling(async () => {
      return await ensureSupabaseAdmin()
        .from(TABLES.USERS)
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
    });
  }
}

// 额度相关数据库操作
export class QuotaService {
  // 获取用户额度信息
  static async getQuotaInfo(
    visitorId?: string,
    userId?: string
  ): Promise<QuotaInfo> {
    const { data, error } = await ensureSupabaseAdmin().rpc(
      'get_user_quota_info',
      {
        p_visitor_id: visitorId || null,
        p_user_id: userId || null,
      }
    );

    if (error) {
      throw error;
    }

    return data[0];
  }

  // 消费额度
  static async consumeQuota(
    visitorId?: string,
    userId?: string,
    taskType: string = 'unknown'
  ): Promise<boolean> {
    const { data, error } = await ensureSupabaseAdmin().rpc('consume_quota', {
      p_visitor_id: visitorId || null,
      p_user_id: userId || null,
      p_task_type: taskType,
    });

    if (error) {
      throw error;
    }

    return data;
  }

  // 获取每日额度记录
  static async getDailyQuota(
    visitorId?: string,
    userId?: string,
    date?: string
  ): Promise<DailyQuota | null> {
    const admin = ensureSupabaseAdmin();
    const query = admin
      .from(TABLES.DAILY_QUOTAS)
      .select('*')
      .eq('date', date || new Date().toISOString().split('T')[0]);

    if (visitorId) {
      query.eq('visitor_id', visitorId);
    } else if (userId) {
      query.eq('user_id', userId);
    }

    const { data, error } = await query.single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return data;
  }
}

// 任务相关数据库操作
export class TaskService {
  // 创建处理任务
  static async createTask(taskData: {
    visitorId?: string;
    userId?: string;
    taskType: string;
    inputFileUrl: string;
    settings?: Record<string, any>;
  }): Promise<ProcessingTask> {
    return withErrorHandling(async () => {
      const admin = ensureSupabaseAdmin();
      return await admin
        .from(TABLES.PROCESSING_TASKS)
        .insert({
          visitor_id: taskData.visitorId,
          user_id: taskData.userId,
          task_type: taskData.taskType,
          input_file_url: taskData.inputFileUrl,
          settings: taskData.settings,
        })
        .select()
        .single();
    });
  }

  // 获取任务信息
  static async getTask(taskId: string): Promise<ProcessingTask | null> {
    try {
      const admin = ensureSupabaseAdmin();
      const { data, error } = await admin
        .from(TABLES.PROCESSING_TASKS)
        .select('*')
        .eq('id', taskId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error getting task:', error);
      return null;
    }
  }

  // 更新任务状态
  static async updateTask(
    taskId: string,
    updates: Partial<ProcessingTask>
  ): Promise<ProcessingTask> {
    return withErrorHandling(async () => {
      const admin = ensureSupabaseAdmin();
      return await admin
        .from(TABLES.PROCESSING_TASKS)
        .update(updates)
        .eq('id', taskId)
        .select()
        .single();
    });
  }

  // 获取用户任务列表
  static async getUserTasks(
    visitorId?: string,
    userId?: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<ProcessingTask[]> {
    const admin = ensureSupabaseAdmin();
    const query = admin
      .from(TABLES.PROCESSING_TASKS)
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (visitorId) {
      query.eq('visitor_id', visitorId);
    } else if (userId) {
      query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return data || [];
  }

  // 获取任务统计信息
  static async getTaskStatistics(
    visitorId?: string,
    userId?: string,
    days: number = 30
  ): Promise<any> {
    const { data, error } = await ensureSupabaseAdmin().rpc(
      'get_task_statistics',
      {
        p_visitor_id: visitorId || null,
        p_user_id: userId || null,
        p_days: days,
      }
    );

    if (error) {
      throw error;
    }

    return data[0];
  }
}

// 文件相关数据库操作
export class FileService {
  // 创建临时文件记录
  static async createTempFile(fileData: {
    fileKey: string;
    originalName: string;
    fileSize: number;
    mimeType: string;
    visitorId?: string;
    userId?: string;
    expiresAt: string;
  }): Promise<TempFile> {
    return withErrorHandling(async () => {
      const admin = ensureSupabaseAdmin();
      return await admin
        .from(TABLES.TEMP_FILES)
        .insert(fileData)
        .select()
        .single();
    });
  }

  // 获取临时文件信息
  static async getTempFile(fileKey: string): Promise<TempFile | null> {
    try {
      const admin = ensureSupabaseAdmin();
      const { data, error } = await admin
        .from(TABLES.TEMP_FILES)
        .select('*')
        .eq('file_key', fileKey)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error getting temp file:', error);
      return null;
    }
  }

  // 更新文件下载次数
  static async incrementDownloadCount(fileKey: string): Promise<void> {
    const admin = ensureSupabaseAdmin();
    await admin.rpc('increment_download_count', {
      p_file_key: fileKey,
    });
  }

  // 清理过期文件
  static async cleanupExpiredFiles(): Promise<number> {
    const { data, error } = await ensureSupabaseAdmin().rpc(
      'cleanup_expired_files'
    );

    if (error) {
      throw error;
    }

    return data;
  }

  // 获取上传URL
  static async getUploadUrl(
    fileName: string,
    fileSize: number,
    mimeType: string,
    visitorId?: string,
    userId?: string
  ): Promise<{ fileKey: string; uploadUrl: string; expiresAt: string }> {
    const { data, error } = await ensureSupabaseAdmin().rpc('get_upload_url', {
      p_file_name: fileName,
      p_file_size: fileSize,
      p_mime_type: mimeType,
      p_visitor_id: visitorId || null,
      p_user_id: userId || null,
    });

    if (error) {
      throw error;
    }

    return data[0];
  }
}

// 系统配置相关数据库操作
export class ConfigService {
  // 获取系统配置
  static async getConfig(configKey: string): Promise<any> {
    const { data, error } = await ensureSupabaseAdmin().rpc(
      'get_system_config',
      {
        p_config_key: configKey,
      }
    );

    if (error) {
      throw error;
    }

    return data;
  }

  // 更新系统配置
  static async updateConfig(
    configKey: string,
    configValue: any,
    description?: string
  ): Promise<boolean> {
    const { data, error } = await ensureSupabaseAdmin().rpc(
      'update_system_config',
      {
        p_config_key: configKey,
        p_config_value: configValue,
        p_description: description || null,
      }
    );

    if (error) {
      throw error;
    }

    return data;
  }

  // 更新系统统计
  static async updateSystemStats(): Promise<void> {
    await ensureSupabaseAdmin().rpc('update_system_stats');
  }
}

// 数据库健康检查
export class HealthService {
  // 检查数据库连接
  static async checkDatabase(): Promise<boolean> {
    try {
      const admin = ensureSupabaseAdmin();
      const { error } = await admin.from(TABLES.VISITORS).select('id').limit(1);

      return !error;
    } catch {
      return false;
    }
  }

  // 获取数据库统计信息
  static async getDatabaseStats(): Promise<any> {
    try {
      const stats = await ConfigService.getConfig('system_stats');
      return stats;
    } catch {
      return null;
    }
  }
}
