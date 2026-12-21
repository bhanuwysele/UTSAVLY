import React, { useMemo, useState } from "react";
import { Edit2, Plus, Power, Search, Trash2, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useAdminPermissions } from "../../hooks/useAdminPermissions";
import { CategorySlug, ServiceCategory, ServiceGroup } from "../../types";
import { formatINR } from "../../utils/format";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";

export const ServiceManagementPage: React.FC = () => {
  const {
    serviceCategories,
    inactiveCategorySlugs,
    addServiceCategory,
    updateServiceCategory,
    toggleServiceCategoryStatus,
    deleteServiceCategory,
  } = useApp();
  const { can } = useAdminPermissions();

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | ServiceGroup>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState<ServiceCategory | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ServiceCategory | null>(
    null,
  );

  const [newName, setNewName] = useState("");
  const [newGroup, setNewGroup] = useState<ServiceGroup>("essential");
  const [newDesc, setNewDesc] = useState("");
  const [newPrice, setNewPrice] = useState(15000);

  const canAdd = can("service_management", "add");
  const canEdit = can("service_management", "edit");
  const canDelete = can("service_management", "delete");
  const canToggleStatus = can("service_management", "activate_deactivate");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return serviceCategories.filter((c) => {
      if (groupFilter !== "all" && c.group !== groupFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [serviceCategories, search, groupFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") as CategorySlug;
    addServiceCategory({
      slug,
      name: newName,
      shortName: newName,
      group: newGroup,
      description: newDesc || `${newName} services for events`,
      iconName: "Sparkles",
      startingFrom: Number(newPrice) || 10000,
      image:
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80",
      vendorCount: 0,
    });
    setNewName("");
    setNewDesc("");
    setNewPrice(15000);
    setShowAddModal(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    updateServiceCategory(editingService.slug, {
      name: editingService.name,
      shortName: editingService.name,
      group: editingService.group,
      description: editingService.description,
      startingFrom: editingService.startingFrom,
    });
    setEditingService(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-petal p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service categories..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-shell text-xs focus:outline-none focus:border-wine"
            />
          </div>
          <select
            value={groupFilter}
            onChange={(e) =>
              setGroupFilter(e.target.value as typeof groupFilter)
            }
            className="px-3 py-2 rounded-xl border border-shell text-xs bg-white"
          >
            <option value="all">All Groups</option>
            <option value="essential">Essential</option>
            <option value="optional">Optional</option>
            <option value="specialized">Specialized</option>
          </select>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-berry text-white text-xs font-semibold hover:bg-deep"
          >
            <Plus className="w-4 h-4" /> Add Service
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-petal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-3 px-4">Service Category</th>
                <th className="py-3 px-4">Group</th>
                <th className="py-3 px-4">Starting From</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-petal text-xs">
              {filtered.map((cat) => {
                const isInactive = inactiveCategorySlugs.includes(cat.slug);
                return (
                  <tr key={cat.slug} className="hover:bg-cream/60">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-ink">{cat.name}</p>
                      <p className="text-[11px] text-muted truncate max-w-xs">
                        {cat.description}
                      </p>
                    </td>
                    <td className="py-3 px-4 capitalize text-soft">
                      {cat.group}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink">
                      {formatINR(cat.startingFrom)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isInactive
                            ? "bg-gray-100 text-gray-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isInactive ? "Inactive" : "Active"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setEditingService(cat)}
                            title="Edit Service"
                            className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {canToggleStatus && (
                          <button
                            type="button"
                            onClick={() =>
                              toggleServiceCategoryStatus(cat.slug)
                            }
                            title={isInactive ? "Activate" : "Deactivate"}
                            className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-amber-700"
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cat)}
                            title="Delete Service"
                            className="p-1.5 rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleAdd}
            className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                Add Service Category
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Service Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Group
                </label>
                <select
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value as ServiceGroup)}
                  className="w-full px-3 py-2 rounded-xl border border-shell bg-white"
                >
                  <option value="essential">Essential</option>
                  <option value="optional">Optional</option>
                  <option value="specialized">Specialized</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Starting Price (INR)
                </label>
                <input
                  type="number"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border border-shell text-xs font-semibold text-soft"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-berry text-white text-xs font-semibold hover:bg-deep"
              >
                Add Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                Edit Service Category
              </h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Service Name
                </label>
                <input
                  type="text"
                  required
                  value={editingService.name}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Starting Price (INR)
                </label>
                <input
                  type="number"
                  required
                  value={editingService.startingFrom}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      startingFrom: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="px-4 py-2 rounded-xl border border-shell text-xs font-semibold text-soft"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-berry text-white text-xs font-semibold hover:bg-deep"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service Category"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) deleteServiceCategory(deleteTarget.slug);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
