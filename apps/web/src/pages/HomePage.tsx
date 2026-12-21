import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Crown,
  Gift,
  Mail,
  Package,
  QrCode,
  Radio,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { BotanicalFloralFrame } from '../components/ui/BotanicalFloralFrame';
import { CinematicVideoReel } from '../components/CinematicVideoReel';
import { Reveal } from '../components/ui/Reveal';
import { MagneticButton } from '../components/ui/MagneticButton';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';
import { CreateEventQuickModal } from '../components/CreateEventQuickModal';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

/**
 * 4 side-by-side vertical showcase columns showcasing core services & signature experiences
 * in opposing up-and-down motion loops.
 */
const FOUR_VIEW_SLIDING_COLUMNS = [
  {
    id: 'col-weddings',
    direction: 'up' as const,
    accent: 'text-[#C6A36A] border-[#C6A36A]/45',
    items: [
      { title: 'Architectural Banquet Halls', tag: 'Venues', src: '/images/banquet-hall.jpg', to: '/services?category=banquet-halls' },
      { title: 'Floral & Stage Design', tag: 'Decoration', src: '/images/decor-mandap.jpg', to: '/services?category=decor' },
      { title: 'Luxury Wedding Courtyards', tag: 'Core Weddings', src: '/images/hero-celebration.jpg', to: '/services?group=core' },
    ],
  },
  {
    id: 'col-entertainment',
    direction: 'down' as const,
    accent: 'text-[#D48789] border-[#D48789]/45',
    items: [
      { title: 'Concerts & Live Stages', tag: 'Concerts', src: '/images/concert-stage-wide.jpg', to: '/services?group=entertainment' },
      { title: 'DJs & Nightlife Audio', tag: 'DJ Productions', src: '/images/dj-nightlife.jpg', to: '/services?category=dj-sound' },
      { title: 'Royal Baraat & Processions', tag: 'Baraat Ensembles', src: '/images/baraat-band.jpg', to: '/services?category=baraat-bands' },
    ],
  },
  {
    id: 'col-experiences',
    direction: 'up' as const,
    accent: 'text-[#C6A36A] border-[#C6A36A]/45',
    items: [
      { title: 'Pre-Wedding Destinations', tag: 'Destinations', src: '/images/prewedding-sunset.jpg', to: '/explore?category=pre-wedding-locations' },
      { title: 'Themed Miniature Setups', tag: 'Bespoke Dioramas', src: '/images/miniature-diorama.jpg', to: '/explore?category=themed-miniature-setup' },
      { title: 'Celebrity Bookings', tag: 'Special Appearances', src: '/images/celebrity-stage.jpg', to: '/celebrities' },
    ],
  },
  {
    id: 'col-hospitality',
    direction: 'down' as const,
    accent: 'text-[#D48789] border-[#D48789]/45',
    items: [
      { title: 'Artisanal Catering & Feasts', tag: 'Gastronomy', src: '/images/catering-feast.jpg', to: '/services?category=catering' },
      { title: 'Live Music & Ensembles', tag: 'Live Bands', src: '/images/live-band.jpg', to: '/services?category=live-bands' },
      { title: 'Cultural Heritage Production', tag: 'Cultural Events', src: '/images/cultural-festival.jpg', to: '/events' },
    ],
  },
];

const THREE_PILLAR_PREVIEWS = [
  {
    title: 'Core Event Services',
    subtitle: 'Includes Venues as a dedicated subcategory, alongside planning, decor, catering & photography',
    image: '/images/banquet-hall.jpg',
    to: '/services?group=core',
    badge: 'Foundation · 17 Services',
    borderTone: 'border-[#C6A36A]/35 hover:border-[#C6A36A]',
    pillTone: 'bg-[#713447]/45 text-[#C6A36A]',
  },
  {
    title: 'Entertainment',
    subtitle: 'DJs, live fusion bands, classical orchestras, baraat ensembles, dancers, anchors & celebrities',
    image: '/images/live-band.jpg',
    to: '/services?group=entertainment',
    badge: 'Performance · 8 Categories',
    borderTone: 'border-[#D48789]/35 hover:border-[#D48789]',
    pillTone: 'bg-[#713447]/45 text-[#D48789]',
  },
  {
    title: 'Special Experiences',
    subtitle: 'Pre-wedding destinations, themed miniature setups, live painting, content creators & booths',
    image: '/images/prewedding-sunset.jpg',
    to: '/services?group=experiences',
    badge: 'Signature · 8 Experiences',
    borderTone: 'border-[#C6A36A]/35 hover:border-[#C6A36A]',
    pillTone: 'bg-[#713447]/45 text-[#F7F2EA]',
  },
];

