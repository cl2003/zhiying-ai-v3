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
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  showSuccess: (message: string, title?: string) => void;
  showError: (message: string, title?: string) => void;
  showWarning: (message: string, title?: string) => void;
  showInfo: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    // Fallback to console logging if ToastProvider is not available
    console.warn(
      'useToast called outside of ToastProvider, falling back to console'
    );
    return {
      toasts: [],
      addToast: () => {},
      removeToast: () => {},
      showSuccess: (message: string, title?: string) =>
        console.log('Success:', message, title),
      showError: (message: string, title?: string) =>
        console.error('Error:', message, title),
      showWarning: (message: string, title?: string) =>
        console.warn('Warning:', message, title),
      showInfo: (message: string, title?: string) =>
        console.info('Info:', message, title),
    };
  }
  return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({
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

      // Auto remove after duration
      setTimeout(() => {
        removeToast(id);
      }, toast.duration || 4000);
    },
    [removeToast]
  );

  const showSuccess = useCallback(
    (message: string, title?: string) => {
      addToast({ type: 'success', message, title });
    },
    [addToast]
  );

  const showError = useCallback(
    (message: string, title?: string) => {
      addToast({ type: 'error', message, title });
    },
    [addToast]
  );

  const showWarning = useCallback(
    (message: string, title?: string) => {
      addToast({ type: 'warning', message, title });
    },
    [addToast]
  );

  const showInfo = useCallback(
    (message: string, title?: string) => {
      addToast({ type: 'info', message, title });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider
      value={{
        toasts,
        addToast,
        removeToast,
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
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return 'ℹ';
    }
  };

  return (
    <div
      className={`
      animate-slide-in-right min-w-80 max-w-md transform rounded-lg border p-4
      shadow-lg backdrop-blur-sm transition-all duration-300
      ease-in-out
      ${getToastStyles(toast.type)}
    `}
    >
      <div className="flex items-start">
        <div className="mr-3 flex-shrink-0">
          <span className="text-lg">{getIcon(toast.type)}</span>
        </div>
        <div className="flex-1">
          {toast.title && (
            <h4 className="mb-1 text-sm font-semibold">{toast.title}</h4>
          )}
          <p className="text-sm">{toast.message}</p>
        </div>
        <button
          onClick={() => onRemove(toast.id)}
          className="ml-3 flex-shrink-0 text-gray-400 transition-colors hover:text-gray-600"
        >
          <span className="sr-only">关闭</span>
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

// 为HTML页面提供的全局函数
declare global {
  interface Window {
    showToast: (message: string, type?: ToastType, title?: string) => void;
  }
}

// 初始化全局Toast函数（用于HTML页面）
export const initGlobalToast = () => {
  if (typeof window !== 'undefined') {
    let toastContainer: HTMLElement | null = null;

    const createToastContainer = () => {
      if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
      }
      return toastContainer;
    };

    window.showToast = (
      message: string,
      type: ToastType = 'info',
      title?: string
    ) => {
      const container = createToastContainer();
      const id = Math.random().toString(36).substr(2, 9);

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
          default:
            return 'bg-gray-50 border-gray-200 text-gray-800';
        }
      };

      const getIcon = (type: ToastType) => {
        switch (type) {
          case 'success':
            return '✓';
          case 'error':
            return '✕';
          case 'warning':
            return '⚠';
          case 'info':
            return 'ℹ';
          default:
            return 'ℹ';
        }
      };

      const toastElement = document.createElement('div');
      toastElement.className = `
        min-w-80 max-w-md p-4 rounded-lg border shadow-lg backdrop-blur-sm
        transform transition-all duration-300 ease-in-out
        ${getToastStyles(type)}
      `;
      toastElement.style.animation = 'slideInRight 0.3s ease-out';

      toastElement.innerHTML = `
        <div class="flex items-start">
          <div class="flex-shrink-0 mr-3">
            <span class="text-lg">${getIcon(type)}</span>
          </div>
          <div class="flex-1">
            ${title ? `<h4 class="font-semibold text-sm mb-1">${title}</h4>` : ''}
            <p class="text-sm">${message}</p>
          </div>
          <button class="flex-shrink-0 ml-3 text-gray-400 hover:text-gray-600 transition-colors toast-close">
            <span class="sr-only">关闭</span>
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      `;

      const closeBtn = toastElement.querySelector('.toast-close');
      closeBtn?.addEventListener('click', () => {
        toastElement.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
          container.removeChild(toastElement);
        }, 300);
      });

      container.appendChild(toastElement);

      // Auto remove after 4 seconds
      setTimeout(() => {
        if (container.contains(toastElement)) {
          toastElement.style.animation = 'slideOutRight 0.3s ease-in';
          setTimeout(() => {
            if (container.contains(toastElement)) {
              container.removeChild(toastElement);
            }
          }, 300);
        }
      }, 4000);
    };

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes slideOutRight {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(100%);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
};
