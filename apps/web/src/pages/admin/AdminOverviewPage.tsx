import React from "react";
import { Link } from "react-router-dom";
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
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useAdminPermissions } from "../../hooks/useAdminPermissions";
import { formatINR } from "../../utils/format";

export const AdminOverviewPage: React.FC = () => {
  const {
    vendors,
    bookings,
    managedUsers,
    complaints,
    transactions,
    auditLogs,
  } = useApp();
  const { isSuperAdmin, can } = useAdminPermissions();

  const totalCustomers = managedUsers.filter(
    (u) => u.role === "customer",
  ).length;
  const totalOrganisers = managedUsers.filter(
    (u) => u.role === "organizer",
  ).length;
  const totalVendors = vendors.length;
  const totalRegisteredUsers = totalCustomers + totalOrganisers + totalVendors;
  const pendingVendors = vendors.filter(
    (v) => v.verificationStatus === "pending",
  );
  const activeBookings = bookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "Completed",
  );
  const openComplaints = complaints.filter((c) => c.status !== "Resolved");
  const totalCommission = transactions.reduce(
    (sum, t) => sum + t.commissionHeld,
    0,
  );

  if (!isSuperAdmin) {
    // GENERAL ADMIN: Daily Platform Operations
    const opsStats = [
      {
        label: "Pending Vendor Registrations",
        value: pendingVendors.length,
        icon: Clock,
        tone: "bg-rose-50 text-wine",
      },
      {
        label: "Total Customers",
        value: totalCustomers,
        icon: Users,
        tone: "bg-blue-50 text-blue-700",
      },
      {
        label: "Total Vendors",
        value: totalVendors,
        icon: Store,
        tone: "bg-emerald-50 text-emerald-700",
      },
      {
        label: "Active Bookings",
        value: activeBookings.length,
        icon: CalendarCheck,
        tone: "bg-amber-50 text-amber-700",
      },
      {
        label: "Open Complaints",
        value: openComplaints.length,
        icon: AlertTriangle,
        tone: "bg-red-50 text-red-700",
      },
    ];

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {opsStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-petal p-4 flex items-center gap-3.5"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted truncate">
                    {stat.label}
                  </p>
                  <p className="text-xl font-bold text-ink mt-0.5">
                    {stat.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-petal p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-editorial text-lg font-semibold text-ink">
                Pending Vendor Registrations
              </h2>
              {can("vendor_management", "view") && (
                <Link
                  to="/dashboard/admin/vendors"
                  className="text-xs font-semibold text-wine hover:underline"
                >
                  Review Queue
                </Link>
              )}
            </div>
            {pendingVendors.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">
                No pending vendor registrations.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingVendors.slice(0, 5).map((vendor) => (
                  <div
                    key={vendor.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-cream border border-petal"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {vendor.name}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {vendor.category} · {vendor.locality}, {vendor.city}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 shrink-0">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-petal p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-editorial text-lg font-semibold text-ink">
                Open Complaints
              </h2>
              {can("complaints", "view") && (
                <Link
                  to="/dashboard/admin/complaints"
                  className="text-xs font-semibold text-wine hover:underline"
                >
                  Handle Complaints
                </Link>
              )}
            </div>
            {openComplaints.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">
                No open complaints.
              </p>
            ) : (
              <div className="space-y-3">
                {openComplaints.slice(0, 5).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-cream border border-petal"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {c.subject}
                      </p>
                      <p className="text-xs text-muted truncate">
                        Reporter: {c.reporter}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 shrink-0">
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
    {
      label: "Total Registered Users",
      value: totalRegisteredUsers,
      icon: Users,
      tone: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Total Customers",
      value: totalCustomers,
      icon: Users,
      tone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Vendors",
      value: totalVendors,
      icon: Store,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Event Organisers",
      value: totalOrganisers,
      icon: UserCheck,
      tone: "bg-purple-50 text-purple-700",
    },
    {
      label: "Total Bookings",
      value: bookings.length,
      icon: CalendarCheck,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Pending Registrations",
      value: pendingVendors.length,
      icon: Clock,
      tone: "bg-rose-50 text-wine",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {superStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-petal p-4 flex items-center gap-3.5"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted truncate">
                  {stat.label}
                </p>
                <p className="text-xl font-bold text-ink mt-0.5">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Super Admin Control Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/dashboard/admin/admins"
          className="bg-white rounded-2xl border border-petal p-4 hover:border-wine transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-cream text-wine flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Admin Management</p>
            <p className="text-xs text-muted">Create & manage General Admins</p>
          </div>
        </Link>
        <Link
          to="/dashboard/admin/permissions"
          className="bg-white rounded-2xl border border-petal p-4 hover:border-wine transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-cream text-wine flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Role & Permissions</p>
            <p className="text-xs text-muted">Configure module access levels</p>
          </div>
        </Link>
        <Link
          to="/dashboard/admin/activity-logs"
          className="bg-white rounded-2xl border border-petal p-4 hover:border-wine transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-cream text-wine flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Activity Logs</p>
            <p className="text-xs text-muted">
              Audit all administrative actions
            </p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Growth & Booking Summary */}
        <div className="bg-white rounded-2xl border border-petal p-5 space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-wine" />
            <h2 className="font-serif-editorial text-lg font-semibold text-ink">
              Platform Growth & Booking Statistics
            </h2>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-petal">
              <span className="text-muted">Active Bookings</span>
              <span className="font-semibold text-ink">
                {activeBookings.length}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-petal">
              <span className="text-muted">Open Complaints</span>
              <span className="font-semibold text-red-700">
                {openComplaints.length}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted">Platform Commission Held</span>
              <span className="font-semibold text-wine">
                {formatINR(totalCommission)}
              </span>
            </div>
          </div>
        </div>

        {/* Recent Administrative Activities */}
        <div className="bg-white rounded-2xl border border-petal p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-wine" />
              <h2 className="font-serif-editorial text-lg font-semibold text-ink">
                Recent Administrative Activities
              </h2>
            </div>
            <Link
              to="/dashboard/admin/activity-logs"
              className="text-xs font-semibold text-wine hover:underline"
            >
              View all
            </Link>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-muted py-6 text-center">
              No recent activity recorded.
            </p>
          ) : (
            <div className="space-y-3">
              {auditLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 pb-3 border-b border-petal last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">
                      {log.actor}: {log.action}{" "}
                      <span className="font-normal text-muted">
                        ({log.target})
                      </span>
                    </p>
                    <p className="text-[11px] text-muted mt-0.5 truncate">
                      {log.reason}
                    </p>
                  </div>
                  <span className="text-[11px] text-muted shrink-0">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
