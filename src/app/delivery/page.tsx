'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DeliveryPage() {
  const router = useRouter();

  useEffect(() => {
    // Shipping / AWB lives on each order detail page
    router.replace('/orders');
  }, [router]);

  return (
    <div className="p-8 text-sm text-gray-600">
      Redirecting to Orders — create Shiprocket shipments from an order detail page.
    </div>
  );
}
