import React, { useState } from 'react';
import { Edit2, Plus, Power, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AdminPermissionAction,
  AdminPermissionModule,
  AdminPermissions,
  GeneralAdminAccount,
} from '../../types/admin';
import {
  createDefaultAdminPermissions,
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
} from '../../utils/adminPermissions';

export const AdminManagementPage: React.FC = () => {
  const {
    generalAdmins,
    auditLogs,
    createGeneralAdmin,
    updateGeneralAdmin,
    toggleGeneralAdminStatus,
    updateGeneralAdminPermissions,
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<GeneralAdminAccount | null>(null);
  const [permTarget, setPermTarget] = useState<GeneralAdminAccount | null>(null);
  const [permDraft, setPermDraft] = useState<AdminPermissions>(createDefaultAdminPermissions());

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPerms, setNewPerms] = useState<AdminPermissions>(createDefaultAdminPermissions());

  const togglePerm = (
    perms: AdminPermissions,
    setPerms: React.Dispatch<React.SetStateAction<AdminPermissions>>,
    mod: AdminPermissionModule,
    act: AdminPermissionAction
  ) => {
    setPerms({
      ...perms,
      [mod]: {
        ...perms[mod],
        [act]: !perms[mod][act],
      },
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createGeneralAdmin({
      name: newName,
      email: newEmail,
      status: 'active',
      permissions: newPerms,
    });
    setNewName('');
    setNewEmail('');
    setNewPerms(createDefaultAdminPermissions());
    setShowCreateModal(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    updateGeneralAdmin(editingAdmin.id, {
      name: editingAdmin.name,
      email: editingAdmin.email,
    });
    setEditingAdmin(null);
  };

  const openPermModal = (admin: GeneralAdminAccount) => {
    setPermTarget(admin);
    setPermDraft(admin.permissions);
  };

  const handleSavePerms = () => {
    if (!permTarget) return;
    updateGeneralAdminPermissions(permTarget.id, permDraft);
    setPermTarget(null);
  };

  const renderPermissionMatrix = (
    perms: AdminPermissions,
    onToggle: (mod: AdminPermissionModule, act: AdminPermissionAction) => void
  ) => (
    <div className="overflow-x-auto border border-[#EFE6DF] rounded-xl">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-[#FAF6F2] border-b border-[#EFE6DF] text-[11px] font-bold text-[#6E5058]">
            <th className="py-2.5 px-3">Module</th>
            {PERMISSION_ACTIONS.map((a) => (
              <th key={a.key} className="py-2.5 px-2 text-center">
                {a.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3ECE6]">
          {PERMISSION_MODULES.map((m) => (
            <tr key={m.key}>
              <td className="py-2.5 px-3 font-semibold text-[#2C161D]">{m.label}</td>
              {PERMISSION_ACTIONS.map((a) => (
                <td key={a.key} className="py-2.5 px-2 text-center">
                  <input
                    type="checkbox"
                    checked={Boolean(perms[m.key]?.[a.key])}
                    onChange={() => onToggle(m.key, a.key)}
                    className="w-4 h-4 accent-[#762C40] rounded cursor-pointer"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
            General Admin Accounts
          </h2>
          <p className="text-xs text-[#6E5058]">
            Create General Admin accounts and assign module-level permissions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#762C40] text-white text-xs font-semibold hover:bg-[#5E2232]"
        >
          <Plus className="w-4 h-4" /> Create General Admin
        </button>
      </div>

      {/* Admins Table */}
      <div className="bg-white rounded-2xl border border-[#EFE6DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F2] border-b border-[#EFE6DF] text-[11px] font-bold uppercase tracking-wider text-[#6E5058]">
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE6] text-xs">
              {generalAdmins.map((admin) => (
                <tr key={admin.id} className="hover:bg-[#FAF6F2]/60">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#2C161D]">{admin.name}</p>
                    <p className="text-[11px] text-[#6E5058]">{admin.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        admin.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {admin.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#6E5058]">{admin.createdAt}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openPermModal(admin)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6F2] text-[#762C40] font-semibold hover:bg-[#EFE6DF]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Permissions
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingAdmin(admin)}
                        title="Edit Admin"
                        className="p-1.5 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2] hover:text-[#762C40]"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleGeneralAdminStatus(admin.id)}
                        title={admin.status === 'active' ? 'Deactivate' : 'Activate'}
                        className="p-1.5 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2] hover:text-amber-700"
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Administrative Activity */}
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-5">
        <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D] mb-3">
          Administrative Activity
        </h3>
        <div className="space-y-2.5 text-xs">
          {auditLogs.slice(0, 8).map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between gap-3 py-2 border-b border-[#F3ECE6] last:border-0"
            >
              <div>
                <span className="font-semibold text-[#2C161D]">{log.actor}</span>{' '}
                <span className="text-[#4A2E35]">{log.action}</span>{' '}
                <span className="text-[#6E5058]">({log.target})</span>
              </div>
              <span className="text-[11px] text-[#8D7178] shrink-0">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Create Admin Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-[#EFE6DF] max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                Create General Admin
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#4A2E35] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#4A2E35] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
                />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#2C161D] mb-2">Assign Permissions</p>
              {renderPermissionMatrix(newPerms, (mod, act) =>
                togglePerm(newPerms, setNewPerms, mod, act)
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl border border-[#E6D8CE] text-xs font-semibold text-[#4A2E35]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#762C40] text-white text-xs font-semibold hover:bg-[#5E2232]"
              >
                Create Admin
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Admin Modal */}
      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-[#EFE6DF] max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                Edit General Admin
              </h3>
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                className="p-1 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#4A2E35] mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editingAdmin.name}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#4A2E35] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={editingAdmin.email}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6D8CE]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                className="px-4 py-2 rounded-xl border border-[#E6D8CE] text-xs font-semibold text-[#4A2E35]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#762C40] text-white text-xs font-semibold hover:bg-[#5E2232]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Permissions Modal */}
      {permTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <div className="bg-white rounded-2xl border border-[#EFE6DF] max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">
                  Permissions: {permTarget.name}
                </h3>
                <p className="text-xs text-[#6E5058]">{permTarget.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setPermTarget(null)}
                className="p-1 rounded-lg text-[#6E5058] hover:bg-[#FAF6F2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderPermissionMatrix(permDraft, (mod, act) =>
              togglePerm(permDraft, setPermDraft, mod, act)
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPermTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E6D8CE] text-xs font-semibold text-[#4A2E35]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePerms}
                className="px-4 py-2 rounded-xl bg-[#762C40] text-white text-xs font-semibold hover:bg-[#5E2232]"
              >
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
