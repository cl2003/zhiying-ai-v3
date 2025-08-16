import NodeRSA from 'node-rsa';
import crypto from 'crypto';
import { alipayConfig } from './config';

// 支付宝工具类
export class AlipayUtils {
  /**
   * 生成签名
   */
  static sign(params: Record<string, any>): string {
    // 过滤空值和签名参数
    const filteredParams = Object.keys(params)
      .filter(
        (key) => params[key] !== '' && params[key] != null && key !== 'sign'
      )
      .sort()
      .reduce((obj: Record<string, any>, key) => {
        obj[key] = params[key];
        return obj;
      }, {});

    // 构建签名字符串
    const signString = Object.keys(filteredParams)
      .map((key) => `${key}=${filteredParams[key]}`)
      .join('&');

    // 使用node-rsa进行签名
    const key = new NodeRSA();
    key.importKey(alipayConfig.privateKey, 'pkcs1-private-pem');
    key.setOptions({ signingScheme: 'pkcs1-sha256' });

    return key.sign(signString, 'base64');
  }

  /**
   * 验证签名
   */
  static verify(params: Record<string, any>, signature: string): boolean {
    try {
      // 过滤空值和签名参数
      const filteredParams = Object.keys(params)
        .filter(
          (key) =>
            params[key] !== '' &&
            params[key] != null &&
            key !== 'sign' &&
            key !== 'sign_type'
        )
        .sort()
        .reduce((obj: Record<string, any>, key) => {
          obj[key] = params[key];
          return obj;
        }, {});

      // 构建签名字符串
      const signString = Object.keys(filteredParams)
        .map((key) => `${key}=${filteredParams[key]}`)
        .join('&');

      // 使用node-rsa验证签名
      const key = new NodeRSA();
      key.importKey(alipayConfig.alipayPublicKey, 'pkcs8-public-pem');
      key.setOptions({ signingScheme: 'pkcs1-sha256' });

      return key.verify(
        Buffer.from(signString, 'utf8'),
        signature,
        'utf8',
        'base64'
      );
    } catch (error) {
      console.error('验证签名失败:', error);
      return false;
    }
  }

  /**
   * 构建支付参数
   */
  static buildPayParams(orderData: {
    outTradeNo: string;
    totalAmount: string;
    subject: string;
    body?: string;
  }) {
    const bizContent = {
      out_trade_no: orderData.outTradeNo,
      total_amount: orderData.totalAmount,
      subject: orderData.subject,
      body: orderData.body || orderData.subject,
      product_code: 'FAST_INSTANT_TRADE_PAY',
    };

    const params = {
      app_id: alipayConfig.appId,
      method: 'alipay.trade.page.pay',
      charset: alipayConfig.charset,
      sign_type: alipayConfig.signType,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      version: alipayConfig.version,
      notify_url: alipayConfig.notifyUrl,
      return_url: alipayConfig.returnUrl,
      biz_content: JSON.stringify(bizContent),
    };

    // 生成签名
    const sign = this.sign(params);

    return {
      ...params,
      sign,
    };
  }

  /**
   * 构建支付URL
   */
  static buildPayUrl(orderData: {
    outTradeNo: string;
    totalAmount: string;
    subject: string;
    body?: string;
  }): string {
    const params = this.buildPayParams(orderData);

    // 构建URL参数
    const paramString = Object.keys(params)
      .map((key) => `${key}=${encodeURIComponent((params as any)[key])}`)
      .join('&');

    return `${alipayConfig.gateway}?${paramString}`;
  }

  /**
   * 查询订单状态
   */
  static buildQueryParams(outTradeNo: string) {
    const bizContent = {
      out_trade_no: outTradeNo,
    };

    const params = {
      app_id: alipayConfig.appId,
      method: 'alipay.trade.query',
      charset: alipayConfig.charset,
      sign_type: alipayConfig.signType,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      version: alipayConfig.version,
      biz_content: JSON.stringify(bizContent),
    };

    // 生成签名
    const sign = this.sign(params);

    return {
      ...params,
      sign,
    };
  }
}

export default AlipayUtils;
