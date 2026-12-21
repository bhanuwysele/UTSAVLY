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
      <div className="bg-[#351321] rounded-2xl border border-white/12 p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
          User Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Total Customers</span>
            <span className="font-semibold text-[#F7F2EA]">{totalCustomers}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Total Event Organisers</span>
            <span className="font-semibold text-[#F7F2EA]">{totalOrganisers}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#D9C9CF]">Active Accounts</span>
            <span className="font-semibold text-[#D48789]">
              {managedUsers.filter((u) => u.status === 'active').length}
            </span>
          </div>
        </div>
      </div>

      {/* Vendor Statistics */}
      <div className="bg-[#351321] rounded-2xl border border-white/12 p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
          Vendor Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Total Vendors</span>
            <span className="font-semibold text-[#F7F2EA]">{vendors.length}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Approved Vendors</span>
            <span className="font-semibold text-[#D48789]">{approvedVendors}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#D9C9CF]">Pending Registrations</span>
            <span className="font-semibold text-[#D48789]">{pendingVendors}</span>
          </div>
        </div>
      </div>

      {/* Booking Statistics */}
      <div className="bg-[#351321] rounded-2xl border border-white/12 p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
          Booking Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Total Bookings</span>
            <span className="font-semibold text-[#F7F2EA]">{bookings.length}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Completed / Cancelled</span>
            <span className="font-semibold text-[#F7F2EA]">
              {completedBookings} / {cancelledBookings}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Gross Booking Volume</span>
            <span className="font-semibold text-[#F7F2EA]">{formatINR(totalBookingValue)}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#D9C9CF]">Platform Commission Held</span>
            <span className="font-semibold text-[#D48789]">{formatINR(totalCommission)}</span>
          </div>
        </div>
      </div>

      {/* Event Statistics */}
      <div className="bg-[#351321] rounded-2xl border border-white/12 p-5 space-y-3">
        <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
          Event Statistics
        </h2>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#F3ECE6]">
            <span className="text-[#D9C9CF]">Total Planned Events</span>
            <span className="font-semibold text-[#F7F2EA]">{events.length}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#D9C9CF]">Total Event Functions</span>
            <span className="font-semibold text-[#F7F2EA]">
              {events.reduce((sum, e) => sum + e.functions.length, 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
