"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export function TaglineReveal({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    if (reduce) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hits = entries
          .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => Number(a.dataset.i) - Number(b.dataset.i));
        if (!hits.length) return;
        hits.forEach((el, k) => {
          el.style.transitionDelay = `${Math.min(k * 40, 400)}ms`; // one after another, capped
        });
        setActive((prev) => {
          const next = new Set(prev);
          hits.forEach((el) => next.add(Number(el.dataset.i)));
          return next;
        });
        hits.forEach((el) => io.unobserve(el));
      },
      { rootMargin: "0px 0px -35% 0px" } // trigger line at 65% of the viewport
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [reduce, words.length]);

  return (
    <p
      aria-label={text}
      className={cn("heading-4 sm:heading-3 lg:heading-2 max-w-[680px]", className)}
    >
      {words.map((w, i) => (
        <Fragment key={i}>
          <span
            aria-hidden
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="inline-block transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ opacity: reduce || active.has(i) ? 1 : 0.3 }}
          >
            {w}
          </span>{" "}
        </Fragment>
      ))}
    </p>
  );
}
