import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const FloatingAIPlannerButton: React.FC = () => {
  const { pathname } = useLocation();
  const { isAuthenticated, user } = useAuth();

  const isHomepage = pathname === "/";
  const isGuestOrCustomer = !isAuthenticated || user?.role === "customer";

  if (!isHomepage || !isGuestOrCustomer) {
    return null;
  }

  return (
    <Link
      to="/ai-planner"
      aria-label="Open AI Planner"
      className="pointer-events-auto shrink-0 only:ml-auto group inline-flex items-center gap-2.5 px-2 py-2 sm:px-4 sm:py-3 rounded-full luxury-gradient-btn text-cream shadow-lg shadow-wine/25 border border-marigold/40 hover:scale-105 hover:shadow-xl hover:shadow-wine/35 transition-all duration-200"
    >
      <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
        <Sparkles className="w-4 h-4 text-[#F3D299] group-hover:rotate-12 transition-transform duration-200" />
      </span>
      <span className="hidden sm:inline text-sm font-semibold tracking-wide pr-0.5">
        AI Planner
      </span>
    </Link>
  );
};
