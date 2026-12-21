import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CalendarCheck,
  Clock,
  KeyRound,
  ShieldCheck,
  Store,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAdminPermissions } from '../../hooks/useAdminPermissions';
import { formatINR } from '../../utils/format';

export const AdminOverviewPage: React.FC = () => {
  const { vendors, bookings, managedUsers, complaints, transactions, auditLogs } = useApp();
  const { isSuperAdmin, can } = useAdminPermissions();

  const totalCustomers = managedUsers.filter((u) => u.role === 'customer').length;
  const totalOrganisers = managedUsers.filter((u) => u.role === 'organizer').length;
  const totalVendors = vendors.length;
  const totalRegisteredUsers = totalCustomers + totalOrganisers + totalVendors;
  const pendingVendors = vendors.filter((v) => v.verificationStatus === 'pending');
  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'Completed');
  const openComplaints = complaints.filter((c) => c.status !== 'Resolved');
  const totalCommission = transactions.reduce((sum, t) => sum + t.commissionHeld, 0);

  if (!isSuperAdmin) {
    // GENERAL ADMIN: Daily Platform Operations
    const opsStats = [
      { label: 'Pending Vendor Registrations', value: pendingVendors.length, icon: Clock, tone: 'bg-[#713447]/45 text-[#D48789]' },
      { label: 'Total Customers', value: totalCustomers, icon: Users, tone: 'bg-[#713447]/45 text-[#C6A36A]' },
      { label: 'Total Vendors', value: totalVendors, icon: Store, tone: 'bg-[#713447]/45 text-[#D48789]' },
      { label: 'Active Bookings', value: activeBookings.length, icon: CalendarCheck, tone: 'bg-[#C6A36A]/20 text-[#D48789]' },
      { label: 'Open Complaints', value: openComplaints.length, icon: AlertTriangle, tone: 'bg-[#713447]/45 text-[#E11D48]' },
    ];

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {opsStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-[#351321] rounded-2xl border border-white/12 p-4 flex items-center gap-3.5"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#D9C9CF] truncate">{stat.label}</p>
                  <p className="text-xl font-bold text-[#F7F2EA] mt-0.5">{stat.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#351321] rounded-2xl border border-white/12 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                Pending Vendor Registrations
              </h2>
              {can('vendor_management', 'view') && (
                <Link to="/dashboard/admin/vendors" className="text-xs font-semibold text-[#D48789] hover:underline">
                  Review Queue
                </Link>
              )}
            </div>
            {pendingVendors.length === 0 ? (
              <p className="text-xs text-[#D9C9CF] py-6 text-center">No pending vendor registrations.</p>
            ) : (
              <div className="space-y-3">
                {pendingVendors.slice(0, 5).map((vendor) => (
                  <div
                    key={vendor.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#29282B] border border-white/12"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F7F2EA] truncate">{vendor.name}</p>
                      <p className="text-xs text-[#D9C9CF] truncate">
                        {vendor.category} · {vendor.locality}, {vendor.city}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#C6A36A]/20 text-[#D48789] shrink-0">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#351321] rounded-2xl border border-white/12 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                Open Complaints
              </h2>
              {can('complaints', 'view') && (
                <Link to="/dashboard/admin/complaints" className="text-xs font-semibold text-[#D48789] hover:underline">
                  Handle Complaints
                </Link>
              )}
            </div>
            {openComplaints.length === 0 ? (
              <p className="text-xs text-[#D9C9CF] py-6 text-center">No open complaints.</p>
            ) : (
              <div className="space-y-3">
                {openComplaints.slice(0, 5).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#29282B] border border-white/12"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F7F2EA] truncate">{c.subject}</p>
                      <p className="text-xs text-[#D9C9CF] truncate">Reporter: {c.reporter}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#713447]/45 text-[#E11D48] shrink-0">
                      {c.severity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // SUPER ADMIN: Complete Platform Control & Overview
  const superStats = [
    { label: 'Total Registered Users', value: totalRegisteredUsers, icon: Users, tone: 'bg-[#713447]/45 text-[#C6A36A]' },
    { label: 'Total Customers', value: totalCustomers, icon: Users, tone: 'bg-[#713447]/45 text-[#C6A36A]' },
    { label: 'Total Vendors', value: totalVendors, icon: Store, tone: 'bg-[#713447]/45 text-[#D48789]' },
    { label: 'Event Organisers', value: totalOrganisers, icon: UserCheck, tone: 'bg-[#713447]/45 text-[#C6A36A]' },
    { label: 'Total Bookings', value: bookings.length, icon: CalendarCheck, tone: 'bg-[#C6A36A]/20 text-[#D48789]' },
    { label: 'Pending Registrations', value: pendingVendors.length, icon: Clock, tone: 'bg-[#713447]/45 text-[#D48789]' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {superStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-[#351321] rounded-2xl border border-white/12 p-4 flex items-center gap-3.5"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#D9C9CF] truncate">{stat.label}</p>
                <p className="text-xl font-bold text-[#F7F2EA] mt-0.5">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Super Admin Control Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/dashboard/admin/admins"
          className="bg-[#351321] rounded-2xl border border-white/12 p-4 hover:border-[#D48789]/45 transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FDF2F4] text-[#D48789] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F7F2EA]">Admin Management</p>
            <p className="text-xs text-[#D9C9CF]">Create & manage General Admins</p>
          </div>
        </Link>
        <Link
          to="/dashboard/admin/permissions"
          className="bg-[#351321] rounded-2xl border border-white/12 p-4 hover:border-[#D48789]/45 transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FDF2F4] text-[#D48789] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F7F2EA]">Role & Permissions</p>
            <p className="text-xs text-[#D9C9CF]">Configure module access levels</p>
          </div>
        </Link>
        <Link
          to="/dashboard/admin/activity-logs"
          className="bg-[#351321] rounded-2xl border border-white/12 p-4 hover:border-[#D48789]/45 transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FDF2F4] text-[#D48789] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F7F2EA]">Activity Logs</p>
            <p className="text-xs text-[#D9C9CF]">Audit all administrative actions</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Growth & Booking Summary */}
        <div className="bg-[#351321] rounded-2xl border border-white/12 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#D48789]" />
            <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
              Platform Growth & Booking Statistics
            </h2>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-[#F3ECE6]">
              <span className="text-[#D9C9CF]">Active Bookings</span>
              <span className="font-semibold text-[#F7F2EA]">{activeBookings.length}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#F3ECE6]">
              <span className="text-[#D9C9CF]">Open Complaints</span>
              <span className="font-semibold text-[#E11D48]">{openComplaints.length}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#D9C9CF]">Platform Commission Held</span>
              <span className="font-semibold text-[#D48789]">{formatINR(totalCommission)}</span>
            </div>
          </div>
        </div>

        {/* Recent Administrative Activities */}
        <div className="bg-[#351321] rounded-2xl border border-white/12 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#D48789]" />
              <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                Recent Administrative Activities
              </h2>
            </div>
            <Link to="/dashboard/admin/activity-logs" className="text-xs font-semibold text-[#D48789] hover:underline">
              View all
            </Link>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[#D9C9CF] py-6 text-center">No recent activity recorded.</p>
          ) : (
            <div className="space-y-3">
              {auditLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 pb-3 border-b border-[#F3ECE6] last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F7F2EA]">
                      {log.actor}: {log.action} <span className="font-normal text-[#D9C9CF]">({log.target})</span>
                    </p>
                    <p className="text-[11px] text-[#D9C9CF] mt-0.5 truncate">{log.reason}</p>
                  </div>
                  <span className="text-[11px] text-[#8D7178] shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
