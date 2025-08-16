import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center space-x-2">
                <i className="fas fa-magic gradient-text text-2xl"></i>
                <span className="gradient-text text-xl font-bold">
                  智影AI助手
                </span>
              </Link>
              <div className="hidden items-center md:flex">
                <span className="free-badge rounded-full px-3 py-1 text-sm font-medium text-white">
                  永久免费 · 无需登录
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <Link
                href="/features"
                className="text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                功能特性
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                升级专业版
              </Link>
              <Link
                href="/login"
                className="text-sm text-gray-500 hover:text-indigo-600"
              >
                <i className="fas fa-user-circle text-xl"></i>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主体内容 */}
      <main className="pt-16">
        {/* 标题区域 */}
        <section className="px-4 py-16">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900 md:text-5xl">
              AI图像处理，永久免费
            </h1>
            <p className="mb-2 text-xl text-gray-600">
              无需注册，打开即用，10秒搞定
            </p>
            <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center">
                <i className="fas fa-check-circle mr-1 text-green-500"></i>
                永久免费
              </span>
              <span className="flex items-center">
                <i className="fas fa-check-circle mr-1 text-green-500"></i>
                无需登录
              </span>
              <span className="flex items-center">
                <i className="fas fa-check-circle mr-1 text-green-500"></i>
                专业品质
              </span>
            </div>
          </div>
        </section>

        {/* 四大功能 */}
        <section className="px-4 pb-20">
          <div className="mx-auto max-w-5xl">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* AI智能翻译 */}
              <Link href="/translate" className="group">
                <div className="feature-card rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
                  <div className="mb-6 flex items-start justify-between">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
                      <i className="fas fa-language text-2xl text-blue-600"></i>
                    </div>
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      免费使用
                    </span>
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-gray-900">
                    AI智能翻译
                  </h3>
                  <p className="mb-6 text-gray-600">
                    支持150+语言，保持原格式
                    <br />
                    专为证件和文档优化
                  </p>
                  <button className="gradient-bg w-full rounded-xl py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
                    <i className="fas fa-arrow-right mr-2"></i>立即使用
                  </button>
                </div>
              </Link>

              {/* AI去水印 */}
              <Link href="/watermark" className="group">
                <div className="feature-card rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
                  <div className="mb-6 flex items-start justify-between">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100">
                      <i className="fas fa-eraser text-2xl text-purple-600"></i>
                    </div>
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      免费使用
                    </span>
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-gray-900">
                    AI去水印
                  </h3>
                  <p className="mb-6 text-gray-600">
                    智能识别各类水印
                    <br />
                    AI修复背景，效果自然
                  </p>
                  <button className="gradient-bg w-full rounded-xl py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
                    <i className="fas fa-arrow-right mr-2"></i>立即使用
                  </button>
                </div>
              </Link>

              {/* AI文字编辑 */}
              <Link href="/text-edit" className="group">
                <div className="feature-card rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
                  <div className="mb-6 flex items-start justify-between">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
                      <i className="fas fa-edit text-2xl text-emerald-600"></i>
                    </div>
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      免费使用
                    </span>
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-gray-900">
                    AI文字编辑
                  </h3>
                  <p className="mb-6 text-gray-600">
                    精准识别图片文字
                    <br />
                    智能匹配字体，效果自然
                  </p>
                  <button className="gradient-bg w-full rounded-xl py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
                    <i className="fas fa-arrow-right mr-2"></i>立即使用
                  </button>
                </div>
              </Link>

              {/* AI图像处理 */}
              <Link href="/ai-edit" className="group">
                <div className="feature-card rounded-2xl border border-gray-100 bg-white p-8 shadow-lg">
                  <div className="mb-6 flex items-start justify-between">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100">
                      <i className="fas fa-wand-magic-sparkles text-2xl text-orange-600"></i>
                    </div>
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      免费使用
                    </span>
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-gray-900">
                    AI图像处理
                  </h3>
                  <p className="mb-6 text-gray-600">
                    智能美颜、抠图换背景
                    <br />
                    专业级P图效果
                  </p>
                  <button className="gradient-bg w-full rounded-xl py-4 text-lg font-medium text-white transition-all hover:shadow-lg">
                    <i className="fas fa-arrow-right mr-2"></i>立即使用
                  </button>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* 使用统计 */}
        <section className="bg-gray-100 py-12">
          <div className="mx-auto max-w-4xl px-4">
            <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
              <div className="counter">
                <p className="gradient-text mb-1 text-3xl font-bold">50,000+</p>
                <p className="text-sm text-gray-600">活跃用户</p>
              </div>
              <div className="counter" style={{ animationDelay: '0.2s' }}>
                <p className="gradient-text mb-1 text-3xl font-bold">12,345+</p>
                <p className="text-sm text-gray-600">今日处理</p>
              </div>
              <div className="counter" style={{ animationDelay: '0.4s' }}>
                <p className="gradient-text mb-1 text-3xl font-bold">10秒</p>
                <p className="text-sm text-gray-600">平均处理时间</p>
              </div>
              <div className="counter" style={{ animationDelay: '0.6s' }}>
                <p className="gradient-text mb-1 text-3xl font-bold">99.9%</p>
                <p className="text-sm text-gray-600">满意度</p>
              </div>
            </div>
          </div>
        </section>

        {/* 使用步骤 */}
        <section className="px-4 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-8 text-2xl font-bold text-gray-900">
              简单三步，轻松搞定
            </h2>
            <div className="flex flex-col items-center justify-center space-y-8 md:flex-row md:space-x-12 md:space-y-0">
              <div className="flex items-center space-x-4">
                <div className="gradient-bg flex h-12 w-12 items-center justify-center rounded-full font-bold text-white">
                  1
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">选择功能</p>
                  <p className="text-sm text-gray-600">点击需要的功能</p>
                </div>
              </div>
              <i className="fas fa-arrow-right hidden text-gray-400 md:block"></i>
              <div className="flex items-center space-x-4">
                <div className="gradient-bg flex h-12 w-12 items-center justify-center rounded-full font-bold text-white">
                  2
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">上传文件</p>
                  <p className="text-sm text-gray-600">拖拽或点击上传</p>
                </div>
              </div>
              <i className="fas fa-arrow-right hidden text-gray-400 md:block"></i>
              <div className="flex items-center space-x-4">
                <div className="gradient-bg flex h-12 w-12 items-center justify-center rounded-full font-bold text-white">
                  3
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">下载结果</p>
                  <p className="text-sm text-gray-600">AI处理完成</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 底部信息 */}
        <footer className="border-t border-gray-100 bg-white py-8">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-col items-center justify-between md:flex-row">
              <div className="mb-4 flex items-center space-x-2 md:mb-0">
                <i className="fas fa-magic gradient-text text-xl"></i>
                <span className="font-medium text-gray-700">智影AI助手</span>
                <span className="text-sm text-gray-500">
                  - 永久免费的AI图像处理器
                </span>
              </div>
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <Link href="/about" className="hover:text-indigo-600">
                  关于我们
                </Link>
                <Link href="/terms" className="hover:text-indigo-600">
                  使用条款
                </Link>
                <Link href="/privacy" className="hover:text-indigo-600">
                  隐私政策
                </Link>
                <Link href="/contact" className="hover:text-indigo-600">
                  联系我们
                </Link>
              </div>
            </div>
            <div className="mt-6 text-center text-xs text-gray-400">
              © 2025 智影AI助手. All rights reserved.
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
