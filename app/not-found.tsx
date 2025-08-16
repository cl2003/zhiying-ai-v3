import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-80 w-80 rounded-full bg-purple-300 opacity-70 mix-blend-multiply blur-xl filter"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-indigo-300 opacity-70 mix-blend-multiply blur-xl filter"></div>
        <div className="absolute left-40 top-40 h-80 w-80 rounded-full bg-pink-300 opacity-70 mix-blend-multiply blur-xl filter"></div>
      </div>

      <div className="relative text-center">
        <div className="mb-8">
          <div className="mb-4 text-9xl">😵</div>
          <h1 className="mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-6xl font-bold text-transparent">
            404
          </h1>
          <h2 className="mb-4 text-2xl font-semibold text-gray-800">
            页面未找到
          </h2>
          <p className="mx-auto mb-8 max-w-md text-gray-600">
            抱歉，您访问的页面不存在。可能是页面已被删除，或者您输入了错误的链接。
          </p>
        </div>

        <div className="mb-8 space-y-4">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg transition-all duration-200 hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl"
          >
            <span className="mr-2">🏠</span>
            返回首页
          </Link>
          <div>
            <Link
              href="/projects"
              className="inline-flex items-center px-4 py-2 font-medium text-indigo-600 hover:text-indigo-700"
            >
              <span className="mr-2">📁</span>
              查看项目
            </Link>
          </div>
        </div>

        {/* 推荐功能 */}
        <div className="mx-auto max-w-md rounded-2xl border border-white/20 bg-white/80 p-6 shadow-xl backdrop-blur-md">
          <h3 className="mb-4 text-lg font-semibold text-gray-800">
            您可能想要
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/translate"
              className="flex flex-col items-center rounded-lg p-3 transition-colors hover:bg-gray-50"
            >
              <span className="mb-2 text-2xl">🌐</span>
              <span className="text-sm font-medium text-gray-700">
                智能翻译
              </span>
            </Link>
            <Link
              href="/watermark"
              className="flex flex-col items-center rounded-lg p-3 transition-colors hover:bg-gray-50"
            >
              <span className="mb-2 text-2xl">✨</span>
              <span className="text-sm font-medium text-gray-700">去水印</span>
            </Link>
            <Link
              href="/text-edit"
              className="flex flex-col items-center rounded-lg p-3 transition-colors hover:bg-gray-50"
            >
              <span className="mb-2 text-2xl">📝</span>
              <span className="text-sm font-medium text-gray-700">
                文字编辑
              </span>
            </Link>
            <Link
              href="/ai-edit"
              className="flex flex-col items-center rounded-lg p-3 transition-colors hover:bg-gray-50"
            >
              <span className="mb-2 text-2xl">🪄</span>
              <span className="text-sm font-medium text-gray-700">AI编辑</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
