import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, MapPin, Send, ShieldAlert, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HYDERABAD_LOCALITIES } from '../data/brand';
import { getCategoryBySlug } from '../data/categories';
import { formatINR } from '../utils/format';
import { Vendor } from '../types';
import { SafeImage } from '../components/ui/SafeImage';
import { CustomQuoteBuilderModal } from '../components/CustomQuoteBuilderModal';
import { MultiRfqModal } from '../components/MultiRfqModal';
import { PageTransition } from '../components/ui/PageTransition';

export const UrgentServicesPage: React.FC = () => {
  const { vendors } = useApp();
  const [locality, setLocality] = useState('');
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);
  const [rfqOpen, setRfqOpen] = useState(false);

  const urgentVendors = vendors.filter(
    (v) =>
      v.verificationStatus === 'approved' &&
      v.urgentAvailable &&
      (!locality || v.locality.toLowerCase().includes(locality.split(',')[0].toLowerCase()))
  );

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <div className="rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#B91C6A] to-[#D61F69] border border-[#D48789]/45 text-white p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(214,31,105,0.22)]">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-[#C6A36A] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              Last-Minute & Urgent Services
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
              24–48 Hour Express Event Readiness
            </h1>
            <p className="text-sm text-white/90 leading-relaxed">
              Facing a sudden vendor cancellation or last-minute function? Connect with Hyderabad professionals who have opted in to 24–48 hour urgent dispatch.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRfqOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FACC15] text-[#0B0D12] hover:bg-[#FDE047] transition-colors text-xs font-bold shrink-0 cursor-pointer shadow-md"
          >
            <Send className="w-4 h-4" />
            Broadcast Urgent Brief to Multiple Vendors
          </button>
        </div>

        {/* BRD Transparency Notice */}
        <div className="p-4 rounded-2xl bg-[#713447]/45 border border-white/12 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F7F2EA]">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#D48789] shrink-0 mt-0.5" />
            <p className="text-[#D9C9CF]">
              <strong className="text-[#F7F2EA]">Clear Urgent Terms:</strong> Urgent bookings carry express short-notice rates as displayed below. Final slot lock requires immediate desk confirmation from the selected provider.
            </p>
          </div>
          <select
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="px-3 py-2 bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl text-xs font-medium"
          >
            <option value="" className="bg-[#351321]">All Hyderabad Localities</option>
            {HYDERABAD_LOCALITIES.map((l) => (
              <option key={l} value={l} className="bg-[#351321]">
                {l}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {urgentVendors.map((v) => (
            <article
              key={v.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#D48789]/45 transition-all"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#351321]">
                  <SafeImage src={v.coverImage} alt={v.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#713447] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                    <Clock className="w-3.5 h-3.5 text-[#D48789]" /> 24–48 hr Availability
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D48789]">
                    {getCategoryBySlug(v.category)?.name}
                  </span>
                  <Link
                    to={`/vendor/${v.id}`}
                    className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] hover:text-[#D48789] block"
                  >
                    {v.name}
                  </Link>
                  <p className="text-xs text-[#D9C9CF] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D48789]" /> {v.locality} · {v.responseTime}
                  </p>
                  <div className="p-2.5 rounded-xl bg-[#29282B] border border-white/12 text-xs text-[#D9C9CF] flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#8A5A1A] shrink-0 mt-0.5" />
                    <span>{v.urgentRateNote || 'Express short-notice availability open.'}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-white/12 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase text-[#D9C9CF] block">Base Rate (est.)</span>
                  <span className="text-base font-bold text-[#D48789]">
                    {formatINR(v.startingPrice)}
                  </span>{' '}
                  <span className="text-xs text-[#D9C9CF]">{v.priceUnit}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteVendor(v)}
                  className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                >
                  Urgent Custom Quote
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <CustomQuoteBuilderModal
        vendor={quoteVendor}
        open={Boolean(quoteVendor)}
        onClose={() => setQuoteVendor(null)}
      />
      <MultiRfqModal
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        defaultVendorIds={urgentVendors.slice(0, 3).map((v) => v.id)}
        isUrgent
      />
    </PageTransition>
  );
};
