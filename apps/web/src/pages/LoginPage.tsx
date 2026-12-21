import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CalendarCheck2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { DEMO_ACCOUNTS, getDashboardRoute, useAuth } from '../context/AuthContext';
import { BRAND_CONFIG } from '../data/brand';
import { UserRole } from '../types';
import { AtmosphericCanvas } from '../components/ui/AtmosphericCanvas';
import { PageTransition } from '../components/ui/PageTransition';

const PORTAL_META: Record<
  UserRole,
  { title: string; subtitle: string; cta: string; badge: string }
> = {
  customer: {
    title: 'Customer Sign In',
    subtitle: 'Access your event folders, compare vendors, request quotations & manage bookings.',
    cta: 'Sign In as Customer',
    badge: 'Customer Portal',
  },
  vendor: {
    title: 'Vendor Studio Sign In',
    subtitle: 'Manage studio portfolios, view customer requirement briefs & issue itemized quotes.',
    cta: 'Sign In to Vendor Studio',
    badge: 'Vendor Partner',
  },
  organizer: {
    title: 'Event Organizer Console',
    subtitle: 'Publish public events, manage ticket tiers, check-in QR passes & livestreams.',
    cta: 'Sign In as Organizer',
    badge: 'Event Organizer',
  },
  admin: {
    title: 'Operations Admin Portal',
    subtitle: 'Review vendor verifications, event approvals, bookings & support resolutions.',
    cta: 'Sign In as Admin',
    badge: 'General Admin',
  },
  superadmin: {
    title: 'Super Admin Governance',
    subtitle: 'Full platform configuration, revenue ledgers, permissions & audit control.',
    cta: 'Sign In as Super Admin',
    badge: 'Executive Control',
  },
};

export const LoginPage: React.FC = () => {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [role, setRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showGovernance, setShowGovernance] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    if (user.role === 'vendor' && user.profileCompleted === false) {
      return <Navigate to="/become-a-vendor" replace />;
    }
    return <Navigate to={getDashboardRoute(user.role)} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, role);
    if (!res.ok || !res.user) {
      setError(res.error || 'Unable to sign in.');
      return;
    }
    setError('');
    if (res.user.role === 'vendor' && res.user.profileCompleted === false) {
      navigate('/become-a-vendor', { replace: true });
      return;
    }
    if (res.user.role === 'customer' && redirectFrom) {
      navigate(redirectFrom, { replace: true });
      return;
    }
    navigate(getDashboardRoute(res.user.role), { replace: true });
  };

  const selectPortalRole = (selectedRole: UserRole, autoFillDemo = false) => {
    setRole(selectedRole);
    setError('');
    if (autoFillDemo) {
      setEmail(DEMO_ACCOUNTS[selectedRole].email);
      setPassword(DEMO_ACCOUNTS[selectedRole].password);
    } else {
      setEmail('');
      setPassword('');
    }
  };

  const meta = PORTAL_META[role];

  return (
    <PageTransition>
      <section className="relative min-h-[calc(100vh-72px)] flex items-center justify-center py-12 px-4 sm:px-6 overflow-hidden bg-[#29282B]">
        <AtmosphericCanvas variant="hero" />

        <div className="relative z-10 w-full max-w-md space-y-4">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-[#C6A36A]/35">
            {/* Brand Header */}
            <div className="text-center mb-6">
              <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
                <div className="w-10 h-10 rounded-xl luxury-gradient-btn flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-[#F7F2EA]" />
                </div>
                <div className="text-left">
                  <span className="font-serif-editorial text-2xl font-bold tracking-tight text-[#F7F2EA] block leading-none">
                    {BRAND_CONFIG.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#C6A36A] font-bold">
                    {BRAND_CONFIG.city}
                  </span>
                </div>
              </Link>

              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-[#713447]/60 border border-[#C6A36A]/35 text-[#C6A36A] mb-2">
                {meta.badge}
              </span>
              <h1 className="font-serif-editorial text-3xl font-semibold text-[#F7F2EA]">
                {meta.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#D9C9CF] mt-1">{meta.subtitle}</p>
            </div>

            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#713447]/70 border border-[#D48789]/55 text-xs font-medium text-[#F7F2EA]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#C6A36A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={role === 'vendor' ? 'text' : 'email'}
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3 py-2.5 text-sm font-medium bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A] text-[#F7F2EA] placeholder:text-[#D9C9CF]/50 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => selectPortalRole(role, true)}
                    className="text-[11px] font-semibold text-[#C6A36A] hover:underline cursor-pointer"
                  >
                    Fill demo account
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#C6A36A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm font-medium bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A] text-[#F7F2EA] placeholder:text-[#D9C9CF]/50 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D9C9CF] hover:text-[#C6A36A] transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full luxury-gradient-btn text-sm cursor-pointer"
              >
                {meta.cta}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {role === 'customer' && (
              <p className="mt-4 text-center text-xs text-[#D9C9CF]">
                New to UTSAVLY?{' '}
                <Link to="/register" className="font-semibold text-[#C6A36A] hover:underline">
                  Create a Customer Account
                </Link>
              </p>
            )}

            {/* Progressive Partner & Governance Switchers Below Primary Form */}
            <div className="mt-6 pt-5 border-t border-white/12 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] text-center">
                {role === 'customer' ? 'Are you a partner or host?' : 'Switch sign-in portal'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {role !== 'customer' && (
                  <button
                    type="button"
                    onClick={() => selectPortalRole('customer')}
                    className="col-span-2 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#29282B] border border-white/15 text-xs font-semibold text-[#F7F2EA] hover:border-[#C6A36A] transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#C6A36A]" />
                    Sign in as Customer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => selectPortalRole('vendor')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    role === 'vendor'
                      ? 'bg-[#713447] border-[#C6A36A] text-[#F7F2EA]'
                      : 'bg-[#29282B]/80 border-white/12 text-[#D9C9CF] hover:border-[#C6A36A]/55 hover:text-[#F7F2EA]'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#C6A36A]" />
                  Sign in as Vendor
                </button>
                <button
                  type="button"
                  onClick={() => selectPortalRole('organizer')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    role === 'organizer'
                      ? 'bg-[#713447] border-[#C6A36A] text-[#F7F2EA]'
                      : 'bg-[#29282B]/80 border-white/12 text-[#D9C9CF] hover:border-[#C6A36A]/55 hover:text-[#F7F2EA]'
                  }`}
                >
                  <CalendarCheck2 className="w-3.5 h-3.5 text-[#D48789]" />
                  Event Organizer
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowGovernance((v) => !v)}
                  className="text-[11px] font-medium text-[#D9C9CF]/75 hover:text-[#C6A36A] inline-flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3 h-3" />
                  {showGovernance ? 'Hide Governance Access' : 'Platform Governance (Admin / Super Admin)'}
                </button>

                {showGovernance && (
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => selectPortalRole('admin')}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        role === 'admin'
                          ? 'bg-[#713447] border-[#C6A36A] text-[#F7F2EA]'
                          : 'bg-[#29282B]/80 border-white/12 text-[#D9C9CF] hover:border-[#C6A36A]/55'
                      }`}
                    >
                      Admin Console
                    </button>
                    <button
                      type="button"
                      onClick={() => selectPortalRole('superadmin')}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        role === 'superadmin'
                          ? 'bg-[#713447] border-[#C6A36A] text-[#F7F2EA]'
                          : 'bg-[#29282B]/80 border-white/12 text-[#D9C9CF] hover:border-[#C6A36A]/55'
                      }`}
                    >
                      Super Admin
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
