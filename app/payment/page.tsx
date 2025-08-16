'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';

interface PlanData {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  billingType: 'monthly' | 'yearly';
  features: string[];
}

// 支付页面内容组件
function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('alipay');
  const [needInvoice, setNeedInvoice] = useState(false);
  const [invoiceType, setInvoiceType] = useState('personal');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [countdown, setCountdown] = useState({
    hours: 23,
    minutes: 59,
    seconds: 45,
  });

  // 从URL参数获取计划数据
  const planData: PlanData = {
    id: searchParams.get('planId') || 'professional',
    name: searchParams.get('planName') || '专业版会员',
    description:
      searchParams.get('planDescription') ||
      '每月500次使用 + 批量处理 + 20GB存储',
    monthlyPrice: parseInt(searchParams.get('monthlyPrice') || '99'),
    yearlyPrice: parseInt(searchParams.get('yearlyPrice') || '950'),
    billingType:
      (searchParams.get('billingType') as 'monthly' | 'yearly') || 'monthly',
    features: JSON.parse(
      searchParams.get('features') ||
        '["每月500次使用", "所有高级功能", "批量处理", "20GB云存储", "优先客服支持"]'
    ),
  };

  const currentPrice =
    planData.billingType === 'yearly'
      ? planData.yearlyPrice
      : planData.monthlyPrice;
  const finalPrice = currentPrice - discount;

  // 倒计时效果
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 应用优惠码
  const applyCoupon = () => {
    if (couponCode.toLowerCase() === 'new2024') {
      setDiscount(20);
    } else if (couponCode.toLowerCase() === 'vip50') {
      setDiscount(50);
    } else {
      alert('优惠码无效');
    }
  };

  // 处理支付
  const handlePayment = async () => {
    // 避免重复点击
    if (isPaymentLoading) return;

    setIsPaymentLoading(true);

    try {
      // 创建支付订单
      const response = await fetch('/api/alipay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planData: {
            ...planData,
            finalPrice,
          },
          userInfo: {
            // 这里可以添加用户信息
            userId: 'current_user_id',
            email: 'user@example.com',
          },
        }),
      });

      const result = await response.json();

      if (result.success) {
        // 跳转到支付宝支付页面
        window.location.href = result.data.payUrl;
      } else {
        alert('创建支付订单失败：' + result.message);
        setIsPaymentLoading(false);
      }
    } catch (error) {
      console.error('支付失败:', error);
      alert('支付失败，请重试');
      setIsPaymentLoading(false);
    }
  };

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
              <div className="text-sm text-gray-600">
                <i className="fas fa-shield-alt mr-1 text-green-500"></i>
                安全支付
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="pb-10 pt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* 支付步骤指示器 */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              <div className="flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">
                  1
                </div>
                <span className="ml-3 font-medium text-gray-900">确认订单</span>
              </div>
              <div className="mx-4 h-1 w-20 bg-indigo-600"></div>
              <div className="flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">
                  2
                </div>
                <span className="ml-3 font-medium text-gray-900">选择支付</span>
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

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* 左侧：支付信息 */}
            <div className="space-y-6 lg:col-span-2">
              {/* 订单信息 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-6 text-xl font-bold text-gray-900">
                  订单信息
                </h3>

                <div className="flex items-start justify-between rounded-xl bg-gray-50 p-4">
                  <div className="flex items-start">
                    <div className="gradient-bg mr-4 flex h-16 w-16 items-center justify-center rounded-xl text-white">
                      <i className="fas fa-crown text-2xl"></i>
                    </div>
                    <div>
                      <h4 className="mb-1 font-semibold text-gray-900">
                        {planData.name}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {planData.description}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        订阅周期：
                        {planData.billingType === 'yearly' ? '年付' : '月付'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="gradient-text text-2xl font-bold">
                      ¥{currentPrice}
                    </p>
                    <p className="text-sm text-gray-500">
                      /{planData.billingType === 'yearly' ? '年' : '月'}
                    </p>
                  </div>
                </div>

                {/* 优惠码 */}
                <div className="mt-6">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    优惠码
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 rounded-xl border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入优惠码"
                    />
                    <button
                      onClick={applyCoupon}
                      className="rounded-xl bg-gray-100 px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200"
                    >
                      应用
                    </button>
                  </div>
                  {discount > 0 && (
                    <p className="mt-2 text-sm text-green-600">
                      ✓ 优惠码已应用，减免 ¥{discount}
                    </p>
                  )}
                </div>
              </div>

              {/* 支付方式 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-6 text-xl font-bold text-gray-900">
                  选择支付方式
                </h3>

                <div className="space-y-4">
                  {/* 支付宝 */}
                  <div
                    onClick={() => setSelectedPaymentMethod('alipay')}
                    className={`payment-method flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all ${
                      selectedPaymentMethod === 'alipay'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPaymentMethod === 'alipay'}
                        onChange={() => setSelectedPaymentMethod('alipay')}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <label className="ml-3 flex cursor-pointer items-center">
                        <img
                          src="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
                          alt="支付宝"
                          className="mr-3 h-8"
                        />
                        <span className="font-medium text-gray-900">
                          支付宝
                        </span>
                      </label>
                    </div>
                    <span className="text-sm text-gray-500">推荐</span>
                  </div>

                  {/* 微信支付 */}
                  <div
                    onClick={() => setSelectedPaymentMethod('wechat')}
                    className={`payment-method flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all ${
                      selectedPaymentMethod === 'wechat'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPaymentMethod === 'wechat'}
                        onChange={() => setSelectedPaymentMethod('wechat')}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <label className="ml-3 flex cursor-pointer items-center">
                        <i className="fab fa-weixin mr-3 text-3xl text-green-500"></i>
                        <span className="font-medium text-gray-900">
                          微信支付
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* 银联 */}
                  <div
                    onClick={() => setSelectedPaymentMethod('unionpay')}
                    className={`payment-method flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all ${
                      selectedPaymentMethod === 'unionpay'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPaymentMethod === 'unionpay'}
                        onChange={() => setSelectedPaymentMethod('unionpay')}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <label className="ml-3 flex cursor-pointer items-center">
                        <div className="mr-3 flex h-8 w-12 items-center justify-center rounded bg-blue-600 text-xs font-bold text-white">
                          银联
                        </div>
                        <span className="font-medium text-gray-900">
                          银联支付
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Apple Pay */}
                  <div
                    onClick={() => setSelectedPaymentMethod('applepay')}
                    className={`payment-method flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all ${
                      selectedPaymentMethod === 'applepay'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPaymentMethod === 'applepay'}
                        onChange={() => setSelectedPaymentMethod('applepay')}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <label className="ml-3 flex cursor-pointer items-center">
                        <i className="fab fa-apple mr-3 text-3xl text-gray-800"></i>
                        <span className="font-medium text-gray-900">
                          Apple Pay
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* 发票信息 */}
              <div className="rounded-2xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">发票信息</h3>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={needInvoice}
                      onChange={(e) => setNeedInvoice(e.target.checked)}
                      className="h-4 w-4 rounded text-indigo-600"
                    />
                    <span className="ml-2 text-sm text-gray-600">需要发票</span>
                  </label>
                </div>

                {needInvoice && (
                  <div className="animate-[slideDown_0.3s_ease-out] space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setInvoiceType('personal')}
                        className={`rounded-lg border-2 px-4 py-2 font-medium transition-all ${
                          invoiceType === 'personal'
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                            : 'border-gray-300 text-gray-600 hover:border-indigo-300'
                        }`}
                      >
                        个人发票
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvoiceType('enterprise')}
                        className={`rounded-lg border-2 px-4 py-2 font-medium transition-all ${
                          invoiceType === 'enterprise'
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                            : 'border-gray-300 text-gray-600 hover:border-indigo-300'
                        }`}
                      >
                        企业发票
                      </button>
                    </div>

                    <input
                      type="text"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="发票抬头"
                    />

                    <input
                      type="email"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="接收邮箱"
                    />
                  </div>
                )}
              </div>

              {/* 服务协议 */}
              <div className="flex items-start">
                <input
                  type="checkbox"
                  defaultChecked
                  className="mt-0.5 h-4 w-4 rounded text-indigo-600"
                />
                <span className="ml-2 text-sm text-gray-600">
                  我已阅读并同意
                  <a href="#" className="text-indigo-600 hover:text-indigo-700">
                    《服务协议》
                  </a>
                  和
                  <a href="#" className="text-indigo-600 hover:text-indigo-700">
                    《自动续费协议》
                  </a>
                </span>
              </div>
            </div>

            {/* 右侧：订单汇总 */}
            <div className="space-y-6">
              {/* 订单汇总 */}
              <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-lg">
                <h3 className="mb-6 text-xl font-bold text-gray-900">
                  订单汇总
                </h3>

                <div className="mb-6 space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {planData.name}（
                      {planData.billingType === 'yearly' ? '年付' : '月付'}）
                    </span>
                    <span className="font-medium">¥{currentPrice}.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">优惠</span>
                    <span className="text-green-600">-¥{discount}.00</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold">应付金额</span>
                      <span className="gradient-text text-2xl font-bold">
                        ¥{finalPrice}.00
                      </span>
                    </div>
                  </div>
                </div>

                {/* 限时优惠提示 */}
                <div className="mb-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 p-4 text-white">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-medium">限时优惠</span>
                    <span className="text-sm">
                      还剩 {String(countdown.hours).padStart(2, '0')}:
                      {String(countdown.minutes).padStart(2, '0')}:
                      {String(countdown.seconds).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-sm text-white/90">
                    年付立享8折优惠，仅限今日！
                  </p>
                </div>

                {/* 立即支付按钮 */}
                <button
                  onClick={handlePayment}
                  disabled={isPaymentLoading}
                  className={`gradient-bg relative w-full overflow-hidden rounded-xl py-4 text-lg font-medium text-white shadow-xl transition-all ${
                    isPaymentLoading ? 'opacity-90' : 'hover-scale'
                  }`}
                >
                  {isPaymentLoading ? (
                    <>
                      <span className="inline-flex items-center">
                        <svg
                          className="-ml-1 mr-3 h-5 w-5 animate-spin text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        正在创建支付订单...
                      </span>
                    </>
                  ) : (
                    <>立即支付 ¥{finalPrice}.00</>
                  )}
                </button>

                {/* 安全保障 */}
                <div className="mt-6 space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <i className="fas fa-shield-alt mr-2 text-green-500"></i>
                    <span>支付安全加密保护</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <i className="fas fa-undo mr-2 text-blue-500"></i>
                    <span>7天无理由退款</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <i className="fas fa-headset mr-2 text-indigo-500"></i>
                    <span>7×24小时客服支持</span>
                  </div>
                </div>
              </div>

              {/* 支付帮助 */}
              <div className="rounded-xl bg-blue-50 p-4">
                <h4 className="mb-2 font-semibold text-gray-900">
                  <i className="fas fa-question-circle mr-2 text-blue-500"></i>
                  需要帮助？
                </h4>
                <p className="mb-3 text-sm text-gray-600">
                  如遇到支付问题，请联系客服
                </p>
                <div className="flex space-x-3">
                  <button className="flex-1 rounded-lg bg-white py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100">
                    <i className="fas fa-comments mr-1"></i>在线客服
                  </button>
                  <button className="flex-1 rounded-lg bg-white py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100">
                    <i className="fas fa-phone mr-1"></i>电话支持
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// 主组件，包装了 Suspense
export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-indigo-600"></div>
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
