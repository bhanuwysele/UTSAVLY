import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  AdminPermissionAction,
  AdminPermissionModule,
  AdminPermissions,
} from "../../types/admin";
import {
  createDefaultAdminPermissions,
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
} from "../../utils/adminPermissions";

export const RolePermissionsPage: React.FC = () => {
  const { generalAdmins, updateGeneralAdminPermissions } = useApp();
  const [selectedId, setSelectedId] = useState<string>(
    generalAdmins[0]?.id ?? "",
  );
  const selectedAdmin =
    generalAdmins.find((a) => a.id === selectedId) ?? generalAdmins[0];

  const [draft, setDraft] = useState<AdminPermissions>(
    selectedAdmin?.permissions ?? createDefaultAdminPermissions(),
  );

  useEffect(() => {
    if (selectedAdmin) {
      setDraft(selectedAdmin.permissions);
    }
  }, [selectedAdmin?.id]);

  const togglePerm = (
    mod: AdminPermissionModule,
    act: AdminPermissionAction,
  ) => {
    setDraft((prev) => ({
      ...prev,
      [mod]: {
        ...prev[mod],
        [act]: !prev[mod][act],
      },
    }));
  };

  const handleSave = () => {
    if (!selectedAdmin) return;
    updateGeneralAdminPermissions(selectedAdmin.id, draft);
  };

  if (generalAdmins.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-petal p-8 text-center text-xs text-muted">
        No General Admin accounts found. Create one in Admin Management first.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-petal p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-soft">
            Select General Admin:
          </label>
          <select
            value={selectedAdmin?.id ?? ""}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-shell text-xs bg-white min-w-[240px]"
          >
            {generalAdmins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.email})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-berry text-white text-xs font-semibold hover:bg-deep"
        >
          <Save className="w-3.5 h-3.5" /> Save Permissions
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-petal overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-cream border-b border-petal text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="py-3 px-4">Module</th>
                {PERMISSION_ACTIONS.map((a) => (
                  <th key={a.key} className="py-3 px-3 text-center">
                    {a.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-petal">
              {PERMISSION_MODULES.map((m) => (
                <tr key={m.key} className="hover:bg-cream/50">
                  <td className="py-3 px-4 font-semibold text-ink">
                    {m.label}
                  </td>
                  {PERMISSION_ACTIONS.map((a) => (
                    <td key={a.key} className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(draft[m.key]?.[a.key])}
                        onChange={() => togglePerm(m.key, a.key)}
                        className="w-4 h-4 accent-wine rounded cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
