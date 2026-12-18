import React from 'react';
import { cn } from '../../utils/format';

interface AtmosphericCanvasProps {
  variant?: 'hero' | 'section' | 'dark' | 'celebrity';
  className?: string;
}

export const AtmosphericCanvas: React.FC<AtmosphericCanvasProps> = ({
  variant = 'hero',
  className,
}) => {
  const isDarkSurface = variant === 'dark' || variant === 'celebrity';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden select-none',
        className
      )}
    >
      {/* Warm Burgundy, Blush Pink & Muted Gold Meshes */}
      <div
        className={cn(
          'absolute -top-28 -left-20 w-[480px] h-[480px] rounded-full blur-[110px] animate-orb-slow',
          isDarkSurface ? 'bg-[#E8B7B7]/20' : 'bg-[#E8B7B7]/40'
        )}
      />
      <div
        className={cn(
          'absolute top-1/4 -right-24 w-[500px] h-[500px] rounded-full blur-[120px] animate-orb-reverse',
          isDarkSurface ? 'bg-[#D5AA70]/18' : 'bg-[#762C40]/10'
        )}
      />
      <div
        className={cn(
          'absolute -bottom-32 left-1/3 w-[440px] h-[440px] rounded-full blur-[110px] animate-orb-slow',
          isDarkSurface ? 'bg-[#5A1E2F]/50' : 'bg-[#D5AA70]/18'
        )}
      />

      {/* Flowing Editorial Ribbons */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-75 animate-ribbon-flow"
      >
        <defs>
          <linearGradient id={`silk-blush-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#762C40" stopOpacity="0" />
            <stop offset="30%" stopColor={isDarkSurface ? '#E8B7B7' : '#762C40'} stopOpacity={isDarkSurface ? '0.32' : '0.16'} />
            <stop offset="68%" stopColor="#D5AA70" stopOpacity={isDarkSurface ? '0.28' : '0.24'} />
            <stop offset="100%" stopColor="#E8B7B7" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`silk-gold-${variant}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D5AA70" stopOpacity="0" />
            <stop offset="50%" stopColor="#D5AA70" stopOpacity={isDarkSurface ? '0.25' : '0.22'} />
            <stop offset="100%" stopColor="#E8B7B7" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-80,160 C240,55 540,310 880,175 C1150,70 1320,210 1520,125"
          fill="none"
          stroke={`url(#silk-blush-${variant})`}
          strokeWidth="2.2"
        />
        <path
          d="M-60,245 C290,365 620,125 960,265 C1200,355 1360,220 1520,275"
          fill="none"
          stroke={`url(#silk-gold-${variant})`}
          strokeWidth="1.8"
        />
        <path
          d="M-100,335 C300,225 680,415 1040,280 C1240,205 1380,315 1540,240"
          fill="none"
          stroke={`url(#silk-blush-${variant})`}
          strokeWidth="1.2"
          strokeDasharray="6 10"
        />
      </svg>

      {/* Subtle Floating Celebration Light Particles */}
      <div className="hidden sm:block absolute top-16 left-[18%] w-1.5 h-1.5 rounded-full bg-[#D5AA70]/60 animate-glow-pulse" />
      <div className="hidden sm:block absolute top-36 right-[22%] w-2 h-2 rounded-full bg-[#E8B7B7]/65 animate-orb-slow" />
      <div className="hidden sm:block absolute bottom-20 left-[44%] w-1.5 h-1.5 rounded-full bg-[#D5AA70]/55 animate-glow-pulse" />
    </div>
  );
};
