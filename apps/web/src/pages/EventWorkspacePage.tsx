import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Check,
  Clock,
  IndianRupee,
  Mail,
  MapPin,
  Plus,
  Radio,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from "../data/brand";
import { getCategoryBySlug } from "../data/categories";
import { formatINR, formatShortDate } from "../utils/format";
import { Modal } from "../components/ui/Modal";
import { PageTransition } from "../components/ui/PageTransition";
import {
  EventFunction,
  EventFunctionVendor,
  EventType,
  PlannedEvent,
} from "../types";

const FUNCTION_TEMPLATES = [
  "Haldi",
  "Mehndi",
  "Sangeet",
  "Wedding",
  "Reception",
];

export const EventWorkspacePage: React.FC = () => {
  const {
    events,
    activeEventId,
    setActiveEventId,
    createEvent,
    updateEvent,
    vendors,
    addVendorToEventFunction,
    showToast,
  } = useApp();

  const activeEvent = events.find((e) => e.id === activeEventId) || events[0];
  const [activeFnId, setActiveFnId] = useState<string>(
    activeEvent?.functions[0]?.id || "",
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<EventType>("Wedding");
  const [newDate, setNewDate] = useState("2027-02-21");
  const [newLocation, setNewLocation] = useState("Uppal, Hyderabad");
  const [newGuests, setNewGuests] = useState(300);
  const [newBudget, setNewBudget] = useState(500000);
  const [newDesc, setNewDesc] = useState("");

  const [addVendorOpen, setAddVendorOpen] = useState(false);
  const [addFnOpen, setAddFnOpen] = useState(false);
  const [customFnName, setCustomFnName] = useState("Sangeet");
  const [customFnBudget, setCustomFnBudget] = useState(80000);
  const [newTaskText, setNewTaskText] = useState("");
  const [tlTime, setTlTime] = useState("04:30 PM");
  const [tlTitle, setTlTitle] = useState("");
  const [tlOwner, setTlOwner] = useState("");

  const currentFn =
    activeEvent?.functions.find((f) => f.id === activeFnId) ||
    activeEvent?.functions[0];

  // Overall Metrics across all functions of activeEvent
  const allVendors = activeEvent?.functions.flatMap((f) => f.vendors) || [];
  const estimatedSpend = allVendors.reduce((s, v) => s + v.allocatedAmount, 0);
  const confirmedAmount = allVendors
    .filter((v) => v.status === "Confirmed" || v.status === "Paid")
    .reduce((s, v) => s + v.allocatedAmount, 0);
  const paidAmount = allVendors.reduce((s, v) => s + v.paidAmount, 0);
  const remainingBudget = (activeEvent?.totalBudget || 0) - estimatedSpend;

  const allChecklist = activeEvent?.functions.flatMap((f) => f.checklist) || [];
  const completedTasks = allChecklist.filter((c) => c.completed).length;
  const progressPct = allChecklist.length
    ? Math.round((completedTasks / allChecklist.length) * 100)
    : 0;

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const evtId = `evt-${Date.now()}`;
    const fnId = `fn-${Date.now()}`;
    const created: PlannedEvent = {
      id: evtId,
      name: newName.trim() || `${newType} Celebration`,
      type: newType,
      date: newDate,
      location: newLocation,
      guestCount: newGuests,
      totalBudget: newBudget,
      description:
        newDesc ||
        `Organizing ${newType} for ${newGuests} guests in ${newLocation}.`,
      createdAt: new Date().toISOString().slice(0, 10),
      functions:
        newType === "Wedding"
          ? [
              {
                id: `${fnId}-1`,
                name: "Haldi",
                date: newDate,
                timeSlot: "09:30 AM – 12:30 PM",
                venueName: "To Be Confirmed",
                allocatedBudget: Math.round(newBudget * 0.12),
                vendors: [],
                checklist: [
                  {
                    id: `t-${Date.now()}-1`,
                    title: "Book Haldi marigold decor",
                    completed: false,
                    dueLabel: "30 days before",
                  },
                ],
              },
              {
                id: `${fnId}-2`,
                name: "Mehndi",
                date: newDate,
                timeSlot: "04:00 PM – 08:00 PM",
                venueName: "To Be Confirmed",
                allocatedBudget: Math.round(newBudget * 0.14),
                vendors: [],
                checklist: [
                  {
                    id: `t-${Date.now()}-2`,
                    title: "Confirm Mehndi artist team",
                    completed: false,
                    dueLabel: "20 days before",
                  },
                ],
              },
              {
                id: `${fnId}-3`,
                name: "Wedding",
                date: newDate,
                timeSlot: "07:30 AM – 02:00 PM",
                venueName: "To Be Confirmed",
                allocatedBudget: Math.round(newBudget * 0.74),
                vendors: [],
                checklist: [
                  {
                    id: `t-${Date.now()}-3`,
                    title: "Finalize function hall & caterer",
                    completed: false,
                    dueLabel: "45 days before",
                  },
                ],
              },
            ]
          : [
              {
                id: fnId,
                name: newType,
                date: newDate,
                timeSlot: "06:00 PM – 10:30 PM",
                venueName: "To Be Confirmed",
                allocatedBudget: newBudget,
                vendors: [],
                checklist: [
                  {
                    id: `t-${Date.now()}-1`,
                    title: "Shortlist venue & catering",
                    completed: false,
                    dueLabel: "21 days before",
                  },
                ],
              },
            ],
    };
    createEvent(created);
    setActiveFnId(created.functions[0].id);
    setCreateOpen(false);
    setNewName("");
    setNewDesc("");
  };

  const handleAddFunction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    const fn: EventFunction = {
      id: `fn-${Date.now()}`,
      name: customFnName,
      date: activeEvent.date,
      timeSlot: "06:30 PM – 11:00 PM",
      venueName: "To Be Confirmed",
      allocatedBudget: customFnBudget,
      vendors: [],
      checklist: [
        {
          id: `chk-${Date.now()}`,
          title: `Confirm ${customFnName} entertainment & decor`,
          completed: false,
          dueLabel: "20 days before",
        },
      ],
    };
    updateEvent({ ...activeEvent, functions: [...activeEvent.functions, fn] });
    setActiveFnId(fn.id);
    setAddFnOpen(false);
    showToast(`Added ${customFnName} function`, undefined, "success");
  };

  const handleToggleChecklist = (fnId: string, itemId: string) => {
    if (!activeEvent) return;
    updateEvent({
      ...activeEvent,
      functions: activeEvent.functions.map((f) =>
        f.id === fnId
          ? {
              ...f,
              checklist: f.checklist.map((c) =>
                c.id === itemId ? { ...c, completed: !c.completed } : c,
              ),
            }
          : f,
      ),
    });
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !currentFn || !newTaskText.trim()) return;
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
  };

  const handleDeleteTask = (fnId: string, itemId: string) => {
    if (!activeEvent) return;
    updateEvent({
      ...activeEvent,
      functions: activeEvent.functions.map((f) =>
        f.id === fnId
          ? { ...f, checklist: f.checklist.filter((c) => c.id !== itemId) }
          : f,
      ),
    });
  };

  const handleUpdateVendorEntry = (
    fnId: string,
    vendorId: string,
    patch: Partial<EventFunctionVendor>,
  ) => {
    if (!activeEvent) return;
    updateEvent({
      ...activeEvent,
      functions: activeEvent.functions.map((f) =>
        f.id === fnId
          ? {
              ...f,
              vendors: f.vendors.map((v) =>
                v.vendorId === vendorId ? { ...v, ...patch } : v,
              ),
            }
          : f,
      ),
    });
  };

  const handleRemoveVendorEntry = (fnId: string, vendorId: string) => {
    if (!activeEvent) return;
    updateEvent({
      ...activeEvent,
      functions: activeEvent.functions.map((f) =>
        f.id === fnId
          ? { ...f, vendors: f.vendors.filter((v) => v.vendorId !== vendorId) }
          : f,
      ),
    });
  };

  const approvedVendors = vendors.filter(
    (v) => v.verificationStatus === "approved",
  );

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Header & Event Selector */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              Event Planning Workspace
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={activeEvent?.id || ""}
                onChange={(e) => {
                  setActiveEventId(e.target.value);
                  const next = events.find((ev) => ev.id === e.target.value);
                  if (next?.functions[0]) setActiveFnId(next.functions[0].id);
                }}
                className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink bg-transparent border-b-2 border-shell focus:border-wine focus:outline-none pr-6 py-0.5"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name}
                  </option>
                ))}
              </select>
            </div>
            {activeEvent && (
              <p className="text-xs sm:text-sm text-[#5A605A] flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-wine" />
                  {formatShortDate(activeEvent.date)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-henna" />
                  {activeEvent.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-wine" />
                  {activeEvent.guestCount} guests
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/invitations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-shell text-ink text-xs font-semibold hover:border-wine"
            >
              <Mail className="w-4 h-4 text-henna" />
              Invites & UPI Gifts
            </Link>
            <Link
              to="/ai-planner"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-petal text-wine text-xs font-semibold hover:bg-[#dce6db] transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI Planner
            </Link>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-wine text-white text-xs font-semibold hover:bg-deep transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </button>
          </div>
        </div>

        {activeEvent && (
          <>
            {/* Financial & Progress Overview Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              <div className="bg-white border border-petal rounded-2xl p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-wine" /> Overall Budget
                </span>
                <p className="text-xl font-bold text-ink mt-1">
                  {formatINR(activeEvent.totalBudget)}
                </p>
              </div>
              <div className="bg-white border border-petal rounded-2xl p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Estimated Spending
                </span>
                <p className="text-xl font-bold text-wine mt-1">
                  {formatINR(estimatedSpend)}
                </p>
              </div>
              <div className="bg-white border border-petal rounded-2xl p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Confirmed Bookings
                </span>
                <p className="text-xl font-bold text-ink mt-1">
                  {formatINR(confirmedAmount)}
                </p>
              </div>
              <div className="bg-white border border-petal rounded-2xl p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Paid Amount
                </span>
                <p className="text-xl font-bold text-marigold mt-1">
                  {formatINR(paidAmount)}
                </p>
              </div>
              <div className="bg-petal border border-[#D4E2D3] rounded-2xl p-4 col-span-2 lg:col-span-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-wine">
                  Remaining Budget
                </span>
                <p
                  className={`text-xl font-bold mt-1 ${
                    remainingBudget >= 0 ? "text-wine" : "text-henna"
                  }`}
                >
                  {formatINR(remainingBudget)}
                </p>
              </div>
            </div>

            {/* Planning Progress Bar */}
            <div className="bg-white border border-petal rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-ink">
                    Planning Progress ({completedTasks} of {allChecklist.length}{" "}
                    tasks done)
                  </span>
                  <span className="text-wine">{progressPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F1F0EC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-wine transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-muted shrink-0">
                {allChecklist.length - completedTasks} pending tasks across{" "}
                {activeEvent.functions.length} functions
              </p>
            </div>

            {/* Multi-Function Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {activeEvent.functions.map((fn) => (
                <button
                  key={fn.id}
                  type="button"
                  onClick={() => setActiveFnId(fn.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    currentFn?.id === fn.id
                      ? "bg-wine text-white border-wine"
                      : "bg-white text-ink border-petal hover:border-wine"
                  }`}
                >
                  {fn.name} ({fn.vendors.length})
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAddFnOpen(true)}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-cream border border-dashed border-marigold text-xs font-semibold text-wine hover:bg-petal whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Function
              </button>
            </div>

            {/* Active Function Workspace */}
            {currentFn && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Function Vendors & Spending */}
                <div className="lg:col-span-8 bg-white border border-petal rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F1F0EC]">
                    <div>
                      <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                        {currentFn.name} — Vendors & Spending
                      </h2>
                      <p className="text-xs text-muted flex flex-wrap items-center gap-3 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-wine" />
                          {formatShortDate(currentFn.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-marigold" />
                          {currentFn.timeSlot}
                        </span>
                        <span>
                          Target Budget: {formatINR(currentFn.allocatedBudget)}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAddVendorOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-wine text-white text-xs font-semibold hover:bg-deep cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Vendor
                    </button>
                  </div>

                  {currentFn.vendors.length === 0 ? (
                    <div className="py-10 text-center space-y-3 bg-cream rounded-2xl border border-dashed border-shell">
                      <p className="text-sm font-medium text-ink">
                        No vendors assigned to {currentFn.name} yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => setAddVendorOpen(true)}
                        className="px-4 py-2 rounded-xl bg-wine text-white text-xs font-semibold"
                      >
                        Select from Marketplace
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {currentFn.vendors.map((vItem) => (
                        <div
                          key={vItem.vendorId}
                          className="p-4 rounded-2xl bg-cream border border-[#ECE8DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <div>
                              <label className="block text-[10px] uppercase text-muted">
                                Est. Cost
                              </label>
                              <input
                                type="number"
                                step={1000}
                                value={vItem.allocatedAmount}
                                onChange={(e) =>
                                  handleUpdateVendorEntry(
                                    currentFn.id,
                                    vItem.vendorId,
                                    {
                                      allocatedAmount: Number(e.target.value),
                                    },
                                  )
                                }
                                className="w-28 px-2.5 py-1.5 text-xs font-semibold bg-white border border-shell rounded-lg"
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
                                  handleUpdateVendorEntry(
                                    currentFn.id,
                                    vItem.vendorId,
                                    {
                                      paidAmount: Number(e.target.value),
                                    },
                                  )
                                }
                                className="w-24 px-2.5 py-1.5 text-xs font-semibold bg-white border border-shell rounded-lg"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] uppercase text-muted">
                                Status
                              </label>
                              <select
                                value={vItem.status}
                                onChange={(e) =>
                                  handleUpdateVendorEntry(
                                    currentFn.id,
                                    vItem.vendorId,
                                    {
                                      status: e.target
                                        .value as EventFunctionVendor["status"],
                                    },
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-shell rounded-lg"
                              >
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Quote Requested">
                                  Quote Requested
                                </option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Paid">Paid</option>
                              </select>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveVendorEntry(
                                  currentFn.id,
                                  vItem.vendorId,
                                )
                              }
                              className="p-2 rounded-lg text-muted hover:text-henna hover:bg-white mt-3.5"
                              aria-label="Remove vendor"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Function Checklist */}
                <div className="lg:col-span-4 bg-white border border-petal rounded-2xl p-5 sm:p-6 space-y-4">
                  <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                    {currentFn.name} Checklist
                  </h3>

                  <form onSubmit={handleAddTask} className="flex gap-2">
                    <input
                      type="text"
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      placeholder="Add task..."
                      className="flex-1 px-3 py-2 text-xs bg-cream border border-petal rounded-xl focus:outline-none focus:border-wine"
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-xl bg-wine text-white text-xs font-semibold"
                    >
                      Add
                    </button>
                  </form>

                  <div className="space-y-2">
                    {currentFn.checklist.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border flex items-start justify-between gap-2.5 transition-colors ${
                          item.completed
                            ? "bg-petal/50 border-[#D4E2D3]"
                            : "bg-cream border-[#ECE8DF]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleChecklist(currentFn.id, item.id)
                          }
                          className="flex items-start gap-2.5 text-left flex-1"
                        >
                          <span
                            className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${
                              item.completed
                                ? "bg-wine border-wine text-white"
                                : "bg-white border-[#C8C4BA]"
                            }`}
                          >
                            {item.completed && <Check className="w-3 h-3" />}
                          </span>
                          <div>
                            <p
                              className={`text-xs font-medium ${
                                item.completed
                                  ? "line-through text-muted"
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
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteTask(currentFn.id, item.id)
                          }
                          className="text-muted hover:text-henna p-0.5"
                          aria-label="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Collaborative Vendor Run-Sheet / Day-Wise Timeline & Livestream */}
                <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 bg-white border border-petal rounded-2xl p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                        {currentFn.name} — Collaborative Vendor Timeline
                      </h3>
                      <p className="text-xs text-muted">
                        Shared run-sheet so decorator rigging, catering arrival,
                        and rituals stay synchronized.
                      </p>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!activeEvent || !tlTitle.trim()) return;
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
                                      owner:
                                        tlOwner.trim() || "Family Coordinator",
                                      status: "Scheduled",
                                    },
                                  ],
                                }
                              : f,
                          ),
                        });
                        setTlTitle("");
                        setTlOwner("");
                        showToast("Timeline slot added", undefined, "success");
                      }}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2"
                    >
                      <input
                        type="text"
                        value={tlTime}
                        onChange={(e) => setTlTime(e.target.value)}
                        placeholder="08:00 AM"
                        className="sm:col-span-2 px-3 py-2 text-xs bg-cream border border-petal rounded-xl"
                      />
                      <input
                        type="text"
                        value={tlTitle}
                        onChange={(e) => setTlTitle(e.target.value)}
                        placeholder="Milestone or vendor task..."
                        className="sm:col-span-5 px-3 py-2 text-xs bg-cream border border-petal rounded-xl"
                      />
                      <input
                        type="text"
                        value={tlOwner}
                        onChange={(e) => setTlOwner(e.target.value)}
                        placeholder="Assigned vendor / owner"
                        className="sm:col-span-3 px-3 py-2 text-xs bg-cream border border-petal rounded-xl"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-2 px-3 py-2 rounded-xl bg-wine text-white text-xs font-semibold"
                      >
                        Add Slot
                      </button>
                    </form>

                    <div className="space-y-2.5">
                      {(currentFn.timeline || []).length === 0 ? (
                        <p className="text-xs text-muted">
                          No timeline slots yet for {currentFn.name}.
                        </p>
                      ) : (
                        (currentFn.timeline || []).map((slot) => (
                          <div
                            key={slot.id}
                            className="p-3.5 rounded-xl bg-cream border border-[#ECE8DF] flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3">
                              <span className="px-2.5 py-1 rounded-lg bg-petal text-wine text-xs font-bold">
                                {slot.time}
                              </span>
                              <div>
                                <p className="text-xs sm:text-sm font-semibold text-ink">
                                  {slot.title}
                                </p>
                                <p className="text-[11px] text-muted">
                                  {slot.owner}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus =
                                  slot.status === "Scheduled"
                                    ? "Confirmed"
                                    : slot.status === "Confirmed"
                                      ? "Completed"
                                      : "Scheduled";
                                updateEvent({
                                  ...activeEvent,
                                  functions: activeEvent.functions.map((f) =>
                                    f.id === currentFn.id
                                      ? {
                                          ...f,
                                          timeline: (f.timeline || []).map(
                                            (t) =>
                                              t.id === slot.id
                                                ? { ...t, status: nextStatus }
                                                : t,
                                          ),
                                        }
                                      : f,
                                  ),
                                });
                              }}
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                                slot.status === "Completed"
                                  ? "bg-wine text-white"
                                  : slot.status === "Confirmed"
                                    ? "bg-petal text-wine"
                                    : "bg-white border border-shell text-soft"
                              }`}
                            >
                              {slot.status}
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Private Ceremony Livestream Card */}
                  <div className="lg:col-span-4 bg-ink text-cream rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-marigold">
                        <Radio className="w-4 h-4 text-henna" />
                        Private Livestream
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateEvent({
                            ...activeEvent,
                            livestreamEnabled: !activeEvent.livestreamEnabled,
                          })
                        }
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                          activeEvent.livestreamEnabled
                            ? "bg-wine text-white"
                            : "bg-white/10 text-white/75"
                        }`}
                      >
                        {activeEvent.livestreamEnabled ? "Enabled" : "Disabled"}
                      </button>
                    </div>
                    <p className="text-xs text-white/75 leading-relaxed">
                      Broadcast Muhurtham or Reception to remote guests via
                      password-protected invite link.
                    </p>
                    <div className="p-3 rounded-xl bg-white/10 text-xs space-y-1">
                      <p className="text-white/60">Access Passcode</p>
                      <p className="font-mono font-bold text-marigold">
                        {activeEvent.livestreamPasscode || "UTSAV2027"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create New Event Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Celebration Workspace"
        subtitle="Set up your budget, guest count, and functions"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Event Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Priya & Arjun Wedding"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-soft mb-1">
                Event Type
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as EventType)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-shell rounded-xl"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-soft mb-1">
                Main Date
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-shell rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-soft mb-1">
                Locality
              </label>
              <select
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-shell rounded-xl"
              >
                {HYDERABAD_LOCALITIES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-soft mb-1">
                Guests
              </label>
              <input
                type="number"
                value={newGuests}
                onChange={(e) => setNewGuests(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm bg-white border border-shell rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-soft mb-1 flex items-center gap-1">
              <IndianRupee className="w-3.5 h-3.5" /> Total Budget (
              {formatINR(newBudget)})
            </label>
            <input
              type="number"
              step={10000}
              value={newBudget}
              onChange={(e) => setNewBudget(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Optional vision or ceremony notes..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-soft"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-wine text-white text-sm font-semibold"
            >
              Create Workspace
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Function Modal */}
      <Modal
        open={addFnOpen}
        onClose={() => setAddFnOpen(false)}
        title="Add Wedding Function"
        subtitle="Add Haldi, Mehndi, Sangeet, Wedding, or Reception"
        size="sm"
      >
        <form onSubmit={handleAddFunction} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-soft mb-1.5">
              Function Name
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {FUNCTION_TEMPLATES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCustomFnName(t)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    customFnName === t
                      ? "bg-wine text-white border-wine"
                      : "bg-white text-ink border-shell"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={customFnName}
              onChange={(e) => setCustomFnName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white border border-shell rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Allocated Budget ({formatINR(customFnBudget)})
            </label>
            <input
              type="number"
              step={5000}
              value={customFnBudget}
              onChange={(e) => setCustomFnBudget(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm bg-white border border-shell rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-wine text-white text-sm font-semibold"
          >
            Add Function
          </button>
        </form>
      </Modal>

      {/* Add Vendor to Function Modal */}
      <Modal
        open={addVendorOpen}
        onClose={() => setAddVendorOpen(false)}
        title={`Add Vendor to ${currentFn?.name}`}
        subtitle="Pick from verified Hyderabad marketplace partners"
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {approvedVendors.map((v) => {
            const alreadyAdded = currentFn?.vendors.some(
              (fv) => fv.vendorId === v.id,
            );
            return (
              <div
                key={v.id}
                className="p-3.5 rounded-xl bg-white border border-petal flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {v.name}
                  </p>
                  <p className="text-xs text-muted truncate">
                    {getCategoryBySlug(v.category)?.shortName} ·{" "}
                    {v.locality.split(",")[0]}
                  </p>
                  <p className="text-xs font-bold text-wine mt-0.5">
                    From {formatINR(v.startingPrice)} {v.priceUnit}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => {
                    if (activeEvent && currentFn) {
                      addVendorToEventFunction(activeEvent.id, currentFn.id, v);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 ${
                    alreadyAdded
                      ? "bg-petal text-wine"
                      : "bg-wine text-white hover:bg-deep"
                  }`}
                >
                  {alreadyAdded ? "Added" : "Add"}
                </button>
              </div>
            );
          })}
        </div>
      </Modal>
    </PageTransition>
  );
};
