'use client';

import { useEffect } from 'react';

export default function PricingToggle() {
  useEffect(() => {
    // 同步两组radio按钮的状态
    const monthlyBilling = document.getElementById(
      'monthly-billing'
    ) as HTMLInputElement;
    const yearlyBilling = document.getElementById(
      'yearly-billing'
    ) as HTMLInputElement;
    const monthlyDisplay = document.getElementById(
      'monthly-display'
    ) as HTMLInputElement;
    const yearlyDisplay = document.getElementById(
      'yearly-display'
    ) as HTMLInputElement;

    const syncToDisplay = () => {
      if (monthlyBilling?.checked) {
        monthlyDisplay.checked = true;
      } else if (yearlyBilling?.checked) {
        yearlyDisplay.checked = true;
      }
    };

    monthlyBilling?.addEventListener('change', syncToDisplay);
    yearlyBilling?.addEventListener('change', syncToDisplay);

    return () => {
      monthlyBilling?.removeEventListener('change', syncToDisplay);
      yearlyBilling?.removeEventListener('change', syncToDisplay);
    };
  }, []);

  return null; // 这个组件不渲染任何内容，只处理逻辑
}
