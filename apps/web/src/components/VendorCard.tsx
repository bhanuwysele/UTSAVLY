import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  BadgeCheck,
  Camera,
  Clock,
  FileText,
  FolderPlus,
  GitCompareArrows,
  Heart,
  Leaf,
  MapPin,
  Send,
  Sparkles,
  Star,
  Users,
  Utensils,
} from 'lucide-react';
import { Vendor } from '../types';
import { formatINR } from '../utils/format';
import { getCategoryBySlug } from '../data/categories';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from './ui/SafeImage';
import { QuoteEnquiryModal } from './QuoteEnquiryModal';
import { MoveToEventModal } from './MoveToEventModal';

interface VendorCardProps {
  vendor: Vendor;
  layout?: 'grid' | 'list';
  onRequestQuote?: (vendor: Vendor) => void;
}

export const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  layout = 'grid',
  onRequestQuote,
}) => {
  const {
    savedVendorIds,
    compareVendorIds,
    toggleSaveVendor,
    toggleCompareVendor,
    showToast,
  } = useApp();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const isSaved = savedVendorIds.includes(vendor.id);
  const isCompared = compareVendorIds.includes(vendor.id);
  const category = getCategoryBySlug(vendor.category);

  const isCustomer = isAuthenticated && user?.role === 'customer';
  const isNonCustomerRole = isAuthenticated && user?.role !== 'customer';

  const [quickQuoteOpen, setQuickQuoteOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);

  const requireCustomerAction = (label: string, fn: () => void) => {
    if (!isCustomer) {
      showToast(
        'Customer Sign-In Required',
        `Please sign in as a Customer to ${label}.`,
        'info'
      );
      navigate('/login');
      return;
    }
    fn();
  };

  const renderCategoryHighlight = () => {
    if (vendor.capacity) {
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#D9C9CF]">
          <span className="inline-flex items-center gap-1 bg-[#713447]/45 border border-[#C6A36A]/30 px-2.5 py-0.5 rounded-full text-[#F7F2EA] font-medium">
            <Users className="w-3.5 h-3.5 text-[#C6A36A]" />
            {vendor.capacity.min}–{vendor.capacity.max} guests
          </span>
          {vendor.facilities?.slice(0, 2).map((fac) => (
            <span
              key={fac}
              className="bg-white/6 border border-white/12 px-2.5 py-0.5 rounded-full text-[#D9C9CF]"
            >
              {fac}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.cuisineTypes?.length) {
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#D9C9CF]">
          <span className="inline-flex items-center gap-1 bg-[#713447]/45 border border-[#C6A36A]/30 px-2.5 py-0.5 rounded-full text-[#F7F2EA] font-medium">
            <Utensils className="w-3.5 h-3.5 text-[#C6A36A]" />
            Veg {formatINR(vendor.perPlateVeg || vendor.startingPrice)} · Mixed{' '}
            {formatINR(vendor.perPlateNonVeg || vendor.startingPrice + 200)}
          </span>
          {vendor.cuisineTypes.slice(0, 2).map((c) => (
            <span
              key={c}
              className="bg-white/6 border border-white/12 px-2.5 py-0.5 rounded-full text-[#D9C9CF]"
            >
              {c}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.photographyStyle?.length) {
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#D9C9CF]">
          <span className="inline-flex items-center gap-1 bg-[#713447]/45 border border-[#D48789]/35 px-2.5 py-0.5 rounded-full text-[#F7F2EA] font-medium">
            <Camera className="w-3.5 h-3.5 text-[#D48789]" />
            {vendor.packages.length} packages
          </span>
          {vendor.photographyStyle.slice(0, 2).map((st) => (
            <span
              key={st}
              className="bg-white/6 border border-white/12 px-2.5 py-0.5 rounded-full text-[#D9C9CF]"
            >
              {st}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.decorThemes?.length || vendor.makeupStyles?.length) {
      const tags = vendor.decorThemes ?? vendor.makeupStyles ?? [];
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#D9C9CF]">
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="bg-[#713447]/40 border border-white/12 px-2.5 py-0.5 rounded-full text-[#F7F2EA]"
            >
              {tag}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.experienceMeta) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C6A36A]">
          <span className="inline-flex items-center gap-1 bg-[#713447]/45 border border-[#C6A36A]/35 text-[#C6A36A] font-medium px-2.5 py-0.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            {vendor.experienceMeta}
          </span>
        </div>
      );
    }

    return null;
  };

  const trustTierLabel = vendor.verificationBadges?.includes('Premium Trust')
    ? 'Premium Trust'
    : vendor.verified
    ? 'Verified'
    : null;

  return (
    <>
      <motion.article
        layout
        className={`group glass-card rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 ${
          layout === 'list' ? 'flex flex-col md:flex-row' : 'flex flex-col'
        }`}
      >
        {/* Image */}
        <div
          className={`relative overflow-hidden bg-[#351321] shrink-0 ${
            layout === 'list' ? 'md:w-64 lg:w-72 aspect-[16/10] md:aspect-auto' : 'aspect-[16/10]'
          }`}
        >
          <Link to={`/vendor/${vendor.id}`} className="block w-full h-full">
            <SafeImage
              src={vendor.coverImage}
              alt={vendor.name}
              className="w-full h-full object-cover editorial-image-zoom"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#351321]/80 via-transparent to-transparent pointer-events-none" />
          </Link>

          {/* Top badges + Shortlist toggle (allowed for guests & customers) */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap gap-1.5">
              {trustTierLabel && (
                <span className="inline-flex items-center gap-1 bg-[#29282B]/85 backdrop-blur-md border border-[#C6A36A]/45 text-[#F7F2EA] text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
                  <BadgeCheck className="w-3.5 h-3.5 text-[#C6A36A]" />
                  {trustTierLabel}
                </span>
              )}
              {vendor.sustainable && (
                <span className="inline-flex items-center gap-1 bg-[#29282B]/85 border border-[#C6A36A]/35 text-[#F7F2EA] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                  <Leaf className="w-3 h-3 text-[#C6A36A]" />
                  Eco
                </span>
              )}
              {vendor.urgentAvailable && (
                <span className="inline-flex items-center gap-1 bg-[#713447] text-[#F7F2EA] border border-[#C6A36A]/40 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  <Clock className="w-3 h-3 text-[#C6A36A]" />
                  24–48h
                </span>
              )}
            </div>

            {!isNonCustomerRole && (
              <button
                type="button"
                onClick={() => toggleSaveVendor(vendor.id)}
                aria-label={isSaved ? 'Remove from shortlist' : 'Save vendor to shortlist'}
                className={`pointer-events-auto p-2 rounded-full backdrop-blur-md transition-all duration-150 active:scale-90 cursor-pointer shadow-sm ${
                  isSaved
                    ? 'bg-[#D48789] text-[#351321]'
                    : 'bg-[#29282B]/80 border border-white/20 text-[#F7F2EA] hover:text-[#D48789]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
            <span className="bg-[#29282B]/85 backdrop-blur-md border border-white/10 text-[#F7F2EA] text-[11px] font-medium px-2.5 py-0.5 rounded-full">
              {category?.shortName || vendor.category}
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-md ${
                vendor.availability.status === 'Available'
                  ? 'bg-[#351321]/85 border border-[#C6A36A]/40 text-[#C6A36A]'
                  : 'bg-[#713447]/85 border border-[#D48789]/40 text-[#F7F2EA]'
              }`}
            >
              {vendor.availability.status}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link
                  to={`/vendor/${vendor.id}`}
                  className="font-serif-editorial text-xl font-semibold text-[#F7F2EA] hover:text-[#C6A36A] transition-colors line-clamp-1"
                >
                  {vendor.name}
                </Link>
                <p className="text-xs text-[#D9C9CF] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D48789] shrink-0" />
                  {vendor.locality}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-[#351321]/85 border border-[#C6A36A]/35 px-2 py-1 rounded-lg shrink-0">
                <Star className="w-3.5 h-3.5 text-[#C6A36A] fill-[#C6A36A]" />
                <span className="text-xs font-bold text-[#F7F2EA]">{vendor.rating.toFixed(1)}</span>
                <span className="text-[11px] text-[#D9C9CF]">({vendor.reviewCount})</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#D9C9CF] mt-2 line-clamp-2">{vendor.tagline}</p>

            <div className="mt-3">{renderCategoryHighlight()}</div>
          </div>

          {/* Pricing & Customer-Only Actions */}
          <div className="pt-3 border-t border-white/12 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#D9C9CF]/75 block">
                  Starting from
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-base font-bold text-[#C6A36A] tabular-nums">
                    {formatINR(vendor.startingPrice)}
                  </span>
                  <span className="text-xs text-[#D9C9CF]">{vendor.priceUnit}</span>
                </div>
              </div>

              {!isNonCustomerRole && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      requireCustomerAction('compare different vendors', () =>
                        toggleCompareVendor(vendor.id)
                      )
                    }
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                      isCompared && isCustomer
                        ? 'bg-[#713447] text-[#C6A36A] border-[#C6A36A]'
                        : 'bg-[#29282B] text-[#F7F2EA] border-white/15 hover:border-[#C6A36A] hover:text-[#C6A36A]'
                    }`}
                    title="Compare providers side-by-side"
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    {isCompared && isCustomer ? 'Comparing' : 'Compare'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      requireCustomerAction('move this service into an event folder', () =>
                        setMoveOpen(true)
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#351321] border border-[#C6A36A]/40 text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#351321] transition-colors cursor-pointer"
                    title="Move service to one of your event folders"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    Move to Event
                  </button>
                </div>
              )}
            </div>

            {!isNonCustomerRole && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    requireCustomerAction('request a vendor quotation', () =>
                      setQuickQuoteOpen(true)
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold px-3 py-2 rounded-xl bg-[#29282B] border border-[#D48789]/40 text-[#D48789] hover:bg-[#713447] hover:text-[#F7F2EA] transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  Request Quote
                </button>

                {onRequestQuote ? (
                  <button
                    type="button"
                    onClick={() =>
                      requireCustomerAction('create a custom quotation request', () =>
                        onRequestQuote(vendor)
                      )
                    }
                    className="inline-flex items-center justify-center gap-1 text-[11px] px-3 py-2 rounded-xl luxury-gradient-btn cursor-pointer"
                  >
                    <FileText className="w-3 h-3" />
                    Create Own Quote
                  </button>
                ) : (
                  <Link
                    to={`/vendor/${vendor.id}`}
                    className="inline-flex items-center justify-center text-[11px] px-3 py-2 rounded-xl luxury-gradient-btn"
                  >
                    View Studio
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.article>

      <QuoteEnquiryModal
        vendor={vendor}
        open={quickQuoteOpen}
        onClose={() => setQuickQuoteOpen(false)}
      />

      <MoveToEventModal
        vendor={vendor}
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
      />
    </>
  );
};
