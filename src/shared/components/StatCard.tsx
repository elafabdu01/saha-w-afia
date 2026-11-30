"use client";

import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

interface StatCardProps {
  label: string;
  value: number;
  to?: string;
  hint?: string;
}

/** KPI tile: label, figure, optional hint. One neutral style; the whole tile is the link. */
export function StatCard({ label, value, to, hint }: StatCardProps) {
  const inner = (
    <>
      <p className="text-sm leading-5 text-muted-foreground">{label}</p>
      <p className="mt-2 text-[32px] font-medium leading-10 tabular-nums">
        <CountUp value={value} />
      </p>
      {hint ? <p className="mt-2 text-xs leading-4 text-muted-foreground">{hint}</p> : null}
    </>
  );
  const cls = "block rounded-card border bg-card p-5 transition-colors";
  return to ? (
    <a href={`#${to}`} className={cn(cls, "hover:bg-accent")}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
