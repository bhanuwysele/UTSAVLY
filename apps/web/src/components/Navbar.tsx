import { Modal } from "./ui/Modal";
import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Briefcase,
  ChevronDown,
  Crown,
  GitCompareArrows,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Package,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  Zap,
} from "lucide-react";
import { BRAND_CONFIG } from "../data/brand";
import { useApp } from "../context/AppContext";
import {
  getDashboardRoute,
  getRoleLabel,
  useAuth,
} from "../context/AuthContext";

const PRIMARY_NAV = [
  { label: "Home", to: "/" },
  { label: "Explore Services", to: "/services" },
  { label: "Find Vendors", to: "/explore" },
  { label: "My Events", to: "/my-events" },
  { label: "Digital Invitations", to: "/invitations" },
];

const HUB_ITEMS = [
  {
    label: "Explore Events",
    sub: "Public shows, concerts & community listings",
    to: "/events",
    icon: Ticket,
  },
  {
    label: "Celebrity & Bookings",
    sub: "Authorized appearances & live headliners",
    to: "/celebrities",
    icon: Crown,
  },
  {
    label: "Event Gallery",
    sub: "Real Hyderabad celebrations & moodboards",
    to: "/inspiration",
    icon: Sparkles,
  },
  {
    label: "Equipment & Outfit Rentals",
    sub: "Tents, AV, Lehengas & Jewellery",
    to: "/rentals",
    icon: Package,
  },
  {
    label: "Urgent 24–48h Services",
    sub: "Last-minute verified dispatch",
    to: "/urgent",
    icon: Zap,
  },
  {
    label: "Compare Vendors",
    sub: "Side-by-side itemized quote matrix",
    to: "/compare",
    icon: GitCompareArrows,
  },
];

