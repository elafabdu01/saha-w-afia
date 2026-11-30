"use client";

import { useMemo, useState } from "react";
import { Check, Megaphone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/core/i18n";
import { useLocalNames } from "@/core/i18n";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatusDot, type StatusTone } from "@/shared/components/StatusDot";
import { CAMPAIGNS, campaignContent, type SpreadLevel } from "@/shared/content/campaigns";
import { getSpreadStats } from "@/features/dashboard/api";
import { useQuery } from "@tanstack/react-query";

/** Spread level as a status dot + label; colour carries meaning, never alone. */
const LEVEL_TONE: Record<SpreadLevel, StatusTone> = {
  outbreak: "danger",
  high: "warning",
  moderate: "primary",
  watch: "neutral",
};

export default function CampaignsPage() {
  const { t, lang } = useI18n();
  const { disease: diseaseName } = useLocalNames();
  const [filter, setFilter] = useState<string>("all");

  // Real case counts from the platform to enrich each campaign card.
  const statsQuery = useQuery({ queryKey: ["stats", "spread"], queryFn: getSpreadStats });

  const caseCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of statsQuery.data?.diseases ?? []) map.set(d.label, d.value);
    return map;
  }, [statsQuery.data]);

  const visible = useMemo(() => {
    const list = [...CAMPAIGNS].sort((a, b) => {
      const order: SpreadLevel[] = ["outbreak", "high", "moderate", "watch"];
      return order.indexOf(a.level) - order.indexOf(b.level);
    });
    if (filter === "all") return list;
    return list.filter((c) => c.level === filter);
  }, [filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("campaigns.title")}
        description={t("campaigns.desc")}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-56" aria-label={t("campaigns.filterAll")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("campaigns.filterAll")}</SelectItem>
            <SelectItem value="outbreak">{t("campaigns.outbreak")}</SelectItem>
            <SelectItem value="high">{t("campaigns.high")}</SelectItem>
            <SelectItem value="moderate">{t("campaigns.moderate")}</SelectItem>
            <SelectItem value="watch">{t("campaigns.watch")}</SelectItem>
          </SelectContent>
        </Select>
        {statsQuery.isLoading ? <Skeleton className="h-8 w-40" /> : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {visible.map((c) => {
          const content = campaignContent(c, lang);
          const cases = caseCounts.get(c.disease);
          return (
            <Card key={c.key} className="overflow-hidden p-0">
              <div className="border-b bg-muted/40 px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-medium leading-6">{diseaseName(c.disease)}</h2>
                    <p className="mt-1 text-xs leading-4 text-muted-foreground">{content.tagline}</p>
                  </div>
                  <StatusDot tone={LEVEL_TONE[c.level]} label={t(`campaigns.${c.level}`)} />
                </div>
                {typeof cases === "number" ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t("campaigns.casesNote", { n: cases })}
                  </p>
                ) : null}
              </div>
              <CardContent className="space-y-4 px-5 py-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{t("campaigns.spreadIn")}</p>
                  <p className="mt-1 text-sm leading-relaxed">{content.spreadNote}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{t("campaigns.symptoms")}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {c.symptoms.map((s) => (
                      <li
                        key={s}
                        className="rounded-sm border bg-muted/40 px-2 py-0.5 text-xs leading-5"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{t("campaigns.protection")}</p>
                  <ul className="mt-2 space-y-2">
                    {c.protection.map((p, i) => (
                      <li key={p} className="flex items-start gap-2 text-sm leading-relaxed">
                        <Check className="mt-1 size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                        <span>
                          <span className="me-1 font-medium tabular-nums text-muted-foreground">{i + 1}.</span>
                          {p}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="pt-2 text-center text-xs text-muted-foreground">{t("campaigns.learnRecord")}</p>
    </div>
  );
}
