'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastContextType {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    // 简化的回退机制
    return {
      showSuccess: (message: string) => console.log('✅ Success:', message),
      showError: (message: string) => console.error('❌ Error:', message),
      showWarning: (message: string) => console.warn('⚠️ Warning:', message),
      showInfo: (message: string) => console.info('ℹ️ Info:', message),
    };
  }
  return context;
};

export const SimpleToastProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = Math.random().toString(36).substr(2, 9);
      const newToast = { ...toast, id };
      setToasts((prev) => [...prev, newToast]);

      // 自动移除
      setTimeout(() => {
        removeToast(id);
      }, toast.duration || 4000);
    },
    [removeToast]
  );

  const showSuccess = useCallback(
    (message: string) => {
      addToast({ type: 'success', message });
    },
    [addToast]
  );

  const showError = useCallback(
    (message: string) => {
      addToast({ type: 'error', message });
    },
    [addToast]
  );

  const showWarning = useCallback(
    (message: string) => {
      addToast({ type: 'warning', message });
    },
    [addToast]
  );

  const showInfo = useCallback(
    (message: string) => {
      addToast({ type: 'info', message });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider
      value={{
        showSuccess,
        showError,
        showWarning,
        showInfo,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastContainer: React.FC<{
  toasts: Toast[];
  onRemove: (id: string) => void;
}> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed right-4 top-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: Toast; onRemove: (id: string) => void }> = ({
  toast,
  onRemove,
}) => {
  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
    }
  };

  return (
    <div
      className={`
        relative flex min-w-80 max-w-md items-center gap-3 rounded-lg border
        p-4 shadow-lg transition-all
        duration-300 ease-in-out
        ${getToastStyles(toast.type)}
      `}
    >
      <span className="text-lg">{getIcon(toast.type)}</span>
      <span className="flex-1 text-sm font-medium">{toast.message}</span>
      <button
        onClick={() => onRemove(toast.id)}
        className="ml-2 rounded text-lg hover:bg-black/10"
      >
        ×
      </button>
    </div>
  );
};
