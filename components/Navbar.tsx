'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LanguageSwitcher from './i18n/LanguageSwitcher';
import { useI18n } from '../lib/i18n/hooks';

export default function Navbar() {
  const pathname = usePathname();
  const { t } = useI18n();

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <i className="fas fa-magic mr-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-2xl text-transparent"></i>
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-xl font-bold text-transparent">
                {t('common.appName')}
              </span>
            </Link>
            <div className="ml-10 hidden items-center space-x-1 md:flex">
              <Link
                href="/translate"
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  isActive('/translate')
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:text-indigo-600'
                }`}
              >
                <i className="fas fa-language mr-2"></i>
                {t('features.translate.title')}
              </Link>
              <Link
                href="/watermark"
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  isActive('/watermark')
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:text-indigo-600'
                }`}
              >
                <i className="fas fa-eraser mr-2"></i>
                {t('features.watermark.title')}
              </Link>
              <Link
                href="/text-edit"
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  isActive('/text-edit')
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:text-indigo-600'
                }`}
              >
                <i className="fas fa-edit mr-2"></i>
                {t('features.textEdit.title')}
              </Link>
              <Link
                href="/ai-edit"
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  isActive('/ai-edit')
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:text-indigo-600'
                }`}
              >
                <i className="fas fa-wand-magic-sparkles mr-2"></i>
                {t('features.aiEdit.title')}
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <LanguageSwitcher size="sm" />
            <button className="text-gray-600 hover:text-indigo-600">
              <i className="fas fa-bell text-xl"></i>
            </button>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop"
                alt={t('common.userAvatar')}
                className="h-10 w-10 cursor-pointer rounded-full"
              />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
