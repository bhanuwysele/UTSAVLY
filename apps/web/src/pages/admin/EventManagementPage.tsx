import React, { useMemo, useState } from 'react';
import { Edit2, Eye, EyeOff, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAdminPermissions } from '../../hooks/useAdminPermissions';
import { PlannedEvent } from '../../types';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

export const EventManagementPage: React.FC = () => {
  const { events, hiddenEventIds, updateEvent, toggleEventVisibility, deleteEvent } = useApp();
  const { can } = useAdminPermissions();

  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [viewingEvent, setViewingEvent] = useState<PlannedEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<PlannedEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlannedEvent | null>(null);

  const canEdit = can('event_management', 'edit');
  const canDelete = can('event_management', 'delete');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const isHidden = hiddenEventIds.includes(ev.id);
      if (visibilityFilter === 'visible' && isHidden) return false;
      if (visibilityFilter === 'hidden' && !isHidden) return false;
      if (
        q &&
        !ev.name.toLowerCase().includes(q) &&
        !ev.type.toLowerCase().includes(q) &&
        !ev.location.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [events, hiddenEventIds, search, visibilityFilter]);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    updateEvent(editingEvent);
    setEditingEvent(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#351321] rounded-2xl border border-white/12 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#8D7178] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title, type, or city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-white/12 text-xs focus:outline-none focus:border-[#D48789]/45"
          />
        </div>
        <select
          value={visibilityFilter}
          onChange={(e) => setVisibilityFilter(e.target.value as typeof visibilityFilter)}
          className="px-3 py-2 rounded-xl border border-white/12 text-xs bg-[#351321]"
        >
          <option value="all">All Visibility</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>

      <div className="bg-[#351321] rounded-2xl border border-white/12 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#29282B] border-b border-white/12 text-[11px] font-bold uppercase tracking-wider text-[#D9C9CF]">
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">City & Date</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE6] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#D9C9CF]">
                    No events found.
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => {
                  const isHidden = hiddenEventIds.includes(ev.id);
                  return (
                    <tr key={ev.id} className="hover:bg-[#29282B]">
                      <td className="py-3 px-4 font-semibold text-[#F7F2EA]">{ev.name}</td>
                      <td className="py-3 px-4 text-[#F7F2EA]">{ev.type}</td>
                      <td className="py-3 px-4 text-[#D9C9CF]">
                        {ev.location} · {ev.date}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isHidden
                              ? 'bg-white/10 text-[#D9C9CF]'
                              : 'bg-[#713447]/45 text-[#D48789]'
                          }`}
                        >
                          {isHidden ? 'Hidden' : 'Visible'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingEvent(ev)}
                            title="View Details"
                            className="p-1.5 rounded-lg text-[#D9C9CF] hover:bg-[#29282B] hover:text-[#D48789]"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditingEvent(ev)}
                                title="Edit Event"
                                className="p-1.5 rounded-lg text-[#D9C9CF] hover:bg-[#29282B] hover:text-[#D48789]"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleEventVisibility(ev.id)}
                                title={isHidden ? 'Show Event' : 'Hide Event'}
                                className="p-1.5 rounded-lg text-[#D9C9CF] hover:bg-[#29282B] hover:text-[#D48789]"
                              >
                                {isHidden ? (
                                  <Eye className="w-4 h-4" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                            </>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(ev)}
                              title="Remove Event"
                              className="p-1.5 rounded-lg text-[#D9C9CF] hover:bg-[#713447]/45 hover:text-[#E11D48]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-[#351321] rounded-2xl border border-white/12 max-w-md w-full p-6 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                {viewingEvent.name}
              </h3>
              <button
                type="button"
                onClick={() => setViewingEvent(null)}
                className="p-1 rounded-lg text-[#D9C9CF] hover:bg-[#29282B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p><strong>Type:</strong> {viewingEvent.type}</p>
            <p><strong>Location:</strong> {viewingEvent.location}</p>
            <p><strong>Date:</strong> {viewingEvent.date}</p>
            <p><strong>Guests:</strong> {viewingEvent.guestCount}</p>
            <p><strong>Functions:</strong> {viewingEvent.functions.length}</p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSaveEdit}
            className="bg-[#351321] rounded-2xl border border-white/12 max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                Edit Event
              </h3>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="p-1 rounded-lg text-[#D9C9CF] hover:bg-[#29282B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#F7F2EA] mb-1">Event Name</label>
                <input
                  type="text"
                  required
                  value={editingEvent.name}
                  onChange={(e) => setEditingEvent({ ...editingEvent, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/12"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#F7F2EA] mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={editingEvent.location}
                  onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/12"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#F7F2EA] mb-1">Date</label>
                <input
                  type="text"
                  required
                  value={editingEvent.date}
                  onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/12"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="px-4 py-2 rounded-xl border border-white/12 text-xs font-semibold text-[#F7F2EA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#713447] text-white text-xs font-semibold hover:bg-[#5E2232]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Event"
        description={`Are you sure you want to remove "${deleteTarget?.name}"?`}
        confirmLabel="Remove Event"
        onConfirm={() => {
          if (deleteTarget) deleteEvent(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
