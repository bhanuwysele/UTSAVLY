import React, { createContext, useContext, useEffect, useState } from "react";
import { UserRole } from "../types";
import { useApp } from "./AppContext";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileCompleted?: boolean;
}

interface StoredRegisteredUser extends AuthUser {
  password: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => AuthResult;
  register: (
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ) => AuthResult;
  markVendorProfileCompleted: () => void;
  logout: () => void;
}

const AUTH_STORAGE_KEY = "utsavly_auth_user";
const REGISTERED_USERS_KEY = "utsavly_registered_users";

export const DEMO_ACCOUNTS: Record<
  UserRole,
  { name: string; email: string; password: string }
> = {
  customer: {
    name: "Ananya Rao",
    email: "customer@utsavly.in",
    password: "password123",
  },
  vendor: {
    name: "Utsavly Vendor Partner",
    email: "vendor.utsavly.in",
    password: "vendor123",
  },
  organizer: {
    name: "Hyderabad Live Collective",
    email: "organizer@utsavly.in",
    password: "password123",
  },
  admin: {
    name: "Utsavly Moderator",
    email: "admin@utsavly.in",
    password: "password123",
  },
  superadmin: {
    name: "Utsavly Super Admin",
    email: "superadmin@utsavly.in",
    password: "password123",
  },
};

export function getDashboardRoute(role: UserRole): string {
  switch (role) {
    case "vendor":
      return "/dashboard/vendor";
    case "organizer":
      return "/dashboard/organizer";
    case "admin":
    case "superadmin":
      return "/dashboard/admin";
    case "customer":
    default:
      return "/dashboard/customer";
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "customer":
      return "Customer";
    case "vendor":
      return "Vendor / Service Provider";
    case "organizer":
      return "Event Organizer";
    case "admin":
      return "Admin";
    case "superadmin":
      return "Super Admin";
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.email && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function readRegisteredUsers(): StoredRegisteredUser[] {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { setRole } = useApp();
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  useEffect(() => {
    if (user) {
      setRole(user.role);
    }
  }, [user?.role, setRole]);

  const login = (
    email: string,
    password: string,
    role: UserRole,
  ): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    const isDemoVendorLogin =
      role === "vendor" && normalizedEmail === DEMO_ACCOUNTS.vendor.email;
    if (
      !isDemoVendorLogin &&
      (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
    ) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const demo = DEMO_ACCOUNTS[role];
    if (normalizedEmail === demo.email && password === demo.password) {
      const authUser: AuthUser = {
        id: `demo-${role}`,
        name: demo.name,
        email: demo.email,
        role,
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      setUser(authUser);
      setRole(role);
      return { ok: true, user: authUser };
    }

    const registered = readRegisteredUsers();
    const matched = registered.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.role === role,
    );
    if (matched) {
      if (matched.password !== password) {
        return { ok: false, error: "Incorrect password for this account." };
      }
      const authUser: AuthUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        profileCompleted: matched.profileCompleted ?? true,
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      setUser(authUser);
      setRole(role);
      return { ok: true, user: authUser };
    }

    return {
      ok: false,
      error: `Invalid credentials for ${getRoleLabel(role)}. Use the demo credentials or register an account.`,
    };
  };

  const register = (
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ): AuthResult => {
    if (role === "admin" || role === "superadmin") {
      return {
        ok: false,
        error: "Admin accounts cannot be publicly registered.",
      };
    }
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      return { ok: false, error: "Please enter your full name." };
    }
    if (
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const registered = readRegisteredUsers();
    if (
      registered.some(
        (u) => u.email.toLowerCase() === normalizedEmail && u.role === role,
      )
    ) {
      return {
        ok: false,
        error: "An account with this email and role already exists.",
      };
    }

    const newUser: StoredRegisteredUser = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      email: normalizedEmail,
      role,
      password,
      profileCompleted: role !== "vendor",
    };

    localStorage.setItem(
      REGISTERED_USERS_KEY,
      JSON.stringify([...registered, newUser]),
    );

    const authUser: AuthUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      profileCompleted: newUser.profileCompleted,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    setUser(authUser);
    setRole(role);
    return { ok: true, user: authUser };
  };

  const markVendorProfileCompleted = () => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, profileCompleted: true };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      const registered = readRegisteredUsers();
      const nextRegistered = registered.map((u) =>
        u.email.toLowerCase() === prev.email.toLowerCase() &&
        u.role === prev.role
          ? { ...u, profileCompleted: true }
          : u,
      );
      localStorage.setItem(
        REGISTERED_USERS_KEY,
        JSON.stringify(nextRegistered),
      );
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setRole("customer");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        markVendorProfileCompleted,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
