// Toast notification system for HTML pages
(function () {
  'use strict';

  // Initialize toast container
  let toastContainer = null;

  function createToastContainer() {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
      toastContainer.id = 'toast-container';
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function getToastStyles(type) {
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
  }

  function getIcon(type) {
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
  }

  function showToast(message, type = 'info', title = null, duration = 4000) {
    const container = createToastContainer();
    const id = Math.random().toString(36).substr(2, 9);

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
      removeToast(toastElement, container);
    });

    container.appendChild(toastElement);

    // Auto remove after duration
    setTimeout(() => {
      if (container.contains(toastElement)) {
        removeToast(toastElement, container);
      }
    }, duration);
  }

  function removeToast(toastElement, container) {
    toastElement.style.animation = 'slideOutRight 0.3s ease-in';
    setTimeout(() => {
      if (container.contains(toastElement)) {
        container.removeChild(toastElement);
      }
    }, 300);
  }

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

  // Global functions
  window.showToast = showToast;
  window.showSuccess = (message, title) => showToast(message, 'success', title);
  window.showError = (message, title) => showToast(message, 'error', title);
  window.showWarning = (message, title) => showToast(message, 'warning', title);
  window.showInfo = (message, title) => showToast(message, 'info', title);
})();
