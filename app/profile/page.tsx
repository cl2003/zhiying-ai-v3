'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <i className="fas fa-magic mr-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-2xl text-transparent"></i>
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-xl font-bold text-transparent">
                  智影AI助手
                </span>
              </Link>
              <div className="ml-10 hidden items-center space-x-1 md:flex">
                <Link
                  href="/translate"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
                >
                  <i className="fas fa-language mr-2"></i>AI翻译
                </Link>
                <Link
                  href="/watermark"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
                >
                  <i className="fas fa-eraser mr-2"></i>去水印
                </Link>
                <Link
                  href="/text-edit"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
                >
                  <i className="fas fa-edit mr-2"></i>文字编辑
                </Link>
                <Link
                  href="/ai-edit"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
                >
                  <i className="fas fa-wand-magic-sparkles mr-2"></i>AI P图
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-indigo-600">
                <i className="fas fa-bell text-xl"></i>
              </button>
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop"
                  alt="用户头像"
                  className="h-10 w-10 cursor-pointer rounded-full ring-2 ring-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="pt-16">
        {/* 用户信息头部 */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between md:flex-row">
              <div className="mb-6 flex items-center md:mb-0">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop"
                    alt="用户头像"
                    className="h-24 w-24 rounded-full border-4 border-white shadow-xl"
                  />
                  <button className="absolute bottom-0 right-0 rounded-full bg-white p-2 shadow-lg transition-shadow hover:shadow-xl">
                    <i className="fas fa-camera text-sm text-gray-600"></i>
                  </button>
                </div>
                <div className="ml-6 text-white">
                  <h1 className="mb-1 text-2xl font-bold">张三</h1>
                  <p className="mb-2 text-white/80">zhangsan@example.com</p>
                  <div className="flex items-center space-x-4">
                    <span className="inline-flex items-center rounded-full bg-yellow-400 px-3 py-1 text-xs font-medium text-yellow-900">
                      <i className="fas fa-crown mr-1"></i>专业版会员
                    </span>
                    <span className="text-sm text-white/70">
                      注册于 2025年1月
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3">
                <button className="rounded-lg bg-white/20 px-6 py-2 text-white backdrop-blur transition-colors hover:bg-white/30">
                  <i className="fas fa-gift mr-2"></i>邀请好友
                </button>
                <button className="rounded-lg bg-white px-6 py-2 font-medium text-indigo-600 transition-colors hover:bg-gray-100">
                  <i className="fas fa-rocket mr-2"></i>升级套餐
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 标签页导航 */}
        <div className="sticky top-16 z-40 border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8">
              <button
                className={`px-1 py-4 text-sm font-medium ${activeTab === 'overview' ? 'border-b-3 border-indigo-500 text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('overview')}
              >
                总览
              </button>
              <button
                className={`px-1 py-4 text-sm font-medium ${activeTab === 'usage' ? 'border-b-3 border-indigo-500 text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('usage')}
              >
                使用记录
              </button>
              <button
                className={`px-1 py-4 text-sm font-medium ${activeTab === 'billing' ? 'border-b-3 border-indigo-500 text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('billing')}
              >
                账单管理
              </button>
              <button
                className={`px-1 py-4 text-sm font-medium ${activeTab === 'settings' ? 'border-b-3 border-indigo-500 text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
                onClick={() => setActiveTab('settings')}
              >
                账号设置
              </button>
            </div>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* 总览标签页 */}
          {activeTab === 'overview' && (
            <div>
              {/* 使用统计 */}
              <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                      <i className="fas fa-language text-xl text-blue-600"></i>
                    </div>
                    <span className="text-xs text-gray-500">本月</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">156</p>
                  <p className="text-sm text-gray-600">翻译次数</p>
                  <div className="mt-2 text-xs text-green-600">
                    <i className="fas fa-arrow-up mr-1"></i>12% 较上月
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                      <i className="fas fa-eraser text-xl text-purple-600"></i>
                    </div>
                    <span className="text-xs text-gray-500">本月</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">89</p>
                  <p className="text-sm text-gray-600">去水印次数</p>
                  <div className="mt-2 text-xs text-green-600">
                    <i className="fas fa-arrow-up mr-1"></i>8% 较上月
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                      <i className="fas fa-edit text-xl text-emerald-600"></i>
                    </div>
                    <span className="text-xs text-gray-500">本月</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">45</p>
                  <p className="text-sm text-gray-600">文字编辑次数</p>
                  <div className="mt-2 text-xs text-red-600">
                    <i className="fas fa-arrow-down mr-1"></i>3% 较上月
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
                      <i className="fas fa-coins text-xl text-amber-600"></i>
                    </div>
                    <span className="text-xs text-gray-500">剩余</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">210</p>
                  <p className="text-sm text-gray-600">使用额度</p>
                  <div className="mt-2">
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-1000 ease-out"
                        style={{ width: '42%' }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* 最近使用 */}
                <div className="rounded-2xl bg-white p-6 shadow-lg lg:col-span-2">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      最近使用
                    </h3>
                    <a
                      href="#"
                      className="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                      查看全部
                    </a>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg p-4 transition-colors hover:bg-gray-50">
                      <div className="flex items-center">
                        <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                          <i className="fas fa-language text-blue-600"></i>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">驾照翻译</p>
                          <p className="text-sm text-gray-500">
                            中文 → 英文 · PDF文档
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">2小时前</p>
                        <span className="text-xs text-green-600">已完成</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg p-4 transition-colors hover:bg-gray-50">
                      <div className="flex items-center">
                        <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                          <i className="fas fa-eraser text-purple-600"></i>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            产品图去水印
                          </p>
                          <p className="text-sm text-gray-500">
                            5张图片 · 批量处理
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">昨天</p>
                        <span className="text-xs text-green-600">已完成</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg p-4 transition-colors hover:bg-gray-50">
                      <div className="flex items-center">
                        <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                          <i className="fas fa-edit text-emerald-600"></i>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            海报文字修改
                          </p>
                          <p className="text-sm text-gray-500">修改了3处文字</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">3天前</p>
                        <span className="text-xs text-green-600">已完成</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 快捷入口 */}
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-6 text-lg font-semibold text-gray-900">
                    快捷入口
                  </h3>
                  <div className="space-y-3">
                    <Link
                      href="/translate"
                      className="group flex items-center justify-between rounded-lg p-3 transition-colors hover:bg-indigo-50"
                    >
                      <div className="flex items-center">
                        <i className="fas fa-language mr-3 text-indigo-600"></i>
                        <span className="text-gray-700 group-hover:text-indigo-600">
                          开始翻译
                        </span>
                      </div>
                      <i className="fas fa-arrow-right text-gray-400 group-hover:text-indigo-600"></i>
                    </Link>
                    <Link
                      href="/watermark"
                      className="group flex items-center justify-between rounded-lg p-3 transition-colors hover:bg-purple-50"
                    >
                      <div className="flex items-center">
                        <i className="fas fa-eraser mr-3 text-purple-600"></i>
                        <span className="text-gray-700 group-hover:text-purple-600">
                          去除水印
                        </span>
                      </div>
                      <i className="fas fa-arrow-right text-gray-400 group-hover:text-purple-600"></i>
                    </Link>
                    <Link
                      href="/text-edit"
                      className="group flex items-center justify-between rounded-lg p-3 transition-colors hover:bg-emerald-50"
                    >
                      <div className="flex items-center">
                        <i className="fas fa-edit mr-3 text-emerald-600"></i>
                        <span className="text-gray-700 group-hover:text-emerald-600">
                          编辑文字
                        </span>
                      </div>
                      <i className="fas fa-arrow-right text-gray-400 group-hover:text-emerald-600"></i>
                    </Link>
                  </div>

                  <div className="mt-6 rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
                    <p className="mb-2 text-sm font-medium text-gray-900">
                      邀请好友得额度
                    </p>
                    <p className="mb-3 text-xs text-gray-600">
                      每邀请一位好友可获得50次使用额度
                    </p>
                    <button className="w-full rounded-lg bg-white px-4 py-2 text-sm font-medium text-indigo-600 transition-colors hover:bg-gray-50">
                      立即邀请
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 使用记录标签页 */}
          {activeTab === 'usage' && (
            <div className="rounded-2xl bg-white shadow-lg">
              <div className="border-b p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    使用记录
                  </h3>
                  <div className="flex items-center space-x-4">
                    <select className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500">
                      <option>全部类型</option>
                      <option>AI翻译</option>
                      <option>去水印</option>
                      <option>文字编辑</option>
                    </select>
                    <input
                      type="date"
                      className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        时间
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        功能
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        文件名
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        状态
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    <tr className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        2025-08-01 14:30
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                          AI翻译
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        驾照证件.pdf
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="text-sm text-green-600">已完成</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <button className="mr-3 text-indigo-600 hover:text-indigo-900">
                          下载
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          删除
                        </button>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        2025-07-31 10:15
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800">
                          去水印
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        产品图_batch.zip
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="text-sm text-green-600">已完成</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <button className="mr-3 text-indigo-600 hover:text-indigo-900">
                          下载
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          删除
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              <div className="border-t px-6 py-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-700">
                    显示 <span className="font-medium">1</span> 到{' '}
                    <span className="font-medium">10</span> 条，共{' '}
                    <span className="font-medium">48</span> 条记录
                  </p>
                  <div className="flex space-x-2">
                    <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
                      上一页
                    </button>
                    <button className="rounded bg-indigo-600 px-3 py-1 text-sm text-white">
                      1
                    </button>
                    <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
                      2
                    </button>
                    <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
                      3
                    </button>
                    <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
                      下一页
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 账单管理标签页 */}
          {activeTab === 'billing' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {/* 当前套餐 */}
              <div className="lg:col-span-2">
                <div className="mb-6 rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    当前套餐
                  </h3>
                  <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h4 className="text-xl font-bold text-gray-900">
                          专业版
                        </h4>
                        <p className="text-gray-600">每月500次使用额度</p>
                      </div>
                      <div className="text-right">
                        <p className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-3xl font-bold text-transparent">
                          ¥49
                        </p>
                        <p className="text-sm text-gray-600">/月</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">本月已使用</span>
                        <span className="font-medium text-gray-900">
                          290 / 500 次
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/50">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-1000 ease-out"
                          style={{ width: '58%' }}
                        ></div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">下次续费时间</span>
                        <span className="font-medium text-gray-900">
                          2025-09-01
                        </span>
                      </div>
                    </div>
                    <button className="mt-4 w-full rounded-lg bg-white py-2 font-medium text-indigo-600 transition-colors hover:bg-gray-50">
                      管理续费
                    </button>
                  </div>
                </div>

                {/* 账单历史 */}
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    账单历史
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                      <div>
                        <p className="font-medium text-gray-900">专业版月费</p>
                        <p className="text-sm text-gray-500">2025年8月</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">¥49.00</p>
                        <button className="text-sm text-indigo-600 hover:text-indigo-700">
                          下载发票
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                      <div>
                        <p className="font-medium text-gray-900">专业版月费</p>
                        <p className="text-sm text-gray-500">2025年7月</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">¥49.00</p>
                        <button className="text-sm text-indigo-600 hover:text-indigo-700">
                          下载发票
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 支付方式 */}
              <div>
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    支付方式
                  </h3>
                  <div className="space-y-3">
                    <div className="rounded-lg border-2 border-indigo-500 bg-indigo-50 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <i className="fab fa-alipay mr-3 text-2xl text-blue-600"></i>
                          <div>
                            <p className="font-medium text-gray-900">支付宝</p>
                            <p className="text-sm text-gray-500">尾号 8888</p>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-indigo-600">
                          默认
                        </span>
                      </div>
                    </div>
                    <button className="w-full rounded-lg border border-gray-300 p-4 text-gray-700 transition-colors hover:bg-gray-50">
                      <i className="fas fa-plus mr-2"></i>添加支付方式
                    </button>
                  </div>
                </div>

                {/* 优惠券 */}
                <div className="mt-6 rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    优惠券
                  </h3>
                  <div className="space-y-3">
                    <div className="rounded-lg border border-red-200 bg-gradient-to-r from-red-50 to-pink-50 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-2xl font-bold text-red-600">
                          ¥10
                        </span>
                        <span className="text-xs text-gray-500">
                          有效期至 2025-09-01
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">满49元可用</p>
                    </div>
                    <button className="w-full text-sm font-medium text-indigo-600 hover:text-indigo-700">
                      查看更多优惠 →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 账号设置标签页 */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                {/* 基本信息 */}
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-6 text-lg font-semibold text-gray-900">
                    基本信息
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        昵称
                      </label>
                      <input
                        type="text"
                        defaultValue="张三"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        邮箱
                      </label>
                      <input
                        type="email"
                        defaultValue="zhangsan@example.com"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        手机号
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="tel"
                          defaultValue="138****8888"
                          className="flex-1 rounded-lg border border-gray-300 px-4 py-2"
                          disabled
                        />
                        <button className="rounded-lg border border-indigo-600 px-4 py-2 text-indigo-600 transition-colors hover:bg-indigo-50">
                          更换
                        </button>
                      </div>
                    </div>
                    <button className="transform rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2 text-white transition-transform hover:scale-105">
                      保存修改
                    </button>
                  </div>
                </div>

                {/* 密码设置 */}
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-6 text-lg font-semibold text-gray-900">
                    密码设置
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        当前密码
                      </label>
                      <input
                        type="password"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        新密码
                      </label>
                      <input
                        type="password"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        确认新密码
                      </label>
                      <input
                        type="password"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <button className="rounded-lg border border-indigo-600 px-6 py-2 text-indigo-600 transition-colors hover:bg-indigo-50">
                      修改密码
                    </button>
                  </div>
                </div>
              </div>

              {/* 偏好设置 */}
              <div className="space-y-6">
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-6 text-lg font-semibold text-gray-900">
                    偏好设置
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">邮件通知</p>
                        <p className="text-sm text-gray-500">
                          接收产品更新和优惠信息
                        </p>
                      </div>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="peer sr-only"
                        />
                        <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                      </label>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">系统通知</p>
                        <p className="text-sm text-gray-500">
                          任务完成和状态更新
                        </p>
                      </div>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="peer sr-only"
                        />
                        <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none"></div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 危险操作 */}
                <div className="rounded-2xl bg-white p-6 shadow-lg">
                  <h3 className="mb-6 text-lg font-semibold text-gray-900">
                    账号操作
                  </h3>
                  <div className="space-y-3">
                    <button className="w-full rounded-lg p-3 text-left text-gray-700 transition-colors hover:bg-gray-50">
                      <i className="fas fa-download mr-2"></i>导出数据
                    </button>
                    <button className="w-full rounded-lg p-3 text-left text-red-600 transition-colors hover:bg-red-50">
                      <i className="fas fa-trash-alt mr-2"></i>注销账号
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
