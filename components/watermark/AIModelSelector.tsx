'use client';

import { useState } from 'react';
import { useI18n } from '@/lib/i18n/hooks';

interface AIModelSelectorProps {
  selectedMethod: string;
  selectedQuality: string;
  selectedProvider: string;
  onMethodChange: (method: string) => void;
  onQualityChange: (quality: string) => void;
  onProviderChange: (provider: string) => void;
}

export function AIModelSelector({
  selectedMethod,
  selectedQuality,
  selectedProvider,
  onMethodChange,
  onQualityChange,
  onProviderChange,
}: AIModelSelectorProps) {
  const { t } = useI18n();

  const methods = [
    {
      id: 'lama',
      name: 'LaMa',
      description: '最先进的图像修复模型，效果最佳',
      speed: 'slow',
      quality: 'excellent',
      recommended: true,
    },
    {
      id: 'ldm',
      name: 'Stable Diffusion',
      description: '基于扩散模型的修复，效果自然',
      speed: 'slow',
      quality: 'good',
      recommended: false,
    },
    {
      id: 'inpainting',
      name: '传统修复',
      description: '快速处理，适合简单水印',
      speed: 'fast',
      quality: 'fair',
      recommended: false,
    },
  ];

  const qualities = [
    {
      id: 'fast',
      name: '快速',
      time: '~15秒',
      description: '快速处理，适合预览',
    },
    {
      id: 'balanced',
      name: '平衡',
      time: '~30秒',
      description: '平衡速度和质量',
    },
    {
      id: 'high',
      name: '高质量',
      time: '~60秒',
      description: '最佳质量，需要更多时间',
    },
  ];

  const providers = [
    {
      id: 'huggingface',
      name: 'Hugging Face',
      description: '开源AI模型平台',
      status: 'available',
    },
    {
      id: 'replicate',
      name: 'Replicate',
      description: '专业AI服务平台',
      status: 'available',
    },
    {
      id: 'local',
      name: '本地处理',
      description: '不需要网络，速度快',
      status: 'available',
    },
  ];

  return (
    <div className="space-y-6 rounded-xl bg-gray-50 p-6">
      <div>
        <h3 className="mb-3 text-lg font-semibold text-gray-900">
          <i className="fas fa-cog mr-2 text-purple-600"></i>
          AI模型配置
        </h3>
        <p className="text-sm text-gray-600">
          选择最适合您需求的AI模型和处理参数
        </p>
      </div>

      {/* AI Model Selection */}
      <div>
        <label className="mb-3 block text-sm font-medium text-gray-700">
          AI模型选择
        </label>
        <div className="grid gap-3">
          {methods.map((method) => (
            <div
              key={method.id}
              className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all ${
                selectedMethod === method.id
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
              onClick={() => onMethodChange(method.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="method"
                    value={method.id}
                    checked={selectedMethod === method.id}
                    onChange={() => onMethodChange(method.id)}
                    className="text-purple-600"
                  />
                  <div className="ml-3">
                    <div className="flex items-center">
                      <span className="font-medium text-gray-900">
                        {method.name}
                      </span>
                      {method.recommended && (
                        <span className="ml-2 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                          推荐
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      {method.description}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <span
                    className={`rounded px-2 py-1 text-xs font-medium ${
                      method.speed === 'fast'
                        ? 'bg-green-100 text-green-800'
                        : method.speed === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {method.speed === 'fast'
                      ? '快速'
                      : method.speed === 'medium'
                        ? '中等'
                        : '较慢'}
                  </span>
                  <span
                    className={`rounded px-2 py-1 text-xs font-medium ${
                      method.quality === 'excellent'
                        ? 'bg-blue-100 text-blue-800'
                        : method.quality === 'good'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {method.quality === 'excellent'
                      ? '优秀'
                      : method.quality === 'good'
                        ? '良好'
                        : '一般'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quality Selection */}
      <div>
        <label className="mb-3 block text-sm font-medium text-gray-700">
          处理质量
        </label>
        <div className="grid grid-cols-3 gap-3">
          {qualities.map((quality) => (
            <div
              key={quality.id}
              className={`cursor-pointer rounded-lg border-2 p-3 text-center transition-all ${
                selectedQuality === quality.id
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
              onClick={() => onQualityChange(quality.id)}
            >
              <input
                type="radio"
                name="quality"
                value={quality.id}
                checked={selectedQuality === quality.id}
                onChange={() => onQualityChange(quality.id)}
                className="sr-only"
              />
              <div className="font-medium text-gray-900">{quality.name}</div>
              <div className="text-sm text-purple-600">{quality.time}</div>
              <div className="text-xs text-gray-600">{quality.description}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Provider Selection */}
      <div>
        <label className="mb-3 block text-sm font-medium text-gray-700">
          服务提供商
        </label>
        <div className="grid gap-3">
          {providers.map((provider) => (
            <div
              key={provider.id}
              className={`cursor-pointer rounded-lg border-2 p-3 transition-all ${
                selectedProvider === provider.id
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              } ${provider.status !== 'available' ? 'opacity-50' : ''}`}
              onClick={() =>
                provider.status === 'available' && onProviderChange(provider.id)
              }
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="provider"
                    value={provider.id}
                    checked={selectedProvider === provider.id}
                    onChange={() => onProviderChange(provider.id)}
                    disabled={provider.status !== 'available'}
                    className="text-purple-600"
                  />
                  <div className="ml-3">
                    <div className="font-medium text-gray-900">
                      {provider.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {provider.description}
                    </div>
                  </div>
                </div>
                <div
                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                    provider.status === 'available'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {provider.status === 'available' ? '可用' : '不可用'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Processing Info */}
      <div className="rounded-lg bg-blue-50 p-4">
        <div className="flex items-start">
          <i className="fas fa-info-circle mt-0.5 text-blue-500"></i>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-blue-900">处理说明</h4>
            <div className="mt-1 text-sm text-blue-700">
              <p>• AI处理通常需要15-60秒，具体时间取决于图片大小和所选质量</p>
              <p>• 推荐使用LaMa模型获得最佳效果</p>
              <p>• 首次使用某个模型可能需要额外的初始化时间</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
