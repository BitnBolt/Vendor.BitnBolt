'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';

type Ticket = {
  ticketId: string;
  orderId: string;
  subject: string;
  status: string;
  reason: string;
  updatedAt?: string;
  buyer?: { name?: string; email?: string } | null;
};

export default function VendorSupportPage() {
  const { isAuthenticated, loading: authLoading, makeAuthenticatedRequest } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
        const res = await makeAuthenticatedRequest(`/api/vendor/support${qs}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load tickets');
        setTickets(data.tickets || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load tickets');
      } finally {
        setLoading(false);
      }
    })();
  }, [isAuthenticated, makeAuthenticatedRequest, statusFilter]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support</h1>
          <p className="text-gray-500 text-sm">Buyer disputes tied to your orders</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="awaiting_vendor">Awaiting you</option>
          <option value="awaiting_buyer">Awaiting buyer</option>
          <option value="under_review">Under review</option>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl p-10 text-center text-gray-500">Loading tickets...</div>
      ) : tickets.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center text-gray-500">No support tickets yet.</div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket.ticketId}
              href={`/support/${ticket.ticketId}`}
              className="block bg-white rounded-xl border border-gray-100 p-4 hover:border-indigo-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{ticket.subject}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {ticket.ticketId} · Order {ticket.orderId}
                    {ticket.buyer?.name || ticket.buyer?.email
                      ? ` · ${ticket.buyer.name || ticket.buyer.email}`
                      : ''}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 capitalize shrink-0">
                  {ticket.status.replace(/_/g, ' ')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
