import Link from 'next/link';

export default function FeaturesPage() {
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
                href="/"
                className="text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                首页
              </Link>
              <Link
                href="/features"
                className="text-sm font-medium text-indigo-600"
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
        {/* 页面标题 */}
        <section className="bg-gradient-to-br from-indigo-50 to-purple-50 px-4 py-16">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900 md:text-5xl">
              强大的AI功能，简单的使用体验
            </h1>
            <p className="mb-8 text-xl text-gray-600">
              四大核心功能，覆盖您的所有图像处理需求
            </p>
            <div className="flex items-center justify-center space-x-4 text-sm">
              <span className="flex items-center">
                <i className="fas fa-zap mr-1 text-yellow-500"></i>
                平均处理时间 10秒
              </span>
              <span className="flex items-center">
                <i className="fas fa-shield-alt mr-1 text-green-500"></i>
                数据安全加密
              </span>
              <span className="flex items-center">
                <i className="fas fa-globe mr-1 text-blue-500"></i>
                支持150+语言
              </span>
            </div>
          </div>
        </section>

        {/* AI智能翻译详细介绍 */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div>
                <div className="mb-6 flex items-center">
                  <div className="mr-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
                    <i className="fas fa-language text-3xl text-blue-600"></i>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      AI智能翻译
                    </h2>
                    <p className="text-gray-600">
                      专为证件文档优化的智能翻译引擎
                    </p>
                  </div>
                </div>

                <div className="mb-8 space-y-4">
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        150+语言支持
                      </h4>
                      <p className="text-gray-600">
                        覆盖全球主流语言，包括小语种
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        格式完美保留
                      </h4>
                      <p className="text-gray-600">
                        原版式1:1还原，符合官方要求
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        专业术语准确
                      </h4>
                      <p className="text-gray-600">内置各国官方翻译术语库</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">批量处理</h4>
                      <p className="text-gray-600">
                        支持多文件同时翻译，效率翻倍
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/translate"
                  className="gradient-bg inline-block rounded-xl px-8 py-4 text-lg font-medium text-white transition-all hover:shadow-lg"
                >
                  立即免费使用 <i className="fas fa-arrow-right ml-2"></i>
                </Link>
              </div>

              <div className="relative">
                <div className="rounded-2xl bg-white p-8 shadow-xl">
                  <h4 className="mb-4 text-center font-semibold text-gray-700">
                    支持的证件类型
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                      <i className="fas fa-id-card mb-2 text-3xl text-indigo-600"></i>
                      <p className="text-sm font-medium">驾照</p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                      <i className="fas fa-passport mb-2 text-3xl text-purple-600"></i>
                      <p className="text-sm font-medium">护照</p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                      <i className="fas fa-graduation-cap mb-2 text-3xl text-blue-600"></i>
                      <p className="text-sm font-medium">成绩单</p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4 text-center">
                      <i className="fas fa-certificate mb-2 text-3xl text-green-600"></i>
                      <p className="text-sm font-medium">证明文件</p>
                    </div>
                  </div>
                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-500">以及更多官方文档...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI去水印详细介绍 */}
        <section className="bg-gray-100 px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div className="order-2 lg:order-1">
                <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
                  <div className="p-6">
                    <h4 className="mb-4 text-center font-semibold text-gray-700">
                      处理效果对比
                    </h4>
                    {/* 简化的前后对比展示 */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-2 text-center text-sm text-gray-500">
                          处理前
                        </p>
                        <div className="relative flex aspect-square items-center justify-center rounded-lg bg-gray-100">
                          <i className="fas fa-image text-6xl text-gray-300"></i>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="rotate-45 transform text-xl font-bold text-red-500 opacity-50">
                              WATERMARK
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="mb-2 text-center text-sm text-gray-500">
                          处理后
                        </p>
                        <div className="flex aspect-square items-center justify-center rounded-lg bg-gray-100">
                          <i className="fas fa-image text-6xl text-indigo-400"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-indigo-50 p-4 text-center">
                    <p className="text-sm text-indigo-700">
                      <i className="fas fa-magic mr-2"></i>
                      AI智能修复，效果自然无痕
                    </p>
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <div className="mb-6 flex items-center">
                  <div className="mr-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100">
                    <i className="fas fa-eraser text-3xl text-purple-600"></i>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      AI去水印
                    </h2>
                    <p className="text-gray-600">智能识别，完美修复</p>
                  </div>
                </div>

                <div className="mb-8 space-y-4">
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">智能识别</h4>
                      <p className="text-gray-600">
                        自动检测各类水印位置和类型
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        AI修复背景
                      </h4>
                      <p className="text-gray-600">
                        智能生成缺失内容，效果自然
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">保持画质</h4>
                      <p className="text-gray-600">处理后图片质量不损失</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">批量处理</h4>
                      <p className="text-gray-600">支持多张图片同时处理</p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/watermark"
                  className="gradient-bg inline-block rounded-xl px-8 py-4 text-lg font-medium text-white transition-all hover:shadow-lg"
                >
                  立即免费使用 <i className="fas fa-arrow-right ml-2"></i>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* AI文字编辑详细介绍 */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div>
                <div className="mb-6 flex items-center">
                  <div className="mr-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
                    <i className="fas fa-edit text-3xl text-emerald-600"></i>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      AI文字编辑
                    </h2>
                    <p className="text-gray-600">图片文字修改，效果媲美原图</p>
                  </div>
                </div>

                <div className="mb-8 space-y-4">
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">精准识别</h4>
                      <p className="text-gray-600">
                        AI自动识别图片中的文字内容
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        智能匹配字体
                      </h4>
                      <p className="text-gray-600">
                        自动匹配原图字体样式和大小
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">背景融合</h4>
                      <p className="text-gray-600">新文字与背景完美融合</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        支持多种场景
                      </h4>
                      <p className="text-gray-600">
                        海报、截图、证件等各类图片
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/text-edit"
                  className="gradient-bg inline-block rounded-xl px-8 py-4 text-lg font-medium text-white transition-all hover:shadow-lg"
                >
                  立即免费使用 <i className="fas fa-arrow-right ml-2"></i>
                </Link>
              </div>

              <div>
                <div className="rounded-2xl bg-white p-8 shadow-xl">
                  <h4 className="mb-6 text-center font-semibold text-gray-700">
                    使用场景
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center rounded-lg bg-gray-50 p-4">
                      <i className="fas fa-file-alt mr-4 text-2xl text-blue-600"></i>
                      <div>
                        <p className="font-medium text-gray-900">
                          证件信息修改
                        </p>
                        <p className="text-sm text-gray-600">
                          快速修改证件扫描件上的文字
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center rounded-lg bg-gray-50 p-4">
                      <i className="fas fa-bullhorn mr-4 text-2xl text-purple-600"></i>
                      <div>
                        <p className="font-medium text-gray-900">
                          海报文案调整
                        </p>
                        <p className="text-sm text-gray-600">
                          直接在设计图上修改文字内容
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center rounded-lg bg-gray-50 p-4">
                      <i className="fas fa-mobile-alt mr-4 text-2xl text-green-600"></i>
                      <div>
                        <p className="font-medium text-gray-900">
                          截图内容编辑
                        </p>
                        <p className="text-sm text-gray-600">
                          修改聊天记录、网页截图等
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI图像处理详细介绍 */}
        <section className="bg-gray-100 px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div className="order-2 lg:order-1">
                <div className="rounded-2xl bg-white p-8 shadow-xl">
                  <h4 className="mb-6 text-center font-semibold text-gray-700">
                    全能图像处理功能
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-orange-50 p-4 text-center">
                      <i className="fas fa-magic mb-2 text-3xl text-orange-600"></i>
                      <p className="font-medium text-gray-900">智能美颜</p>
                      <p className="text-xs text-gray-600">
                        自然美化，保留特征
                      </p>
                    </div>
                    <div className="rounded-lg bg-pink-50 p-4 text-center">
                      <i className="fas fa-cut mb-2 text-3xl text-pink-600"></i>
                      <p className="font-medium text-gray-900">智能抠图</p>
                      <p className="text-xs text-gray-600">
                        精准边缘，发丝级别
                      </p>
                    </div>
                    <div className="rounded-lg bg-indigo-50 p-4 text-center">
                      <i className="fas fa-image mb-2 text-3xl text-indigo-600"></i>
                      <p className="font-medium text-gray-900">背景替换</p>
                      <p className="text-xs text-gray-600">
                        一键换背景，效果自然
                      </p>
                    </div>
                    <div className="rounded-lg bg-purple-50 p-4 text-center">
                      <i className="fas fa-palette mb-2 text-3xl text-purple-600"></i>
                      <p className="font-medium text-gray-900">风格转换</p>
                      <p className="text-xs text-gray-600">多种艺术风格选择</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <div className="mb-6 flex items-center">
                  <div className="mr-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100">
                    <i className="fas fa-wand-magic-sparkles text-3xl text-orange-600"></i>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      AI图像处理
                    </h2>
                    <p className="text-gray-600">
                      全能P图工具，专业效果一键实现
                    </p>
                  </div>
                </div>

                <div className="mb-8 space-y-4">
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">一键美颜</h4>
                      <p className="text-gray-600">
                        智能识别五官，自然美化效果
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">专业抠图</h4>
                      <p className="text-gray-600">
                        AI精准识别主体，边缘处理细腻
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">智能优化</h4>
                      <p className="text-gray-600">
                        自动调整曝光、色彩、清晰度
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                    <div>
                      <h4 className="font-semibold text-gray-900">批量处理</h4>
                      <p className="text-gray-600">
                        支持多图同时处理，效率更高
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/ai-edit"
                  className="gradient-bg inline-block rounded-xl px-8 py-4 text-lg font-medium text-white transition-all hover:shadow-lg"
                >
                  立即免费使用 <i className="fas fa-arrow-right ml-2"></i>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 功能对比表 */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">
              功能对比
            </h2>

            <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="overflow-x-auto">
                <table className="comparison-table w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="p-6 text-left font-semibold text-gray-900">
                        功能特性
                      </th>
                      <th className="p-6 text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-sm text-gray-500">免费版</span>
                          <span className="font-semibold text-gray-900">
                            永久免费
                          </span>
                        </div>
                      </th>
                      <th className="p-6 text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-sm text-gray-500">专业版</span>
                          <span className="gradient-text font-semibold">
                            ￥29/月
                          </span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-6 text-gray-700">每日处理次数</td>
                      <td className="p-6 text-center">10次/天</td>
                      <td className="p-6 text-center font-semibold">无限制</td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="p-6 text-gray-700">单次处理文件大小</td>
                      <td className="p-6 text-center">10MB</td>
                      <td className="p-6 text-center font-semibold">50MB</td>
                    </tr>
                    <tr>
                      <td className="p-6 text-gray-700">批量处理</td>
                      <td className="p-6 text-center">最多3个文件</td>
                      <td className="p-6 text-center font-semibold">
                        最多20个文件
                      </td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="p-6 text-gray-700">处理速度</td>
                      <td className="p-6 text-center">标准速度</td>
                      <td className="p-6 text-center font-semibold">
                        高速优先
                      </td>
                    </tr>
                    <tr>
                      <td className="p-6 text-gray-700">输出质量</td>
                      <td className="p-6 text-center">高质量</td>
                      <td className="p-6 text-center font-semibold">
                        超高质量
                      </td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="p-6 text-gray-700">云端存储</td>
                      <td className="p-6 text-center">7天</td>
                      <td className="p-6 text-center font-semibold">
                        永久保存
                      </td>
                    </tr>
                    <tr>
                      <td className="p-6 text-gray-700">API接口</td>
                      <td className="p-6 text-center">
                        <i className="fas fa-times text-gray-400"></i>
                      </td>
                      <td className="p-6 text-center">
                        <i className="fas fa-check text-green-500"></i>
                      </td>
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="p-6 text-gray-700">技术支持</td>
                      <td className="p-6 text-center">社区支持</td>
                      <td className="p-6 text-center font-semibold">
                        7×24专属客服
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/pricing"
                className="gradient-bg inline-block rounded-xl px-8 py-4 text-lg font-medium text-white transition-all hover:shadow-lg"
              >
                升级到专业版 <i className="fas fa-crown ml-2"></i>
              </Link>
            </div>
          </div>
        </section>

        {/* 常见问题 */}
        <section className="bg-gray-100 px-4 py-20">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">
              常见问题
            </h2>

            <div className="space-y-4">
              {/* FAQ 1 */}
              <div className="rounded-xl bg-white p-6">
                <input type="checkbox" id="faq-1" className="peer hidden" />
                <label
                  htmlFor="faq-1"
                  className="flex w-full cursor-pointer items-center justify-between text-left"
                >
                  <h3 className="font-semibold text-gray-900">
                    真的是永久免费吗？
                  </h3>
                  <i className="fas fa-chevron-down text-gray-400 transition-transform peer-checked:rotate-180"></i>
                </label>
                <div className="mt-4 max-h-0 overflow-hidden text-gray-600 transition-all duration-300 peer-checked:max-h-96">
                  <div className="pb-2">
                    是的！我们承诺基础功能永久免费，无需注册即可使用。每天有10次免费处理机会，足够满足日常需求。如果需要更多次数或高级功能，可以选择升级到专业版。
                  </div>
                </div>
              </div>

              {/* FAQ 2 */}
              <div className="rounded-xl bg-white p-6">
                <input type="checkbox" id="faq-2" className="peer hidden" />
                <label
                  htmlFor="faq-2"
                  className="flex w-full cursor-pointer items-center justify-between text-left"
                >
                  <h3 className="font-semibold text-gray-900">
                    处理后的文件会保存多久？
                  </h3>
                  <i className="fas fa-chevron-down text-gray-400 transition-transform peer-checked:rotate-180"></i>
                </label>
                <div className="mt-4 max-h-0 overflow-hidden text-gray-600 transition-all duration-300 peer-checked:max-h-96">
                  <div className="pb-2">
                    免费用户的文件会在云端保存7天，期间可以随时下载。专业版用户享有永久云存储空间，所有处理记录都会保存，方便随时查看和下载。
                  </div>
                </div>
              </div>

              {/* FAQ 3 */}
              <div className="rounded-xl bg-white p-6">
                <input type="checkbox" id="faq-3" className="peer hidden" />
                <label
                  htmlFor="faq-3"
                  className="flex w-full cursor-pointer items-center justify-between text-left"
                >
                  <h3 className="font-semibold text-gray-900">
                    支持哪些文件格式？
                  </h3>
                  <i className="fas fa-chevron-down text-gray-400 transition-transform peer-checked:rotate-180"></i>
                </label>
                <div className="mt-4 max-h-0 overflow-hidden text-gray-600 transition-all duration-300 peer-checked:max-h-96">
                  <div className="pb-2">
                    我们支持主流的图片格式（JPG、PNG、GIF、BMP、WEBP）和文档格式（PDF、DOC、DOCX）。不同功能支持的格式略有差异，具体可在使用时查看。
                  </div>
                </div>
              </div>

              {/* FAQ 4 */}
              <div className="rounded-xl bg-white p-6">
                <input type="checkbox" id="faq-4" className="peer hidden" />
                <label
                  htmlFor="faq-4"
                  className="flex w-full cursor-pointer items-center justify-between text-left"
                >
                  <h3 className="font-semibold text-gray-900">
                    我的数据安全吗？
                  </h3>
                  <i className="fas fa-chevron-down text-gray-400 transition-transform peer-checked:rotate-180"></i>
                </label>
                <div className="mt-4 max-h-0 overflow-hidden text-gray-600 transition-all duration-300 peer-checked:max-h-96">
                  <div className="pb-2">
                    绝对安全！我们采用银行级加密技术保护您的数据。所有文件传输都通过HTTPS加密，处理完成后会自动清理服务器缓存。我们严格遵守隐私政策，绝不会查看或分享您的文件。
                  </div>
                </div>
              </div>

              {/* FAQ 5 */}
              <div className="rounded-xl bg-white p-6">
                <input type="checkbox" id="faq-5" className="peer hidden" />
                <label
                  htmlFor="faq-5"
                  className="flex w-full cursor-pointer items-center justify-between text-left"
                >
                  <h3 className="font-semibold text-gray-900">
                    如何联系客服？
                  </h3>
                  <i className="fas fa-chevron-down text-gray-400 transition-transform peer-checked:rotate-180"></i>
                </label>
                <div className="mt-4 max-h-0 overflow-hidden text-gray-600 transition-all duration-300 peer-checked:max-h-96">
                  <div className="pb-2">
                    您可以通过页面右下角的在线客服按钮联系我们，或发送邮件至support@zhiying-ai.com。专业版用户享有7×24小时专属客服支持。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA区域 */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              准备好体验AI的魔力了吗？
            </h2>
            <p className="mb-8 text-xl text-gray-600">
              无需注册，立即开始您的第一次AI图像处理
            </p>
            <div className="flex flex-col items-center justify-center space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
              <Link
                href="/"
                className="gradient-bg rounded-xl px-8 py-4 text-lg font-medium text-white transition-all hover:shadow-lg"
              >
                开始免费使用 <i className="fas fa-arrow-right ml-2"></i>
              </Link>
              <Link
                href="/pricing"
                className="rounded-xl border-2 border-indigo-600 px-8 py-4 text-lg font-medium text-indigo-600 transition-all hover:bg-indigo-50"
              >
                了解专业版 <i className="fas fa-crown ml-2"></i>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
