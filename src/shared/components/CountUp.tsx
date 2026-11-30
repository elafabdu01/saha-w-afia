"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

/** Animated count-up used by the dashboard KPI tiles; respects prefers-reduced-motion. */
export function CountUp({ value, duration = 0.9 }: { value: number; duration?: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, ease: [0.2, 0, 0, 1] });
    return () => controls.stop();
  }, [value, duration, mv, reduce]);

  return <motion.span className="tabular-nums">{reduce ? value.toLocaleString("en-US") : text}</motion.span>;
}