const DISCOVER_SHOWCASE = [
  {
    title: 'Digital Creations',
    desc: 'Custom event invites, unlockable designer templates, UPI gifting QR & shared guest photo albums.',
    image: '/images/digital-invite-tablet.jpg',
    to: '/invitations',
    icon: Mail,
    accent: 'text-[#C6A36A] bg-[#351321]/85 border border-[#C6A36A]/45',
  },
  {
    title: 'Themed Miniature Setups',
    desc: 'Handcrafted scaled mandap & celebration dioramas with bespoke keepsake figurines.',
    image: '/images/miniature-diorama.jpg',
    to: '/explore?category=themed-miniature-setup',
    icon: Sparkles,
    accent: 'text-[#D48789] bg-[#351321]/85 border border-[#D48789]/45',
  },
  {
    title: 'Celebrity & Special Appearances',
    desc: 'Agency-verified singers, actors, anchors & public personalities.',
    image: '/images/celebrity-stage.jpg',
    to: '/celebrities',
    icon: Crown,
    accent: 'text-[#C6A36A] bg-[#351321]/85 border border-[#C6A36A]/45',
  },
  {
    title: 'Equipment, Outfit & Jewellery',
    desc: 'Curated chairs, AV stages, bridal couture & heritage jewellery rentals.',
    image: '/images/equipment-rentals.jpg',
    to: '/rentals',
    icon: Package,
    accent: 'text-[#D48789] bg-[#351321]/85 border border-[#D48789]/45',
  },
];

const GALLERY_ALBUM_FRAMES = [
  { title: 'Floral Mandap Craft', tag: 'Weddings & Decor', src: '/images/decor-mandap.jpg' },
  { title: 'Golden Hour Portraits', tag: 'Cinema & Film', src: '/images/photography-couple.jpg' },
  { title: 'Luxury Resort Courtyards', tag: 'Heritage Venues', src: '/images/luxury-resort.jpg' },
  { title: 'Live Sangeet Stages', tag: 'Concerts & Bands', src: '/images/live-band.jpg' },
  { title: 'Hyderabadi Royal Feast', tag: 'Culinary Ateliers', src: '/images/catering-feast.jpg' },
  { title: 'Skyline Evening Hosting', tag: 'Private Events', src: '/images/private-soiree.jpg' },
  { title: 'Pre-Wedding Lakefronts', tag: 'Destinations', src: '/images/prewedding-sunset.jpg' },
  { title: 'Heritage Baraat Percussion', tag: 'Traditional Sets', src: '/images/baraat-band.jpg' },
];

