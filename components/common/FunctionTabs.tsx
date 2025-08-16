'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function FunctionTabs() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <div className="mb-6 border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          <Link
            href="/translate"
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              isActive('/translate')
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-language mr-2"></i>AI翻译
          </Link>
          <Link
            href="/watermark"
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              isActive('/watermark')
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-eraser mr-2"></i>去水印
          </Link>
          <Link
            href="/text-edit"
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              isActive('/text-edit')
                ? 'border-emerald-500 text-emerald-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-edit mr-2"></i>文字编辑
          </Link>
          <Link
            href="/ai-edit"
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              isActive('/ai-edit')
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-wand-magic-sparkles mr-2"></i>AI P图
          </Link>
        </div>
      </div>
    </div>
  );
}
