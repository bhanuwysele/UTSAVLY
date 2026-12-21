import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Check,
  Download,
  FileText,
  FolderPlus,
  GitCompareArrows,
  MapPin,
  Plus,
  Send,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCategoryBySlug } from '../data/categories';
import { formatINR } from '../utils/format';
import { downloadQuotationPdf } from '../utils/pdfGenerator';
import { CustomQuoteBuilderModal } from '../components/CustomQuoteBuilderModal';
import { QuoteEnquiryModal } from '../components/QuoteEnquiryModal';
import { MoveToEventModal } from '../components/MoveToEventModal';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';
import { Vendor } from '../types';

interface CustomLineItem {
  id: string;
  label: string;
  quantity: string;
  targetNote: string;
}

export const ComparePage: React.FC = () => {
  const {
    vendors,
    compareVendorIds,
    quotations,
    searchQuery,
    toggleCompareVendor,
    removeCompareVendor,
    clearCompare,
    sendMultiVendorRfq,
    updateQuotationStatus,
    showToast,
  } = useApp();

  const [customQuoteVendor, setCustomQuoteVendor] = useState<Vendor | null>(null);
  const [requestQuoteVendor, setRequestQuoteVendor] = useState<Vendor | null>(null);
  const [moveVendor, setMoveVendor] = useState<Vendor | null>(null);

  // Create Your Own Quotation + PDF & Multi-Vendor Broadcast inside Compare
  const [quoteTitle, setQuoteTitle] = useState('Custom Celebration Service Quotation');
  const [targetBudget, setTargetBudget] = useState<number>(searchQuery.budget || 180000);
  const [specialInstructions, setSpecialInstructions] = useState(
    'Please share your best budget-friendly itemized quotation with full setup & crew inclusions.'
  );
  const [items, setItems] = useState<CustomLineItem[]>([
    { id: 'li-1', label: 'Core Setup & Primary Service', quantity: '1 Full Event', targetNote: 'Standard luxury tier' },
    { id: 'li-2', label: 'Guest Hospitality / Add-on Deliverables', quantity: `${searchQuery.guests || 250} Guests`, targetNote: 'Transparent all-inclusive' },
  ]);
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newItemQty, setNewItemQty] = useState('');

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

  // Quotations received from compared vendors (or all active quotes if none compared)
  const relevantQuotes = compared.length
    ? quotations.filter((q) => compared.some((v) => v.id === q.vendorId))
    : quotations;
  const lowestQuotedAmount = relevantQuotes.length
    ? Math.min(...relevantQuotes.map((q) => q.totalAmount))
    : 0;

  const handleAddLineItem = () => {
    if (!newItemLabel.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: `li-${Date.now()}`,
        label: newItemLabel.trim(),
        quantity: newItemQty.trim() || '1 Unit',
        targetNote: 'Requested by customer',
      },
    ]);
    setNewItemLabel('');
    setNewItemQty('');
  };

  const handleDownloadPdf = () => {
    downloadQuotationPdf({
      title: quoteTitle,
      eventType: searchQuery.eventType || 'Celebration',
      eventDate: searchQuery.date || '2027-02-07',
      location: searchQuery.location || 'Hyderabad',
      guestCount: searchQuery.guests || 250,
      targetBudget,
      vendorNames: compared.map((v) => v.name),
      lineItems: items,
      specialInstructions,
    });
    showToast('Quotation PDF Downloaded', 'Ready to attach or broadcast to vendors.', 'success');
  };

  const handleSendToAllCompared = (e: React.FormEvent) => {
    e.preventDefault();
    if (compared.length === 0) return;
    const summaryText = items.map((i) => `${i.label} (${i.quantity})`).join('; ');
    sendMultiVendorRfq({
      vendorIds: compared.map((v) => v.id),
      customerName: 'Ananya & Karthik',
      eventType: searchQuery.eventType || 'Wedding',
      eventDate: searchQuery.date || '2027-02-07',
      location: searchQuery.location || 'Uppal, Hyderabad',
      guestCount: searchQuery.guests || 250,
      budget: targetBudget,
      message: `${quoteTitle}: ${summaryText}. ${specialInstructions}`,
    });
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              Side-by-Side Provider &amp; Quotation Comparison
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F7F2EA] mt-1">
              Compare {activeCategory ? getCategoryBySlug(activeCategory)?.name : 'Providers & Quotes'}
            </h1>
            <p className="text-sm text-[#D9C9CF] mt-1">
              Compare multiple vendors of the same service, build your own quotation PDF, broadcast to all providers, and pick the most budget-friendly offer.
            </p>
          </div>
          {compared.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs font-semibold text-[#D48789] hover:underline self-start sm:self-auto cursor-pointer"
            >
              Clear Comparison
            </button>
          )}
        </div>

        {/* 1. VENDOR COMPARISON MATRIX */}
        {compared.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#713447]/45 border border-[#C6A36A]/45 text-[#D48789] flex items-center justify-center mx-auto">
              <GitCompareArrows className="w-6 h-6" />
            </div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
              Select multiple providers of the same service to compare
            </h2>
            <p className="text-sm text-[#D9C9CF] max-w-md mx-auto">
              Click “Compare” on any vendor card in Explore Services to line them up side by side, request quotations, or download your custom quotation PDF.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/services?category=function-halls"
                className="px-5 py-2.5 rounded-full luxury-gradient-btn text-xs"
              >
                Compare Function Halls
              </Link>
              <Link
                to="/services"
                className="px-5 py-2.5 rounded-full bg-[#351321] border border-white/12 text-[#F7F2EA] hover:border-[#C6A36A]/45 text-xs font-semibold"
              >
                Explore Services
              </Link>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-3xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/12">
                    <th className="w-52 p-5 align-top bg-[#713447]/45 text-xs font-bold uppercase tracking-wider text-[#D9C9CF]">
                      Comparing ({compared.length}/3)
                    </th>
                    {compared.map((v) => (
                      <th key={v.id} className="p-5 align-top min-w-[235px]">
                        <div className="relative rounded-2xl overflow-hidden aspect-[16/10] mb-3 bg-[#713447]/45">
                          <SafeImage src={v.coverImage} alt={v.name} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeCompareVendor(v.id)}
                            aria-label={`Remove ${v.name}`}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-[#351321]/88 text-[#F7F2EA] hover:bg-[#713447] hover:text-white shadow-sm cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <Link
                          to={`/vendor/${v.id}`}
                          className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] hover:text-[#D48789] block"
                        >
                          {v.name}
                        </Link>
                        <p className="text-xs text-[#D9C9CF] font-normal flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#D48789]" />
                          {v.locality}
                        </p>
                      </th>
                    ))}
                    {compared.length < 3 && (
                      <th className="p-5 align-top min-w-[210px] bg-[#29282B]">
                        <div className="border-2 border-dashed border-[#C6A36A]/45 rounded-2xl p-4 space-y-2.5">
                          <p className="text-xs font-semibold text-[#F7F2EA] flex items-center gap-1.5">
                            <Plus className="w-4 h-4 text-[#D48789]" />
                            Add {getCategoryBySlug(activeCategory || '')?.shortName}
                          </p>
                          {candidateAdditions.slice(0, 3).map((cand) => (
                            <button
                              key={cand.id}
                              type="button"
                              onClick={() => toggleCompareVendor(cand.id)}
                              className="w-full text-left p-2 rounded-xl bg-[#351321] border border-white/12 hover:border-[#C6A36A]/45 text-xs font-medium text-[#D9C9CF] hover:text-[#D48789] transition-colors cursor-pointer"
                            >
                              + {cand.name}
                            </button>
                          ))}
                        </div>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  <tr>
                    <td className="p-4 bg-[#713447]/45 font-semibold text-[#F7F2EA]">Starting Price</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-[#D48789]">
                            {formatINR(v.startingPrice)}
                          </span>
                          {v.startingPrice === lowestPrice && compared.length > 1 && (
                            <span className="text-[10px] font-bold uppercase bg-[#713447]/45 border border-[#D48789]/40 text-[#D48789] px-2 py-0.5 rounded-full">
                              Best Value
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#D9C9CF]">{v.priceUnit}</span>
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#29282B]" />}
                  </tr>

                  <tr>
                    <td className="p-4 bg-[#713447]/45 font-semibold text-[#F7F2EA]">Rating &amp; Trust</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-bold text-[#F7F2EA]">
                            <Star className="w-4 h-4 text-[#C6A36A] fill-[#C6A36A]" />
                            {v.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-[#D9C9CF]">({v.reviewCount} reviews)</span>
                          {v.rating === highestRating && compared.length > 1 && (
                            <span className="text-[10px] font-bold uppercase bg-[#C6A36A]/20 text-[#C6A36A] px-2 py-0.5 rounded-full">
                              Top Rated
                            </span>
                          )}
                        </div>
                        {v.verified && (
                          <span className="inline-flex items-center gap-1 text-xs text-[#D48789] mt-1 font-medium">
                            <BadgeCheck className="w-3.5 h-3.5" /> Verified Partner
                          </span>
                        )}
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#29282B]" />}
                  </tr>

                  <tr>
                    <td className="p-4 bg-[#713447]/45 font-semibold text-[#F7F2EA]">Specifications</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4 text-xs text-[#D9C9CF] space-y-1">
                        {v.capacity && (
                          <p className="font-semibold text-[#F7F2EA]">
                            Capacity: {v.capacity.min}–{v.capacity.max} guests
                          </p>
                        )}
                        {v.facilities?.slice(0, 4).map((f) => (
                          <p key={f} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#D48789]" />
                            {f}
                          </p>
                        ))}
                        {v.experienceMeta && <p className="font-medium text-[#C6A36A]">{v.experienceMeta}</p>}
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#29282B]" />}
                  </tr>

                  <tr>
                    <td className="p-4 bg-[#713447]/45 font-semibold text-[#F7F2EA]">Finalize &amp; Quote</td>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => setMoveVendor(v)}
                            className="w-full py-2 rounded-xl luxury-gradient-btn text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <FolderPlus className="w-3.5 h-3.5" />
                            Finalize &amp; Move to Event
                          </button>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setRequestQuoteVendor(v)}
                              className="py-2 px-2 rounded-xl bg-[#713447]/45 border border-[#C6A36A]/45 text-[#D48789] text-[11px] font-semibold cursor-pointer"
                            >
                              Request Quote
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomQuoteVendor(v)}
                              className="py-2 px-2 rounded-xl bg-[#351321] border border-white/12 text-[#F7F2EA] text-[11px] font-semibold cursor-pointer"
                            >
                              Custom Quote
                            </button>
                          </div>
                        </div>
                      </td>
                    ))}
                    {compared.length < 3 && <td className="bg-[#29282B]" />}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. CREATE YOUR OWN QUOTATION (GENERATE PDF & SEND TO MULTIPLE VENDORS) */}
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/12 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6A36A]">
                <FileText className="w-3.5 h-3.5" />
                Create Your Own Quotation &amp; PDF Broadcast
              </span>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA] mt-0.5">
                Build Custom Requirement PDF &amp; Send to Multiple Vendors
              </h2>
              <p className="text-xs text-[#D9C9CF] mt-0.5">
                Define your exact deliverables and target budget, download the formatted PDF quotation, and send it to all selected providers to pick the most budget-friendly response.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#713447]/45 border border-[#D48789]/45 text-[#D48789] hover:bg-[#713447] hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              Download Quotation PDF
            </button>
          </div>

          <form onSubmit={handleSendToAllCompared} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#D9C9CF] mb-1">
                    Quotation Title
                  </label>
                  <input
                    type="text"
                    value={quoteTitle}
                    onChange={(e) => setQuoteTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#D9C9CF] mb-1">
                    Your Target Budget (₹)
                  </label>
                  <input
                    type="number"
                    step={5000}
                    value={targetBudget}
                    onChange={(e) => setTargetBudget(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#F7F2EA]">Your Itemized Requirement Lines</p>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-[#29282B] border border-white/12 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#F7F2EA]">{item.label}</p>
                      <p className="text-[#D9C9CF]">
                        Qty: {item.quantity} · {item.targetNote}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                      className="text-[#D9C9CF] hover:text-[#D48789] p-1 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="flex flex-wrap sm:flex-nowrap gap-2 pt-1">
                  <input
                    type="text"
                    value={newItemLabel}
                    onChange={(e) => setNewItemLabel(e.target.value)}
                    placeholder="Add custom deliverable (e.g., Floral Entrance Arch)"
                    className="flex-1 px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                  <input
                    type="text"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    placeholder="Qty / Hours"
                    className="w-32 px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="px-4 py-2 rounded-xl bg-[#713447]/45 border border-[#C6A36A]/45 text-[#C6A36A] text-xs font-bold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#713447]/45 border border-[#C6A36A]/45 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#D9C9CF] mb-1">
                  Special Notes for Vendors
                </label>
                <textarea
                  rows={3}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>

              <div className="text-xs text-[#D9C9CF]">
                {compared.length > 0 ? (
                  <p>
                    Broadcasting to <strong className="text-[#F7F2EA]">{compared.length} compared vendors</strong>: {compared.map((c) => c.name).join(', ')}
                  </p>
                ) : (
                  <p>Select 2–3 vendors above using Compare to broadcast this custom PDF brief directly.</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={compared.length === 0}
                  className="w-full py-2.5 rounded-full luxury-gradient-btn text-xs inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Custom Quotation to {compared.length} Vendors
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* 3. RECEIVED VENDOR QUOTATIONS COMPARISON (MOST BUDGET-FRIENDLY HIGHLIGHT) */}
        <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D48789]">
              <Sparkles className="w-3.5 h-3.5" />
              Vendor Quotation Comparison
            </span>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA] mt-0.5">
              Compare Received Quotations &amp; Pick the Best Budget Match
            </h2>
          </div>

          {relevantQuotes.length === 0 ? (
            <p className="text-sm text-[#D9C9CF]">
              No quotations received yet for the selected vendors. Send your custom quotation above to compare replies side by side.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relevantQuotes.map((q) => {
                const isBestBudget = q.totalAmount === lowestQuotedAmount && relevantQuotes.length > 1;
                const matchedVendor = vendors.find((v) => v.id === q.vendorId);
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 ${
                      isBestBudget
                        ? 'bg-[#713447]/45 border-[#D48789]/40 shadow-md'
                        : 'bg-[#29282B] border-white/12'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                            {q.vendorName}
                          </h3>
                          <p className="text-[11px] text-[#D9C9CF]">
                            {q.eventType} · Valid until {q.validUntil}
                          </p>
                        </div>
                        {isBestBudget && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#713447] text-white text-[10px] font-bold uppercase shrink-0">
                            Budget Friendly
                          </span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-white/12 space-y-1 text-xs text-[#D9C9CF]">
                        {q.items.slice(0, 3).map((it) => (
                          <div key={it.id} className="flex justify-between">
                            <span className="truncate pr-2">{it.title}</span>
                            <span className="font-semibold text-[#F7F2EA] shrink-0">
                              {formatINR(it.quantity * it.unitPrice)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/12 space-y-2.5">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs font-medium text-[#D9C9CF]">Quoted Total</span>
                        <span className="text-xl font-bold text-[#D48789]">
                          {formatINR(q.totalAmount)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateQuotationStatus(q.id, 'Accepted');
                            if (matchedVendor) setMoveVendor(matchedVendor);
                          }}
                          className="flex-1 py-2 rounded-xl luxury-gradient-btn text-xs cursor-pointer"
                        >
                          Accept &amp; Move to Event
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <CustomQuoteBuilderModal
        vendor={customQuoteVendor}
        open={Boolean(customQuoteVendor)}
        onClose={() => setCustomQuoteVendor(null)}
      />

      <QuoteEnquiryModal
        vendor={requestQuoteVendor}
        open={Boolean(requestQuoteVendor)}
        onClose={() => setRequestQuoteVendor(null)}
      />

      <MoveToEventModal
        vendor={moveVendor}
        open={Boolean(moveVendor)}
        onClose={() => setMoveVendor(null)}
      />
    </PageTransition>
  );
};
