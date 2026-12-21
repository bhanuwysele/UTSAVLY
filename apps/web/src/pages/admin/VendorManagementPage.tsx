import React, { useMemo, useState } from "react";
import { Ban, Check, Edit2, Eye, Power, Search, Trash2, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useAdminPermissions } from "../../hooks/useAdminPermissions";
import { Vendor, VerificationBadgeLevel } from "../../types";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";

const ALL_BADGES: VerificationBadgeLevel[] = [
  "Contact Verified",
  "Identity Verified",
  "Business Verified",
  "Service Verified",
  "Premium Trust",
];

export const VendorManagementPage: React.FC = () => {
  const { vendors, verifyVendor, updateVendorProfile, deleteVendor } = useApp();
  const { can } = useAdminPermissions();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [reviewingVendor, setReviewingVendor] = useState<Vendor | null>(null);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vendor | null>(null);
  const [decisionNote, setDecisionNote] = useState(
    "KYC docs & business verification passed.",
  );
  const [selectedBadges, setSelectedBadges] = useState<
    VerificationBadgeLevel[]
  >([
    "Contact Verified",
    "Identity Verified",
    "Business Verified",
    "Service Verified",
  ]);

  const canApproveReject = can("vendor_management", "approve_reject");
  const canEdit = can("vendor_management", "edit");
  const canToggleStatus = can("vendor_management", "activate_deactivate");
  const canDelete = can("vendor_management", "delete");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      if (statusFilter !== "all" && v.verificationStatus !== statusFilter)
        return false;
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.category.toLowerCase().includes(q) &&
        !v.locality.toLowerCase().includes(q) &&
        !v.city.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [vendors, search, statusFilter]);

  const toggleBadge = (b: VerificationBadgeLevel) => {
    setSelectedBadges((prev) =>
      prev.includes(b) ? prev.filter((item) => item !== b) : [...prev, b],
    );
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVendor) return;
    updateVendorProfile(editingVendor.id, {
      name: editingVendor.name,
      locality: editingVendor.locality,
      city: editingVendor.city,
      phone: editingVendor.phone,
      startingPrice: editingVendor.startingPrice,
    });
    setEditingVendor(null);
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
            placeholder="Search vendors by name, category, or location..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-shell text-xs focus:outline-none focus:border-wine"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["all", "pending", "approved", "rejected"] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors ${
                  statusFilter === status
                    ? "bg-berry text-white"
                    : "bg-cream text-soft hover:bg-petal"
                }`}
              >
                {status}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Vendor Table */}
      <div className="bg-white rounded-2xl border border-petal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-petal text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    No vendors match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-cream/60">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-ink">{v.name}</p>
                      <p className="text-[11px] text-muted">
                        {v.phone || "No phone"}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-soft">{v.category}</td>
                    <td className="py-3 px-4 text-muted">
                      {v.locality}, {v.city}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          v.verificationStatus === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : v.verificationStatus === "pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {v.verificationStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setReviewingVendor(v)}
                          title="Review Details"
                          className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setEditingVendor(v)}
                            title="Edit Vendor"
                            className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {canToggleStatus && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateVendorProfile(v.id, {
                                  verificationStatus:
                                    v.verificationStatus === "approved"
                                      ? "pending"
                                      : "approved",
                                })
                              }
                              title={
                                v.verificationStatus === "approved"
                                  ? "Deactivate"
                                  : "Activate"
                              }
                              className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-amber-700"
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                verifyVendor(
                                  v.id,
                                  "rejected",
                                  "Suspended by administrator",
                                )
                              }
                              title="Suspend Vendor"
                              className="p-1.5 rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(v)}
                            title="Delete Vendor"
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

      {/* Review & Approve/Reject Modal */}
      {reviewingVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-white rounded-2xl border border-petal max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                {reviewingVendor.name}
              </h3>
              <button
                type="button"
                onClick={() => setReviewingVendor(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-1.5 text-soft">
              <p>
                <strong>Category:</strong> {reviewingVendor.category}
              </p>
              <p>
                <strong>Location:</strong> {reviewingVendor.locality},{" "}
                {reviewingVendor.city}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span className="capitalize">
                  {reviewingVendor.verificationStatus}
                </span>
              </p>
              {reviewingVendor.kycDetails && (
                <p>
                  <strong>KYC:</strong>{" "}
                  {reviewingVendor.kycDetails.businessType} · PAN{" "}
                  {reviewingVendor.kycDetails.panMasked}
                </p>
              )}
            </div>

            {canApproveReject && (
              <div className="pt-3 border-t border-petal space-y-3">
                <p className="text-xs font-semibold text-ink">
                  Verification Badges
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_BADGES.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => toggleBadge(b)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                        selectedBadges.includes(b)
                          ? "bg-berry text-white border-wine"
                          : "bg-cream text-soft border-shell"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soft mb-1">
                    Decision Note
                  </label>
                  <input
                    type="text"
                    value={decisionNote}
                    onChange={(e) => setDecisionNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-shell text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      verifyVendor(
                        reviewingVendor.id,
                        "rejected",
                        decisionNote,
                      );
                      setReviewingVendor(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      verifyVendor(
                        reviewingVendor.id,
                        "approved",
                        decisionNote,
                        selectedBadges,
                      );
                      setReviewingVendor(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                Edit Vendor
              </h3>
              <button
                type="button"
                onClick={() => setEditingVendor(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  value={editingVendor.name}
                  onChange={(e) =>
                    setEditingVendor({ ...editingVendor, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
              <div>
                <label className="block font-semibold text-soft mb-1">
                  Locality
                </label>
                <input
                  type="text"
                  required
                  value={editingVendor.locality}
                  onChange={(e) =>
                    setEditingVendor({
                      ...editingVendor,
                      locality: e.target.value,
                    })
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
                  value={editingVendor.phone || ""}
                  onChange={(e) =>
                    setEditingVendor({
                      ...editingVendor,
                      phone: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-shell"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingVendor(null)}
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
        title="Delete Vendor Account"
        description={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete Vendor"
        onConfirm={() => {
          if (deleteTarget) deleteVendor(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
