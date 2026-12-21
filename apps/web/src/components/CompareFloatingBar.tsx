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
        <div className="bg-[#351321]/92 backdrop-blur-xl text-[#F7F2EA] rounded-2xl shadow-[0_18px_48px_rgba(0,0,0,0.55)] border border-[#C6A36A]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C6A36A] uppercase tracking-wider">
              <GitCompareArrows className="w-4 h-4" />
              Compare ({compared.length}/3)
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {compared.map((v) => (
                <div
                  key={v.id}
                  className="inline-flex items-center gap-2 bg-white/8 border border-white/14 rounded-xl pl-1.5 pr-2 py-1 text-xs"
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
                    className="text-[#D9C9CF] hover:text-[#D48789] cursor-pointer"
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
              className="text-xs text-[#D9C9CF] hover:text-[#F7F2EA] px-2.5 py-1.5 cursor-pointer"
            >
              Clear
            </button>
            <Link
              to="/compare"
              className="inline-flex items-center gap-1.5 luxury-gradient-btn text-xs px-4 py-2 rounded-xl"
            >
              Compare &amp; Quote
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
