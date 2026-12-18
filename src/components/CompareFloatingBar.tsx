import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, GitCompareArrows, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from './ui/SafeImage';

export const CompareFloatingBar: React.FC = () => {
  const { compareVendorIds, vendors, removeCompareVendor, clearCompare } = useApp();
  const compared = compareVendorIds
    .map((id) => vendors.find((v) => v.id === id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  if (compared.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-2rem)] max-w-3xl"
      >
        <div className="bg-[#762C40] text-[#FFF7F5] rounded-2xl shadow-[0_16px_45px_rgba(118,44,64,0.35)] border border-[#D5AA70]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D5AA70] uppercase tracking-wider">
              <GitCompareArrows className="w-4 h-4" />
              Compare ({compared.length}/3)
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {compared.map((v) => (
                <div
                  key={v.id}
                  className="inline-flex items-center gap-2 bg-white/10 rounded-xl pl-1.5 pr-2 py-1 text-xs"
                >
                  <SafeImage
                    src={v.coverImage}
                    alt={v.name}
                    className="w-6 h-6 rounded-lg object-cover"
                  />
                  <span className="max-w-[130px] truncate font-medium">{v.name}</span>
                  <button
                    type="button"
                    onClick={() => removeCompareVendor(v.id)}
                    aria-label={`Remove ${v.name} from compare`}
                    className="text-white/70 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs text-white/70 hover:text-white px-2.5 py-1.5"
            >
              Clear
            </button>
            <Link
              to="/compare"
              className="inline-flex items-center gap-1.5 bg-[#D5AA70] hover:bg-[#DFBA85] text-[#2C161D] text-xs font-bold px-4 py-2 rounded-xl transition-all"
            >
              Compare Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
