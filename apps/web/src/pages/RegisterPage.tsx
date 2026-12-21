import { AuthPanel } from "../components/AuthPanel";
import {
  Button,
  Notice,
  TextField,
  SelectField,
  PasswordField,
} from "../components/ui/controls";
import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Mail, User, UserCheck } from "lucide-react";
import { getDashboardRoute, useAuth } from "../context/AuthContext";

import { UserRole } from "../types";

const REGISTER_ROLES: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "vendor", label: "Vendor / Service Provider" },
  { value: "organizer", label: "Event Organizer" },
];

export const RegisterPage: React.FC = () => {
  const { user, isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("customer");

  const [error, setError] = useState("");

  if (isAuthenticated && user) {
    if (user.role === "vendor" && user.profileCompleted === false) {
      return <Navigate to="/become-a-vendor" replace />;
    }
    return <Navigate to={getDashboardRoute(user.role)} replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const res = register(fullName, email, password, role);
    if (!res.ok || !res.user) {
      setError(res.error || "Unable to create account.");
      return;
    }
    setError("");
    if (res.user.role === "vendor") {
      navigate("/become-a-vendor", { replace: true });
    } else {
      navigate(getDashboardRoute(res.user.role), { replace: true });
    }
  };

  return (
    <AuthPanel
      title="Create Your Account"
      description="This is a local demo. Use a fictional name, email and password."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        <TextField
          icon={<User />}
          label="Full Name"
          required
          placeholder="Ananya Rao"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            setError("");
          }}
        />
        <TextField
          icon={<Mail />}
          label="Email Address"
          required
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />
        <SelectField
          icon={<UserCheck />}
          label="Register As"
          value={role}
          onChange={(e) => {
            setRole(e.target.value as UserRole);
            setError("");
          }}
        >
          {REGISTER_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </SelectField>
        <PasswordField
          label="Password"
          required
          placeholder="At least 6 characters"
          minLength={6}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />
        <PasswordField
          label="Confirm Password"
          required
          minLength={6}
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setError("");
          }}
        />
        <Button type="submit" className="w-full">
          Register
          <ArrowRight aria-hidden="true" size={16} />
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-wine hover:underline">
          Login
        </Link>
      </p>
    </AuthPanel>
  );
};
