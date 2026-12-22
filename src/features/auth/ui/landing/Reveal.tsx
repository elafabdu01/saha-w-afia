"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export const CURVE = [0.22, 1, 0.36, 1] as const;

/** Rises 32px and fades in once. Reduced motion is handled by MotionConfig (opacity only). */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease: CURVE, delay }}
    >
      {children}
    </motion.div>
  );
}
