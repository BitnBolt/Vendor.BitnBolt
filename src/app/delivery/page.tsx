'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type ShipmentCard = {
  orderId: string;
  status: string;
  awb?: string;
  courierName?: string;
  provider?: string;
  shiprocketStatus?: string;
  shipmentStatus?: string;
};

const API = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';

export default function DeliveryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<ShipmentCard[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const token = localStorage.getItem('vendorToken');
    if (!token) {
      router.push('/auth/signin');
      return;
    }

    try {
      const sessionRes = await fetch(`${API}/api/vendor/session`, {
        credentials: 'include',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!sessionRes.ok) {
        localStorage.removeItem('vendorToken');
        router.push('/auth/signin');
        return;
      }

      const ordersRes = await fetch(`${API}/api/vendor/orders?limit=50`, {
        credentials: 'include',
        headers: { Authorization: `Bearer ${token}` },
      });
      const ordersData = await ordersRes.json();
      if (!ordersRes.ok) {
        setError(ordersData.message || 'Failed to load orders');
        return;
      }

      const rows: ShipmentCard[] = [];
      for (const order of ordersData.orders || ordersData.data || []) {
        const vendorShipments =
          order.deliveryDetails?.shipments ||
          order.deliveryDetails?.vendorShipments ||
          [];
        if (vendorShipments.length > 0) {
          for (const s of vendorShipments) {
            rows.push({
              orderId: order.orderId,
              status: order.status,
              awb: s.awb || s.awbCode,
              courierName: s.courierName,
              provider: s.provider || order.deliveryDetails?.provider,
              shiprocketStatus: s.shiprocketStatus,
              shipmentStatus: s.status,
            });
          }
        } else if (order.deliveryDetails?.awbCode || ['confirmed', 'processing', 'shipped'].includes(order.status)) {
          rows.push({
            orderId: order.orderId,
            status: order.status,
            awb: order.deliveryDetails?.awbCode,
            courierName: order.deliveryDetails?.courierName,
            provider: order.deliveryDetails?.provider,
            shiprocketStatus: order.deliveryDetails?.shiprocketStatus,
          });
        }
      }
      setShipments(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load delivery');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <div className="text-sm text-gray-600">Loading delivery…</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Delivery</h1>
          <p className="text-sm text-gray-600">
            Open shipments, AWBs, and tracking. Manage pickups in Warehouses.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/warehouses"
            className="rounded-lg border px-3 py-2 text-sm text-gray-700"
          >
            Warehouses
          </Link>
          <Link
            href="/orders"
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white"
          >
            Orders
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {shipments.map((s) => (
          <div key={`${s.orderId}-${s.awb || 'none'}`} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link href={`/orders/${s.orderId}`} className="font-semibold text-indigo-700 hover:underline">
                  {s.orderId}
                </Link>
                <p className="text-xs text-gray-500 capitalize">
                  Order {s.status} · {s.provider || 'carrier'}
                </p>
              </div>
              <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                {s.shipmentStatus || s.shiprocketStatus || 'pending'}
              </span>
            </div>
            <div className="mt-3 space-y-1 text-sm text-gray-700">
              <p>
                <span className="text-gray-500">Courier:</span> {s.courierName || '—'}
              </p>
              <p className="font-mono text-xs">
                <span className="text-gray-500">AWB:</span> {s.awb || 'Not assigned'}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/orders/${s.orderId}`}
                className="rounded border px-2 py-1 text-xs"
              >
                Manage shipment
              </Link>
              {s.awb && (
                <a
                  href={
                    String(s.provider || '').toLowerCase().includes('delhivery')
                      ? `https://www.delhivery.com/track/package/${s.awb}`
                      : `https://shiprocket.co/tracking/${s.awb}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="rounded border px-2 py-1 text-xs text-indigo-700"
                >
                  Track
                </a>
              )}
            </div>
          </div>
        ))}
        {shipments.length === 0 && (
          <div className="rounded-lg border border-dashed bg-white p-6 text-sm text-gray-500 md:col-span-2">
            No open shipments yet. Confirm an order, then create a shipment from the order page.
          </div>
        )}
      </div>
    </div>
  );
}
