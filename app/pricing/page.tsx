'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="bg-gray-50">
      {/* 导航栏 */}
      <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <i className="fas fa-magic gradient-text mr-2 text-2xl"></i>
                <span className="gradient-text text-xl font-bold">
                  智影AI助手
                </span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/login"
                className="text-gray-600 hover:text-indigo-600"
              >
                登录
              </Link>
              <Link href="/">
                <button className="gradient-bg hover-scale rounded-lg px-4 py-2 font-medium text-white">
                  开始使用
                </button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="pt-16">
        {/* 标题区域 */}
        <section className="gradient-bg py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <h1 className="mb-6 text-4xl font-bold md:text-5xl">
              选择适合您的方案
            </h1>
            <p className="mx-auto mb-8 max-w-3xl text-xl text-white/90">
              灵活的定价策略，满足个人用户到企业团队的不同需求
            </p>

            {/* 计费方式切换 */}
            <div className="inline-flex items-center rounded-full bg-white/20 p-1 backdrop-blur">
              <button
                onClick={() => setIsYearly(false)}
                className={`rounded-full px-6 py-2 font-medium transition-all ${
                  !isYearly ? 'bg-white text-indigo-600' : 'text-white'
                }`}
              >
                月付
              </button>
              <button
                onClick={() => setIsYearly(true)}
                className={`rounded-full px-6 py-2 font-medium transition-all ${
                  isYearly ? 'bg-white text-indigo-600' : 'text-white'
                }`}
              >
                年付
                <span className="ml-2 rounded-full bg-yellow-400 px-2 py-1 text-xs text-gray-900">
                  省20%
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* 定价卡片 */}
        <section className="-mt-10 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:grid-cols-4">
              {/* 免费版 */}
              <div className="price-card relative rounded-2xl bg-white p-8 shadow-lg">
                <h3 className="mb-4 text-2xl font-bold text-gray-900">
                  免费版
                </h3>
                <p className="mb-6 text-gray-600">适合个人轻度使用</p>

                <div className="mb-8">
                  <span className="text-4xl font-bold text-gray-900">¥0</span>
                  <span className="text-gray-600">/月</span>
                </div>

                <ul className="mb-8 space-y-4">
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">每日3次免费使用</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">基础功能体验</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">标准处理速度</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-times mr-3 mt-0.5 text-gray-300"></i>
                    <span className="text-gray-400">批量处理</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-times mr-3 mt-0.5 text-gray-300"></i>
                    <span className="text-gray-400">优先客服</span>
                  </li>
                </ul>

                <button className="w-full rounded-xl bg-gray-100 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200">
                  当前方案
                </button>
              </div>

              {/* 基础版 */}
              <div className="price-card relative rounded-2xl bg-white p-8 shadow-lg">
                <h3 className="mb-4 text-2xl font-bold text-gray-900">
                  基础版
                </h3>
                <p className="mb-6 text-gray-600">适合个人常规使用</p>

                <div className="mb-8">
                  <span className="text-4xl font-bold text-gray-900">
                    ¥{isYearly ? '278' : '29'}
                  </span>
                  <span className="text-gray-600">/月</span>
                  {isYearly && (
                    <div className="text-sm text-gray-500">年付优惠价</div>
                  )}
                </div>

                <ul className="mb-8 space-y-4">
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">每月100次使用</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">所有基础功能</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">高速处理</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">5GB云存储</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-times mr-3 mt-0.5 text-gray-300"></i>
                    <span className="text-gray-400">API接口</span>
                  </li>
                </ul>

                <Link
                  href={`/payment?planId=basic&planName=${encodeURIComponent('基础版会员')}&planDescription=${encodeURIComponent('每月100次使用 + 高速处理 + 5GB存储')}&monthlyPrice=29&yearlyPrice=278&billingType=${isYearly ? 'yearly' : 'monthly'}&features=${encodeURIComponent(JSON.stringify(['每月100次使用', '所有基础功能', '高速处理', '5GB云存储']))}`}
                >
                  <button className="w-full rounded-xl bg-indigo-100 py-3 font-medium text-indigo-600 transition-colors hover:bg-indigo-200">
                    立即购买
                  </button>
                </Link>
              </div>

              {/* 专业版（推荐） */}
              <div className="price-card relative scale-105 transform rounded-2xl bg-white p-8 shadow-xl">
                <div className="popular-badge pulse absolute -top-4 left-1/2 -translate-x-1/2 transform rounded-full px-6 py-2 text-sm font-medium text-white">
                  最受欢迎
                </div>
                <h3 className="mb-4 text-2xl font-bold text-gray-900">
                  专业版
                </h3>
                <p className="mb-6 text-gray-600">适合内容创作者</p>

                <div className="mb-8">
                  <span className="gradient-text text-4xl font-bold">
                    ¥{isYearly ? '950' : '99'}
                  </span>
                  <span className="text-gray-600">/月</span>
                  {isYearly && (
                    <div className="text-sm text-gray-500">年付优惠价</div>
                  )}
                </div>

                <ul className="mb-8 space-y-4">
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">每月500次使用</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">所有高级功能</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">批量处理（10个）</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">20GB云存储</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">优先客服支持</span>
                  </li>
                </ul>

                <Link
                  href={`/payment?planId=professional&planName=${encodeURIComponent('专业版会员')}&planDescription=${encodeURIComponent('每月500次使用 + 批量处理 + 20GB存储')}&monthlyPrice=99&yearlyPrice=950&billingType=${isYearly ? 'yearly' : 'monthly'}&features=${encodeURIComponent(JSON.stringify(['每月500次使用', '所有高级功能', '批量处理（10个）', '20GB云存储', '优先客服支持']))}`}
                >
                  <button className="gradient-bg hover-scale w-full rounded-xl py-3 font-medium text-white shadow-lg">
                    立即购买
                  </button>
                </Link>
              </div>

              {/* 企业版 */}
              <div className="price-card relative rounded-2xl bg-white p-8 shadow-lg">
                <h3 className="mb-4 text-2xl font-bold text-gray-900">
                  企业版
                </h3>
                <p className="mb-6 text-gray-600">适合团队和企业</p>

                <div className="mb-8">
                  <span className="text-4xl font-bold text-gray-900">
                    ¥{isYearly ? '3830' : '399'}
                  </span>
                  <span className="text-gray-600">/月</span>
                  {isYearly && (
                    <div className="text-sm text-gray-500">年付优惠价</div>
                  )}
                </div>

                <ul className="mb-8 space-y-4">
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">无限次使用</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">所有功能解锁</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">批量处理（无限）</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">100GB云存储</span>
                  </li>
                  <li className="flex items-start">
                    <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
                    <span className="text-gray-700">API接口 + 专属客服</span>
                  </li>
                </ul>

                <Link
                  href={`/payment?planId=enterprise&planName=${encodeURIComponent('企业版会员')}&planDescription=${encodeURIComponent('无限次使用 + 所有功能解锁 + 100GB存储')}&monthlyPrice=399&yearlyPrice=3830&billingType=${isYearly ? 'yearly' : 'monthly'}&features=${encodeURIComponent(JSON.stringify(['无限次使用', '所有功能解锁', '批量处理（无限）', '100GB云存储', 'API接口 + 专属客服']))}`}
                >
                  <button className="w-full rounded-xl bg-gray-900 py-3 font-medium text-white transition-colors hover:bg-gray-800">
                    立即购买
                  </button>
                </Link>
              </div>
            </div>

            {/* 自定义方案 */}
            <div className="mt-12 text-center">
              <p className="mb-4 text-gray-600">
                需要更大的使用量或定制化服务？
              </p>
              <a
                href="#"
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                联系我们获取定制方案 <i className="fas fa-arrow-right ml-1"></i>
              </a>
            </div>
          </div>
        </section>

        {/* 功能对比 */}
        <section className="bg-gray-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">
              功能对比
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full overflow-hidden rounded-2xl bg-white shadow-lg">
                <thead className="gradient-bg text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">功能特性</th>
                    <th className="px-6 py-4 text-center">免费版</th>
                    <th className="px-6 py-4 text-center">基础版</th>
                    <th className="px-6 py-4 text-center">专业版</th>
                    <th className="px-6 py-4 text-center">企业版</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="px-6 py-4 font-medium">每月使用次数</td>
                    <td className="px-6 py-4 text-center">90次</td>
                    <td className="px-6 py-4 text-center">100次</td>
                    <td className="px-6 py-4 text-center">500次</td>
                    <td className="px-6 py-4 text-center">无限</td>
                  </tr>
                  <tr className="border-b bg-gray-50">
                    <td className="px-6 py-4 font-medium">AI智能翻译</td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="px-6 py-4 font-medium">AI去水印</td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                  </tr>
                  <tr className="border-b bg-gray-50">
                    <td className="px-6 py-4 font-medium">批量处理</td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-times text-gray-300"></i>
                    </td>
                    <td className="px-6 py-4 text-center">5个文件</td>
                    <td className="px-6 py-4 text-center">10个文件</td>
                    <td className="px-6 py-4 text-center">无限制</td>
                  </tr>
                  <tr className="border-b">
                    <td className="px-6 py-4 font-medium">处理速度</td>
                    <td className="px-6 py-4 text-center">标准</td>
                    <td className="px-6 py-4 text-center">高速</td>
                    <td className="px-6 py-4 text-center">超高速</td>
                    <td className="px-6 py-4 text-center">极速</td>
                  </tr>
                  <tr className="border-b bg-gray-50">
                    <td className="px-6 py-4 font-medium">云存储空间</td>
                    <td className="px-6 py-4 text-center">-</td>
                    <td className="px-6 py-4 text-center">5GB</td>
                    <td className="px-6 py-4 text-center">20GB</td>
                    <td className="px-6 py-4 text-center">100GB</td>
                  </tr>
                  <tr className="border-b">
                    <td className="px-6 py-4 font-medium">API接口</td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-times text-gray-300"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-times text-gray-300"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-times text-gray-300"></i>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <i className="fas fa-check text-green-500"></i>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium">客服支持</td>
                    <td className="px-6 py-4 text-center">邮件</td>
                    <td className="px-6 py-4 text-center">邮件</td>
                    <td className="px-6 py-4 text-center">优先支持</td>
                    <td className="px-6 py-4 text-center">专属客服</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 常见问题 */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">
              常见问题
            </h2>

            <div className="space-y-6">
              {[
                {
                  question: '如何计算使用次数？',
                  answer:
                    '每处理一张图片或一个文档计为1次使用。批量处理时，每个文件单独计算次数。',
                },
                {
                  question: '可以随时升级或降级吗？',
                  answer:
                    '当然可以！您可以随时在个人中心升级或降级您的订阅计划，变更将在下个计费周期生效。',
                },
                {
                  question: '支持哪些支付方式？',
                  answer:
                    '我们支持支付宝、微信支付、银联卡等主流支付方式，企业版还支持对公转账。',
                },
                {
                  question: '有免费试用吗？',
                  answer:
                    '新注册用户可获得10次免费使用额度，体验所有功能。另外每日还有3次免费使用机会。',
                },
              ].map((faq, index) => (
                <FAQItem
                  key={index}
                  question={faq.question}
                  answer={faq.answer}
                />
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="gradient-bg py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="mb-6 text-3xl font-bold text-white">
              准备好开始了吗？
            </h2>
            <p className="mb-8 text-xl text-white/90">
              立即注册，获得10次免费使用额度，体验AI的强大功能
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/">
                <button className="rounded-xl bg-white px-8 py-4 font-medium text-indigo-600 shadow-xl transition-all hover:bg-gray-100">
                  <i className="fas fa-rocket mr-2"></i>免费开始
                </button>
              </Link>
              <button className="rounded-xl border-2 border-white/30 bg-white/20 px-8 py-4 font-medium text-white backdrop-blur transition-all hover:bg-white/30">
                <i className="fas fa-comments mr-2"></i>联系销售
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-900 py-12 text-gray-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p>&copy; 2025 智影AI助手. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl bg-white p-6 shadow-md">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between text-left"
      >
        <h3 className="text-lg font-semibold text-gray-900">{question}</h3>
        <i
          className={`fas fa-chevron-down text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        ></i>
      </button>
      {isOpen && (
        <div className="mt-4 text-gray-600">
          <div className="pb-2">{answer}</div>
        </div>
      )}
    </div>
  );
}