export const Navbar: React.FC = () => {
  const {
    role,
    savedVendorIds,
    compareVendorIds,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const { user, isAuthenticated, logout } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hubMenuOpen, setHubMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setHubMenuOpen(false);
    setRoleMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname, location.search]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setHubMenuOpen(false);
        setRoleMenuOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);

  const roleNotifications = notifications.filter(
    (n) => n.role === role || n.role === "all",
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const activeRole = user?.role ?? role;
  const dashboardRoute = getDashboardRoute(activeRole);

  const handleLogout = () => {
    logout();
    setRoleMenuOpen(false);
    setMobileOpen(false);
    navigate("/", { replace: true });
  };

  const roleLabel = user ? getRoleLabel(user.role) : "Guest";

  if (isAuthenticated && user && user.role !== "customer") {
    return null;
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-200 ${
          scrolled
            ? "bg-petal/95 backdrop-blur-xl border-b border-shell shadow-[0_10px_32px_rgba(133,14,46,0.09)]"
            : "bg-petal/90 backdrop-blur-lg border-b border-shell/50"
        }`}
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-1 sm:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl luxury-gradient-btn text-cream hidden min-[380px]:flex items-center justify-center shadow-[0_4px_16px_rgba(133,14,46,0.28)] transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 3C9.5 7 7 9.5 7 13a5 5 0 0 0 10 0c0-3.5-2.5-6-5-10Z" />
                <path d="M7 13c-2.5 0-4.5 1.8-4.5 4.2C5.2 17.6 7.5 16.5 9 15" />
                <path d="M17 13c2.5 0 4.5 1.8 4.5 4.2-2.7.4-5-.7-6.5-2.2" />
              </svg>
            </div>
            <div>
              <span className="font-serif-editorial text-xl font-bold tracking-tight text-wine block leading-none">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-wine font-bold">
                {BRAND_CONFIG.city}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1">
            {PRIMARY_NAV.filter((item) => {
              if (item.to === "/invitations" && !isAuthenticated) return false;
              return true;
            }).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `relative px-3 py-2 rounded-full text-[13.5px] font-medium tracking-[0.01em] transition-colors whitespace-nowrap flex items-center gap-1 ${
                    isActive
                      ? "text-wine font-semibold"
                      : "text-soft hover:text-wine"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 bg-shell/40 border border-shell rounded-full -z-10"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}

            {/* Discover Mega-Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={hubMenuOpen}
                onClick={() => {
                  setHubMenuOpen((o) => !o);
                  setRoleMenuOpen(false);
                  setNotifOpen(false);
                }}
                className={`px-3 py-2 rounded-full text-[13.5px] font-medium tracking-[0.01em] inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  [
                    "/events",
                    "/celebrities",
                    "/inspiration",
                    "/ai-planner",
                    "/rentals",
                    "/urgent",
                    "/compare",
                    "/become-a-vendor",
                  ].includes(location.pathname)
                    ? "bg-shell/40 border border-shell text-wine font-semibold"
                    : "text-soft hover:text-wine"
                }`}
              >
                <span>Discover</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${hubMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {hubMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 mt-2.5 w-[460px] bg-white/98 backdrop-blur-xl border border-shell rounded-2xl shadow-[0_24px_56px_rgba(133,14,46,0.18)] z-50 p-3 grid grid-cols-2 gap-1.5"
                  >
                    {HUB_ITEMS.map((hub) => {
                      const Icon = hub.icon;
                      return (
                        <Link
                          key={hub.to}
                          to={hub.to}
                          className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-cream border border-transparent hover:border-shell/60 transition-all"
                        >
                          <div className="w-8 h-8 rounded-lg bg-cream border border-shell/80 text-wine group-hover:bg-berry group-hover:text-cream flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ink group-hover:text-wine transition-colors">
                              {hub.label}
                            </p>
                            <p className="text-[11px] text-muted line-clamp-1">
                              {hub.sub}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/my-events"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold transition-all"
            >
              Create Your Event
            </Link>

            {compareVendorIds.length > 0 && (
              <Link
                to="/compare"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-shell text-xs font-semibold text-ink hover:border-wine transition-colors"
                title="Compare vendors"
              >
                <GitCompareArrows className="w-3.5 h-3.5 text-wine" />
                <span>{compareVendorIds.length}</span>
              </Link>
            )}

            <Link
              to="/shortlist"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-shell text-xs font-semibold text-ink hover:border-wine transition-colors"
              title="Wishlist"
            >
              <Heart className="w-3.5 h-3.5 text-wine" />
              <span>Wishlist ({savedVendorIds.length})</span>
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setRoleMenuOpen(false);
                  setHubMenuOpen(false);
                }}
                className="relative p-2 rounded-xl bg-white border border-shell text-ink hover:border-wine transition-colors"
                aria-label={
                  unreadCount
                    ? "Notifications, " + unreadCount + " unread"
                    : "Notifications"
                }
                aria-expanded={notifOpen}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-berry text-cream text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="fixed inset-x-2 top-[72px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-80 mt-2 bg-white border border-shell rounded-2xl shadow-[0_20px_50px_rgba(133,14,46,0.16)] z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-shell/60 flex items-center justify-between bg-cream">
                      <span className="text-xs font-bold uppercase tracking-wider text-wine">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-wine hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-shell/40">
                      {roleNotifications.length === 0 ? (
                        <p className="p-4 text-xs text-muted text-center">
                          No notifications yet.
                        </p>
                      ) : (
                        roleNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-cream transition-colors ${
                              !n.read ? "bg-shell/20" : ""
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-ink">
                                {n.title}
                              </span>
                              <span className="text-[10px] text-control">
                                {n.time}
                              </span>
                            </div>
                            <p className="text-xs text-muted mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auth: Login Button or Account Dropdown */}
            {!isAuthenticated || !user ? (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-2 sm:px-4 py-2 rounded-full luxury-gradient-btn text-cream text-xs font-semibold transition-transform hover:-translate-y-0.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  aria-label={roleLabel + " account"}
                  aria-expanded={roleMenuOpen}
                  onClick={() => {
                    setRoleMenuOpen((o) => !o);
                    setNotifOpen(false);
                    setHubMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center">
                    {user.role === "vendor" ? (
                      <Briefcase className="w-3.5 h-3.5" />
                    ) : user.role === "organizer" ? (
                      <QrCode className="w-3.5 h-3.5" />
                    ) : user.role === "superadmin" ? (
                      <Crown className="w-3.5 h-3.5 text-marigold" />
                    ) : user.role === "admin" ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {roleLabel}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                </button>

                <AnimatePresence>
                  {roleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-60 bg-white border border-shell rounded-2xl shadow-[0_20px_50px_rgba(133,14,46,0.16)] z-50 p-2"
                    >
                      <div className="px-3 py-2 border-b border-shell/50 mb-1.5">
                        <p className="text-xs font-bold text-ink truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {user.email}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-shell/35 text-[10px] font-semibold text-wine">
                          {roleLabel}
                        </span>
                      </div>

                      <Link
                        to={dashboardRoute}
                        onClick={() => setRoleMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-wine hover:bg-cream transition-colors"
                      >
                        <User className="w-3.5 h-3.5" />
                        My Dashboard
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-soft hover:bg-cream hover:text-wine transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="xl:hidden p-2 rounded-xl bg-white border border-shell text-wine"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <Modal
        open={mobileOpen}
        title="Navigation"
        onClose={() => setMobileOpen(false)}
      >
        <nav
          aria-label="Mobile"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) setMobileOpen(false);
          }}
        >
          <div>
            <div className="mt-4 space-y-1">
              {PRIMARY_NAV.filter((item) => {
                if (item.to === "/invitations" && !isAuthenticated)
                  return false;
                return true;
              }).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? "bg-shell/40 border border-shell text-wine font-semibold"
                        : "text-ink hover:bg-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/shortlist"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-white"
              >
                <span>My Shortlist</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-berry text-cream">
                  {savedVendorIds.length}
                </span>
              </NavLink>
              <div className="pt-2 mt-2 border-t border-shell/60">
                <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-control">
                  More Experiences & Tools
                </p>
                {HUB_ITEMS.map((hub) => (
                  <NavLink
                    key={hub.to}
                    to={hub.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium ${
                        isActive
                          ? "bg-shell/40 text-wine font-semibold"
                          : "text-soft hover:bg-white"
                      }`
                    }
                  >
                    {hub.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-shell/60 space-y-2 mt-4">
            {!isAuthenticated || !user ? (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full luxury-gradient-btn text-cream text-xs font-semibold"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            ) : (
              <div className="space-y-2">
                <div className="px-3 py-2 rounded-xl bg-white border border-shell/70">
                  <p className="text-xs font-bold text-ink truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-muted truncate">{roleLabel}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={dashboardRoute}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                  >
                    <User className="w-3.5 h-3.5" />
                    My Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white border border-shell text-soft text-xs font-semibold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>
      </Modal>
    </>
  );
};
