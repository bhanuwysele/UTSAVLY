import React, { useState } from 'react';
import { Check, Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from '../data/brand';
import { formatINR } from '../utils/format';
import { Modal } from './ui/Modal';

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
  const approved = vendors.filter((v) => v.verificationStatus === 'approved');

  const initialSelection =
    defaultVendorIds.length > 0
      ? defaultVendorIds
      : savedVendorIds.slice(0, 3);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelection);
  const [customerName, setCustomerName] = useState('Ananya & Karthik');
  const [eventType, setEventType] = useState(searchQuery.eventType || 'Wedding');
  const [eventDate, setEventDate] = useState(searchQuery.date || '2027-02-07');
  const [location, setLocation] = useState(searchQuery.location || 'Uppal, Hyderabad');
  const [guestCount, setGuestCount] = useState(searchQuery.guests || 300);
  const [budget, setBudget] = useState(searchQuery.budget || 500000);
  const [message, setMessage] = useState(
    'Sharing our event brief simultaneously so we can compare itemized quotes side-by-side.'
  );

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 5
        ? [...prev, id]
        : prev
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    sendMultiVendorRfq({
      vendorIds: selectedIds,
      customerName,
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
      subtitle="Send one structured brief to up to 5 shortlisted providers simultaneously"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#6E5058] mb-2">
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
                      ? 'bg-[#E8B7B7]/35 border-[#762C40] text-[#762C40] font-semibold'
                      : 'bg-white border-[#E8B7B7] text-[#2C161D] hover:border-[#762C40]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate">{v.name}</p>
                    <p className="text-[10px] text-[#6E5058] truncate">
                      {v.locality} · Est. from {formatINR(v.startingPrice)}
                    </p>
                  </div>
                  {active && <Check className="w-4 h-4 shrink-0 text-[#762C40]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#5C3B44] mb-1">Your Name</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C3B44] mb-1">Event Type</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C3B44] mb-1">Event Date</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C3B44] mb-1">Locality</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
            >
              {HYDERABAD_LOCALITIES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C3B44] mb-1">Guest Count</label>
            <input
              type="number"
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C3B44] mb-1">
              Target Overall Budget ({formatINR(budget)})
            </label>
            <input
              type="number"
              step={10000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5C3B44] mb-1">
            Event Brief & Specific Requirements
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#762C40] font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#D5AA70]" />
            Responses appear in Customer Dashboard & Quote Comparison
          </span>
          <button
            type="submit"
            disabled={selectedIds.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Send RFQ to {selectedIds.length} Vendor{selectedIds.length === 1 ? '' : 's'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
