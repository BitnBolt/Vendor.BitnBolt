'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface VendorData {
  id: string;
  email: string;
  seller_name: string;
  phone: string;
  shopName: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  approved: boolean;
}

type LowStockProduct = {
  _id: string;
  name: string;
  slug: string;
  stock: number;
  isPublished?: boolean;
};

export default function DashboardPage() {
  const router = useRouter();
  const [vendor, setVendor] = useState<VendorData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
  const [stats, setStats] = useState({ orders: 0, pending: 0, revenue: 0 });

  useEffect(() => {
    const checkSession = async () => {
      try {
        const token = localStorage.getItem('vendorToken');

        if (!token) {
          router.push('/auth/signin');
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/session`, {
          credentials: 'include',`n                headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          localStorage.removeItem('vendorToken');
          router.push('/auth/signin');
          return;
        }

        const data = await response.json();
        if (data.success) {
          setVendor(data.data.vendor);
        } else {
          localStorage.removeItem('vendorToken');
          router.push('/auth/signin');
        }

        const [lowRes, ordersRes, analyticsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/products/low-stock?threshold=5`, {
            credentials: 'include',`n                headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/orders?limit=100`, {
            credentials: 'include',`n                headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/analytics/summary?range=30d`, {
            credentials: 'include',`n                headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (lowRes.ok) {
          const lowData = await lowRes.json();
          setLowStock(lowData.products || []);
        }

        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          const orders = ordersData.orders || [];
          setStats((prev) => ({
            ...prev,
            orders: ordersData.pagination?.total ?? orders.length,
            pending: orders.filter((o: { status: string }) =>
              ['pending', 'confirmed', 'processing'].includes(o.status)
            ).length,
          }));
        }

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          const revenue = analyticsData.summary?.totalRevenue ?? 0;
          setStats((prev) => ({ ...prev, revenue: Number(revenue) || 0 }));
        }
      } catch (error) {
        console.error('Session check error:', error);
        localStorage.removeItem('vendorToken');
        router.push('/auth/signin');
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!vendor) {
    return null;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {vendor.seller_name}!</h1>
        <p className="text-gray-600 mt-2">Manage your products, orders, and business</p>
      </div>

      <div className="mb-6">
        <div className="flex flex-wrap gap-4">
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              vendor.emailVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}
          >
            {vendor.emailVerified ? '✓ Email Verified' : '⚠ Email Not Verified'}
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              vendor.phoneVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}
          >
            {vendor.phoneVerified ? '✓ Phone Verified' : '⚠ Phone Not Verified'}
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              vendor.approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}
          >
            {vendor.approved ? '✓ Account Approved' : '⚠ Pending Approval'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="text-gray-500 text-sm font-medium">Total Orders</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{stats.orders}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="text-gray-500 text-sm font-medium">Open Orders</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{stats.pending}</div>
          <div className="text-orange-600 text-sm mt-1">Pending / processing</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="text-gray-500 text-sm font-medium">Revenue (30d)</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            ₹{stats.revenue.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="mb-8 bg-amber-50 border border-amber-200 rounded-lg p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-lg font-semibold text-amber-900">Low stock alerts</h2>
            <Link href="/products" className="text-sm text-amber-800 underline">
              Manage products
            </Link>
          </div>
          <ul className="space-y-2">
            {lowStock.map((product) => (
              <li key={product._id} className="flex justify-between text-sm text-amber-950">
                <Link href={`/products/${product._id}`} className="hover:underline">
                  {product.name}
                </Link>
                <span className="font-semibold">{product.stock} left</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/products/add"
          className="bg-indigo-600 text-white p-4 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <div className="text-lg font-semibold">Add Product</div>
          <div className="text-sm opacity-90">Create new listing</div>
        </Link>
        <Link
          href="/orders"
          className="bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition-colors"
        >
          <div className="text-lg font-semibold">View Orders</div>
          <div className="text-sm opacity-90">Manage orders</div>
        </Link>
        <Link
          href="/analytics"
          className="bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 transition-colors"
        >
          <div className="text-lg font-semibold">Analytics</div>
          <div className="text-sm opacity-90">View insights</div>
        </Link>
        <Link
          href="/profile"
          className="bg-gray-600 text-white p-4 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <div className="text-lg font-semibold">Profile</div>
          <div className="text-sm opacity-90">Account & payouts</div>
        </Link>
      </div>
    </div>
  );
}
