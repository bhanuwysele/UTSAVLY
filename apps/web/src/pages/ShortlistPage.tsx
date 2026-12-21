import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  FolderPlus,
  GitCompareArrows,
  Heart,
  Lock,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getCategoryBySlug } from '../data/categories';
import { formatINR } from '../utils/format';
import { VendorCard } from '../components/VendorCard';
import { MoveToEventModal } from '../components/MoveToEventModal';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';
import { Vendor } from '../types';

export const ShortlistPage: React.FC = () => {
  const {
    vendors,
    savedVendorIds,
    compareVendorIds,
    toggleCompareVendor,
    clearCompare,
    showToast,
  } = useApp();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [moveVendor, setMoveVendor] = useState<Vendor | null>(null);
  const isCustomer = isAuthenticated && user?.role === 'customer';

  const savedVendors = vendors.filter((v) => savedVendorIds.includes(v.id));
  const comparedVendors = vendors.filter((v) => compareVendorIds.includes(v.id));

  const lowestComparedPrice = comparedVendors.length
    ? Math.min(...comparedVendors.map((v) => v.startingPrice))
    : 0;

  const requireCustomerLogin = (actionLabel: string) => {
    showToast('Customer Sign-In Required', `Please sign in as a Customer to ${actionLabel}.`, 'info');
    navigate('/login', { state: { from: '/shortlist' } });
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#C6A36A]">
              <Heart className="w-3.5 h-3.5 fill-[#D48789] text-[#D48789]" />
              Saved Collection &amp; Comparison
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#F7F2EA] mt-1">
              My Shortlist
            </h1>
            <p className="text-sm text-[#D9C9CF] mt-1 max-w-2xl">
              Save your favourite venues, entertainers, and studios while browsing—then sign in as a Customer to compare shortlisted providers, download quotation PDFs, or assign them to events.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {isCustomer ? (
              <Link
                to="/compare"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full luxury-gradient-btn text-xs font-semibold"
              >
                <GitCompareArrows className="w-4 h-4" />
                Compare Different Vendors ({compareVendorIds.length}/3)
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => requireCustomerLogin('compare shortlisted vendors')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full luxury-gradient-btn text-xs font-semibold cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Sign In to Compare Vendors
              </button>
            )}
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#351321] border border-[#C6A36A]/35 text-xs font-semibold text-[#F7F2EA] hover:border-[#C6A36A] transition-colors"
            >
              Browse Services
            </Link>
          </div>
        </div>

        {/* Compare Shortlisted Vendors Banner */}
        <section className="glass-panel rounded-2xl p-5 sm:p-6 border border-[#C6A36A]/35 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#713447]/60 border border-[#C6A36A]/45 text-[#C6A36A] flex items-center justify-center shrink-0">
                <GitCompareArrows className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                  Compare Shortlisted Vendors Here
                </h2>
                <p className="text-xs text-[#D9C9CF] mt-0.5">
                  {isCustomer
                    ? 'Select 2 or 3 providers from your shortlist to evaluate starting fees, ratings, inclusions & PDF quotations side-by-side.'
                    : 'Visitors can collect and review shortlisted providers here. Customer sign-in unlocks side-by-side comparison, custom quote briefs & booking actions.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isCustomer && comparedVendors.length > 0 && (
                <button
                  type="button"
                  onClick={clearCompare}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/14 text-xs text-[#D9C9CF] hover:text-[#F7F2EA] cursor-pointer"
                >
                  Clear Compare
                </button>
              )}
              {isCustomer ? (
                <Link
                  to="/compare"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#713447]/55 border border-[#C6A36A]/45 text-xs font-semibold text-[#F7F2EA] hover:bg-[#713447] transition-colors"
                >
                  Full Quote Comparison Studio
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => requireCustomerLogin('open the comparison studio')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#29282B] border border-[#C6A36A]/45 text-xs font-semibold text-[#C6A36A] hover:bg-[#713447]/45 transition-colors cursor-pointer"
                >
                  Customer Login to Compare
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {isCustomer && comparedVendors.length > 0 ? (
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/12">
                    <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider text-[#D9C9CF] w-40">
                      Metric
                    </th>
                    {comparedVendors.map((v) => (
                      <th key={v.id} className="py-2.5 px-3 align-top">
                        <div className="flex items-center gap-2.5">
                          <SafeImage
                            src={v.coverImage}
                            alt={v.name}
                            className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/vendor/${v.id}`}
                              className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] hover:text-[#C6A36A] transition-colors block truncate"
                            >
                              {v.name}
                            </Link>
                            <span className="text-[11px] text-[#D9C9CF] inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#D48789]" />
                              {v.locality}
                            </span>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  <tr>
                    <td className="py-2.5 px-3 text-[#D9C9CF]">Service Category</td>
                    {comparedVendors.map((v) => (
                      <td key={v.id} className="py-2.5 px-3 text-[#F7F2EA] font-medium">
                        {getCategoryBySlug(v.category)?.name || v.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-[#D9C9CF]">Starting Fee</td>
                    {comparedVendors.map((v) => (
                      <td key={v.id} className="py-2.5 px-3">
                        <span className="font-semibold text-[#F7F2EA]">
                          {formatINR(v.startingPrice)}
                        </span>
                        <span className="text-[11px] text-[#D9C9CF] ml-1">{v.priceUnit}</span>
                        {comparedVendors.length > 1 && v.startingPrice === lowestComparedPrice && (
                          <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C6A36A]/20 text-[#C6A36A] text-[10px] font-bold">
                            <Check className="w-3 h-3" /> Best Value
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-[#D9C9CF]">Rating &amp; Trust</td>
                    {comparedVendors.map((v) => (
                      <td key={v.id} className="py-2.5 px-3">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#C6A36A]">
                          <Star className="w-3.5 h-3.5 fill-[#C6A36A]" />
                          {v.rating.toFixed(1)}
                        </span>
                        <span className="text-[#D9C9CF] ml-1.5">({v.reviewCount})</span>
                        {v.verified && (
                          <span className="ml-2 inline-flex items-center gap-1 text-[11px] text-[#C6A36A]">
                            <BadgeCheck className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 text-[#D9C9CF]">Actions</td>
                    {comparedVendors.map((v) => (
                      <td key={v.id} className="py-2.5 px-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setMoveVendor(v)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C6A36A]/20 border border-[#C6A36A]/45 text-[#C6A36A] hover:bg-[#C6A36A]/30 text-[11px] font-semibold cursor-pointer"
                          >
                            <FolderPlus className="w-3 h-3" />
                            Move to Event
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompareVendor(v.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/14 text-[#D9C9CF] hover:text-[#F7F2EA] text-[11px] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#29282B]/70 border border-white/12 p-4 text-xs text-[#D9C9CF]">
              <span>
                {isCustomer
                  ? 'Select Compare on any two shortlisted vendors below to inspect pricing, inclusions & itemized quotation briefs.'
                  : 'Sign in as a Customer to compare your shortlisted providers and generate custom PDF quotation requests.'}
              </span>
              {isCustomer && savedVendors.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    savedVendors.slice(0, 2).forEach((v) => {
                      if (!compareVendorIds.includes(v.id)) toggleCompareVendor(v.id);
                    });
                  }}
                  className="px-3.5 py-1.5 rounded-full luxury-gradient-btn font-semibold text-xs cursor-pointer shrink-0"
                >
                  Auto-Compare Top 2 Shortlisted
                </button>
              )}
            </div>
          )}
        </section>

        {/* Shortlisted Vendors Grid */}
        {savedVendors.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#713447]/45 border border-[#D48789]/40 text-[#D48789] flex items-center justify-center mx-auto">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
              Your Shortlist is Ready for Inspiration
            </h3>
            <p className="text-sm text-[#D9C9CF] max-w-md mx-auto">
              Tap the heart icon on any venue, decorator, entertainer, or special experience to shortlist vendors here.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full luxury-gradient-btn text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Services
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                Saved Providers ({savedVendors.length})
              </h2>
              <span className="text-xs text-[#D9C9CF]">
                {isCustomer
                  ? 'Toggle Compare or Move to Event on any provider'
                  : 'Sign in as Customer to compare, request quotations, or finalize bookings'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVendors.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
          </div>
        )}
      </div>

      <MoveToEventModal
        vendor={moveVendor}
        open={Boolean(moveVendor)}
        onClose={() => setMoveVendor(null)}
      />
    </PageTransition>
  );
};
