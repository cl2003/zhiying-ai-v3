import { supabase } from '@/lib/supabase/client';
import { UserService } from '@/lib/supabase/database';
import { isValidEmail, validatePassword } from '@/lib/utils/validation';
import type { User, AuthContext } from '@/types';

// 检查是否有有效的 Supabase 配置
const hasSupabaseConfig = !!supabase;

// 认证服务
export class AuthService {
  // 用户注册
  static async register(
    email: string,
    password: string,
    displayName?: string
  ): Promise<{ user: User; session: any }> {
    // 验证输入
    if (!isValidEmail(email)) {
      throw new Error('邮箱格式不正确');
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      throw new Error(passwordValidation.errors[0]);
    }

    try {
      // 检查Supabase是否可用
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      // 使用Supabase Auth注册
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('注册失败，请重试');
      }

      // 创建用户记录
      const user = await UserService.createUser({
        email,
        displayName,
      });

      return {
        user,
        session: data.session,
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // 用户登录
  static async login(
    email: string,
    password: string
  ): Promise<{ user: User; session: any }> {
    // 验证输入
    if (!isValidEmail(email)) {
      throw new Error('邮箱格式不正确');
    }

    if (!password) {
      throw new Error('密码不能为空');
    }

    try {
      // 检查Supabase是否可用
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      // 使用Supabase Auth登录
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error('邮箱或密码错误');
      }

      if (!data.user) {
        throw new Error('登录失败，请重试');
      }

      // 获取用户信息
      const user = await UserService.getUser(data.user.id);
      if (!user) {
        throw new Error('用户信息不存在');
      }

      return {
        user,
        session: data.session,
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // 用户登出
  static async logout(): Promise<void> {
    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { error } = await supabase.auth.signOut();
      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  // 获取当前用户
  static async getCurrentUser(): Promise<User | null> {
    try {
      if (!supabase) {
        return null;
      }

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        return null;
      }

      return await UserService.getUser(user.id);
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  // 获取当前会话
  static async getCurrentSession(): Promise<any> {
    try {
      if (!supabase) {
        return null;
      }

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        throw new Error(error.message);
      }

      return session;
    } catch (error) {
      console.error('Get current session error:', error);
      return null;
    }
  }

  // 刷新会话
  static async refreshSession(): Promise<any> {
    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { data, error } = await supabase.auth.refreshSession();

      if (error) {
        throw new Error(error.message);
      }

      return data.session;
    } catch (error) {
      console.error('Refresh session error:', error);
      throw error;
    }
  }

  // 重置密码
  static async resetPassword(email: string): Promise<void> {
    if (!isValidEmail(email)) {
      throw new Error('邮箱格式不正确');
    }

    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  // 更新密码
  static async updatePassword(newPassword: string): Promise<void> {
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      throw new Error(passwordValidation.errors[0]);
    }

    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Update password error:', error);
      throw error;
    }
  }

  // 更新用户信息
  static async updateProfile(updates: {
    displayName?: string;
    avatarUrl?: string;
  }): Promise<User> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        throw new Error('用户未登录');
      }

      // 更新Supabase Auth用户元数据
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { error: authError } = await supabase.auth.updateUser({
        data: {
          display_name: updates.displayName,
          avatar_url: updates.avatarUrl,
        },
      });

      if (authError) {
        throw new Error(authError.message);
      }

      // 更新用户表记录
      const updatedUser = await UserService.updateUser(currentUser.id, {
        displayName: updates.displayName,
        avatarUrl: updates.avatarUrl,
      });

      return updatedUser;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  // 验证邮箱
  static async verifyEmail(token: string): Promise<void> {
    try {
      if (!supabase) {
        throw new Error('Supabase配置不可用');
      }

      const { error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'email',
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Verify email error:', error);
      throw error;
    }
  }

  // 监听认证状态变化
  static onAuthStateChange(callback: (event: string, session: any) => void) {
    if (!supabase) {
      return { data: { subscription: null }, error: null };
    }
    return supabase.auth.onAuthStateChange(callback);
  }

  // 检查用户权限
  static async hasPermission(
    permission: string,
    user?: User
  ): Promise<boolean> {
    try {
      const currentUser = user || (await this.getCurrentUser());
      if (!currentUser) {
        return permission === 'basic_usage';
      }

      // 根据订阅层级判断权限
      switch (permission) {
        case 'basic_usage':
          return true;
        case 'advanced_features':
          return ['professional', 'enterprise'].includes(
            currentUser.subscriptionTier
          );
        case 'api_access':
          return currentUser.subscriptionTier === 'enterprise';
        case 'batch_processing':
          return ['basic', 'professional', 'enterprise'].includes(
            currentUser.subscriptionTier
          );
        default:
          return false;
      }
    } catch (error) {
      console.error('Check permission error:', error);
      return false;
    }
  }

  // 获取认证上下文
  static async getAuthContext(visitorId?: string): Promise<AuthContext> {
    try {
      const user = await this.getCurrentUser();

      if (user) {
        return {
          type: 'user',
          userId: user.id,
          user,
          permissions: await this.getUserPermissions(user),
        };
      } else if (visitorId) {
        return {
          type: 'visitor',
          visitorId,
          permissions: ['basic_usage'],
        };
      } else {
        throw new Error('No authentication context available');
      }
    } catch (error) {
      console.error('Get auth context error:', error);
      throw error;
    }
  }

  // 获取用户权限列表
  private static async getUserPermissions(user: User): Promise<string[]> {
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
}
