'use client';

import { useState } from 'react';
import Link from 'next/link';

interface PricingCardProps {
  title: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  excludedFeatures?: string[];
  isPopular?: boolean;
  buttonText: string;
  buttonVariant: 'primary' | 'secondary' | 'outline' | 'dark';
  href?: string;
}

export default function PricingCard({
  title,
  description,
  monthlyPrice,
  yearlyPrice,
  features,
  excludedFeatures = [],
  isPopular = false,
  buttonText,
  buttonVariant,
  href,
}: PricingCardProps) {
  return (
    <div
      className={`price-card relative rounded-2xl bg-white p-8 shadow-lg ${
        isPopular ? 'scale-105 transform shadow-xl' : ''
      }`}
    >
      {isPopular && (
        <div className="popular-badge pulse absolute -top-4 left-1/2 -translate-x-1/2 transform rounded-full px-6 py-2 text-sm font-medium text-white">
          最受欢迎
        </div>
      )}

      <h3 className="mb-4 text-2xl font-bold text-gray-900">{title}</h3>
      <p className="mb-6 text-gray-600">{description}</p>

      <div className="mb-8">
        <div className="monthly-price">
          <span
            className={`text-4xl font-bold ${isPopular ? 'gradient-text' : 'text-gray-900'}`}
          >
            ¥{monthlyPrice}
          </span>
          <span className="text-gray-600">/月</span>
        </div>
        <div className="yearly-price hidden">
          <span
            className={`text-4xl font-bold ${isPopular ? 'gradient-text' : 'text-gray-900'}`}
          >
            ¥{yearlyPrice}
          </span>
          <span className="text-gray-600">/月</span>
          <div className="text-sm text-gray-500">年付优惠价</div>
        </div>
      </div>

      <ul className="mb-8 space-y-4">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <i className="fas fa-check mr-3 mt-0.5 text-green-500"></i>
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
        {excludedFeatures.map((feature, index) => (
          <li key={index} className="flex items-start">
            <i className="fas fa-times mr-3 mt-0.5 text-gray-300"></i>
            <span className="text-gray-400">{feature}</span>
          </li>
        ))}
      </ul>

      {href ? (
        <Link href={href}>
          <button className={getButtonClass(buttonVariant)}>
            {buttonText}
          </button>
        </Link>
      ) : (
        <button className={getButtonClass(buttonVariant)}>{buttonText}</button>
      )}
    </div>
  );
}

function getButtonClass(variant: string): string {
  switch (variant) {
    case 'primary':
      return 'gradient-bg hover-scale w-full rounded-xl py-3 font-medium text-white shadow-lg';
    case 'secondary':
      return 'w-full rounded-xl bg-indigo-100 py-3 font-medium text-indigo-600 transition-colors hover:bg-indigo-200';
    case 'outline':
      return 'w-full rounded-xl bg-gray-100 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200';
    case 'dark':
      return 'w-full rounded-xl bg-gray-900 py-3 font-medium text-white transition-colors hover:bg-gray-800';
    default:
      return 'w-full rounded-xl bg-gray-100 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200';
  }
}
