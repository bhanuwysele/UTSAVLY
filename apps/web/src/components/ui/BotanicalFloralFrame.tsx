import React from "react";
import { cn } from "../../utils/format";

interface BotanicalFloralFrameProps {
  className?: string;
  position?: "sides" | "corners";
  opacity?: number;
}

/**
 * Delicate botanical floral garlands (blush anthuriums, cream roses, golden marigold buds,
 * and eucalyptus leaves) inspired by sunlit editorial stationery.
 */
export const BotanicalFloralFrame: React.FC<BotanicalFloralFrameProps> = ({
  className,
  position = "sides",
  opacity = 0.9,
}) => {
  const GarlandCluster = ({ flip = false }: { flip?: boolean }) => (
    <svg
      viewBox="0 0 220 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "w-28 sm:w-40 lg:w-48 h-auto select-none pointer-events-none",
        flip && "-scale-x-100",
      )}
      style={{ opacity }}
    >
      {/* Sage eucalyptus stems & leaves */}
      <path
        d="M18 30 C52 110, 68 205, 42 385"
        stroke="#7FA38B"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M48 85 C82 72, 108 82, 122 104 C98 114, 70 108, 48 85Z"
        fill="#A4C3AE"
        opacity="0.75"
      />
      <path
        d="M58 145 C95 130, 126 144, 138 168 C110 178, 78 170, 58 145Z"
        fill="#8BB099"
        opacity="0.7"
      />
      <path
        d="M55 245 C94 232, 122 248, 132 272 C102 280, 74 270, 55 245Z"
        fill="#A4C3AE"
        opacity="0.72"
      />
      <path
        d="M45 315 C84 306, 108 324, 115 348 C88 352, 62 340, 45 315Z"
        fill="#8BB099"
        opacity="0.68"
      />

      {/* Blush Pink Anthurium */}
      <g transform="translate(52, 95) rotate(-14)">
        <path
          d="M0 32 C-24 14, -22 -14, 0 -18 C22 -14, 24 14, 0 32Z"
          fill="#F9B4C4"
        />
        <path
          d="M0 24 C-14 10, -12 -8, 0 -12 C12 -8, 14 10, 0 24Z"
          fill="#FCE2E8"
          opacity="0.7"
        />
        <ellipse cx="0" cy="4" rx="3" ry="11" fill="#FACC15" />
      </g>

      {/* Cream & Gold Rose */}
      <g transform="translate(46, 198)">
        <circle cx="0" cy="0" r="28" fill="#FCE7C8" />
        <circle cx="-4" cy="-3" r="20" fill="#F8D29B" />
        <path
          d="M-14 2 C-12 -14, 12 -14, 14 2 C10 14, -10 14, -14 2Z"
          fill="#F59E0B"
          opacity="0.55"
        />
        <circle cx="0" cy="0" r="7" fill="#FFF7EB" />
      </g>

      {/* Peach Blossom */}
      <g transform="translate(88, 250)">
        <circle cx="-8" cy="-4" r="11" fill="#FDBA74" opacity="0.85" />
        <circle cx="8" cy="-4" r="11" fill="#FED7AA" opacity="0.9" />
        <circle cx="0" cy="8" r="11" fill="#FB923C" opacity="0.72" />
        <circle cx="0" cy="0" r="4.5" fill="#FACC15" />
      </g>

      {/* Small Berry & Gold Buds */}
      <circle cx="96" cy="138" r="6" fill="#EC4899" opacity="0.65" />
      <circle cx="72" cy="336" r="7" fill="#F59E0B" opacity="0.8" />
      <circle cx="98" cy="364" r="4.5" fill="#14B8A6" opacity="0.55" />
    </svg>
  );

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className,
      )}
    >
      <div
        className={cn(
          "absolute left-0",
          position === "sides" ? "top-1/2 -translate-y-1/2" : "top-0",
        )}
      >
        <GarlandCluster />
      </div>
      <div
        className={cn(
          "absolute right-0",
          position === "sides" ? "top-1/2 -translate-y-1/2" : "top-0",
        )}
      >
        <GarlandCluster flip />
      </div>
    </div>
  );
};
