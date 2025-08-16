import { NextRequest, NextResponse } from 'next/server';
import { AlipayUtils } from '@/lib/alipay/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planData, userInfo } = body;

    // 生成唯一订单号
    const outTradeNo = `AI_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 构建订单数据
    const orderData = {
      outTradeNo,
      totalAmount: planData.finalPrice.toString(),
      subject: `智影AI助手 - ${planData.name}`,
      body: `订阅${planData.name}，${planData.billingType === 'yearly' ? '年付' : '月付'}套餐`,
    };

    // 生成支付URL
    const payUrl = AlipayUtils.buildPayUrl(orderData);

    // 这里可以将订单信息保存到数据库
    // await saveOrderToDatabase({
    //   outTradeNo,
    //   planData,
    //   userInfo,
    //   status: 'pending',
    //   createdAt: new Date(),
    // });

    return NextResponse.json({
      success: true,
      data: {
        payUrl,
        outTradeNo,
        orderData,
      },
    });
  } catch (error) {
    console.error('创建支付订单失败:', error);
    return NextResponse.json(
      {
        success: false,
        message: '创建支付订单失败',
        error: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
