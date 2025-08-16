'use client';

import { ReactNode } from 'react';
import { useAuth } from './AuthProvider';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  requiredPermission?: string;
  fallback?: ReactNode;
}

export function ProtectedRoute({
  children,
  requireAuth = false,
  requiredPermission,
  fallback,
}: ProtectedRouteProps) {
  const { isLoading, isAuthenticated, hasPermission } = useAuth();

  // 显示加载状态
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // 检查认证要求
  if (requireAuth && !isAuthenticated) {
    return (
      fallback || (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">需要登录</h2>
            <p className="mb-6 text-gray-600">请登录后访问此页面</p>
            <button
              onClick={() => (window.location.href = '/auth/login')}
              className="gradient-bg rounded-lg px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
            >
              立即登录
            </button>
          </div>
        </div>
      )
    );
  }

  // 检查权限要求
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      fallback || (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">权限不足</h2>
            <p className="mb-6 text-gray-600">您没有访问此页面的权限</p>
            <button
              onClick={() => (window.location.href = '/pricing')}
              className="gradient-bg rounded-lg px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
            >
              升级账户
            </button>
          </div>
        </div>
      )
    );
  }

  return <>{children}</>;
}

// 便捷的权限检查组件
interface RequirePermissionProps {
  permission: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RequirePermission({
  permission,
  children,
  fallback,
}: RequirePermissionProps) {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return fallback || null;
  }

  return <>{children}</>;
}

// 便捷的认证状态组件
interface AuthGuardProps {
  authenticated?: ReactNode;
  unauthenticated?: ReactNode;
  loading?: ReactNode;
}

export function AuthGuard({
  authenticated,
  unauthenticated,
  loading,
}: AuthGuardProps) {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return loading || <LoadingSpinner />;
  }

  if (isAuthenticated) {
    return authenticated || null;
  }

  return unauthenticated || null;
}
