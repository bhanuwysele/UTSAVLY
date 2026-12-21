import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, Calculator, FolderKanban, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export const FloatingAIPlannerButton: React.FC = () => {
  const { showToast } = useApp();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isGuestOrCustomer = !isAuthenticated || user?.role === 'customer';
  const isCustomer = isAuthenticated && user?.role === 'customer';

  if (!isGuestOrCustomer) {
    return null;
  }

  const quickActions = [
    {
      label: 'Smart Budget Allocation',
      sub: 'Balanced ceremony-wise budget planning',
      icon: Calculator,
      to: '/ai-planner?mode=budget',
      tone: 'bg-[#713447]/45 text-[#C6A36A]',
    },
    {
      label: 'Event & Checklist Co-Pilot',
      sub: 'Curated timelines and recommended vendor roles',
      icon: FolderKanban,
      to: '/ai-planner?mode=event',
      tone: 'bg-[#713447]/45 text-[#D48789]',
    },
    {
      label: 'Ask Celebration Concierge',
      sub: 'Intelligent assistance for Hyderabad celebrations',
      icon: Bot,
      to: '/ai-planner',
      tone: 'bg-[#713447]/45 text-[#F7F2EA]',
    },
  ];

  const handleActionClick = (to: string) => {
    setOpen(false);
    if (!isCustomer) {
      showToast(
        'Customer Sign-In Required',
        'Please sign in as a Customer to run AI planning workflows.',
        'info'
      );
      navigate('/login');
      return;
    }
    navigate(to);
  };

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-72 sm:w-80 rounded-2xl bg-[#351321]/95 backdrop-blur-xl border border-[#C6A36A]/35 shadow-[0_22px_54px_rgba(14,7,10,0.65)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-white/12 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full luxury-gradient-btn flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-[#F7F2EA]" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#F7F2EA]">AI Planner</p>
                  <p className="text-[10px] text-[#D9C9CF]">Concierge · Budgets · Timelines</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-[#D9C9CF] hover:text-[#F7F2EA] cursor-pointer"
                aria-label="Close AI Planner menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {quickActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => handleActionClick(act.to)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#29282B]/75 hover:bg-[#713447]/45 border border-white/12 hover:border-[#C6A36A]/45 flex items-start gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${act.tone}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#F7F2EA]">{act.label}</p>
                      <p className="text-[11px] text-[#D9C9CF] leading-snug">{act.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleActionClick('/ai-planner')}
              className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl luxury-gradient-btn text-xs cursor-pointer"
            >
              Open AI Planner
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-full luxury-gradient-btn shadow-[0_14px_34px_rgba(53,19,33,0.5)] text-xs sm:text-sm cursor-pointer border border-[#C6A36A]/35"
        aria-label="Open AI Planner"
      >
        <Sparkles className="w-4 h-4 text-[#F7F2EA]" />
        <span>AI Planner</span>
      </button>
    </div>
  );
};
