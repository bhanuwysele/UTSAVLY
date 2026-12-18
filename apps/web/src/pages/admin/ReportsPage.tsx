import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';

export const ReportsPage: React.FC = () => {
  const { managedUsers, vendors, bookings, events, transactions } = useApp();

  const totalCustomers = managedUsers.filter((u) => u.role === 'customer').length;
  const totalOrganisers = managedUsers.filter((u) => u.role === 'organizer').length;
  const approvedVendors = vendors.filter((v) => v.verificationStatus === 'approved').length;
  const pendingVendors = vendors.filter((v) => v.verificationStatus === 'pending').length;
  const completedBookings = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledBookings = bookings.filter((b) => b.status === 'Cancelled').length;
  const totalBookingValue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalCommission = transactions.reduce((sum, t) => sum + t.commissionHeld, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* User Statistics */}
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
          User Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Total Customers</span>
            <span className="font-semibold text-[#2C161D]">{totalCustomers}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Total Event Organisers</span>
            <span className="font-semibold text-[#2C161D]">{totalOrganisers}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#6E5058]">Active Accounts</span>
            <span className="font-semibold text-emerald-700">
              {managedUsers.filter((u) => u.status === 'active').length}
            </span>
          </div>
        </div>
      </div>

      {/* Vendor Statistics */}
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
          Vendor Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Total Vendors</span>
            <span className="font-semibold text-[#2C161D]">{vendors.length}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Approved Vendors</span>
            <span className="font-semibold text-emerald-700">{approvedVendors}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#6E5058]">Pending Registrations</span>
            <span className="font-semibold text-amber-700">{pendingVendors}</span>
          </div>
        </div>
      </div>

      {/* Booking Statistics */}
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
          Booking Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Total Bookings</span>
            <span className="font-semibold text-[#2C161D]">{bookings.length}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Completed / Cancelled</span>
            <span className="font-semibold text-[#2C161D]">
              {completedBookings} / {cancelledBookings}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Gross Booking Volume</span>
            <span className="font-semibold text-[#2C161D]">{formatINR(totalBookingValue)}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#6E5058]">Platform Commission Held</span>
            <span className="font-semibold text-[#762C40]">{formatINR(totalCommission)}</span>
          </div>
        </div>
      </div>

      {/* Event Statistics */}
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
          Event Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#6E5058]">Total Planned Events</span>
            <span className="font-semibold text-[#2C161D]">{events.length}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#6E5058]">Total Event Functions</span>
            <span className="font-semibold text-[#2C161D]">
              {events.reduce((sum, e) => sum + e.functions.length, 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
