import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  Radio,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { PublicEvent, PurchasedTicket } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { AtmosphericCanvas } from '../components/ui/AtmosphericCanvas';
import { SafeImage } from '../components/ui/SafeImage';
import { Modal } from '../components/ui/Modal';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { PageTransition } from '../components/ui/PageTransition';

const SEAT_ROWS = ['A', 'B', 'C'];
const SEAT_COLS = [1, 2, 3, 4, 5, 6];

export const QRVisual: React.FC<{ code: string; size?: number }> = ({ code, size = 104 }) => {
  // Deterministic visual QR matrix based on code string
  const cells = useMemo(() => {
    const grid: boolean[] = [];
    let seed = 0;
    for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 9973;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const corner =
          (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        if (corner) {
          grid.push(!(r === 1 && c === 1) && !(r === 1 && c === 7) && !(r === 7 && c === 1));
        } else {
          grid.push(((seed + r * 17 + c * 31) % 3) !== 0);
        }
      }
    }
    return grid;
  }, [code]);

  return (
    <div
      className="inline-grid grid-cols-9 gap-0.5 p-2 bg-[#351321] border border-white/20 rounded-xl shadow-sm"
      style={{ width: size, height: size }}
      aria-label={`QR Code ${code}`}
    >
      {cells.map((filled, idx) => (
        <span
          key={idx}
          className={filled ? 'bg-[#2C161D] rounded-[1px]' : 'bg-transparent'}
        />
      ))}
    </div>
  );
};

