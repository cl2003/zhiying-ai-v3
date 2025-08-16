import { NextRequest, NextResponse } from 'next/server';
import { AlipayUtils } from '@/lib/alipay/utils';

export async function POST(request: NextRequest) {
  try {
    const { outTradeNo } = await request.json();

    if (!outTradeNo) {
      return NextResponse.json(
        { success: false, message: '订单号不能为空' },
        { status: 400 }
      );
    }

    // 构建查询参数
    const queryParams = AlipayUtils.buildQueryParams(outTradeNo);

    // 构建查询URL参数
    const paramString = Object.keys(queryParams)
      .map((key) => `${key}=${encodeURIComponent((queryParams as any)[key])}`)
      .join('&');

    // 发起查询请求
    const response = await fetch(
      `https://openapi-sandbox.dl.alipaydev.com/gateway.do?${paramString}`
    );
    const result = await response.text();

    // 解析响应
    let parsedResult;
    try {
      parsedResult = JSON.parse(result);
    } catch (e) {
      console.error('解析支付宝响应失败:', result);
      return NextResponse.json(
        { success: false, message: '查询订单状态失败' },
        { status: 500 }
      );
    }

    const queryResponse = parsedResult.alipay_trade_query_response;

    if (queryResponse.code === '10000') {
      // 查询成功
      const { trade_status, total_amount, trade_no } = queryResponse;

      return NextResponse.json({
        success: true,
        data: {
          outTradeNo,
          tradeNo: trade_no,
          tradeStatus: trade_status,
          totalAmount: total_amount,
          isPaid:
            trade_status === 'TRADE_SUCCESS' ||
            trade_status === 'TRADE_FINISHED',
        },
      });
    } else {
      // 查询失败
      return NextResponse.json({
        success: false,
        message: queryResponse.msg || '查询订单状态失败',
        code: queryResponse.code,
      });
    }
  } catch (error) {
    console.error('查询订单状态失败:', error);
    return NextResponse.json(
      {
        success: false,
        message: '查询订单状态失败',
        error: error instanceof Error ? error.message : '未知错误',
      },
      { status: 500 }
    );
  }
}
