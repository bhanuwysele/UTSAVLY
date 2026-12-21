import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'warning'
              ? AlertCircle
              : toast.variant === 'info'
              ? Info
              : CheckCircle2;
          const accent =
            toast.variant === 'warning'
              ? 'text-[#D48789] bg-[#713447]/45 border border-white/12'
              : toast.variant === 'info'
              ? 'text-[#8F6832] bg-[#FACC15]/25 border border-[#D48789]/45'
              : 'text-[#D48789] bg-[#29282B] border border-white/12';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto bg-[#351321]/88 backdrop-blur-md border border-white/12 rounded-xl shadow-[0_14px_38px_rgba(118,44,64,0.16)] px-4 py-3 flex items-start gap-3"
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${accent}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#F7F2EA]">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-[#D9C9CF] mt-0.5 line-clamp-2">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-[#D9C9CF]/75 hover:text-[#D48789] p-0.5 rounded transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
