import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Crown,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CelebrityAppearanceFormat, CelebrityBookingEnquiry, CelebrityProfile } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { AtmosphericCanvas } from '../components/ui/AtmosphericCanvas';
import { SafeImage } from '../components/ui/SafeImage';
import { Modal } from '../components/ui/Modal';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { PageTransition } from '../components/ui/PageTransition';

const TALENT_TYPES = [
  'All Talent',
  'Film Actor / Actress',
  'Playback Singer / Musician',
  'Celebrity Anchor & Host',
  'Influencer & Content Creator',
  'Sports Personality',
];

const APPEARANCE_FORMATS: CelebrityAppearanceFormat[] = [
  'Chief Guest',
  'Live Performance',
  'Keynote / Speech',
  'Meet & Greet',
  'Ribbon Cutting / Inauguration',
  'Virtual Appearance',
];

export const CelebritiesPage: React.FC = () => {
  const {
    celebrities,
    celebrityEnquiries,
    events,
    createCelebrityEnquiry,
    updateCelebrityEnquiryStatus,
  } = useApp();

  const [talentFilter, setTalentFilter] = useState('All Talent');
  const [eventFilter, setEventFilter] = useState('All Events');
  const [formatFilter, setFormatFilter] = useState('All Formats');

  const [selectedCeleb, setSelectedCeleb] = useState<CelebrityProfile | null>(null);
  const [parentEventId, setParentEventId] = useState(events[0]?.id || '');
  const activeParent = events.find((e) => e.id === parentEventId) || events[0];
  const [subEventId, setSubEventId] = useState(activeParent?.functions[0]?.id || '');
  const activeSub =
    activeParent?.functions.find((f) => f.id === subEventId) || activeParent?.functions[0];

  const [eventDate, setEventDate] = useState(activeSub?.date || '2027-02-06');
  const [location, setLocation] = useState(activeParent?.location || 'Hyderabad');
  const [expectedAudience, setExpectedAudience] = useState(300);
  const [purpose, setPurpose] = useState('Special evening performance & guest interaction');
  const [durationLabel, setDurationLabel] = useState('90 minutes');
  const [mode, setMode] = useState<'In-Person' | 'Virtual'>('In-Person');
  const [format, setFormat] = useState<CelebrityAppearanceFormat>('Live Performance');
  const [mediaInteraction, setMediaInteraction] = useState(
    'Private family photography only; no commercial brand endorsements'
  );
  const [travelAndStay, setTravelAndStay] = useState('Business airfare + 5-star suite arranged by host');
  const [securityAndTech, setSecurityAndTech] = useState(
    '4 VIP bouncers, private green room & concert PA audio rider'
  );
  const [budgetRange, setBudgetRange] = useState('₹2,00,000 – ₹5,00,000');
  const [instructions, setInstructions] = useState('');

  const [payEscrowEnq, setPayEscrowEnq] = useState<CelebrityBookingEnquiry | null>(null);

  const filtered = useMemo(() => {
    return celebrities.filter((c) => {
      if (talentFilter !== 'All Talent' && c.talentType !== talentFilter) return false;
      if (
        eventFilter !== 'All Events' &&
        !c.acceptedEventTypes.some((e) => e.toLowerCase().includes(eventFilter.toLowerCase()))
      ) {
        return false;
      }
      if (formatFilter !== 'All Formats' && !c.availableFormats.includes(formatFilter as CelebrityAppearanceFormat)) {
        return false;
      }
      return true;
    });
  }, [celebrities, talentFilter, eventFilter, formatFilter]);

  const openEnquiry = (celeb: CelebrityProfile) => {
    setSelectedCeleb(celeb);
    setFormat(celeb.availableFormats[0] || 'Chief Guest');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCeleb) return;
    createCelebrityEnquiry({
      celebrityId: selectedCeleb.id,
      celebrityName: selectedCeleb.name,
      agencyName: selectedCeleb.representative.agencyName,
      parentEventId: activeParent?.id,
      parentEventName: activeParent?.name,
      subEventId: activeSub?.id,
      subEventName: activeSub?.name,
      eventType: activeParent?.type || 'Wedding',
      eventDate,
      location,
      expectedAudience,
      purpose,
      durationLabel,
      mode,
      format,
      mediaInteraction,
      travelAndStay,
      securityAndTech,
      budgetRange,
      instructions,
    });
    setSelectedCeleb(null);
  };

  return (
    <PageTransition>
      {/* Talent Marketplace Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#B91C6A] to-[#D61F69] border-b border-[#D48789]/45 py-12 lg:py-16">
        <AtmosphericCanvas variant="celebrity" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/15 border border-white/25 text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
              <Crown className="w-3.5 h-3.5 text-[#C6A36A]" />
              Authorized Agency Representation Only
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-white leading-tight">
              Celebrity & Special Appearance Booking
            </h1>
            <p className="text-sm sm:text-base text-white/90">
              Discover film personalities, playback singers, creators, athletes, and celebrity hosts for your celebration. All enquiries route exclusively to verified booking agencies—no unconfirmed availability or invented pricing.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#351321]/88 border border-white/40 backdrop-blur-md text-xs text-[#D9C9CF] max-w-sm space-y-1 shadow-xl">
            <p className="font-bold text-[#D48789] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D48789]" /> Anti-Impersonation Policy
            </p>
            <p>
              Bookings remain tentative until the verified agency confirms calendar availability, rider terms, and escrow contract.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-10">
        {/* Filters */}
        <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {TALENT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTalentFilter(t)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  talentFilter === t
                    ? 'luxury-gradient-btn text-white border-transparent'
                    : 'bg-[#29282B] text-[#D9C9CF] border-white/12 hover:border-[#D48789]/45'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
            >
              <option value="All Events">All Occasions</option>
              <option value="Wedding">Wedding / Sangeet / Reception</option>
              <option value="Corporate">Corporate / Launch</option>
              <option value="Birthday">Birthday / Private Party</option>
            </select>
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
            >
              <option value="All Formats">All Appearance Formats</option>
              {APPEARANCE_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Talent Roster Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((celeb) => (
            <article
              key={celeb.id}
              className="group glass-card rounded-3xl overflow-hidden flex flex-col justify-between hover:border-[#D48789]/45 transition-all"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#351321] overflow-hidden">
                  <SafeImage
                    src={celeb.photo}
                    alt={celeb.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E162B] via-[#3D1220]/30 to-transparent" />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="bg-[#351321]/88 backdrop-blur-xs text-[#F7F2EA] text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[#D48789]/45">
                      {celeb.talentType}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                      {celeb.name}
                    </h2>
                    <p className="text-xs text-[#F7F2EA]">{celeb.profession}</p>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <p className="text-xs text-[#D9C9CF] leading-relaxed">{celeb.bio}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {celeb.availableFormats.map((fmt) => (
                      <span
                        key={fmt}
                        className="text-[10px] font-semibold bg-[#29282B] border border-white/12 text-[#D9C9CF] px-2.5 py-1 rounded-full"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-[#29282B] border border-white/12 text-xs space-y-1">
                    <p className="font-semibold text-[#D48789] flex items-center gap-1.5">
                      <BadgeCheck className="w-3.5 h-3.5 text-[#D48789]" />
                      {celeb.representative.agencyName}
                    </p>
                    <p className="text-[11px] text-[#D9C9CF]">
                      {celeb.representative.representativeName} · {celeb.representative.responseSla}
                    </p>
                    <p className="text-[11px] font-semibold text-[#8A5A1A]">{celeb.indicativeBudgetBand}</p>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2">
                <button
                  type="button"
                  onClick={() => openEnquiry(celeb)}
                  className="w-full py-3 rounded-xl luxury-gradient-btn text-white text-xs font-semibold cursor-pointer"
                >
                  Request Celebrity Availability & Quote
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Celebrity Enquiries & Agency Workflow Tracker */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
              My Celebrity Requests & Authorized Agency Quotes ({celebrityEnquiries.length})
            </h2>
            <p className="text-xs text-[#D9C9CF]">
              Bookings remain pending until the authorized agency confirms availability, terms, and escrow contract.
            </p>
          </div>

          <div className="space-y-3">
            {celebrityEnquiries.map((ce) => (
              <div
                key={ce.id}
                className="p-4 rounded-2xl bg-[#29282B] border border-white/12 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                        {ce.celebrityName}
                      </h3>
                      <span className="text-[11px] font-semibold bg-[#713447]/45 border border-white/12 text-[#D48789] px-2.5 py-0.5 rounded-full">
                        {ce.format} · {ce.mode}
                      </span>
                    </div>
                    <p className="text-xs text-[#D9C9CF] mt-0.5">
                      {ce.parentEventName ? `${ce.parentEventName} → ${ce.subEventName}` : ce.eventType} ·{' '}
                      {formatShortDate(ce.eventDate)} · {ce.location} · Agency: {ce.agencyName}
                    </p>
                  </div>

                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#713447]/45 text-[#D48789] border border-[#D48789]/45">
                    {ce.status}
                  </span>
                </div>

                {ce.representativeTerms && (
                  <div className="p-3 rounded-xl bg-[#351321] border border-white/12 text-xs text-[#D9C9CF] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#F7F2EA]">
                        Authorized Agency Quote:{' '}
                        <span className="text-[#D48789]">
                          {ce.quotedFee ? formatINR(ce.quotedFee) : 'Pending'}
                        </span>
                      </p>
                      <p className="mt-0.5">{ce.representativeTerms}</p>
                    </div>

                    {ce.status === 'Representative Quoted & Terms Shared' && (
                      <button
                        type="button"
                        onClick={() => setPayEscrowEnq(ce)}
                        className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold shrink-0"
                      >
                        Accept Terms & Pay 40% Escrow
                      </button>
                    )}
                    {ce.status === 'Confirmed by Agency' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D48789]">
                        <CheckCircle2 className="w-4 h-4" /> Confirmed & Contracted
                      </span>
                    )}
                  </div>
                )}

                {ce.status === 'Pending Authorized Representative Review' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateCelebrityEnquiryStatus(
                          ce.id,
                          'Representative Quoted & Terms Shared',
                          'Agency verified calendar hold. Subject to 40% escrow deposit and technical rider confirmation.',
                          185000
                        )
                      }
                      className="text-xs font-semibold text-[#D48789] hover:underline"
                    >
                      Simulate Authorized Agency Quote Response →
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Dedicated Celebrity Booking Request Modal */}
      <Modal
        open={Boolean(selectedCeleb)}
        onClose={() => setSelectedCeleb(null)}
        title={`Request Availability & Quote — ${selectedCeleb?.name}`}
        subtitle={`Routed directly to ${selectedCeleb?.representative.agencyName} (${selectedCeleb?.representative.representativeName})`}
        size="xl"
      >
        {selectedCeleb && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#29282B] border border-white/12 text-xs text-[#D9C9CF] flex items-center justify-between">
              <span>
                <strong className="text-[#D48789]">Verified Agency:</strong>{' '}
                {selectedCeleb.representative.agencyName}
              </span>
              <span className="font-medium text-[#8A5A1A]">{selectedCeleb.availabilityNote}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Parent Event</label>
                <select
                  value={parentEventId}
                  onChange={(e) => {
                    const nextP = events.find((ev) => ev.id === e.target.value);
                    setParentEventId(e.target.value);
                    if (nextP?.functions[0]) setSubEventId(nextP.functions[0].id);
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Sub-Event</label>
                <select
                  value={subEventId}
                  onChange={(e) => setSubEventId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  {(activeParent?.functions || []).map((fn) => (
                    <option key={fn.id} value={fn.id}>
                      {fn.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Event Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> City / Venue Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Expected Audience
                </label>
                <input
                  type="number"
                  value={expectedAudience}
                  onChange={(e) => setExpectedAudience(Number(e.target.value) || 100)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Appearance Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'In-Person' | 'Virtual')}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  <option value="In-Person">In-Person</option>
                  <option value="Virtual">Virtual Appearance</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as CelebrityAppearanceFormat)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  {selectedCeleb.availableFormats.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Desired Duration</label>
                <input
                  type="text"
                  value={durationLabel}
                  onChange={(e) => setDurationLabel(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Host Budget Range</label>
                <input
                  type="text"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Purpose of Appearance</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                  Media & Photography Interaction Terms
                </label>
                <input
                  type="text"
                  value={mediaInteraction}
                  onChange={(e) => setMediaInteraction(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                  Travel & Accommodation Arrangements
                </label>
                <input
                  type="text"
                  value={travelAndStay}
                  onChange={(e) => setTravelAndStay(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                  Security & Technical Rider Notes
                </label>
                <input
                  type="text"
                  value={securityAndTech}
                  onChange={(e) => setSecurityAndTech(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Additional protocol or hospitality notes for the booking agency..."
              className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedCeleb(null)}
                className="px-4 py-2 text-xs font-semibold text-[#D9C9CF] hover:text-[#F7F2EA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Request Celebrity Availability & Quote
              </button>
            </div>
          </form>
        )}
      </Modal>

      <PaymentGatewayModal
        open={Boolean(payEscrowEnq)}
        onClose={() => setPayEscrowEnq(null)}
        title={`Talent Escrow Deposit — ${payEscrowEnq?.celebrityName || ''}`}
        subtitle={`${payEscrowEnq?.agencyName || ''} · 40% Escrow Hold`}
        amount={payEscrowEnq?.quotedFee ? Math.round(payEscrowEnq.quotedFee * 0.4) : 0}
        onConfirmPayment={(method) => {
          if (!payEscrowEnq) return;
          updateCelebrityEnquiryStatus(
            payEscrowEnq.id,
            'Confirmed by Agency',
            payEscrowEnq.representativeTerms,
            payEscrowEnq.quotedFee,
            method
          );
        }}
      />
    </PageTransition>
  );
};
