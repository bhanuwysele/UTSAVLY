import React, { useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAdminPermissions } from '../../hooks/useAdminPermissions';
import { Booking } from '../../types';
import { formatINR } from '../../utils/format';

export const BookingManagementPage: React.FC = () => {
  const { bookings, updateBookingStatus, cancelBookingWithRefund } = useApp();
  const { can } = useAdminPermissions();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);

  const canEdit = can('booking_management', 'edit');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (
        q &&
        !b.id.toLowerCase().includes(q) &&
        !b.customerName.toLowerCase().includes(q) &&
        !b.vendorName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#8D7178] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Booking ID, customer, or vendor..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E6D8CE] text-xs focus:outline-none focus:border-[#762C40]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E6D8CE] text-xs bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Advance Paid">Advance Paid</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#EFE6DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F2] border-b border-[#EFE6DF] text-[11px] font-bold uppercase tracking-wider text-[#6E5058]">
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE6] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#6E5058]">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF6F2]/60">
                    <td className="py-3 px-4 font-mono text-[11px] font-semibold text-[#2C161D]">
                      {b.id}
                    </td>
                    <td className="py-3 px-4 text-[#2C161D]">{b.customerName}</td>
                    <td className="py-3 px-4 text-[#4A2E35]">{b.vendorName}</td>
                    <td className="py-3 px-4 font-semibold text-[#2C161D]">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          b.status === 'Cancelled'
                            ? 'bg-red-50 text-red-700'
                            : b.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingBooking(b)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2] hover:text-[#762C40]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canEdit && b.status !== 'Cancelled' && (
                          <select
                            value={b.status}
                            onChange={(e) => {
                              const next = e.target.value as Booking['status'];
                              if (next === 'Cancelled') {
                                cancelBookingWithRefund(b.id);
                              } else {
                                updateBookingStatus(b.id, next);
                              }
                            }}
                            className="px-2 py-1 rounded-lg border border-[#E6D8CE] text-[11px] bg-white"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Advance Paid">Advance Paid</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancel & Refund</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-white rounded-2xl border border-[#EFE6DF] max-w-md w-full p-6 shadow-xl space-y-2.5 text-xs">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                Booking {viewingBooking.id}
              </h3>
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="p-1 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p><strong>Customer:</strong> {viewingBooking.customerName}</p>
            <p><strong>Vendor:</strong> {viewingBooking.vendorName}</p>
            <p><strong>Event Date:</strong> {viewingBooking.eventDate}</p>
            <p><strong>Total Amount:</strong> {formatINR(viewingBooking.totalAmount)}</p>
            <p><strong>Paid Amount:</strong> {formatINR(viewingBooking.paidAmount)}</p>
            <p><strong>Status:</strong> {viewingBooking.status}</p>
          </div>
        </div>
      )}
    </div>
  );
};
