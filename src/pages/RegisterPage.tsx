import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, User, UserCheck } from 'lucide-react';
import { getDashboardRoute, useAuth } from '../context/AuthContext';
import { BRAND_CONFIG } from '../data/brand';
import { UserRole } from '../types';
import { AtmosphericCanvas } from '../components/ui/AtmosphericCanvas';
import { PageTransition } from '../components/ui/PageTransition';

const REGISTER_ROLES: { value: UserRole; label: string }[] = [
  { value: 'customer', label: 'Customer' },
  { value: 'vendor', label: 'Vendor / Service Provider' },
  { value: 'organizer', label: 'Event Organizer' },
];

export const RegisterPage: React.FC = () => {
  const { user, isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    if (user.role === 'vendor' && user.profileCompleted === false) {
      return <Navigate to="/become-a-vendor" replace />;
    }
    return <Navigate to={getDashboardRoute(user.role)} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const res = register(fullName, email, password, role);
    if (!res.ok || !res.user) {
      setError(res.error || 'Unable to create account.');
      return;
    }
    setError('');
    if (res.user.role === 'vendor') {
      navigate('/become-a-vendor', { replace: true });
    } else {
      navigate(getDashboardRoute(res.user.role), { replace: true });
    }
  };

  return (
    <PageTransition>
      <section className="relative min-h-[calc(100vh-72px)] flex items-center justify-center py-12 px-4 sm:px-6 overflow-hidden">
        <AtmosphericCanvas variant="hero" />

        <div className="relative z-10 w-full max-w-md">
          <div className="bg-white/95 backdrop-blur-xl border border-[#E8B7B7] rounded-3xl shadow-[0_24px_64px_rgba(118,44,64,0.14)] p-6 sm:p-8">
            {/* Brand Header */}
            <div className="text-center mb-6">
              <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
                <div className="w-10 h-10 rounded-xl luxury-gradient-btn text-[#FFF7F5] flex items-center justify-center shadow-[0_4px_16px_rgba(118,44,64,0.28)]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <span className="font-serif-editorial text-2xl font-bold tracking-tight text-[#762C40] block leading-none">
                    {BRAND_CONFIG.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#D5AA70] font-bold">
                    {BRAND_CONFIG.city}
                  </span>
                </div>
              </Link>

              <h1 className="font-serif-editorial text-3xl font-semibold text-[#2C161D]">
                Create Your Account
              </h1>
              <p className="text-sm text-[#6E5058] mt-1">
                Join Utsavly to plan celebrations, manage vendors, or host events.
              </p>
            </div>

            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#762C40]/10 border border-[#762C40]/30 text-xs font-medium text-[#762C40]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B44] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#762C40] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Ananya Rao"
                    className="w-full pl-10 pr-3 py-2.5 text-sm font-medium bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl focus:outline-none focus:bg-white focus:border-[#762C40] focus:ring-2 focus:ring-[#762C40]/15 text-[#2C161D] placeholder:text-[#8A6872] transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B44] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#762C40] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3 py-2.5 text-sm font-medium bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl focus:outline-none focus:bg-white focus:border-[#762C40] focus:ring-2 focus:ring-[#762C40]/15 text-[#2C161D] placeholder:text-[#8A6872] transition-all"
                  />
                </div>
              </div>

              {/* Register As */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B44] mb-1.5">
                  Register As
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-[#762C40] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value as UserRole);
                      if (error) setError('');
                    }}
                    className="w-full pl-10 pr-3 py-2.5 text-sm font-medium bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl focus:outline-none focus:bg-white focus:border-[#762C40] focus:ring-2 focus:ring-[#762C40]/15 text-[#2C161D] transition-all"
                  >
                    {REGISTER_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B44] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#762C40] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 text-sm font-medium bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl focus:outline-none focus:bg-white focus:border-[#762C40] focus:ring-2 focus:ring-[#762C40]/15 text-[#2C161D] placeholder:text-[#8A6872] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E5058] hover:text-[#762C40] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5C3B44] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#762C40] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Re-enter your password"
                    className="w-full pl-10 pr-3 py-2.5 text-sm font-medium bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl focus:outline-none focus:bg-white focus:border-[#762C40] focus:ring-2 focus:ring-[#762C40]/15 text-[#2C161D] placeholder:text-[#8A6872] transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full luxury-gradient-btn text-[#FFF7F5] text-sm font-semibold transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                Register
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#6E5058]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#762C40] hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
