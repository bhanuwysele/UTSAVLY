import React, { useState } from 'react';
import {
  Calendar,
  Camera,
  Check,
  Gift,
  Heart,
  Lock,
  Mail,
  MapPin,
  Plus,
  QrCode,
  Radio,
  Share2,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INVITATION_TEMPLATE_LIBRARY } from '../data/subEventTemplates';
import { formatINR, formatShortDate } from '../utils/format';
import { DigitalInvitationRecord } from '../types';
import { QRVisual } from './PublicEventsPage';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';

const CARD_STYLES: DigitalInvitationRecord['templateStyle'][] = [
  'Midnight Velvet',
  'Royal Magenta',
  'Burgundy Heritage',
];

export const InvitationsHubPage: React.FC = () => {
  const {
    events,
    invitationHub,
    updateInvitationHub,
    createInvitationRecord,
    createGuestGroup,
    addGiftContribution,
    toggleThankGift,
    addSharedAlbumPhoto,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'builder' | 'dashboard' | 'gifting' | 'album'>('builder');

  // Builder state
  const [inviteMode, setInviteMode] = useState<'combined' | 'single'>('combined');
  const [parentEventId, setParentEventId] = useState(events[0]?.id || '');
  const selectedParent = events.find((e) => e.id === parentEventId) || events[0];

  const [occasionTemplate, setOccasionTemplate] = useState('Wedding Ceremony');
  const [inviteTitle, setInviteTitle] = useState('Ananya & Karthik — Celebration Suite');
  const [hosts, setHosts] = useState(invitationHub.hosts);
  const [customMessage, setCustomMessage] = useState(
    'Together with our families, we warmly invite you to share in our celebrations.'
  );
  const [language, setLanguage] = useState<DigitalInvitationRecord['language']>('English');
  const [cardStyle, setCardStyle] =
    useState<DigitalInvitationRecord['templateStyle']>('Burgundy Heritage');
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>(
    invitationHub.subEvents.map((s) => s.id)
  );
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>(['grp-family']);
  const [includeGiftQr, setIncludeGiftQr] = useState(true);

  // Guest Group Composer
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCount, setNewGroupCount] = useState(35);
  const [newGroupSubs, setNewGroupSubs] = useState<string[]>(['sub-inv-4']);

  // Gift simulation state
  const [giftName, setGiftName] = useState('');
  const [giftAmount, setGiftAmount] = useState(2100);
  const [giftMsg, setGiftMsg] = useState('');

  // Shared Album upload simulation
  const [guestName, setGuestName] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUrl, setPhotoUrl] = useState('/images/hero-celebration.jpg');

  const toggleSubId = (id: string) => {
    if (inviteMode === 'single') {
      setSelectedSubIds([id]);
      return;
    }
    setSelectedSubIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleGroupId = (id: string) => {
    setSelectedGroupIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const previewSubEvents = invitationHub.subEvents.filter((s) =>
    selectedSubIds.includes(s.id)
  );
  const totalGifts = invitationHub.contributions.reduce((s, c) => s + c.amount, 0);

  const handleSaveInvitation = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSubIds.length === 0) {
      showToast('Select at least one ceremony or occasion', undefined, 'warning');
      return;
    }
    createInvitationRecord({
      mode: inviteMode,
      parentEventId: selectedParent?.id,
      title: inviteTitle,
      occasionTemplate,
      hosts,
      customMessage,
      language,
      templateStyle: cardStyle,
      selectedSubEventIds: selectedSubIds,
      assignedGroupIds: selectedGroupIds,
      includeGiftQr,
    });
    setTab('dashboard');
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#762C40]">
              Multi-Event Digital Invitations · Gifting · Shared Album
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2C161D] mt-1">
              Invitations & Celebration Suite
            </h1>
            <p className="text-sm text-[#5C3B44] mt-1">
              Create combined multi-ceremony invitations (Haldi, Mehndi, Sangeet, Wedding, Reception) or single-occasion cards with recipient-group assignment, RSVPs, conditional livestream links, UPI gifting & QR photo albums.
            </p>
          </div>

          <div className="inline-flex flex-wrap p-1 bg-white border border-[#E8B7B7] rounded-2xl gap-1 shadow-sm">
            {[
              { id: 'builder', label: 'Invitation Builder', icon: Mail },
              { id: 'dashboard', label: 'Sent & RSVPs', icon: Users },
              { id: 'gifting', label: 'UPI Gifting Hub', icon: Gift },
              { id: 'album', label: 'Shared QR Album', icon: Camera },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    tab === t.id ? 'luxury-gradient-btn text-[#FFF7F5]' : 'text-[#5C3B44] hover:text-[#762C40]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. COMBINED & SINGLE INVITATION BUILDER */}
        {tab === 'builder' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <form
              onSubmit={handleSaveInvitation}
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                  Configure Invitation
                </h2>
                <div className="inline-flex bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setInviteMode('combined')}
                    className={`px-3 py-1 rounded-lg font-semibold ${
                      inviteMode === 'combined' ? 'bg-[#762C40] text-[#FFF7F5]' : 'text-[#6E5058]'
                    }`}
                  >
                    Combined
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInviteMode('single');
                      if (selectedSubIds.length > 1) setSelectedSubIds([selectedSubIds[0]]);
                    }}
                    className={`px-3 py-1 rounded-lg font-semibold ${
                      inviteMode === 'single' ? 'bg-[#762C40] text-[#FFF7F5]' : 'text-[#6E5058]'
                    }`}
                  >
                    Single Event
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E5058] mb-1">Parent Event</label>
                  <select
                    value={parentEventId}
                    onChange={(e) => setParentEventId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E5058] mb-1">
                    Default Occasion Template
                  </label>
                  <select
                    value={occasionTemplate}
                    onChange={(e) => setOccasionTemplate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                  >
                    {INVITATION_TEMPLATE_LIBRARY.map((grp) => (
                      <optgroup key={grp.group} label={grp.group}>
                        {grp.occasions.map((occ) => (
                          <option key={occ} value={occ}>
                            {occ}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E5058] mb-1.5">
                  Select Ceremonies / Functions to Include (Events only, never services)
                </label>
                <div className="space-y-1.5">
                  {invitationHub.subEvents.map((sub) => {
                    const checked = selectedSubIds.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleSubId(sub.id)}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                          checked
                            ? 'bg-[#762C40]/10 border-[#762C40] text-[#2C161D]'
                            : 'bg-[#FFF7F5] border-[#E8B7B7]/80 text-[#5C3B44]'
                        }`}
                      >
                        <div>
                          <span className="font-semibold">{sub.functionName}</span>
                          <span className="text-[11px] text-[#6E5058] ml-2">
                            {formatShortDate(sub.date)} · {sub.time}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {sub.livestreamEnabled && (
                            <span title="Livestream enabled">
                              <Radio className="w-3.5 h-3.5 text-[#D5AA70]" />
                            </span>
                          )}
                          {checked && <Check className="w-4 h-4 text-[#762C40]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E5058] mb-1.5">
                  Assign to Guest Groups
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {invitationHub.guestGroups.map((g) => {
                    const active = selectedGroupIds.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleGroupId(g.id)}
                        className={`px-3 py-1 rounded-full text-[11px] border ${
                          active
                            ? 'bg-[#762C40] border-[#762C40] text-[#FFF7F5] font-semibold'
                            : 'bg-[#FFF7F5] border-[#E8B7B7] text-[#5C3B44]'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={inviteTitle}
                  onChange={(e) => setInviteTitle(e.target.value)}
                  placeholder="Invitation Title"
                  className="w-full px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                />
                <input
                  type="text"
                  value={hosts}
                  onChange={(e) => setHosts(e.target.value)}
                  placeholder="Host Names"
                  className="w-full px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                />
                <textarea
                  rows={2}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={language}
                    onChange={(e) =>
                      setLanguage(e.target.value as DigitalInvitationRecord['language'])
                    }
                    className="px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                  >
                    <option>English</option>
                    <option>Telugu + English</option>
                    <option>Hindi + English</option>
                  </select>
                  <select
                    value={cardStyle}
                    onChange={(e) =>
                      setCardStyle(e.target.value as DigitalInvitationRecord['templateStyle'])
                    }
                    className="px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                  >
                    {CARD_STYLES.map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#5C3B44]">
                <input
                  type="checkbox"
                  checked={includeGiftQr}
                  onChange={(e) => setIncludeGiftQr(e.target.checked)}
                  className="accent-[#762C40]"
                />
                Include UPI Gift Contribution QR (Privacy: {invitationHub.giftPrivacy})
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold cursor-pointer"
              >
                Save & Generate Invitation
              </button>
            </form>

            {/* Live Combined / Single Invitation Preview */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className={`rounded-3xl border p-7 sm:p-10 space-y-6 shadow-2xl ${
                  cardStyle === 'Royal Magenta'
                    ? 'bg-gradient-to-br from-[#88334A] via-[#762C40] to-[#521B2B] border-[#E8B7B7]/60'
                    : cardStyle === 'Burgundy Heritage'
                    ? 'bg-gradient-to-br from-[#762C40] via-[#5A1E2F] to-[#3D1220] border-[#D5AA70]/50'
                    : 'bg-gradient-to-br from-[#5A1E2F] via-[#4A1826] to-[#2C161D] border-[#D5AA70]/40'
                }`}
              >
                <div className="text-center space-y-2">
                  <Sparkles className="w-6 h-6 mx-auto text-[#D5AA70]" />
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8B7B7] font-semibold">
                    {hosts} · {occasionTemplate} ({language})
                  </p>
                  <h3 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#FFF7F5]">
                    {inviteTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F5DCD9] max-w-lg mx-auto">
                    {customMessage}
                  </p>
                </div>

                {/* Selected Ceremonies Timeline inside Combined/Single Invite */}
                <div className="space-y-3">
                  {previewSubEvents.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-2xl bg-[#3D1220]/70 border border-[#D5AA70]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif-editorial text-lg font-semibold text-[#FFF7F5]">
                            {sub.functionName}
                          </h4>
                          {sub.livestreamEnabled && (
                            <span className="inline-flex items-center gap-1 bg-[#D5AA70] text-[#2C161D] text-[10px] font-bold px-2 py-0.5 rounded-full">
                              <Radio className="w-3 h-3" /> Livestream Access
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#F5DCD9]">{sub.description}</p>
                        <p className="text-xs text-[#E8B7B7] flex flex-wrap gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#D5AA70]" />
                            {formatShortDate(sub.date)} · {sub.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#D5AA70]" />
                            {sub.venue}
                          </span>
                        </p>
                        {sub.livestreamEnabled && (
                          <p className="text-[11px] text-[#D5AA70]">
                            Private Stream Code: <code className="font-mono">{sub.livestreamPasscode}</code>
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0 text-[11px]">
                        <span className="block text-[#E8B7B7]">Dress Code</span>
                        <span className="font-semibold text-[#FFF7F5]">{sub.dressCode}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/15">
                  {includeGiftQr && (
                    <div className="flex items-center gap-3 bg-[#3D1220]/75 px-3.5 py-2.5 rounded-2xl border border-[#D5AA70]/35">
                      <QRVisual code={`UPI:${invitationHub.upiId}`} size={58} />
                      <div className="text-xs">
                        <p className="font-bold text-[#D5AA70]">Digital Blessings QR</p>
                        <p className="text-[11px] text-[#E8B7B7]">{invitationHub.giftPrivacy}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.href).catch(() => {});
                        showToast('WhatsApp Share Link Copied', inviteTitle, 'success');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D5AA70] text-[#2C161D] hover:bg-[#E8B7B7] transition-colors text-xs font-bold"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Share WhatsApp Link
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. INVITATION DASHBOARD (CREATED INVITES, GUEST GROUPS & PER-FUNCTION RSVPS) */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            {/* Per-Function RSVP Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {invitationHub.subEvents.map((s) => (
                <div key={s.id} className="glass-card rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                      {s.functionName}
                    </h3>
                    {s.livestreamEnabled && <Radio className="w-4 h-4 text-[#762C40]" />}
                  </div>
                  <p className="text-xs text-[#6E5058]">{formatShortDate(s.date)}</p>
                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-emerald-700 font-semibold">{s.rsvpYes} Going</span>
                    <span className="text-[#8A5A1A] font-semibold">{s.rsvpPending} Pending</span>
                    <span className="text-[#6E5058]">{s.rsvpDeclined ?? 0} Declined</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Created Combined & Individual Invitations */}
              <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                  Created Invitations ({invitationHub.createdInvitations.length})
                </h2>
                <div className="space-y-3">
                  {invitationHub.createdInvitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-xl bg-[#FFF7F5] border border-[#E8B7B7] space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#2C161D]">{inv.title}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] font-semibold uppercase text-[10px]">
                          {inv.mode === 'combined' ? 'Combined Multi-Event' : 'Single Event'}
                        </span>
                      </div>
                      <p className="text-[#6E5058]">
                        {inv.occasionTemplate} · {inv.selectedSubEventIds.length} ceremony(s) ·{' '}
                        {inv.templateStyle} · {inv.language}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guest Groups & Function-Specific Assignment */}
              <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                  Guest Groups & Ceremony Assignment
                </h2>

                <div className="space-y-2.5">
                  {invitationHub.guestGroups.map((g) => (
                    <div
                      key={g.id}
                      className="p-3.5 rounded-xl bg-[#FFF7F5] border border-[#E8B7B7] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#2C161D]">{g.name}</p>
                        <p className="text-[#6E5058]">
                          {g.guestCount} guests · {g.rsvpSummary}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] font-semibold">
                        {g.deliveredStatus}
                      </span>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newGroupName.trim()) return;
                    createGuestGroup({
                      name: newGroupName.trim(),
                      guestCount: newGroupCount,
                      assignedSubEventIds: newGroupSubs,
                      deliveredStatus: 'Sent',
                      rsvpSummary: `0 Confirmed · ${newGroupCount} Pending`,
                    });
                    setNewGroupName('');
                  }}
                  className="pt-3 border-t border-[#E8B7B7]/60 space-y-2.5"
                >
                  <p className="text-xs font-bold text-[#762C40]">Add Guest Group</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Reception Only Guests"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      className="sm:col-span-2 px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D] placeholder:text-[#8A6872]"
                    />
                    <input
                      type="number"
                      value={newGroupCount}
                      onChange={(e) => setNewGroupCount(Number(e.target.value) || 10)}
                      className="px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Create Guest Group
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* 3. UPI GIFTING HUB */}
        {tab === 'gifting' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                  Read-Only UPI QR Setup
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] px-2.5 py-1 rounded-full">
                  <Lock className="w-3 h-3" /> Read-Only QR
                </span>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FFF7F5] border border-[#E8B7B7]">
                <QRVisual code={`upi://pay?pa=${invitationHub.upiId}`} size={100} />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#762C40]">Host UPI Handle</p>
                  <input
                    type="text"
                    value={invitationHub.upiId}
                    onChange={(e) => updateInvitationHub({ upiId: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E8B7B7] rounded-lg text-[#2C161D]"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] text-[#6E5058]">Privacy:</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateInvitationHub({
                          giftPrivacy:
                            invitationHub.giftPrivacy === 'invited-only' ? 'public' : 'invited-only',
                        })
                      }
                      className="text-[11px] font-semibold text-[#762C40] underline"
                    >
                      {invitationHub.giftPrivacy === 'invited-only'
                        ? 'Invited Guests Only'
                        : 'Public'}
                    </button>
                  </div>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!giftName.trim()) return;
                  addGiftContribution({
                    contributorName: giftName.trim(),
                    amount: giftAmount,
                    message: giftMsg.trim() || 'Warm wishes!',
                    upiRef: `UPI-${Math.floor(100000000 + Math.random() * 899999999)}`,
                  });
                  setGiftName('');
                  setGiftMsg('');
                }}
                className="space-y-3 pt-2 border-t border-[#E8B7B7]/60"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#6E5058]">
                  Simulate Guest UPI Contribution
                </p>
                <input
                  type="text"
                  required
                  placeholder="Guest Name"
                  value={giftName}
                  onChange={(e) => setGiftName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D] placeholder:text-[#8A6872]"
                />
                <input
                  type="number"
                  step={100}
                  value={giftAmount}
                  onChange={(e) => setGiftAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                />
                <input
                  type="text"
                  placeholder="Blessing or message..."
                  value={giftMsg}
                  onChange={(e) => setGiftMsg(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D] placeholder:text-[#8A6872]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                >
                  Log Simulated UPI Blessing
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8B7B7]/60 pb-3">
                <div>
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                    Contributor Ledger & Thank-You Notes
                  </h2>
                  <p className="text-xs text-[#6E5058]">Direct UPI — platform does not hold gift funds.</p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-[#6E5058] block">Total Received</span>
                  <span className="text-xl font-bold text-[#762C40]">{formatINR(totalGifts)}</span>
                </div>
              </div>

              <div className="space-y-3">
                {invitationHub.contributions.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-2xl bg-[#FFF7F5] border border-[#E8B7B7] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#2C161D]">{c.contributorName}</p>
                      <p className="text-xs text-[#5C3B44] mt-0.5">“{c.message}”</p>
                      <p className="text-[10px] text-[#6E5058] mt-1">
                        {c.upiRef} · {c.date}
                      </p>
                    </div>
                    <div className="text-right space-y-1.5">
                      <p className="text-base font-bold text-[#762C40]">{formatINR(c.amount)}</p>
                      <button
                        type="button"
                        onClick={() => toggleThankGift(c.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold ${
                          c.thanked
                            ? 'bg-[#762C40] text-[#FFF7F5]'
                            : 'bg-white border border-[#E8B7B7] text-[#5C3B44]'
                        }`}
                      >
                        {c.thanked ? (
                          <>
                            <Check className="w-3 h-3" /> Thanked
                          </>
                        ) : (
                          <>
                            <Heart className="w-3 h-3" /> Mark Thanked
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. SHARED QR PHOTO ALBUM */}
        {tab === 'album' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-3">
                <QRVisual code={invitationHub.albumQrCode} size={86} />
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#762C40]">
                    <QrCode className="w-3.5 h-3.5" /> Venue Album QR
                  </span>
                  <p className="text-xs text-[#5C3B44] mt-1">
                    Guests scan at tables to drop candid phone photos directly into one shared memory book.
                  </p>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSharedAlbumPhoto({
                    uploadedBy: guestName.trim() || 'Wedding Guest',
                    caption: photoCaption.trim() || 'Captured at the celebration!',
                    image: photoUrl,
                  });
                  setGuestName('');
                  setPhotoCaption('');
                }}
                className="space-y-3 pt-3 border-t border-[#E8B7B7]/60"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#6E5058]">
                  Simulate Guest QR Upload
                </p>
                <input
                  type="text"
                  placeholder="Guest Name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D] placeholder:text-[#8A6872]"
                />
                <input
                  type="text"
                  placeholder="Moment caption..."
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D] placeholder:text-[#8A6872]"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl text-[#2C161D]"
                  >
                    <option value="/images/hero-celebration.jpg">Courtyard Evening</option>
                    <option value="/images/venue-farmhouse.jpg">Haldi Lawn Moments</option>
                    <option value="/images/mehndi-hands.jpg">Mehndi Details</option>
                    <option value="/images/dj-nightlife.jpg">Sangeet Night</option>
                  </select>
                  <label className="px-3 py-2 rounded-xl bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setPhotoUrl(URL.createObjectURL(f));
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-xs font-semibold"
                >
                  Upload to Shared Album
                </button>
              </form>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {invitationHub.sharedAlbum.map((ph) => (
                <div key={ph.id} className="glass-card rounded-2xl overflow-hidden">
                  <div className="aspect-[4/3] bg-[#5A1E2F]">
                    <SafeImage src={ph.image} alt={ph.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-semibold text-[#2C161D]">{ph.caption}</p>
                    <p className="text-xs text-[#6E5058] mt-0.5">
                      Shared by {ph.uploadedBy} · {ph.uploadedAt}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
