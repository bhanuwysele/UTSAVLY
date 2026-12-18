import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const FloatingAIPlannerButton: React.FC = () => {
  const { pathname } = useLocation();
  const { isAuthenticated, user } = useAuth();

  const isHomepage = pathname === '/';
  const isGuestOrCustomer = !isAuthenticated || user?.role === 'customer';

  if (!isHomepage || !isGuestOrCustomer) {
    return null;
  }

  return (
    <Link
      to="/ai-planner"
      aria-label="Open AI Planner"
      className="fixed bottom-6 right-5 sm:bottom-8 sm:right-8 z-40 group inline-flex items-center gap-2.5 px-4 py-3 rounded-full luxury-gradient-btn text-[#FFF7F5] shadow-lg shadow-[#762C40]/25 border border-[#D5AA70]/40 hover:scale-105 hover:shadow-xl hover:shadow-[#762C40]/35 transition-all duration-200"
    >
      <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
        <Sparkles className="w-4 h-4 text-[#F3D299] group-hover:rotate-12 transition-transform duration-200" />
      </span>
      <span className="text-xs sm:text-sm font-semibold tracking-wide pr-0.5">
        AI Planner
      </span>
    </Link>
  );
};
