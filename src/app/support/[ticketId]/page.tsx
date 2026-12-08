'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '../../../hooks/useAuth';

type Message = {
  _id?: string;
  senderRole: string;
  senderName?: string;
  body: string;
  createdAt: string;
};

type Ticket = {
  ticketId: string;
  orderId: string;
  subject: string;
  status: string;
  reason: string;
  messages: Message[];
  buyer?: { name?: string; email?: string; phoneNumber?: string } | null;
};

const OPEN = new Set(['open', 'awaiting_vendor', 'awaiting_buyer', 'under_review']);

export default function VendorSupportTicketPage() {
  const { isAuthenticated, loading: authLoading, makeAuthenticatedRequest } = useAuth();
  const params = useParams();
  const ticketId = String(params.ticketId);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await makeAuthenticatedRequest(`/api/vendor/support/${encodeURIComponent(ticketId)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load ticket');
      setTicket(data.ticket);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ticket');
    } finally {
      setLoading(false);
    }
  }, [makeAuthenticatedRequest, ticketId]);

  useEffect(() => {
    if (isAuthenticated) load();
  }, [isAuthenticated, load]);

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    try {
      setSending(true);
      setError(null);
      const res = await makeAuthenticatedRequest(`/api/vendor/support/${encodeURIComponent(ticketId)}`, {
        method: 'POST',
        body: JSON.stringify({ body: reply.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to send');
      setTicket(data.ticket);
      setReply('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl space-y-4">
      <Link href="/support" className="text-sm text-indigo-600 hover:underline">
        ← All tickets
      </Link>

      {loading ? (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">Loading…</div>
      ) : !ticket ? (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">{error || 'Not found'}</div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-2">
            <div className="flex justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{ticket.subject}</h1>
                <p className="text-xs text-gray-500 mt-1">
                  {ticket.ticketId} · Order{' '}
                  <Link href={`/orders/${ticket.orderId}`} className="text-indigo-600 hover:underline">
                    {ticket.orderId}
                  </Link>
                </p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-gray-100 capitalize h-fit">
                {ticket.status.replace(/_/g, ' ')}
              </span>
            </div>
            {ticket.buyer && (
              <p className="text-sm text-gray-600">
                Buyer: {ticket.buyer.name || ticket.buyer.email}
                {ticket.buyer.phoneNumber ? ` · ${ticket.buyer.phoneNumber}` : ''}
              </p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
            <h2 className="font-semibold">Conversation</h2>
            <div className="space-y-3">
              {(ticket.messages || []).map((msg, idx) => (
                <div
                  key={msg._id || idx}
                  className={`rounded-lg p-3 text-sm ${
                    msg.senderRole === 'vendor' ? 'bg-indigo-50 ml-4' : 'bg-gray-50 mr-4'
                  }`}
                >
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span className="font-medium capitalize">{msg.senderName || msg.senderRole}</span>
                    <span>{new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-gray-800">{msg.body}</p>
                </div>
              ))}
            </div>

            {OPEN.has(ticket.status) ? (
              <form onSubmit={sendReply} className="space-y-2 border-t border-gray-100 pt-3">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="Reply to the buyer…"
                />
                <button
                  type="submit"
                  disabled={sending || !reply.trim()}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm disabled:opacity-60"
                >
                  {sending ? 'Sending…' : 'Send reply'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-gray-500">This ticket is closed.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
