'use client';

import { useState, useEffect } from 'react';

interface ApiKeyStatus {
  huggingface: boolean;
  replicate: boolean;
  openai: boolean;
}

export default function ApiKeysStatus() {
  const [status, setStatus] = useState<ApiKeyStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkApiKeys = async () => {
    try {
      const response = await fetch('/api/health');
      const data = await response.json();

      if (data.success && data.data.apiKeys) {
        setStatus(data.data.apiKeys);
      }
    } catch (error) {
      console.error('Failed to check API keys:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkApiKeys();
  }, []);

  if (isLoading) {
    return (
      <div className="rounded-lg bg-gray-50 p-4">
        <div className="flex items-center">
          <i className="fas fa-spinner fa-spin mr-2 text-gray-500"></i>
          <span className="text-gray-600">检查API密钥状态...</span>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <div className="flex items-center">
          <i className="fas fa-exclamation-triangle mr-2 text-red-500"></i>
          <span className="text-red-700">无法检查API密钥状态</span>
        </div>
      </div>
    );
  }

  const allConfigured = Object.values(status).some(Boolean);

  return (
    <div
      className={`rounded-lg p-4 ${allConfigured ? 'bg-green-50' : 'bg-yellow-50'}`}
    >
      <div className="mb-3">
        <h3
          className={`font-medium ${allConfigured ? 'text-green-800' : 'text-yellow-800'}`}
        >
          <i
            className={`fas ${allConfigured ? 'fa-check-circle' : 'fa-info-circle'} mr-2`}
          ></i>
          API密钥配置状态
        </h3>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-700">Hugging Face (LaMa模型)</span>
          <span
            className={`font-medium ${status.huggingface ? 'text-green-600' : 'text-gray-400'}`}
          >
            {status.huggingface ? '✓ 已配置' : '○ 未配置'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-700">Replicate (Stable Diffusion)</span>
          <span
            className={`font-medium ${status.replicate ? 'text-green-600' : 'text-gray-400'}`}
          >
            {status.replicate ? '✓ 已配置' : '○ 未配置'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-700">OpenAI (可选)</span>
          <span
            className={`font-medium ${status.openai ? 'text-green-600' : 'text-gray-400'}`}
          >
            {status.openai ? '✓ 已配置' : '○ 未配置'}
          </span>
        </div>
      </div>

      {!allConfigured && (
        <div className="mt-4 border-t border-yellow-200 pt-3">
          <p className="mb-2 text-sm text-yellow-700">
            💡 配置API密钥以获得最佳AI去水印效果
          </p>
          <a
            href="/docs/api-keys-setup.md"
            className="text-sm text-yellow-800 underline hover:text-yellow-900"
          >
            查看配置指南 →
          </a>
        </div>
      )}

      {allConfigured && (
        <div className="mt-4 border-t border-green-200 pt-3">
          <p className="text-sm text-green-700">
            🎉 太棒了！您现在可以使用所有AI功能
          </p>
        </div>
      )}
    </div>
  );
}
