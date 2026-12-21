import React from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { BRAND_CONFIG } from '../data/brand';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from './ui/SafeImage';

const FOOTER_GALLERY = [
  { src: '/images/hero-celebration.jpg', alt: 'Luxury wedding courtyard' },
  { src: '/images/live-band.jpg', alt: 'Live indie fusion band' },
  { src: '/images/banquet-hall.jpg', alt: 'Sunlit banquet hall' },
  { src: '/images/cultural-festival.jpg', alt: 'Cultural heritage festival' },
  { src: '/images/baraat-band.jpg', alt: 'Traditional baraat celebration' },
  { src: '/images/private-soiree.jpg', alt: 'Private rooftop soiree' },
];

export const Footer: React.FC = () => {
  const { resetDemoData } = useApp();
  const { user, isAuthenticated } = useAuth();

  const portalRoute =
    !isAuthenticated || !user
      ? { label: 'Login / Sign Up', to: '/login' }
      : user.role === 'vendor'
      ? { label: 'Vendor Studio', to: '/dashboard/vendor' }
      : user.role === 'organizer'
      ? { label: 'Organizer Console', to: '/dashboard/organizer' }
      : user.role === 'admin' || user.role === 'superadmin'
      ? { label: 'Admin Console', to: '/dashboard/admin' }
      : { label: 'My Dashboard', to: '/dashboard/customer' };

  return (
    <footer className="bg-[#29282B] text-[#F7F2EA] border-t border-white/10 mt-auto overflow-hidden">
      {/* Proportional Moving Horizontal Event Strip */}
      <div className="pt-10 pb-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F2EA]">
            Every celebration deserves craft.
          </h2>
          <a
            href={`mailto:${BRAND_CONFIG.supportEmail}`}
            className="text-sm font-semibold text-[#C6A36A] hover:text-white transition-colors"
          >
            {BRAND_CONFIG.supportEmail}
          </a>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="flex items-center gap-4 w-max animate-marquee px-3">
            {[...FOOTER_GALLERY, ...FOOTER_GALLERY].map((item, idx) => (
              <div
                key={`${item.src}-${idx}`}
                className="relative w-44 sm:w-52 aspect-[16/10] rounded-xl overflow-hidden border border-white/15 shrink-0 bg-[#351321]"
              >
                <SafeImage src={item.src} alt={item.alt} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="font-serif-editorial text-2xl font-bold tracking-[0.08em] uppercase text-[#F7F2EA]">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-white/10 text-[#C6A36A]">
                {BRAND_CONFIG.city}
              </span>
            </div>
            <p className="text-sm text-[#D9C9CF] max-w-sm leading-relaxed">
              Plan multi-ceremony weddings, birthdays, concerts &amp; corporate events with verified vendors, PDF custom quotes, shared QR albums &amp; livestreams.
            </p>
            <p className="text-[11px] text-[#D9C9CF]/75">{BRAND_CONFIG.demoNotice}</p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#C6A36A]">Explore</h4>
            <ul className="space-y-2 text-sm text-[#D9C9CF]">
              <li><Link to="/services" className="hover:text-[#F7F2EA] transition-colors">Explore Services</Link></li>
              <li><Link to="/events" className="hover:text-[#F7F2EA] transition-colors">Explore Events</Link></li>
              <li><Link to="/invitations" className="hover:text-[#F7F2EA] transition-colors">Digital Creations</Link></li>
              <li><Link to="/shortlist" className="hover:text-[#F7F2EA] transition-colors">My Shortlist &amp; Compare</Link></li>
              <li><Link to="/become-a-vendor" className="hover:text-[#F7F2EA] transition-colors">Become a Vendor</Link></li>
              <li><Link to={portalRoute.to} className="hover:text-[#F7F2EA] transition-colors">{portalRoute.label}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#D48789]">Concierge &amp; Support</h4>
            <p className="text-sm text-[#D9C9CF]">{BRAND_CONFIG.supportEmail}</p>
            <p className="text-xs text-[#D9C9CF]/75">{BRAND_CONFIG.supportPhone} · {BRAND_CONFIG.city}</p>
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F2EA] bg-white/8 hover:bg-white/15 border border-white/14 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#D9C9CF]/75">
          <p>© {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.</p>
          <p>Protected PII policy: PAN, Aadhaar &amp; personal customer handles remain masked in public/vendor UI.</p>
        </div>
      </div>
    </footer>
  );
};
