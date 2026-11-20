"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Megaphone,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { CAMPAIGNS, campaignContent, type SpreadLevel } from "@/shared/content/campaigns";
import { getSpreadStats } from "@/features/dashboard/api";
import { useQuery } from "@tanstack/react-query";

const LEVEL_STYLE: Record<SpreadLevel, { cls: string; icon: typeof AlertTriangle }> = {
  outbreak: { cls: "bg-red-500/12 text-red-600 dark:bg-red-400/15 dark:text-red-400", icon: AlertTriangle },
  high: { cls: "bg-orange-500/15 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400", icon: Activity },
  moderate: { cls: "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400", icon: Activity },
  watch: { cls: "bg-[#2196f3]/12 text-[#1976d2] dark:bg-[#64b5f6]/15 dark:text-[#64b5f6]", icon: ShieldCheck },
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
          const level = LEVEL_STYLE[c.level];
          const cases = caseCounts.get(c.disease);
          const LevelIcon = level.icon;
          return (
            <Card key={c.key} className="overflow-hidden p-0">
              <div className="border-b bg-muted/40 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`flex size-9 items-center justify-center rounded-xl ${level.cls}`}>
                    <LevelIcon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold leading-tight">{diseaseName(c.disease)}</h2>
                    <p className="text-xs text-muted-foreground">{content.tagline}</p>
                  </div>
                  <Badge variant="outline" className={`font-normal ${level.cls}`}>
                    {t(`campaigns.${c.level}`)}
                  </Badge>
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
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.symptoms.map((s) => (
                      <li
                        key={s}
                        className="rounded-full border bg-muted/50 px-2.5 py-1 text-xs"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{t("campaigns.protection")}</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {c.protection.map((p, i) => (
                      <li key={p} className="flex items-start gap-2 text-sm leading-relaxed">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                        <span>
                          <span className="me-1 font-semibold tabular-nums text-muted-foreground">{i + 1}.</span>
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

      <p className="flex items-center justify-center gap-2 pt-2 text-center text-xs text-muted-foreground">
        <Megaphone className="size-3.5" aria-hidden />
        <span className="inline-flex items-center gap-1">
          <Stethoscope className="size-3.5" aria-hidden />
          {t("campaigns.learnRecord")}
        </span>
      </p>
    </div>
  );
}
