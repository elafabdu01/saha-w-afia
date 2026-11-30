"use client";

import { useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { BarChart3, CircleDot, PieChart as PieIcon } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ErrorState } from "@/shared/components/ErrorState";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatCard } from "@/shared/components/StatCard";
import { StatusDot, type StatusTone } from "@/shared/components/StatusDot";
import { useAuthStore } from "@/core/store/auth";
import { useI18n, useLocalNames } from "@/core/i18n";
import { roleLabel, formatDate, formatTodayLong } from "@/core/utils/format";
import { useDiseaseStats, useDoctorStats, useSpreadStats, useStats } from "../hooks";
import type { Slice } from "../api";
import { useVaccinations } from "@/features/vaccinations/hooks";
import type { PatientVaccinations, DoctorVaccinations } from "@/features/vaccinations/api";

type ChartType = "pie" | "donut" | "bar";
type Row = Slice;

/** Largest slice in the accent, the rest in neutral steps (text-2 at 100/70/50/35/25 %). */
function sliceStyle(i: number): { fill: string; fillOpacity: number } {
  if (i === 0) return { fill: "var(--primary)", fillOpacity: 1 };
  return { fill: "var(--text-2)", fillOpacity: [1, 0.7, 0.5, 0.35, 0.25][Math.min(i - 1, 4)] };
}

/** Sorted descending, top n kept, the rest grouped as "Other". */
function topWithOther(rows: Row[], otherLabel: string, n: number): Row[] {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  const top = sorted.slice(0, n);
  const rest = sorted.slice(n).reduce((sum, r) => sum + r.value, 0);
  return rest > 0 ? [...top, { label: otherLabel, value: rest }] : top;
}

function ChartTip({ active, payload, total, unit }: { active?: boolean; payload?: Array<{ payload: Row }>; total: number; unit: string }) {
  const { t } = useI18n();
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload;
  if (!p) return null;
  const pct = total > 0 ? Math.round((p.value / total) * 100) : 0;
  return (
    <div className="rounded-control border border-border bg-popover px-3 py-2 text-xs leading-4 text-popover-foreground">
      <p className="font-medium">{p.label}</p>
      <p className="mt-1 text-muted-foreground">
        {p.value} {unit} · {pct}% {t("dashboard.ofVisits")}
      </p>
    </div>
  );
}

/** Label · thin bar · number, sorted descending. The default "Bar" view. */
function RankedList({ rows, total }: { rows: Row[]; total: number }) {
  // rows arrive sorted with the grouped "Other" row last; keep that order
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ol className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
          <span className="truncate text-sm leading-5">{r.label}</span>
          <span className="text-sm leading-5 tabular-nums text-body">
            {r.value}
            <span className="ms-2 text-xs text-muted-foreground">{total > 0 ? Math.round((r.value / total) * 100) : 0}%</span>
          </span>
          <span className="col-span-2 block h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
            <span
              className="block h-full origin-start rounded-full bg-primary transition-transform duration-200"
              style={{ transform: `scaleX(${r.value / max})` }}
            />
          </span>
        </li>
      ))}
    </ol>
  );
}

