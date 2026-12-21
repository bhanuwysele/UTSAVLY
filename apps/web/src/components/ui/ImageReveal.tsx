import React from "react";
import { motion, useReducedMotion } from "motion/react";

interface ImageRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Editorial mask-reveal container that unveils photography with a fluid
 * vertical aperture wipe and subtle scale settle.
 */
export const ImageReveal: React.FC<ImageRevealProps> = ({
  children,
  delay = 0,
  className = "",
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{
        clipPath: "inset(10% 0% 10% 0% round 24px)",
        opacity: 0.65,
        scale: 1.03,
      }}
      whileInView={{
        clipPath: "inset(0% 0% 0% 0% round 24px)",
        opacity: 1,
        scale: 1,
      }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
