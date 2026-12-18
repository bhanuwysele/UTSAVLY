import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
      className="inline-grid grid-cols-9 gap-0.5 p-2 bg-white border border-white/20 rounded-xl shadow-sm"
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
      <section className="relative overflow-hidden bg-gradient-to-br from-[#762C40] via-[#5F2233] to-[#4A1826] border-b border-[#D5AA70]/35 text-[#FFF7F5] py-12 lg:py-16">
        <AtmosphericCanvas variant="celebrity" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-[#D5AA70]/45 text-[#D5AA70] text-xs font-semibold px-3.5 py-1.5 rounded-full">
              <Ticket className="w-3.5 h-3.5" />
              Public Event Discovery & QR Ticketing
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold leading-tight text-[#FFF7F5]">
              Concerts, Exhibitions & Cultural Nights in Hyderabad
            </h1>
            <p className="text-sm sm:text-base text-[#F5DCD9]">
              Browse curated public experiences, select seats on interactive maps, unlock private livestreams, and receive instant QR-coded digital passes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard/organizer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D5AA70] text-[#2C161D] hover:bg-[#E8B7B7] transition-colors text-xs font-bold shadow-md"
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
                    ? 'luxury-gradient-btn text-[#FFF7F5] border-transparent'
                    : 'bg-white text-[#5C3B44] border-[#E8B7B7] hover:border-[#762C40]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-[#762C40]">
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
                className="group glass-card rounded-3xl overflow-hidden hover:border-[#762C40] transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#5A1E2F] overflow-hidden">
                  <SafeImage
                    src={ev.coverImage}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3D1220]/75 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-[#4A1826]/90 border border-[#D5AA70]/40 text-[#FFF7F5] text-[11px] font-semibold px-3 py-1 rounded-full">
                      {ev.category}
                    </span>
                    {ev.livestream?.enabled && (
                      <span className="inline-flex items-center gap-1 bg-[#762C40] text-[#FFF7F5] text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[#D5AA70]/40">
                        <Radio className="w-3 h-3 text-[#D5AA70]" /> Livestream
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#762C40]">
                      {ev.organizerName}
                    </p>
                    <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                      {ev.title}
                    </h2>
                    <p className="text-xs text-[#5C3B44] line-clamp-2">{ev.description}</p>
                    <div className="pt-1 space-y-1 text-xs text-[#6E5058]">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#762C40]" />
                        {formatShortDate(ev.date)} · {ev.time}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D5AA70]" />
                        {ev.venue}, {ev.locality.split(',')[0]}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E8B7B7]/60 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase text-[#6E5058] block">Passes from</span>
                      <span className="text-lg font-bold text-[#762C40]">{formatINR(minPrice)}</span>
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
                          className="px-3 py-2 rounded-xl bg-[#FFF7F5] border border-[#E8B7B7] text-xs font-semibold text-[#2C161D] hover:border-[#762C40]"
                        >
                          Stream
                        </button>
                      )}
                      {ev.waitlistEnabled && (
                        <button
                          type="button"
                          onClick={() => toggleEventWaitlist(ev.id)}
                          className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                            waitlisted
                              ? 'bg-[#762C40] border-[#762C40] text-[#FFF7F5]'
                              : 'bg-[#FFF7F5] border-[#E8B7B7] text-[#5C3B44]'
                          }`}
                        >
                          {waitlisted ? 'Waitlisted' : 'Waitlist'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openTicketModal(ev)}
                        className="px-4 py-2 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                      >
                        Book Tickets
                      </button>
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
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#2C161D]">
                My Digital QR Tickets
              </h2>
              <p className="text-xs text-[#6E5058]">
                Copy any ticket code below and test live entry validation in the Organizer QR Scanner.
              </p>
            </div>
            <Link
              to="/dashboard/organizer"
              className="text-xs font-semibold text-[#762C40] hover:underline"
            >
              Test in Organizer QR Scanner →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {purchasedTickets.map((tkt) => (
              <div
                key={tkt.id}
                className="p-4 rounded-2xl bg-[#FFF7F5] border border-[#E8B7B7] flex flex-col sm:flex-row items-center gap-4"
              >
                <QRVisual code={tkt.qrCode} size={96} />
                <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs font-bold text-[#762C40] bg-[#E8B7B7]/35 border border-[#E8B7B7] px-2.5 py-0.5 rounded-full">
                      {tkt.tierName} × {tkt.quantity}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        tkt.checkedIn
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {tkt.checkedIn ? `Checked In (${tkt.checkedInAt})` : 'Valid for Entry'}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-base font-semibold text-[#2C161D]">
                    {tkt.eventTitle}
                  </h3>
                  <p className="text-xs text-[#5C3B44]">
                    Seats: {tkt.seatLabels.join(', ')} · Holder: {tkt.holderName}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <code className="text-[11px] bg-white border border-[#E8B7B7] text-[#2C161D] px-2 py-0.5 rounded font-mono">
                      {tkt.qrCode}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(tkt.qrCode).catch(() => {});
                        showToast('Ticket QR Code Copied', tkt.qrCode, 'info');
                      }}
                      className="text-xs font-semibold text-[#762C40] hover:underline"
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
              <div className="p-6 rounded-2xl bg-[#FFF7F5] border border-[#E8B7B7] text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#2C161D]">
                  Digital Ticket Confirmed!
                </h3>
                <div className="flex justify-center">
                  <QRVisual code={latestTicket.qrCode} size={120} />
                </div>
                <p className="text-xs font-mono font-bold text-[#762C40]">{latestTicket.qrCode}</p>
                <p className="text-xs text-[#5C3B44]">
                  {latestTicket.tierName} · Seats: {latestTicket.seatLabels.join(', ')}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6E5058]">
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
                            ? 'bg-[#762C40]/10 border-[#762C40]'
                            : 'bg-[#FFF7F5] border-[#E8B7B7]/80'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-semibold text-[#2C161D]">{tier.name}</span>
                          <span className="text-sm font-bold text-[#762C40]">
                            {formatINR(tier.price)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C3B44] mt-1">{tier.perks}</p>
                        <p className="text-[10px] text-[#6E5058] mt-1">
                          {tier.available} of {tier.total} remaining
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#5C3B44] mb-1">
                      Attendee Name
                    </label>
                    <input
                      type="text"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#5C3B44] mb-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#762C40]" /> Quantity
                    </label>
                    <select
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n} className="bg-white">
                          {n} Ticket{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedEvent.seatMapEnabled && (
                  <div className="p-4 rounded-2xl bg-[#FFF7F5] border border-[#E8B7B7] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider text-[#6E5058]">
                        2. Interactive Seat Map (Select {quantity})
                      </span>
                      <span className="text-[#762C40] font-semibold">
                        Selected: {selectedSeats.join(', ') || 'Auto'}
                      </span>
                    </div>
                    <div className="text-center text-[10px] uppercase tracking-widest py-1 bg-[#E8B7B7]/35 rounded text-[#762C40] font-semibold">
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
                                    ? 'bg-[#E8B7B7]/20 text-[#8A6872] border-[#E8B7B7]/40 cursor-not-allowed'
                                    : picked
                                    ? 'luxury-gradient-btn text-[#FFF7F5] border-transparent'
                                    : 'bg-white text-[#2C161D] border-[#E8B7B7] hover:border-[#762C40]'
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

                <div className="pt-3 border-t border-[#E8B7B7]/60 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#6E5058] block">Subtotal (excl. 4% fee)</span>
                    <span className="text-xl font-bold text-[#762C40]">
                      {formatINR(ticketSubtotal)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-sm font-semibold"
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
              <div className="rounded-2xl overflow-hidden bg-[#5A1E2F] border border-[#D5AA70]/40 text-[#FFF7F5] p-5 space-y-3">
                <div className="aspect-video rounded-xl overflow-hidden relative">
                  <SafeImage
                    src={streamEvent.coverImage}
                    alt={streamEvent.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#762C40] text-[#FFF7F5] text-xs font-bold px-3 py-1 rounded-full">
                    <Radio className="w-3.5 h-3.5 text-[#D5AA70]" /> LIVE BROADCAST SIMULATOR
                  </span>
                </div>
                <p className="text-xs text-[#F5DCD9]">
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
                <p className="text-xs text-[#5C3B44]">
                  Enter the organizer’s access code (hint: <code>{streamEvent.livestream?.passcode}</code>).
                </p>
                <input
                  type="text"
                  value={streamCodeInput}
                  onChange={(e) => setStreamCodeInput(e.target.value)}
                  placeholder="Enter access passcode..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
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
