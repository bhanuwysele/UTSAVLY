import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  FolderPlus,
  IndianRupee,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from "../data/brand";
import {
  SUB_EVENT_RECOMMENDATIONS,
  getRecommendedCategoriesForSubEvent,
} from "../data/subEventTemplates";
import { EventFunction, EventType, PlannedEvent } from "../types";
import { Modal } from "./ui/Modal";

interface CreateEventQuickModalProps {
  open: boolean;
  onClose: () => void;
}

export const CreateEventQuickModal: React.FC<CreateEventQuickModalProps> = ({
  open,
  onClose,
}) => {
  const { createEvent, showToast } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [eventType, setEventType] = useState<EventType>("Wedding");
  const [date, setDate] = useState("2027-02-21");
  const [location, setLocation] = useState("Uppal, Hyderabad");
  const [guests, setGuests] = useState(250);
  const [budget, setBudget] = useState(400000);
  const [multiFunction, setMultiFunction] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const evtId = `evt-${Date.now()}`;
    const baseFnId = `fn-${Date.now()}`;

    const functions: EventFunction[] =
      eventType === "Wedding" && multiFunction
        ? [
            {
              id: `${baseFnId}-1`,
              name: "Haldi",
              description: SUB_EVENT_RECOMMENDATIONS.Haldi.description,
              date,
              timeSlot: SUB_EVENT_RECOMMENDATIONS.Haldi.defaultTimeSlot,
              venueName: "To Be Confirmed",
              location,
              guestCount: Math.round(guests * 0.35),
              allocatedBudget: Math.round(budget * 0.14),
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
              date,
              timeSlot: SUB_EVENT_RECOMMENDATIONS.Mehndi.defaultTimeSlot,
              venueName: "To Be Confirmed",
              location,
              guestCount: Math.round(guests * 0.45),
              allocatedBudget: Math.round(budget * 0.16),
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
              date,
              timeSlot:
                SUB_EVENT_RECOMMENDATIONS["Wedding Ceremony"].defaultTimeSlot,
              venueName: "To Be Confirmed",
              location,
              guestCount: guests,
              allocatedBudget: Math.round(budget * 0.7),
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
              name: eventType,
              description: `Dedicated planning folder for ${name.trim() || eventType}.`,
              date,
              timeSlot: "06:30 PM – 10:30 PM",
              venueName: "To Be Confirmed",
              location,
              guestCount: guests,
              allocatedBudget: budget,
              recommendedCategories:
                getRecommendedCategoriesForSubEvent(eventType),
              vendors: [],
              checklist: [
                {
                  id: `t-${Date.now()}-1`,
                  title: `Shortlist & move services into ${name.trim() || eventType}`,
                  completed: false,
                  dueLabel: "21 days before",
                },
              ],
            },
          ];

    const created: PlannedEvent = {
      id: evtId,
      name: name.trim() || `${eventType} Celebration`,
      type: eventType,
      isSingleEventMode: !(eventType === "Wedding" && multiFunction),
      date,
      location,
      guestCount: guests,
      totalBudget: budget,
      description: `Organizing ${eventType} for ${guests} guests in ${location}.`,
      createdAt: new Date().toISOString().slice(0, 10),
      functions,
    };

    createEvent(created);
    showToast(
      `Event "${created.name}" Created`,
      "Browse services and move any shortlisted provider straight into this event folder.",
      "success",
    );
    setName("");
    onClose();
    navigate(`/my-events/${created.id}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Your Event"
      subtitle="Set up your celebration folder, then add or move any service directly into it"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
            Event Name
          </label>
          <div className="relative">
            <FolderPlus className="w-4 h-4 text-[#D48789] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav's 5th Birthday or Priya & Rohan Wedding"
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
              Occasion Type
            </label>
            <div className="relative">
              <Sparkles className="w-4 h-4 text-[#C6A36A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
              Event Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#C6A36A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
              Guests
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-[#D48789] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                min={10}
                max={5000}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value) || 50)}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
              />
            </div>
          </div>

          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
              Budget (₹)
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-[#C6A36A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                min={10000}
                step={10000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value) || 100000)}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
              />
            </div>
          </div>

          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
              City / Locality
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#D48789] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-9 pr-2 py-2.5 text-sm bg-[#29282B] border border-white/15 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
              >
                {HYDERABAD_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {eventType === "Wedding" && (
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#C6A36A]/20 border border-[#C6A36A]/50 text-xs text-[#F7F2EA] cursor-pointer">
            <input
              type="checkbox"
              checked={multiFunction}
              onChange={(e) => setMultiFunction(e.target.checked)}
              className="w-4 h-4 accent-[#C6A36A]"
            />
            <span>
              Pre-create Haldi, Mehndi &amp; Wedding Ceremony sub-event folders
              inside this event
            </span>
          </label>
        )}

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full border border-white/15 text-xs font-semibold text-[#D9C9CF] hover:text-[#F7F2EA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full luxury-gradient-btn text-xs cursor-pointer"
          >
            Create Event Folder &amp; Open My Events
          </button>
        </div>
      </form>
    </Modal>
  );
};
