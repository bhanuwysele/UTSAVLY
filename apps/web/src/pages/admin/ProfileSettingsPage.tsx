import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";

export const ProfileSettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      "Profile Updated (Local Preview)",
      "Backend API integration is pending for persistent profile updates.",
      "info",
    );
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPassword("");
    setNewPassword("");
    showToast(
      "Password Change Pending Backend",
      "Password updates require backend authentication API integration.",
      "warning",
    );
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl border border-petal p-6 space-y-4"
      >
        <h2 className="font-serif-editorial text-lg font-semibold text-ink">
          Profile Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-soft mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-shell"
            />
          </div>
          <div>
            <label className="block font-semibold text-soft mb-1">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ""}
              className="w-full px-3 py-2 rounded-xl border border-shell bg-cream text-muted"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-berry text-white text-xs font-semibold hover:bg-deep"
        >
          <Save className="w-3.5 h-3.5" /> Update Profile
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-2xl border border-petal p-6 space-y-4"
      >
        <h2 className="font-serif-editorial text-lg font-semibold text-ink">
          Change Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-soft mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-shell"
            />
          </div>
          <div>
            <label className="block font-semibold text-soft mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-shell"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl border border-shell text-xs font-semibold text-wine hover:bg-cream"
        >
          Change Password
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-petal p-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-ink">Session</h3>
          <p className="text-xs text-muted">
            Sign out of your administrator session.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>
    </div>
  );
};
