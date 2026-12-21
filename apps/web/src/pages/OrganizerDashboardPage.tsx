import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  LogOut,
  Plus,
  Radio,
  ScanLine,
  Sparkles,
  Ticket,
  Users,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { PublicEvent } from "../types";
import { formatINR, formatShortDate } from "../utils/format";
import { PageTransition } from "../components/ui/PageTransition";

export const OrganizerDashboardPage: React.FC = () => {
  const { publicEvents, purchasedTickets, createPublicEvent, scanTicketQr } =
    useApp();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<
    "overview" | "scanner" | "create" | "settlements"
  >("overview");
  const [salesGranularity, setSalesGranularity] = useState<"day" | "month">(
    "day",
  );

  // QR Scanner state
  const [qrInput, setQrInput] = useState(purchasedTickets[0]?.qrCode || "");
  const [scanResult, setScanResult] = useState<{
    valid: boolean;
    message: string;
    holder?: string;
  } | null>(null);

  // Create Public Event state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PublicEvent["category"]>("Concert");
  const [locality, setLocality] = useState("Madhapur, Hyderabad");
  const [venue, setVenue] = useState("Shilpakala Courtyard");
  const [date, setDate] = useState("2027-03-14");
  const [time] = useState("07:00 PM – 10:30 PM");
  const [ticketTiers, setTicketTiers] = useState<
    { id: string; name: string; price: number }[]
  >([
    { id: "tier-default-1", name: "General", price: 999 },
    { id: "tier-default-2", name: "VIP", price: 2499 },
  ]);
  const [tierError, setTierError] = useState("");
  const [seatMap, setSeatMap] = useState(true);
  const [streamOn, setStreamOn] = useState(true);
  const [streamPasscode, setStreamPasscode] = useState("HYDLIVE27");

  const totalSoldTickets = purchasedTickets.reduce((s, t) => s + t.quantity, 0);

  const grossRevenue = purchasedTickets.reduce((s, t) => s + t.totalPaid, 0);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    const res = scanTicketQr(qrInput);
    setScanResult({
      valid: res.valid,
      message: res.message,
      holder: res.ticket?.holderName,
    });
  };

  const handleAddTicketTier = () => {
    setTierError("");
    setTicketTiers((prev) => [
      ...prev,
      { id: `tier-${Date.now()}-${prev.length}`, name: "", price: 0 },
    ]);
  };

  const handleUpdateTicketTier = (
    id: string,
    field: "name" | "price",
    value: string | number,
  ) => {
    setTierError("");
    setTicketTiers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)),
    );
  };

  const handleRemoveTicketTier = (id: string) => {
    setTierError("");
    setTicketTiers((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePublishEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (ticketTiers.length === 0) {
      setTierError("Please add at least one ticket type.");
      return;
    }

    const seenNames = new Set<string>();
    for (const tier of ticketTiers) {
      const trimmed = tier.name.trim();
      if (!trimmed) {
        setTierError("Ticket type name cannot be empty.");
        return;
      }
      if (Number.isNaN(tier.price) || tier.price < 0) {
        setTierError("Ticket price must be 0 or greater.");
        return;
      }
      const lower = trimmed.toLowerCase();
      if (seenNames.has(lower)) {
        setTierError(`Duplicate ticket type "${trimmed}" is not allowed.`);
        return;
      }
      seenNames.add(lower);
    }

    createPublicEvent({
      id: `pub-${Date.now()}`,
      title: title.trim(),
      category,
      organizerName: "StageCraft & Raga Organizers",
      locality,
      venue,
      date,
      time,
      coverImage: "/images/orchestra-live.jpg",
      description: `Live ${category.toLowerCase()} hosted at ${venue}, ${locality}.`,
      seatMapEnabled: seatMap,
      waitlistEnabled: true,
      livestream: {
        enabled: streamOn,
        accessMode: "password",
        passcode: streamPasscode,
      },
      tiers: ticketTiers.map((tier, idx) => ({
        id: `tier-${Date.now()}-${idx}`,
        name: tier.name.trim(),
        price: Number(tier.price),
        available: 100,
        total: 100,
        perks: `${tier.name.trim()} entry`,
      })),
    });
    setTitle("");
    setTierError("");
    setTicketTiers([
      { id: "tier-default-1", name: "General", price: 999 },
      { id: "tier-default-2", name: "VIP", price: 2499 },
    ]);
    setTab("overview");
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              Public Event Organizer Portal
            </span>
            <h1 className="font-serif-editorial text-3xl font-semibold text-ink mt-1">
              Ticketing, QR Gate Scanner & Settlements
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-shell/35 border border-shell text-wine text-xs font-semibold hover:bg-shell/55"
            >
              <Ticket className="w-4 h-4 text-wine" />
              View Public Discovery Page
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/", { replace: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-shell text-soft text-xs font-semibold hover:border-wine hover:text-wine cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="glass-card rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
          {[
            { id: "overview", label: "Events & Inventory", icon: BarChart3 },
            { id: "create", label: "Create Public Event", icon: Plus },
            { id: "settlements", label: "Sales & Settlements", icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? "luxury-gradient-btn text-cream"
                    : "text-soft hover:bg-shell/25"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
          <Link
            to="/inspiration"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors text-soft hover:bg-shell/25"
          >
            <Sparkles className="w-4 h-4" />
            Inspiration & Community
          </Link>
        </div>

        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-muted">Published Public Events</p>
                <p className="text-2xl font-bold text-ink mt-1">
                  {publicEvents.length}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-muted">Tickets Sold</p>
                <p className="text-2xl font-bold text-wine mt-1">
                  {totalSoldTickets}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-muted">Gross Ticket Sales</p>
                <p className="text-2xl font-bold text-ink mt-1">
                  {formatINR(grossRevenue)}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {publicEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="glass-card rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-wine">
                        {ev.category}
                      </span>
                      <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                        {ev.title}
                      </h2>
                      <p className="text-xs text-muted flex items-center gap-2 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-wine" />
                        {formatShortDate(ev.date)} · {ev.venue}
                      </p>
                    </div>
                    {ev.livestream?.enabled && (
                      <span className="inline-flex items-center gap-1 bg-shell/35 border border-shell text-wine text-xs font-semibold px-3 py-1 rounded-full">
                        <Radio className="w-3.5 h-3.5 text-wine" /> Livestream:{" "}
                        {ev.livestream.passcode}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {ev.tiers.map((tier) => (
                      <div
                        key={tier.id}
                        className="p-3 rounded-xl bg-cream border border-shell/80 text-xs"
                      >
                        <p className="font-semibold text-ink">{tier.name}</p>
                        <p className="text-wine font-bold mt-0.5">
                          {formatINR(tier.price)}
                        </p>
                        <p className="text-muted mt-1">
                          {tier.total - tier.available} sold · {tier.available}{" "}
                          left
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "scanner" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleScan}
              className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-shell/35 border border-shell text-wine flex items-center justify-center">
                  <ScanLine className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                    Entry Gate QR Validator
                  </h2>
                  <p className="text-xs text-muted">
                    Validates unique ticket QR codes and blocks duplicate
                    re-entry.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Scan or Paste Ticket QR Code
                </label>
                <input
                  type="text"
                  required
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="e.g., UTSV-TKT-801-VIP-A4A5"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-cream border border-shell text-ink rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl luxury-gradient-btn text-cream text-sm font-semibold"
              >
                Validate & Check In Guest
              </button>

              {scanResult && (
                <div
                  className={`p-4 rounded-xl border flex items-start gap-3 ${
                    scanResult.valid
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  {scanResult.valid ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-700" />
                  )}
                  <div className="text-xs">
                    <p className="font-bold">
                      {scanResult.valid ? "VALID ENTRY" : "ENTRY DENIED"}
                    </p>
                    <p className="mt-0.5">{scanResult.message}</p>
                  </div>
                </div>
              )}
            </form>

            <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-3">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                Issued Tickets Roster (Click to Load into Scanner)
              </h3>
              {purchasedTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setQrInput(t.qrCode);
                    setScanResult(null);
                  }}
                  className="w-full text-left p-3.5 rounded-xl bg-cream border border-shell/80 hover:border-wine flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {t.holderName} · {t.tierName} (×{t.quantity})
                    </p>
                    <p className="font-mono text-[11px] text-muted">
                      {t.qrCode}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold ${
                      t.checkedIn
                        ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                        : "bg-shell/35 border border-shell text-wine"
                    }`}
                  >
                    {t.checkedIn
                      ? `Checked In ${t.checkedInAt}`
                      : "Not Scanned"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === "create" && (
          <form
            onSubmit={handlePublishEvent}
            className="glass-card rounded-2xl p-6 space-y-4 max-w-2xl"
          >
            <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
              Publish New Public Event & Ticket Tiers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-soft mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Hyderabad Indie Folk & Food Festival"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink placeholder:text-control rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as PublicEvent["category"])
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                >
                  <option value="Concert" className="bg-white">
                    Concert
                  </option>
                  <option value="Comedy Show" className="bg-white">
                    Comedy Show
                  </option>
                  <option value="Exhibition" className="bg-white">
                    Exhibition
                  </option>
                  <option value="Festival" className="bg-white">
                    Festival
                  </option>
                  <option value="Theater" className="bg-white">
                    Theater
                  </option>
                  <option value="Charity" className="bg-white">
                    Charity
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Venue
                </label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-soft mb-1">
                  Locality
                </label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                />
              </div>
              <div className="sm:col-span-2 space-y-3 pt-2 border-t border-petal">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-soft">
                    Ticket Pricing
                  </label>
                  <button
                    type="button"
                    onClick={handleAddTicketTier}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cream border border-shell text-xs font-semibold text-wine hover:bg-petal transition-colors"
                  >
                    + Add Ticket Type
                  </button>
                </div>

                {tierError && (
                  <p className="text-xs font-medium text-red-600">
                    {tierError}
                  </p>
                )}

                <div className="space-y-2.5">
                  {ticketTiers.map((tier, idx) => (
                    <div
                      key={tier.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_160px_auto] gap-2.5 items-end p-3 rounded-xl bg-cream border border-petal"
                    >
                      <div>
                        <label className="block text-[11px] font-medium text-soft mb-1">
                          Ticket Type Name #{idx + 1}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Normal Pass, Gold Pass"
                          value={tier.name}
                          onChange={(e) =>
                            handleUpdateTicketTier(
                              tier.id,
                              "name",
                              e.target.value,
                            )
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-soft mb-1">
                          Ticket Price (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          required
                          value={tier.price}
                          onChange={(e) =>
                            handleUpdateTicketTier(
                              tier.id,
                              "price",
                              Number(e.target.value),
                            )
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl"
                        />
                      </div>
                      {ticketTiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTicketTier(tier.id)}
                          className="px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs pt-1 text-soft">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={seatMap}
                  onChange={(e) => setSeatMap(e.target.checked)}
                  className="accent-wine"
                />
                Enable Interactive Seat Map
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={streamOn}
                  onChange={(e) => setStreamOn(e.target.checked)}
                  className="accent-wine"
                />
                Enable Protected Livestream (Code:{" "}
                <input
                  type="text"
                  value={streamPasscode}
                  onChange={(e) => setStreamPasscode(e.target.value)}
                  className="w-24 px-1.5 py-0.5 bg-cream border border-shell text-ink rounded text-[11px] font-mono"
                />
                )
              </label>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
            >
              Publish to Public Discovery
            </button>
          </form>
        )}

        {tab === "settlements" && (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                Organizer Revenue & Settlement Breakdown
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-cream border border-shell">
                  <p className="text-xs text-muted">Gross Ticket Collection</p>
                  <p className="text-xl font-bold text-ink">
                    {formatINR(grossRevenue)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-cream border border-shell">
                  <p className="text-xs text-muted">Platform Commission (8%)</p>
                  <p className="text-xl font-bold text-wine">
                    {formatINR(Math.round(grossRevenue * 0.08))}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-berry border border-marigold/45 text-cream">
                  <p className="text-xs text-petal">Net Organizer Settlement</p>
                  <p className="text-xl font-bold text-cream">
                    {formatINR(grossRevenue - Math.round(grossRevenue * 0.08))}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sales Overview Bar Chart */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                      Sales Overview
                    </h3>
                    <p className="text-xs text-muted">
                      Ticket sales revenue grouped by {salesGranularity}.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["day", "month"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSalesGranularity(g)}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-colors ${
                          salesGranularity === g
                            ? "bg-berry text-white"
                            : "bg-cream text-soft hover:bg-petal"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const buckets: Record<
                    string,
                    { label: string; total: number; tickets: number }
                  > = {};
                  purchasedTickets.forEach((t) => {
                    const key =
                      salesGranularity === "day"
                        ? t.purchasedAt || "Recent"
                        : (t.purchasedAt || "2026-01").slice(0, 7);
                    if (!buckets[key])
                      buckets[key] = { label: key, total: 0, tickets: 0 };
                    buckets[key].total += t.totalPaid;
                    buckets[key].tickets += t.quantity;
                  });
                  const rows = Object.values(buckets);
                  const maxVal = Math.max(...rows.map((r) => r.total), 1);

                  if (rows.length === 0) {
                    return (
                      <p className="text-xs text-muted py-8 text-center">
                        No ticket sales recorded yet.
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-3 pt-2">
                      {rows.map((row) => (
                        <div key={row.label} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-soft">
                              {row.label}
                            </span>
                            <span className="font-semibold text-ink">
                              {formatINR(row.total)} ({row.tickets} tickets)
                            </span>
                          </div>
                          <div className="h-3 bg-cream rounded-full overflow-hidden border border-petal">
                            <div
                              className="h-full bg-berry rounded-full transition-all"
                              style={{
                                width: `${Math.max(Math.round((row.total / maxVal) * 100), 6)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Settlement Breakdown Donut Chart */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                    Settlement Breakdown
                  </h3>
                  <p className="text-xs text-muted">
                    Distribution of net organizer settlement (
                    {formatINR(grossRevenue - Math.round(grossRevenue * 0.08))}
                    ).
                  </p>
                </div>

                {(() => {
                  const netSettlement =
                    grossRevenue - Math.round(grossRevenue * 0.08);
                  const settledAmt = purchasedTickets
                    .filter((t) => t.checkedIn)
                    .reduce((s, t) => s + Math.round(t.totalPaid * 0.92), 0);
                  const pendingAmt = Math.max(netSettlement - settledAmt, 0);
                  const processingAmt = 0;

                  const total = Math.max(
                    settledAmt + pendingAmt + processingAmt,
                    1,
                  );
                  const settledPct = Math.round((settledAmt / total) * 100);
                  const pendingPct = Math.round((pendingAmt / total) * 100);
                  const processingPct = Math.max(
                    100 - settledPct - pendingPct,
                    0,
                  );

                  const items = [
                    {
                      label: "Settled",
                      value: settledAmt,
                      pct: settledPct,
                      color: "#059669",
                    },
                    {
                      label: "Pending",
                      value: pendingAmt,
                      pct: pendingPct,
                      color: "#D97706",
                    },
                    {
                      label: "Processing",
                      value: processingAmt,
                      pct: processingPct,
                      color: "var(--color-wine)",
                    },
                  ];

                  return (
                    <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                      <div
                        className="w-36 h-36 rounded-full shrink-0 relative flex items-center justify-center"
                        style={{
                          background: `conic-gradient(#059669 0% ${settledPct}%, #D97706 ${settledPct}% ${
                            settledPct + pendingPct
                          }%, var(--color-wine) ${settledPct + pendingPct}% 100%)`,
                        }}
                      >
                        <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center text-center shadow-inner">
                          <span className="text-[10px] text-muted">Net</span>
                          <span className="text-xs font-bold text-ink">
                            {formatINR(netSettlement)}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 w-full space-y-2.5 text-xs">
                        {items.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between py-1.5 border-b border-petal last:border-0"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="font-medium text-ink">
                                {item.label}
                              </span>
                            </div>
                            <span className="font-semibold text-soft">
                              {formatINR(item.value)} ({item.pct}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
