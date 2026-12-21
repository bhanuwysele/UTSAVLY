import React, { useMemo, useState } from "react";
import { Edit2, Eye, Power, Search, Trash2, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useAdminPermissions } from "../../hooks/useAdminPermissions";
import { ManagedUserRecord } from "../../types/admin";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";

interface UnifiedUserRow {
  id: string;
  name: string;
  email: string;
  role: "customer" | "vendor" | "organizer";
  status: "active" | "inactive";
  city: string;
  phone: string;
  joinedAt: string;
  source: "managed" | "vendor";
}

export const UserManagementPage: React.FC = () => {
  const {
    managedUsers,
    vendors,
    updateManagedUser,
    toggleManagedUserStatus,
    deleteManagedUser,
    updateVendorProfile,
    deleteVendor,
  } = useApp();
  const { can } = useAdminPermissions();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "all" | "customer" | "vendor" | "organizer"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [viewingUser, setViewingUser] = useState<UnifiedUserRow | null>(null);
  const [editingUser, setEditingUser] = useState<UnifiedUserRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedUserRow | null>(null);

  const canEdit = can("user_management", "edit");
  const canDelete = can("user_management", "delete");
  const canToggleStatus = can("user_management", "activate_deactivate");

  const allUsers: UnifiedUserRow[] = useMemo(() => {
    const baseUsers: UnifiedUserRow[] = managedUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      city: u.city || "Hyderabad",
      phone: u.phone || "—",
      joinedAt: u.joinedAt,
      source: "managed",
    }));

    const vendorUsers: UnifiedUserRow[] = vendors.map((v) => ({
      id: v.id,
      name: v.name,
      email: `${v.id}@vendor.utsavly.in`,
      role: "vendor",
      status: v.verificationStatus === "rejected" ? "inactive" : "active",
      city: v.city || v.locality,
      phone: v.phone || "—",
      joinedAt: "2026-01-20",
      source: "vendor",
    }));

    return [...baseUsers, ...vendorUsers];
  }, [managedUsers, vendors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.city.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allUsers, search, roleFilter, statusFilter]);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (editingUser.source === "managed") {
      const patch: Partial<ManagedUserRecord> = {
        name: editingUser.name,
        email: editingUser.email,
        city: editingUser.city,
        phone: editingUser.phone,
      };
      updateManagedUser(editingUser.id, patch);
    } else {
      updateVendorProfile(editingUser.id, {
        name: editingUser.name,
        city: editingUser.city,
        phone: editingUser.phone,
      });
    }
    setEditingUser(null);
  };

  const handleToggleStatus = (u: UnifiedUserRow) => {
    if (u.source === "managed") {
      toggleManagedUserStatus(u.id);
    } else {
      updateVendorProfile(u.id, {
        verificationStatus: u.status === "active" ? "rejected" : "approved",
      });
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.source === "managed") {
      deleteManagedUser(deleteTarget.id);
    } else {
      deleteVendor(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-petal p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-shell text-xs focus:outline-none focus:border-wine"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
          className="px-3 py-2 rounded-xl border border-shell text-xs bg-white focus:outline-none focus:border-wine"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="organizer">Event Organisers</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as typeof statusFilter)
          }
          className="px-3 py-2 rounded-xl border border-shell text-xs bg-white focus:outline-none focus:border-wine"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-petal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-petal text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={`${u.source}-${u.id}`} className="hover:bg-cream/60">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-[11px] text-muted">{u.email}</p>
                    </td>
                    <td className="py-3 px-4 capitalize text-soft font-medium">
                      {u.role}
                    </td>
                    <td className="py-3 px-4 text-muted">{u.city}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {u.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingUser(u)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setEditingUser(u)}
                            title="Edit User"
                            className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {canToggleStatus && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u)}
                            title={
                              u.status === "active" ? "Deactivate" : "Activate"
                            }
                            className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-amber-700"
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            title="Delete User"
                            className="p-1.5 rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                User Details
              </h3>
              <button
                type="button"
                onClick={() => setViewingUser(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-petal">
                <span className="text-muted">Name</span>
                <span className="font-semibold text-ink">
                  {viewingUser.name}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-petal">
                <span className="text-muted">Email</span>
                <span className="font-medium text-ink">
                  {viewingUser.email}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-petal">
                <span className="text-muted">Role</span>
                <span className="capitalize font-medium text-ink">
                  {viewingUser.role}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-petal">
                <span className="text-muted">City</span>
                <span className="font-medium text-ink">{viewingUser.city}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-petal">
                <span className="text-muted">Phone</span>
                <span className="font-medium text-ink">
                  {viewingUser.phone}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted">Joined</span>
                <span className="font-medium text-ink">
                  {viewingUser.joinedAt}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                Edit User
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={editingUser.city}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, city: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={editingUser.phone}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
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
        title="Delete User Account"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
