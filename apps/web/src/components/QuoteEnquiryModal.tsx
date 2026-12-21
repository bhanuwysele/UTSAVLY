import { requestIssue } from "@utsavly/shared";
import React, { useState } from "react";
import { Calendar, CheckCircle2, MapPin, Send, Users } from "lucide-react";
import { Vendor } from "../types";
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from "../data/brand";
import { useApp } from "../context/AppContext";
import { formatINR } from "../utils/format";
import { Modal } from "./ui/Modal";

interface QuoteEnquiryModalProps {
  vendor: Vendor | null;
  open: boolean;
  onClose: () => void;
  mode?: "quote" | "contact";
}

export const QuoteEnquiryModal: React.FC<QuoteEnquiryModalProps> = ({
  vendor,
  open,
  onClose,
  mode = "quote",
}) => {
  const { searchQuery, createEnquiry } = useApp();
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
  const [budget, setBudget] = useState(vendor?.startingPrice || 85000);
  const [message, setMessage] = useState(
    "Interested in availability, package inclusions, and an itemized quotation for our celebration.",
  );
  const [error, warn] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!vendor) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosen) {
      warn("Choose an event and ceremony.");
      return;
    }
    const { parent, fn } = chosen;
    const targets = [vendor.id];
    const failures = targets
      .map((id) => {
        const v = vendor;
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
    createEnquiry({
      vendorId: vendor.id,
      vendorName: vendor.name,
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
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1100);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        mode === "contact"
          ? `Contact ${vendor.name}`
          : `Request Quote — ${vendor.name}`
      }
      subtitle={`${vendor.locality} · ${vendor.responseTime} (Simulated Demo Enquiry)`}
      size="md"
    >
      {submitted ? (
        <div className="py-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-shell/35 border border-wine/30 text-wine flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="font-serif-editorial text-xl font-semibold text-wine">
            Sample enquiry for {vendor.name}
          </h4>
          <p className="text-sm text-soft max-w-sm mx-auto">
            Open My Events to review your local request.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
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
          {mode === "contact" && (
            <div className="bg-shell/25 border border-shell rounded-xl p-3.5 text-xs text-ink flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-wine">
                  Direct Studio Desk (Demo)
                </p>
                <p className="text-soft mt-0.5">
                  {vendor.phone} · {vendor.email}
                </p>
              </div>
              <span className="bg-white border border-shell px-2.5 py-1 rounded-full text-[11px] font-medium text-wine">
                {vendor.responseTime}
              </span>
            </div>
          )}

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
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-soft mb-1">
                Celebration Type
              </label>
              <select
                aria-label="Occasion"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-soft mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-wine" /> Event Date
              </label>
              <input
                type="date"
                required
                aria-label="Event date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-soft mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-wine" /> Event Locality
              </label>
              <input
                list="enquiry-localities"
                aria-label="Locality"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
              />
              <datalist id="enquiry-localities">
                {HYDERABAD_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs font-medium text-soft mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-wine" /> Guest Count
              </label>
              <input
                type="number"
                min={1}
                max={5000}
                aria-label="Guest count"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-soft mb-1">
                Target Budget ({formatINR(budget)})
              </label>
              <input
                type="number"
                step={1}
                min={0}
                aria-label="Budget"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-soft mb-1">
              Requirements & Notes
            </label>
            <textarea
              rows={3}
              aria-label="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-shell/25 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold luxury-gradient-btn text-white transition-all"
            >
              <Send className="w-4 h-4" />
              Send Enquiry
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
