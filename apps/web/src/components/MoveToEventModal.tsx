import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FolderKanban } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Vendor } from "../types";
import { formatINR } from "../utils/format";
import { Modal } from "./ui/Modal";

interface MoveToEventModalProps {
  vendor: Vendor | null;
  open: boolean;
  onClose: () => void;
}

export const MoveToEventModal: React.FC<MoveToEventModalProps> = ({
  vendor,
  open,
  onClose,
}) => {
  const { events, activeEventId, addVendorToEventFunction } = useApp();

  const [selectedEventId, setSelectedEventId] = useState<string>(
    activeEventId || events[0]?.id || "",
  );
  const selectedEvent =
    events.find((e) => e.id === selectedEventId) || events[0];
  const [selectedFnId, setSelectedFnId] = useState<string>(
    selectedEvent?.functions[0]?.id || "",
  );
  const [movedEventId, setMovedEventId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setMovedEventId(null);
      return;
    }
    const ev = events.find((e) => e.id === selectedEventId) || events[0];
    if (ev && !ev.functions.some((f) => f.id === selectedFnId)) {
      setSelectedFnId(ev.functions[0]?.id || "");
    }
  }, [open, selectedEventId, events, selectedFnId]);

  if (!vendor) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    const fnId = selectedFnId || selectedEvent.functions[0]?.id;
    if (!fnId) return;
    addVendorToEventFunction(selectedEvent.id, fnId, vendor);
    setMovedEventId(selectedEvent.id);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Move Service to Event Folder"
      subtitle={`Assign ${vendor.name} (${formatINR(vendor.startingPrice)} ${vendor.priceUnit}) to a specific celebration`}
      size="sm"
    >
      {movedEventId ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#713447]/45 border border-[#D48789]/40 text-[#D48789] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
              Added to {selectedEvent?.name}
            </h4>
            <p className="text-xs text-[#D9C9CF] mt-1">
              Manage budgets, advance payments, and remaining balances inside My
              Events.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link
              to={`/my-events/${movedEventId}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full luxury-gradient-btn text-xs"
            >
              Open Event &amp; Payments
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full border border-white/15 text-xs font-semibold text-[#D9C9CF] cursor-pointer"
            >
              Keep Exploring
            </button>
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="py-6 text-center space-y-3">
          <p className="text-sm text-[#D9C9CF]">
            No event folders created yet.
          </p>
          <Link
            to="/my-events"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full luxury-gradient-btn text-xs"
          >
            Create Your Event First
          </Link>
        </div>
      ) : (
        <form onSubmit={handleConfirm} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
              Select Event Folder
            </label>
            <div className="relative">
              <FolderKanban className="w-4 h-4 text-[#D48789] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedEvent?.id || ""}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedEventId(nextId);
                  const nextEv = events.find((ev) => ev.id === nextId);
                  if (nextEv?.functions[0])
                    setSelectedFnId(nextEv.functions[0].id);
                }}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl text-[#F7F2EA]"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedEvent && selectedEvent.functions.length > 0 && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
                Select Function / Ceremony Inside Event
              </label>
              <select
                value={selectedFnId}
                onChange={(e) => setSelectedFnId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl text-[#F7F2EA]"
              >
                {selectedEvent.functions.map((fn) => (
                  <option key={fn.id} value={fn.id}>
                    {fn.name} ({fn.vendors.length} services)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-white/15 text-xs font-semibold text-[#D9C9CF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full luxury-gradient-btn text-xs cursor-pointer"
            >
              Move to {selectedEvent?.name}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
