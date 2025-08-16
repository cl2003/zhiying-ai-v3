'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';

// 支付失败页面内容组件
function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [countdown, setCountdown] = useState(10);

  const orderId = searchParams.get('orderId') || '';
  const errorMessage = searchParams.get('message') || '支付失败';

  // 倒计时自动跳转
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          router.push('/pricing');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  const handleRetryPayment = () => {
    router.push('/pricing');
  };

  return (
    <div className="min-h-screen bg-gray-50">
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
                href="/pricing"
                className="text-gray-600 hover:text-indigo-600"
              >
                重新购买
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="pb-10 pt-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {/* 支付步骤指示器 */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              <div className="flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 font-semibold text-white">
                  <i className="fas fa-check"></i>
                </div>
                <span className="ml-3 font-medium text-gray-900">确认订单</span>
              </div>
              <div className="mx-4 h-1 w-20 bg-green-600"></div>
              <div className="flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 font-semibold text-white">
                  <i className="fas fa-times"></i>
                </div>
                <span className="ml-3 font-medium text-red-600">支付失败</span>
              </div>
              <div className="mx-4 h-1 w-20 bg-gray-300"></div>
              <div className="flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-300 font-semibold text-gray-600">
                  3
                </div>
                <span className="ml-3 font-medium text-gray-600">支付成功</span>
              </div>
            </div>
          </div>

          {/* 失败消息 */}
          <div className="mb-12 text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-100">
              <i className="fas fa-exclamation-circle text-5xl text-red-600"></i>
            </div>
            <h1 className="mb-4 text-4xl font-bold text-gray-900">支付失败</h1>
            <p className="mb-8 text-xl text-gray-600">
              很抱歉，您的支付未能成功完成
            </p>
            <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">
                <i className="fas fa-info-circle mr-2"></i>
                错误信息：{errorMessage}
              </p>
            </div>
          </div>

          {/* 订单信息卡片 */}
          {orderId && (
            <div className="mb-8 rounded-2xl bg-white p-8 shadow-lg">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">订单信息</h2>
                <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-800">
                  支付失败
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">订单号</span>
                      <span className="font-medium text-gray-900">
                        {orderId}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">创建时间</span>
                      <span className="font-medium text-gray-900">
                        {new Date().toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">支付方式</span>
                      <span className="font-medium text-gray-900">支付宝</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">订单状态</span>
                      <span className="font-medium text-red-600">支付失败</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">失败时间</span>
                      <span className="font-medium text-gray-900">
                        {new Date().toLocaleString('zh-CN')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 解决方案和建议 */}
          <div className="mb-8 rounded-2xl bg-white p-8 shadow-lg">
            <h3 className="mb-6 text-xl font-bold text-gray-900">
              <i className="fas fa-lightbulb mr-2 text-yellow-500"></i>
              可能的解决方案
            </h3>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-start">
                  <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                  <div>
                    <h4 className="font-medium text-gray-900">检查账户余额</h4>
                    <p className="text-sm text-gray-600">
                      确保您的支付宝账户有足够的余额
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                  <div>
                    <h4 className="font-medium text-gray-900">检查网络连接</h4>
                    <p className="text-sm text-gray-600">
                      确保网络连接稳定后重试
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                  <div>
                    <h4 className="font-medium text-gray-900">更换支付方式</h4>
                    <p className="text-sm text-gray-600">
                      尝试使用其他支付方式
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start">
                  <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                  <div>
                    <h4 className="font-medium text-gray-900">浏览器问题</h4>
                    <p className="text-sm text-gray-600">
                      清除浏览器缓存或更换浏览器
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                  <div>
                    <h4 className="font-medium text-gray-900">联系客服</h4>
                    <p className="text-sm text-gray-600">
                      如问题持续，请联系我们的客服团队
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <i className="fas fa-check-circle mr-3 mt-1 text-green-500"></i>
                  <div>
                    <h4 className="font-medium text-gray-900">稍后重试</h4>
                    <p className="text-sm text-gray-600">
                      等待一段时间后重新尝试支付
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center text-white">
            <h3 className="mb-4 text-2xl font-bold">重新尝试支付</h3>
            <p className="mb-6 text-white/90">
              您可以返回重新选择套餐并尝试支付
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <button
                onClick={handleRetryPayment}
                className="rounded-xl bg-white px-6 py-3 font-medium text-indigo-600 transition-colors hover:bg-gray-100"
              >
                <i className="fas fa-redo mr-2"></i>
                重新购买
              </button>
              <Link href="/">
                <button className="rounded-xl bg-white/20 px-6 py-3 font-medium text-white transition-colors hover:bg-white/30">
                  <i className="fas fa-home mr-2"></i>
                  返回首页
                </button>
              </Link>
            </div>
          </div>

          {/* 客服和帮助 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white p-6">
              <h4 className="mb-3 font-semibold text-gray-900">
                <i className="fas fa-headset mr-2 text-blue-500"></i>
                客服支持
              </h4>
              <p className="mb-4 text-sm text-gray-600">
                如果问题持续存在，我们的客服团队将为您提供帮助
              </p>
              <div className="space-y-2">
                <button className="w-full text-left text-sm font-medium text-blue-600 hover:text-blue-700">
                  <i className="fas fa-comments mr-2"></i>在线客服
                </button>
                <button className="w-full text-left text-sm font-medium text-blue-600 hover:text-blue-700">
                  <i className="fas fa-phone mr-2"></i>电话支持：400-123-4567
                </button>
                <button className="w-full text-left text-sm font-medium text-blue-600 hover:text-blue-700">
                  <i className="fas fa-envelope mr-2"></i>
                  邮箱：support@zhiying-ai.com
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6">
              <h4 className="mb-3 font-semibold text-gray-900">
                <i className="fas fa-question-circle mr-2 text-green-500"></i>
                常见问题
              </h4>
              <p className="mb-4 text-sm text-gray-600">
                查看常见的支付问题和解决方案
              </p>
              <div className="space-y-2">
                <button className="w-full text-left text-sm font-medium text-green-600 hover:text-green-700">
                  支付失败的常见原因 →
                </button>
                <button className="w-full text-left text-sm font-medium text-green-600 hover:text-green-700">
                  如何更换支付方式 →
                </button>
                <button className="w-full text-left text-sm font-medium text-green-600 hover:text-green-700">
                  退款政策说明 →
                </button>
              </div>
            </div>
          </div>

          {/* 自动跳转提示 */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              {countdown > 0 ? (
                <>
                  页面将在{' '}
                  <span className="font-bold text-indigo-600">{countdown}</span>{' '}
                  秒后自动跳转到定价页面
                </>
              ) : (
                '正在跳转到定价页面...'
              )}
            </p>
            <Link href="/pricing">
              <button className="gradient-bg hover-scale mt-4 rounded-lg px-6 py-2 font-medium text-white">
                立即重新购买
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

// 主组件，包装了 Suspense
export default function PaymentFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-red-600"></div>
        </div>
      }
    >
      <PaymentFailedContent />
    </Suspense>
  );
}
