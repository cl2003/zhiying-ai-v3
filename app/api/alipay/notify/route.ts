import { NextRequest, NextResponse } from 'next/server';
import { AlipayUtils } from '@/lib/alipay/utils';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const params: Record<string, any> = {};

    // 将formData转换为对象
    for (const [key, value] of formData.entries()) {
      params[key] = value;
    }

    console.log('支付宝回调参数:', params);

    // 验证签名
    const { sign, ...verifyParams } = params;
    const isValid = AlipayUtils.verify(verifyParams, sign);

    if (!isValid) {
      console.error('支付宝回调签名验证失败');
      return new Response('fail');
    }

    // 获取订单信息
    const {
      out_trade_no,
      trade_no,
      trade_status,
      total_amount,
      subject,
      gmt_payment,
    } = params;

    // 处理支付结果
    if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
      // 支付成功，更新订单状态
      console.log('支付成功:', {
        outTradeNo: out_trade_no,
        tradeNo: trade_no,
        amount: total_amount,
        subject,
        paymentTime: gmt_payment,
      });

      // 这里应该更新数据库中的订单状态
      // await updateOrderStatus(out_trade_no, 'paid', {
      //   tradeNo: trade_no,
      //   amount: total_amount,
      //   paidAt: new Date(gmt_payment || new Date()),
      //   subject,
      // });

      // 这里可以添加业务逻辑，比如激活会员等
      // await activateMembership(out_trade_no, {
      //   planName: subject?.includes('专业版') ? '专业版' :
      //            subject?.includes('基础版') ? '基础版' :
      //            subject?.includes('企业版') ? '企业版' : '专业版',
      //   billingType: subject?.includes('年付') ? '年付' : '月付',
      //   amount: total_amount,
      // });

      return new Response('success');
    } else {
      console.log('支付状态:', trade_status, '订单号:', out_trade_no);
      return new Response('success');
    }
  } catch (error) {
    console.error('处理支付宝回调失败:', error);
    return new Response('fail');
  }
}

// 支持GET请求用于同步回调
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params: Record<string, any> = {};

    // 将searchParams转换为对象
    searchParams.forEach((value, key) => {
      params[key] = value;
    });

    console.log('支付宝同步回调参数:', params);

    // 验证签名
    const { sign, ...verifyParams } = params;
    const isValid = AlipayUtils.verify(verifyParams, sign);

    if (!isValid) {
      console.error('支付宝同步回调签名验证失败');
      return NextResponse.redirect(new URL('/payment-failed', request.url));
    }

    const { out_trade_no, trade_status, trade_no, total_amount, subject } =
      params;

    if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
      // 支付成功，重定向到成功页面，携带完整的订单信息
      const successUrl = new URL('/payment-success', request.url);
      successUrl.searchParams.set('orderId', out_trade_no);
      if (trade_no) {
        successUrl.searchParams.set('trade_no', trade_no);
      }
      if (total_amount) {
        successUrl.searchParams.set('total_amount', total_amount);
      }
      successUrl.searchParams.set('trade_status', trade_status);
      if (subject) {
        successUrl.searchParams.set('subject', subject);
      }

      return NextResponse.redirect(successUrl);
    } else {
      // 支付失败或其他状态
      const failedUrl = new URL('/payment-failed', request.url);
      failedUrl.searchParams.set('orderId', out_trade_no);
      failedUrl.searchParams.set('message', `支付状态：${trade_status}`);

      return NextResponse.redirect(failedUrl);
    }
  } catch (error) {
    console.error('处理支付宝同步回调失败:', error);
    return NextResponse.redirect(new URL('/payment-failed', request.url));
  }
}
