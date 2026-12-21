import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut,
  BadgeCheck,
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  Crown,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  Send,
  Settings,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatShortDate } from '../utils/format';
import { downloadQuotationPdf } from '../utils/pdfGenerator';
import { Enquiry, InspirationCategory, QuotationLineItem } from '../types';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';

type VendorTab =
  | 'overview'
  | 'enquiries'
  | 'quotations'
  | 'bookings'
  | 'profile'
  | 'promotions'
  | 'community';

const VENDOR_TABS: { key: VendorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'enquiries', label: 'Enquiries & Chat', icon: MessageSquare },
  { key: 'quotations', label: 'Quotations', icon: FileText },
  { key: 'bookings', label: 'Bookings', icon: CheckCircle2 },
  { key: 'promotions', label: 'Promotions & Plans', icon: Crown },
  { key: 'community', label: 'Community Posts', icon: Sparkles },
];

export const VendorDashboardPage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const {
    vendors,
    activeVendorId,
    setActiveVendorId,
    enquiries,
    quotations,
    bookings,
    communityPosts,
    addEnquiryMessage,
    createQuotation,
    reviseQuotation,
    publishCommunityPost,
    updateVendorProfile,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<VendorTab>('overview');
  const activeVendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];

  // Quotation Builder State
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>(enquiries[0]?.id || '');
  const [quoteCustomer, setQuoteCustomer] = useState(
    enquiries[0]?.id ? `Client Ref #${enquiries[0].id.slice(-4).toUpperCase()}` : 'Client Ref #UTV1'
  );
  const [quoteEventType, setQuoteEventType] = useState(enquiries[0]?.eventType || 'Wedding');
  const [quoteDate, setQuoteDate] = useState(enquiries[0]?.eventDate || '2027-02-07');
  const [quoteItems, setQuoteItems] = useState<QuotationLineItem[]>([
    {
      id: 'ql-1',
      title: activeVendor?.packages[0]?.name || 'Core Celebration Package',
      quantity: 1,
      unitPrice: activeVendor?.startingPrice || 75000,
    },
  ]);
  const [extraCharges, setExtraCharges] = useState(2500);
  const [labourCharges, setLabourCharges] = useState(4000);
  const [travelCharges, setTravelCharges] = useState(1500);
  const [equipmentCharges, setEquipmentCharges] = useState(2000);
  const [taxes, setTaxes] = useState(3500);
  const [discount, setDiscount] = useState(3000);
  const [depositPercent, setDepositPercent] = useState(25);
  const [validUntil, setValidUntil] = useState('2027-01-25');
  const [inclusionsText, setInclusionsText] = useState('Dedicated setup supervisor, Uniformed service crew, On-time setup 3 hrs prior');
  const [exclusionsText, setExclusionsText] = useState('Govt acoustic permits beyond 10 PM, Outstation toll charges');
  const [cancellationPolicy, setCancellationPolicy] = useState('100% refundable >30 days prior; 50% between 15–29 days.');
  const [quoteNotes, setQuoteNotes] = useState(
    'Vendor-confirmed itemized pricing based on submitted custom requirements.'
  );

  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});

  // Community Post Composer State
  const [postTitle, setPostTitle] = useState('');
  const [postCaption, setPostCaption] = useState('');
  const [postCategory, setPostCategory] = useState<InspirationCategory>('Decoration');
  const [postImage, setPostImage] = useState(activeVendor?.coverImage || '/images/decor-mandap.jpg');

  // Business Profile Edit State
  const [editTagline, setEditTagline] = useState(activeVendor?.tagline || '');
  const [editPrice, setEditPrice] = useState(activeVendor?.startingPrice || 50000);

  const vendorEnquiries = enquiries.filter((e) => e.vendorId === activeVendor?.id);
  const vendorQuotes = quotations.filter((q) => q.vendorId === activeVendor?.id);
  const vendorBookings = bookings.filter((b) => b.vendorId === activeVendor?.id);
  const vendorPosts = communityPosts.filter((p) => p.vendorId === activeVendor?.id);

  const selectedEnquiryObj = vendorEnquiries.find((e) => e.id === selectedEnquiryId);
  const subtotal = quoteItems.reduce((s, item) => s + item.quantity * item.unitPrice, 0);
  const finalAmount = Math.max(
    0,
    subtotal + extraCharges + labourCharges + travelCharges + equipmentCharges + taxes - discount
  );
  const advanceAmount = Math.round((finalAmount * depositPercent) / 100);
  const remainingAmount = Math.max(0, finalAmount - advanceAmount);

  const startQuoteFromEnquiry = (enq: Enquiry) => {
    setSelectedEnquiryId(enq.id);
    setQuoteCustomer(`Client Ref #${enq.id.slice(-4).toUpperCase()}`);
    setQuoteEventType(enq.eventType);
    setQuoteDate(enq.eventDate);
    setQuoteItems([
      {
        id: `ql-${Date.now()}`,
        title: enq.customRequirement
          ? `Custom ${enq.eventType} Service — ${enq.customRequirement.summaryLines.slice(0, 2).join(', ') || activeVendor?.name}`
          : `${activeVendor?.name} — ${enq.eventType} Package`,
        quantity: 1,
        unitPrice: activeVendor?.startingPrice || enq.budget,
      },
    ]);
    setTab('quotations');
  };

  const handleSendQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVendor) return;
    createQuotation({
      enquiryId: selectedEnquiryId || undefined,
      parentEventId: selectedEnquiryObj?.parentEventId,
      subEventId: selectedEnquiryObj?.subEventId,
      vendorId: activeVendor.id,
      vendorName: activeVendor.name,
      customerName: quoteCustomer,
      eventType: quoteEventType,
      eventDate: quoteDate,
      items: quoteItems,
      additionalCharges: extraCharges,
      labourCharges,
      travelCharges,
      equipmentCharges,
      taxes,
      discount,
      depositPercent,
      advanceAmount,
      remainingAmount,
      totalAmount: finalAmount,
      validUntil,
      inclusions: inclusionsText.split(',').map((s) => s.trim()).filter(Boolean),
      exclusions: exclusionsText.split(',').map((s) => s.trim()).filter(Boolean),
      cancellationPolicy,
      isVendorConfirmed: true,
      notes: quoteNotes,
    });
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVendor || !postTitle.trim()) return;
    publishCommunityPost({
      vendorId: activeVendor.id,
      vendorName: activeVendor.name,
      vendorLocality: activeVendor.locality,
      relatedServiceSlug: activeVendor.category,
      category: postCategory,
      collection: 'Wedding Decorations',
      title: postTitle.trim(),
      caption: postCaption.trim() || 'Fresh celebration showcase from our latest Hyderabad event.',
      image: postImage,
      tags: ['Hyderabad', postCategory, 'UTSAVLY'],
    });
    setPostTitle('');
    setPostCaption('');
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Bar with Active Studio Selector */}
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              Vendor Partner Studio
            </span>
            <h1 className="font-serif-editorial text-3xl font-semibold text-[#F7F2EA] mt-1">
              {activeVendor?.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span
                className={`text-xs font-semibold ${
                  activeVendor?.verificationStatus === 'approved'
                    ? 'text-[#D48789]'
                    : 'text-[#8A5A1A]'
                }`}
              >
                {activeVendor?.verificationStatus === 'approved'
                  ? 'Verified & Live'
                  : 'Pending Admin Verification'}
              </span>
              <span className="text-xs bg-[#29282B] border border-white/12 px-2.5 py-0.5 rounded-full text-[#D9C9CF]">
                Plan: {activeVendor?.subscriptionTier || 'Standard'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex flex-col items-start sm:items-end gap-1">
              <label
                htmlFor="demo-vendor-preview-select"
                className="text-[10px] font-bold uppercase tracking-wider text-[#D9C9CF]/75"
              >
                Demo Vendor Preview
              </label>
              <select
                id="demo-vendor-preview-select"
                value={activeVendor?.id}
                onChange={(e) => {
                  setActiveVendorId(e.target.value);
                  setSelectedEnquiryId('');
                }}
                className="px-3.5 py-2 text-xs font-semibold bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              >
                {vendors.map((v) => (
                  <option key={v.id} value={v.id} className="bg-[#351321]">
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <Link
              to={`/vendor/${activeVendor?.id}`}
              className="px-4 py-2 rounded-xl bg-[#713447]/45 border border-white/12 text-[#D48789] text-xs font-semibold hover:bg-[#713447]/45"
            >
              View Profile
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#351321] border border-white/12 text-[#D9C9CF] text-xs font-semibold hover:border-[#D48789]/45 hover:text-[#D48789] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 glass-card rounded-2xl p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
            {VENDOR_TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    tab === t.key
                      ? 'luxury-gradient-btn text-white font-semibold'
                      : 'text-[#D9C9CF] hover:bg-[#713447]/45'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
            <Link
              to="/inspiration"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors text-[#D9C9CF] hover:bg-[#713447]/45"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Inspiration & Community</span>
            </Link>
          </aside>

          {/* Content */}
          <div className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Enquiries / Leads</p>
                    <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{vendorEnquiries.length}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Quotations Sent</p>
                    <p className="text-2xl font-bold text-[#D48789] mt-1">{vendorQuotes.length}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Active Orders</p>
                    <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{vendorBookings.length}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Trust Badges</p>
                    <p className="text-2xl font-bold text-[#8A5A1A] mt-1">
                      {activeVendor?.verificationBadges?.length || 1}
                    </p>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">Recent Structured Leads</h2>
                    <button
                      type="button"
                      onClick={() => setTab('enquiries')}
                      className="text-xs font-semibold text-[#D48789] hover:underline"
                    >
                      Open leads & chat
                    </button>
                  </div>
                  {vendorEnquiries.slice(0, 4).map((enq) => (
                    <div
                      key={enq.id}
                      className="p-4 rounded-xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#F7F2EA]">
                          Client Ref #{enq.id.slice(-4).toUpperCase()} · {enq.eventType}
                          {enq.subEventName && (
                            <span className="ml-2 text-[10px] font-semibold bg-[#713447]/45 border border-white/12 text-[#D48789] px-2 py-0.5 rounded-full">
                              {enq.subEventName}
                            </span>
                          )}
                          {enq.isUrgent && (
                            <span className="ml-2 text-[10px] font-bold bg-[#713447] text-white px-2 py-0.5 rounded-full">
                              URGENT
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#D9C9CF]">
                          {formatShortDate(enq.eventDate)} · {enq.guestCount} guests · Target{' '}
                          {formatINR(enq.budget)}
                        </p>
                        {enq.customRequirement && (
                          <p className="text-[11px] text-[#D48789] font-medium">
                            Custom Brief: {enq.customRequirement.summaryLines.slice(0, 2).join(' · ')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => startQuoteFromEnquiry(enq)}
                        className="px-3.5 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                      >
                        Build Itemized Quote
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'enquiries' && (
              <div className="space-y-4">
                {vendorEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="glass-card rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                            Client Ref #{enq.id.slice(-4).toUpperCase()}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#713447]/45 border border-white/12 text-[#D48789] font-semibold">
                            {enq.status}
                          </span>
                          {enq.parentEventName && (
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#29282B] border border-white/12 text-[#D9C9CF]">
                              {enq.parentEventName} {enq.subEventName ? `→ ${enq.subEventName}` : ''}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#D9C9CF] mt-0.5">
                          {enq.eventType} · {formatShortDate(enq.eventDate)} · {enq.location} ·{' '}
                          {enq.guestCount} guests
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {enq.customRequirement && (
                          <button
                            type="button"
                            onClick={() => {
                              downloadQuotationPdf({
                                title: `Client Ref #${enq.id.slice(-4).toUpperCase()} — Customer Brief`,
                                eventType: enq.eventType,
                                eventDate: formatShortDate(enq.eventDate),
                                location: enq.location,
                                guestCount: enq.guestCount,
                                targetBudget: enq.budget,
                                vendorNames: [activeVendor?.name || enq.vendorName],
                                lineItems: enq.customRequirement!.summaryLines.map((line) => ({
                                  label: line,
                                  quantity: `${enq.guestCount} guests`,
                                })),
                                specialInstructions: enq.message,
                              });
                              showToast('Customer Brief PDF Downloaded', 'Customer requirement brief saved as PDF.', 'success');
                            }}
                            className="px-3.5 py-2 rounded-xl bg-[#29282B] border border-[#C6A36A]/45 text-[#C6A36A] text-xs font-semibold hover:bg-[#351321] cursor-pointer"
                          >
                            Download Brief PDF
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startQuoteFromEnquiry(enq)}
                          className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Build Itemized Quote
                        </button>
                      </div>
                    </div>

                    {enq.customRequirement && (
                      <div className="p-3.5 rounded-xl bg-[#713447]/45 border border-white/12 space-y-2 text-xs">
                        <p className="font-semibold text-[#D48789]">
                          Customer Customized Requirement ({enq.customRequirement.subEventName || enq.eventType})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {enq.customRequirement.summaryLines.map((opt) => (
                            <span
                              key={opt}
                              className="px-2.5 py-1 rounded-full bg-[#351321] border border-white/12 text-[#F7F2EA] text-[11px]"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* In-App Chat Thread */}
                    <div className="bg-[#29282B] border border-white/12 rounded-xl p-3 space-y-2">
                      {(enq.messages && enq.messages.length > 0
                        ? enq.messages
                        : [
                            {
                              id: 'init',
                              senderRole: 'customer' as const,
                              senderName: `Client Ref #${enq.id.slice(-4).toUpperCase()}`,
                              text: enq.message,
                              timestamp: enq.createdAt,
                            },
                          ]
                      ).map((m) => (
                        <div
                          key={m.id}
                          className={`text-xs p-2.5 rounded-lg ${
                            m.senderRole === 'vendor'
                              ? 'bg-[#713447]/45 border border-white/12 text-[#F7F2EA]'
                              : 'bg-[#351321] border border-white/12 text-[#D9C9CF]'
                          }`}
                        >
                          <div className="flex justify-between text-[10px] text-[#D9C9CF] mb-0.5">
                            <span className="font-bold text-[#F7F2EA]">
                              {m.senderRole === 'customer'
                                ? `Client Ref #${enq.id.slice(-4).toUpperCase()}`
                                : m.senderName}
                            </span>
                            <span>{m.timestamp}</span>
                          </div>
                          <p>{m.text}</p>
                        </div>
                      ))}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = chatInputs[enq.id] || '';
                          if (!val.trim()) return;
                          addEnquiryMessage(
                            enq.id,
                            'vendor',
                            activeVendor?.name || 'Studio Desk',
                            val
                          );
                          setChatInputs((prev) => ({ ...prev, [enq.id]: '' }));
                        }}
                        className="flex gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={chatInputs[enq.id] || ''}
                          onChange={(e) =>
                            setChatInputs((prev) => ({ ...prev, [enq.id]: e.target.value }))
                          }
                          placeholder="Reply to client or clarify deliverables..."
                          className="flex-1 px-3 py-1.5 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-lg"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Reply
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'quotations' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleSendQuotation}
                  className="glass-card rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                        Itemized Quotation Builder
                      </h2>
                      <p className="text-xs text-[#D9C9CF]">
                        Enter vendor-confirmed unit rates, labour, travel, equipment, taxes & cancellation terms.
                      </p>
                    </div>
                    {selectedEnquiryObj?.subEventName && (
                      <span className="text-xs px-3 py-1 rounded-full bg-[#713447]/45 border border-white/12 text-[#D48789] font-semibold">
                        Linked: {selectedEnquiryObj.parentEventName} → {selectedEnquiryObj.subEventName}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Customer Name
                      </label>
                      <input
                        type="text"
                        value={quoteCustomer}
                        onChange={(e) => setQuoteCustomer(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Event Type
                      </label>
                      <input
                        type="text"
                        value={quoteEventType}
                        onChange={(e) => setQuoteEventType(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Valid Until
                      </label>
                      <input
                        type="date"
                        value={validUntil}
                        onChange={(e) => setValidUntil(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Line items */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D48789]">
                        Itemized Services
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuoteItems((prev) => [
                            ...prev,
                            {
                              id: `ql-${Date.now()}`,
                              title: 'Additional Customized Item',
                              quantity: 1,
                              unitPrice: 12000,
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D48789] hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Line Item
                      </button>
                    </div>

                    {quoteItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-12 gap-2 items-center bg-[#29282B] p-2.5 rounded-xl border border-white/12"
                      >
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            setQuoteItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, title: e.target.value } : row
                              )
                            )
                          }
                          className="col-span-12 sm:col-span-6 px-3 py-1.5 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-lg"
                        />
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            setQuoteItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, quantity: Number(e.target.value) || 1 } : row
                              )
                            )
                          }
                          className="col-span-4 sm:col-span-2 px-2.5 py-1.5 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-lg"
                        />
                        <input
                          type="number"
                          step={500}
                          value={item.unitPrice}
                          onChange={(e) =>
                            setQuoteItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, unitPrice: Number(e.target.value) || 0 } : row
                              )
                            )
                          }
                          className="col-span-6 sm:col-span-3 px-2.5 py-1.5 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setQuoteItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="col-span-2 sm:col-span-1 text-[#D9C9CF]/75 hover:text-[#E11D48] flex justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Detailed Cost Breakdown */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
                    <div>
                      <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                        Labour Charges (₹)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={labourCharges}
                        onChange={(e) => setLabourCharges(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                        Travel & Logistics (₹)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={travelCharges}
                        onChange={(e) => setTravelCharges(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                        Equipment Charges (₹)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={equipmentCharges}
                        onChange={(e) => setEquipmentCharges(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                        Taxes & GST (₹)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={taxes}
                        onChange={(e) => setTaxes(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                        Extra Add-On (₹)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={extraCharges}
                        onChange={(e) => setExtraCharges(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                        Discount (₹)
                      </label>
                      <input
                        type="number"
                        step={500}
                        value={discount}
                        onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Advance Deposit Term (%)
                      </label>
                      <select
                        value={depositPercent}
                        onChange={(e) => setDepositPercent(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      >
                        <option value={20} className="bg-[#351321]">20% Advance</option>
                        <option value={25} className="bg-[#351321]">25% Advance</option>
                        <option value={40} className="bg-[#351321]">40% Advance</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Inclusions (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={inclusionsText}
                        onChange={(e) => setInclusionsText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Exclusions (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={exclusionsText}
                        onChange={(e) => setExclusionsText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Cancellation Policy
                      </label>
                      <input
                        type="text"
                        value={cancellationPolicy}
                        onChange={(e) => setCancellationPolicy(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Additional Terms & Notes
                      </label>
                      <input
                        type="text"
                        value={quoteNotes}
                        onChange={(e) => setQuoteNotes(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-[#D9C9CF] block">
                        Vendor-Confirmed Quotation Total · Advance {formatINR(advanceAmount)} / Remaining {formatINR(remainingAmount)}
                      </span>
                      <span className="text-2xl font-bold text-[#D48789]">
                        {formatINR(finalAmount)}
                      </span>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
                    >
                      <Send className="w-4 h-4" />
                      Submit Itemized Quote
                    </button>
                  </div>
                </form>

                {/* Sent Quotations History with Revision Control */}
                <div className="glass-card rounded-2xl p-6 space-y-3">
                  <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                    Sent Quotations & Revisions
                  </h3>
                  {vendorQuotes.map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#F7F2EA]">
                          Client Ref #{q.id.slice(-4).toUpperCase()} · {q.eventType} (Rev #{q.revisionNumber ?? 1})
                        </p>
                        <p className="text-[#D9C9CF]">Valid until {formatShortDate(q.validUntil)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-bold text-[#D48789] text-sm">{formatINR(q.totalAmount)}</p>
                          <span className="text-[11px] font-semibold text-[#8A5A1A]">{q.status}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            downloadQuotationPdf({
                              title: `${q.vendorName} — Quotation Rev #${q.revisionNumber ?? 1}`,
                              eventType: q.eventType,
                              eventDate: formatShortDate(q.validUntil),
                              location: activeVendor?.locality || 'Hyderabad',
                              guestCount: 250,
                              targetBudget: q.totalAmount,
                              vendorNames: [q.vendorName],
                              lineItems: q.items.map((li) => ({
                                label: li.title,
                                quantity: `${li.quantity} × ₹${li.unitPrice}`,
                                targetNote: `₹${li.quantity * li.unitPrice}`,
                              })),
                              specialInstructions: q.notes,
                            });
                            showToast('Quotation PDF Downloaded', 'Vendor quotation exported cleanly as PDF.', 'success');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#29282B] border border-[#C6A36A]/45 text-[#C6A36A] font-semibold hover:bg-[#351321] cursor-pointer"
                        >
                          Download Quote PDF
                        </button>
                        {(q.status === 'Sent' || q.status === 'Revision Requested') && (
                          <button
                            type="button"
                            onClick={() =>
                              reviseQuotation(
                                q.id,
                                Math.max(5000, q.totalAmount - 3000),
                                `${q.notes} · Revised with ₹3,000 goodwill adjustment.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#351321] border border-white/12 font-semibold text-[#F7F2EA] hover:border-[#D48789]/45"
                          >
                            Send -₹3k Revision
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'promotions' && activeVendor && (
              <div className="glass-card rounded-2xl p-6 space-y-5">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                    Subscriptions & Featured Promotions
                  </h2>
                  <p className="text-xs text-[#D9C9CF]">
                    Lower your booking commission rate and unlock featured placement across Hyderabad search results.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      tier: 'Standard' as const,
                      price: 'Free',
                      comm: '8% platform commission',
                      perks: 'Standard marketplace listing & quote builder',
                    },
                    {
                      tier: 'Featured' as const,
                      price: '₹1,499 / mo',
                      comm: '6.5% commission',
                      perks: 'Highlighted card placement + priority lead alerts',
                    },
                    {
                      tier: 'Premium Partner' as const,
                      price: '₹2,999 / mo',
                      comm: '5% commission',
                      perks: 'Top search placement, analytics & Premium Trust review',
                    },
                  ].map((plan) => {
                    const current = (activeVendor.subscriptionTier || 'Standard') === plan.tier;
                    return (
                      <div
                        key={plan.tier}
                        className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                          current
                            ? 'bg-[#713447]/45 border-[#D48789]/45'
                            : 'bg-[#29282B] border-white/12'
                        }`}
                      >
                        <div>
                          <span className="text-xs font-bold uppercase text-[#D48789]">
                            {plan.tier}
                          </span>
                          <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{plan.price}</p>
                          <p className="text-xs font-semibold text-[#8A5A1A] mt-1">{plan.comm}</p>
                          <p className="text-xs text-[#D9C9CF] mt-2">{plan.perks}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateVendorProfile(activeVendor.id, {
                              subscriptionTier: plan.tier,
                              featured: plan.tier !== 'Standard',
                            })
                          }
                          className={`w-full py-2 rounded-xl text-xs font-semibold ${
                            current
                              ? 'luxury-gradient-btn text-white'
                              : 'bg-[#351321] border border-white/12 text-[#F7F2EA]'
                          }`}
                        >
                          {current ? 'Current Plan' : `Activate ${plan.tier}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'community' && (
              <div className="space-y-6">
                <form
                  onSubmit={handlePublishPost}
                  className="glass-card rounded-2xl p-6 space-y-4"
                >
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                    Publish Portfolio Post to Inspire & Create
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Showcase Title *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Sunset Jasmine Courtyard Mandap"
                        value={postTitle}
                        onChange={(e) => setPostTitle(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                        Category
                      </label>
                      <select
                        value={postCategory}
                        onChange={(e) => setPostCategory(e.target.value as InspirationCategory)}
                        className="w-full px-3.5 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                      >
                        <option value="Decoration" className="bg-[#351321]">Decoration</option>
                        <option value="Photography" className="bg-[#351321]">Photography</option>
                        <option value="Makeup" className="bg-[#351321]">Makeup</option>
                        <option value="Mehndi" className="bg-[#351321]">Mehndi</option>
                        <option value="Catering" className="bg-[#351321]">Catering</option>
                        <option value="Wedding Concepts" className="bg-[#351321]">Wedding Concepts</option>
                        <option value="Entertainment" className="bg-[#351321]">Entertainment</option>
                        <option value="Event Content Creation" className="bg-[#351321]">Event Content Creation</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                      Select Portfolio Image
                    </label>
                    <select
                      value={postImage}
                      onChange={(e) => setPostImage(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                    >
                      <option value="/images/decor-mandap.jpg" className="bg-[#351321]">Floral Mandap Decor</option>
                      <option value="/images/venue-banquet.jpg" className="bg-[#351321]">Grand Banquet Hall</option>
                      <option value="/images/hero-celebration.jpg" className="bg-[#351321]">Courtyard Evening Setup</option>
                      <option value="/images/photography-couple.jpg" className="bg-[#351321]">Golden Hour Couple Portrait</option>
                      <option value="/images/catering-feast.jpg" className="bg-[#351321]">Hyderabadi Royal Feast</option>
                      <option value="/images/orchestra-live.jpg" className="bg-[#351321]">Live Orchestra Performance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Caption</label>
                    <textarea
                      rows={2}
                      value={postCaption}
                      onChange={(e) => setPostCaption(e.target.value)}
                      placeholder="Describe the materials, venue locality, or creative concept..."
                      className="w-full px-3.5 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                  >
                    Publish to Community Feed
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {vendorPosts.map((p) => (
                    <div key={p.id} className="glass-card rounded-2xl overflow-hidden">
                      <div className="aspect-[16/10]">
                        <SafeImage src={p.image} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4">
                        <p className="font-serif-editorial text-base font-semibold text-[#F7F2EA]">{p.title}</p>
                        <p className="text-xs text-[#D9C9CF] mt-0.5">{p.likes} likes · {p.saves} saves</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'profile' && activeVendor && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateVendorProfile(activeVendor.id, {
                    tagline: editTagline,
                    startingPrice: editPrice,
                  });
                }}
                className="glass-card rounded-2xl p-6 space-y-5 max-w-2xl"
              >
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                  Business Profile & TIBV KYC Status
                </h2>
                {activeVendor.kycDetails && (
                  <div className="p-4 rounded-xl bg-[#29282B] border border-white/12 text-xs space-y-1.5 text-[#D9C9CF]">
                    <p className="font-bold text-[#D48789] flex items-center gap-1.5">
                      <BadgeCheck className="w-4 h-4" /> KYC Record ({activeVendor.kycDetails.businessType})
                    </p>
                    <p>PAN: {activeVendor.kycDetails.panMasked} · GSTIN: {activeVendor.kycDetails.gstin || 'N/A'}</p>
                    <p>
                      Bank Penny-Drop: {activeVendor.kycDetails.bankVerified ? 'Verified' : 'Pending'} · Live Video:{' '}
                      {activeVendor.kycDetails.liveVideoStatus}
                    </p>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Tagline</label>
                  <input
                    type="text"
                    value={editTagline}
                    onChange={(e) => setEditTagline(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Starting Price (₹)</label>
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                >
                  Save Profile Updates
                </button>
              </form>
            )}

            {['services', 'packages', 'portfolio', 'bookings', 'availability', 'reviews', 'analytics', 'settings'].includes(
              tab
            ) && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA] capitalize">{tab}</h2>
                {(tab as string) === 'packages' && (
                  <div className="space-y-3">
                    {activeVendor?.packages.map((pkg) => (
                      <div key={pkg.id} className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                        <div className="flex justify-between">
                          <span className="font-semibold text-[#F7F2EA]">{pkg.name}</span>
                          <span className="font-bold text-[#D48789]">{formatINR(pkg.price)}</span>
                        </div>
                        <p className="text-xs text-[#D9C9CF] mt-1">{pkg.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
                {(tab as string) === 'portfolio' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {activeVendor?.gallery.map((g, i) => (
                      <SafeImage
                        key={i}
                        src={g}
                        alt="Portfolio"
                        className="aspect-[4/3] rounded-xl object-cover border border-white/12"
                      />
                    ))}
                  </div>
                )}
                {tab === 'bookings' && (
                  <div className="space-y-3">
                    {vendorBookings.map((b) => (
                      <div key={b.id} className="p-4 rounded-xl bg-[#29282B] border border-white/12 flex justify-between text-sm">
                        <div>
                          <p className="font-semibold text-[#F7F2EA]">Client Ref #{b.id.slice(-4).toUpperCase()}</p>
                          <p className="text-xs text-[#D9C9CF]">{formatShortDate(b.eventDate)} · {b.status}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-[#D48789]">{formatINR(b.totalAmount)}</span>
                          <p className="text-[11px] text-[#D9C9CF]">Paid {formatINR(b.paidAmount)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {(tab as string) === 'analytics' && (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                      <p className="text-xs text-[#D9C9CF]">Profile Views (30d)</p>
                      <p className="text-2xl font-bold text-[#F7F2EA]">1,482</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                      <p className="text-xs text-[#D9C9CF]">Shortlists</p>
                      <p className="text-2xl font-bold text-[#D48789]">94</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                      <p className="text-xs text-[#D9C9CF]">Quote Conversion</p>
                      <p className="text-2xl font-bold text-[#8A5A1A]">38%</p>
                    </div>
                  </div>
                )}
                {['services', 'availability', 'reviews', 'settings'].includes(tab) && (
                  <div className="text-sm text-[#D9C9CF] space-y-2">
                    <p>
                      Active Studio: <strong className="text-[#F7F2EA]">{activeVendor?.name}</strong> ({activeVendor?.locality})
                    </p>
                    <p>Response SLA: {activeVendor?.responseTime}</p>
                    <button
                      type="button"
                      onClick={() => showToast('Studio preferences synced', undefined, 'success')}
                      className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                    >
                      Sync Preferences
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
