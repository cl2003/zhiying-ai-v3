const AlipaySdk = require('alipay-sdk').default;
const AlipayFormData = require('alipay-sdk/lib/form').default;

// 从环境变量读取配置
require('dotenv').config({ path: '.env.local' });

const alipaySdk = new AlipaySdk({
  appId: process.env.ALIPAY_APP_ID,
  privateKey: process.env.ALIPAY_PRIVATE_KEY,
  alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY,
  gateway: process.env.ALIPAY_GATEWAY,
  signType: 'RSA2',
  charset: 'utf-8',
  version: '1.0',
  encryptKey: process.env.ALIPAY_AES_KEY, // AES加密密钥
});

async function testAlipayConfig() {
  console.log('🔧 测试支付宝网页支付配置...\n');

  // 检查环境变量
  console.log('📋 环境变量检查:');
  console.log(
    `APPID: ${process.env.ALIPAY_APP_ID ? '✅ 已配置' : '❌ 未配置'}`
  );
  console.log(
    `私钥: ${process.env.ALIPAY_PRIVATE_KEY ? '✅ 已配置' : '❌ 未配置'}`
  );
  console.log(
    `公钥: ${process.env.ALIPAY_PUBLIC_KEY ? '✅ 已配置' : '❌ 未配置'}`
  );
  console.log(
    `网关: ${process.env.ALIPAY_GATEWAY ? '✅ 已配置' : '❌ 未配置'}\n`
  );

  try {
    // 测试网页支付
    const result = await alipaySdk.pageExec('alipay.trade.page.pay', {
      bizContent: {
        outTradeNo: `TEST${Date.now()}`,
        productCode: 'FAST_INSTANT_TRADE_PAY',
        totalAmount: '0.01',
        subject: '测试订单',
        body: '智影AI助手 - 测试订单',
        timeoutExpress: '30m',
      },
      returnUrl: 'http://localhost:3000/payment/callback',
      notifyUrl: 'http://localhost:3000/api/payment/notify',
    });

    console.log('🎉 支付宝网页支付配置测试成功！');
    console.log('📝 返回结果:');
    console.log('支付URL已生成，长度:', result.length);
    console.log('URL预览:', result.substring(0, 100) + '...');

    console.log('\n✅ 可以开始测试网页支付功能了！');
    console.log('💡 提示: 将生成的URL在浏览器中打开即可测试支付');
  } catch (error) {
    console.error('❌ 支付宝配置测试失败:');
    console.error('错误详情:', error);

    if (error.response) {
      console.error('响应数据:', error.response);
    }

    if (error.message && error.message.includes('invalid-signature')) {
      console.log('\n💡 可能的解决方案:');
      console.log('1. 检查应用私钥是否正确');
      console.log('2. 检查支付宝公钥是否正确');
      console.log('3. 确认密钥格式是否正确（不包含头尾标识）');
    } else if (error.message && error.message.includes('40004')) {
      console.log('\n💡 可能的解决方案:');
      console.log('1. 确认已在沙箱环境添加"电脑网站支付"功能');
      console.log('2. 检查APPID是否正确');
    }
  }
}

testAlipayConfig();
