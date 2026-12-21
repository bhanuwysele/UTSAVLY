import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Calendar,
  CheckCircle2,
  FileText,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Send,
  Share2,
  Ticket,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Quotation } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { VendorCard } from '../components/VendorCard';
import { MultiRfqModal } from '../components/MultiRfqModal';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';

type TabKey =
  | 'overview'
  | 'events'
  | 'budget'
  | 'saved'
  | 'compare'
  | 'enquiries'
  | 'quotations'
  | 'bookings'
  | 'wallet'
  | 'tickets'
  | 'community'
  | 'notifications'
  | 'profile';

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'events', label: 'My Events', icon: Calendar },
  { key: 'budget', label: 'My Budget', icon: Wallet },
  { key: 'saved', label: 'Shortlist / Wishlist', icon: Heart },
  { key: 'compare', label: 'Compare Quotes', icon: GitCompareArrows },
  { key: 'enquiries', label: 'Enquiries & Chat', icon: MessageSquare },
  { key: 'quotations', label: 'Quotations', icon: FileText },
  { key: 'bookings', label: 'Bookings & Refunds', icon: CheckCircle2 },
  { key: 'wallet', label: 'Payment Wallet', icon: Wallet },
  { key: 'tickets', label: 'My Event Tickets', icon: Ticket },
  { key: 'community', label: 'Community Saves', icon: Bookmark },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'profile', label: 'Profile & Household', icon: User },
];

