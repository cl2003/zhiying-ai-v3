import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthService } from '@/lib/services/auth';
import { VisitorManager } from '@/lib/services/visitor';
import type { User, AuthContext } from '@/types';

interface AuthState {
  // 状态
  user: User | null;
  visitorId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authContext: AuthContext | null;

  // 动作
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: {
    displayName?: string;
    avatarUrl?: string;
  }) => Promise<void>;
  setVisitorId: (visitorId: string) => void;
  refreshAuthContext: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      visitorId: null,
      isLoading: false,
      isAuthenticated: false,
      authContext: null,

      // 初始化认证状态
      initialize: async () => {
        set({ isLoading: true });

        try {
          // 获取当前用户
          const user = await AuthService.getCurrentUser();

          // 获取或创建访客ID
          const visitorId = await VisitorManager.getOrCreateVisitorId();

          // 获取认证上下文
          const authContext = await AuthService.getAuthContext(
            visitorId || undefined
          );

          set({
            user,
            visitorId,
            isAuthenticated: !!user,
            authContext,
            isLoading: false,
          });

          // 监听认证状态变化
          AuthService.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
              const updatedUser = await AuthService.getCurrentUser();
              const updatedContext = await AuthService.getAuthContext(
                visitorId || undefined
              );

              set({
                user: updatedUser,
                isAuthenticated: true,
                authContext: updatedContext,
              });
            } else if (event === 'SIGNED_OUT') {
              set({
                user: null,
                isAuthenticated: false,
                authContext: {
                  type: 'visitor',
                  visitorId,
                  permissions: ['basic_usage'],
                },
              });
            }
          });
        } catch (error) {
          console.error('Auth initialization error:', error);
          set({ isLoading: false });
        }
      },

      // 用户登录
      login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
          const { user, session } = await AuthService.login(email, password);
          const { visitorId } = get();
          const authContext = await AuthService.getAuthContext(
            visitorId || undefined
          );

          set({
            user,
            isAuthenticated: true,
            authContext,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // 用户注册
      register: async (
        email: string,
        password: string,
        displayName?: string
      ) => {
        set({ isLoading: true });

        try {
          const { user, session } = await AuthService.register(
            email,
            password,
            displayName
          );
          const { visitorId } = get();
          const authContext = await AuthService.getAuthContext(
            visitorId || undefined
          );

          set({
            user,
            isAuthenticated: true,
            authContext,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // 用户登出
      logout: async () => {
        set({ isLoading: true });

        try {
          await AuthService.logout();
          const { visitorId } = get();

          set({
            user: null,
            isAuthenticated: false,
            authContext: {
              type: 'visitor',
              visitorId: visitorId || undefined,
              permissions: ['basic_usage'],
            },
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // 更新用户资料
      updateProfile: async (updates: {
        displayName?: string;
        avatarUrl?: string;
      }) => {
        set({ isLoading: true });

        try {
          const updatedUser = await AuthService.updateProfile(updates);
          const { visitorId } = get();
          const authContext = await AuthService.getAuthContext(
            visitorId || undefined
          );

          set({
            user: updatedUser,
            authContext,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // 设置访客ID
      setVisitorId: (visitorId: string) => {
        const { user } = get();
        const authContext: AuthContext = user
          ? {
              type: 'user',
              userId: user.id,
              user,
              permissions: get().authContext?.permissions || ['basic_usage'],
            }
          : {
              type: 'visitor',
              visitorId,
              permissions: ['basic_usage'],
            };

        set({ visitorId, authContext });
      },

      // 刷新认证上下文
      refreshAuthContext: async () => {
        try {
          const { visitorId } = get();
          const authContext = await AuthService.getAuthContext(
            visitorId || undefined
          );
          set({ authContext });
        } catch (error) {
          console.error('Refresh auth context error:', error);
        }
      },

      // 检查权限
      hasPermission: (permission: string) => {
        const { authContext } = get();
        return authContext?.permissions.includes(permission) || false;
      },
    }),
    {
      name: 'zhiying-auth-storage',
      partialize: (state) => ({
        visitorId: state.visitorId,
        // 不持久化敏感信息，只保存访客ID
      }),
    }
  )
);

// 导出便捷的hooks
export const useAuth = () => {
  const {
    user,
    visitorId,
    isLoading,
    isAuthenticated,
    authContext,
    initialize,
    login,
    register,
    logout,
    updateProfile,
    hasPermission,
  } = useAuthStore();

  return {
    user,
    visitorId,
    isLoading,
    isAuthenticated,
    authContext,
    initialize,
    login,
    register,
    logout,
    updateProfile,
    hasPermission,
  };
};

export const useVisitor = () => {
  const { visitorId, setVisitorId } = useAuthStore();

  return {
    visitorId,
    setVisitorId,
  };
};
