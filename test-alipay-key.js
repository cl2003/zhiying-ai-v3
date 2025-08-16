const NodeRSA = require('node-rsa');

// 测试私钥
const privateKeyPem = `-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEAyD+iKLbK3v91Y8wQq42dXItaCDuse8tTbREsjBiocJZgh2y7
UvJL9erVggvy/PwTdEzIvDRtNPzx9mzGom7K1WI1YxvhymACXclwLutTR6Kkuk8v
swOPrP22Qp8JKL8uEglPIhSFo1PwabKqXcav9f6zSASvXBm/B1HI8Iop7JVsQ5Ih
nJclpYZj2JKFhAoAqqLc9KUZrfs6qkPGeHIBUh5Z71mhQ9WfazCu6N7130j8ygoc
1O9P/OA6z6awWyKYIyLD2YlO+pBjTW7fJpCH1mBAJrnZxPANn6xuqgPUNDnIB7AQ
R54qi96zb4ZO65F6H/Ln2ZfOrSFx7Y8NiOo5hQIDAQABAoIBAAcgHIkOWBGvTWIL
tNwl4d+VJdL9LJoLFiDfZ5JknjnDYBPxjojZDlLl1EsYWcEexyJwSQRJaUllZsa6
ACdvgdAt+nBYYaRt3iewL0m8He6CnxHyF2RrUAV70ax1NEI660zBAAvaZxb0ua1J
Kj7D/ybltUNuxz6ju+RqyJemku9UIbOjoaMlK4B/ek1gu/qflJpMqt5Qi9jyCCBV
hq4dClwKdiIyItrCUUnvjVthSI45HabihGyPi/9f2RIBeGB3h+6+KqCnaxrD/bbw
56XaT4xsWKMXgr41+UwYTsHTTi2PbttIpjSBk6PldNu1JnqD3Dpt0ss1Lzpm5Ul7
Aj3l01ECgYEA6IDu6aBEsfwwl2kivBwRjXO8T/2S9sSVvHCe/uQ8Djc0LItXsGh/
LoMMtuSHG0h1NBxRZ1nPQLXcQ8zpU9aFtS7WKWLskhgiHmcoqrS8AOzRrQtZZdiw
ns+kEhcegZ8uLBiVy22fTETSmRKZ1immZ56cXJ92O9XYK/G9CcdfsN8CgYEA3Hw7
419AmM10Oo64FzLjBMq9ldvpD93F+qwRyV/80EwBNhnEyh30E1lWizxCWDpuXRjY
Zorvsk4O5M3EkI8pW3WbDaOdpH5p00mqCYxmmJ2aUGyYdQ0aKaVDU/8hCnk0ZoDw
1FAjvL5dQVDY6TS1My/guomcshAjGujoACTFrhsCgYAmXyEO7aRou3ZJhtB0uy0q
ay9pBDB9CXSs5OlYp9JBhlrV/yk5tAVJZ9dxV8X0esDdGM9Wfzv1Mg5oIilf7Mek
X1Z4/hqNAe6flebgRXPBs1PnezgF1v1POHWbhrVCL0Mvg98086KWs8UN/kPlVHpi
H4suviKFPYWvuvW352+jgQKBgQDAWmYJBDWf2UY4PACgxJVHvfROBC+81tb8zRcr
XuF5e4VnBG4pgp5ILx2QlT6wKDHWaHGKbFWXcgAOXvHIyAzlrKFb8cz7EAoU+eQt
Nl7fcEeLOGJ9Y7Pad0JYynCx6XHspzrzjwLOjClhbT3/nisi//cH5jxdIDTwKhcU
4P/Q1wKBgQC+FttavqxxR4k1tAXqw6F3qn3cTsz5tF7x1h5R/j2Er0q2ZIfBqUhi
3SuNmkfF/oFCZG8HjWM1xcSOrueTR646sj2u3xpYiWPU0M5Xg2CM1PD+fyNoLDC8
REGlrxUkBj0lyBeNwC8jGRHlqv8/kGDOYavpJGjxZf7jpF/Td+owTQ==
-----END RSA PRIVATE KEY-----`;

// 测试签名参数
const testParams = {
  app_id: '9021000146601945',
  method: 'alipay.trade.page.pay',
  charset: 'utf-8',
  sign_type: 'RSA2',
  timestamp: '2025-08-14 13:43:19',
  version: '1.0',
  notify_url: 'http://localhost:3000/api/alipay/notify',
  return_url: 'http://localhost:3000/payment-success',
  biz_content:
    '{"out_trade_no":"AI_1755150199806_o7yclbz2z","total_amount":"99","subject":"智影AI助手 - 专业版会员","body":"订阅专业版会员，月付套餐","product_code":"FAST_INSTANT_TRADE_PAY"}',
};

try {
  // 生成签名字符串
  const signString = Object.keys(testParams)
    .sort()
    .map((key) => `${key}=${testParams[key]}`)
    .join('&');

  console.log('签名字符串:', signString);

  // 尝试使用私钥签名
  const key = new NodeRSA();
  key.importKey(privateKeyPem, 'pkcs1-private-pem');
  key.setOptions({ signingScheme: 'pkcs1-sha256' });

  const signature = key.sign(signString, 'base64');
  console.log('生成的签名:', signature);

  console.log('私钥测试成功！');
} catch (error) {
  console.error('私钥测试失败:', error.message);
}
