import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, IndianRupee, MapPin, Search, Sparkles, Users } from 'lucide-react';
import { EVENT_TYPES, HYDERABAD_LOCALITIES } from '../data/brand';
import { useApp } from '../context/AppContext';
import { formatCompactINR } from '../utils/format';

interface SmartSearchBarProps {
  compact?: boolean;
  onSearchSubmit?: () => void;
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const targetMonth = result.getMonth() + months;
  result.setMonth(targetMonth);
  if (result.getMonth() !== ((targetMonth % 12) + 12) % 12) {
    result.setDate(0);
  }
  return result;
}

export const SmartSearchBar: React.FC<SmartSearchBarProps> = ({
  compact = false,
  onSearchSubmit,
}) => {
  const { searchQuery, setSearchQuery } = useApp();
  const navigate = useNavigate();

  const now = new Date();
  const todayStr = formatLocalDate(now);
  const maxDateStr = formatLocalDate(addCalendarMonths(now, 3));

  const initialDate =
    searchQuery.date && searchQuery.date >= todayStr && searchQuery.date <= maxDateStr
      ? searchQuery.date
      : todayStr;

  const [eventType, setEventType] = useState(searchQuery.eventType || 'Wedding');
  const [location, setLocation] = useState(searchQuery.location || 'Uppal, Hyderabad');
  const [date, setDate] = useState(initialDate);
  const [dateError, setDateError] = useState('');
  const [guests, setGuests] = useState(searchQuery.guests || 300);
  const [budget, setBudget] = useState(searchQuery.budget || 500000);
  const [showLocalityMenu, setShowLocalityMenu] = useState(false);

  const filteredLocalities = HYDERABAD_LOCALITIES.filter((l) =>
    l.toLowerCase().includes(location.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentToday = formatLocalDate(new Date());
    const currentMax = formatLocalDate(addCalendarMonths(new Date(), 3));
    if (!date || date < currentToday || date > currentMax) {
      setDateError(`Please select a date between ${currentToday} and ${currentMax}.`);
      return;
    }
    setDateError('');
    setSearchQuery((prev) => ({
      ...prev,
      eventType,
      location,
      date,
      guests,
      budget,
    }));
    if (onSearchSubmit) {
      onSearchSubmit();
    } else {
      navigate('/services');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`glass-panel rounded-2xl ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_2.6fr_2fr_1.3fr_3.2fr] gap-3.5 items-end">
        {/* Event Type */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
            Event Type
          </label>
          <div className="relative">
            <Sparkles className="w-4 h-4 text-[#C6A36A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm font-medium bg-[#29282B]/70 hover:bg-[#29282B] border border-white/14 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA] transition-all"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location Autocomplete */}
        <div className="relative">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
            Location
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#D48789] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={location}
              placeholder="e.g. Uppal, Hyderabad"
              onFocus={() => setShowLocalityMenu(true)}
              onBlur={() => setTimeout(() => setShowLocalityMenu(false), 160)}
              onChange={(e) => {
                setLocation(e.target.value);
                setShowLocalityMenu(true);
              }}
              className="w-full pl-9 pr-3 py-2.5 text-sm font-medium bg-[#29282B]/70 hover:bg-[#29282B] border border-white/14 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA] placeholder:text-[#D9C9CF]/75"
            />
          </div>
          {showLocalityMenu && filteredLocalities.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#351321] border border-white/14 rounded-xl shadow-2xl z-30 max-h-48 overflow-y-auto py-1">
              {filteredLocalities.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onMouseDown={() => {
                    setLocation(loc);
                    setShowLocalityMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-sm text-[#F7F2EA] hover:bg-white/10 hover:text-[#C6A36A] flex items-center gap-2 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#D48789]" />
                  {loc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Event Date */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
            Event Date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#C6A36A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              min={todayStr}
              max={maxDateStr}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (dateError) setDateError('');
              }}
              className="w-full pl-9 pr-2.5 py-2.5 text-sm font-medium bg-[#29282B]/70 border border-white/14 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
            />
          </div>
          {dateError && (
            <p className="text-[11px] text-[#D48789] font-medium mt-1">{dateError}</p>
          )}
        </div>

        {/* Guest Count */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5">
            Guests
          </label>
          <div className="relative">
            <Users className="w-4 h-4 text-[#D48789] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="number"
              min={20}
              max={5000}
              step={10}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value) || 100)}
              className="w-full pl-9 pr-3 py-2.5 text-sm font-medium bg-[#29282B]/70 border border-white/14 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
            />
          </div>
        </div>

        {/* Estimated Budget & Submit */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5 items-stretch xl:items-end">
          <div className="flex-1 min-w-0">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-1.5 flex items-center justify-between">
              <span>Budget</span>
              <span className="text-[#C6A36A] font-bold normal-case">{formatCompactINR(budget)}</span>
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-[#C6A36A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full pl-8 pr-2 py-2.5 text-sm font-medium bg-[#29282B]/70 border border-white/14 rounded-xl focus:outline-none focus:border-[#C6A36A]/45 text-[#F7F2EA]"
              >
                <option value={150000}>₹1,50,000</option>
                <option value={300000}>₹3,00,000</option>
                <option value={500000}>₹5,00,000</option>
                <option value={800000}>₹8,00,000</option>
                <option value={1200000}>₹12,00,000</option>
                <option value={2000000}>₹20,00,000+</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
};
