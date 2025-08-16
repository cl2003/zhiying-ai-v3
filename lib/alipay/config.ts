// 支付宝配置
export const alipayConfig = {
  // 应用ID
  appId: '9021000146601945',

  // 应用私钥（PKCS#1格式，非Java语言）
  privateKey: `-----BEGIN RSA PRIVATE KEY-----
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
-----END RSA PRIVATE KEY-----`,

  // 支付宝公钥
  alipayPublicKey: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAlnYi+Qme/FehS2gYuiMsHWGBkWUAX3ELCIimhXVVNCbUYJzl/Jgl2ZMqlqFCnfeKSL2uPq4Kxdtq+Ytverhpuo92ZqAiFsx2dsZu1aLCSz5u22zo5XAS+JJgMW7gxxDLSjK7ZaZ4keKJvyV44OsFSqihi682MHrUJa4WWDOqDTvOuVATzKf3lI0CjXNtledwCndmWop14GllYu/SUwH+EtcylvU37NMfBCzBAab9sbzGt4vfW/ckVfWQDSVOx/N6IxlTJuAwzecvMd4QpNYkaAIaCM/SDkrHmXKBjE4azfu6M68DICGCMGQiu1WdTVd4nTJTwkPDMIxiEYopSHrwVwIDAQAB
-----END PUBLIC KEY-----`,

  // 支付宝网关地址
  gateway: 'https://openapi-sandbox.dl.alipaydev.com/gateway.do',

  // 签名类型
  signType: 'RSA2',

  // 字符编码
  charset: 'utf-8',

  // 版本
  version: '1.0',

  // 返回格式
  format: 'json',

  // 回调地址 (需要根据实际域名配置)
  notifyUrl:
    process.env.NODE_ENV === 'production'
      ? 'https://your-domain.com/api/alipay/notify'
      : 'http://localhost:3000/api/alipay/notify',

  // 同步回调地址
  returnUrl:
    process.env.NODE_ENV === 'production'
      ? 'https://your-domain.com/payment-success'
      : 'http://localhost:3000/payment-success',
};

export default alipayConfig;
