import React, { useMemo, useState } from "react";
import { ArrowUpRight, CheckCircle2, Eye, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useAdminPermissions } from "../../hooks/useAdminPermissions";
import { ComplaintTicket } from "../../types";

export const ComplaintsPage: React.FC = () => {
  const { complaints, resolveComplaint, escalateComplaint } = useApp();
  const { can } = useAdminPermissions();

  const [statusFilter, setStatusFilter] = useState<
    "all" | "Open" | "Investigating" | "Resolved"
  >("all");
  const [viewingTicket, setViewingTicket] = useState<ComplaintTicket | null>(
    null,
  );

  const canEdit = can("complaints", "edit");

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      return true;
    });
  }, [complaints, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-petal p-4 flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as typeof statusFilter)
          }
          className="px-3 py-2 rounded-xl border border-shell text-xs bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-petal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Raised By</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-petal text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    No complaints match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-cream/60">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-ink">{c.subject}</p>
                      <p className="text-[11px] text-muted">{c.createdAt}</p>
                    </td>
                    <td className="py-3 px-4 capitalize text-soft">
                      {c.reporter}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          c.severity === "High"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {c.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          c.status === "Resolved"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingTicket(c)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-muted hover:bg-cream hover:text-wine"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canEdit && c.status !== "Resolved" && (
                          <>
                            <button
                              type="button"
                              onClick={() => escalateComplaint(c.id)}
                              title="Escalate"
                              className="p-1.5 rounded-lg text-muted hover:bg-amber-50 hover:text-amber-700"
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => resolveComplaint(c.id, "Resolved")}
                              title="Resolve"
                              className="p-1.5 rounded-lg text-muted hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          </>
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

      {viewingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-white rounded-2xl border border-petal max-w-md w-full p-6 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                {viewingTicket.subject}
              </h3>
              <button
                type="button"
                onClick={() => setViewingTicket(null)}
                className="p-1 rounded-lg text-muted hover:bg-cream"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p>
              <strong>Reporter:</strong> {viewingTicket.reporter}
            </p>
            <p>
              <strong>Target Vendor:</strong> {viewingTicket.targetVendor}
            </p>
            <p>
              <strong>Severity:</strong> {viewingTicket.severity}
            </p>
            <p>
              <strong>Status:</strong> {viewingTicket.status}
            </p>
            {canEdit && viewingTicket.status !== "Resolved" && (
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    escalateComplaint(viewingTicket.id);
                    setViewingTicket(null);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-amber-200 text-amber-800 font-semibold hover:bg-amber-50"
                >
                  Escalate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resolveComplaint(viewingTicket.id, "Resolved");
                    setViewingTicket(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  Mark Resolved
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
