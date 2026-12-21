import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Briefcase,
  Camera,
  ChevronDown,
  Crown,
  FolderPlus,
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
  User,
  X,
  Zap,
} from 'lucide-react';
import { BRAND_CONFIG } from '../data/brand';
import { useApp } from '../context/AppContext';
import { getDashboardRoute, getRoleLabel, useAuth } from '../context/AuthContext';
import { CreateEventQuickModal } from './CreateEventQuickModal';

const DISCOVER_ITEMS = [
  {
    label: 'Digital Creations',
    sub: 'Digital invitations, UPI gifting hub & shared QR albums',
    to: '/invitations',
    icon: Mail,
    tone: 'bg-[#713447]/45 text-[#C6A36A]',
  },
  {
    label: 'Event Inspiration Gallery',
    sub: 'Curated real celebration portfolios & styling moodboards',
    to: '/inspiration',
    icon: Sparkles,
    tone: 'bg-[#713447]/45 text-[#D48789]',
  },
  {
    label: 'Themed Miniature Setups',
    sub: 'Custom scaled mandap & celebration dioramas',
    to: '/explore?category=themed-miniature-setup',
    icon: Sparkles,
    tone: 'bg-[#713447]/45 text-[#C6A36A]',
  },
  {
    label: 'Celebrity & Special Appearances',
    sub: 'Verified actors, singers & keynote headliners',
    to: '/celebrities',
    icon: Crown,
    tone: 'bg-[#713447]/45 text-[#C6A36A]',
  },
  {
    label: 'Pre-Wedding Destinations',
    sub: 'Heritage courtyards, lakeside lawns & glasshouses',
    to: '/explore?category=pre-wedding-locations',
    icon: Camera,
    tone: 'bg-[#713447]/45 text-[#D48789]',
  },
  {
    label: 'Equipment, Outfit & Jewellery Rentals',
    sub: 'Chairs, AV setups, bridal couture & heritage jewellery',
    to: '/rentals',
    icon: Package,
    tone: 'bg-[#713447]/45 text-[#C6A36A]',
  },
  {
    label: 'Urgent 24–48h Dispatch',
    sub: 'Last-minute verified halls, catering & crews',
    to: '/urgent',
    icon: Zap,
    tone: 'bg-[#713447]/45 text-[#D48789]',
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
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [createEventOpen, setCreateEventOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDiscoverOpen(false);
    setRoleMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname, location.search]);

  // Admin / SuperAdmin uses AdminLayout sidebar
  if (isAuthenticated && user && (user.role === 'admin' || user.role === 'superadmin')) {
    return null;
  }

  const isVendor = isAuthenticated && user?.role === 'vendor';
  const isOrganizer = isAuthenticated && user?.role === 'organizer';
  const isCustomer = isAuthenticated && user?.role === 'customer';

  const roleNotifications = notifications.filter((n) => n.role === role || n.role === 'all');
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const activeRole = user?.role ?? role;
  const dashboardRoute = getDashboardRoute(activeRole);
  const roleLabel = user ? getRoleLabel(user.role) : 'Guest';

  const handleLogout = () => {
    logout();
    setRoleMenuOpen(false);
    setMobileOpen(false);
    navigate('/', { replace: true });
  };

  const discoverPaths = [
    '/invitations',
    '/celebrities',
    '/rentals',
    '/urgent',
    '/inspiration',
  ];
  const isDiscoverActive =
    discoverPaths.includes(location.pathname) ||
    location.search.includes('themed-miniature-setup') ||
    location.search.includes('pre-wedding-locations');

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-[#29282B]/92 backdrop-blur-xl border-b border-[#C6A36A]/25 shadow-[0_12px_36px_rgba(14,7,10,0.5)]'
            : 'bg-[#29282B]/72 backdrop-blur-lg border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link
            to={isVendor ? '/dashboard/vendor' : isOrganizer ? '/dashboard/organizer' : '/'}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <span className="w-9 h-9 rounded-xl luxury-gradient-btn flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#F7F2EA]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d="M12 3C9.5 7 7 9.5 7 13a5 5 0 0 0 10 0c0-3.5-2.5-6-5-10Z" />
                <path d="M7 13c-2.5 0-4.5 1.8-4.5 4.2C5.2 17.6 7.5 16.5 9 15" />
                <path d="M17 13c2.5 0 4.5 1.8 4.5 4.2-2.7.4-5-.7-6.5-2.2" />
              </svg>
            </span>
            <div>
              <span className="font-serif-editorial text-xl font-bold tracking-[0.08em] text-[#F7F2EA] block leading-none">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#C6A36A] font-bold">
                {BRAND_CONFIG.city}
              </span>
            </div>
          </Link>

          {/* Center Navigation */}
          {isVendor ? (
            <nav className="hidden lg:flex items-center gap-2" aria-label="Vendor Navigation">
              <NavLink
                to="/dashboard/vendor"
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#351321] border border-[#C6A36A]/45 text-[#C6A36A]'
                      : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                Vendor Studio
              </NavLink>
              <NavLink
                to="/inspiration"
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#351321] border border-[#C6A36A]/45 text-[#C6A36A]'
                      : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                Event Inspiration Gallery
              </NavLink>
            </nav>
          ) : isOrganizer ? (
            <nav className="hidden lg:flex items-center gap-2" aria-label="Organizer Navigation">
              <NavLink
                to="/dashboard/organizer"
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#351321] border border-[#C6A36A]/45 text-[#C6A36A]'
                      : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                Organizer Console
              </NavLink>
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#351321] border border-[#C6A36A]/45 text-[#C6A36A]'
                      : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                Public Events
              </NavLink>
              <NavLink
                to="/inspiration"
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#351321] border border-[#C6A36A]/45 text-[#C6A36A]'
                      : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                Event Inspiration Gallery
              </NavLink>
            </nav>
          ) : (
            <nav className="hidden xl:flex items-center gap-1" aria-label="Primary">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `relative px-3.5 py-2 rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#F7F2EA] font-semibold' : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Home</span>
                    {isActive && (
                      <motion.span
                        layoutId="utsav-nav-pill"
                        className="absolute inset-0 bg-[#351321]/85 border border-[#C6A36A]/45 rounded-full -z-10"
                      />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink
                to="/services"
                className={({ isActive }) => {
                  const active =
                    (isActive || location.pathname === '/explore') && !isDiscoverActive;
                  return `relative px-3.5 py-2 rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    active ? 'text-[#F7F2EA] font-semibold' : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`;
                }}
              >
                {({ isActive }) => {
                  const active =
                    (isActive || location.pathname === '/explore') && !isDiscoverActive;
                  return (
                    <>
                      <span>Explore Services</span>
                      {active && (
                        <motion.span
                          layoutId="utsav-nav-pill"
                          className="absolute inset-0 bg-[#351321]/85 border border-[#C6A36A]/45 rounded-full -z-10"
                        />
                      )}
                    </>
                  );
                }}
              </NavLink>

              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `relative px-3.5 py-2 rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#F7F2EA] font-semibold' : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Explore Events</span>
                    {isActive && (
                      <motion.span
                        layoutId="utsav-nav-pill"
                        className="absolute inset-0 bg-[#351321]/85 border border-[#C6A36A]/45 rounded-full -z-10"
                      />
                    )}
                  </>
                )}
              </NavLink>

              {/* Discover Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setDiscoverOpen((o) => !o);
                    setRoleMenuOpen(false);
                    setNotifOpen(false);
                  }}
                  className={`px-3.5 py-2 rounded-full text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                    isDiscoverActive
                      ? 'bg-[#351321]/85 border border-[#C6A36A]/45 text-[#F7F2EA] font-semibold'
                      : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                  }`}
                >
                  <span>Discover</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      discoverOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {discoverOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 mt-2.5 w-[520px] bg-[#351321]/96 backdrop-blur-2xl border border-[#C6A36A]/30 rounded-2xl shadow-[0_24px_56px_rgba(14,7,10,0.65)] z-50 p-3 grid grid-cols-2 gap-1.5"
                    >
                      {DISCOVER_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#713447]/40 border border-transparent hover:border-[#C6A36A]/30 transition-all"
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${item.tone}`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#F7F2EA] group-hover:text-[#C6A36A] transition-colors">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-[#D9C9CF] line-clamp-1">{item.sub}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Customer-Only Navigation */}
              {isCustomer && (
                <NavLink
                  to="/my-events"
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                      isActive || location.pathname.startsWith('/my-events')
                        ? 'bg-[#351321]/85 border border-[#C6A36A]/45 text-[#F7F2EA] font-semibold'
                        : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                    }`
                  }
                >
                  My Events
                </NavLink>
              )}
            </nav>
          )}

          {/* Right Action Cluster: Create Your Event (Customer) + Shortlist + Compare (Customer) + Notifications + Login */}
          <div className="flex items-center gap-2 shrink-0">
            {isCustomer && (
              <button
                type="button"
                onClick={() => setCreateEventOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#351321] border border-[#C6A36A]/50 text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#351321] text-xs font-semibold transition-all cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>Create Your Event</span>
              </button>
            )}

            {/* Shortlist Heart Symbol (allowed for guests & customers) + Compare Symbol (customers) before Notification */}
            {!isVendor && !isOrganizer && (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/shortlist"
                  title="My Shortlist"
                  aria-label="My Shortlist"
                  className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full border transition-all ${
                    location.pathname === '/shortlist'
                      ? 'bg-[#713447] border-[#D48789] text-[#F7F2EA]'
                      : 'bg-[#351321]/70 border-white/15 text-[#F7F2EA] hover:border-[#D48789] hover:text-[#D48789]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      savedVendorIds.length > 0 ? 'fill-[#D48789] text-[#D48789]' : ''
                    }`}
                  />
                  <span className="hidden md:inline text-[11px] font-semibold">Shortlist</span>
                  {savedVendorIds.length > 0 && (
                    <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#D48789] text-[#351321] text-[10px] font-bold flex items-center justify-center">
                      {savedVendorIds.length}
                    </span>
                  )}
                </Link>

                {!isVendor && !isOrganizer && (
                  <Link
                    to="/compare"
                    title="Compare Different Vendors"
                    aria-label="Compare Vendors"
                    className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full border transition-all ${
                      location.pathname === '/compare'
                        ? 'bg-[#713447] border-[#C6A36A] text-[#C6A36A]'
                        : 'bg-[#351321]/70 border-white/15 text-[#F7F2EA] hover:border-[#C6A36A] hover:text-[#C6A36A]'
                    }`}
                  >
                    <GitCompareArrows className="w-4 h-4 text-[#C6A36A]" />
                    <span className="hidden md:inline text-[11px] font-semibold">Compare</span>
                    {compareVendorIds.length > 0 && (
                      <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#C6A36A] text-[#351321] text-[10px] font-bold flex items-center justify-center">
                        {compareVendorIds.length}
                      </span>
                    )}
                  </Link>
                )}
              </div>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setRoleMenuOpen(false);
                  setDiscoverOpen(false);
                }}
                className="relative p-2 rounded-full bg-[#351321]/70 border border-white/15 text-[#F7F2EA] hover:text-[#C6A36A] hover:border-[#C6A36A]/55 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#C6A36A] text-[#351321] text-[10px] font-bold flex items-center justify-center">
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
                    className="absolute right-0 mt-2.5 w-80 bg-[#351321]/96 backdrop-blur-2xl border border-[#C6A36A]/30 rounded-2xl shadow-[0_24px_56px_rgba(14,7,10,0.7)] z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-white/12 flex items-center justify-between bg-[#29282B]/70">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#C6A36A]">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#D48789] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
                      {roleNotifications.length === 0 ? (
                        <p className="p-4 text-xs text-[#D9C9CF] text-center">No notifications yet.</p>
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
                            className={`w-full text-left px-4 py-3 hover:bg-white/6 transition-colors ${
                              !n.read ? 'bg-[#713447]/35' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#F7F2EA]">{n.title}</span>
                              <span className="text-[10px] text-[#D9C9CF]">{n.time}</span>
                            </div>
                            <p className="text-xs text-[#D9C9CF] mt-0.5 line-clamp-2">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Separate Login / Account Button */}
            {!isAuthenticated || !user ? (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full luxury-gradient-btn text-xs transition-transform"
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
                    setDiscoverOpen(false);
                  }}
                  className="inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full luxury-gradient-btn text-xs cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    {user.role === 'vendor' ? (
                      <Briefcase className="w-3 h-3" />
                    ) : user.role === 'organizer' ? (
                      <QrCode className="w-3 h-3" />
                    ) : user.role === 'superadmin' ? (
                      <Crown className="w-3 h-3 text-[#C6A36A]" />
                    ) : user.role === 'admin' ? (
                      <ShieldCheck className="w-3 h-3" />
                    ) : (
                      <User className="w-3 h-3" />
                    )}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate">{roleLabel}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                </button>

                <AnimatePresence>
                  {roleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2.5 w-60 bg-[#351321]/96 backdrop-blur-2xl border border-[#C6A36A]/30 rounded-2xl shadow-[0_24px_56px_rgba(14,7,10,0.7)] z-50 p-2"
                    >
                      <div className="px-3 py-2 border-b border-white/12 mb-1.5">
                        <p className="text-xs font-bold text-[#F7F2EA] truncate">{user.name}</p>
                        <p className="text-[11px] text-[#D9C9CF] truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#713447]/65 text-[10px] font-semibold text-[#C6A36A]">
                          {roleLabel}
                        </span>
                      </div>

                      <Link
                        to={dashboardRoute}
                        onClick={() => setRoleMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#C6A36A] hover:bg-white/8 transition-colors"
                      >
                        <User className="w-3.5 h-3.5" />
                        My Dashboard
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#D9C9CF] hover:bg-white/8 hover:text-[#D48789] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="xl:hidden p-2 rounded-full bg-[#351321]/70 border border-white/15 text-[#F7F2EA]"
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
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 bottom-0 w-76 bg-[#351321] text-[#F7F2EA] border-l border-[#C6A36A]/25 shadow-2xl p-5 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/12">
                  <span className="font-serif-editorial text-lg font-bold text-[#C6A36A]">
                    {BRAND_CONFIG.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-lg text-[#D9C9CF] hover:bg-white/10"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {!isVendor && !isOrganizer && (
                  <div className="mt-4 space-y-1">
                    <NavLink to="/" end className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Home
                    </NavLink>
                    <NavLink to="/services" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Explore Services
                    </NavLink>
                    <NavLink to="/events" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Explore Events
                    </NavLink>
                    <NavLink to="/shortlist" className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      <span className="inline-flex items-center gap-2">
                        <Heart className="w-4 h-4 text-[#D48789]" />
                        My Shortlist
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#D48789] text-[#351321] font-bold">
                        {savedVendorIds.length}
                      </span>
                    </NavLink>

                    {isCustomer && (
                      <>
                        <NavLink to="/compare" className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                          <span className="inline-flex items-center gap-2">
                            <GitCompareArrows className="w-4 h-4 text-[#C6A36A]" />
                            Compare Vendors
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-[#C6A36A] text-[#351321] font-bold">
                            {compareVendorIds.length}
                          </span>
                        </NavLink>
                        <NavLink to="/my-events" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                          My Events
                        </NavLink>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            setCreateEventOpen(true);
                          }}
                          className="w-full mt-2 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#713447]/60 border border-[#C6A36A]/45 text-[#C6A36A] text-xs font-bold"
                        >
                          <FolderPlus className="w-4 h-4" />
                          Create Your Event
                        </button>
                      </>
                    )}

                    <div className="pt-3 mt-3 border-t border-white/12 space-y-1">
                      <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9C9CF]">
                        Discover
                      </p>
                      {DISCOVER_ITEMS.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className="block px-3.5 py-2 rounded-xl text-xs font-medium text-[#D9C9CF] hover:bg-white/8 hover:text-[#C6A36A]"
                        >
                          {item.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )}

                {isVendor && (
                  <div className="mt-4 space-y-1">
                    <NavLink to="/dashboard/vendor" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Vendor Studio
                    </NavLink>
                    <NavLink to="/inspiration" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Event Inspiration Gallery
                    </NavLink>
                  </div>
                )}

                {isOrganizer && (
                  <div className="mt-4 space-y-1">
                    <NavLink to="/dashboard/organizer" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Organizer Console
                    </NavLink>
                    <NavLink to="/events" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Public Events
                    </NavLink>
                    <NavLink to="/inspiration" className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/8">
                      Event Inspiration Gallery
                    </NavLink>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/12 mt-4">
                {!isAuthenticated || !user ? (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full luxury-gradient-btn text-xs"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white/8 border border-white/15 text-xs font-semibold text-[#F7F2EA]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <CreateEventQuickModal open={createEventOpen} onClose={() => setCreateEventOpen(false)} />
    </>
  );
};
