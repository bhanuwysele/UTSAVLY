import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Camera,
  Check,
  Copy,
  Crown,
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
import { useAuth } from '../context/AuthContext';
import { INVITATION_TEMPLATE_LIBRARY } from '../data/subEventTemplates';
import { formatINR, formatShortDate } from '../utils/format';
import { DigitalInvitationRecord } from '../types';
import { QRVisual } from './PublicEventsPage';
import { BotanicalFloralFrame } from '../components/ui/BotanicalFloralFrame';
import { SafeImage } from '../components/ui/SafeImage';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { PageTransition } from '../components/ui/PageTransition';

interface DesignerTemplateOption {
  id: string;
  label: string;
  styleKey: DigitalInvitationRecord['templateStyle'];
  tier: 'Free' | 'Premium';
  price: number;
  previewClass: string;
  floral: boolean;
}

const DESIGNER_TEMPLATES: DesignerTemplateOption[] = [
  {
    id: 'tpl-peach-botanical',
    label: 'Sunlit Botanical',
    styleKey: 'Burgundy Heritage',
    tier: 'Free',
    price: 0,
    previewClass: 'bg-gradient-to-br from-[#29282B] via-[#FFF3E8] to-[#FCE7F3] text-[#F7F2EA] border-[#C6A36A]/45',
    floral: true,
  },
  {
    id: 'tpl-royal-magenta',
    label: 'Royal Magenta',
    styleKey: 'Royal Magenta',
    tier: 'Free',
    price: 0,
    previewClass: 'bg-gradient-to-br from-[#D61F69] via-[#9D174D] to-[#7C3AED] text-white border-[#FACC15]/40',
    floral: false,
  },
  {
    id: 'tpl-midnight-velvet',
    label: 'Midnight Velvet',
    styleKey: 'Midnight Velvet',
    tier: 'Free',
    price: 0,
    previewClass: 'bg-gradient-to-br from-[#1E162B] via-[#311B47] to-[#1E162B] text-[#F7F2EA] border-[#FACC15]/35',
    floral: false,
  },
  {
    id: 'tpl-premium-lotus',
    label: 'Ivory Lotus Gold',
    styleKey: 'Burgundy Heritage',
    tier: 'Premium',
    price: 499,
    previewClass: 'bg-gradient-to-br from-[#FFFDF9] via-[#FEF3C7]/65 to-[#FCE7F3]/80 text-[#F7F2EA] border-[#F59E0B]',
    floral: true,
  },
  {
    id: 'tpl-premium-sangeet',
    label: 'Vibrant Sangeet Couture',
    styleKey: 'Royal Magenta',
    tier: 'Premium',
    price: 599,
    previewClass: 'bg-gradient-to-br from-[#7C3AED] via-[#D61F69] to-[#F59E0B] text-white border-[#FACC15]',
    floral: false,
  },
  {
    id: 'tpl-premium-atelier',
    label: 'Heritage Floral Atelier',
    styleKey: 'Midnight Velvet',
    tier: 'Premium',
    price: 799,
    previewClass: 'bg-gradient-to-br from-[#FFF8F0] via-[#FFEDD5] to-[#E0F2FE] text-[#F7F2EA] border-[#D48789]/40',
    floral: true,
  },
];

