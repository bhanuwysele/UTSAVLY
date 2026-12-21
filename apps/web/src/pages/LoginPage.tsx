import { AuthPanel } from "../components/AuthPanel";
import {
  Button,
  Notice,
  TextField,
  SelectField,
  PasswordField,
  Chip,
} from "../components/ui/controls";
import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Mail, UserCheck } from "lucide-react";
import {
  DEMO_ACCOUNTS,
  getDashboardRoute,
  useAuth,
} from "../context/AuthContext";

import { UserRole } from "../types";

const LOGIN_ROLES: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "vendor", label: "Vendor / Service Provider" },
  { value: "organizer", label: "Event Organizer" },
  { value: "admin", label: "Admin" },
  { value: "superadmin", label: "Super Admin" },
];

export const LoginPage: React.FC = () => {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  if (isAuthenticated && user) {
    if (user.role === "vendor" && user.profileCompleted === false) {
      return <Navigate to="/become-a-vendor" replace />;
    }
    return <Navigate to={getDashboardRoute(user.role)} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, role);
    if (!res.ok || !res.user) {
      setError(res.error || "Unable to sign in.");
      return;
    }
    setError("");
    if (res.user.role === "vendor" && res.user.profileCompleted === false) {
      navigate("/become-a-vendor", { replace: true });
    } else {
      navigate(getDashboardRoute(res.user.role), { replace: true });
    }
  };

  const fillDemoCredentials = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setEmail(DEMO_ACCOUNTS[selectedRole].email);
    setPassword(DEMO_ACCOUNTS[selectedRole].password);
    setError("");
  };

  return (
    <AuthPanel
      title="Welcome Back"
      description="Use a sample account below. Do not enter a real password."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        <SelectField
          icon={<UserCheck />}
          label="Login As"
          value={role}
          onChange={(e) => {
            setRole(e.target.value as UserRole);
            setError("");
          }}
        >
          {LOGIN_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </SelectField>
        <TextField
          icon={<Mail />}
          label="Email Address"
          required
          type={role === "vendor" ? "text" : "email"}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />
        <PasswordField
          label="Password"
          required
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />
        <Button type="submit" className="w-full">
          Login
          <ArrowRight aria-hidden="true" size={16} />
        </Button>
      </form>

      {/* Quick Demo Fill */}
      <div className="mt-5 pt-4 border-t border-shell/60">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2 text-center">
          Choose a sample role to fill in the form
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {LOGIN_ROLES.map((r) => (
            <Chip
              key={r.value}
              selected={
                role === r.value && email === DEMO_ACCOUNTS[r.value].email
              }
              onClick={() => fillDemoCredentials(r.value)}
            >
              {r.label}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        New to Utsavly?{" "}
        <Link
          to="/register"
          className="font-semibold text-wine hover:underline"
        >
          Create an Account
        </Link>
      </p>
    </AuthPanel>
  );
};
