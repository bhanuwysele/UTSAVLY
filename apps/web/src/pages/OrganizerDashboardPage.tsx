import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  LogOut,
  Plus,
  QrCode,
  Radio,
  ScanLine,
  Sparkles,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { PublicEvent } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { PageTransition } from '../components/ui/PageTransition';

export const OrganizerDashboardPage: React.FC = () => {
  const { publicEvents, purchasedTickets, createPublicEvent, scanTicketQr } = useApp();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'overview' | 'scanner' | 'create' | 'settlements'>('overview');
  const [salesGranularity, setSalesGranularity] = useState<'day' | 'month'>('day');

  // QR Scanner state
  const [qrInput, setQrInput] = useState(purchasedTickets[0]?.qrCode || '');
  const [scanResult, setScanResult] = useState<{
    valid: boolean;
    message: string;
    holder?: string;
  } | null>(null);

  // Create Public Event state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PublicEvent['category']>('Concert');
  const [locality, setLocality] = useState('Madhapur, Hyderabad');
  const [venue, setVenue] = useState('Shilpakala Courtyard');
  const [date, setDate] = useState('2027-03-14');
  const [time, setTime] = useState('07:00 PM – 10:30 PM');
  const [ticketTiers, setTicketTiers] = useState<{ id: string; name: string; price: number }[]>([
    { id: 'tier-default-1', name: 'General', price: 999 },
    { id: 'tier-default-2', name: 'VIP', price: 2499 },
  ]);
  const [tierError, setTierError] = useState('');
  const [seatMap, setSeatMap] = useState(true);
  const [streamOn, setStreamOn] = useState(true);
  const [streamPasscode, setStreamPasscode] = useState('HYDLIVE27');

  const totalSoldTickets = purchasedTickets.reduce((s, t) => s + t.quantity, 0);
  const totalCheckedIn = purchasedTickets
    .filter((t) => t.checkedIn)
    .reduce((s, t) => s + t.quantity, 0);
  const grossRevenue = purchasedTickets.reduce((s, t) => s + t.totalPaid, 0);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    const res = scanTicketQr(qrInput);
    setScanResult({
      valid: res.valid,
      message: res.message,
      holder: res.ticket ? `Pass Holder #${res.ticket.qrCode.slice(-4)}` : undefined,
    });
  };

  const handleAddTicketTier = () => {
    setTierError('');
    setTicketTiers((prev) => [
      ...prev,
      { id: `tier-${Date.now()}-${prev.length}`, name: '', price: 0 },
    ]);
  };

  const handleUpdateTicketTier = (id: string, field: 'name' | 'price', value: string | number) => {
    setTierError('');
    setTicketTiers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const handleRemoveTicketTier = (id: string) => {
    setTierError('');
    setTicketTiers((prev) => prev.filter((t) => t.id !== id));
  };

  const handlePublishEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (ticketTiers.length === 0) {
      setTierError('Please add at least one ticket type.');
      return;
    }

    const seenNames = new Set<string>();
    for (const tier of ticketTiers) {
      const trimmed = tier.name.trim();
      if (!trimmed) {
        setTierError('Ticket type name cannot be empty.');
        return;
      }
      if (Number.isNaN(tier.price) || tier.price < 0) {
        setTierError('Ticket price must be 0 or greater.');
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
      organizerName: 'StageCraft & Raga Organizers',
      locality,
      venue,
      date,
      time,
      coverImage: '/images/orchestra-live.jpg',
      description: `Live ${category.toLowerCase()} hosted at ${venue}, ${locality}.`,
      seatMapEnabled: seatMap,
      waitlistEnabled: true,
      livestream: {
        enabled: streamOn,
        accessMode: 'password',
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
    setTitle('');
    setTierError('');
    setTicketTiers([
      { id: 'tier-default-1', name: 'General', price: 999 },
      { id: 'tier-default-2', name: 'VIP', price: 2499 },
    ]);
    setTab('overview');
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              Public Event Organizer Portal
            </span>
            <h1 className="font-serif-editorial text-3xl font-semibold text-[#F7F2EA] mt-1">
              Ticketing, QR Gate Scanner & Settlements
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#713447]/45 border border-white/12 text-[#D48789] text-xs font-semibold hover:bg-[#713447]/45"
            >
              <Ticket className="w-4 h-4 text-[#D48789]" />
              View Public Discovery Page
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#351321] border border-white/12 text-[#D9C9CF] text-xs font-semibold hover:border-[#D48789]/45 hover:text-[#D48789] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="glass-card rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'overview', label: 'Events & Inventory', icon: BarChart3 },
            { id: 'create', label: 'Create Public Event', icon: Plus },
            { id: 'settlements', label: 'Sales & Settlements', icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  tab === t.id ? 'luxury-gradient-btn text-white' : 'text-[#D9C9CF] hover:bg-[#713447]/45'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
          <Link
            to="/inspiration"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors text-[#D9C9CF] hover:bg-[#713447]/45"
          >
            <Sparkles className="w-4 h-4" />
            Inspiration & Community
          </Link>
        </div>

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#D9C9CF]">Published Public Events</p>
                <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{publicEvents.length}</p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#D9C9CF]">Tickets Sold</p>
                <p className="text-2xl font-bold text-[#D48789] mt-1">{totalSoldTickets}</p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#D9C9CF]">Gross Ticket Sales</p>
                <p className="text-2xl font-bold text-[#F7F2EA] mt-1">{formatINR(grossRevenue)}</p>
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
                      <span className="text-[11px] font-bold uppercase text-[#D48789]">
                        {ev.category}
                      </span>
                      <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                        {ev.title}
                      </h2>
                      <p className="text-xs text-[#D9C9CF] flex items-center gap-2 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-[#D48789]" />
                        {formatShortDate(ev.date)} · {ev.venue}
                      </p>
                    </div>
                    {ev.livestream?.enabled && (
                      <span className="inline-flex items-center gap-1 bg-[#713447]/45 border border-white/12 text-[#D48789] text-xs font-semibold px-3 py-1 rounded-full">
                        <Radio className="w-3.5 h-3.5 text-[#D48789]" /> Livestream: {ev.livestream.passcode}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {ev.tiers.map((tier) => (
                      <div
                        key={tier.id}
                        className="p-3 rounded-xl bg-[#29282B] border border-white/12 text-xs"
                      >
                        <p className="font-semibold text-[#F7F2EA]">{tier.name}</p>
                        <p className="text-[#D48789] font-bold mt-0.5">{formatINR(tier.price)}</p>
                        <p className="text-[#D9C9CF] mt-1">
                          {tier.total - tier.available} sold · {tier.available} left
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'scanner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleScan}
              className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#713447]/45 border border-white/12 text-[#D48789] flex items-center justify-center">
                  <ScanLine className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                    Entry Gate QR Validator
                  </h2>
                  <p className="text-xs text-[#D9C9CF]">
                    Validates unique ticket QR codes and blocks duplicate re-entry.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                  Scan or Paste Ticket QR Code
                </label>
                <input
                  type="text"
                  required
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="e.g., UTSV-TKT-801-VIP-A4A5"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
              >
                Validate & Check In Guest
              </button>

              {scanResult && (
                <div
                  className={`p-4 rounded-xl border flex items-start gap-3 ${
                    scanResult.valid
                      ? 'bg-[#713447]/45 border-[#D48789]/40 text-[#D48789]'
                      : 'bg-[#713447]/45 border-[#E11D48]/30 text-[#E11D48]'
                  }`}
                >
                  {scanResult.valid ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#D48789]" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#E11D48]" />
                  )}
                  <div className="text-xs">
                    <p className="font-bold">{scanResult.valid ? 'VALID ENTRY' : 'ENTRY DENIED'}</p>
                    <p className="mt-0.5">{scanResult.message}</p>
                  </div>
                </div>
              )}
            </form>

            <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-3">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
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
                  className="w-full text-left p-3.5 rounded-xl bg-[#29282B] border border-white/12 hover:border-[#D48789]/45 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#F7F2EA]">
                      Pass Holder #{t.qrCode.slice(-4)} · {t.tierName} (×{t.quantity})
                    </p>
                    <p className="font-mono text-[11px] text-[#D9C9CF]">{t.qrCode}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold ${
                      t.checkedIn ? 'bg-[#713447]/45 border border-[#D48789]/40 text-[#D48789]' : 'bg-[#713447]/45 border border-white/12 text-[#D48789]'
                    }`}
                  >
                    {t.checkedIn ? `Checked In ${t.checkedInAt}` : 'Not Scanned'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'create' && (
          <form
            onSubmit={handlePublishEvent}
            className="glass-card rounded-2xl p-6 space-y-4 max-w-2xl"
          >
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
              Publish New Public Event & Ticket Tiers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Hyderabad Indie Folk & Food Festival"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] placeholder:text-[#D9C9CF]/75 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PublicEvent['category'])}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                >
                  <option value="Concert" className="bg-[#351321]">Concert</option>
                  <option value="Comedy Show" className="bg-[#351321]">Comedy Show</option>
                  <option value="Exhibition" className="bg-[#351321]">Exhibition</option>
                  <option value="Festival" className="bg-[#351321]">Festival</option>
                  <option value="Theater" className="bg-[#351321]">Theater</option>
                  <option value="Charity" className="bg-[#351321]">Charity</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Venue</label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Locality</label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                />
              </div>
              <div className="sm:col-span-2 space-y-3 pt-2 border-t border-white/12">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#D9C9CF]">
                    Ticket Pricing
                  </label>
                  <button
                    type="button"
                    onClick={handleAddTicketTier}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#29282B] border border-white/12 text-xs font-semibold text-[#D48789] hover:bg-[#EFE6DF] transition-colors"
                  >
                    + Add Ticket Type
                  </button>
                </div>

                {tierError && (
                  <p className="text-xs font-medium text-[#E11D48]">{tierError}</p>
                )}

                <div className="space-y-2.5">
                  {ticketTiers.map((tier, idx) => (
                    <div
                      key={tier.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_160px_auto] gap-2.5 items-end p-3 rounded-xl bg-[#29282B] border border-white/12"
                    >
                      <div>
                        <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                          Ticket Type Name #{idx + 1}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Normal Pass, Gold Pass"
                          value={tier.name}
                          onChange={(e) => handleUpdateTicketTier(tier.id, 'name', e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                          Ticket Price (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          required
                          value={tier.price}
                          onChange={(e) =>
                            handleUpdateTicketTier(tier.id, 'price', Number(e.target.value))
                          }
                          className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl"
                        />
                      </div>
                      {ticketTiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTicketTier(tier.id)}
                          className="px-3 py-2 rounded-xl border border-[#E11D48]/30 text-xs font-semibold text-[#E11D48] hover:bg-[#713447]/45 transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs pt-1 text-[#D9C9CF]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={seatMap}
                  onChange={(e) => setSeatMap(e.target.checked)}
                  className="accent-[#C6A36A]"
                />
                Enable Interactive Seat Map
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={streamOn}
                  onChange={(e) => setStreamOn(e.target.checked)}
                  className="accent-[#C6A36A]"
                />
                Enable Protected Livestream (Code:{' '}
                <input
                  type="text"
                  value={streamPasscode}
                  onChange={(e) => setStreamPasscode(e.target.value)}
                  className="w-24 px-1.5 py-0.5 bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded text-[11px] font-mono"
                />
                )
              </label>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
            >
              Publish to Public Discovery
            </button>
          </form>
        )}

        {tab === 'settlements' && (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                Organizer Revenue & Settlement Breakdown
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                  <p className="text-xs text-[#D9C9CF]">Gross Ticket Collection</p>
                  <p className="text-xl font-bold text-[#F7F2EA]">{formatINR(grossRevenue)}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#29282B] border border-white/12">
                  <p className="text-xs text-[#D9C9CF]">Platform Commission (8%)</p>
                  <p className="text-xl font-bold text-[#D48789]">
                    {formatINR(Math.round(grossRevenue * 0.08))}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#713447] border border-[#D48789]/45 text-white">
                  <p className="text-xs text-[#E8B7B7]">Net Organizer Settlement</p>
                  <p className="text-xl font-bold text-[#F7F2EA]">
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
                    <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                      Sales Overview
                    </h3>
                    <p className="text-xs text-[#D9C9CF]">
                      Ticket sales revenue grouped by {salesGranularity}.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {(['day', 'month'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSalesGranularity(g)}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-colors ${
                          salesGranularity === g
                            ? 'bg-[#713447] text-white'
                            : 'bg-[#29282B] text-white hover:bg-[#EFE6DF]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const buckets: Record<string, { label: string; total: number; tickets: number }> = {};
                  purchasedTickets.forEach((t) => {
                    const key =
                      salesGranularity === 'day'
                        ? t.purchasedAt || 'Recent'
                        : (t.purchasedAt || '2026-01').slice(0, 7);
                    if (!buckets[key]) buckets[key] = { label: key, total: 0, tickets: 0 };
                    buckets[key].total += t.totalPaid;
                    buckets[key].tickets += t.quantity;
                  });
                  const rows = Object.values(buckets);
                  const maxVal = Math.max(...rows.map((r) => r.total), 1);

                  if (rows.length === 0) {
                    return (
                      <p className="text-xs text-[#D9C9CF] py-8 text-center">
                        No ticket sales recorded yet.
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-3 pt-2">
                      {rows.map((row) => (
                        <div key={row.label} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#F7F2EA]">{row.label}</span>
                            <span className="font-semibold text-[#F7F2EA]">
                              {formatINR(row.total)} ({row.tickets} tickets)
                            </span>
                          </div>
                          <div className="h-3 bg-[#29282B] rounded-full overflow-hidden border border-white/12">
                            <div
                              className="h-full bg-[#713447] rounded-full transition-all"
                              style={{ width: `${Math.max(Math.round((row.total / maxVal) * 100), 6)}%` }}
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
                  <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                    Settlement Breakdown
                  </h3>
                  <p className="text-xs text-[#D9C9CF]">
                    Distribution of net organizer settlement ({formatINR(grossRevenue - Math.round(grossRevenue * 0.08))}).
                  </p>
                </div>

                {(() => {
                  const netSettlement = grossRevenue - Math.round(grossRevenue * 0.08);
                  const settledAmt = purchasedTickets
                    .filter((t) => t.checkedIn)
                    .reduce((s, t) => s + Math.round(t.totalPaid * 0.92), 0);
                  const pendingAmt = Math.max(netSettlement - settledAmt, 0);
                  const processingAmt = 0;

                  const total = Math.max(settledAmt + pendingAmt + processingAmt, 1);
                  const settledPct = Math.round((settledAmt / total) * 100);
                  const pendingPct = Math.round((pendingAmt / total) * 100);
                  const processingPct = Math.max(100 - settledPct - pendingPct, 0);

                  const items = [
                    { label: 'Settled', value: settledAmt, pct: settledPct, color: '#059669' },
                    { label: 'Pending', value: pendingAmt, pct: pendingPct, color: '#D97706' },
                    { label: 'Processing', value: processingAmt, pct: processingPct, color: '#762C40' },
                  ];

                  return (
                    <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                      <div
                        className="w-36 h-36 rounded-full shrink-0 relative flex items-center justify-center"
                        style={{
                          background: `conic-gradient(#059669 0% ${settledPct}%, #D97706 ${settledPct}% ${
                            settledPct + pendingPct
                          }%, #762C40 ${settledPct + pendingPct}% 100%)`,
                        }}
                      >
                        <div className="w-24 h-24 rounded-full bg-[#351321] flex flex-col items-center justify-center text-center shadow-inner">
                          <span className="text-[10px] text-[#D9C9CF]">Net</span>
                          <span className="text-xs font-bold text-[#F7F2EA]">
                            {formatINR(netSettlement)}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 w-full space-y-2.5 text-xs">
                        {items.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between py-1.5 border-b border-[#F3ECE6] last:border-0"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="font-medium text-[#F7F2EA]">{item.label}</span>
                            </div>
                            <span className="font-semibold text-[#F7F2EA]">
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