const UNLOCKED_KEY = 'utsavly_unlocked_invite_templates';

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

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'builder' | 'dashboard' | 'gifting' | 'album') || 'builder';
  const [tab, setTab] = useState<'builder' | 'dashboard' | 'gifting' | 'album'>(
    ['builder', 'dashboard', 'gifting', 'album'].includes(initialTab) ? initialTab : 'builder'
  );

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'builder' || t === 'dashboard' || t === 'gifting' || t === 'album') {
      setTab(t);
    }
  }, [searchParams]);

  const switchTab = (next: 'builder' | 'dashboard' | 'gifting' | 'album') => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  // Unlocked Premium Templates
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(UNLOCKED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [unlockTarget, setUnlockTarget] = useState<DesignerTemplateOption | null>(null);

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
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tpl-peach-botanical');
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>(
    invitationHub.subEvents.map((s) => s.id)
  );
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>(['grp-family']);
  const [includeGiftQr, setIncludeGiftQr] = useState(true);

  // Guest Group Composer
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCount, setNewGroupCount] = useState(35);
  const [newGroupSubs] = useState<string[]>(['sub-inv-4']);

  // UPI Gifting Custom QR Upload & Contribution Payment
  const [upiRecipient, setUpiRecipient] = useState('Ananya & Karthik Celebration');
  const [customUpiQrUrl, setCustomUpiQrUrl] = useState<string>('');
  const [giftName, setGiftName] = useState('');
  const [giftAmount, setGiftAmount] = useState(2100);
  const [giftMsg, setGiftMsg] = useState('');
  const [giftPayOpen, setGiftPayOpen] = useState(false);

  // Shared Album Custom QR Upload & Photo Upload
  const [customAlbumQrUrl, setCustomAlbumQrUrl] = useState<string>('');
  const [guestName, setGuestName] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUrl, setPhotoUrl] = useState('/images/hero-celebration.jpg');

  const activeTemplate =
    DESIGNER_TEMPLATES.find((t) => t.id === selectedTemplateId) || DESIGNER_TEMPLATES[0];
  const isTemplateLocked =
    activeTemplate.tier === 'Premium' && !unlockedIds.includes(activeTemplate.id);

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
  const shareAlbumLink = `${window.location.origin}/invitations?tab=album&code=${encodeURIComponent(
    invitationHub.albumQrCode
  )}`;

  const handleUnlockSuccess = () => {
    if (!unlockTarget) return;
    const next = Array.from(new Set([...unlockedIds, unlockTarget.id]));
    setUnlockedIds(next);
    try {
      localStorage.setItem(UNLOCKED_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    showToast(
      `Unlocked "${unlockTarget.label}"`,
      'Premium designer template is now ready to customize & publish.',
      'success'
    );
    setUnlockTarget(null);
  };

  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const isCustomer = isAuthenticated && user?.role === 'customer';

  const requireCustomerGate = (actionLabel: string) => {
    if (isCustomer) return true;
    showToast(
      'Customer Sign-In Required',
      `Please sign in as a Customer to ${actionLabel}.`,
      'info'
    );
    navigate('/login');
    return false;
  };

  const handleSaveInvitation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireCustomerGate('save and publish invitations')) return;
    if (isTemplateLocked) {
      setUnlockTarget(activeTemplate);
      return;
    }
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
      templateStyle: activeTemplate.styleKey,
      selectedSubEventIds: selectedSubIds,
      assignedGroupIds: selectedGroupIds,
      includeGiftQr,
    });
    switchTab('dashboard');
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              Digital Creations · Invitations · UPI Gifting · Shared QR Album
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F7F2EA] mt-1">
              Digital Creations Studio
            </h1>
            <p className="text-sm text-[#D9C9CF] mt-1 max-w-2xl">
              Customize free or premium invitation templates for every event, collect guest contributions via your UPI QR hub, and share a live QR photo album where guests upload memories.
            </p>
          </div>

          <div className="inline-flex flex-wrap p-1 bg-[#351321] border border-white/12 rounded-2xl gap-1 shadow-sm">
            {[
              { id: 'builder', label: 'Digital Invitations', icon: Mail },
              { id: 'dashboard', label: 'Sent & RSVPs', icon: Users },
              { id: 'gifting', label: 'UPI Gifting Hub', icon: Gift },
              { id: 'album', label: 'Shared QR Album', icon: Camera },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTab(t.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    tab === t.id ? 'luxury-gradient-btn text-white' : 'text-[#D9C9CF] hover:text-[#D48789]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. DIGITAL INVITATION BUILDER WITH FREE & PREMIUM TEMPLATES */}
        {tab === 'builder' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <form
              onSubmit={handleSaveInvitation}
              className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                  Configure Invitation
                </h2>
                <div className="inline-flex bg-[#713447]/45 border border-[#C6A36A]/45 rounded-xl p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setInviteMode('combined')}
                    className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                      inviteMode === 'combined' ? 'bg-[#713447] text-white' : 'text-[#D9C9CF]'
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
                    className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                      inviteMode === 'single' ? 'bg-[#713447] text-white' : 'text-[#D9C9CF]'
                    }`}
                  >
                    Single Event
                  </button>
                </div>
              </div>

              {/* Template Selector (Free + Pay-to-Unlock Premium) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#D9C9CF]">
                    Design Templates
                  </label>
                  <span className="text-[11px] font-semibold text-[#C6A36A] inline-flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> Free &amp; Premium
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DESIGNER_TEMPLATES.map((tpl) => {
                    const locked = tpl.tier === 'Premium' && !unlockedIds.includes(tpl.id);
                    const active = selectedTemplateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#C6A36A]/50 ring-2 ring-[#D61F69]/25 bg-[#713447]/45'
                            : 'border-white/12 bg-[#351321] hover:border-[#C6A36A]/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                              tpl.tier === 'Premium'
                                ? 'bg-[#C6A36A]/20 text-[#C6A36A]'
                                : 'bg-[#713447]/45 text-[#D48789]'
                            }`}
                          >
                            {locked ? <Lock className="w-2.5 h-2.5" /> : <Check className="w-2.5 h-2.5" />}
                            {tpl.tier === 'Premium'
                              ? locked
                                ? `₹${tpl.price}`
                                : 'Unlocked'
                              : 'Free'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#F7F2EA] truncate">{tpl.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">Parent Event</label>
                  <select
                    value={parentEventId}
                    onChange={(e) => setParentEventId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1">
                    Event Occasion Preset
                  </label>
                  <select
                    value={occasionTemplate}
                    onChange={(e) => setOccasionTemplate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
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
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1.5">
                  Ceremonies / Functions Included
                </label>
                <div className="space-y-1.5">
                  {invitationHub.subEvents.map((sub) => {
                    const checked = selectedSubIds.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleSubId(sub.id)}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between cursor-pointer ${
                          checked
                            ? 'bg-[#713447]/45 border-[#C6A36A]/50 text-[#F7F2EA]'
                            : 'bg-[#351321] border-white/12 text-[#D9C9CF]'
                        }`}
                      >
                        <div>
                          <span className="font-semibold">{sub.functionName}</span>
                          <span className="text-[11px] text-[#D9C9CF] ml-2">
                            {formatShortDate(sub.date)} · {sub.time}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {sub.livestreamEnabled && (
                            <span title="Livestream enabled">
                              <Radio className="w-3.5 h-3.5 text-[#D48789]" />
                            </span>
                          )}
                          {checked && <Check className="w-4 h-4 text-[#D48789]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D9C9CF] mb-1.5">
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
                        className={`px-3 py-1 rounded-full text-[11px] border cursor-pointer ${
                          active
                            ? 'bg-[#713447] border-[#C6A36A]/50 text-white font-semibold'
                            : 'bg-[#351321] border-white/12 text-[#D9C9CF]'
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
                  className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <input
                  type="text"
                  value={hosts}
                  onChange={(e) => setHosts(e.target.value)}
                  placeholder="Host Names"
                  className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <textarea
                  rows={2}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as DigitalInvitationRecord['language'])
                  }
                  className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  <option>English</option>
                  <option>Telugu + English</option>
                  <option>Hindi + English</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#D9C9CF]">
                <input
                  type="checkbox"
                  checked={includeGiftQr}
                  onChange={(e) => setIncludeGiftQr(e.target.checked)}
                  className="accent-[#C6A36A]"
                />
                Include UPI Gift Contribution QR ({invitationHub.giftPrivacy})
              </label>

              {isTemplateLocked ? (
                <button
                  type="button"
                  onClick={() => setUnlockTarget(activeTemplate)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D61F69] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Crown className="w-4 h-4" />
                  Pay {formatINR(activeTemplate.price)} to Unlock &amp; Use Template
                </button>
              ) : (
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl luxury-gradient-btn text-xs cursor-pointer"
                >
                  Save &amp; Publish Invitation
                </button>
              )}
            </form>

            {/* Live Preview */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className={`relative rounded-3xl border p-7 sm:p-10 space-y-6 shadow-xl overflow-hidden ${activeTemplate.previewClass}`}
              >
                {activeTemplate.floral && <BotanicalFloralFrame opacity={0.65} />}

                {isTemplateLocked && (
                  <div className="relative z-20 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#351321] text-white text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Crown className="w-4 h-4 text-[#C6A36A]" />
                      Premium Template Preview — Unlock for {formatINR(activeTemplate.price)} to publish &amp; share
                    </span>
                    <button
                      type="button"
                      onClick={() => setUnlockTarget(activeTemplate)}
                      className="px-3 py-1 rounded-full bg-[#FACC15] text-[#F7F2EA] font-bold text-[11px] cursor-pointer"
                    >
                      Unlock Now
                    </button>
                  </div>
                )}

                <div className="relative z-10 text-center space-y-2">
                  <Sparkles className="w-6 h-6 mx-auto text-[#C6A36A]" />
                  <p className="text-[11px] uppercase tracking-[0.22em] opacity-80 font-semibold">
                    {hosts} · {occasionTemplate} ({language})
                  </p>
                  <h3 className="font-serif-editorial text-3xl sm:text-4xl font-semibold">
                    {inviteTitle}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-85 max-w-lg mx-auto">{customMessage}</p>
                </div>

                <div className="relative z-10 space-y-3">
                  {previewSubEvents.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-2xl bg-[#351321]/88 text-[#F7F2EA] border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-md"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                            {sub.functionName}
                          </h4>
                          {sub.livestreamEnabled && (
                            <span className="inline-flex items-center gap-1 bg-[#713447]/45 text-[#D48789] border border-[#D48789]/40 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              <Radio className="w-3 h-3" /> Livestream Ready
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#D9C9CF]">{sub.description}</p>
                        <p className="text-xs text-[#D48789] flex flex-wrap gap-3 font-medium">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatShortDate(sub.date)} · {sub.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {sub.venue}
                          </span>
                        </p>
                        {sub.livestreamEnabled && (
                          <p className="text-[11px] text-[#D48789] font-medium">
                            Private Stream Code: <code className="font-mono font-bold">{sub.livestreamPasscode}</code>
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0 text-[11px]">
                        <span className="block text-[#D9C9CF]">Dress Code</span>
                        <span className="font-semibold text-[#F7F2EA]">{sub.dressCode}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-current/15">
                  {includeGiftQr && (
                    <div className="flex items-center gap-3 bg-[#351321]/88 text-[#F7F2EA] px-3.5 py-2.5 rounded-2xl border border-white/12">
                      {customUpiQrUrl ? (
                        <img src={customUpiQrUrl} alt="Custom UPI QR" className="w-14 h-14 object-contain rounded-lg" />
                      ) : (
                        <QRVisual code={`UPI:${invitationHub.upiId}`} size={58} />
                      )}
                      <div className="text-xs">
                        <p className="font-bold text-[#D48789]">Digital Blessings QR</p>
                        <p className="text-[11px] text-[#D9C9CF]">{invitationHub.giftPrivacy}</p>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isTemplateLocked}
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href).catch(() => {});
                      showToast('WhatsApp Share Link Copied', inviteTitle, 'success');
                    }}
                    className={`ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition-colors ${
                      isTemplateLocked
                        ? 'bg-black/20 text-current opacity-60 cursor-not-allowed'
                        : 'luxury-gradient-btn cursor-pointer'
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share Invitation Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. SENT & RSVPs DASHBOARD */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {invitationHub.subEvents.map((s) => (
                <div key={s.id} className="glass-card rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                      {s.functionName}
                    </h3>
                    {s.livestreamEnabled && <Radio className="w-4 h-4 text-[#D48789]" />}
                  </div>
                  <p className="text-xs text-[#D9C9CF]">{formatShortDate(s.date)}</p>
                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-[#0D9488] font-semibold">{s.rsvpYes} Going</span>
                    <span className="text-[#C6A36A] font-semibold">{s.rsvpPending} Pending</span>
                    <span className="text-[#D9C9CF]">{s.rsvpDeclined ?? 0} Declined</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                  Created Invitations ({invitationHub.createdInvitations.length})
                </h2>
                <div className="space-y-3">
                  {invitationHub.createdInvitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-xl bg-[#29282B] border border-white/12 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#F7F2EA]">{inv.title}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#713447]/45 border border-[#C6A36A]/45 text-[#D48789] font-semibold uppercase text-[10px]">
                          {inv.mode === 'combined' ? 'Combined' : 'Single'}
                        </span>
                      </div>
                      <p className="text-[#D9C9CF]">
                        {inv.occasionTemplate} · {inv.selectedSubEventIds.length} ceremony(s) ·{' '}
                        {inv.templateStyle} · {inv.language}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                  Guest Groups &amp; Ceremony Assignment
                </h2>
                <div className="space-y-2.5">
                  {invitationHub.guestGroups.map((g) => (
                    <div
                      key={g.id}
                      className="p-3.5 rounded-xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#F7F2EA]">{g.name}</p>
                        <p className="text-[#D9C9CF]">
                          {g.guestCount} guests · {g.rsvpSummary}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#713447]/45 border border-[#D48789]/40 text-[#D48789] font-semibold">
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
                  className="pt-3 border-t border-white/12 space-y-2.5"
                >
                  <p className="text-xs font-bold text-[#D48789]">Add Guest Group</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Reception Only Guests"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      className="sm:col-span-2 px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                    <input
                      type="number"
                      value={newGroupCount}
                      onChange={(e) => setNewGroupCount(Number(e.target.value) || 10)}
                      className="px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl luxury-gradient-btn text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Create Guest Group
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* 3. UPI GIFTING & CONTRIBUTION HUB (WITH UPLOAD YOUR QR + CONTRIBUTION FLOW) */}
        {tab === 'gifting' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                  UPI Gifting &amp; Contribution QR
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#713447]/45 border border-[#C6A36A]/45 text-[#D48789] px-2.5 py-1 rounded-full">
                  <Lock className="w-3 h-3" /> Direct UPI
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#29282B] border border-white/12 space-y-3">
                <div className="flex items-center gap-4">
                  {customUpiQrUrl ? (
                    <img
                      src={customUpiQrUrl}
                      alt="Uploaded UPI QR Code"
                      className="w-24 h-24 rounded-xl object-contain bg-[#351321] border border-white/12 p-1 shrink-0"
                    />
                  ) : (
                    <QRVisual code={`upi://pay?pa=${invitationHub.upiId}`} size={96} />
                  )}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <label className="block text-[11px] font-bold text-[#D48789]">
                      Recipient / Couple Name
                    </label>
                    <input
                      type="text"
                      value={upiRecipient}
                      onChange={(e) => setUpiRecipient(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                    />
                    <label className="block text-[11px] font-bold text-[#D9C9CF] pt-1">
                      Host UPI ID
                    </label>
                    <input
                      type="text"
                      value={invitationHub.upiId}
                      onChange={(e) => updateInvitationHub({ upiId: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                    />
                  </div>
                </div>

                {/* Upload Your UPI QR Code Control */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/12">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#351321] border border-[#D48789]/45 text-xs font-semibold text-[#D48789] hover:bg-[#713447]/45 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Your UPI QR Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCustomUpiQrUrl(URL.createObjectURL(file));
                          showToast('UPI QR Code Uploaded', 'Guests now see your custom UPI QR.', 'success');
                        }
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      updateInvitationHub({
                        giftPrivacy:
                          invitationHub.giftPrivacy === 'invited-only' ? 'public' : 'invited-only',
                      })
                    }
                    className="text-[11px] font-semibold text-[#C6A36A] hover:underline cursor-pointer"
                  >
                    Visibility: {invitationHub.giftPrivacy === 'invited-only' ? 'Invited Only' : 'Public'}
                  </button>
                </div>
              </div>

              {/* Guest / Well-Wisher Gift Contribution Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!requireCustomerGate('send monetary contributions')) return;
                  if (!giftName.trim()) return;
                  setGiftPayOpen(true);
                }}
                className="space-y-3 pt-2 border-t border-white/12"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#D9C9CF]">
                  Send a Monetary Gift / Contribution
                </p>
                <input
                  type="text"
                  required
                  placeholder="Your Name (Contributor)"
                  value={giftName}
                  onChange={(e) => setGiftName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <input
                  type="number"
                  min={101}
                  step={100}
                  value={giftAmount}
                  onChange={(e) => setGiftAmount(Number(e.target.value) || 501)}
                  className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <input
                  type="text"
                  placeholder="Blessing or heartfelt note..."
                  value={giftMsg}
                  onChange={(e) => setGiftMsg(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl luxury-gradient-btn text-xs cursor-pointer"
                >
                  Contribute {formatINR(giftAmount)} via UPI
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/12 pb-3">
                <div>
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                    Contributor Ledger &amp; Thank-You Notes
                  </h2>
                  <p className="text-xs text-[#D9C9CF]">
                    Track every blessing received for {upiRecipient}.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-[#D9C9CF] block">Total Contributed</span>
                  <span className="text-xl font-bold text-[#D48789]">{formatINR(totalGifts)}</span>
                </div>
              </div>

              <div className="space-y-3">
                {invitationHub.contributions.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-2xl bg-[#29282B] border border-white/12 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F7F2EA]">{c.contributorName}</p>
                      <p className="text-xs text-[#D9C9CF] mt-0.5">“{c.message}”</p>
                      <p className="text-[10px] text-[#D9C9CF]/75 mt-1">
                        {c.upiRef} · {c.date}
                      </p>
                    </div>
                    <div className="text-right space-y-1.5">
                      <p className="text-base font-bold text-[#D48789]">{formatINR(c.amount)}</p>
                      <button
                        type="button"
                        onClick={() => toggleThankGift(c.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                          c.thanked
                            ? 'bg-[#713447]/45 border border-[#D48789]/40 text-[#D48789]'
                            : 'bg-[#351321] border border-white/12 text-[#D9C9CF]'
                        }`}
                      >
                        {c.thanked ? (
                          <>
                            <Check className="w-3 h-3" /> Thanked
                          </>
                        ) : (
                          <>
                            <Heart className="w-3 h-3 text-[#D48789]" /> Send Thank-You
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

        {/* 4. SHARED QR PHOTO ALBUM (SHAREABLE LINK, UPLOAD CUSTOM QR & GUEST PHOTO UPLOADS) */}
        {tab === 'album' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                {customAlbumQrUrl ? (
                  <img
                    src={customAlbumQrUrl}
                    alt="Uploaded Album QR"
                    className="w-24 h-24 rounded-xl object-contain bg-[#351321] border border-white/12 p-1 shrink-0"
                  />
                ) : (
                  <QRVisual code={shareAlbumLink} size={92} />
                )}
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#D48789]">
                    <QrCode className="w-3.5 h-3.5" /> Shared Album QR
                  </span>
                  <p className="text-xs text-[#D9C9CF]">
                    Share this QR or album link so guests can view and upload photos directly from their phones.
                  </p>
                </div>
              </div>

              {/* Shareable Album Link + Upload Custom QR Code */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-[#29282B] border border-white/12">
                <label className="block text-[11px] font-bold text-[#D9C9CF]">
                  Customer Shareable Album Link
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={shareAlbumLink}
                    className="flex-1 px-2.5 py-1.5 text-[11px] bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(shareAlbumLink).catch(() => {});
                      showToast('Album Link Copied', 'Share this link or QR with your guests.', 'success');
                    }}
                    className="p-2 rounded-lg bg-[#713447]/45 text-[#D48789] hover:bg-[#713447] hover:text-white transition-colors cursor-pointer"
                    title="Copy album link"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#351321] border border-[#C6A36A]/45 text-xs font-semibold text-[#C6A36A] hover:bg-[#713447]/45 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Custom Album QR Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setCustomAlbumQrUrl(URL.createObjectURL(f));
                        showToast('Custom Album QR Uploaded', undefined, 'success');
                      }
                    }}
                  />
                </label>
              </div>

              {/* Upload Photos to Shared Album */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSharedAlbumPhoto({
                    uploadedBy: guestName.trim() || 'Celebration Guest',
                    caption: photoCaption.trim() || 'Captured at the celebration!',
                    image: photoUrl,
                  });
                  setGuestName('');
                  setPhotoCaption('');
                }}
                className="space-y-3 pt-3 border-t border-white/12"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#D9C9CF]">
                  Upload &amp; Share Event Photo
                </p>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <input
                  type="text"
                  placeholder="Photo caption..."
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
                  >
                    <option value="/images/hero-celebration.jpg">Courtyard Evening</option>
                    <option value="/images/venue-farmhouse.jpg">Haldi Lawn Moments</option>
                    <option value="/images/mehndi-hands.jpg">Mehndi Details</option>
                    <option value="/images/dj-nightlife.jpg">Sangeet Night</option>
                  </select>
                  <label className="px-3 py-2 rounded-xl bg-[#713447]/45 border border-[#D48789]/45 text-[#D48789] text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Photo</span>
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
                  className="w-full py-2.5 rounded-xl luxury-gradient-btn text-xs cursor-pointer"
                >
                  Upload Photo to Shared Album
                </button>
              </form>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {invitationHub.sharedAlbum.map((ph) => (
                <div key={ph.id} className="glass-card rounded-2xl overflow-hidden">
                  <div className="aspect-[4/3] bg-[#713447]/45">
                    <SafeImage src={ph.image} alt={ph.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-semibold text-[#F7F2EA]">{ph.caption}</p>
                    <p className="text-xs text-[#D9C9CF] mt-0.5">
                      Shared by {ph.uploadedBy} · {ph.uploadedAt}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pay-to-Unlock Premium Template Modal */}
      <PaymentGatewayModal
        open={Boolean(unlockTarget)}
        onClose={() => setUnlockTarget(null)}
        title={`Unlock Premium Template — ${unlockTarget?.label || ''}`}
        subtitle="One-time designer pass for unlimited customization & guest sharing"
        amount={unlockTarget?.price || 499}
        convenienceFee={0}
        onConfirmPayment={handleUnlockSuccess}
      />

      {/* Guest UPI Gift Contribution Payment Modal */}
      <PaymentGatewayModal
        open={giftPayOpen}
        onClose={() => setGiftPayOpen(false)}
        title={`Blessing Gift to ${upiRecipient}`}
        subtitle={`From ${giftName || 'Guest'} · Direct UPI Transfer`}
        amount={giftAmount}
        convenienceFee={0}
        onConfirmPayment={(method) => {
          addGiftContribution({
            contributorName: giftName.trim() || 'Guest',
            amount: giftAmount,
            message: giftMsg.trim() || 'Warm wishes!',
            upiRef: `${method.toUpperCase()}-${Math.floor(100000000 + Math.random() * 899999999)}`,
          });
          setGiftName('');
          setGiftMsg('');
        }}
      />
    </PageTransition>
  );
};
