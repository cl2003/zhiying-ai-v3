'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ResultPage() {
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [showTips, setShowTips] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                <i className="fas fa-arrow-left"></i>
              </Link>
              <div className="flex items-center space-x-2">
                <i className="fas fa-check-circle text-xl text-green-600"></i>
                <span className="text-xl font-bold text-gray-900">
                  处理完成
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsCompareMode(!isCompareMode)}
                className={`rounded-lg px-4 py-2 font-medium transition-colors ${
                  isCompareMode
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <i className="fas fa-eye mr-2"></i>
                对比模式
              </button>
              <Link
                href="/profile"
                className="text-gray-600 hover:text-indigo-600"
              >
                <i className="fas fa-user text-xl"></i>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* 处理信息卡片 */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                <i className="fas fa-language text-xl text-green-600"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">AI翻译完成</h1>
                <p className="text-gray-600">
                  产品宣传册 • 中文 → 英文 • 处理时间: 8秒
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">文件大小</p>
              <p className="text-lg font-semibold text-gray-900">2.4 MB</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg bg-blue-50 p-4 text-center">
              <i className="fas fa-file-pdf mb-2 text-2xl text-blue-600"></i>
              <p className="font-medium text-gray-900">原始格式</p>
              <p className="text-sm text-gray-600">PDF文档</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <i className="fas fa-language mb-2 text-2xl text-green-600"></i>
              <p className="font-medium text-gray-900">翻译语言</p>
              <p className="text-sm text-gray-600">中文 → 英文</p>
            </div>
            <div className="rounded-lg bg-purple-50 p-4 text-center">
              <i className="fas fa-sparkles mb-2 text-2xl text-purple-600"></i>
              <p className="font-medium text-gray-900">处理质量</p>
              <p className="text-sm text-gray-600">高精度模式</p>
            </div>
          </div>
        </div>

        {/* 预览区域 */}
        <div className="mb-8 overflow-hidden rounded-2xl bg-white shadow-lg">
          <div className="border-b p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">文件预览</h2>
              <div className="flex items-center space-x-3">
                <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200">
                  <i className="fas fa-search-plus mr-2"></i>放大
                </button>
                <button className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200">
                  <i className="fas fa-download mr-2"></i>下载预览
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {isCompareMode ? (
              /* 对比模式 */
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    原始文件
                  </h3>
                  <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
                    <img
                      src="https://images.unsplash.com/photo-1568667256549-094345857637?w=600&h=800&fit=crop"
                      alt="原始文件"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    处理结果
                  </h3>
                  <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
                    <img
                      src="https://images.unsplash.com/photo-1568667256549-094345857637?w=600&h=800&fit=crop"
                      alt="处理结果"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* 单一预览模式 */
              <div className="mx-auto max-w-4xl">
                <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src="https://images.unsplash.com/photo-1568667256549-094345857637?w=800&h=1000&fit=crop"
                    alt="处理结果"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <button className="flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
            <i className="fas fa-download mr-3"></i>
            下载文件
          </button>
          <button className="flex items-center justify-center rounded-xl border-2 border-gray-300 bg-white px-6 py-4 text-lg font-medium text-gray-700 transition-all hover:border-indigo-600 hover:text-indigo-600">
            <i className="fas fa-share-alt mr-3"></i>
            分享文件
          </button>
          <button className="flex items-center justify-center rounded-xl border-2 border-gray-300 bg-white px-6 py-4 text-lg font-medium text-gray-700 transition-all hover:border-emerald-600 hover:text-emerald-600">
            <i className="fas fa-edit mr-3"></i>
            继续编辑
          </button>
          <button className="flex items-center justify-center rounded-xl border-2 border-gray-300 bg-white px-6 py-4 text-lg font-medium text-gray-700 transition-all hover:border-blue-600 hover:text-blue-600">
            <i className="fas fa-plus mr-3"></i>
            新建处理
          </button>
        </div>

        {/* 处理详情 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* 处理统计 */}
          <div className="rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              <i className="fas fa-chart-bar mr-2 text-indigo-600"></i>处理统计
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">识别准确率</span>
                <span className="font-semibold text-green-600">98.5%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">翻译质量</span>
                <span className="font-semibold text-green-600">专业级</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">格式保持</span>
                <span className="font-semibold text-green-600">完美匹配</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">处理时间</span>
                <span className="font-semibold text-gray-900">8秒</span>
              </div>
            </div>
          </div>

          {/* 文件信息 */}
          <div className="rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              <i className="fas fa-info-circle mr-2 text-blue-600"></i>文件信息
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">原始文件名</p>
                <p className="font-medium text-gray-900">
                  product_brochure_cn.pdf
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">处理后文件名</p>
                <p className="font-medium text-gray-900">
                  product_brochure_en.pdf
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">文件类型</p>
                <p className="font-medium text-gray-900">PDF文档</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">创建时间</p>
                <p className="font-medium text-gray-900">2025年1月7日 14:30</p>
              </div>
            </div>
          </div>

          {/* 相关推荐 */}
          <div className="rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              <i className="fas fa-lightbulb mr-2 text-yellow-600"></i>相关推荐
            </h3>
            <div className="space-y-3">
              <Link
                href="/text-edit"
                className="block rounded-lg p-3 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <i className="fas fa-edit mr-3 text-emerald-600"></i>
                  <div>
                    <p className="font-medium text-gray-900">编辑翻译内容</p>
                    <p className="text-sm text-gray-600">微调翻译结果</p>
                  </div>
                </div>
              </Link>
              <Link
                href="/watermark"
                className="block rounded-lg p-3 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <i className="fas fa-eraser mr-3 text-purple-600"></i>
                  <div>
                    <p className="font-medium text-gray-900">去除水印</p>
                    <p className="text-sm text-gray-600">清理图片水印</p>
                  </div>
                </div>
              </Link>
              <Link
                href="/ai-edit"
                className="block rounded-lg p-3 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <i className="fas fa-wand-magic-sparkles mr-3 text-orange-600"></i>
                  <div>
                    <p className="font-medium text-gray-900">AI美化图片</p>
                    <p className="text-sm text-gray-600">提升图片质量</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* 操作提示 */}
        {showTips && (
          <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <i className="fas fa-info-circle mr-3 mt-1 text-xl text-blue-600"></i>
                <div>
                  <h4 className="mb-2 text-lg font-semibold text-blue-900">
                    操作提示
                  </h4>
                  <div className="space-y-1 text-blue-800">
                    <p>
                      • 点击&ldquo;对比模式&rdquo;可以查看处理前后的对比效果
                    </p>
                    <p>• 文件将在云端保存30天，请及时下载到本地</p>
                    <p>
                      • 您可以使用键盘快捷键：
                      <kbd className="rounded bg-white px-2 py-1 text-xs">
                        Space
                      </kbd>{' '}
                      切换预览模式
                    </p>
                    <p>
                      •{' '}
                      <kbd className="rounded bg-white px-2 py-1 text-xs">
                        Ctrl+S
                      </kbd>{' '}
                      快速下载
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowTips(false)}
                className="text-blue-600 hover:text-blue-800"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* 悬浮操作栏（移动端） */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white p-4 lg:hidden">
        <div className="flex gap-3">
          <button className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 font-medium text-white">
            <i className="fas fa-download mr-2"></i>下载
          </button>
          <button className="flex-1 rounded-xl bg-gray-100 py-3 font-medium text-gray-700">
            <i className="fas fa-plus mr-2"></i>新建
          </button>
        </div>
      </div>
    </div>
  );
}
