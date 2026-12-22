"use client";

import { useQuery } from "@tanstack/react-query";
import type { TFn } from "@/core/i18n";

/** Flip to true only when the database holds real users, not seed data. */
const SHOW_PUBLIC_STATS = false;

type Stats = { patients: number; doctors: number; states: number };

export function PublicStats({ t }: { t: TFn }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["public-stats"],
    enabled: SHOW_PUBLIC_STATS,
    retry: 0,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<Stats> => {
      const r = await fetch("/api/stats/public");
      if (!r.ok) throw new Error("stats");
      return r.json();
    },
  });

  if (!SHOW_PUBLIC_STATS || isError) return null;

  const cells: Array<[string, number | undefined]> = [
    [t("landing.statPatients"), data?.patients],
    [t("landing.statDoctors"), data?.doctors],
    [t("landing.statStates"), data?.states],
  ];

  return (
    <section aria-labelledby="proof-heading" className="border-t py-16 lg:py-24">
      <h2 id="proof-heading" className="heading-5 md:heading-3">
        {t("landing.proofTitle")}
      </h2>
      <dl className="mt-8 grid gap-8 sm:grid-cols-3">
        {cells.map(([label, value]) => (
          <div key={label}>
            <dd className="heading-3 tabular-nums">
              {isPending || value == null ? (
                <span className="block h-10 w-24 animate-pulse rounded-control bg-muted motion-reduce:animate-none" aria-hidden />
              ) : (
                value.toLocaleString()
              )}
            </dd>
            <dt className="caption-1 mt-2 text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
