import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Check,
  GitCompareArrows,
  MapPin,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCategoryBySlug } from '../data/categories';
import { formatINR } from '../utils/format';
import { CustomQuoteBuilderModal } from '../components/CustomQuoteBuilderModal';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';
import { Vendor } from '../types';

export const ComparePage: React.FC = () => {
  const {
    vendors,
    compareVendorIds,
    toggleCompareVendor,
    removeCompareVendor,
    clearCompare,
  } = useApp();
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);

  const compared = compareVendorIds
    .map((id) => vendors.find((v) => v.id === id))
    .filter((v): v is Vendor => Boolean(v));

  const activeCategory = compared[0]?.category;
  const candidateAdditions = vendors.filter(
    (v) =>
      v.verificationStatus === 'approved' &&
      !compareVendorIds.includes(v.id) &&
      (!activeCategory || v.category === activeCategory)
  );

  const lowestPrice = compared.length
    ? Math.min(...compared.map((v) => v.startingPrice))
    : 0;
  const highestRating = compared.length
    ? Math.max(...compared.map((v) => v.rating))
    : 0;

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#762C40]">
              Side-by-Side Comparison
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2C161D] mt-1">
              Compare {activeCategory ? getCategoryBySlug(activeCategory)?.name : 'Providers'}
            </h1>
            <p className="text-sm text-[#5C3B44] mt-1">
              Compare up to 3 providers offering the same service across pricing, deliverables, capacity, and availability.
            </p>
          </div>
          {compared.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs font-semibold text-[#762C40] hover:underline self-start sm:self-auto"
            >
              Clear Comparison
            </button>
          )}
        </div>

        {compared.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] flex items-center justify-center mx-auto">
              <GitCompareArrows className="w-6 h-6" />
            </div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#2C161D]">
              No vendors selected to compare yet
            </h2>
            <p className="text-sm text-[#6E5058] max-w-md mx-auto">
              Click “Compare” on any vendor card in Explore (for example, Uppal Function Halls) or browse below.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/explore?category=function-halls"
                className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-sm font-semibold"
              >
                Compare Function Halls
              </Link>
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-xl bg-white border border-[#E8B7B7] text-[#2C161D] hover:border-[#762C40] text-sm font-semibold"
              >
                Browse All Vendors
              </Link>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E8B7B7]/60">
                    <th className="w-52 p-5 align-top bg-[#FFF7F5] text-xs font-bold uppercase tracking-wider text-[#6E5058]">
                      Provider Comparison ({compared.length}/3)
                    </th>
                    {compared.map((v) => (
                      <th key={v.id} className="p-5 align-top min-w-[230px]">
                        <div className="relative rounded-2xl overflow-hidden aspect-[16/10] mb-3 bg-[#5A1E2F]">
                          <SafeImage src={v.coverImage} alt={v.name} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeCompareVendor(v.id)}
                            aria-label={`Remove ${v.name}`}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-[#4A1826]/85 border border-white/25 text-white hover:bg-[#762C40] shadow-sm"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <Link
                          to={`/vendor/${v.id}`}
                          className="font-serif-editorial text-lg font-semibold text-[#2C161D] hover:text-[#762C40] block"
                        >
                          {v.name}
                        </Link>
                        <p className="text-xs text-[#6E5058] font-normal flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#762C40]" />
                          {v.locality}
                        </p>
                      </th>
                    ))}
                    {compared.length < 3 && (
                      <th className="p-5 align-top min-w-[210px] bg-[#FFF7F5]/60">
                        <div className="border-2 border-dashed border-[#E8B7B7] rounded-2xl p-4 space-y-2.5">
                          <p className="text-xs font-semibold text-[#2C161D] flex items-center gap-1.5">
                            <Plus className="w-4 h-4 text-[#762C40]" />
                            Add another {getCategoryBySlug(activeCategory || '')?.shortName}
                          </p>
                          {candidateAdditions.slice(0, 3).map((cand) => (
                            <button
                              key={cand.id}
                              type="button"
                              onClick={() => toggleCompareVendor(cand.id)}
                              className="w-full text-left p-2 rounded-xl bg-white border border-[#E8B7B7] hover:border-[#762C40] text-xs font-medium text-[#5C3B44] transition-colors"
                            >
                              + {cand.name}
                            </button>
                          ))}
                        </div>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8B7B7]/45 text-sm">
                  {/* Starting Price */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Est. Starting Price</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-[#762C40]">
                            {formatINR(v.startingPrice)}
                          </span>
                          {v.startingPrice === lowestPrice && compared.length > 1 && (
                            <span className="text-[10px] font-bold uppercase bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
                              Best Value
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#6E5058]">{v.priceUnit}</span>
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>

                  {/* Rating & Verification */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Rating & Reviews</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-bold text-[#2C161D]">
                            <Star className="w-4 h-4 text-[#D5AA70] fill-[#D5AA70]" />
                            {v.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-[#6E5058]">({v.reviewCount} reviews)</span>
                          {v.rating === highestRating && compared.length > 1 && (
                            <span className="text-[10px] font-bold uppercase bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] px-2 py-0.5 rounded-full">
                              Top Rated
                            </span>
                          )}
                        </div>
                        {v.verified && (
                          <span className="inline-flex items-center gap-1 text-xs text-[#762C40] mt-1">
                            <BadgeCheck className="w-3.5 h-3.5 text-[#762C40]" /> Verified Partner
                          </span>
                        )}
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>

                  {/* Availability */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Availability</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <span
                          className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            v.availability.status === 'Available'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          {v.availability.status}
                        </span>
                        <p className="text-xs text-[#6E5058] mt-1">{v.responseTime}</p>
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>

                  {/* Specifications / Capacity */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Specifications</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4 text-xs text-[#5C3B44] space-y-1">
                        {v.capacity && (
                          <p className="font-semibold text-[#2C161D]">
                            Capacity: {v.capacity.min}–{v.capacity.max} guests
                          </p>
                        )}
                        {v.facilities?.slice(0, 4).map((f) => (
                          <p key={f} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#762C40]" />
                            {f}
                          </p>
                        ))}
                        {v.experienceMeta && <p className="font-medium text-[#762C40]">{v.experienceMeta}</p>}
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>

                  {/* Lead Package Deliverables */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Lead Package Deliverables</td>
                    {compared.map((v) => {
                      const pkg = v.packages[0];
                      return (
                        <td key={v.id} className="p-4 text-xs text-[#5C3B44] space-y-1.5">
                          <p className="font-semibold text-[#2C161D]">{pkg?.name}</p>
                          <ul className="space-y-1">
                            {pkg?.deliverables.map((d) => (
                              <li key={d} className="flex items-start gap-1.5">
                                <Check className="w-3.5 h-3.5 text-[#762C40] shrink-0 mt-0.5" />
                                <span>{d}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      );
                    })}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>

                  {/* Additional Charges */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Additional Charges</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4 text-xs text-[#6E5058]">
                        {v.additionalCharges.join(' · ') || 'None specified'}
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>

                  {/* Actions */}
                  <tr>
                    <td className="p-4 bg-[#FFF7F5] font-semibold text-[#2C161D]">Next Step</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => setQuoteVendor(v)}
                            className="w-full py-2 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                          >
                            Customize & Get Quote
                          </button>
                          <Link
                            to={`/vendor/${v.id}`}
                            className="w-full py-2 rounded-xl border border-[#E8B7B7] bg-[#FFF7F5] text-center text-xs font-semibold text-[#2C161D] hover:border-[#762C40]"
                          >
                            Open Full Profile
                          </Link>
                        </div>
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#FFF7F5]/40" />}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <CustomQuoteBuilderModal
        vendor={quoteVendor}
        open={Boolean(quoteVendor)}
        onClose={() => setQuoteVendor(null)}
      />
    </PageTransition>
  );
};
