"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

export type StatTone = "blue" | "green" | "red" | "amber";

const TONES: Record<StatTone, { chip: string; hover: string }> = {
  blue: {
    chip: "bg-[#2196f3]/12 text-[#1976d2] dark:bg-[#64b5f6]/15 dark:text-[#64b5f6]",
    hover: "hover:border-[#2196f3]/40",
  },
  green: {
    chip: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400",
    hover: "hover:border-emerald-500/40",
  },
  red: {
    chip: "bg-red-500/12 text-red-600 dark:bg-red-400/15 dark:text-red-400",
    hover: "hover:border-red-500/40",
  },
  amber: {
    chip: "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
    hover: "hover:border-amber-500/40",
  },
};

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  tone?: StatTone;
  to?: string;
  hint?: string;
}

/** KPI tile from the app's dashboard (count-up + optional deep link). */
export function StatCard({ label, value, icon: Icon, tone = "blue", to, hint }: StatCardProps) {
  const t = TONES[tone];
  const cls = cn(
    "block rounded-2xl border bg-card p-5 shadow-sm transition-all",
    to && cn("cursor-pointer hover:shadow-md", t.hover)
  );
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">
            <CountUp value={value} />
          </p>
        </div>
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", t.chip)}>
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      {hint ? <p className="mt-3 text-xs text-muted-foreground">{hint}</p> : null}
      {to ? (
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
          Open <ChevronRight className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </>
  );
  return to ? (
    <a href={`#${to}`} className={cls}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
