import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CINEMATIC_HERO_SCENES, CinematicScene } from "../data/videoScenes";

interface CinematicVideoReelProps {
  activeIndex: number;
  onSceneChange: (index: number) => void;
  intervalMs?: number;
}

/**
 * Full-bleed cinematic background reel for the UTSAVLY hero.
 * Plays local MP4/WebM celebration loops when available and transitions smoothly across scenes
 * using slow-motion Ken Burns camera drift fallbacks in Midnight Oxblood / Soft Charcoal lighting.
 */
export const CinematicVideoReel: React.FC<CinematicVideoReelProps> = ({
  activeIndex,
  onSceneChange,
  intervalMs = 5200,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      onSceneChange((activeIndex + 1) % CINEMATIC_HERO_SCENES.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [activeIndex, intervalMs, onSceneChange, prefersReducedMotion]);

  const currentScene: CinematicScene =
    CINEMATIC_HERO_SCENES[activeIndex] || CINEMATIC_HERO_SCENES[0];
  const videoUnavailable = Boolean(failedVideos[currentScene.id]);

  const driftVectors = [
    {
      fromScale: 1.07,
      toScale: 1.0,
      fromX: "-1.4%",
      toX: "1.4%",
      fromY: "0.6%",
      toY: "-0.6%",
    },
    {
      fromScale: 1.0,
      toScale: 1.08,
      fromX: "1.4%",
      toX: "-1.2%",
      fromY: "-0.5%",
      toY: "0.7%",
    },
    {
      fromScale: 1.06,
      toScale: 1.0,
      fromX: "0%",
      toX: "0%",
      fromY: "1.4%",
      toY: "-1.2%",
    },
  ];
  const drift = driftVectors[activeIndex % driftVectors.length];

  const markVideoFailed = (sceneId: string) => {
    setFailedVideos((prev) =>
      prev[sceneId] ? prev : { ...prev, [sceneId]: true },
    );
  };

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#29282B]"
      aria-hidden="true"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={currentScene.id}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {!videoUnavailable && !prefersReducedMotion ? (
            <video
              key={`${currentScene.id}-video`}
              className="w-full h-full object-cover object-top brightness-[1.02] saturate-[1.08]"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={currentScene.posterSrc}
              onError={() => markVideoFailed(currentScene.id)}
            >
              <source src={currentScene.webmSrc} type="video/webm" />
              <source
                src={currentScene.mp4Src}
                type="video/mp4"
                onError={() => markVideoFailed(currentScene.id)}
              />
            </video>
          ) : (
            <motion.img
              src={currentScene.posterSrc}
              alt=""
              initial={
                prefersReducedMotion
                  ? { scale: 1, x: "0%", y: "0%" }
                  : { scale: drift.fromScale, x: drift.fromX, y: drift.fromY }
              }
              animate={
                prefersReducedMotion
                  ? { scale: 1, x: "0%", y: "0%" }
                  : { scale: drift.toScale, x: drift.toX, y: drift.toY }
              }
              transition={{ duration: intervalMs / 1000 + 1.4, ease: "linear" }}
              className="w-full h-full object-cover object-top brightness-[1.02] saturate-[1.08]"
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Warm Champagne Gold & Burgundy subtle celebration bokeh */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen opacity-45">
          <div className="absolute -top-12 right-1/4 w-72 h-72 rounded-full bg-[#C6A36A]/22 blur-[95px] animate-orb-slow" />
          <div className="absolute bottom-1/4 left-1/3 w-80 h-80 rounded-full bg-[#D48789]/20 blur-[110px] animate-orb-reverse" />
        </div>
      )}

      {/* Localized Midnight Oxblood vignette behind hero typography — preserves vivid imagery elsewhere */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 64% at 18% 82%, rgba(53, 19, 33, 0.84) 0%, rgba(41, 40, 43, 0.42) 48%, rgba(41, 40, 43, 0.08) 85%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#29282B]/55 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#29282B] via-[#351321]/55 to-transparent pointer-events-none" />
    </div>
  );
};
