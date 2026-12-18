import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  sheetOnMobile?: boolean;
  children: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  sheetOnMobile = true,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2C161D]/45 backdrop-blur-sm"
          />
          <motion.div
            initial={sheetOnMobile ? { opacity: 0, y: 28 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={sheetOnMobile ? { opacity: 0, y: 24 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full ${SIZE_CLASSES[size]} bg-[#FFF7F5] text-[#2C161D] border border-[#E8B7B7] shadow-[0_24px_64px_rgba(118,44,64,0.22)] ${
              sheetOnMobile
                ? 'rounded-t-2xl sm:rounded-2xl max-h-[90vh]'
                : 'rounded-2xl max-h-[90vh] mx-4'
            } flex flex-col overflow-hidden`}
          >
            {(title || subtitle) && (
              <div className="px-5 py-4 bg-white border-b border-[#E8B7B7]/60 flex items-start justify-between gap-4 shrink-0">
                <div>
                  {title && (
                    <h3 className="font-serif-editorial text-xl font-semibold text-[#762C40]">
                      {title}
                    </h3>
                  )}
                  {subtitle && <p className="text-xs text-[#6E5058] mt-0.5">{subtitle}</p>}
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-[#6E5058] hover:text-[#762C40] hover:bg-[#FFF7F5] transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            <div className="overflow-y-auto p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
