import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  BadgeCheck,
  Camera,
  Clock,
  GitCompareArrows,
  Heart,
  Leaf,
  MapPin,
  Sparkles,
  Star,
  Users,
  Utensils,
} from 'lucide-react';
import { Vendor } from '../types';
import { formatINR } from '../utils/format';
import { getCategoryBySlug } from '../data/categories';
import { useApp } from '../context/AppContext';
import { SafeImage } from './ui/SafeImage';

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
  const { savedVendorIds, compareVendorIds, toggleSaveVendor, toggleCompareVendor } = useApp();
  const isSaved = savedVendorIds.includes(vendor.id);
  const isCompared = compareVendorIds.includes(vendor.id);
  const category = getCategoryBySlug(vendor.category);

  const renderCategoryHighlight = () => {
    if (vendor.capacity) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C3B44]">
          <span className="inline-flex items-center gap-1 bg-[#FFF7F5] border border-[#E8B7B7]/80 px-2.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5 text-[#762C40]" />
            {vendor.capacity.min}–{vendor.capacity.max} guests
          </span>
          {vendor.facilities?.slice(0, 2).map((fac) => (
            <span key={fac} className="bg-white border border-[#E8B7B7]/70 px-2.5 py-1 rounded-full text-[#6E5058]">
              {fac}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.cuisineTypes?.length) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C3B44]">
          <span className="inline-flex items-center gap-1 bg-[#FFF7F5] border border-[#E8B7B7]/80 px-2.5 py-1 rounded-full">
            <Utensils className="w-3.5 h-3.5 text-[#762C40]" />
            Veg {formatINR(vendor.perPlateVeg || vendor.startingPrice)} · Mixed{' '}
            {formatINR(vendor.perPlateNonVeg || vendor.startingPrice + 200)}
          </span>
          {vendor.cuisineTypes.slice(0, 2).map((c) => (
            <span key={c} className="bg-white border border-[#E8B7B7]/70 px-2.5 py-1 rounded-full text-[#6E5058]">
              {c}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.photographyStyle?.length) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C3B44]">
          <span className="inline-flex items-center gap-1 bg-[#FFF7F5] border border-[#E8B7B7]/80 px-2.5 py-1 rounded-full">
            <Camera className="w-3.5 h-3.5 text-[#762C40]" />
            {vendor.packages.length} packages
          </span>
          {vendor.photographyStyle.slice(0, 2).map((st) => (
            <span key={st} className="bg-white border border-[#E8B7B7]/70 px-2.5 py-1 rounded-full text-[#6E5058]">
              {st}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.decorThemes?.length || vendor.makeupStyles?.length) {
      const tags = vendor.decorThemes ?? vendor.makeupStyles ?? [];
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C3B44]">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="bg-[#FFF7F5] border border-[#E8B7B7]/80 px-2.5 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.experienceMeta) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#762C40]">
          <span className="inline-flex items-center gap-1 bg-[#E8B7B7]/30 border border-[#E8B7B7] text-[#762C40] font-medium px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#D5AA70]" />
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
    <motion.article
      layout
      className={`group glass-card rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#762C40]/55 hover:shadow-[0_18px_42px_rgba(118,44,64,0.12)] ${
        layout === 'list' ? 'flex flex-col md:flex-row' : 'flex flex-col'
      }`}
    >
      {/* Image */}
      <div
        className={`relative overflow-hidden bg-[#FFF7F5] shrink-0 ${
          layout === 'list' ? 'md:w-72 lg:w-80 aspect-[16/10] md:aspect-auto' : 'aspect-[16/10]'
        }`}
      >
        <Link to={`/vendor/${vendor.id}`} className="block w-full h-full">
          <SafeImage
            src={vendor.coverImage}
            alt={vendor.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C161D]/65 via-transparent to-transparent pointer-events-none" />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap gap-1.5">
            {trustTierLabel && (
              <span className="inline-flex items-center gap-1 bg-[#FFF7F5]/95 backdrop-blur-md border border-[#D5AA70]/60 text-[#762C40] text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                <BadgeCheck className="w-3.5 h-3.5 text-[#D5AA70]" />
                {trustTierLabel}
              </span>
            )}
            {vendor.sustainable && (
              <span className="inline-flex items-center gap-1 bg-emerald-950/85 backdrop-blur-md border border-emerald-400/30 text-emerald-100 text-[11px] font-medium px-2.5 py-1 rounded-full">
                <Leaf className="w-3 h-3 text-[#D5AA70]" />
                Eco
              </span>
            )}
            {vendor.urgentAvailable && (
              <span className="inline-flex items-center gap-1 bg-[#762C40]/95 backdrop-blur-md border border-[#E8B7B7]/40 text-[#FFF7F5] text-[11px] font-medium px-2 py-1 rounded-full">
                <Clock className="w-3 h-3 text-[#D5AA70]" />
                24–48h
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleSaveVendor(vendor.id)}
            aria-label={isSaved ? 'Remove from shortlist' : 'Save vendor'}
            className={`pointer-events-auto p-2 rounded-full backdrop-blur-md transition-all duration-150 active:scale-90 ${
              isSaved
                ? 'bg-[#762C40] text-[#FFF7F5] shadow-md'
                : 'bg-[#FFF7F5]/90 border border-[#E8B7B7] text-[#762C40] hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
          <span className="bg-[#2C161D]/80 backdrop-blur-md border border-white/15 text-[#FFF7F5] text-[11px] font-medium px-2.5 py-0.5 rounded-full">
            {category?.shortName || vendor.category}
          </span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full backdrop-blur-md border ${
              vendor.availability.status === 'Available'
                ? 'bg-[#FFF7F5]/95 border-[#D5AA70]/50 text-[#762C40]'
                : 'bg-[#E8B7B7]/95 border-[#762C40]/30 text-[#762C40]'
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
                className="font-serif-editorial text-lg font-semibold text-[#2C161D] hover:text-[#762C40] transition-colors line-clamp-1"
              >
                {vendor.name}
              </Link>
              <p className="text-xs text-[#6E5058] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#762C40] shrink-0" />
                {vendor.locality}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#FFF7F5] border border-[#E8B7B7] px-2 py-1 rounded-lg shrink-0">
              <Star className="w-3.5 h-3.5 text-[#D5AA70] fill-[#D5AA70]" />
              <span className="text-xs font-bold text-[#2C161D]">{vendor.rating.toFixed(1)}</span>
              <span className="text-[11px] text-[#8A6872]">({vendor.reviewCount})</span>
            </div>
          </div>

          <p className="text-sm text-[#5C3B44] mt-2 line-clamp-2">{vendor.tagline}</p>

          <div className="mt-3">{renderCategoryHighlight()}</div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#E8B7B7]/50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#8A6872] block">
              Est. starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-bold text-[#762C40]">
                {formatINR(vendor.startingPrice)}
              </span>
              <span className="text-xs text-[#6E5058]">{vendor.priceUnit}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompareVendor(vendor.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition-colors ${
                isCompared
                  ? 'bg-[#762C40] text-[#FFF7F5] border-[#762C40]'
                  : 'bg-[#FFF7F5] text-[#762C40] border-[#E8B7B7] hover:border-[#762C40]'
              }`}
              title="Add to side-by-side comparison"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              {isCompared ? 'Comparing' : 'Compare'}
            </button>

            {onRequestQuote ? (
              <button
                type="button"
                onClick={() => onRequestQuote(vendor)}
                className="inline-flex items-center justify-center text-xs font-semibold px-3.5 py-2 rounded-xl luxury-gradient-btn text-white transition-all"
              >
                Customize & Quote
              </button>
            ) : (
              <Link
                to={`/vendor/${vendor.id}`}
                className="inline-flex items-center justify-center text-xs font-semibold px-3.5 py-2 rounded-xl luxury-gradient-btn text-white transition-all"
              >
                View Profile
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