function RankCard({
  heading,
  subtitle,
  data,
  type,
  dimension,
}: {
  heading: string;
  subtitle: string;
  data: Row[];
  type: ChartType;
  dimension: string;
}) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [view, setView] = useState<"chart" | "table">("chart");
  const [animate, setAnimate] = useState(false);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const pieData = topWithOther(data, t("dashboard.chartOther"), 6);
  const listData = topWithOther(data, t("dashboard.chartOther"), 8);

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 pb-2">
        <div>
          <CardTitle className="text-base leading-6">{heading}</CardTitle>
          <CardDescription className="mt-1">{subtitle}</CardDescription>
        </div>
        <Tabs value={view} onValueChange={(v) => { setView(v as "chart" | "table"); setAnimate(true); }}>
          <TabsList className="h-7">
            <TabsTrigger value="chart" className="px-2 text-xs">{t("dashboard.chart")}</TabsTrigger>
            <TabsTrigger value="table" className="px-2 text-xs">{t("dashboard.table")}</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {view === "table" ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dimension}</TableHead>
                <TableHead className="text-end">{t("dashboard.recordsCol")}</TableHead>
                <TableHead className="text-end">{t("dashboard.share")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...data].sort((a, b) => b.value - a.value).map((d) => (
                <TableRow key={d.label}>
                  <TableCell className="font-medium">{d.label}</TableCell>
                  <TableCell className="text-end tabular-nums">{d.value}</TableCell>
                  <TableCell className="text-end tabular-nums text-muted-foreground">
                    {total > 0 ? Math.round((d.value / total) * 100) : 0}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : type === "bar" ? (
          <RankedList rows={listData} total={total} />
        ) : (
          <div
            className="h-64"
            role="img"
            aria-label={`${heading}: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <RechartsTooltip content={<ChartTip total={total} unit={t("dashboard.visits")} />} />
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={type === "donut" ? 56 : 0}
                  outerRadius={88}
                  paddingAngle={1}
                  stroke="var(--card)"
                  strokeWidth={2}
                  isAnimationActive={!reduce && animate}
                  animationDuration={200}
                >
                  {pieData.map((d, i) => (
                    <Cell key={d.label} {...sliceStyle(i)} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Available vs registered doctors per state — ranked horizontal bars, one hue. */
function AvailableDoctorsCard() {
  const { t } = useI18n();
  const { state: stateName } = useLocalNames();
  const { data, isLoading, isError, refetch } = useDoctorStats();

  if (isError) {
    return (
      <Card>
        <CardContent className="pt-5">
          <ErrorState title={t("errors.UNKNOWN")} onRetry={() => refetch()} />
        </CardContent>
      </Card>
    );
  }
  if (isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="mt-1 h-4 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-56 w-full" />
        </CardContent>
      </Card>
    );
  }

  const rows = [...data.byState]
    .map((d) => ({ label: stateName(d.label), available: d.value, registered: d.total }))
    .sort((a, b) => b.available - a.available);
  const maxRegistered = Math.max(1, ...rows.map((r) => r.registered));

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base leading-6">{t("dashboard.availableDoctors")}</CardTitle>
        <CardDescription className="mt-1">
          {data.userState
            ? t("dashboard.availableDoctorsSub", { n: data.userStateAvailable, state: stateName(data.userState) })
            : t("dashboard.noRegion")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
              <span className="truncate text-sm leading-5">{r.label}</span>
              <span className="font-mono text-xs leading-4 tabular-nums text-body" aria-label={`${t("dashboard.availableShort")} ${r.available}, ${t("dashboard.registered")} ${r.registered}`}>
                {r.available}/{r.registered}
              </span>
              <span className="relative col-span-2 block h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                <span
                  className="absolute inset-0 origin-start rounded-full bg-text-2/35 transition-transform duration-200"
                  style={{ transform: `scaleX(${r.registered / maxRegistered})` }}
                />
                <span
                  className="absolute inset-0 origin-start rounded-full bg-primary transition-transform duration-200"
                  style={{ transform: `scaleX(${r.available / maxRegistered})` }}
                />
              </span>
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-2">
            <span aria-hidden className="block h-2 w-4 rounded-full bg-primary" />
            {t("dashboard.availableShort")}
          </li>
          <li className="inline-flex items-center gap-2">
            <span aria-hidden className="block h-2 w-4 rounded-full bg-text-2/35" />
            {t("dashboard.registered")}
          </li>
        </ul>
      </CardContent>
    </Card>
  );
}

/** Disease × state heatmap — the page's main chart. Cells use --heat-0..4. */
function DiseaseSpreadHeatmap() {
  const { t } = useI18n();
  const { disease: diseaseName, state: stateName } = useLocalNames();
  const { data, isLoading, isError, refetch } = useSpreadStats();

  if (isError) {
    return (
      <Card>
        <CardContent className="pt-5">
          <ErrorState title={t("errors.UNKNOWN")} onRetry={() => refetch()} />
        </CardContent>
      </Card>
    );
  }
  if (isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-1 h-4 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-72 w-full" />
        </CardContent>
      </Card>
    );
  }

  const max = Math.max(1, ...data.matrix.flatMap((row) => row.states.map((s) => s.value)));
  // dark text on steps 1-3 for ≥4.5:1 in light mode; step 4 (accent) takes primary-foreground
  const shade = (v: number) => {
    if (v === 0) return "bg-heat-0";
    const step = Math.ceil((v / max) * 4);
    if (step >= 4) return "bg-heat-4 text-primary-foreground";
    if (step === 3) return "bg-heat-3 text-foreground dark:text-background";
    if (step === 2) return "bg-heat-2 text-foreground";
    return "bg-heat-1 text-foreground";
  };
  const legend = [
    { cls: "bg-heat-0" },
    { cls: "bg-heat-1" },
    { cls: "bg-heat-2" },
    { cls: "bg-heat-3" },
    { cls: "bg-heat-4" },
  ];

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base leading-6">{t("dashboard.diseaseSpread")}</CardTitle>
        <CardDescription className="mt-1">{t("dashboard.diseaseSpreadSub")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="scrollbar-slim overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-0.5 text-xs">
            <thead>
              <tr>
                <th className="sticky start-0 z-10 w-32 border-e bg-card pe-2 text-start font-medium text-muted-foreground">
                  {t("records.disease")} / {t("dashboard.state")}
                </th>
                {data.matrix[0]?.states.map((s) => (
                  <th key={s.state} className="h-24 px-0.5 pb-1 align-bottom text-center font-medium text-muted-foreground">
                    <span dir="ltr" className="mx-auto inline-block h-full whitespace-nowrap text-xs leading-4 [writing-mode:vertical-rl] rotate-180">
                      {stateName(s.state)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.matrix.map((row) => (
                <tr key={row.disease}>
                  <td className="sticky start-0 z-10 border-e bg-card pe-2 text-start font-medium">
                    <span className="block max-w-32 truncate" title={diseaseName(row.disease)}>
                      {diseaseName(row.disease)}
                    </span>
                  </td>
                  {row.states.map((cell) => (
                    <td key={cell.state} className="p-0">
                      <span
                        title={`${diseaseName(row.disease)} · ${stateName(cell.state)}: ${cell.value} ${t("dashboard.cases")}`}
                        className={`flex h-10 min-w-10 items-center justify-center rounded-sm tabular-nums ${shade(cell.value)}`}
                      >
                        {cell.value > 0 ? cell.value : ""}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{t("dashboard.heatLess")}</span>
          <span className="inline-flex overflow-hidden rounded-sm border border-border" aria-hidden>
            {legend.map((l) => (
              <span key={l.cls} className={`block h-3 w-6 ${l.cls}`} />
            ))}
          </span>
          <span>{t("dashboard.heatMore")}</span>
        </div>
      </CardContent>
    </Card>
  );
}

const VAX_TONE: Record<string, StatusTone> = {
  VACCINATED: "success",
  PARTIAL: "primary",
  DUE: "warning",
  OVERDUE: "danger",
  NOT_SCHEDULED: "neutral",
};

function VaccinationSection() {
  const { t } = useI18n();
  const { vaccine } = useLocalNames();
  const { data, isLoading, isError, refetch } = useVaccinations();

  if (isError) {
    return (
      <Card>
        <CardContent className="pt-5">
          <ErrorState title={t("errors.UNKNOWN")} onRetry={() => refetch()} />
        </CardContent>
      </Card>
    );
  }
  if (isLoading || !data) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-1 h-4 w-72" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPatient = data.role === "PATIENT";

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base leading-6">{t("dashboard.vaccinationTitle")}</CardTitle>
        <CardDescription className="mt-1">
          {isPatient ? t("dashboard.vaccinationSubPatient") : t("dashboard.vaccinationSubDoctor")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPatient ? (
          <PatientVaccinationBody data={data as PatientVaccinations} vaccineName={vaccine} />
        ) : (
          <DoctorVaccinationBody data={data as DoctorVaccinations} />
        )}
      </CardContent>
    </Card>
  );
}

function PatientVaccinationBody({
  data,
  vaccineName,
}: {
  data: PatientVaccinations;
  vaccineName: (v: string | null | undefined) => string;
}) {
  const { t } = useI18n();
  return (
    <>
      <p className="mb-4 text-sm leading-5 text-body">
        <span className="font-medium text-foreground">{t("dashboard.upToDate", { a: data.summary.complete, b: data.summary.total })}</span>
        {data.summary.next ? (
          <span className="ms-3 text-muted-foreground">
            {t("dashboard.nextDose")}: {vaccineName(data.summary.next.vaccine)} · {formatDate(data.summary.next.date)}
          </span>
        ) : null}
      </p>
      <ul className="divide-y">
        {data.items.map((v) => {
          const ratio = Math.min(1, v.dosesReceived / Math.max(1, v.dosesRequired));
          const complete = v.dosesReceived >= v.dosesRequired;
          const overdue = v.status === "OVERDUE";
          return (
            <li key={v.id} className="py-3">
              <div className="grid grid-cols-2 items-center gap-x-4 gap-y-1 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]">
                <span className="truncate text-sm font-medium leading-5">{vaccineName(v.vaccine)}</span>
                <StatusDot tone={VAX_TONE[v.status] ?? "neutral"} label={t(`vax.${v.status}`)} className="sm:justify-self-start" />
                <span className="font-mono text-xs leading-4 tabular-nums text-body">
                  {t("dashboard.doses", { a: v.dosesReceived, b: v.dosesRequired })}
                </span>
                <span className={`text-end text-xs leading-4 tabular-nums ${overdue ? "text-danger" : "text-muted-foreground"}`}>
                  {v.nextDoseDate
                    ? `${t("dashboard.nextDose")}: ${formatDate(v.nextDoseDate)}`
                    : v.lastDoseDate
                      ? `${t("dashboard.lastDose")}: ${formatDate(v.lastDoseDate)}`
                      : ""}
                </span>
              </div>
              <span className="mt-2 block h-1 overflow-hidden bg-muted" aria-hidden>
                <span
                  className={`block h-full origin-start transition-transform duration-200 ${complete ? "bg-muted-foreground" : "bg-primary"}`}
                  style={{ transform: `scaleX(${ratio})` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function DoctorVaccinationBody({ data }: { data: DoctorVaccinations }) {
  const { t } = useI18n();
  const { state: stateName, vaccine } = useLocalNames();

  if (!data.items.length) {
    return <p className="text-sm leading-5 text-muted-foreground">{t("dashboard.noDuePatients")}</p>;
  }

  return (
    <div className="scrollbar-slim max-h-96 overflow-y-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-card">
          <TableRow>
            <TableHead>{t("records.patient")}</TableHead>
            <TableHead className="hidden sm:table-cell">{t("dashboard.state")}</TableHead>
            <TableHead className="text-end">{t("profile.vaccination")}</TableHead>
            <TableHead className="text-end">{t("dashboard.nextDose")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((p) => (
            <TableRow key={p.patientId}>
              <TableCell>
                <a href={`#/records/${p.patientId}`} className="font-medium text-primary hover:underline">
                  {p.name}
                </a>
                <p dir="ltr" className="font-mono text-xs leading-4 text-muted-foreground [unicode-bidi:isolate]">{p.patientId}</p>
              </TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">{stateName(p.state)}</TableCell>
              <TableCell className="text-end tabular-nums">
                <span className={p.overdue > 0 ? "font-medium text-danger" : ""}>
                  {p.complete}/{p.total}
                </span>
              </TableCell>
              <TableCell className="text-end">
                {p.next ? (
                  <span className="inline-flex flex-col items-end">
                    <span className="text-xs leading-4">{vaccine(p.next.vaccine)}</span>
                    <span className={`text-xs leading-4 tabular-nums ${p.next.status === "OVERDUE" ? "text-danger" : "text-muted-foreground"}`}>
                      {formatDate(p.next.date)}
                    </span>
                  </span>
                ) : (
                  "—"
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useI18n();
  const { state: stateName, city: cityName } = useLocalNames();
  const user = useAuthStore((s) => s.user);
  const statsQuery = useStats();
  const diseaseQuery = useDiseaseStats();
  const [chartType, setChartType] = useState<ChartType>("bar");

  const stats = statsQuery.data;
  const diseases = diseaseQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("dashboard.title")}
        description={user ? `${roleLabel(user.role)} · ${formatTodayLong()}` : formatTodayLong()}
      />

      {/* KPI row — four compact neutral tiles; the whole tile is the link */}
      <section aria-label={t("dashboard.title")}>
        {statsQuery.isError ? (
          <ErrorState
            title={t("errors.UNKNOWN")}
            onRetry={() => {
              statsQuery.refetch();
              diseaseQuery.refetch();
            }}
          />
        ) : statsQuery.isLoading || !stats ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-card border bg-card p-5">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="mt-2 h-10 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={t("dashboard.kpiPatients")} value={stats.patients} to="/records" />
            <StatCard
              label={t("dashboard.kpiDoctors")}
              value={stats.doctors}
              to="/doctors"
              hint={`${stats.availableDoctors} ${t("dashboard.availableShort")}`}
            />
            <StatCard label={t("dashboard.kpiHealthCards")} value={stats.healthCards} to="/profile" hint={t("dashboard.kpiHealthCardsHint")} />
            <StatCard label={t("dashboard.kpiEvents")} value={stats.events} to="/notifications?tab=events" />
          </div>
        )}
      </section>

      {/* Main chart: disease × state heatmap, full width */}
      <DiseaseSpreadHeatmap />

      {/* Disease statistics: ranked lists (Pie / Donut / Bar toggle stays; Bar is the default) */}
      <section aria-labelledby="disease-stats-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="disease-stats-heading" className="text-xl font-medium leading-7">
              {t("dashboard.diseaseStats")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("dashboard.diseaseStatsSub")}</p>
          </div>
          <ToggleGroup
            type="single"
            value={chartType}
            onValueChange={(v) => v && setChartType(v as ChartType)}
            variant="outline"
            aria-label={t("dashboard.chart")}
          >
            <ToggleGroupItem value="pie" aria-label={t("dashboard.pie")}>
              <PieIcon className="size-4" strokeWidth={1.5} aria-hidden /> {t("dashboard.pie")}
            </ToggleGroupItem>
            <ToggleGroupItem value="donut" aria-label={t("dashboard.donut")}>
              <CircleDot className="size-4" strokeWidth={1.5} aria-hidden /> {t("dashboard.donut")}
            </ToggleGroupItem>
            <ToggleGroupItem value="bar" aria-label={t("dashboard.bar")}>
              <BarChart3 className="size-4" strokeWidth={1.5} aria-hidden /> {t("dashboard.bar")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {diseaseQuery.isError ? (
          <ErrorState title={t("errors.UNKNOWN")} onRetry={() => diseaseQuery.refetch()} />
        ) : diseaseQuery.isLoading || !diseases ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-5">
                  <Skeleton className="h-64 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <RankCard
              heading={t("dashboard.cityWise")}
              subtitle={t("dashboard.across", {
                n: diseases.byCity.reduce((s, d) => s + d.value, 0),
                m: diseases.byCity.length,
                dim: t("dashboard.city"),
              })}
              data={diseases.byCity.map((d) => ({ label: cityName(d.label), value: d.value }))}
              type={chartType}
              dimension={t("dashboard.city")}
            />
            <RankCard
              heading={t("dashboard.stateWise")}
              subtitle={t("dashboard.across", {
                n: diseases.byState.reduce((s, d) => s + d.value, 0),
                m: diseases.byState.length,
                dim: t("dashboard.state"),
              })}
              data={diseases.byState.map((d) => ({ label: stateName(d.label), value: d.value }))}
              type={chartType}
              dimension={t("dashboard.state")}
            />
          </div>
        )}
      </section>

      {/* Doctors availability — ranked bars */}
      <AvailableDoctorsCard />

      {/* Vaccination tracking */}
      <section aria-label={t("dashboard.vaccinationTitle")}>
        <VaccinationSection />
      </section>
    </div>
  );
}
