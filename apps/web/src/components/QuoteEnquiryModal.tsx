import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Send, Users } from 'lucide-react';
import { Vendor } from '../types';
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from '../data/brand';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';
import { Modal } from './ui/Modal';

interface QuoteEnquiryModalProps {
  vendor: Vendor | null;
  open: boolean;
  onClose: () => void;
  mode?: 'quote' | 'contact';
}

export const QuoteEnquiryModal: React.FC<QuoteEnquiryModalProps> = ({
  vendor,
  open,
  onClose,
  mode = 'quote',
}) => {
  const { searchQuery, createEnquiry } = useApp();
  const [customerName, setCustomerName] = useState('Ananya & Karthik');
  const [eventType, setEventType] = useState(searchQuery.eventType || 'Wedding');
  const [eventDate, setEventDate] = useState(searchQuery.date || '2027-02-07');
  const [location, setLocation] = useState(searchQuery.location || 'Uppal, Hyderabad');
  const [guestCount, setGuestCount] = useState(searchQuery.guests || 300);
  const [budget, setBudget] = useState(vendor?.startingPrice || 85000);
  const [message, setMessage] = useState(
    'Interested in availability, package inclusions, and an itemized quotation for our celebration.'
  );
  const [submitted, setSubmitted] = useState(false);

  if (!vendor) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEnquiry({
      vendorId: vendor.id,
      vendorName: vendor.name,
      customerName,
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
      title={mode === 'contact' ? `Contact ${vendor.name}` : `Request Quote — ${vendor.name}`}
      subtitle={`${vendor.locality} · ${vendor.responseTime} (Simulated Demo Enquiry)`}
      size="md"
    >
      {submitted ? (
        <div className="py-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#713447]/45 border border-[#D48789]/45 text-[#D48789] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="font-serif-editorial text-xl font-semibold text-[#D48789]">
            Enquiry Sent to {vendor.name}
          </h4>
          <p className="text-sm text-[#D9C9CF] max-w-sm mx-auto">
            Track this request and review itemized quotations inside your Customer Dashboard or switch to Vendor Dashboard to reply!
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'contact' && (
            <div className="bg-[#713447]/45 border border-white/12 rounded-xl p-3.5 text-xs text-[#F7F2EA] flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-[#D48789]">Direct Studio Desk (Demo)</p>
                <p className="text-[#D9C9CF] mt-0.5">
                  {vendor.phone} · {vendor.email}
                </p>
              </div>
              <span className="bg-[#351321] border border-white/12 px-2.5 py-1 rounded-full text-[11px] font-medium text-[#D48789]">
                {vendor.responseTime}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Your Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">Celebration Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#D48789]" /> Event Date
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#D48789]" /> Event Locality
              </label>
              <input
                list="enquiry-localities"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              />
              <datalist id="enquiry-localities">
                {HYDERABAD_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs font-medium text-[#D9C9CF] mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#D48789]" /> Guest Count
              </label>
              <input
                type="number"
                min={10}
                max={5000}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
                Target Budget ({formatINR(budget)})
              </label>
              <input
                type="number"
                step={5000}
                min={5000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#D9C9CF] mb-1">
              Requirements & Notes
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl focus:outline-none focus:border-[#D48789]/45"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#D9C9CF] hover:bg-[#713447]/45 transition-colors"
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
