"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SUDAN_MAP, SUDAN_STATES, projectLngLat } from "@/shared/sudan-map-data";

export interface MapPoint {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  lat: number | null;
  lng: number | null;
  isAvailable: boolean;
  distanceKm: number | null;
}

/**
 * Real map of Sudan's 18 states (OCHA COD-AB, simplified) with doctor dots and
 * the user's position. Geographic content stays LTR inside an RTL page; only
 * the legend below mirrors with the document. Markers are real buttons.
 */
export function SudanMap({
  doctors,
  origin,
  labels,
  className,
}: {
  doctors: MapPoint[];
  origin: { lat: number; lng: number } | null;
  labels: {
    you: string;
    available: string;
    unavailable: string;
    unknownDistance: string;
    mapLabel: string;
  };
  className?: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const W = SUDAN_MAP.width;
  const H = SUDAN_MAP.height;
  const pts = doctors
    .filter((d) => d.lat != null && d.lng != null)
    .map((d) => ({ d, p: projectLngLat(d.lng as number, d.lat as number) }));
  const me = origin ? projectLngLat(origin.lng, origin.lat) : null;

  const describe = (d: MapPoint) =>
    [d.name, d.city, d.distanceKm != null ? `${d.distanceKm} km` : labels.unknownDistance].filter(Boolean).join(" · ");

  return (
    <div className={cn("w-full", className)}>
      <div dir="ltr" className="relative mx-auto w-full max-w-[520px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={labels.mapLabel}>
          {SUDAN_STATES.map((s) => (
            <path
              key={s.id}
              d={s.d}
              className="fill-muted transition-colors hover:fill-accent"
              style={{ stroke: "var(--border)", strokeWidth: 1.2, strokeLinejoin: "round" }}
              strokeDasharray={s.contested ? "4 3" : undefined}
            >
              <title>{s.name}</title>
            </path>
          ))}
        </svg>

        {pts.map(({ d, p }) => (
          <button
            key={d.id}
            type="button"
            aria-label={describe(d)}
            onMouseEnter={() => setActive(d.id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(d.id)}
            onBlur={() => setActive(null)}
            className="absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ left: `${(p[0] / W) * 100}%`, top: `${(p[1] / H) * 100}%` }}
          >
            <span
              aria-hidden
              className={cn(
                "block size-2 rounded-full border-[1.5px] border-primary",
                d.isAvailable ? "bg-primary" : "bg-transparent"
              )}
            />
            {active === d.id ? (
              <span
                role="tooltip"
                className="pointer-events-none absolute start-1/2 top-full z-10 mt-1 w-max max-w-[220px] -translate-x-1/2 rounded-control border border-border bg-popover px-2 py-1 text-center text-xs leading-4 text-popover-foreground"
              >
                {describe(d)}
              </span>
            ) : null}
          </button>
        ))}

        {me ? (
          <span
            className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center"
            style={{ left: `${(me[0] / W) * 100}%`, top: `${(me[1] / H) * 100}%` }}
          >
            <span aria-hidden className="block size-3 rounded-full border-2 border-foreground bg-background" />
            <span className="ms-2 w-max rounded-chip bg-foreground px-1.5 py-0.5 text-xs font-medium leading-4 text-background">
              {labels.you}
            </span>
          </span>
        ) : null}
      </div>

      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="block size-2 rounded-full bg-primary" />
          {labels.available}
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="block size-2 rounded-full border-[1.5px] border-primary" />
          {labels.unavailable}
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden className="block size-3 rounded-full border-2 border-foreground bg-background" />
          {labels.you}
        </li>
      </ul>
    </div>
  );
}
