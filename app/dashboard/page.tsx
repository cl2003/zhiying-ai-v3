import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center space-x-2">
                <span className="text-2xl">✨</span>
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-xl font-bold text-transparent">
                  智影AI助手
                </span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-indigo-600">
                <span className="text-xl">🔔</span>
              </button>
              <Link href="/profile" className="flex items-center space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop"
                  alt="用户头像"
                  className="h-8 w-8 rounded-full"
                />
                <span className="hidden text-sm font-medium text-gray-700 md:block">
                  张三
                </span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="pt-16">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* 欢迎区域 */}
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="mb-2 text-3xl font-bold">欢迎回来，张三！</h1>
                <p className="text-indigo-100">
                  今天又是充满创意的一天，让我们开始工作吧
                </p>
              </div>
              <div className="text-6xl opacity-50">👋</div>
            </div>
          </div>

          {/* 统计卡片 */}
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                  <span className="text-xl text-blue-600">📁</span>
                </div>
                <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600">
                  本月
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">24</h3>
              <p className="mt-1 text-sm text-gray-600">完成项目</p>
              <div className="mt-2 text-xs text-green-600">+12% 比上月</div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                  <span className="text-xl text-emerald-600">🌐</span>
                </div>
                <span className="rounded bg-emerald-50 px-2 py-1 text-xs text-emerald-600">
                  今日
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">186</h3>
              <p className="mt-1 text-sm text-gray-600">翻译文档</p>
              <div className="mt-2 text-xs text-green-600">+8% 比昨日</div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                  <span className="text-xl text-purple-600">✨</span>
                </div>
                <span className="rounded bg-purple-50 px-2 py-1 text-xs text-purple-600">
                  本周
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">12</h3>
              <p className="mt-1 text-sm text-gray-600">去水印</p>
              <div className="mt-2 text-xs text-green-600">+25% 比上周</div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100">
                  <span className="text-xl text-orange-600">⏱️</span>
                </div>
                <span className="rounded bg-orange-50 px-2 py-1 text-xs text-orange-600">
                  节省
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">42h</h3>
              <p className="mt-1 text-sm text-gray-600">工作时间</p>
              <div className="mt-2 text-xs text-green-600">效率提升 85%</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* 快速操作 */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h2 className="mb-6 text-lg font-semibold text-gray-900">
                  快速开始
                </h2>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <Link href="/translate" className="group">
                    <div className="rounded-xl border border-gray-200 p-4 text-center transition-all hover:border-indigo-300 hover:bg-indigo-50">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 group-hover:bg-indigo-200">
                        <span className="text-xl text-indigo-600">🌐</span>
                      </div>
                      <h3 className="mb-1 font-medium text-gray-900">
                        智能翻译
                      </h3>
                      <p className="text-xs text-gray-500">多语言翻译</p>
                    </div>
                  </Link>

                  <Link href="/watermark" className="group">
                    <div className="rounded-xl border border-gray-200 p-4 text-center transition-all hover:border-purple-300 hover:bg-purple-50">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 group-hover:bg-purple-200">
                        <span className="text-xl text-purple-600">✨</span>
                      </div>
                      <h3 className="mb-1 font-medium text-gray-900">去水印</h3>
                      <p className="text-xs text-gray-500">智能修复</p>
                    </div>
                  </Link>

                  <Link href="/text-edit" className="group">
                    <div className="rounded-xl border border-gray-200 p-4 text-center transition-all hover:border-emerald-300 hover:bg-emerald-50">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 group-hover:bg-emerald-200">
                        <span className="text-xl text-emerald-600">📝</span>
                      </div>
                      <h3 className="mb-1 font-medium text-gray-900">
                        文字编辑
                      </h3>
                      <p className="text-xs text-gray-500">文本处理</p>
                    </div>
                  </Link>

                  <Link href="/ai-edit" className="group">
                    <div className="rounded-xl border border-gray-200 p-4 text-center transition-all hover:border-orange-300 hover:bg-orange-50">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 group-hover:bg-orange-200">
                        <span className="text-xl text-orange-600">🪄</span>
                      </div>
                      <h3 className="mb-1 font-medium text-gray-900">AI编辑</h3>
                      <p className="text-xs text-gray-500">智能美化</p>
                    </div>
                  </Link>
                </div>
              </div>

              {/* 最近活动 */}
              <div className="mt-6 rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    最近活动
                  </h2>
                  <Link
                    href="/projects"
                    className="text-sm text-indigo-600 hover:text-indigo-700"
                  >
                    查看全部
                  </Link>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                      <span className="text-blue-600">🌐</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        完成证件翻译项目
                      </p>
                      <p className="text-xs text-gray-500">2小时前</p>
                    </div>
                    <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
                      已完成
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                      <span className="text-purple-600">✨</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        产品图去水印处理
                      </p>
                      <p className="text-xs text-gray-500">5分钟前</p>
                    </div>
                    <span className="rounded bg-orange-100 px-2 py-1 text-xs text-orange-700">
                      处理中
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                      <span className="text-emerald-600">📝</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        海报文字编辑
                      </p>
                      <p className="text-xs text-gray-500">昨天</p>
                    </div>
                    <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
                      已完成
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 侧边栏 */}
            <div className="space-y-6">
              {/* 使用统计 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                  本月使用量
                </h2>
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-gray-600">API调用</span>
                      <span className="font-medium">1,240 / 2,000</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-indigo-600"
                        style={{ width: '62%' }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-gray-600">存储空间</span>
                      <span className="font-medium">2.4GB / 5GB</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-purple-600"
                        style={{ width: '48%' }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-gray-600">带宽使用</span>
                      <span className="font-medium">156MB / 500MB</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-emerald-600"
                        style={{ width: '31%' }}
                      ></div>
                    </div>
                  </div>
                </div>
                <Link
                  href="/pricing"
                  className="mt-4 block w-full rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 py-2 text-center text-sm font-medium text-white transition-all hover:from-indigo-700 hover:to-purple-700"
                >
                  升级套餐
                </Link>
              </div>

              {/* 帮助和支持 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h2 className="mb-4 text-lg font-semibold text-gray-900">
                  帮助和支持
                </h2>
                <div className="space-y-3">
                  <Link
                    href="/help"
                    className="flex items-center text-sm text-gray-600 hover:text-indigo-600"
                  >
                    <span className="mr-3">📚</span>
                    使用文档
                  </Link>
                  <Link
                    href="/faq"
                    className="flex items-center text-sm text-gray-600 hover:text-indigo-600"
                  >
                    <span className="mr-3">❓</span>
                    常见问题
                  </Link>
                  <Link
                    href="/contact"
                    className="flex items-center text-sm text-gray-600 hover:text-indigo-600"
                  >
                    <span className="mr-3">💬</span>
                    联系客服
                  </Link>
                  <Link
                    href="/feedback"
                    className="flex items-center text-sm text-gray-600 hover:text-indigo-600"
                  >
                    <span className="mr-3">💡</span>
                    意见反馈
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
