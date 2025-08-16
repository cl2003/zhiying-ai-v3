'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';

// 支付成功页面内容组件
function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [countdown, setCountdown] = useState(20);
  const [orderData, setOrderData] = useState<any>(null);

  const orderId =
    searchParams.get('orderId') || searchParams.get('out_trade_no') || '';
  const tradeNo = searchParams.get('trade_no') || '';
  const totalAmount = searchParams.get('total_amount') || '';
  const tradeStatus = searchParams.get('trade_status') || '';
  const subject = searchParams.get('subject') || '';
  const billingType = searchParams.get('billingType') || '';

  // 从订单号中解析订单信息
  useEffect(() => {
    if (orderId) {
      // 模拟从后端获取订单详情，这里可以替换为实际的API调用
      const fetchOrderData = () => {
        // 从订单ID中提取时间戳
        const timestamp = orderId.includes('AI_')
          ? parseInt(orderId.split('_')[1])
          : Date.now();

        // 根据订单ID和subject推断套餐信息（实际应该从数据库获取）
        let planInfo = {
          name: '专业版会员',
          billingType: '月付',
          features: [
            '每月500次使用',
            '所有高级功能',
            '批量处理（10个）',
            '20GB云存储',
            '优先客服支持',
          ],
          amount: totalAmount || '99.00',
        };

        // 优先从subject中解析周期信息，因为它包含在订单创建时的body信息中
        let determinedBillingType = '月付';
        if (subject) {
          if (subject.includes('年付') || subject.includes('yearly')) {
            determinedBillingType = '年付';
          } else if (subject.includes('月付') || subject.includes('monthly')) {
            determinedBillingType = '月付';
          }
        }

        // 如果有URL参数中的billingType，使用它
        if (billingType) {
          determinedBillingType = billingType === 'yearly' ? '年付' : '月付';
        }

        if (subject) {
          if (subject.includes('基础版')) {
            planInfo = {
              name: '基础版会员',
              billingType: determinedBillingType,
              features: [
                '每月100次使用',
                '所有基础功能',
                '高速处理',
                '5GB云存储',
              ],
              amount:
                totalAmount ||
                (determinedBillingType === '年付' ? '278.00' : '29.00'),
            };
          } else if (subject.includes('企业版')) {
            planInfo = {
              name: '企业版会员',
              billingType: determinedBillingType,
              features: [
                '无限次使用',
                '所有功能解锁',
                '批量处理（无限）',
                '100GB云存储',
                'API接口 + 专属客服',
              ],
              amount:
                totalAmount ||
                (determinedBillingType === '年付' ? '3830.00' : '399.00'),
            };
          } else {
            // 默认专业版
            planInfo = {
              name: '专业版会员',
              billingType: determinedBillingType,
              features: [
                '每月500次使用',
                '所有高级功能',
                '批量处理（10个）',
                '20GB云存储',
                '优先客服支持',
              ],
              amount:
                totalAmount ||
                (determinedBillingType === '年付' ? '950.00' : '99.00'),
            };
          }
        } else {
          // 没有subject信息时，设置正确的周期
          planInfo.billingType = determinedBillingType;
        }

        setOrderData({
          outTradeNo: orderId,
          tradeNo: tradeNo,
          amount: planInfo.amount,
          subject: subject || `智影AI助手 - ${planInfo.name}`,
          planName: planInfo.name,
          billingType: planInfo.billingType,
          features: planInfo.features,
          createdAt: new Date(timestamp),
          paidAt: new Date(),
          status: tradeStatus || 'TRADE_SUCCESS',
          paymentMethod: '支付宝',
        });
      };

      fetchOrderData();
    }
  }, [orderId, tradeNo, totalAmount, tradeStatus, subject, billingType]);

  // 倒计时自动跳转
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          router.push('/profile');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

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
                href="/profile"
                className="text-gray-600 hover:text-indigo-600"
              >
                个人中心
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
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 font-semibold text-white">
                  <i className="fas fa-check"></i>
                </div>
                <span className="ml-3 font-medium text-gray-900">选择支付</span>
              </div>
              <div className="mx-4 h-1 w-20 bg-green-600"></div>
              <div className="flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 font-semibold text-white">
                  <i className="fas fa-check"></i>
                </div>
                <span className="ml-3 font-medium text-green-600">
                  支付成功
                </span>
              </div>
            </div>
          </div>

          {/* 成功消息 */}
          <div className="mb-12 text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 animate-bounce items-center justify-center rounded-full bg-green-100">
              <i className="fas fa-check-circle text-5xl text-green-600"></i>
            </div>
            <h1 className="mb-4 text-4xl font-bold text-gray-900">
              支付成功！
            </h1>
            <p className="mb-8 text-xl text-gray-600">
              恭喜您成功升级到专业版会员，现在可以享受更多高级功能
            </p>
          </div>

          {/* 订单详情卡片 */}
          {orderData ? (
            <div className="mb-8 rounded-2xl bg-white p-8 shadow-lg">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">订单详情</h2>
                <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                  {orderData.status === 'TRADE_SUCCESS' ? '支付成功' : '已完成'}
                </span>
              </div>

              <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">订单号</span>
                      <span className="font-medium text-gray-900">
                        {orderData.outTradeNo}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">支付宝交易号</span>
                      <span className="font-medium text-gray-900">
                        {orderData.tradeNo || '已获取'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">创建时间</span>
                      <span className="font-medium text-gray-900">
                        {orderData.createdAt.toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">支付时间</span>
                      <span className="font-medium text-gray-900">
                        {orderData.paidAt.toLocaleString('zh-CN')}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">会员类型</span>
                      <span className="font-medium text-gray-900">
                        {orderData.planName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">订阅周期</span>
                      <span className="font-medium text-gray-900">
                        {orderData.billingType}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">支付方式</span>
                      <span className="font-medium text-gray-900">
                        {orderData.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">支付金额</span>
                      <span className="text-lg font-medium text-green-600">
                        ¥{orderData.amount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="mb-3 font-semibold text-gray-900">
                  已激活的功能
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {orderData.features.map((feature: string, index: number) => (
                    <div key={index} className="flex items-center">
                      <i className="fas fa-check mr-2 text-green-500"></i>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                  <div className="flex items-center">
                    <i className="fas fa-check mr-2 text-green-500"></i>
                    <span className="text-gray-700">无水印下载</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-8 rounded-2xl bg-white p-8 shadow-lg">
              <div className="flex items-center justify-center">
                <div className="mr-3 h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600"></div>
                <span className="text-gray-600">正在加载订单信息...</span>
              </div>
            </div>
          )}

          {/* 下一步操作 */}
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center text-white">
            <h3 className="mb-4 text-2xl font-bold">开始体验专业版功能</h3>
            <p className="mb-6 text-white/90">
              您的专业版会员已激活，现在可以开始使用所有高级功能了
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/ai-edit">
                <button className="rounded-xl bg-white px-6 py-3 font-medium text-indigo-600 transition-colors hover:bg-gray-100">
                  <i className="fas fa-edit mr-2"></i>
                  开始AI编辑
                </button>
              </Link>
              <Link href="/watermark">
                <button className="rounded-xl bg-white/20 px-6 py-3 font-medium text-white transition-colors hover:bg-white/30">
                  <i className="fas fa-magic mr-2"></i>
                  去除水印
                </button>
              </Link>
              <Link href="/translate">
                <button className="rounded-xl bg-white/20 px-6 py-3 font-medium text-white transition-colors hover:bg-white/30">
                  <i className="fas fa-language mr-2"></i>
                  图片翻译
                </button>
              </Link>
            </div>
          </div>

          {/* 发票和客服信息 */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white p-6">
              <h4 className="mb-3 font-semibold text-gray-900">
                <i className="fas fa-receipt mr-2 text-blue-500"></i>
                电子发票
              </h4>
              <p className="mb-4 text-sm text-gray-600">
                发票将在24小时内发送到您的邮箱
              </p>
              <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                查看发票详情 →
              </button>
            </div>

            <div className="rounded-xl bg-white p-6">
              <h4 className="mb-3 font-semibold text-gray-900">
                <i className="fas fa-headset mr-2 text-green-500"></i>
                客服支持
              </h4>
              <p className="mb-4 text-sm text-gray-600">
                如有任何问题，我们的专业客服团队随时为您服务
              </p>
              <button className="text-sm font-medium text-green-600 hover:text-green-700">
                联系客服 →
              </button>
            </div>
          </div>

          {/* 自动跳转提示 */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              {countdown > 0 ? (
                <>
                  页面将在{' '}
                  <span className="font-bold text-indigo-600">{countdown}</span>{' '}
                  秒后自动跳转到个人中心
                </>
              ) : (
                '正在跳转到个人中心...'
              )}
            </p>
            <Link href="/profile">
              <button className="gradient-bg hover-scale mt-4 rounded-lg px-6 py-2 font-medium text-white">
                立即前往个人中心
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

// 主组件，包装了 Suspense
export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-green-600"></div>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
