import { Notice } from "../components/ui/controls";
import {
  allocateWedding,
  todayInHyderabad,
  planningIssue,
} from "@utsavly/shared";
import {
  EventEditor,
  EventDesk,
  BookingPractice,
} from "../components/EventDesk";
import { Button, SelectField, TextField } from "../components/ui/controls";
import React, { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Calendar,
  Check,
  FileText,
  Folder,
  FolderOpen,
  IndianRupee,
  Mail,
  MapPin,
  Plus,
  Radio,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from "../data/brand";
import { getCategoryBySlug } from "../data/categories";
import {
  SUB_EVENT_RECOMMENDATIONS,
  getRecommendedCategoriesForSubEvent,
} from "../data/subEventTemplates";
import { formatINR, formatShortDate } from "../utils/format";
import { CustomQuoteBuilderModal } from "../components/CustomQuoteBuilderModal";
import { Modal } from "../components/ui/Modal";
import { PageTransition } from "../components/ui/PageTransition";
import {
  EventFunction,
  EventFunctionVendor,
  EventType,
  LivestreamMode,
  PlannedEvent,
  Vendor,
} from "../types";

export const MyEventsPage: React.FC = () => {
  const {
    events,
    activeEventId,
    setActiveEventId,
    createEvent,
    updateEvent,
    updateSubEventLivestream,
    vendors,
    quotations,
    bookings,
    invitationHub,
    addVendorToEventFunction,
    showToast,
  } = useApp();

  const { eventId } = useParams();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const root = pathname.startsWith("/workspace") ? "/workspace" : "/my-events";
  const activeEvent = eventId
    ? events.find((e) => e.id === eventId)
    : events.find((e) => e.id === activeEventId) || events[0];
  React.useEffect(() => {
    if (eventId && activeEvent && eventId !== activeEventId)
      setActiveEventId(eventId);
  }, [eventId, activeEvent, activeEventId, setActiveEventId]);
  const linkedFn = new URLSearchParams(search).get("ceremony");
  const viewScope =
    linkedFn || (!search && activeEvent?.isSingleEventMode)
      ? "subevent"
      : "overview";
  const activeFnId = linkedFn || activeEvent?.functions[0]?.id;
  // Create event Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<EventType>("Wedding");
  const [newDate, setNewDate] = useState(todayInHyderabad());
  const [newLocation, setNewLocation] = useState("Uppal, Hyderabad");
  const [newGuests, setNewGuests] = useState(300);
  const [newBudget, setNewBudget] = useState(500000);
  const [newDesc, setNewDesc] = useState("");
  const [forceSubEvents, setForceSubEvents] = useState(true);

  const [editor, edit] = useState<"parent" | "edit" | "add" | null>(null);
  // Add Vendor / Custom Quote Modal
  const [addVendorOpen, setAddVendorOpen] = useState(false);
  const [vendorCatFilter, setVendorCatFilter] = useState<string>("recommended");
  const [customQuoteVendor, setCustomQuoteVendor] = useState<Vendor | null>(
    null,
  );

  // Tasks & Timeline
  const [newTaskText, setNewTaskText] = useState("");
  const [tlTime, setTlTime] = useState("04:30 PM");
  const [tlTitle, setTlTitle] = useState("");
  const [tlOwner, setTlOwner] = useState("");

  const currentFn = activeEvent?.functions.find((f) => f.id === activeFnId);

  // Aggregate Parent Event Metrics WITHOUT double-counting shared services
  const seenSharedVendorKeys = new Set<string>();
  let estimatedSpend = 0;
  let confirmedAmount = 0;
  let paidAmount = 0;

  (activeEvent?.functions || []).forEach((fn) => {
    fn.vendors.forEach((v) => {
      if (v.sharedSubEventIds && v.sharedSubEventIds.length > 1) {
        const key = `${v.vendorId}-${v.sharedSubEventIds.slice().sort().join(",")}`;
        if (seenSharedVendorKeys.has(key)) return;
        seenSharedVendorKeys.add(key);
      }
      estimatedSpend += v.allocatedAmount;
      if (v.status === "Confirmed" || v.status === "Paid")
        confirmedAmount += v.allocatedAmount;
      paidAmount += v.paidAmount;
    });
  });

  const remainingBudget = (activeEvent?.totalBudget || 0) - estimatedSpend;
  const allChecklist = activeEvent?.functions.flatMap((f) => f.checklist) || [];
  const completedTasks = allChecklist.filter((c) => c.completed).length;
  const progressPct = allChecklist.length
    ? Math.round((completedTasks / allChecklist.length) * 100)
    : 0;

  const parentQuotes = quotations.filter(
    (q) => q.parentEventId === activeEvent?.id,
  );
  const parentBookings = bookings.filter(
    (b) => b.parentEventId === activeEvent?.id,
  );

  const openSubEvent = (fnId: string) => {
    navigate(pathname + "?ceremony=" + encodeURIComponent(fnId), {
      replace: true,
    });
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const issue = planningIssue({
      name: newName,
      date: newDate,
      location: newLocation,
      guests: newGuests,
      budget: newBudget,
    });
    if (issue) {
      showToast("Check the event details", issue, "warning");
      return;
    }
    const evtId = `evt-${Date.now()}`;
    const isMulti = newType === "Wedding" || forceSubEvents;
    const baseFnId = `fn-${Date.now()}`;

    const functions: EventFunction[] =
      newType === "Wedding"
        ? [
            {
              id: `${baseFnId}-1`,
              name: "Haldi",
              description: SUB_EVENT_RECOMMENDATIONS.Haldi.description,
              date: newDate,
              timeSlot: SUB_EVENT_RECOMMENDATIONS.Haldi.defaultTimeSlot,
              venueName: "To Be Confirmed",
              location: newLocation,
              guestCount: Math.max(1, Math.round(newGuests * 0.35)),
              allocatedBudget: allocateWedding(newBudget)[0],
              recommendedCategories:
                SUB_EVENT_RECOMMENDATIONS.Haldi.recommendedCategories,
              vendors: [],
              checklist: SUB_EVENT_RECOMMENDATIONS.Haldi.checklistDefaults.map(
                (t, i) => ({
                  id: `c-${Date.now()}-h${i}`,
                  title: t,
                  completed: false,
                  dueLabel: "21 days before",
                }),
              ),
            },
            {
              id: `${baseFnId}-2`,
              name: "Mehndi",
              description: SUB_EVENT_RECOMMENDATIONS.Mehndi.description,
              date: newDate,
              timeSlot: SUB_EVENT_RECOMMENDATIONS.Mehndi.defaultTimeSlot,
              venueName: "To Be Confirmed",
              location: newLocation,
              guestCount: Math.max(1, Math.round(newGuests * 0.45)),
              allocatedBudget: allocateWedding(newBudget)[0],
              recommendedCategories:
                SUB_EVENT_RECOMMENDATIONS.Mehndi.recommendedCategories,
              vendors: [],
              checklist: SUB_EVENT_RECOMMENDATIONS.Mehndi.checklistDefaults.map(
                (t, i) => ({
                  id: `c-${Date.now()}-m${i}`,
                  title: t,
                  completed: false,
                  dueLabel: "14 days before",
                }),
              ),
            },
            {
              id: `${baseFnId}-3`,
              name: "Wedding Ceremony",
              description:
                SUB_EVENT_RECOMMENDATIONS["Wedding Ceremony"].description,
              date: newDate,
              timeSlot:
                SUB_EVENT_RECOMMENDATIONS["Wedding Ceremony"].defaultTimeSlot,
              venueName: "To Be Confirmed",
              location: newLocation,
              guestCount: newGuests,
              allocatedBudget: allocateWedding(newBudget)[2],
              recommendedCategories:
                SUB_EVENT_RECOMMENDATIONS["Wedding Ceremony"]
                  .recommendedCategories,
              vendors: [],
              checklist: SUB_EVENT_RECOMMENDATIONS[
                "Wedding Ceremony"
              ].checklistDefaults.map((t, i) => ({
                id: `c-${Date.now()}-w${i}`,
                title: t,
                completed: false,
                dueLabel: "30 days before",
              })),
            },
          ]
        : [
            {
              id: baseFnId,
              name: newType,
              description: `Dedicated planning folder for ${newName || newType}.`,
              date: newDate,
              timeSlot: "06:00 PM – 10:30 PM",
              venueName: "To Be Confirmed",
              location: newLocation,
              guestCount: newGuests,
              allocatedBudget: newBudget,
              recommendedCategories:
                getRecommendedCategoriesForSubEvent(newType),
              vendors: [],
              checklist: [
                {
                  id: `t-${Date.now()}-1`,
                  title: `Customize & request quotes for ${newType}`,
                  completed: false,
                  dueLabel: "21 days before",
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
        newDesc ||
        `Parent folder managing ${newType} for ${newGuests} guests in ${newLocation}.`,
      createdAt: new Date().toISOString().slice(0, 10),
      functions,
    };

    createEvent(created);
    navigate(root + "/" + encodeURIComponent(created.id));

    setCreateOpen(false);
    setNewName("");
    setNewDesc("");
  };

  const currentRecCategories =
    currentFn?.recommendedCategories ||
    getRecommendedCategoriesForSubEvent(currentFn?.name || "");

  const approvedVendors = vendors.filter(
    (v) => v.verificationStatus === "approved",
  );
  const modalVendors =
    vendorCatFilter === "recommended"
      ? approvedVendors.filter((v) => currentRecCategories.includes(v.category))
      : vendorCatFilter === "all"
        ? approvedVendors
        : approvedVendors.filter((v) => v.category === vendorCatFilter);

  const handleLivestreamModeChange = (mode: LivestreamMode) => {
    if (!activeEvent || !currentFn) return;
    const prevStream = currentFn.livestream;
    updateSubEventLivestream(activeEvent.id, currentFn.id, {
      mode,
      providerId:
        prevStream?.providerId ||
        (mode === "photo-addon" ? "v-katha-frames-photo" : undefined),
      providerName:
        mode === "photo-addon"
          ? "Included in Photography / Videography Brief"
          : mode === "provider"
            ? "UTSAVLY Certified Livestream Studio"
            : mode === "own"
              ? "Host Self-Managed Stream"
              : undefined,
      accessType: prevStream?.accessType || "Password Protected",
      passcode:
        prevStream?.passcode || `${currentFn.name.slice(0, 4).toUpperCase()}27`,
      streamUrlSlug:
        prevStream?.streamUrlSlug || `${activeEvent.id}-${currentFn.id}-live`,
      startTime: prevStream?.startTime || "08:00 AM",
      endTime: prevStream?.endTime || "12:00 PM",
      recordingEnabled: prevStream?.recordingEnabled ?? true,
      backupNote: prevStream?.backupNote || "Dual 5G bonded uplink",
      allowedGuestGroups: prevStream?.allowedGuestGroups || ["grp-outstation"],
    });
  };

  if (eventId && !activeEvent) {
    return (
      <section className="mx-auto max-w-lg px-5 py-16">
        <h1 className="font-serif-editorial text-3xl font-semibold">
          Event unavailable
        </h1>
        <p className="my-4">
          This link doesn't match an event in this workspace.
        </p>
        <Link
          className="inline-block py-3 font-semibold text-wine underline"
          to={root}
        >
          Return to my events
        </Link>
      </section>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Header & Parent Event Folder Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <h1 className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              My events
            </h1>
            <div className="flex items-center gap-2">
              <FolderOpen className="w-7 h-7 text-wine" />
              <select
                aria-label="Current event"
                value={activeEvent?.id || ""}
                onChange={(e) => {
                  navigate(root + "/" + encodeURIComponent(e.target.value));
                }}
                className="min-w-0 max-w-full min-h-11 truncate font-serif-editorial text-lg sm:text-2xl font-semibold text-ink bg-white border border-shell rounded-xl px-3.5 py-1.5 focus:outline-none focus:border-wine"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.type})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs sm:text-sm text-soft">
              {activeEvent ? (
                <span className="break-words">
                  {activeEvent.name} · {activeEvent.location} ·{" "}
                  {activeEvent.guestCount} guests
                </span>
              ) : (
                "Create your first event to plan ceremonies and track your budget."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/invitations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-shell text-ink text-xs font-semibold hover:border-wine"
            >
              <Mail className="w-4 h-4 text-wine" />
              Invitations & RSVPs
            </Link>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create event
            </button>
          </div>
        </div>

        <BookingPractice
          selected={currentFn?.id}
          schedule={
            activeEvent?.functions.map((currentFn) => ({
              planner: {
                notes: currentFn.notes ?? "",
                tasks: currentFn.checklist.map((t) => ({
                  title: t.title,
                  time: t.dueLabel,
                  owner: "",
                  done: t.completed,
                })),
                timeline: (currentFn.timeline ?? []).map((t) => ({
                  title: t.title,
                  owner: t.owner,
                  time: t.time,
                  done: false,
                })),
                documents: currentFn.documents ?? [],
                assignments: Object.fromEntries(
                  currentFn.vendors.map((v) => [v.vendorId, v.allocatedAmount]),
                ),
              },
              event: activeEvent.id,
              eventDate: activeEvent.date,
              eventLocation: activeEvent.location,
              eventGuests: activeEvent.guestCount,
              eventBudget: activeEvent.totalBudget,
              occasion: activeEvent.type,
              parent: activeEvent.name,
              guests: currentFn.guestCount ?? activeEvent.guestCount,
              location: currentFn.location || activeEvent.location,
              budget: currentFn.allocatedBudget,
              time: currentFn.timeSlot,
              venue: currentFn.venueName,
              id: currentFn.id,
              name: currentFn.name,
              date: currentFn.date,
            })) ?? []
          }
        />
        {activeEvent && (
          <>
            {/* Folder Navigation Bar: Parent Overview vs Individual Sub-Event Folders */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                aria-pressed={viewScope === "overview"}
                onClick={() => {
                  navigate(pathname + "?overview=1", { replace: true });
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  viewScope === "overview"
                    ? "bg-berry text-cream border-wine"
                    : "bg-white text-soft border-shell hover:border-wine"
                }`}
              >
                <Folder className="w-4 h-4" />
                Parent Overview ({activeEvent.functions.length} Function
                {activeEvent.functions.length === 1 ? "" : "s"})
              </button>

              {activeEvent.functions.map((fn) => (
                <button
                  key={fn.id}
                  aria-pressed={
                    viewScope === "subevent" && currentFn?.id === fn.id
                  }
                  type="button"
                  onClick={() => openSubEvent(fn.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    viewScope === "subevent" && currentFn?.id === fn.id
                      ? "luxury-gradient-btn text-cream border-transparent"
                      : "bg-white text-soft border-shell hover:border-wine"
                  }`}
                >
                  <span>{fn.name}</span>
                  <span className="text-[11px] opacity-80">
                    ({fn.vendors.length})
                  </span>
                  {fn.livestream && fn.livestream.mode !== "none" && (
                    <Radio className="w-3.5 h-3.5 text-marigold" />
                  )}
                </button>
              ))}

              <button
                type="button"
                onClick={() => edit("add")}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-cream border border-dashed border-wine/60 text-xs font-semibold text-wine hover:bg-shell/25 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Sub-Event
              </button>
            </div>

            {linkedFn && !currentFn ? (
              <Notice tone="warning">
                Ceremony unavailable. Choose another ceremony.
              </Notice>
            ) : (
              <EventDesk
                key={
                  activeEvent.id +
                  (viewScope === "overview" ? "" : currentFn?.id)
                }
                event={activeEvent}
                fn={viewScope === "subevent" ? currentFn : undefined}
                openEditor={edit}
                onQuote={(vendor, id) => {
                  openSubEvent(id);
                  setCustomQuoteVendor(vendor);
                }}
              />
            )}
            {/* PARENT EVENT OVERVIEW DASHBOARD */}
            {viewScope === "overview" && (
              <div className="space-y-6">
                {/* Parent Financial Aggregation */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5 text-wine" /> Overall
                      Budget
                    </span>
                    <p className="text-xl font-bold text-ink mt-1">
                      {formatINR(activeEvent.totalBudget)}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Combined Est. Spend
                    </span>
                    <p className="text-xl font-bold text-wine mt-1">
                      {formatINR(estimatedSpend)}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Confirmed Vendors
                    </span>
                    <p className="text-xl font-bold text-ink mt-1">
                      {formatINR(confirmedAmount)}
                    </p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Paid Deposits
                    </span>
                    <p className="text-xl font-bold text-[#8A5A1A] mt-1">
                      {formatINR(paidAmount)}
                    </p>
                  </div>
                  <div className="rounded-2xl p-4 bg-berry border border-marigold/45 col-span-2 lg:col-span-1 text-cream">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-petal">
                      Remaining Buffer
                    </span>
                    <p
                      className={`text-xl font-bold mt-1 ${
                        remainingBudget >= 0 ? "text-cream" : "text-[#FECDD3]"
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
                      <span className="text-ink">
                        Overall Planning Progress ({completedTasks} of{" "}
                        {allChecklist.length} tasks done)
                      </span>
                      <span className="text-wine">{progressPct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-shell/35 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-wine to-marigold transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-soft">
                    <span>{parentQuotes.length} Quotations</span>
                    <span>·</span>
                    <span>{parentBookings.length} Confirmed Bookings</span>
                    <span>·</span>
                    <span>
                      {invitationHub.createdInvitations.length} Invitations
                    </span>
                  </div>
                </div>

                {/* Sub-Event Folder Cards Grid */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                      Sub-Event Folders (Independent Budgets & Services)
                    </h2>
                    <button
                      type="button"
                      onClick={() => edit("add")}
                      className="text-xs font-semibold text-wine hover:underline"
                    >
                      + Add Function
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {activeEvent.functions.map((fn) => {
                      const fnSpend = fn.vendors.reduce(
                        (s, v) => s + v.allocatedAmount,
                        0,
                      );
                      const fnPaid = fn.vendors.reduce(
                        (s, v) => s + v.paidAmount,
                        0,
                      );
                      const fnDone = fn.checklist.filter(
                        (c) => c.completed,
                      ).length;

                      return (
                        <div
                          key={fn.id}
                          className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-wine transition-all"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Folder className="w-5 h-5 text-wine" />
                                <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                                  {fn.name}
                                </h3>
                              </div>
                              {fn.livestream &&
                                fn.livestream.mode !== "none" && (
                                  <span className="inline-flex items-center gap-1 bg-shell/35 text-wine text-[10px] font-bold px-2 py-0.5 rounded-full border border-shell">
                                    <Radio className="w-3 h-3" /> Live
                                  </span>
                                )}
                            </div>
                            <p className="text-xs text-muted line-clamp-2">
                              {fn.description}
                            </p>
                            <div className="text-xs text-soft space-y-1 pt-1">
                              <p className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-wine" />
                                {formatShortDate(fn.date)} · {fn.timeSlot}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-marigold" />
                                {fn.venueName}
                              </p>
                              <p className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-control" />
                                {fn.guestCount || activeEvent.guestCount} guests
                              </p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-shell/60 space-y-2.5 text-xs">
                            <div className="flex justify-between">
                              <span className="text-muted">
                                Sub-Event Budget
                              </span>
                              <span className="font-bold text-ink">
                                {formatINR(fn.allocatedBudget)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted">
                                Assigned Spend / Paid
                              </span>
                              <span className="font-semibold text-wine">
                                {formatINR(fnSpend)} / {formatINR(fnPaid)}
                              </span>
                            </div>
                            <div className="flex justify-between text-[11px] text-muted">
                              <span>{fn.vendors.length} service(s)</span>
                              <span>
                                {fnDone}/{fn.checklist.length} tasks done
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => openSubEvent(fn.id)}
                              className="w-full py-2.5 rounded-xl bg-cream border border-shell hover:bg-berry hover:text-cream hover:border-wine text-wine font-semibold transition-colors cursor-pointer"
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
            {viewScope === "subevent" && currentFn && (
              <div className="space-y-6">
                {/* Sub-Event Header & Independent Budget */}
                <div className="glass-card rounded-3xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-wine">
                        {activeEvent.name} → {currentFn.name}
                      </span>
                      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-0.5">
                        {currentFn.name}
                      </h2>
                      <p className="text-xs text-soft mt-1">
                        {currentFn.date} · {currentFn.timeSlot} ·{" "}
                        {currentFn.venueName} ·{" "}
                        {currentFn.location || activeEvent.location} ·{" "}
                        {currentFn.guestCount ?? activeEvent.guestCount} guests
                      </p>
                      <p className="text-xs text-soft mt-1">
                        {currentFn.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="bg-cream border border-shell rounded-xl px-4 py-2">
                        <label className="block text-[10px] uppercase text-muted">
                          {currentFn.name} Budget (Editable)
                        </label>
                        <input
                          type="number"
                          step={5000}
                          aria-label="Ceremony budget"
                          min="0"
                          value={currentFn.allocatedBudget}
                          onChange={(e) =>
                            updateEvent({
                              ...activeEvent,
                              functions: activeEvent.functions.map((f) =>
                                f.id === currentFn.id
                                  ? {
                                      ...f,
                                      allocatedBudget:
                                        Number(e.target.value) || 0,
                                    }
                                  : f,
                              ),
                            })
                          }
                          className="w-32 bg-transparent text-base font-bold text-wine focus:outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setVendorCatFilter("recommended");
                          setAddVendorOpen(true);
                        }}
                        className="px-4 py-3 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Add / Customize Service
                      </button>
                    </div>
                  </div>

                  {/* Recommended Services Specific to This Sub-Event */}
                  <div className="pt-3 border-t border-shell/60">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                      Recommended Services for {currentFn.name} (Click to
                      discover or customize):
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
                            className="px-3 py-1.5 rounded-full bg-cream border border-shell hover:border-wine text-xs font-medium text-ink transition-colors cursor-pointer"
                          >
                            + {catInfo?.shortName || slug}
                          </button>
                        );
                      })}
                      <Link
                        to="/explore"
                        className="px-3 py-1.5 rounded-full bg-shell/35 border border-shell text-xs font-semibold text-wine"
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
                        <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                          Assigned Services & Spending (
                          {currentFn.vendors.length})
                        </h3>
                      </div>

                      {currentFn.vendors.length === 0 ? (
                        <div className="py-10 text-center space-y-3 bg-cream rounded-2xl border border-dashed border-shell">
                          <p className="text-sm text-soft">
                            No services attached to {currentFn.name} yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setVendorCatFilter("recommended");
                              setAddVendorOpen(true);
                            }}
                            className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                          >
                            Browse Recommended Services for {currentFn.name}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {currentFn.vendors.map((vItem) => {
                            const fullVendor = vendors.find(
                              (v) => v.id === vItem.vendorId,
                            );
                            return (
                              <div
                                key={vItem.vendorId}
                                className="p-4 rounded-2xl bg-cream border border-shell/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="space-y-1">
                                  <Link
                                    to={`/vendor/${vItem.vendorId}`}
                                    className="text-sm font-semibold text-ink hover:text-wine"
                                  >
                                    {vItem.vendorName}
                                  </Link>
                                  <p className="text-xs text-muted">
                                    {getCategoryBySlug(vItem.category)?.name ||
                                      vItem.category}
                                  </p>
                                  {fullVendor && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCustomQuoteVendor(fullVendor)
                                      }
                                      className="text-[11px] font-semibold text-wine hover:underline"
                                    >
                                      Customize Requirement & Get Quote →
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  <div>
                                    <label className="block text-[10px] uppercase text-muted">
                                      Allocated
                                    </label>
                                    <input
                                      type="number"
                                      step={1000}
                                      value={vItem.allocatedAmount}
                                      onChange={(e) =>
                                        updateEvent({
                                          ...activeEvent,
                                          functions: activeEvent.functions.map(
                                            (f) =>
                                              f.id === currentFn.id
                                                ? {
                                                    ...f,
                                                    vendors: f.vendors.map(
                                                      (v) =>
                                                        v.vendorId ===
                                                        vItem.vendorId
                                                          ? {
                                                              ...v,
                                                              allocatedAmount:
                                                                Number(
                                                                  e.target
                                                                    .value,
                                                                ),
                                                            }
                                                          : v,
                                                    ),
                                                  }
                                                : f,
                                          ),
                                        })
                                      }
                                      className="w-28 px-2.5 py-1.5 text-xs font-semibold bg-white border border-shell rounded-lg text-ink"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] uppercase text-muted">
                                      Paid
                                    </label>
                                    <input
                                      type="number"
                                      step={1000}
                                      value={vItem.paidAmount}
                                      onChange={(e) =>
                                        updateEvent({
                                          ...activeEvent,
                                          functions: activeEvent.functions.map(
                                            (f) =>
                                              f.id === currentFn.id
                                                ? {
                                                    ...f,
                                                    vendors: f.vendors.map(
                                                      (v) =>
                                                        v.vendorId ===
                                                        vItem.vendorId
                                                          ? {
                                                              ...v,
                                                              paidAmount:
                                                                Number(
                                                                  e.target
                                                                    .value,
                                                                ),
                                                            }
                                                          : v,
                                                    ),
                                                  }
                                                : f,
                                          ),
                                        })
                                      }
                                      className="w-24 px-2.5 py-1.5 text-xs font-semibold bg-white border border-shell rounded-lg text-ink"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] uppercase text-muted">
                                      Status
                                    </label>
                                    <select
                                      value={vItem.status}
                                      onChange={(e) =>
                                        updateEvent({
                                          ...activeEvent,
                                          functions: activeEvent.functions.map(
                                            (f) =>
                                              f.id === currentFn.id
                                                ? {
                                                    ...f,
                                                    vendors: f.vendors.map(
                                                      (v) =>
                                                        v.vendorId ===
                                                        vItem.vendorId
                                                          ? {
                                                              ...v,
                                                              status: e.target
                                                                .value as EventFunctionVendor["status"],
                                                            }
                                                          : v,
                                                    ),
                                                  }
                                                : f,
                                          ),
                                        })
                                      }
                                      className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-shell rounded-lg text-ink"
                                    >
                                      <option value="Shortlisted">
                                        Shortlisted
                                      </option>
                                      <option value="Quote Requested">
                                        Quote Requested
                                      </option>
                                      <option value="Confirmed">
                                        Confirmed
                                      </option>
                                      <option value="Paid">Paid</option>
                                    </select>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateEvent({
                                        ...activeEvent,
                                        functions: activeEvent.functions.map(
                                          (f) =>
                                            f.id === currentFn.id
                                              ? {
                                                  ...f,
                                                  vendors: f.vendors.filter(
                                                    (v) =>
                                                      v.vendorId !==
                                                      vItem.vendorId,
                                                  ),
                                                }
                                              : f,
                                        ),
                                      })
                                    }
                                    className="p-2 rounded-lg text-control hover:text-rose-700 mt-3.5"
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
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-wine">
                            <Radio className="w-4 h-4" />
                            Sub-Event Livestream Settings
                          </span>
                          <h3 className="font-serif-editorial text-xl font-semibold text-ink mt-1">
                            Would you like to make {currentFn.name} available to
                            guests who cannot attend in person?
                          </h3>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(
                          [
                            { id: "none", label: "No livestream required" },
                            {
                              id: "own",
                              label: "I will arrange my own livestream",
                            },
                            {
                              id: "provider",
                              label: "Find a livestreaming service provider",
                            },
                            {
                              id: "photo-addon",
                              label: "Add livestreaming to photography/video",
                            },
                          ] as { id: LivestreamMode; label: string }[]
                        ).map((opt) => {
                          const active =
                            (currentFn.livestream?.mode || "none") === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleLivestreamModeChange(opt.id)}
                              className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                                active
                                  ? "bg-berry border-wine text-cream"
                                  : "bg-cream border-shell text-ink hover:border-wine"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {currentFn.livestream &&
                        currentFn.livestream.mode !== "none" && (
                          <div className="p-4 rounded-xl bg-cream border border-shell space-y-3 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[11px] text-muted mb-1">
                                  Privacy & Access Control
                                </label>
                                <select
                                  value={currentFn.livestream.accessType}
                                  onChange={(e) =>
                                    updateSubEventLivestream(
                                      activeEvent.id,
                                      currentFn.id,
                                      {
                                        ...currentFn.livestream!,
                                        accessType: e.target
                                          .value as typeof currentFn.livestream.accessType,
                                      },
                                    )
                                  }
                                  className="w-full px-2.5 py-2 bg-white border border-shell rounded-lg text-ink"
                                >
                                  <option>Private Invite-Only</option>
                                  <option>Password Protected</option>
                                  <option>OTP Verified Guests</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[11px] text-muted mb-1">
                                  Viewer Passcode
                                </label>
                                <input
                                  type="text"
                                  value={currentFn.livestream.passcode}
                                  onChange={(e) =>
                                    updateSubEventLivestream(
                                      activeEvent.id,
                                      currentFn.id,
                                      {
                                        ...currentFn.livestream!,
                                        passcode: e.target.value,
                                      },
                                    )
                                  }
                                  className="w-full px-2.5 py-2 font-mono bg-white border border-shell rounded-lg text-wine font-bold"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-muted mb-1">
                                  Stream Window
                                </label>
                                <input
                                  type="text"
                                  value={`${currentFn.livestream.startTime} – ${currentFn.livestream.endTime}`}
                                  readOnly
                                  className="w-full px-2.5 py-2 bg-white border border-shell rounded-lg text-soft"
                                />
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <label className="inline-flex items-center gap-2 text-ink">
                                <input
                                  type="checkbox"
                                  checked={
                                    currentFn.livestream.recordingEnabled
                                  }
                                  onChange={(e) =>
                                    updateSubEventLivestream(
                                      activeEvent.id,
                                      currentFn.id,
                                      {
                                        ...currentFn.livestream!,
                                        recordingEnabled: e.target.checked,
                                      },
                                    )
                                  }
                                  className="accent-wine"
                                />
                                Enable Cloud Recording Archive
                              </label>
                              <Link
                                to="/invitations"
                                className="text-xs font-semibold text-wine hover:underline"
                              >
                                Included automatically in {currentFn.name}{" "}
                                Invitations →
                              </Link>
                            </div>
                          </div>
                        )}
                    </div>

                    {/* Sub-Event Collaborative Timeline */}
                    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
                      <h3 className="font-serif-editorial text-xl font-semibold text-ink">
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
                                        owner: tlOwner.trim() || "Coordinator",
                                        status: "Scheduled",
                                      },
                                    ],
                                  }
                                : f,
                            ),
                          });
                          setTlTitle("");
                          setTlOwner("");
                        }}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2"
                      >
                        <input
                          type="text"
                          value={tlTime}
                          onChange={(e) => setTlTime(e.target.value)}
                          className="sm:col-span-2 px-3 py-2 text-xs bg-cream border border-shell rounded-xl text-ink"
                        />
                        <input
                          type="text"
                          value={tlTitle}
                          onChange={(e) => setTlTitle(e.target.value)}
                          placeholder="Task or ceremony slot..."
                          className="sm:col-span-5 px-3 py-2 text-xs bg-cream border border-shell rounded-xl text-ink placeholder:text-control"
                        />
                        <input
                          type="text"
                          value={tlOwner}
                          onChange={(e) => setTlOwner(e.target.value)}
                          placeholder="Vendor / Owner"
                          className="sm:col-span-3 px-3 py-2 text-xs bg-cream border border-shell rounded-xl text-ink placeholder:text-control"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-2 px-3 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                        >
                          Add Slot
                        </button>
                      </form>

                      <div className="space-y-2">
                        {(currentFn.timeline || []).map((slot) => (
                          <div
                            key={slot.id}
                            className="p-3 rounded-xl bg-cream border border-shell/80 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-3">
                              <span className="px-2.5 py-1 rounded-lg bg-shell/40 text-wine font-bold">
                                {slot.time}
                              </span>
                              <div>
                                <p className="font-semibold text-ink">
                                  {slot.title}
                                </p>
                                <p className="text-muted">{slot.owner}</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="quiet"
                                onClick={() =>
                                  updateEvent({
                                    ...activeEvent,
                                    functions: activeEvent.functions.map((f) =>
                                      f.id !== currentFn.id
                                        ? f
                                        : {
                                            ...f,
                                            timeline: f.timeline?.map((t) =>
                                              t.id === slot.id
                                                ? {
                                                    ...t,
                                                    status:
                                                      t.status === "Completed"
                                                        ? "Scheduled"
                                                        : "Completed",
                                                  }
                                                : t,
                                            ),
                                          },
                                    ),
                                  })
                                }
                              >
                                {slot.status === "Completed"
                                  ? "Reopen"
                                  : "Complete"}
                              </Button>
                              <Button
                                variant="quiet"
                                aria-label={"Remove " + slot.title}
                                onClick={() =>
                                  updateEvent({
                                    ...activeEvent,
                                    functions: activeEvent.functions.map((f) =>
                                      f.id !== currentFn.id
                                        ? f
                                        : {
                                            ...f,
                                            timeline: f.timeline?.filter(
                                              (t) => t.id !== slot.id,
                                            ),
                                          },
                                    ),
                                  })
                                }
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Checklist + Notes */}
                  <div className="lg:col-span-4 space-y-5">
                    <div className="glass-card rounded-2xl p-5 space-y-4">
                      <h3 className="font-serif-editorial text-xl font-semibold text-ink">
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
                                        dueLabel: "Custom task",
                                      },
                                    ],
                                  }
                                : f,
                            ),
                          });
                          setNewTaskText("");
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={newTaskText}
                          onChange={(e) => setNewTaskText(e.target.value)}
                          aria-label="New task"
                          placeholder="Add task..."
                          className="flex-1 px-3 py-2 text-xs bg-cream border border-shell rounded-xl text-ink placeholder:text-control"
                        />
                        <button
                          type="submit"
                          className="px-3 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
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
                                ? "bg-shell/25 border-shell"
                                : "bg-cream border-shell/70"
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
                                            c.id === item.id
                                              ? {
                                                  ...c,
                                                  completed: !c.completed,
                                                }
                                              : c,
                                          ),
                                        }
                                      : f,
                                  ),
                                })
                              }
                              className="flex items-start gap-2.5 text-left flex-1"
                            >
                              <span
                                className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${
                                  item.completed
                                    ? "bg-berry border-wine text-cream"
                                    : "border-wine/50"
                                }`}
                              >
                                {item.completed && (
                                  <Check className="w-3 h-3" />
                                )}
                              </span>
                              <div>
                                <p
                                  className={`text-xs font-medium ${
                                    item.completed
                                      ? "line-through text-control"
                                      : "text-ink"
                                  }`}
                                >
                                  {item.title}
                                </p>
                                <span className="text-[10px] text-muted">
                                  {item.dueLabel}
                                </span>
                              </div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-5 space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-wine flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-wine" />
                        {currentFn.name} Notes & Documents
                      </h3>
                      <textarea
                        rows={3}
                        value={currentFn.notes || ""}
                        onChange={(e) =>
                          updateEvent({
                            ...activeEvent,
                            functions: activeEvent.functions.map((f) =>
                              f.id === currentFn.id
                                ? { ...f, notes: e.target.value }
                                : f,
                            ),
                          })
                        }
                        placeholder="Add venue instructions, ritual reminders, or document notes..."
                        className="w-full px-3 py-2 text-xs bg-cream border border-shell rounded-xl text-ink placeholder:text-control"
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
        subtitle="Weddings start with Haldi, Mehndi and the wedding ceremony. You can change dates and budgets individually."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <TextField
            label="Event Name"
            pattern=".*\S.*"
            required
            placeholder="e.g. Wedding reception"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              label="Occasion Type"
              value={newType}
              onChange={(e) => {
                const val = e.target.value as EventType;
                setNewType(val);
                setForceSubEvents(val === "Wedding");
              }}
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Date"
              type="date"
              required
              min={todayInHyderabad()}
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
            <SelectField
              label="Locality"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
            >
              {HYDERABAD_LOCALITIES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Guest Count"
              type="number"
              required
              min={1}
              value={newGuests}
              onChange={(e) => setNewGuests(Number(e.target.value))}
            />
          </div>
          <TextField
            label="Overall Budget"
            icon={<IndianRupee />}
            hint={formatINR(newBudget)}
            type="number"
            min={0}
            required
            value={newBudget}
            onChange={(e) => setNewBudget(Number(e.target.value))}
          />
          {newType !== "Wedding" && (
            <label className="flex items-center gap-2 text-xs text-soft">
              <input
                type="checkbox"
                checked={forceSubEvents}
                onChange={(e) => setForceSubEvents(e.target.checked)}
                className="accent-wine"
              />
              Organize with multiple sub-events (leave unchecked for simple
              single-event services)
            </label>
          )}
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Event Folder</Button>
          </div>
        </form>
      </Modal>

      {editor && activeEvent && (
        <EventEditor
          event={activeEvent}
          ceremony={editor === "edit" ? currentFn : undefined}
          adding={editor === "add"}
          onClose={() => edit(null)}
          select={openSubEvent}
        />
      )}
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
              onClick={() => setVendorCatFilter("recommended")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                vendorCatFilter === "recommended"
                  ? "bg-berry text-cream"
                  : "bg-cream text-soft border border-shell"
              }`}
            >
              Recommended for {currentFn?.name}
            </button>
            <button
              type="button"
              onClick={() => setVendorCatFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                vendorCatFilter === "all"
                  ? "bg-berry text-cream"
                  : "bg-cream text-soft border border-shell"
              }`}
            >
              All Vendors
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
            {modalVendors.map((v) => {
              const alreadyAdded = currentFn?.vendors.some(
                (fv) => fv.vendorId === v.id,
              );
              return (
                <div
                  key={v.id}
                  className="p-3.5 rounded-xl bg-cream border border-shell flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{v.name}</p>
                    <p className="text-xs text-muted">
                      {getCategoryBySlug(v.category)?.shortName} ·{" "}
                      {v.locality.split(",")[0]}
                    </p>
                    <p className="text-xs font-bold text-wine mt-1">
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
                      className="flex-1 py-1.5 rounded-lg luxury-gradient-btn text-cream text-[11px] font-semibold"
                    >
                      Build Custom Quote
                    </button>
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => {
                        if (activeEvent && currentFn) {
                          addVendorToEventFunction(
                            activeEvent.id,
                            currentFn.id,
                            v,
                          );
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-shell text-xs font-semibold text-ink disabled:opacity-50"
                    >
                      {alreadyAdded ? "Added" : "Shortlist"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      <CustomQuoteBuilderModal
        key={[activeEvent?.id, currentFn?.id, customQuoteVendor?.id].join(":")}
        vendor={customQuoteVendor}
        open={Boolean(customQuoteVendor)}
        onClose={() => setCustomQuoteVendor(null)}
        defaultParentEventId={activeEvent?.id}
        defaultSubEventId={currentFn?.id}
      />
    </PageTransition>
  );
};
