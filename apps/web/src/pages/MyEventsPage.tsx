import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Calendar,
  Check,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  IndianRupee,
  Mail,
  MapPin,
  Plus,
  Radio,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from '../data/brand';
import { getCategoryBySlug } from '../data/categories';
import {
  SUB_EVENT_RECOMMENDATIONS,
  getRecommendedCategoriesForSubEvent,
} from '../data/subEventTemplates';
import { formatINR, formatShortDate } from '../utils/format';
import { CustomQuoteBuilderModal } from '../components/CustomQuoteBuilderModal';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { Modal } from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';
import {
  EventFunction,
  EventFunctionVendor,
  EventType,
  LivestreamMode,
  PlannedEvent,
  Vendor,
} from '../types';

const SUB_EVENT_NAMES = [
  'Haldi',
  'Mehndi',
  'Sangeet',
  'Wedding Ceremony',
  'Reception',
  'Engagement',
];

export const MyEventsPage: React.FC = () => {
  const {
    events,
    activeEventId,
    setActiveEventId,
    createEvent,
    updateEvent,
    updateSubEventLivestream,
    vendors,
    enquiries,
    quotations,
    bookings,
    invitationHub,
    addVendorToEventFunction,
    showToast,
  } = useApp();

  const { eventId } = useParams<{ eventId?: string }>();
  const activeEvent = events.find((e) => e.id === (eventId || activeEventId)) || events[0];
  const [viewScope, setViewScope] = useState<'overview' | 'subevent'>('overview');
  const [activeFnId, setActiveFnId] = useState<string>(activeEvent?.functions[0]?.id || '');
  const [payVendorTarget, setPayVendorTarget] = useState<{
    vendorId: string;
    vendorName: string;
    fnId: string;
    amount: number;
  } | null>(null);

  useEffect(() => {
    if (eventId && events.some((e) => e.id === eventId)) {
      setActiveEventId(eventId);
      const found = events.find((e) => e.id === eventId);
      if (found?.functions[0]) setActiveFnId(found.functions[0].id);
    }
  }, [eventId, events, setActiveEventId]);

  // Create Parent Event Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<EventType>('Wedding');
  const [newDate, setNewDate] = useState('2027-02-21');
  const [newLocation, setNewLocation] = useState('Uppal, Hyderabad');
  const [newGuests, setNewGuests] = useState(300);
  const [newBudget, setNewBudget] = useState(500000);
  const [newDesc, setNewDesc] = useState('');
  const [forceSubEvents, setForceSubEvents] = useState(true);

  // Add Sub-Event Modal
  const [addFnOpen, setAddFnOpen] = useState(false);
  const [customFnName, setCustomFnName] = useState('Reception');
  const [customFnDate, setCustomFnDate] = useState(activeEvent?.date || '2027-02-08');
  const [customFnVenue, setCustomFnVenue] = useState('To Be Confirmed');
  const [customFnGuests, setCustomFnGuests] = useState(activeEvent?.guestCount || 300);
  const [customFnBudget, setCustomFnBudget] = useState(120000);

  // Add Vendor / Custom Quote Modal
  const [addVendorOpen, setAddVendorOpen] = useState(false);
  const [vendorCatFilter, setVendorCatFilter] = useState<string>('recommended');
  const [customQuoteVendor, setCustomQuoteVendor] = useState<Vendor | null>(null);

  // Tasks & Timeline
  const [newTaskText, setNewTaskText] = useState('');
  const [tlTime, setTlTime] = useState('04:30 PM');
  const [tlTitle, setTlTitle] = useState('');
  const [tlOwner, setTlOwner] = useState('');

  const currentFn =
    activeEvent?.functions.find((f) => f.id === activeFnId) || activeEvent?.functions[0];

  // Aggregate Parent Event Metrics WITHOUT double-counting shared services
  const seenSharedVendorKeys = new Set<string>();
  let estimatedSpend = 0;
  let confirmedAmount = 0;
  let paidAmount = 0;

  (activeEvent?.functions || []).forEach((fn) => {
    fn.vendors.forEach((v) => {
      if (v.sharedSubEventIds && v.sharedSubEventIds.length > 1) {
        const key = `${v.vendorId}-${v.sharedSubEventIds.slice().sort().join(',')}`;
        if (seenSharedVendorKeys.has(key)) return;
        seenSharedVendorKeys.add(key);
      }
      estimatedSpend += v.allocatedAmount;
      if (v.status === 'Confirmed' || v.status === 'Paid') confirmedAmount += v.allocatedAmount;
      paidAmount += v.paidAmount;
    });
  });

  const remainingBudget = (activeEvent?.totalBudget || 0) - estimatedSpend;
  const allChecklist = activeEvent?.functions.flatMap((f) => f.checklist) || [];
  const completedTasks = allChecklist.filter((c) => c.completed).length;
  const progressPct = allChecklist.length
    ? Math.round((completedTasks / allChecklist.length) * 100)
    : 0;

  const parentEnquiries = enquiries.filter((e) => e.parentEventId === activeEvent?.id);
  const parentQuotes = quotations.filter((q) => q.parentEventId === activeEvent?.id);
  const parentBookings = bookings.filter((b) => b.parentEventId === activeEvent?.id);

  const openSubEvent = (fnId: string) => {
    setActiveFnId(fnId);
    setViewScope('subevent');
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const evtId = `evt-${Date.now()}`;
    const isMulti = newType === 'Wedding' || forceSubEvents;
    const baseFnId = `fn-${Date.now()}`;

    const functions: EventFunction[] =
      newType === 'Wedding'
        ? [
            {
              id: `${baseFnId}-1`,
              name: 'Haldi',
              description: SUB_EVENT_RECOMMENDATIONS.Haldi.description,
              date: newDate,
              timeSlot: SUB_EVENT_RECOMMENDATIONS.Haldi.defaultTimeSlot,
              venueName: 'To Be Confirmed',
              location: newLocation,
              guestCount: Math.round(newGuests * 0.35),
              allocatedBudget: Math.round(newBudget * 0.12),
              recommendedCategories: SUB_EVENT_RECOMMENDATIONS.Haldi.recommendedCategories,
              vendors: [],
              checklist: SUB_EVENT_RECOMMENDATIONS.Haldi.checklistDefaults.map((t, i) => ({
                id: `c-${Date.now()}-h${i}`,
                title: t,
                completed: false,
                dueLabel: '21 days before',
              })),
            },
            {
              id: `${baseFnId}-2`,
              name: 'Mehndi',
              description: SUB_EVENT_RECOMMENDATIONS.Mehndi.description,
              date: newDate,
              timeSlot: SUB_EVENT_RECOMMENDATIONS.Mehndi.defaultTimeSlot,
              venueName: 'To Be Confirmed',
              location: newLocation,
              guestCount: Math.round(newGuests * 0.45),
              allocatedBudget: Math.round(newBudget * 0.12),
              recommendedCategories: SUB_EVENT_RECOMMENDATIONS.Mehndi.recommendedCategories,
              vendors: [],
              checklist: SUB_EVENT_RECOMMENDATIONS.Mehndi.checklistDefaults.map((t, i) => ({
                id: `c-${Date.now()}-m${i}`,
                title: t,
                completed: false,
                dueLabel: '14 days before',
              })),
            },
            {
              id: `${baseFnId}-3`,
              name: 'Wedding Ceremony',
              description: SUB_EVENT_RECOMMENDATIONS['Wedding Ceremony'].description,
              date: newDate,
              timeSlot: SUB_EVENT_RECOMMENDATIONS['Wedding Ceremony'].defaultTimeSlot,
              venueName: 'To Be Confirmed',
              location: newLocation,
              guestCount: newGuests,
              allocatedBudget: Math.round(newBudget * 0.76),
              recommendedCategories: SUB_EVENT_RECOMMENDATIONS['Wedding Ceremony'].recommendedCategories,
              vendors: [],
              checklist: SUB_EVENT_RECOMMENDATIONS['Wedding Ceremony'].checklistDefaults.map((t, i) => ({
                id: `c-${Date.now()}-w${i}`,
                title: t,
                completed: false,
                dueLabel: '30 days before',
              })),
            },
          ]
        : [
            {
              id: baseFnId,
              name: newType,
              description: `Dedicated planning folder for ${newName || newType}.`,
              date: newDate,
              timeSlot: '06:00 PM – 10:30 PM',
              venueName: 'To Be Confirmed',
              location: newLocation,
              guestCount: newGuests,
              allocatedBudget: newBudget,
              recommendedCategories: getRecommendedCategoriesForSubEvent(newType),
              vendors: [],
              checklist: [
                {
                  id: `t-${Date.now()}-1`,
                  title: `Customize & request quotes for ${newType}`,
                  completed: false,
                  dueLabel: '21 days before',
                },
              ],
            },
          ];

    const created: PlannedEvent = {
      id: evtId,
      name: newName.trim() || `${newType} Celebration`,
      type: newType,
      isSingleEventMode: !isMulti,
      date: newDate,
      location: newLocation,
      guestCount: newGuests,
      totalBudget: newBudget,
      description:
        newDesc || `Parent folder managing ${newType} for ${newGuests} guests in ${newLocation}.`,
      createdAt: new Date().toISOString().slice(0, 10),
      functions,
    };

    createEvent(created);
    setActiveFnId(created.functions[0].id);
    setViewScope(created.isSingleEventMode ? 'subevent' : 'overview');
    setCreateOpen(false);
    setNewName('');
    setNewDesc('');
  };

  const handleAddFunction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    const recs = getRecommendedCategoriesForSubEvent(customFnName);
    const fn: EventFunction = {
      id: `fn-${Date.now()}`,
      name: customFnName,
      description: SUB_EVENT_RECOMMENDATIONS[customFnName]?.description || `${customFnName} function`,
      date: customFnDate,
      timeSlot: SUB_EVENT_RECOMMENDATIONS[customFnName]?.defaultTimeSlot || '06:30 PM – 11:00 PM',
      venueName: customFnVenue,
      location: activeEvent.location,
      guestCount: customFnGuests,
      allocatedBudget: customFnBudget,
      recommendedCategories: recs,
      vendors: [],
      checklist: [
        {
          id: `chk-${Date.now()}`,
          title: `Select & customize services for ${customFnName}`,
          completed: false,
          dueLabel: '20 days before',
        },
      ],
    };
    updateEvent({
      ...activeEvent,
      isSingleEventMode: false,
      functions: [...activeEvent.functions, fn],
    });
    setActiveFnId(fn.id);
    setViewScope('subevent');
    setAddFnOpen(false);
    showToast(`Added ${customFnName} Sub-Event`, 'Independent budget & service list created.', 'success');
  };

  const currentRecCategories =
    currentFn?.recommendedCategories || getRecommendedCategoriesForSubEvent(currentFn?.name || '');

  const approvedVendors = vendors.filter((v) => v.verificationStatus === 'approved');
  const modalVendors =
    vendorCatFilter === 'recommended'
      ? approvedVendors.filter((v) => currentRecCategories.includes(v.category))
      : vendorCatFilter === 'all'
      ? approvedVendors
      : approvedVendors.filter((v) => v.category === vendorCatFilter);

  const handleLivestreamModeChange = (mode: LivestreamMode) => {
    if (!activeEvent || !currentFn) return;
    const prevStream = currentFn.livestream;
    updateSubEventLivestream(activeEvent.id, currentFn.id, {
      mode,
      providerId: prevStream?.providerId || (mode === 'photo-addon' ? 'v-katha-frames-photo' : undefined),
      providerName:
        mode === 'photo-addon'
          ? 'Included in Photography / Videography Brief'
          : mode === 'provider'
          ? 'UTSAVLY Certified Livestream Studio'
          : mode === 'own'
          ? 'Host Self-Managed Stream'
          : undefined,
      accessType: prevStream?.accessType || 'Password Protected',
      passcode: prevStream?.passcode || `${currentFn.name.slice(0, 4).toUpperCase()}27`,
      streamUrlSlug: prevStream?.streamUrlSlug || `${activeEvent.id}-${currentFn.id}-live`,
      startTime: prevStream?.startTime || '08:00 AM',
      endTime: prevStream?.endTime || '12:00 PM',
      recordingEnabled: prevStream?.recordingEnabled ?? true,
      backupNote: prevStream?.backupNote || 'Dual 5G bonded uplink',
      allowedGuestGroups: prevStream?.allowedGuestGroups || ['grp-outstation'],
    });
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Header & Parent Event Folder Selector */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              My Events · Folder-and-Files Organization
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <FolderOpen className="w-7 h-7 text-[#D48789]" />
              <select
                value={activeEvent?.id || ''}
                onChange={(e) => {
                  const next = events.find((ev) => ev.id === e.target.value);
                  setActiveEventId(e.target.value);
                  if (next?.functions[0]) setActiveFnId(next.functions[0].id);
                  setViewScope(next?.isSingleEventMode ? 'subevent' : 'overview');
                }}
                className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA] bg-[#351321] border border-white/12 rounded-xl px-3.5 py-1.5 focus:outline-none focus:border-[#D48789]/45"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.type})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs sm:text-sm text-[#D9C9CF]">
              Create your celebration, organize every function, discover the right services, manage your budget and keep everything in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/invitations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#351321] border border-white/12 text-[#F7F2EA] text-xs font-semibold hover:border-[#D48789]/45"
            >
              <Mail className="w-4 h-4 text-[#D48789]" />
              Invitations & RSVPs
            </Link>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Parent Event
            </button>
          </div>
        </div>

        {activeEvent && (
          <>
            {/* Folder Navigation Bar: Parent Overview vs Individual Sub-Event Folders */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setViewScope('overview')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  viewScope === 'overview'
                    ? 'bg-[#713447] text-white border-[#D48789]/45'
                    : 'bg-[#351321] text-[#D9C9CF] border-white/12 hover:border-[#D48789]/45'
                }`}
              >
                <Folder className="w-4 h-4" />
                Parent Overview ({activeEvent.functions.length} Function
                {activeEvent.functions.length === 1 ? '' : 's'})
              </button>

              {activeEvent.functions.map((fn) => (
                <button
                  key={fn.id}
                  type="button"
                  onClick={() => openSubEvent(fn.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    viewScope === 'subevent' && currentFn?.id === fn.id
                      ? 'luxury-gradient-btn text-white border-transparent'
                      : 'bg-[#351321] text-[#D9C9CF] border-white/12 hover:border-[#D48789]/45'
                  }`}
                >
                  <span>{fn.name}</span>
                  <span className="text-[11px] opacity-80">({fn.vendors.length})</span>
                  {fn.livestream && fn.livestream.mode !== 'none' && (
                    <Radio className="w-3.5 h-3.5 text-[#D48789]" />
                  )}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setAddFnOpen(true)}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-[#29282B] border border-dashed border-[#D48789]/45 text-xs font-semibold text-[#D48789] hover:bg-[#713447]/45 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Sub-Event
              </button>
            </div>

            {/* PARENT EVENT OVERVIEW DASHBOARD */}
            {viewScope === 'overview' && (
              <div className="space-y-6">
                {/* Parent Financial Aggregation */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5 text-[#D48789]" /> Overall Budget
                    </span>
                    <p className="text-xl font-bold text-[#F7F2EA] mt-1">
                      {formatINR(activeEvent.totalBudget)}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF]">
                      Combined Est. Spend
                    </span>
                    <p className="text-xl font-bold text-[#D48789] mt-1">
                      {formatINR(estimatedSpend)}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF]">
                      Confirmed Vendors
                    </span>
                    <p className="text-xl font-bold text-[#F7F2EA] mt-1">
                      {formatINR(confirmedAmount)}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF]">
                      Advance Paid
                    </span>
                    <p className="text-xl font-bold text-[#0D9488] mt-1">
                      {formatINR(paidAmount)}
                    </p>
                    <p className="text-[11px] text-[#D9C9CF] mt-0.5">
                      Remaining due: {formatINR(Math.max(0, estimatedSpend - paidAmount))}
                    </p>
                  </div>
                  <div className="rounded-2xl p-4 bg-[#713447] border border-[#D48789]/45 col-span-2 lg:col-span-1 text-white">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-white/85">
                      Remaining Buffer
                    </span>
                    <p
                      className={`text-xl font-bold mt-1 ${
                        remainingBudget >= 0 ? 'text-white' : 'text-[#FECDD3]'
                      }`}
                    >
                      {formatINR(remainingBudget)}
                    </p>
                  </div>
                </div>

                {/* Progress + Quick Stats */}
                <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[#F7F2EA]">
                        Overall Planning Progress ({completedTasks} of {allChecklist.length} tasks done)
                      </span>
                      <span className="text-[#D48789]">{progressPct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#713447]/45 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#762C40] to-[#D5AA70] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-[#D9C9CF]">
                    <span>{parentQuotes.length} Quotations</span>
                    <span>·</span>
                    <span>{parentBookings.length} Confirmed Bookings</span>
                    <span>·</span>
                    <span>{invitationHub.createdInvitations.length} Invitations</span>
                  </div>
                </div>

                {/* Sub-Event Folder Cards Grid */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                      Sub-Event Folders (Independent Budgets & Services)
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAddFnOpen(true)}
                      className="text-xs font-semibold text-[#D48789] hover:underline"
                    >
                      + Add Function
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {activeEvent.functions.map((fn) => {
                      const fnSpend = fn.vendors.reduce((s, v) => s + v.allocatedAmount, 0);
                      const fnPaid = fn.vendors.reduce((s, v) => s + v.paidAmount, 0);
                      const fnDone = fn.checklist.filter((c) => c.completed).length;

                      return (
                        <div
                          key={fn.id}
                          className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#D48789]/45 transition-all"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Folder className="w-5 h-5 text-[#D48789]" />
                                <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                                  {fn.name}
                                </h3>
                              </div>
                              {fn.livestream && fn.livestream.mode !== 'none' && (
                                <span className="inline-flex items-center gap-1 bg-[#713447]/45 text-[#D48789] text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/12">
                                  <Radio className="w-3 h-3" /> Live
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#D9C9CF] line-clamp-2">{fn.description}</p>
                            <div className="text-xs text-[#D9C9CF] space-y-1 pt-1">
                              <p className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-[#D48789]" />
                                {formatShortDate(fn.date)} · {fn.timeSlot}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#D48789]" />
                                {fn.venueName}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-[#D9C9CF]/75" />
                                {fn.guestCount || activeEvent.guestCount} guests
                              </p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-white/12 space-y-2.5 text-xs">
                            <div className="flex justify-between">
                              <span className="text-[#D9C9CF]">Sub-Event Budget</span>
                              <span className="font-bold text-[#F7F2EA]">{formatINR(fn.allocatedBudget)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#D9C9CF]">Assigned Spend / Paid</span>
                              <span className="font-semibold text-[#D48789]">
                                {formatINR(fnSpend)} / {formatINR(fnPaid)}
                              </span>
                            </div>
                            <div className="flex justify-between text-[11px] text-[#D9C9CF]">
                              <span>{fn.vendors.length} service(s)</span>
                              <span>
                                {fnDone}/{fn.checklist.length} tasks done
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => openSubEvent(fn.id)}
                              className="w-full py-2.5 rounded-xl bg-[#29282B] border border-white/12 hover:bg-[#713447] hover:text-white hover:border-[#D48789]/45 text-[#D48789] font-semibold transition-colors cursor-pointer"
                            >
                              Open {fn.name} Folder →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* INDIVIDUAL SUB-EVENT WORKSPACE */}
            {viewScope === 'subevent' && currentFn && (
              <div className="space-y-6">
                {/* Sub-Event Header & Independent Budget */}
                <div className="glass-card rounded-3xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#D48789]">
                        {activeEvent.name} → {currentFn.name}
                      </span>
                      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA] mt-0.5">
                        {currentFn.name}
                      </h2>
                      <p className="text-xs text-[#D9C9CF] mt-1">{currentFn.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="bg-[#29282B] border border-white/12 rounded-xl px-4 py-2">
                        <label className="block text-[10px] uppercase text-[#D9C9CF]">
                          {currentFn.name} Budget (Editable)
                        </label>
                        <input
                          type="number"
                          step={5000}
                          value={currentFn.allocatedBudget}
                          onChange={(e) =>
                            updateEvent({
                              ...activeEvent,
                              functions: activeEvent.functions.map((f) =>
                                f.id === currentFn.id
                                  ? { ...f, allocatedBudget: Number(e.target.value) || 0 }
                                  : f
                              ),
                            })
                          }
                          className="w-32 bg-transparent text-base font-bold text-[#D48789] focus:outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setVendorCatFilter('recommended');
                          setAddVendorOpen(true);
                        }}
                        className="px-4 py-3 rounded-xl luxury-gradient-btn text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Add / Customize Service
                      </button>
                    </div>
                  </div>

                  {/* Recommended Services Specific to This Sub-Event */}
                  <div className="pt-3 border-t border-white/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#D9C9CF] mb-2">
                      Recommended Services for {currentFn.name} (Click to discover or customize):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {currentRecCategories.map((slug) => {
                        const catInfo = getCategoryBySlug(slug);
                        return (
                          <button
                            key={slug}
                            type="button"
                            onClick={() => {
                              setVendorCatFilter(slug);
                              setAddVendorOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#29282B] border border-white/12 hover:border-[#D48789]/45 text-xs font-medium text-[#F7F2EA] transition-colors cursor-pointer"
                          >
                            + {catInfo?.shortName || slug}
                          </button>
                        );
                      })}
                      <Link
                        to="/explore"
                        className="px-3 py-1.5 rounded-full bg-[#713447]/45 border border-white/12 text-xs font-semibold text-[#D48789]"
                      >
                        Browse All 33 Categories →
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Assigned Vendors + Sub-Event Notes + Checklist */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-8 space-y-6">
                    {/* Sub-Event Vendors */}
                    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                          Assigned Services & Spending ({currentFn.vendors.length})
                        </h3>
                      </div>

                      {currentFn.vendors.length === 0 ? (
                        <div className="py-10 text-center space-y-3 bg-[#29282B] rounded-2xl border border-dashed border-white/12">
                          <p className="text-sm text-[#D9C9CF]">
                            No services attached to {currentFn.name} yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setVendorCatFilter('recommended');
                              setAddVendorOpen(true);
                            }}
                            className="px-4 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                          >
                            Browse Recommended Services for {currentFn.name}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {currentFn.vendors.map((vItem) => {
                            const fullVendor = vendors.find((v) => v.id === vItem.vendorId);
                            return (
                              <div
                                key={vItem.vendorId}
                                className="p-4 rounded-2xl bg-[#29282B] border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="space-y-1">
                                  <Link
                                    to={`/vendor/${vItem.vendorId}`}
                                    className="text-sm font-semibold text-[#F7F2EA] hover:text-[#D48789]"
                                  >
                                    {vItem.vendorName}
                                  </Link>
                                  <p className="text-xs text-[#D9C9CF]">
                                    {getCategoryBySlug(vItem.category)?.name || vItem.category}
                                  </p>
                                  {fullVendor && (
                                    <button
                                      type="button"
                                      onClick={() => setCustomQuoteVendor(fullVendor)}
                                      className="text-[11px] font-semibold text-[#D48789] hover:underline"
                                    >
                                      Customize Requirement & Get Quote →
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  <div>
                                    <label className="block text-[10px] uppercase text-[#D9C9CF]">
                                      Allocated
                                    </label>
                                    <input
                                      type="number"
                                      step={1000}
                                      value={vItem.allocatedAmount}
                                      onChange={(e) =>
                                        updateEvent({
                                          ...activeEvent,
                                          functions: activeEvent.functions.map((f) =>
                                            f.id === currentFn.id
                                              ? {
                                                  ...f,
                                                  vendors: f.vendors.map((v) =>
                                                    v.vendorId === vItem.vendorId
                                                      ? { ...v, allocatedAmount: Number(e.target.value) }
                                                      : v
                                                  ),
                                                }
                                              : f
                                          ),
                                        })
                                      }
                                      className="w-28 px-2.5 py-1.5 text-xs font-semibold bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] uppercase text-[#D9C9CF]">
                                      Paid
                                    </label>
                                    <input
                                      type="number"
                                      step={1000}
                                      value={vItem.paidAmount}
                                      onChange={(e) =>
                                        updateEvent({
                                          ...activeEvent,
                                          functions: activeEvent.functions.map((f) =>
                                            f.id === currentFn.id
                                              ? {
                                                  ...f,
                                                  vendors: f.vendors.map((v) =>
                                                    v.vendorId === vItem.vendorId
                                                      ? { ...v, paidAmount: Number(e.target.value) }
                                                      : v
                                                  ),
                                                }
                                              : f
                                          ),
                                        })
                                      }
                                      className="w-24 px-2.5 py-1.5 text-xs font-semibold bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] uppercase text-[#D9C9CF]">
                                      Status
                                    </label>
                                    <select
                                      value={vItem.status}
                                      onChange={(e) =>
                                        updateEvent({
                                          ...activeEvent,
                                          functions: activeEvent.functions.map((f) =>
                                            f.id === currentFn.id
                                              ? {
                                                  ...f,
                                                  vendors: f.vendors.map((v) =>
                                                    v.vendorId === vItem.vendorId
                                                      ? {
                                                          ...v,
                                                          status: e.target
                                                            .value as EventFunctionVendor['status'],
                                                        }
                                                      : v
                                                  ),
                                                }
                                              : f
                                          ),
                                        })
                                      }
                                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                                    >
                                      <option value="Shortlisted">Shortlisted</option>
                                      <option value="Quote Requested">Quote Requested</option>
                                      <option value="Confirmed">Confirmed</option>
                                      <option value="Paid">Paid</option>
                                    </select>
                                  </div>
                                  {vItem.allocatedAmount > vItem.paidAmount && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPayVendorTarget({
                                          vendorId: vItem.vendorId,
                                          vendorName: vItem.vendorName,
                                          fnId: currentFn.id,
                                          amount: vItem.allocatedAmount - vItem.paidAmount,
                                        })
                                      }
                                      className="px-3 py-1.5 rounded-xl luxury-gradient-btn text-[11px] font-semibold mt-3.5 cursor-pointer"
                                    >
                                      Pay {formatINR(vItem.allocatedAmount - vItem.paidAmount)}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateEvent({
                                        ...activeEvent,
                                        functions: activeEvent.functions.map((f) =>
                                          f.id === currentFn.id
                                            ? {
                                                ...f,
                                                vendors: f.vendors.filter(
                                                  (v) => v.vendorId !== vItem.vendorId
                                                ),
                                              }
                                            : f
                                        ),
                                      })
                                    }
                                    className="p-2 rounded-lg text-[#D9C9CF]/75 hover:text-[#E11D48] mt-3.5"
                                    aria-label="Remove vendor"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* CONTEXTUAL LIVESTREAM SETTING FOR THIS SUB-EVENT */}
                    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D48789]">
                            <Radio className="w-4 h-4" />
                            Sub-Event Livestream Settings
                          </span>
                          <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA] mt-1">
                            Would you like to make {currentFn.name} available to guests who cannot attend in person?
                          </h3>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(
                          [
                            { id: 'none', label: 'No livestream required' },
                            { id: 'own', label: 'I will arrange my own livestream' },
                            { id: 'provider', label: 'Find a livestreaming service provider' },
                            { id: 'photo-addon', label: 'Add livestreaming to photography/video' },
                          ] as { id: LivestreamMode; label: string }[]
                        ).map((opt) => {
                          const active = (currentFn.livestream?.mode || 'none') === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleLivestreamModeChange(opt.id)}
                              className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                                active
                                  ? 'bg-[#713447] border-[#D48789]/45 text-white'
                                  : 'bg-[#29282B] border-white/12 text-[#F7F2EA] hover:border-[#D48789]/45'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {currentFn.livestream && currentFn.livestream.mode !== 'none' && (
                        <div className="p-4 rounded-xl bg-[#29282B] border border-white/12 space-y-3 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] text-[#D9C9CF] mb-1">
                                Privacy & Access Control
                              </label>
                              <select
                                value={currentFn.livestream.accessType}
                                onChange={(e) =>
                                  updateSubEventLivestream(activeEvent.id, currentFn.id, {
                                    ...currentFn.livestream!,
                                    accessType: e.target.value as typeof currentFn.livestream.accessType,
                                  })
                                }
                                className="w-full px-2.5 py-2 bg-[#351321] border border-white/12 rounded-lg text-[#F7F2EA]"
                              >
                                <option>Private Invite-Only</option>
                                <option>Password Protected</option>
                                <option>OTP Verified Guests</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#D9C9CF] mb-1">
                                Viewer Passcode
                              </label>
                              <input
                                type="text"
                                value={currentFn.livestream.passcode}
                                onChange={(e) =>
                                  updateSubEventLivestream(activeEvent.id, currentFn.id, {
                                    ...currentFn.livestream!,
                                    passcode: e.target.value,
                                  })
                                }
                                className="w-full px-2.5 py-2 font-mono bg-[#351321] border border-white/12 rounded-lg text-[#D48789] font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#D9C9CF] mb-1">
                                Stream Window
                              </label>
                              <input
                                type="text"
                                value={`${currentFn.livestream.startTime} – ${currentFn.livestream.endTime}`}
                                readOnly
                                className="w-full px-2.5 py-2 bg-[#351321] border border-white/12 rounded-lg text-[#D9C9CF]"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <label className="inline-flex items-center gap-2 text-[#F7F2EA]">
                              <input
                                type="checkbox"
                                checked={currentFn.livestream.recordingEnabled}
                                onChange={(e) =>
                                  updateSubEventLivestream(activeEvent.id, currentFn.id, {
                                    ...currentFn.livestream!,
                                    recordingEnabled: e.target.checked,
                                  })
                                }
                                className="accent-[#C6A36A]"
                              />
                              Enable Cloud Recording Archive
                            </label>
                            <Link
                              to="/invitations"
                              className="text-xs font-semibold text-[#D48789] hover:underline"
                            >
                              Included automatically in {currentFn.name} Invitations →
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Sub-Event Collaborative Timeline */}
                    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
                      <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                        {currentFn.name} — Schedule & Vendor Run-Sheet
                      </h3>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!tlTitle.trim()) return;
                          updateEvent({
                            ...activeEvent,
                            functions: activeEvent.functions.map((f) =>
                              f.id === currentFn.id
                                ? {
                                    ...f,
                                    timeline: [
                                      ...(f.timeline || []),
                                      {
                                        id: `tl-${Date.now()}`,
                                        time: tlTime,
                                        title: tlTitle.trim(),
                                        owner: tlOwner.trim() || 'Coordinator',
                                        status: 'Scheduled',
                                      },
                                    ],
                                  }
                                : f
                            ),
                          });
                          setTlTitle('');
                          setTlOwner('');
                        }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2"
                      >
                        <input
                          type="text"
                          value={tlTime}
                          onChange={(e) => setTlTime(e.target.value)}
                          className="sm:col-span-2 px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                        />
                        <input
                          type="text"
                          value={tlTitle}
                          onChange={(e) => setTlTitle(e.target.value)}
                          placeholder="Task or ceremony slot..."
                          className="sm:col-span-5 px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
                        />
                        <input
                          type="text"
                          value={tlOwner}
                          onChange={(e) => setTlOwner(e.target.value)}
                          placeholder="Vendor / Owner"
                          className="sm:col-span-3 px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-2 px-3 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Add Slot
                        </button>
                      </form>

                      <div className="space-y-2">
                        {(currentFn.timeline || []).map((slot) => (
                          <div
                            key={slot.id}
                            className="p-3 rounded-xl bg-[#29282B] border border-white/12 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-3">
                              <span className="px-2.5 py-1 rounded-lg bg-[#713447]/45 text-[#D48789] font-bold">
                                {slot.time}
                              </span>
                              <div>
                                <p className="font-semibold text-[#F7F2EA]">{slot.title}</p>
                                <p className="text-[#D9C9CF]">{slot.owner}</p>
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-[#D48789]">{slot.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Checklist + Notes */}
                  <div className="lg:col-span-4 space-y-5">
                    <div className="glass-card rounded-2xl p-5 space-y-4">
                      <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                        {currentFn.name} Checklist
                      </h3>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newTaskText.trim()) return;
                          updateEvent({
                            ...activeEvent,
                            functions: activeEvent.functions.map((f) =>
                              f.id === currentFn.id
                                ? {
                                    ...f,
                                    checklist: [
                                      ...f.checklist,
                                      {
                                        id: `chk-${Date.now()}`,
                                        title: newTaskText.trim(),
                                        completed: false,
                                        dueLabel: 'Custom task',
                                      },
                                    ],
                                  }
                                : f
                            ),
                          });
                          setNewTaskText('');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={newTaskText}
                          onChange={(e) => setNewTaskText(e.target.value)}
                          placeholder="Add task..."
                          className="flex-1 px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
                        />
                        <button
                          type="submit"
                          className="px-3 py-2 rounded-xl luxury-gradient-btn text-white text-xs font-semibold"
                        >
                          Add
                        </button>
                      </form>

                      <div className="space-y-2">
                        {currentFn.checklist.map((item) => (
                          <div
                            key={item.id}
                            className={`p-3 rounded-xl border flex items-start justify-between gap-2 ${
                              item.completed
                                ? 'bg-[#713447]/45 border-white/12'
                                : 'bg-[#29282B] border-white/12'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                updateEvent({
                                  ...activeEvent,
                                  functions: activeEvent.functions.map((f) =>
                                    f.id === currentFn.id
                                      ? {
                                          ...f,
                                          checklist: f.checklist.map((c) =>
                                            c.id === item.id ? { ...c, completed: !c.completed } : c
                                          ),
                                        }
                                      : f
                                  ),
                                })
                              }
                              className="flex items-start gap-2.5 text-left flex-1"
                            >
                              <span
                                className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${
                                  item.completed
                                    ? 'bg-[#713447] border-[#D48789]/45 text-white'
                                    : 'border-[#D48789]/45'
                                }`}
                              >
                                {item.completed && <Check className="w-3 h-3" />}
                              </span>
                              <div>
                                <p
                                  className={`text-xs font-medium ${
                                    item.completed ? 'line-through text-[#D9C9CF]/75' : 'text-[#F7F2EA]'
                                  }`}
                                >
                                  {item.title}
                                </p>
                                <span className="text-[10px] text-[#D9C9CF]">{item.dueLabel}</span>
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-5 space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#D48789] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#D48789]" />
                        {currentFn.name} Notes & Documents
                      </h3>
                      <textarea
                        rows={3}
                        value={currentFn.notes || ''}
                        onChange={(e) =>
                          updateEvent({
                            ...activeEvent,
                            functions: activeEvent.functions.map((f) =>
                              f.id === currentFn.id ? { ...f, notes: e.target.value } : f
                            ),
                          })
                        }
                        placeholder="Add venue instructions, ritual reminders, or document notes..."
                        className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Parent Event Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Parent Event Folder"
        subtitle="Weddings support multiple sub-events; Birthdays or Cradle Ceremonies can manage services directly"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Event Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Arjun's Cradle Ceremony or Priya & Rahul Wedding"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Occasion Type</label>
              <select
                value={newType}
                onChange={(e) => {
                  const val = e.target.value as EventType;
                  setNewType(val);
                  setForceSubEvents(val === 'Wedding');
                }}
                className="w-full px-3 py-2.5 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Date</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Locality</label>
              <select
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              >
                {HYDERABAD_LOCALITIES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Guest Count</label>
              <input
                type="number"
                value={newGuests}
                onChange={(e) => setNewGuests(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5 text-[#D48789]" /> Overall Budget ({formatINR(newBudget)})
            </label>
            <input
              type="number"
              step={10000}
              value={newBudget}
              onChange={(e) => setNewBudget(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
            />
          </div>
          {newType !== 'Wedding' && (
            <label className="flex items-center gap-2 text-xs text-[#D9C9CF]">
              <input
                type="checkbox"
                checked={forceSubEvents}
                onChange={(e) => setForceSubEvents(e.target.checked)}
                className="accent-[#C6A36A]"
              />
              Organize with multiple sub-events (leave unchecked for simple single-event services)
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-[#D9C9CF] hover:text-[#F7F2EA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
            >
              Create Event Folder
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Sub-Event Modal */}
      <Modal
        open={addFnOpen}
        onClose={() => setAddFnOpen(false)}
        title="Add Sub-Event Inside Parent Folder"
        subtitle="Each sub-event maintains its own budget, date, venue & services"
        size="md"
      >
        <form onSubmit={handleAddFunction} className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {SUB_EVENT_NAMES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCustomFnName(t)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  customFnName === t
                    ? 'bg-[#713447] text-white border-[#D48789]/45'
                    : 'bg-[#29282B] text-[#D9C9CF] border-white/12'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#D9C9CF] mb-1">Sub-Event Name</label>
              <input
                type="text"
                value={customFnName}
                onChange={(e) => setCustomFnName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#D9C9CF] mb-1">Date</label>
              <input
                type="date"
                value={customFnDate}
                onChange={(e) => setCustomFnDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#D9C9CF] mb-1">Venue / Location</label>
              <input
                type="text"
                value={customFnVenue}
                onChange={(e) => setCustomFnVenue(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#D9C9CF] mb-1">Sub-Event Budget</label>
              <input
                type="number"
                step={5000}
                value={customFnBudget}
                onChange={(e) => setCustomFnBudget(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
          >
            Create Sub-Event
          </button>
        </form>
      </Modal>

      {/* Add / Customize Vendor for Sub-Event Modal */}
      <Modal
        open={addVendorOpen}
        onClose={() => setAddVendorOpen(false)}
        title={`Services for ${currentFn?.name}`}
        subtitle="Showing recommended services for this function, or switch to All"
        size="lg"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setVendorCatFilter('recommended')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                vendorCatFilter === 'recommended'
                  ? 'bg-[#713447] text-white'
                  : 'bg-[#29282B] text-[#D9C9CF] border border-white/12'
              }`}
            >
              Recommended for {currentFn?.name}
            </button>
            <button
              type="button"
              onClick={() => setVendorCatFilter('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                vendorCatFilter === 'all'
                  ? 'bg-[#713447] text-white'
                  : 'bg-[#29282B] text-[#D9C9CF] border border-white/12'
              }`}
            >
              All Vendors
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
            {modalVendors.map((v) => {
              const alreadyAdded = currentFn?.vendors.some((fv) => fv.vendorId === v.id);
              return (
                <div
                  key={v.id}
                  className="p-3.5 rounded-xl bg-[#29282B] border border-white/12 flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#F7F2EA]">{v.name}</p>
                    <p className="text-xs text-[#D9C9CF]">
                      {getCategoryBySlug(v.category)?.shortName} · {v.locality.split(',')[0]}
                    </p>
                    <p className="text-xs font-bold text-[#D48789] mt-1">
                      From {formatINR(v.startingPrice)} {v.priceUnit}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAddVendorOpen(false);
                        setCustomQuoteVendor(v);
                      }}
                      className="flex-1 py-1.5 rounded-lg luxury-gradient-btn text-white text-[11px] font-semibold"
                    >
                      Build Custom Quote
                    </button>
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => {
                        if (activeEvent && currentFn) {
                          addVendorToEventFunction(activeEvent.id, currentFn.id, v);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#351321] border border-white/12 text-xs font-semibold text-[#F7F2EA] disabled:opacity-50"
                    >
                      {alreadyAdded ? 'Added' : 'Shortlist'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      <CustomQuoteBuilderModal
        vendor={customQuoteVendor}
        open={Boolean(customQuoteVendor)}
        onClose={() => setCustomQuoteVendor(null)}
        defaultParentEventId={activeEvent?.id}
        defaultSubEventId={currentFn?.id}
      />

      <PaymentGatewayModal
        open={Boolean(payVendorTarget)}
        onClose={() => setPayVendorTarget(null)}
        title={`Pay Balance — ${payVendorTarget?.vendorName || ''}`}
        subtitle={`Event: ${activeEvent?.name || ''}`}
        amount={payVendorTarget?.amount || 0}
        onConfirmPayment={() => {
          if (!activeEvent || !payVendorTarget) return;
          updateEvent({
            ...activeEvent,
            functions: activeEvent.functions.map((f) =>
              f.id === payVendorTarget.fnId
                ? {
                    ...f,
                    vendors: f.vendors.map((v) =>
                      v.vendorId === payVendorTarget.vendorId
                        ? { ...v, paidAmount: v.allocatedAmount, status: 'Paid' }
                        : v
                    ),
                  }
                : f
            ),
          });
          showToast(
            'Payment Updated',
            `${payVendorTarget.vendorName} marked as Paid inside ${activeEvent.name}.`,
            'success'
          );
          setPayVendorTarget(null);
        }}
      />
    </PageTransition>
  );
};