export const CustomerDashboardPage: React.FC = () => {
  const {
    events,
    vendors,
    savedVendorIds,
    compareVendorIds,
    savedPostIds,
    communityPosts,
    enquiries,
    quotations,
    celebrityEnquiries,
    bookings,
    transactions,
    purchasedTickets,
    notifications,
    platformConfig,
    addEnquiryMessage,
    updateQuotationStatus,
    cancelBookingWithRefund,
    markNotificationRead,
    showToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabKey) || 'overview';
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [profileName, setProfileName] = useState('Ananya Deshmukh');
  const [profileCity, setProfileCity] = useState('Uppal, Hyderabad');
  const [profilePhone, setProfilePhone] = useState('+91 98490 55443');
  const [householdNote, setHouseholdNote] = useState('Joint family · Vegetarian & Hyderabadi preferences');

  const [rfqOpen, setRfqOpen] = useState(false);
  const [payQuote, setPayQuote] = useState<Quotation | null>(null);
  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = searchParams.get('tab') as TabKey | null;
    if (t && TABS.some((item) => item.key === t)) setActiveTab(t);
  }, [searchParams]);

  const savedVendors = vendors.filter((v) => savedVendorIds.includes(v.id));
  const comparedVendors = vendors.filter((v) => compareVendorIds.includes(v.id));
  const savedPosts = communityPosts.filter((p) => savedPostIds.includes(p.id));
  const primaryEvent = events[0];

  const totalBudget = events.reduce((s, e) => s + e.totalBudget, 0);
  const totalEstimated = events.reduce(
    (s, e) =>
      s +
      e.functions.reduce((fs, f) => fs + f.vendors.reduce((vs, v) => vs + v.allocatedAmount, 0), 0),
    0
  );
  const totalPaid = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((s, b) => s + b.paidAmount, 0);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              Customer Portal
            </span>
            <h1 className="font-serif-editorial text-3xl font-semibold text-[#F7F2EA] mt-1">
              Welcome back, {profileName.split(' ')[0]}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/invitations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#351321] border border-white/12 text-[#F7F2EA] text-xs font-semibold hover:border-[#D48789]/45"
            >
              <Mail className="w-3.5 h-3.5 text-[#D48789]" />
              Invites & UPI Gifting
            </Link>
            <Link
              to="/my-events"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
            >
              Open My Events
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Nav */}
          <aside className="lg:col-span-3 glass-card rounded-2xl p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.key);
                    setSearchParams({ tab: t.key });
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'luxury-gradient-btn text-white font-semibold'
                      : 'text-[#D9C9CF] hover:bg-[#713447]/45'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Parent Events</p>
                    <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{events.length}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Shortlisted</p>
                    <p className="text-2xl font-bold text-[#D48789] mt-1">{savedVendors.length}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Quotations</p>
                    <p className="text-2xl font-bold text-[#8A5A1A] mt-1">{quotations.length}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-[#D9C9CF]">Event Tickets</p>
                    <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{purchasedTickets.length}</p>
                  </div>
                </div>

                {primaryEvent && (
                  <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D48789]">
                        Featured Parent Event
                      </span>
                      <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                        {primaryEvent.name}
                      </h2>
                      <p className="text-xs text-[#D9C9CF] mt-1">
                        {formatShortDate(primaryEvent.date)} · {primaryEvent.location} ·{' '}
                        {primaryEvent.guestCount} guests · Budget {formatINR(primaryEvent.totalBudget)}
                      </p>
                    </div>
                    <Link
                      to="/my-events"
                      className="px-4 py-2.5 rounded-xl bg-[#713447]/45 border border-white/12 text-[#D48789] text-xs font-semibold shrink-0 hover:bg-[#713447]/45"
                    >
                      Manage Functions & Folders
                    </Link>
                  </div>
                )}

                {celebrityEnquiries.length > 0 && (
                  <div className="glass-card rounded-2xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                        Authorized Celebrity Booking Enquiries ({celebrityEnquiries.length})
                      </h3>
                      <Link to="/celebrities" className="text-xs font-semibold text-[#D48789] hover:underline">
                        Explore Celebrities
                      </Link>
                    </div>
                    {celebrityEnquiries.map((ce) => (
                      <div key={ce.id} className="p-3.5 rounded-xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-[#F7F2EA]">{ce.celebrityName} ({ce.format})</p>
                          <p className="text-[#D9C9CF]">Agency: {ce.agencyName} · {formatShortDate(ce.eventDate)}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#C6A36A]/20 border border-[#D48789]/45 text-[#D48789] font-semibold">
                          {ce.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {quotations.length > 0 && (
                  <div className="glass-card rounded-2xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">Latest Quotations</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('quotations')}
                        className="text-xs font-semibold text-[#D48789] hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {quotations.slice(0, 2).map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#F7F2EA]">{q.vendorName}</p>
                          <p className="text-xs text-[#D9C9CF]">
                            {q.eventType} · {formatShortDate(q.eventDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-[#D48789]">
                            {formatINR(q.totalAmount)}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#713447]/45 border border-white/12 text-[#D48789]">
                            {q.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'events' && (
              <div className="space-y-4">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                        {ev.name}
                      </h3>
                      <p className="text-xs text-[#D9C9CF] mt-1">
                        {ev.type} · {formatShortDate(ev.date)} · {ev.location} · {ev.functions.length} function(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[#D48789]">
                        {formatINR(ev.totalBudget)}
                      </span>
                      <Link
                        to={`/my-events/${ev.id}`}
                        className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                      >
                        Open Event Folder
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'budget' && (
              <div className="glass-card rounded-2xl p-6 space-y-5">
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">My Budget Summary</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                    <p className="text-xs text-[#D9C9CF]">Total Planned Budget</p>
                    <p className="text-xl font-bold text-[#F7F2EA] mt-1">{formatINR(totalBudget)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                    <p className="text-xs text-[#D9C9CF]">Estimated Vendor Spend</p>
                    <p className="text-xl font-bold text-[#D48789] mt-1">{formatINR(totalEstimated)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#713447] border border-[#D48789]/45 text-white">
                    <p className="text-xs text-[#E8B7B7]">Deposits Paid</p>
                    <p className="text-xl font-bold text-[#F7F2EA] mt-1">{formatINR(totalPaid)}</p>
                  </div>
                </div>
                <Link
                  to="/my-events"
                  className="inline-block px-4 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                >
                  Edit Sub-Event Budgets in My Events
                </Link>
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="space-y-4">
                <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                      Shortlist / Wishlist ({savedVendors.length})
                    </h2>
                    <p className="text-xs text-[#D9C9CF]">
                      Share your shortlist with family or broadcast an event brief to multiple providers.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/compare"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#713447]/45 border border-[#C6A36A]/45 text-xs font-semibold text-[#F7F2EA] hover:bg-[#713447]/45 transition-colors"
                    >
                      <GitCompareArrows className="w-3.5 h-3.5 text-[#C6A36A]" /> Compare Vendors ({compareVendorIds.length}/3)
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.href).catch(() => {});
                        showToast('Shortlist Link Copied', 'Ready to share with co-planners.', 'info');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#351321] border border-white/12 text-xs font-semibold text-[#F7F2EA] hover:border-[#D48789]/45"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Share Wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => setRfqOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" /> Broadcast Multi-Vendor RFQ
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {savedVendors.length === 0 ? (
                    <p className="text-sm text-[#D9C9CF]">No saved vendors yet.</p>
                  ) : (
                    savedVendors.map((v) => <VendorCard key={v.id} vendor={v} />)
                  )}
                </div>
              </div>
            )}

            {activeTab === 'compare' && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                    Queued for Comparison ({comparedVendors.length}/3)
                  </h2>
                  <Link
                    to="/compare"
                    className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                  >
                    Open Full Comparison Table
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {comparedVendors.map((v) => (
                    <VendorCard key={v.id} vendor={v} />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'enquiries' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setRfqOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" /> New Multi-Vendor Brief (RFQ)
                  </button>
                </div>
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="glass-card rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <Link
                          to={`/vendor/${enq.vendorId}`}
                          className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] hover:text-[#D48789]"
                        >
                          {enq.vendorName}
                        </Link>
                        <p className="text-xs text-[#D9C9CF]">
                          {enq.eventType} · {formatShortDate(enq.eventDate)} · {enq.guestCount} guests ·{' '}
                          {enq.location}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#713447]/45 border border-white/12 text-[#D48789] text-xs font-semibold">
                        {enq.status}
                      </span>
                    </div>

                    {enq.customRequirement && (
                      <div className="p-3 rounded-xl bg-[#713447]/45 border border-white/12 text-xs space-y-1.5">
                        <p className="font-semibold text-[#D48789]">
                          Custom Requirements ({enq.customRequirement.subEventName || enq.eventType})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {enq.customRequirement.summaryLines.map((o) => (
                            <span key={o} className="px-2 py-0.5 rounded-full bg-[#351321] border border-white/12 text-[#F7F2EA] text-[11px]">
                              {o}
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
                              senderName: enq.customerName,
                              text: enq.message,
                              timestamp: enq.createdAt,
                            },
                          ]
                      ).map((m) => (
                        <div
                          key={m.id}
                          className={`text-xs p-2.5 rounded-lg ${
                            m.senderRole === 'customer'
                              ? 'bg-[#351321] border border-white/12'
                              : 'bg-[#713447]/45 border border-white/12'
                          }`}
                        >
                          <div className="flex justify-between text-[10px] text-[#D9C9CF] mb-0.5">
                            <span className="font-bold text-[#F7F2EA]">{m.senderName}</span>
                            <span>{m.timestamp}</span>
                          </div>
                          <p className="text-[#F7F2EA]">{m.text}</p>
                        </div>
                      ))}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = chatInputs[enq.id] || '';
                          if (!val.trim()) return;
                          addEnquiryMessage(enq.id, 'customer', profileName, val);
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
                          placeholder="Reply in audited thread..."
                          className="flex-1 px-3 py-1.5 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-lg"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'quotations' && (
              <div className="space-y-4">
                {quotations.map((q) => (
                  <div
                    key={q.id}
                    className="glass-card rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                            {q.vendorName}
                          </h3>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              q.isVendorConfirmed !== false
                                ? 'bg-[#713447]/45 border-[#D48789]/40 text-[#D48789]'
                                : 'bg-[#C6A36A]/20 border-[#D48789]/45 text-[#D48789]'
                            }`}
                          >
                            {q.isVendorConfirmed !== false ? 'Vendor-Confirmed Price' : 'Estimate Only'}
                          </span>
                        </div>
                        <p className="text-xs text-[#D9C9CF] mt-0.5">
                          {q.eventType} · Rev #{q.revisionNumber ?? 1} · Valid until{' '}
                          {formatShortDate(q.validUntil)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-[#D48789]">{formatINR(q.totalAmount)}</p>
                        <span className="text-xs font-semibold text-[#8A5A1A]">{q.status}</span>
                      </div>
                    </div>

                    <div className="bg-[#29282B] border border-white/12 rounded-xl p-3.5 space-y-1.5 text-xs text-[#D9C9CF]">
                      {q.items.map((item) => (
                        <div key={item.id} className="flex justify-between">
                          <span>
                            {item.title} × {item.quantity}
                          </span>
                          <span className="font-semibold text-[#F7F2EA]">
                            {formatINR(item.quantity * item.unitPrice)}
                          </span>
                        </div>
                      ))}
                      {(q.labourCharges || 0) > 0 && (
                        <div className="flex justify-between text-[#D9C9CF]">
                          <span>Labour & Crew Charges</span>
                          <span>{formatINR(q.labourCharges || 0)}</span>
                        </div>
                      )}
                      {(q.travelCharges || 0) > 0 && (
                        <div className="flex justify-between text-[#D9C9CF]">
                          <span>Travel & Transportation</span>
                          <span>{formatINR(q.travelCharges || 0)}</span>
                        </div>
                      )}
                      {(q.equipmentCharges || 0) > 0 && (
                        <div className="flex justify-between text-[#D9C9CF]">
                          <span>Equipment Charges</span>
                          <span>{formatINR(q.equipmentCharges || 0)}</span>
                        </div>
                      )}
                      {(q.taxes || 0) > 0 && (
                        <div className="flex justify-between text-[#D9C9CF]">
                          <span>Taxes & GST</span>
                          <span>{formatINR(q.taxes || 0)}</span>
                        </div>
                      )}
                      {q.discount > 0 && (
                        <div className="flex justify-between text-[#D48789] font-semibold">
                          <span>Discount</span>
                          <span>-{formatINR(q.discount)}</span>
                        </div>
                      )}
                    </div>

                    {(q.inclusions?.length || q.cancellationPolicy) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-[#D9C9CF]">
                        {q.inclusions && q.inclusions.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-[#29282B] border border-white/12">
                            <strong className="text-[#F7F2EA]">Inclusions:</strong> {q.inclusions.join(', ')}
                          </div>
                        )}
                        {q.cancellationPolicy && (
                          <div className="p-2.5 rounded-xl bg-[#29282B] border border-white/12">
                            <strong className="text-[#F7F2EA]">Cancellation:</strong> {q.cancellationPolicy}
                          </div>
                        )}
                      </div>
                    )}

                    {q.notes && <p className="text-xs text-[#D9C9CF]">{q.notes}</p>}

                    {q.status === 'Sent' && (
                      <div className="flex flex-wrap gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => updateQuotationStatus(q.id, 'Revision Requested')}
                          className="px-4 py-2 rounded-xl border border-white/12 bg-[#351321] text-xs font-semibold text-[#D9C9CF] hover:border-[#D48789]/45"
                        >
                          Request Revision
                        </button>
                        <button
                          type="button"
                          onClick={() => updateQuotationStatus(q.id, 'Declined')}
                          className="px-4 py-2 rounded-xl border border-[#E11D48]/30 bg-[#713447]/45 text-xs font-semibold text-[#E11D48]"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayQuote(q)}
                          className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Accept & Lock ({q.depositPercent ?? 25}% Advance)
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#29282B] border border-white/12 text-xs text-[#D9C9CF]">
                  <strong className="text-[#F7F2EA]">Sliding-Scale Cancellation Policy:</strong>{' '}
                  {platformConfig.fullRefundDaysBefore}+ days before event = 100% deposit refund ·{' '}
                  {platformConfig.partialRefundDaysBefore}–{platformConfig.fullRefundDaysBefore - 1}{' '}
                  days = 50% refund · Under {platformConfig.partialRefundDaysBefore} days = 15% refund.
                </div>

                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                        {b.vendorName}
                      </p>
                      <p className="text-xs text-[#D9C9CF]">
                        {b.eventName} · {formatShortDate(b.eventDate)}
                      </p>
                      {b.refundAmount !== undefined && (
                        <p className="text-xs font-semibold text-[#D48789] mt-1">
                          Refunded {formatINR(b.refundAmount)} to Wallet
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#D48789]">
                          Paid {formatINR(b.paidAmount)} / {formatINR(b.totalAmount)}
                        </p>
                        <span className="inline-block text-[11px] font-semibold bg-[#713447]/45 border border-white/12 text-[#D48789] px-2.5 py-0.5 rounded-full mt-1">
                          {b.status}
                        </span>
                      </div>
                      {b.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => cancelBookingWithRefund(b.id)}
                          className="px-3 py-1.5 rounded-xl border border-[#E11D48]/30 bg-[#713447]/45 text-xs font-semibold text-[#E11D48] hover:bg-[#713447]/45"
                        >
                          Cancel & Refund
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'wallet' && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                  Payment Wallet & Transaction History
                </h2>
                <div className="divide-y divide-white/10">
                  {transactions.map((txn) => (
                    <div key={txn.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="text-sm font-semibold text-[#F7F2EA]">{txn.title}</p>
                        <p className="text-[#D9C9CF]">
                          {txn.type} · {txn.method} · {txn.date} · Ref: {txn.referenceId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-sm font-bold ${
                            txn.status === 'Refunded' ? 'text-[#D48789]' : 'text-[#D48789]'
                          }`}
                        >
                          {txn.status === 'Refunded' ? `+${formatINR(txn.amount)}` : formatINR(txn.amount)}
                        </p>
                        <span className="text-[11px] text-[#D9C9CF]">{txn.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'tickets' && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                    Purchased Public Event QR Passes ({purchasedTickets.length})
                  </h2>
                  <Link
                    to="/events"
                    className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                  >
                    Discover Public Events
                  </Link>
                </div>
                {purchasedTickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F7F2EA]">{t.eventTitle}</p>
                      <p className="text-[#D9C9CF]">
                        {t.tierName} × {t.quantity} · Seats: {t.seatLabels.join(', ')}
                      </p>
                      <code className="text-[11px] font-mono text-[#D48789]">{t.qrCode}</code>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#713447]/45 border border-white/12 text-[#D48789] font-semibold">
                      {t.checkedIn ? `Checked In ${t.checkedInAt}` : 'Valid QR'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'community' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {savedPosts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/vendor/${p.vendorId}`}
                    className="glass-card rounded-2xl overflow-hidden hover:border-[#D48789]/45 transition-all"
                  >
                    <div className="aspect-[4/3] bg-[#351321]">
                      <SafeImage src={p.image} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3.5">
                      <p className="font-serif-editorial text-sm font-semibold text-[#F7F2EA]">{p.title}</p>
                      <p className="text-xs text-[#D9C9CF]">{p.vendorName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="glass-card rounded-2xl divide-y divide-white/10">
                {notifications.map((n) => (
                  <div key={n.id} className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F7F2EA]">{n.title}</p>
                      <p className="text-xs text-[#D9C9CF] mt-0.5">{n.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs font-semibold text-[#D48789]"
                    >
                      {n.read ? 'Read' : 'Mark read'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'profile' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  showToast('Customer & Household Profile Saved', undefined, 'success');
                }}
                className="glass-card rounded-2xl p-6 space-y-4 max-w-xl"
              >
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                  Profile & Household Preferences
                </h2>
                <div>
                  <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Default Locality</label>
                  <input
                    type="text"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Phone (OTP Verified)</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                    Household Celebration Preferences
                  </label>
                  <input
                    type="text"
                    value={householdNote}
                    onChange={(e) => setHouseholdNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                >
                  Save Changes
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <MultiRfqModal open={rfqOpen} onClose={() => setRfqOpen(false)} />

      <PaymentGatewayModal
        open={Boolean(payQuote)}
        onClose={() => setPayQuote(null)}
        title={`Booking Deposit — ${payQuote?.vendorName || ''}`}
        subtitle={`${payQuote?.eventType} · ${formatShortDate(payQuote?.eventDate || '')}`}
        amount={
          payQuote
            ? Math.round((payQuote.totalAmount * (payQuote.depositPercent ?? 25)) / 100)
            : 0
        }
        convenienceFee={platformConfig.convenienceFeeFlat}
        onConfirmPayment={(method) => {
          if (payQuote) {
            updateQuotationStatus(payQuote.id, 'Accepted', method);
          }
        }}
      />
    </PageTransition>
  );
};
