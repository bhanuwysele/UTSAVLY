import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { Quotation } from "../types";
import { formatINR, formatShortDate } from "../utils/format";
import { VendorCard } from "../components/VendorCard";
import { MultiRfqModal } from "../components/MultiRfqModal";
import { PaymentGatewayModal } from "../components/PaymentGatewayModal";
import { SafeImage } from "../components/ui/SafeImage";
import { PageTransition } from "../components/ui/PageTransition";

type TabKey =
  | "overview"
  | "events"
  | "budget"
  | "saved"
  | "compare"
  | "enquiries"
  | "quotations"
  | "bookings"
  | "wallet"
  | "tickets"
  | "community"
  | "notifications"
  | "profile";

const TABS: {
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "events", label: "My Events", icon: Calendar },
  { key: "budget", label: "My Budget", icon: Wallet },
  { key: "saved", label: "Shortlist / Wishlist", icon: Heart },
  { key: "compare", label: "Compare Quotes", icon: GitCompareArrows },
  { key: "enquiries", label: "Enquiries & Chat", icon: MessageSquare },
  { key: "quotations", label: "Quotations", icon: FileText },
  { key: "bookings", label: "Bookings & Refunds", icon: CheckCircle2 },
  { key: "wallet", label: "Payment Wallet", icon: Wallet },
  { key: "tickets", label: "My Event Tickets", icon: Ticket },
  { key: "community", label: "Community Saves", icon: Bookmark },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "profile", label: "Profile & Household", icon: User },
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
  const initialTab = (searchParams.get("tab") as TabKey) || "overview";
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [profileName, setProfileName] = useState("Ananya Deshmukh");
  const [profileCity, setProfileCity] = useState("Uppal, Hyderabad");
  const [profilePhone, setProfilePhone] = useState("+91 98490 55443");
  const [householdNote, setHouseholdNote] = useState(
    "Joint family · Vegetarian & Hyderabadi preferences",
  );

  const [rfqOpen, setRfqOpen] = useState(false);
  const [payQuote, setPayQuote] = useState<Quotation | null>(null);
  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = searchParams.get("tab") as TabKey | null;
    if (t && TABS.some((item) => item.key === t)) setActiveTab(t);
  }, [searchParams]);

  const savedVendors = vendors.filter((v) => savedVendorIds.includes(v.id));
  const comparedVendors = vendors.filter((v) =>
    compareVendorIds.includes(v.id),
  );
  const savedPosts = communityPosts.filter((p) => savedPostIds.includes(p.id));
  const primaryEvent = events[0];

  const totalBudget = events.reduce((s, e) => s + e.totalBudget, 0);
  const totalEstimated = events.reduce(
    (s, e) =>
      s +
      e.functions.reduce(
        (fs, f) => fs + f.vendors.reduce((vs, v) => vs + v.allocatedAmount, 0),
        0,
      ),
    0,
  );
  const totalPaid = bookings
    .filter((b) => b.status !== "Cancelled")
    .reduce((s, b) => s + b.paidAmount, 0);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              Customer Portal
            </span>
            <h1 className="font-serif-editorial text-3xl font-semibold text-ink mt-1">
              Welcome back, {profileName.split(" ")[0]}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/invitations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-shell text-ink text-xs font-semibold hover:border-wine"
            >
              <Mail className="w-3.5 h-3.5 text-wine" />
              Invites & UPI Gifting
            </Link>
            <Link
              to="/my-events"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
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
                      ? "luxury-gradient-btn text-cream font-semibold"
                      : "text-soft hover:bg-shell/25"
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
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-muted">Parent Events</p>
                    <p className="text-2xl font-bold text-ink mt-1">
                      {events.length}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-muted">Shortlisted</p>
                    <p className="text-2xl font-bold text-wine mt-1">
                      {savedVendors.length}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-muted">Quotations</p>
                    <p className="text-2xl font-bold text-[#8A5A1A] mt-1">
                      {quotations.length}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs text-muted">Event Tickets</p>
                    <p className="text-2xl font-bold text-ink mt-1">
                      {purchasedTickets.length}
                    </p>
                  </div>
                </div>

                {primaryEvent && (
                  <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-wine">
                        Featured Parent Event
                      </span>
                      <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                        {primaryEvent.name}
                      </h2>
                      <p className="text-xs text-muted mt-1">
                        {formatShortDate(primaryEvent.date)} ·{" "}
                        {primaryEvent.location} · {primaryEvent.guestCount}{" "}
                        guests · Budget {formatINR(primaryEvent.totalBudget)}
                      </p>
                    </div>
                    <Link
                      to="/my-events"
                      className="px-4 py-2.5 rounded-xl bg-shell/35 border border-shell text-wine text-xs font-semibold shrink-0 hover:bg-shell/60"
                    >
                      Manage Functions & Folders
                    </Link>
                  </div>
                )}

                {celebrityEnquiries.length > 0 && (
                  <div className="glass-card rounded-2xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                        Authorized Celebrity Booking Enquiries (
                        {celebrityEnquiries.length})
                      </h3>
                      <Link
                        to="/celebrities"
                        className="text-xs font-semibold text-wine hover:underline"
                      >
                        Explore Celebrities
                      </Link>
                    </div>
                    {celebrityEnquiries.map((ce) => (
                      <div
                        key={ce.id}
                        className="p-3.5 rounded-xl bg-cream border border-shell flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-ink">
                            {ce.celebrityName} ({ce.format})
                          </p>
                          <p className="text-muted">
                            Agency: {ce.agencyName} ·{" "}
                            {formatShortDate(ce.eventDate)}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                          {ce.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {quotations.length > 0 && (
                  <div className="glass-card rounded-2xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                        Latest Quotations
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("quotations")}
                        className="text-xs font-semibold text-wine hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {quotations.slice(0, 2).map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-cream border border-shell flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {q.vendorName}
                          </p>
                          <p className="text-xs text-muted">
                            {q.eventType} · {formatShortDate(q.eventDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-wine">
                            {formatINR(q.totalAmount)}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-shell/35 border border-shell text-wine">
                            {q.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "events" && (
              <div className="space-y-4">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                        {ev.name}
                      </h3>
                      <p className="text-xs text-muted mt-1">
                        {ev.type} · {formatShortDate(ev.date)} · {ev.location} ·{" "}
                        {ev.functions.length} function(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-wine">
                        {formatINR(ev.totalBudget)}
                      </span>
                      <Link
                        to={`/my-events/${ev.id}`}
                        className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                      >
                        Open Event Folder
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "budget" && (
              <div className="glass-card rounded-2xl p-6 space-y-5">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  My Budget Summary
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-cream border border-shell">
                    <p className="text-xs text-muted">Total Planned Budget</p>
                    <p className="text-xl font-bold text-ink mt-1">
                      {formatINR(totalBudget)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-cream border border-shell">
                    <p className="text-xs text-muted">Estimated Vendor Spend</p>
                    <p className="text-xl font-bold text-wine mt-1">
                      {formatINR(totalEstimated)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-berry border border-marigold/45 text-cream">
                    <p className="text-xs text-petal">Deposits Paid</p>
                    <p className="text-xl font-bold text-cream mt-1">
                      {formatINR(totalPaid)}
                    </p>
                  </div>
                </div>
                <Link
                  to="/my-events"
                  className="inline-block px-4 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                >
                  Edit Sub-Event Budgets in My Events
                </Link>
              </div>
            )}

            {activeTab === "saved" && (
              <div className="space-y-4">
                <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-editorial text-lg font-semibold text-ink">
                      Shortlist / Wishlist ({savedVendors.length})
                    </h2>
                    <p className="text-xs text-muted">
                      Share your shortlist with family or broadcast an event
                      brief to multiple providers.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard
                          ?.writeText(window.location.href)
                          .catch(() => {});
                        showToast(
                          "Shortlist Link Copied",
                          "Ready to share with co-planners.",
                          "info",
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-shell text-xs font-semibold text-ink hover:border-wine"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Share Wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => setRfqOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                    >
                      <Send className="w-3.5 h-3.5" /> Broadcast Multi-Vendor
                      RFQ
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {savedVendors.length === 0 ? (
                    <p className="text-sm text-muted">No saved vendors yet.</p>
                  ) : (
                    savedVendors.map((v) => (
                      <VendorCard key={v.id} vendor={v} />
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "compare" && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                    Queued for Comparison ({comparedVendors.length}/3)
                  </h2>
                  <Link
                    to="/compare"
                    className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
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

            {activeTab === "enquiries" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setRfqOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" /> New Multi-Vendor Brief
                    (RFQ)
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
                          className="font-serif-editorial text-lg font-semibold text-ink hover:text-wine"
                        >
                          {enq.vendorName}
                        </Link>
                        <p className="text-xs text-muted">
                          {enq.eventType} · {formatShortDate(enq.eventDate)} ·{" "}
                          {enq.guestCount} guests · {enq.location}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-shell/35 border border-shell text-wine text-xs font-semibold">
                        {enq.status}
                      </span>
                    </div>

                    {enq.customRequirement && (
                      <div className="p-3 rounded-xl bg-shell/20 border border-shell text-xs space-y-1.5">
                        <p className="font-semibold text-wine">
                          Custom Requirements (
                          {enq.customRequirement.subEventName || enq.eventType})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {enq.customRequirement.summaryLines.map((o) => (
                            <span
                              key={o}
                              className="px-2 py-0.5 rounded-full bg-white border border-shell text-ink text-[11px]"
                            >
                              {o}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* In-App Chat Thread */}
                    <div className="bg-cream border border-shell/80 rounded-xl p-3 space-y-2">
                      {(enq.messages && enq.messages.length > 0
                        ? enq.messages
                        : [
                            {
                              id: "init",
                              senderRole: "customer" as const,
                              senderName: enq.customerName,
                              text: enq.message,
                              timestamp: enq.createdAt,
                            },
                          ]
                      ).map((m) => (
                        <div
                          key={m.id}
                          className={`text-xs p-2.5 rounded-lg ${
                            m.senderRole === "customer"
                              ? "bg-white border border-shell/75"
                              : "bg-shell/25 border border-shell"
                          }`}
                        >
                          <div className="flex justify-between text-[10px] text-muted mb-0.5">
                            <span className="font-bold text-ink">
                              {m.senderName}
                            </span>
                            <span>{m.timestamp}</span>
                          </div>
                          <p className="text-ink">{m.text}</p>
                        </div>
                      ))}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = chatInputs[enq.id] || "";
                          if (!val.trim()) return;
                          addEnquiryMessage(
                            enq.id,
                            "customer",
                            profileName,
                            val,
                          );
                          setChatInputs((prev) => ({ ...prev, [enq.id]: "" }));
                        }}
                        className="flex gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={chatInputs[enq.id] || ""}
                          onChange={(e) =>
                            setChatInputs((prev) => ({
                              ...prev,
                              [enq.id]: e.target.value,
                            }))
                          }
                          placeholder="Reply in audited thread..."
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-shell text-ink rounded-lg"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg luxury-gradient-btn text-cream text-xs font-semibold"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "quotations" && (
              <div className="space-y-4">
                {quotations.map((q) => (
                  <div
                    key={q.id}
                    className="glass-card rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                            {q.vendorName}
                          </h3>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              q.isVendorConfirmed !== false
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-amber-50 border-amber-200 text-amber-800"
                            }`}
                          >
                            {q.isVendorConfirmed !== false
                              ? "Vendor-Confirmed Price"
                              : "Estimate Only"}
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-0.5">
                          {q.eventType} · Rev #{q.revisionNumber ?? 1} · Valid
                          until {formatShortDate(q.validUntil)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-wine">
                          {formatINR(q.totalAmount)}
                        </p>
                        <span className="text-xs font-semibold text-[#8A5A1A]">
                          {q.status}
                        </span>
                      </div>
                    </div>

                    <div className="bg-cream border border-shell rounded-xl p-3.5 space-y-1.5 text-xs text-soft">
                      {q.items.map((item) => (
                        <div key={item.id} className="flex justify-between">
                          <span>
                            {item.title} × {item.quantity}
                          </span>
                          <span className="font-semibold text-ink">
                            {formatINR(item.quantity * item.unitPrice)}
                          </span>
                        </div>
                      ))}
                      {(q.labourCharges || 0) > 0 && (
                        <div className="flex justify-between text-muted">
                          <span>Labour & Crew Charges</span>
                          <span>{formatINR(q.labourCharges || 0)}</span>
                        </div>
                      )}
                      {(q.travelCharges || 0) > 0 && (
                        <div className="flex justify-between text-muted">
                          <span>Travel & Transportation</span>
                          <span>{formatINR(q.travelCharges || 0)}</span>
                        </div>
                      )}
                      {(q.equipmentCharges || 0) > 0 && (
                        <div className="flex justify-between text-muted">
                          <span>Equipment Charges</span>
                          <span>{formatINR(q.equipmentCharges || 0)}</span>
                        </div>
                      )}
                      {(q.taxes || 0) > 0 && (
                        <div className="flex justify-between text-muted">
                          <span>Taxes & GST</span>
                          <span>{formatINR(q.taxes || 0)}</span>
                        </div>
                      )}
                      {q.discount > 0 && (
                        <div className="flex justify-between text-emerald-700 font-semibold">
                          <span>Discount</span>
                          <span>-{formatINR(q.discount)}</span>
                        </div>
                      )}
                    </div>

                    {(q.inclusions?.length || q.cancellationPolicy) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-muted">
                        {q.inclusions && q.inclusions.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-cream border border-shell/80">
                            <strong className="text-ink">Inclusions:</strong>{" "}
                            {q.inclusions.join(", ")}
                          </div>
                        )}
                        {q.cancellationPolicy && (
                          <div className="p-2.5 rounded-xl bg-cream border border-shell/80">
                            <strong className="text-ink">Cancellation:</strong>{" "}
                            {q.cancellationPolicy}
                          </div>
                        )}
                      </div>
                    )}

                    {q.notes && <p className="text-xs text-soft">{q.notes}</p>}

                    {q.status === "Sent" && (
                      <div className="flex flex-wrap gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuotationStatus(q.id, "Revision Requested")
                          }
                          className="px-4 py-2 rounded-xl border border-shell bg-white text-xs font-semibold text-soft hover:border-wine"
                        >
                          Request Revision
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuotationStatus(q.id, "Declined")
                          }
                          className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayQuote(q)}
                          className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                        >
                          Accept & Lock ({q.depositPercent ?? 25}% Advance)
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === "bookings" && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-cream border border-shell text-xs text-soft">
                  <strong className="text-ink">
                    Sliding-Scale Cancellation Policy:
                  </strong>{" "}
                  {platformConfig.fullRefundDaysBefore}+ days before event =
                  100% deposit refund · {platformConfig.partialRefundDaysBefore}
                  –{platformConfig.fullRefundDaysBefore - 1} days = 50% refund ·
                  Under {platformConfig.partialRefundDaysBefore} days = 15%
                  refund.
                </div>

                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-serif-editorial text-lg font-semibold text-ink">
                        {b.vendorName}
                      </p>
                      <p className="text-xs text-muted">
                        {b.eventName} · {formatShortDate(b.eventDate)}
                      </p>
                      {b.refundAmount !== undefined && (
                        <p className="text-xs font-semibold text-emerald-700 mt-1">
                          Refunded {formatINR(b.refundAmount)} to Wallet
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold text-wine">
                          Paid {formatINR(b.paidAmount)} /{" "}
                          {formatINR(b.totalAmount)}
                        </p>
                        <span className="inline-block text-[11px] font-semibold bg-shell/35 border border-shell text-wine px-2.5 py-0.5 rounded-full mt-1">
                          {b.status}
                        </span>
                      </div>
                      {b.status !== "Cancelled" && (
                        <button
                          type="button"
                          onClick={() => cancelBookingWithRefund(b.id)}
                          className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Cancel & Refund
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "wallet" && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  Payment Wallet & Transaction History
                </h2>
                <div className="divide-y divide-shell/50">
                  {transactions.map((txn) => (
                    <div
                      key={txn.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {txn.title}
                        </p>
                        <p className="text-muted">
                          {txn.type} · {txn.method} · {txn.date} · Ref:{" "}
                          {txn.referenceId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-sm font-bold ${
                            txn.status === "Refunded"
                              ? "text-wine"
                              : "text-emerald-700"
                          }`}
                        >
                          {txn.status === "Refunded"
                            ? `+${formatINR(txn.amount)}`
                            : formatINR(txn.amount)}
                        </p>
                        <span className="text-[11px] text-muted">
                          {txn.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "tickets" && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                    Purchased Public Event QR Passes ({purchasedTickets.length})
                  </h2>
                  <Link
                    to="/events"
                    className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                  >
                    Discover Public Events
                  </Link>
                </div>
                {purchasedTickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-cream border border-shell flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {t.eventTitle}
                      </p>
                      <p className="text-muted">
                        {t.tierName} × {t.quantity} · Seats:{" "}
                        {t.seatLabels.join(", ")}
                      </p>
                      <code className="text-[11px] font-mono text-wine">
                        {t.qrCode}
                      </code>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-shell/35 border border-shell text-wine font-semibold">
                      {t.checkedIn ? `Checked In ${t.checkedInAt}` : "Valid QR"}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "community" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {savedPosts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/vendor/${p.vendorId}`}
                    className="glass-card rounded-2xl overflow-hidden hover:border-wine transition-all"
                  >
                    <div className="aspect-[4/3] bg-deep">
                      <SafeImage
                        src={p.image}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="font-serif-editorial text-sm font-semibold text-ink">
                        {p.title}
                      </p>
                      <p className="text-xs text-muted">{p.vendorName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="glass-card rounded-2xl divide-y divide-shell/50">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {n.title}
                      </p>
                      <p className="text-xs text-soft mt-0.5">{n.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs font-semibold text-wine"
                    >
                      {n.read ? "Read" : "Mark read"}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "profile" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  showToast(
                    "Customer & Household Profile Saved",
                    undefined,
                    "success",
                  );
                }}
                className="glass-card rounded-2xl p-6 space-y-4 max-w-xl"
              >
                <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                  Profile & Household Preferences
                </h2>
                <div>
                  <label className="block text-xs font-medium text-soft mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-soft mb-1">
                    Default Locality
                  </label>
                  <input
                    type="text"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-soft mb-1">
                    Phone (OTP Verified)
                  </label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-soft mb-1">
                    Household Celebration Preferences
                  </label>
                  <input
                    type="text"
                    value={householdNote}
                    onChange={(e) => setHouseholdNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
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
        title={`Booking Deposit — ${payQuote?.vendorName || ""}`}
        subtitle={`${payQuote?.eventType} · ${formatShortDate(payQuote?.eventDate || "")}`}
        amount={
          payQuote
            ? Math.round(
                (payQuote.totalAmount * (payQuote.depositPercent ?? 25)) / 100,
              )
            : 0
        }
        convenienceFee={platformConfig.convenienceFeeFlat}
        onConfirmPayment={(method) => {
          if (payQuote) {
            updateQuotationStatus(payQuote.id, "Accepted", method);
          }
        }}
      />
    </PageTransition>
  );
};