export const HomePage: React.FC = () => {
  const { showToast } = useApp();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const isCustomer = isAuthenticated && user?.role === 'customer';
  const isVendorOrOrganizer =
    isAuthenticated && (user?.role === 'vendor' || user?.role === 'organizer');

  const handleCustomerCreateAction = () => {
    if (!isCustomer) {
      showToast(
        'Customer Sign-In Required',
        'Please sign in as a Customer to create and manage event folders.',
        'info'
      );
      navigate('/login');
      return;
    }
    setCreateOpen(true);
  };

  const handleCustomerCompareAction = () => {
    if (!isCustomer) {
      showToast(
        'Customer Sign-In Required',
        'Please sign in as a Customer to compare vendors and quotations.',
        'info'
      );
      navigate('/login');
      return;
    }
    navigate('/compare');
  };

  return (
    <PageTransition>
      {/* SECTION 01 — CLEAN FULL-VIEWPORT MOVING-LOOP CELEBRATION HERO */}
      <section className="relative min-h-[86vh] flex flex-col justify-end overflow-hidden bg-[#29282B]">
        <CinematicVideoReel activeIndex={sceneIndex} onSceneChange={setSceneIndex} intervalMs={5000} />

        {/* Minimal Editorial Copy & Primary Actions */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-14 sm:pb-20 pt-28">
          <div className="max-w-2xl space-y-5">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-editorial text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold text-[#F7F2EA] leading-[1.03] tracking-[-0.02em]"
            >
              Every moment deserves{' '}
              <span className="italic font-normal text-[#C6A36A]">
                an extraordinary
              </span>{' '}
              celebration.
            </motion.h1>

            <p className="text-sm sm:text-base text-[#F7F2EA]/85 max-w-lg leading-relaxed">
              Discover architectural venues, acclaimed entertainment, private ceremony livestreams, and digital celebration studios.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <MagneticButton>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full luxury-gradient-btn text-sm"
                >
                  Explore Services
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticButton>

              {!isVendorOrOrganizer && (
                <button
                  type="button"
                  onClick={handleCustomerCreateAction}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#351321]/78 backdrop-blur-xl border border-[#C6A36A]/45 text-[#F7F2EA] hover:border-[#C6A36A] hover:text-[#C6A36A] text-sm font-semibold transition-all cursor-pointer"
                >
                  Create Your Event
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02 — 4 SIGNATURE SERVICES AT ONE SIGHT (UP & DOWN VERTICAL SLIDE) */}
      <section className="relative py-14 sm:py-20 bg-[#29282B] border-b border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A36A]">
                  Curated Celebration Showcase
                </span>
                <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#F7F2EA] mt-1">
                  Weddings, Concerts &amp; Celebrated Services
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#D9C9CF] max-w-sm">
                Pre-wedding destinations, themed miniature setups, celebrity appearances, catering, baraat ensembles, and bespoke halls.
              </p>
            </div>
          </Reveal>

          {/* 4-Column Alternating Up & Down Vertical Sliding Stage */}
          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 h-[430px] sm:h-[520px] overflow-hidden rounded-3xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#29282B] to-transparent z-20" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#29282B] to-transparent z-20" />

            {FOUR_VIEW_SLIDING_COLUMNS.map((col) => {
              const animClass = prefersReducedMotion
                ? ''
                : col.direction === 'up'
                ? 'animate-slide-up'
                : 'animate-slide-down';

              return (
                <div
                  key={col.id}
                  className="vertical-showcase-col relative h-full overflow-hidden rounded-2xl"
                >
                  <div className={`flex flex-col gap-4 ${animClass}`}>
                    {[...col.items, ...col.items].map((item, idx) => (
                      <Link
                        key={`${item.title}-${idx}`}
                        to={item.to}
                        className="group relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-[#C6A36A]/25 bg-[#351321] shrink-0 block shadow-lg"
                      >
                        <SafeImage
                          src={item.src}
                          alt={item.title}
                          className="w-full h-full object-cover editorial-image-zoom"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#351321]/88 via-[#29282B]/15 to-transparent" />
                        <div className="absolute inset-x-3 bottom-3 space-y-1">
                          <span
                            className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#29282B]/80 backdrop-blur-md border ${col.accent}`}
                          >
                            {item.tag}
                          </span>
                          <p className="font-serif-editorial text-lg sm:text-xl font-semibold text-[#F7F2EA] leading-tight">
                            {item.title}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 03 — INTEGRATED CELEBRATION STUDIO HUB (REFERENCE 3 CONCEPT) */}
      <section className="dot-studio-bg py-14 sm:py-20 border-b border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="relative rounded-[2rem] glass-panel border border-[#C6A36A]/30 p-6 sm:p-10 lg:p-12 overflow-hidden">
            <BotanicalFloralFrame position="corners" opacity={0.48} />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Celebration Checklist + Shared QR Photo Album */}
              <div className="lg:col-span-4 space-y-4">
                <div className="-rotate-2 hover:rotate-0 transition-transform duration-300 bg-[#351321]/92 border border-[#C6A36A]/45 rounded-2xl p-4 shadow-xl max-w-[270px]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#C6A36A] mb-1.5">
                    <Check className="w-3.5 h-3.5" />
                    Celebration Checklist
                  </div>
                  <p className="text-xs text-[#F7F2EA]/90 leading-relaxed">
                    Organize shortlisted vendors into ceremony folders and evaluate itemized PDF quotations side-by-side.
                  </p>
                </div>

                <Link
                  to="/invitations?tab=album"
                  className="block rotate-1 hover:rotate-0 transition-transform duration-300 bg-[#29282B]/90 rounded-2xl p-2.5 border border-[#D48789]/35 shadow-xl max-w-[260px] ml-auto lg:ml-6"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden">
                    <SafeImage
                      src="/images/photography-couple.jpg"
                      alt="Shared QR Photo Album"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-2 px-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F7F2EA]">Shared QR Photo Album</span>
                    <QrCode className="w-3.5 h-3.5 text-[#C6A36A]" />
                  </div>
                </Link>
              </div>

              {/* Center Editorial Hub */}
              <div className="lg:col-span-4 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#351321] border border-[#C6A36A]/40 shadow-md mx-auto grid grid-cols-2 gap-1.5 p-2.5">
                  <span className="rounded-full bg-[#C6A36A]" />
                  <span className="rounded-full bg-[#D48789]" />
                  <span className="rounded-full bg-[#713447]" />
                  <span className="rounded-full bg-[#F7F2EA]" />
                </div>

                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F7F2EA] leading-[1.1]">
                  Plan, collect &amp; celebrate{' '}
                  <span className="italic font-normal text-[#C6A36A]">all in one place</span>
                </h2>

                <p className="text-xs sm:text-sm text-[#D9C9CF] leading-relaxed">
                  Unify shared guest photo albums, UPI blessing contribution hubs, private ceremony livestreams, and vendor PDF quote comparisons.
                </p>

                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <Link
                    to="/invitations"
                    className="px-5 py-2.5 rounded-full luxury-gradient-btn text-xs"
                  >
                    Open Digital Creations
                  </Link>
                  {!isVendorOrOrganizer && (
                    <button
                      type="button"
                      onClick={handleCustomerCompareAction}
                      className="px-5 py-2.5 rounded-full bg-[#29282B] border border-[#C6A36A]/45 text-[#F7F2EA] hover:border-[#C6A36A] hover:text-[#C6A36A] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Compare Quotes
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Private Livestream + Visual UPI Gifting & Contribution Hub */}
              <div className="lg:col-span-4 space-y-4">
                <Link
                  to={isCustomer ? '/my-events' : '/events'}
                  className="block rotate-2 hover:rotate-0 transition-transform duration-300 bg-[#29282B]/90 rounded-2xl p-3.5 border border-[#C6A36A]/35 shadow-xl max-w-[275px] ml-auto"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#C6A36A] mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5" />
                      Private Livestream
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#713447]/60 text-[#F7F2EA] text-[10px]">
                      Passcode Ready
                    </span>
                  </div>
                  <div className="aspect-[16/9] rounded-xl overflow-hidden mb-2">
                    <SafeImage
                      src="/images/livestream-broadcast.jpg"
                      alt="Private celebration livestream"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] text-[#D9C9CF]">
                    Enable distant loved ones to join any ceremony securely via private passcode broadcast.
                  </p>
                </Link>

                <Link
                  to="/invitations?tab=gifting"
                  className="block -rotate-1 hover:rotate-0 transition-transform duration-300 bg-[#351321]/92 rounded-2xl p-3 border border-[#D48789]/40 shadow-xl max-w-[275px]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#C6A36A]/40 shrink-0">
                      <SafeImage
                        src="/images/upi-gifting.jpg"
                        alt="UPI Gifting and Contribution Hub"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#C6A36A]">
                        <Gift className="w-3 h-3" />
                        Shagun &amp; QR
                      </div>
                      <p className="text-xs font-bold text-[#F7F2EA] mt-0.5">
                        UPI Gifting &amp; Contribution Hub
                      </p>
                      <p className="text-[11px] text-[#D9C9CF] line-clamp-2">
                        Upload QR codes &amp; receive tracked monetary blessings
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04 — EXPLORE SERVICES: THREE PILLARS PREVIEW */}
      <section className="py-14 sm:py-18 bg-[#29282B]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F7F2EA]">
                  Explore Services
                </h2>
                <p className="text-sm text-[#D9C9CF] mt-1">
                  Structured into Core Event Services (with Venues nested inside), Entertainment, and Special Experiences.
                </p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C6A36A] hover:underline shrink-0"
              >
                Browse all 33 services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {THREE_PILLAR_PREVIEWS.map((pillar) => (
              <Link
                key={pillar.title}
                to={pillar.to}
                className={`group glass-card rounded-2xl overflow-hidden border transition-all ${pillar.borderTone}`}
              >
                <div className="aspect-[16/10] overflow-hidden relative bg-[#351321]">
                  <SafeImage
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover editorial-image-zoom"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${pillar.pillTone}`}>
                    {pillar.badge}
                  </span>
                  <h3 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA] group-hover:text-[#C6A36A] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#D9C9CF] leading-relaxed">{pillar.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05 — DISCOVER SIGNATURE EXPERIENCES & PUBLIC EVENTS */}
      <section className="py-14 sm:py-18 bg-[#351321]/65 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F7F2EA]">
                Discover Signature Experiences
              </h2>
              <p className="text-sm text-[#D9C9CF] mt-1">
                From digital invitation suites and miniature dioramas to celebrity bookings and couture rentals.
              </p>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#29282B]/80 border border-[#C6A36A]/35 text-xs font-semibold text-[#F7F2EA] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors shrink-0"
            >
              <Ticket className="w-3.5 h-3.5 text-[#C6A36A]" />
              Explore Happening &amp; Upcoming Events
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DISCOVER_SHOWCASE.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="group glass-card rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#29282B] relative">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover editorial-image-zoom"
                    />
                    <span className={`absolute top-2.5 left-2.5 w-8 h-8 rounded-xl backdrop-blur-md flex items-center justify-center shadow-sm ${item.accent}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA] group-hover:text-[#C6A36A] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#D9C9CF] mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6A36A] pt-1">
                      Explore <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 06 — REAL CELEBRATION MOMENTS (4 IMAGES PER FRAME · LEFT-TO-RIGHT CONTINUOUS SLIDE) */}
      <section className="py-14 sm:py-18 bg-[#29282B] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C6A36A]">
              Portfolio Highlights
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F7F2EA] mt-1">
              Real Celebration Moments
            </h2>
            <p className="text-sm text-[#D9C9CF] mt-1">
              Curated portfolios gliding across verified decorators, cinematographers, and culinary ateliers.
            </p>
          </div>
          <Link
            to="/inspiration"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6A36A] hover:underline shrink-0"
          >
            View Inspiration Gallery
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Bounded frame fitting 4 uniform cards smoothly sliding Left-to-Right */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-3xl">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#29282B] to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#29282B] to-transparent z-10" />

            <div className={`flex gap-5 w-max ${prefersReducedMotion ? '' : 'animate-marquee-ltr'}`}>
              {[...GALLERY_ALBUM_FRAMES, ...GALLERY_ALBUM_FRAMES].map((frame, idx) => (
                <Link
                  key={`${frame.title}-${idx}`}
                  to="/inspiration"
                  className="group shrink-0 w-[260px] sm:w-[275px] lg:w-[292px] rounded-2xl overflow-hidden glass-card transition-all"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#351321]">
                    <SafeImage
                      src={frame.src}
                      alt={frame.title}
                      className="w-full h-full object-cover editorial-image-zoom"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C6A36A]">
                      {frame.tag}
                    </span>
                    <p className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] mt-0.5 line-clamp-1">
                      {frame.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07 — EDITORIAL FLORAL FINAL CTA */}
      <section className="relative py-16 sm:py-22 bg-gradient-to-br from-[#351321] via-[#4A1C2F] to-[#29282B] border-t border-white/10 overflow-hidden">
        <BotanicalFloralFrame opacity={0.62} />
        <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#F7F2EA] leading-tight">
            Start building your celebration folder today.
          </h2>
          <p className="text-sm sm:text-base text-[#D9C9CF] max-w-xl mx-auto">
            Create separate folders for Weddings, Birthdays, or Private Occasions, compare itemized quotations with PDF briefs, and track every milestone transparently.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {!isVendorOrOrganizer && (
              <button
                type="button"
                onClick={handleCustomerCreateAction}
                className="px-7 py-3.5 rounded-full luxury-gradient-btn text-sm cursor-pointer"
              >
                Create Your Event
              </button>
            )}
            <Link
              to="/services"
              className="px-7 py-3.5 rounded-full bg-[#29282B]/80 border border-[#C6A36A]/45 text-[#F7F2EA] hover:border-[#C6A36A] text-sm font-semibold transition-colors"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      <CreateEventQuickModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </PageTransition>
  );
};
