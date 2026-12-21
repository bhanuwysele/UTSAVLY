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
  const isAccentRich = variant === 'dark' || variant === 'celebrity';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden select-none',
        className
      )}
    >
      {/* Rich Burgundy, Celebration Rose & Champagne Gold Ambient Celebration Washes */}
      <div
        className={cn(
          'absolute -top-28 -left-20 w-[440px] h-[440px] rounded-full blur-[120px] animate-orb-slow',
          isAccentRich ? 'bg-[#713447]/36' : 'bg-[#713447]/28'
        )}
      />
      <div
        className={cn(
          'absolute top-1/4 -right-24 w-[460px] h-[460px] rounded-full blur-[130px] animate-orb-reverse',
          isAccentRich ? 'bg-[#C6A36A]/18' : 'bg-[#D48789]/16'
        )}
      />
      <div
        className={cn(
          'absolute -bottom-32 left-1/3 w-[420px] h-[420px] rounded-full blur-[120px] animate-orb-slow',
          isAccentRich ? 'bg-[#351321]/55' : 'bg-[#C6A36A]/14'
        )}
      />

      {/* Flowing Celebration Ribbons */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-60 animate-ribbon-flow"
      >
        <defs>
          <linearGradient id={`silk-festive-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D48789" stopOpacity="0" />
            <stop offset="32%" stopColor="#D48789" stopOpacity="0.28" />
            <stop offset="68%" stopColor="#C6A36A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#713447" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`silk-cyan-${variant}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C6A36A" stopOpacity="0" />
            <stop offset="50%" stopColor="#D48789" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#713447" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-80,160 C240,55 540,310 880,175 C1150,70 1320,210 1520,125"
          fill="none"
          stroke={`url(#silk-festive-${variant})`}
          strokeWidth="2"
        />
        <path
          d="M-60,245 C290,365 620,125 960,265 C1200,355 1360,220 1520,275"
          fill="none"
          stroke={`url(#silk-cyan-${variant})`}
          strokeWidth="1.6"
        />
      </svg>
    </div>
  );
};