export const PublicEventsPage: React.FC = () => {
  const {
    publicEvents,
    purchasedTickets,
    waitlistedEventIds,
    purchaseTicket,
    toggleEventWaitlist,
    showToast,
  } = useApp();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const isCustomer = isAuthenticated && user?.role === 'customer';
  const isStaff = isAuthenticated && user?.role !== 'customer';

  const [catFilter, setCatFilter] = useState<string>('All');
  const [selectedEvent, setSelectedEvent] = useState<PublicEvent | null>(null);
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(2);
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['A2', 'A3']);
  const [holderName, setHolderName] = useState('Ananya Deshmukh');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [latestTicket, setLatestTicket] = useState<PurchasedTicket | null>(null);

  const [streamEvent, setStreamEvent] = useState<PublicEvent | null>(null);
  const [streamCodeInput, setStreamCodeInput] = useState('');
  const [streamUnlocked, setStreamUnlocked] = useState(false);

  const filtered = publicEvents.filter((ev) =>
    catFilter === 'All' ? true : ev.category === catFilter
  );

  const openTicketModal = (ev: PublicEvent) => {
    if (!isCustomer) {
      showToast('Customer Sign-In Required', 'Please sign in as a Customer to book event tickets.', 'info');
      navigate('/login');
      return;
    }
    setSelectedEvent(ev);
    setSelectedTierId(ev.tiers[0]?.id || '');
    setQuantity(2);
    setSelectedSeats(ev.seatMapEnabled ? ['A2', 'A3'] : []);
  };

  const activeTier = selectedEvent?.tiers.find((t) => t.id === selectedTierId) || selectedEvent?.tiers[0];
  const ticketSubtotal = (activeTier?.price || 0) * quantity;

  const toggleSeat = (seat: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seat)) return prev.filter((s) => s !== seat);
      if (prev.length >= quantity) return [...prev.slice(1), seat];
      return [...prev, seat];
    });
  };

  return (
    <PageTransition>
      {/* Burgundy Poster Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#B91C6A] to-[#D61F69] border-b border-[#D48789]/45 text-white py-12 lg:py-16">
        <AtmosphericCanvas variant="celebrity" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/15 border border-white/25 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full">
              <Ticket className="w-3.5 h-3.5 text-[#C6A36A]" />
              Public Event Discovery & QR Ticketing
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold leading-tight text-white">
              Happening &amp; Upcoming Public Events
            </h1>
            <p className="text-sm sm:text-base text-white/90">
              Browse curated concerts, exhibitions, comedy nights, and cultural festivals, select seats on interactive maps, unlock private livestreams, and book instant QR-coded digital passes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard/organizer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FACC15] text-[#0B0D12] hover:bg-[#FDE047] transition-colors text-xs font-bold shadow-md"
            >
              <QrCode className="w-4 h-4" />
              Organizer Console & QR Scanner
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-10">
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', 'Concert', 'Exhibition', 'Comedy Show', 'Festival', 'Theater'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors ${
                  catFilter === c
                    ? 'luxury-gradient-btn text-white border-transparent'
                    : 'bg-[#351321] text-[#D9C9CF] border-white/12 hover:border-[#D48789]/45'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-[#D48789]">
            {purchasedTickets.length} active QR ticket{purchasedTickets.length === 1 ? '' : 's'} in your wallet
          </span>
        </div>

        {/* Poster-Led Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ev) => {
            const minPrice = Math.min(...ev.tiers.map((t) => t.price));
            const waitlisted = waitlistedEventIds.includes(ev.id);

            return (
              <article
                key={ev.id}
                className="group glass-card rounded-3xl overflow-hidden hover:border-[#D48789]/45 transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#351321] overflow-hidden">
                  <SafeImage
                    src={ev.coverImage}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E162B]/75 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-[#351321]/88 border border-[#D48789]/45 text-[#F7F2EA] text-[11px] font-semibold px-3 py-1 rounded-full">
                      {ev.category}
                    </span>
                    {ev.livestream?.enabled && (
                      <span className="inline-flex items-center gap-1 bg-[#713447] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[#D48789]/45">
                        <Radio className="w-3 h-3 text-[#D48789]" /> Livestream
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#D48789]">
                      {ev.organizerName}
                    </p>
                    <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                      {ev.title}
                    </h2>
                    <p className="text-xs text-[#D9C9CF] line-clamp-2">{ev.description}</p>
                    <div className="pt-1 space-y-1 text-xs text-[#D9C9CF]">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#D48789]" />
                        {formatShortDate(ev.date)} · {ev.time}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D48789]" />
                        {ev.venue}, {ev.locality.split(',')[0]}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase text-[#D9C9CF] block">Passes from</span>
                      <span className="text-lg font-bold text-[#D48789]">{formatINR(minPrice)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {ev.livestream?.enabled && (
                        <button
                          type="button"
                          onClick={() => {
                            setStreamEvent(ev);
                            setStreamCodeInput('');
                            setStreamUnlocked(false);
                          }}
                          className="px-3 py-2 rounded-xl bg-[#29282B] border border-white/12 text-xs font-semibold text-[#F7F2EA] hover:border-[#D48789]/45"
                        >
                          Stream
                        </button>
                      )}
                      {!isStaff && ev.waitlistEnabled && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!isCustomer) {
                              showToast('Customer Sign-In Required', 'Please sign in as a Customer to join waitlists.', 'info');
                              navigate('/login');
                              return;
                            }
                            toggleEventWaitlist(ev.id);
                          }}
                          className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                            waitlisted
                              ? 'bg-[#713447] border-[#D48789]/45 text-white'
                              : 'bg-[#29282B] border-white/12 text-[#D9C9CF]'
                          }`}
                        >
                          {waitlisted ? 'Waitlisted' : 'Waitlist'}
                        </button>
                      )}
                      {!isStaff && (
                        <button
                          type="button"
                          onClick={() => openTicketModal(ev)}
                          className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Book Tickets
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* My Purchased QR Digital Tickets */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                My Digital QR Tickets
              </h2>
              <p className="text-xs text-[#D9C9CF]">
                Copy any ticket code below and test live entry validation in the Organizer QR Scanner.
              </p>
            </div>
            <Link
              to="/dashboard/organizer"
              className="text-xs font-semibold text-[#D48789] hover:underline"
            >
              Test in Organizer QR Scanner →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {purchasedTickets.map((tkt) => (
              <div
                key={tkt.id}
                className="p-4 rounded-2xl bg-[#29282B] border border-white/12 flex flex-col sm:flex-row items-center gap-4"
              >
                <QRVisual code={tkt.qrCode} size={96} />
                <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs font-bold text-[#D48789] bg-[#713447]/45 border border-white/12 px-2.5 py-0.5 rounded-full">
                      {tkt.tierName} × {tkt.quantity}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        tkt.checkedIn
                          ? 'bg-[#713447]/45 text-[#D48789] border border-[#D48789]/40'
                          : 'bg-[#C6A36A]/20 text-[#D48789] border border-[#D48789]/45'
                      }`}
                    >
                      {tkt.checkedIn ? `Checked In (${tkt.checkedInAt})` : 'Valid for Entry'}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-base font-semibold text-[#F7F2EA]">
                    {tkt.eventTitle}
                  </h3>
                  <p className="text-xs text-[#D9C9CF]">
                    Seats: {tkt.seatLabels.join(', ')} · Holder: {tkt.holderName}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <code className="text-[11px] bg-[#351321] border border-white/12 text-[#F7F2EA] px-2 py-0.5 rounded font-mono">
                      {tkt.qrCode}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(tkt.qrCode).catch(() => {});
                        showToast('Ticket QR Code Copied', tkt.qrCode, 'info');
                      }}
                      className="text-xs font-semibold text-[#D48789] hover:underline"
                    >
                      Copy Code
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Ticket Selection & Seat Map Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => {
          setSelectedEvent(null);
          setLatestTicket(null);
        }}
        title={selectedEvent?.title}
        subtitle={`${selectedEvent?.venue} · ${formatShortDate(selectedEvent?.date || '')}`}
        size="lg"
      >
        {selectedEvent && (
          <div className="space-y-5">
            {latestTicket ? (
              <div className="p-6 rounded-2xl bg-[#29282B] border border-white/12 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#D48789] mx-auto" />
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                  Digital Ticket Confirmed!
                </h3>
                <div className="flex justify-center">
                  <QRVisual code={latestTicket.qrCode} size={120} />
                </div>
                <p className="text-xs font-mono font-bold text-[#D48789]">{latestTicket.qrCode}</p>
                <p className="text-xs text-[#D9C9CF]">
                  {latestTicket.tierName} · Seats: {latestTicket.seatLabels.join(', ')}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#D9C9CF]">
                    1. Select Ticket Category
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedEvent.tiers.map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          selectedTierId === tier.id
                            ? 'bg-[#713447]/45 border-[#D48789]/45'
                            : 'bg-[#29282B] border-white/12'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-semibold text-[#F7F2EA]">{tier.name}</span>
                          <span className="text-sm font-bold text-[#D48789]">
                            {formatINR(tier.price)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#D9C9CF] mt-1">{tier.perks}</p>
                        <p className="text-[10px] text-[#D9C9CF] mt-1">
                          {tier.available} of {tier.total} remaining
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                      Attendee Name
                    </label>
                    <input
                      type="text"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#D48789]" /> Quantity
                    </label>
                    <select
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n} className="bg-[#351321]">
                          {n} Ticket{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedEvent.seatMapEnabled && (
                  <div className="p-4 rounded-2xl bg-[#29282B] border border-white/12 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider text-[#D9C9CF]">
                        2. Interactive Seat Map (Select {quantity})
                      </span>
                      <span className="text-[#D48789] font-semibold">
                        Selected: {selectedSeats.join(', ') || 'Auto'}
                      </span>
                    </div>
                    <div className="text-center text-[10px] uppercase tracking-widest py-1 bg-[#713447]/45 rounded text-[#D48789] font-semibold">
                      Stage / Performance Arc
                    </div>
                    <div className="space-y-1.5">
                      {SEAT_ROWS.map((row) => (
                        <div key={row} className="flex justify-center gap-1.5">
                          {SEAT_COLS.map((col) => {
                            const seatId = `${row}${col}`;
                            const picked = selectedSeats.includes(seatId);
                            const taken = seatId === 'A1' || seatId === 'B4';
                            return (
                              <button
                                key={seatId}
                                type="button"
                                disabled={taken}
                                onClick={() => toggleSeat(seatId)}
                                className={`w-9 h-8 rounded-lg text-[11px] font-semibold border transition-colors ${
                                  taken
                                    ? 'bg-[#713447]/45 text-[#D9C9CF]/75 border-white/12 cursor-not-allowed'
                                    : picked
                                    ? 'luxury-gradient-btn text-white border-transparent'
                                    : 'bg-[#351321] text-[#F7F2EA] border-white/12 hover:border-[#D48789]/45'
                                }`}
                              >
                                {seatId}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-white/12 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#D9C9CF] block">Subtotal (excl. 4% fee)</span>
                    <span className="text-xl font-bold text-[#D48789]">
                      {formatINR(ticketSubtotal)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
                  >
                    Proceed to Ticket Payment
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Livestream Access Modal */}
      <Modal
        open={Boolean(streamEvent)}
        onClose={() => setStreamEvent(null)}
        title={`Secure Livestream — ${streamEvent?.title}`}
        subtitle={`Access Mode: ${streamEvent?.livestream?.accessMode} (Demo passcode: ${streamEvent?.livestream?.passcode})`}
        size="md"
      >
        {streamEvent && (
          <div className="space-y-4">
            {streamUnlocked ? (
              <div className="rounded-2xl overflow-hidden bg-[#351321] border border-[#D48789]/45 text-[#F7F2EA] p-5 space-y-3">
                <div className="aspect-video rounded-xl overflow-hidden relative">
                  <SafeImage
                    src={streamEvent.coverImage}
                    alt={streamEvent.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#713447] text-white text-xs font-bold px-3 py-1 rounded-full">
                    <Radio className="w-3.5 h-3.5 text-[#D48789]" /> LIVE BROADCAST SIMULATOR
                  </span>
                </div>
                <p className="text-xs text-[#F7F2EA]">
                  Low-latency encrypted stream unlocked for invited & ticketed remote guests.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    streamCodeInput.trim().toUpperCase() ===
                    (streamEvent.livestream?.passcode || '').toUpperCase()
                  ) {
                    setStreamUnlocked(true);
                  } else {
                    showToast(
                      'Incorrect passcode',
                      `Use demo passcode ${streamEvent.livestream?.passcode}`,
                      'warning'
                    );
                  }
                }}
                className="space-y-3"
              >
                <p className="text-xs text-[#D9C9CF]">
                  Enter the organizer’s access code (hint: <code>{streamEvent.livestream?.passcode}</code>).
                </p>
                <input
                  type="text"
                  value={streamCodeInput}
                  onChange={(e) => setStreamCodeInput(e.target.value)}
                  placeholder="Enter access passcode..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 text-[#F7F2EA] rounded-xl"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                >
                  Unlock Protected Stream
                </button>
              </form>
            )}
          </div>
        )}
      </Modal>

      <PaymentGatewayModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        title={selectedEvent?.title || 'Public Event Pass'}
        subtitle={`${quantity}× ${activeTier?.name || ''}`}
        amount={ticketSubtotal}
        convenienceFee={Math.round(ticketSubtotal * 0.04)}
        onConfirmPayment={(method) => {
          if (!selectedEvent || !activeTier) return;
          const issued = purchaseTicket({
            eventId: selectedEvent.id,
            tierId: activeTier.id,
            quantity,
            seatLabels: selectedSeats,
            holderName,
            method,
          });
          if (issued) setLatestTicket(issued);
        }}
      />
    </PageTransition>
  );
};
