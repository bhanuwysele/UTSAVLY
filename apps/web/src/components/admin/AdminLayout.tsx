import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ClipboardList,
  Crown,
  IndianRupee,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Sliders,
  Store,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAdminPermissions } from "../../hooks/useAdminPermissions";
import { AdminPermissionModule } from "../../types/admin";
import { PageTransition } from "../ui/PageTransition";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  module?: AdminPermissionModule;
  superAdminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/dashboard/admin/users",
    label: "User Management",
    icon: Users,
    module: "user_management",
  },
  {
    to: "/dashboard/admin/vendors",
    label: "Vendor Management",
    icon: Store,
    module: "vendor_management",
  },
  {
    to: "/dashboard/admin/events",
    label: "Event Management",
    icon: CalendarDays,
    module: "event_management",
  },
  {
    to: "/dashboard/admin/services",
    label: "Service Management",
    icon: Layers,
    module: "service_management",
  },
  {
    to: "/dashboard/admin/bookings",
    label: "Booking Management",
    icon: ClipboardList,
    module: "booking_management",
  },
  {
    to: "/dashboard/admin/revenue",
    label: "Revenue & Earnings",
    icon: IndianRupee,
    superAdminOnly: true,
  },
  {
    to: "/dashboard/admin/complaints",
    label: "Complaints",
    icon: AlertTriangle,
    module: "complaints",
  },
  {
    to: "/dashboard/admin/admins",
    label: "Admin Management",
    icon: ShieldCheck,
    superAdminOnly: true,
  },
  {
    to: "/dashboard/admin/permissions",
    label: "Role & Permissions",
    icon: KeyRound,
    superAdminOnly: true,
  },
  {
    to: "/dashboard/admin/reports",
    label: "Reports & Analytics",
    icon: BarChart3,
    module: "reports",
  },
  {
    to: "/dashboard/admin/settings",
    label: "Platform Settings",
    icon: Sliders,
    superAdminOnly: true,
  },
  {
    to: "/dashboard/admin/activity-logs",
    label: "Activity Logs",
    icon: Activity,
    superAdminOnly: true,
  },
  {
    to: "/dashboard/admin/profile",
    label: "Profile & Settings",
    icon: UserCog,
  },
];

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  subtitle,
  children,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isSuperAdmin, can } = useAdminPermissions();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.superAdminOnly) return isSuperAdmin;
    if (item.module) return can(item.module, "view");
    return true;
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderNavLinks = (onItemClick?: () => void) => (
    <nav className="space-y-1">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? "bg-berry text-white shadow-sm"
                  : "text-soft hover:bg-cream hover:text-wine"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {item.to === "/dashboard/admin/reports" && !isSuperAdmin
                ? "Reports"
                : item.label}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-petal">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-shell text-ink hover:bg-cream"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-wine">
                  {isSuperAdmin ? (
                    <>
                      <Crown className="w-3.5 h-3.5" /> Super Admin Control
                      Plane
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" /> General Admin
                      Operations
                    </>
                  )}
                </span>
              </div>
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-0.5">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-muted mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-ink">
                {user?.name || "Administrator"}
              </p>
              <p className="text-[11px] text-muted">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-shell text-xs font-semibold text-wine hover:bg-cream transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white h-full p-5 shadow-xl overflow-y-auto">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-petal">
                <span className="font-serif-editorial text-lg font-semibold text-ink">
                  UTSAVLY {isSuperAdmin ? "Super Admin" : "Admin"}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-muted hover:bg-cream"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
          <aside className="hidden lg:block bg-white rounded-2xl border border-petal p-3 sticky top-24">
            {renderNavLinks()}
          </aside>
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </PageTransition>
  );
};
