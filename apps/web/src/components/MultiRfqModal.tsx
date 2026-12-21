import { requestIssue } from "@utsavly/shared";
import React, { useState } from "react";
import { Check, Send, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from "../data/brand";
import { formatINR } from "../utils/format";
import { Modal } from "./ui/Modal";

interface MultiRfqModalProps {
  open: boolean;
  onClose: () => void;
  defaultVendorIds?: string[];
  isUrgent?: boolean;
}

export const MultiRfqModal: React.FC<MultiRfqModalProps> = ({
  open,
  onClose,
  defaultVendorIds = [],
  isUrgent = false,
}) => {
  const { vendors, savedVendorIds, searchQuery, sendMultiVendorRfq } = useApp();
  const approved = vendors.filter((v) => v.verificationStatus === "approved");

  const initialSelection =
    defaultVendorIds.length > 0 ? defaultVendorIds : savedVendorIds.slice(0, 3);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelection);
  const { events, activeEventId, enquiries } = useApp();
  const [scopeId, scope] = useState("");
  const scopes = events.flatMap((parent) =>
    parent.functions.map((fn) => ({ parent, fn })),
  );
  const chosen = scopes.find((x) => x.fn.id === scopeId);
  const [customerName, setCustomerName] = useState("Ananya & Karthik");
  const [eventType, setEventType] = useState(
    searchQuery.eventType || "Wedding",
  );
  const [eventDate, setEventDate] = useState(searchQuery.date || "2027-02-07");
  const [location, setLocation] = useState(
    searchQuery.location || "Uppal, Hyderabad",
  );
  const [guestCount, setGuestCount] = useState(searchQuery.guests || 300);
  const [budget, setBudget] = useState(searchQuery.budget || 500000);
  const [message, setMessage] = useState(
    "Sharing our event brief simultaneously so we can compare itemized quotes side-by-side.",
  );

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 5
          ? [...prev, id]
          : prev,
    );
  };

  const [error, warn] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosen) {
      warn("Choose an event and ceremony.");
      return;
    }
    const { parent, fn } = chosen;
    const targets = selectedIds;
    const failures = targets
      .map((id) => {
        const v = vendors.find((x) => x.id === id);
        const issue = requestIssue(
          v,
          {
            vendorId: id,
            eventDate,
            guestCount,
            budget,
            parentEventId: parent.id,
            subEventId: fn.id,
            message,
          },
          enquiries,
        );
        return issue ? (v?.name ?? "Vendor") + " · " + issue : "";
      })
      .filter(Boolean);
    if (failures.length) {
      warn(failures.join(" "));
      return;
    }
    warn("");
    if (selectedIds.length === 0) return;
    sendMultiVendorRfq({
      vendorIds: selectedIds,
      customerName,
      parentEventId: parent.id,
      parentEventName: parent.name,
      subEventId: fn.id,
      subEventName: fn.name,
      eventType,
      eventDate,
      location,
      guestCount,
      budget,
      message,
      isUrgent,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Broadcast Multi-Vendor Event Brief (RFQ)"
      subtitle="Local sample · Create separate requests for up to five vendors"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <p role="alert">{error}</p>}
        <label className="block text-sm">
          Event and ceremony
          <select
            className="mt-1 w-full border rounded-xl bg-white p-3"
            required
            value={scopeId}
            onChange={(e) => {
              scope(e.target.value);
              const entry = scopes.find((x) => x.fn.id === e.target.value);
              if (entry) {
                const { fn, parent } = entry;
                setEventDate(fn.date);
                setLocation(fn.location || parent.location);
                setGuestCount(fn.guestCount ?? parent.guestCount);
                setBudget(fn.allocatedBudget);
                setEventType(parent.type);
              }
            }}
          >
            <option value="">Choose an event and ceremony</option>
            {scopes.map(({ parent, fn }) => (
              <option key={fn.id} value={fn.id}>
                {parent.name} · {fn.name}
                {activeEventId === parent.id ? " (current)" : ""}
              </option>
            ))}
          </select>
        </label>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted mb-2">
            Select Vendors ({selectedIds.length}/5 selected)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
            {approved.map((v) => {
              const active = selectedIds.includes(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => toggleId(v.id)}
                  className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                    active
                      ? "bg-shell/35 border-wine text-wine font-semibold"
                      : "bg-white border-shell text-ink hover:border-wine"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate">{v.name}</p>
                    <p className="text-[10px] text-muted truncate">
                      {v.locality} · Est. from {formatINR(v.startingPrice)}
                    </p>
                  </div>
                  {active && <Check className="w-4 h-4 shrink-0 text-wine" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Your Name
            </label>
            <input
              type="text"
              required
              aria-label="Your name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Event Type
            </label>
            <select
              aria-label="Occasion"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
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
              Event Date
            </label>
            <input
              type="date"
              aria-label="Event date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Locality
            </label>
            <select
              aria-label="Locality"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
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
              Guest Count
            </label>
            <input
              type="number"
              aria-label="Guest count"
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Target Overall Budget ({formatINR(budget)})
            </label>
            <input
              type="number"
              step={1}
              aria-label="Budget"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-soft mb-1">
            Event Brief & Specific Requirements
          </label>
          <textarea
            rows={3}
            aria-label="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-wine font-medium">
            <Sparkles className="w-3.5 h-3.5 text-marigold" />
            Responses appear in Customer Dashboard & Quote Comparison
          </span>
          <button
            type="submit"
            disabled={selectedIds.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Send RFQ to {selectedIds.length} Vendor
            {selectedIds.length === 1 ? "" : "s"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
