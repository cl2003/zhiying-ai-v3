'use client';

import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuthStore } from '@/stores/auth';
import type { User, AuthContext } from '@/types';

interface AuthContextType {
  user: User | null;
  visitorId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authContext: AuthContext | null;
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
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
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

  // 初始化认证状态
  useEffect(() => {
    initialize();
  }, [initialize]);

  const value: AuthContextType = {
    user,
    visitorId,
    isLoading,
    isAuthenticated,
    authContext,
    login,
    register,
    logout,
    updateProfile,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 自定义Hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// 权限检查Hook
export function usePermission(permission: string) {
  const { hasPermission } = useAuth();
  return hasPermission(permission);
}

// 用户信息Hook
export function useUser() {
  const { user, isAuthenticated, isLoading } = useAuth();
  return { user, isAuthenticated, isLoading };
}

// 访客信息Hook
export function useVisitor() {
  const { visitorId, authContext } = useAuth();
  return {
    visitorId,
    isVisitor: authContext?.type === 'visitor',
  };
}
