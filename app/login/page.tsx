'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const { login, register } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 特殊账号处理
      if (
        (email === '18707269200' || phone === '18707269200') &&
        password === 'admin123'
      ) {
        // 模拟登录成功
        setTimeout(() => {
          router.push('/profile');
        }, 1000);
        return;
      }

      // 通过邮箱或手机号登录
      const identifier = email || phone;
      await login(identifier, password);
      router.push('/profile');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '登录失败，请检查账号和密码'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!agreeTerms) {
      setError('请阅读并同意用户服务协议和隐私政策');
      return;
    }

    setLoading(true);
    try {
      await register(phone, password);
      router.push('/profile');
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gradient-bg flex min-h-screen items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-80 w-80 rounded-full bg-purple-500 opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500 opacity-20 blur-3xl"></div>
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 transform rounded-full bg-indigo-500 opacity-10 blur-3xl"></div>
      </div>

      {/* 主容器 */}
      <div className="relative flex w-full max-w-6xl flex-col items-center gap-12 lg:flex-row">
        {/* 左侧：品牌介绍 */}
        <div className="flex-1 text-center text-white lg:text-left">
          <div className="mb-8">
            <div className="mb-6 inline-flex items-center">
              <i className="fas fa-magic mr-4 text-5xl"></i>
              <h1 className="text-4xl font-bold">智影AI助手</h1>
            </div>
            <p className="mb-8 text-xl text-white/90">专业的AI图像处理平台</p>
          </div>

          {/* 功能特点 */}
          <div className="mb-8 grid grid-cols-2 gap-6">
            <div className="flex items-start">
              <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <i className="fas fa-language text-xl"></i>
              </div>
              <div>
                <h3 className="mb-1 font-semibold">AI智能翻译</h3>
                <p className="text-sm text-white/80">150+语言，保持原格式</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <i className="fas fa-eraser text-xl"></i>
              </div>
              <div>
                <h3 className="mb-1 font-semibold">AI去水印</h3>
                <p className="text-sm text-white/80">智能识别，自然修复</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <i className="fas fa-edit text-xl"></i>
              </div>
              <div>
                <h3 className="mb-1 font-semibold">AI文字编辑</h3>
                <p className="text-sm text-white/80">字体匹配，效果自然</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <i className="fas fa-wand-magic-sparkles text-xl"></i>
              </div>
              <div>
                <h3 className="mb-1 font-semibold">AI图像处理</h3>
                <p className="text-sm text-white/80">专业P图，一键美化</p>
              </div>
            </div>
          </div>

          {/* 用户评价 */}
          <div className="rounded-2xl bg-white/10 p-6 backdrop-blur">
            <div className="mb-3 flex items-center">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop"
                alt="用户头像"
                className="mr-3 h-10 w-10 rounded-full"
              />
              <div>
                <p className="font-semibold">Sarah Chen</p>
                <div className="flex text-sm text-yellow-400">
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                </div>
              </div>
            </div>
            <p className="text-white/90">
              "智影AI助手让我的工作效率提升了300%！翻译功能太强大了，完美保持格式。"
            </p>
          </div>
        </div>

        {/* 右侧：登录注册表单 */}
        <div className="w-full lg:w-[480px]">
          <div className="glass-effect rounded-3xl p-8 shadow-2xl">
            {/* 标签切换 */}
            <div className="mb-8 flex">
              <button
                onClick={() => setIsLogin(true)}
                className={`border-b-3 flex-1 pb-3 text-lg font-semibold transition-all ${
                  isLogin
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500'
                }`}
              >
                登录
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`border-b-3 flex-1 pb-3 text-lg font-semibold transition-all ${
                  !isLogin
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500'
                }`}
              >
                注册
              </button>
            </div>

            {isLogin ? (
              /* 登录表单 */
              <form className="space-y-6" onSubmit={handleLogin}>
                {error && (
                  <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                    <i className="fas fa-exclamation-circle mr-2"></i>
                    {error}
                  </div>
                )}

                {/* 手机号/邮箱 */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    手机号/邮箱
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <i className="fas fa-user text-gray-400"></i>
                    </div>
                    <input
                      type="text"
                      className="input-focus w-full rounded-xl border border-gray-300 py-3 pl-10 pr-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入手机号或邮箱"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setPhone(''); // 清除另一个字段
                      }}
                      required
                    />
                  </div>
                </div>

                {/* 密码 */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    密码
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <i className="fas fa-lock text-gray-400"></i>
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="input-focus w-full rounded-xl border border-gray-300 py-3 pl-10 pr-10 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入密码"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3"
                    >
                      <i
                        className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-gray-400 hover:text-gray-600`}
                      ></i>
                    </button>
                  </div>
                </div>

                {/* 记住我 & 忘记密码 */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="ml-2 text-sm text-gray-600">记住我</span>
                  </label>
                  <Link
                    href="#"
                    className="text-sm text-indigo-600 hover:text-indigo-700"
                  >
                    忘记密码？
                  </Link>
                </div>

                {/* 登录按钮 */}
                <button
                  type="submit"
                  className={`gradient-bg hover-scale w-full rounded-xl py-3 font-medium text-white shadow-lg ${loading ? 'opacity-70' : ''}`}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <i className="fas fa-spinner fa-spin mr-2"></i> 登录中...
                    </span>
                  ) : (
                    '登录'
                  )}
                </button>

                {/* 快捷登录 */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-4 text-gray-500">
                      快捷登录
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <button
                    type="button"
                    className="flex items-center justify-center rounded-xl border border-gray-300 py-3 transition-colors hover:bg-gray-50"
                  >
                    <i className="fab fa-weixin text-xl text-green-500"></i>
                  </button>
                  <button
                    type="button"
                    className="flex items-center justify-center rounded-xl border border-gray-300 py-3 transition-colors hover:bg-gray-50"
                  >
                    <i className="fab fa-qq text-xl text-blue-500"></i>
                  </button>
                  <button
                    type="button"
                    className="flex items-center justify-center rounded-xl border border-gray-300 py-3 transition-colors hover:bg-gray-50"
                  >
                    <i className="fab fa-apple text-xl text-gray-800"></i>
                  </button>
                </div>
              </form>
            ) : (
              /* 注册表单 */
              <form className="space-y-6" onSubmit={handleRegister}>
                {error && (
                  <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                    <i className="fas fa-exclamation-circle mr-2"></i>
                    {error}
                  </div>
                )}

                {/* 手机号 */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    手机号
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <i className="fas fa-phone text-gray-400"></i>
                    </div>
                    <input
                      type="tel"
                      className="input-focus w-full rounded-xl border border-gray-300 py-3 pl-10 pr-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入手机号"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* 验证码 */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    验证码
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      className="input-focus flex-1 rounded-xl border border-gray-300 px-3 py-3 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请输入验证码"
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value)}
                    />
                    <button
                      type="button"
                      className="rounded-xl bg-indigo-100 px-6 py-3 font-medium text-indigo-600 transition-colors hover:bg-indigo-200"
                      onClick={() => alert('验证码已发送')}
                    >
                      获取验证码
                    </button>
                  </div>
                </div>

                {/* 密码 */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    设置密码
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <i className="fas fa-lock text-gray-400"></i>
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="input-focus w-full rounded-xl border border-gray-300 py-3 pl-10 pr-10 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                      placeholder="请设置6-20位密码"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      maxLength={20}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3"
                    >
                      <i
                        className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-gray-400 hover:text-gray-600`}
                      ></i>
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    密码需包含字母和数字
                  </p>
                </div>

                {/* 用户协议 */}
                <div>
                  <label className="flex items-start">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      required
                    />
                    <span className="ml-2 text-sm text-gray-600">
                      我已阅读并同意
                      <Link
                        href="#"
                        className="text-indigo-600 hover:text-indigo-700"
                      >
                        《用户服务协议》
                      </Link>
                      和
                      <Link
                        href="#"
                        className="text-indigo-600 hover:text-indigo-700"
                      >
                        《隐私政策》
                      </Link>
                    </span>
                  </label>
                </div>

                {/* 注册按钮 */}
                <button
                  type="submit"
                  className={`gradient-bg hover-scale w-full rounded-xl py-3 font-medium text-white shadow-lg ${loading ? 'opacity-70' : ''}`}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <i className="fas fa-spinner fa-spin mr-2"></i> 注册中...
                    </span>
                  ) : (
                    '立即注册'
                  )}
                </button>

                {/* 注册福利 */}
                <div className="rounded-xl bg-indigo-50 p-4 text-center">
                  <p className="text-sm text-indigo-600">
                    <i className="fas fa-gift mr-2"></i>
                    新用户注册即送10次免费使用额度！
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* 底部链接 */}
          <div className="mt-6 text-center text-sm text-white/80">
            <p>
              © 2025 智影AI助手 |
              <Link href="#" className="hover:text-white">
                帮助中心
              </Link>{' '}
              |
              <Link href="#" className="hover:text-white">
                联系客服
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
