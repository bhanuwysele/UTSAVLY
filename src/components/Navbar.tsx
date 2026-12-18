import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Briefcase,
  ChevronDown,
  Crown,
  GitCompareArrows,
  Heart,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Package,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  X,
  Zap,
} from 'lucide-react';
import { BRAND_CONFIG } from '../data/brand';
import { useApp } from '../context/AppContext';
import { getDashboardRoute, getRoleLabel, useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const PRIMARY_NAV = [
  { label: 'Home', to: '/' },
  { label: 'Explore Services', to: '/services' },
  { label: 'Find Vendors', to: '/explore' },
  { label: 'My Events', to: '/my-events' },
  { label: 'Digital Invitations', to: '/invitations' },
];

const HUB_ITEMS = [
  { label: 'Explore Events', sub: 'Public shows, concerts & community listings', to: '/events', icon: Ticket },
  { label: 'Celebrity & Bookings', sub: 'Authorized appearances & live headliners', to: '/celebrities', icon: Crown },
  { label: 'Event Gallery', sub: 'Real Hyderabad celebrations & moodboards', to: '/inspiration', icon: Sparkles },
  { label: 'Equipment & Outfit Rentals', sub: 'Tents, AV, Lehengas & Jewellery', to: '/rentals', icon: Package },
  { label: 'Urgent 24–48h Services', sub: 'Last-minute verified dispatch', to: '/urgent', icon: Zap },
  { label: 'Compare Vendors', sub: 'Side-by-side itemized quote matrix', to: '/compare', icon: GitCompareArrows },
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
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setHubMenuOpen(false);
    setRoleMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  const roleNotifications = notifications.filter((n) => n.role === role || n.role === 'all');
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const activeRole = user?.role ?? role;
  const dashboardRoute = getDashboardRoute(activeRole);

  const handleLogout = () => {
    logout();
    setRoleMenuOpen(false);
    setMobileOpen(false);
    navigate('/', { replace: true });
  };

  const roleLabel = user ? getRoleLabel(user.role) : 'Guest';

  if (isAuthenticated && user && user.role !== 'customer') {
    return null;
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-[#FFF7F5]/95 backdrop-blur-xl border-b border-[#E8B7B7] shadow-[0_10px_32px_rgba(118,44,64,0.09)]'
            : 'bg-[#FFF7F5]/85 backdrop-blur-lg border-b border-[#E8B7B7]/50'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl luxury-gradient-btn text-[#FFF7F5] flex items-center justify-center shadow-[0_4px_16px_rgba(118,44,64,0.28)] transition-transform group-hover:scale-105">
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
              <span className="font-serif-editorial text-xl font-bold tracking-tight text-[#762C40] block leading-none">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#D5AA70] font-bold">
                {BRAND_CONFIG.city}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1">
            {PRIMARY_NAV.filter((item) => {
  if (item.to === '/explore' && (!isAuthenticated || user?.role === 'customer')) return false;
  if ((item.to === '/my-events' || item.to === '/invitations') && !isAuthenticated) return false;
  return true;
}).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative px-3 py-2 rounded-full text-[13.5px] font-medium tracking-[0.01em] transition-colors whitespace-nowrap flex items-center gap-1 ${
                    isActive
                      ? 'text-[#762C40] font-semibold'
                      : 'text-[#5C3B44] hover:text-[#762C40]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 bg-[#E8B7B7]/40 border border-[#E8B7B7] rounded-full -z-10"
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
                onClick={() => {
                  setHubMenuOpen((o) => !o);
                  setRoleMenuOpen(false);
                  setNotifOpen(false);
                }}
                className={`px-3 py-2 rounded-full text-[13.5px] font-medium tracking-[0.01em] inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  ['/events', '/celebrities', '/inspiration', '/ai-planner', '/rentals', '/urgent', '/compare', '/become-a-vendor'].includes(
                    location.pathname
                  )
                    ? 'bg-[#E8B7B7]/40 border border-[#E8B7B7] text-[#762C40] font-semibold'
                    : 'text-[#5C3B44] hover:text-[#762C40]'
                }`}
              >
                <span>Discover</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${hubMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {hubMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 mt-2.5 w-[460px] bg-white/98 backdrop-blur-xl border border-[#E8B7B7] rounded-2xl shadow-[0_24px_56px_rgba(118,44,64,0.18)] z-50 p-3 grid grid-cols-2 gap-1.5"
                  >
                    {HUB_ITEMS.map((hub) => {
                      const Icon = hub.icon;
                      return (
                        <Link
                          key={hub.to}
                          to={hub.to}
                          className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FFF7F5] border border-transparent hover:border-[#E8B7B7]/60 transition-all"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#FFF7F5] border border-[#E8B7B7]/80 text-[#762C40] group-hover:bg-[#762C40] group-hover:text-[#FFF7F5] flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#2C161D] group-hover:text-[#762C40] transition-colors">{hub.label}</p>
                            <p className="text-[11px] text-[#6E5058] line-clamp-1">{hub.sub}</p>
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
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold transition-all"
            >
              Create Your Event
            </Link>

            {compareVendorIds.length > 0 && (
              <Link
                to="/compare"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#E8B7B7] text-xs font-semibold text-[#2C161D] hover:border-[#762C40] transition-colors"
                title="Compare vendors"
              >
                <GitCompareArrows className="w-3.5 h-3.5 text-[#762C40]" />
                <span>{compareVendorIds.length}</span>
              </Link>
            )}

            <Link
              to="/dashboard/customer?tab=saved"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#E8B7B7] text-xs font-semibold text-[#2C161D] hover:border-[#762C40] transition-colors"
              title="Wishlist"
            >
              <Heart className="w-3.5 h-3.5 text-[#762C40]" />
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
                className="relative p-2 rounded-xl bg-white border border-[#E8B7B7] text-[#2C161D] hover:border-[#762C40] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#762C40] text-[#FFF7F5] text-[10px] font-bold flex items-center justify-center">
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
                    className="absolute right-0 mt-2 w-80 bg-white border border-[#E8B7B7] rounded-2xl shadow-[0_20px_50px_rgba(118,44,64,0.16)] z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-[#E8B7B7]/60 flex items-center justify-between bg-[#FFF7F5]">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#762C40]">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#762C40] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E8B7B7]/40">
                      {roleNotifications.length === 0 ? (
                        <p className="p-4 text-xs text-[#6E5058] text-center">No notifications yet.</p>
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
                            className={`w-full text-left px-4 py-3 hover:bg-[#FFF7F5] transition-colors ${
                              !n.read ? 'bg-[#E8B7B7]/20' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#2C161D]">{n.title}</span>
                              <span className="text-[10px] text-[#8A6872]">{n.time}</span>
                            </div>
                            <p className="text-xs text-[#6E5058] mt-0.5 line-clamp-2">{n.message}</p>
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold transition-transform hover:-translate-y-0.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setRoleMenuOpen((o) => !o);
                    setNotifOpen(false);
                    setHubMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center">
                    {user.role === 'vendor' ? (
                      <Briefcase className="w-3.5 h-3.5" />
                    ) : user.role === 'organizer' ? (
                      <QrCode className="w-3.5 h-3.5" />
                    ) : user.role === 'superadmin' ? (
                      <Crown className="w-3.5 h-3.5 text-[#D5AA70]" />
                    ) : user.role === 'admin' ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <span className="hidden sm:inline max-w-[120px] truncate">{roleLabel}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                </button>

                <AnimatePresence>
                  {roleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-60 bg-white border border-[#E8B7B7] rounded-2xl shadow-[0_20px_50px_rgba(118,44,64,0.16)] z-50 p-2"
                    >
                      <div className="px-3 py-2 border-b border-[#E8B7B7]/50 mb-1.5">
                        <p className="text-xs font-bold text-[#2C161D] truncate">{user.name}</p>
                        <p className="text-[11px] text-[#6E5058] truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#E8B7B7]/35 text-[10px] font-semibold text-[#762C40]">
                          {roleLabel}
                        </span>
                      </div>

                      <Link
                        to={dashboardRoute}
                        onClick={() => setRoleMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#762C40] hover:bg-[#FFF7F5] transition-colors"
                      >
                        <User className="w-3.5 h-3.5" />
                        My Dashboard
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#5C3B44] hover:bg-[#FFF7F5] hover:text-[#762C40] transition-colors cursor-pointer"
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
              className="xl:hidden p-2 rounded-xl bg-white border border-[#E8B7B7] text-[#762C40]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[75] xl:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#2C161D]/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 bottom-0 w-76 bg-[#FFF7F5] text-[#2C161D] border-l border-[#E8B7B7] shadow-2xl p-5 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E8B7B7]/60">
                  <span className="font-serif-editorial text-lg font-bold text-[#762C40]">
                    {BRAND_CONFIG.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-lg text-[#6E5058] hover:bg-[#E8B7B7]/30"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-1">
                  {PRIMARY_NAV.filter((item) => {
  if (item.to === '/explore' && (!isAuthenticated || user?.role === 'customer')) return false;
  if ((item.to === '/my-events' || item.to === '/invitations') && !isAuthenticated) return false;
  return true;
}).map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-[#E8B7B7]/40 border border-[#E8B7B7] text-[#762C40] font-semibold'
                            : 'text-[#2C161D] hover:bg-white'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                  <NavLink
                    to="/dashboard/customer?tab=saved"
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#2C161D] hover:bg-white"
                  >
                    <span>My Shortlist</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#762C40] text-[#FFF7F5]">
                      {savedVendorIds.length}
                    </span>
                  </NavLink>
                  <div className="pt-2 mt-2 border-t border-[#E8B7B7]/60">
                    <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8A6872]">
                      More Experiences & Tools
                    </p>
                    {HUB_ITEMS.map((hub) => (
                      <NavLink
                        key={hub.to}
                        to={hub.to}
                        className={({ isActive }) =>
                          `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium ${
                            isActive
                              ? 'bg-[#E8B7B7]/40 text-[#762C40] font-semibold'
                              : 'text-[#5C3B44] hover:bg-white'
                          }`
                        }
                      >
                        {hub.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8B7B7]/60 space-y-2 mt-4">
                {!isAuthenticated || !user ? (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <div className="px-3 py-2 rounded-xl bg-white border border-[#E8B7B7]/70">
                      <p className="text-xs font-bold text-[#2C161D] truncate">{user.name}</p>
                      <p className="text-[11px] text-[#6E5058] truncate">{roleLabel}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to={dashboardRoute}
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                      >
                        <User className="w-3.5 h-3.5" />
                        My Dashboard
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white border border-[#E8B7B7] text-[#5C3B44] text-xs font-semibold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
