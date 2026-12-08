'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DiscountsPage() {
  const router = useRouter();

  useEffect(() => {
    // Platform coupons are managed by BitnBolt admin; vendor promo tools are not live yet.
    router.replace('/products');
  }, [router]);

  return (
    <div className="p-8 text-sm text-gray-600">
      Redirecting to Products — vendor discount tools are not available yet. Platform coupons are managed by BitnBolt.
    </div>
  );
}
