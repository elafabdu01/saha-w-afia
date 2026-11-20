"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Activity,
  BarChart3,
  CalendarDays,
  CircleDot,
  IdCard,
  PieChart as PieIcon,
  Stethoscope,
  Syringe,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ErrorState } from "@/shared/components/ErrorState";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatCard } from "@/shared/components/StatCard";
import { useAuthStore } from "@/core/store/auth";
import { useI18n, useLocalNames } from "@/core/i18n";
import { firstName, roleLabel, formatDate } from "@/core/utils/format";
import { useDiseaseStats, useDoctorStats, useSpreadStats, useStats } from "../hooks";
import type { Slice } from "../api";
import { useVaccinations } from "@/features/vaccinations/hooks";
import type { PatientVaccinations, DoctorVaccinations } from "@/features/vaccinations/api";

const PIE_COLORS = [
  "#2196f3", "#22c55e", "#ef4444", "#eab308", "#a855f7",
  "#14b8a6", "#f97316", "#ec4899", "#84cc16", "#6366f1",
];

type ChartType = "pie" | "donut" | "bar";

function ChartTip({ active, payload, total, unit }: { active?: boolean; payload?: Array<{ payload: Slice }>; total: number; unit: string }) {
  const { t } = useI18n();
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload as Slice | undefined;
  if (!p) return null;
  const pct = total > 0 ? Math.round((p.value / total) * 100) : 0;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{p.label}</p>
      <p className="text-muted-foreground">
        {p.value} {unit} · {pct}% {t("dashboard.ofVisits")}
      </p>
    </div>
  );
}

function ChartCard({
  heading,
  subtitle,
  data,
  type,
  dimension,
}: {
  heading: string;
  subtitle: string;
  data: Slice[];
  type: ChartType;
  dimension: string;
}) {
  const { t } = useI18n();
  const [view, setView] = useState<"chart" | "table">("chart");
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base">{heading}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as "chart" | "table")}>
          <TabsList className="h-8">
            <TabsTrigger value="chart" className="px-3 text-xs">
              {t("dashboard.chart")}
            </TabsTrigger>
            <TabsTrigger value="table" className="px-3 text-xs">
              {t("dashboard.table")}
            </TabsTrigger>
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
              {data.map((d) => (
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
        ) : (
          <div
            className="h-72"
            role="img"
            aria-label={`${heading}: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              {type === "bar" ? (
                <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={84}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <RechartsTooltip content={<ChartTip total={total} unit={t("dashboard.visits")} />} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="var(--primary)" />
                </BarChart>
              ) : (
                <PieChart>
                  <RechartsTooltip content={<ChartTip total={total} unit={t("dashboard.visits")} />} />
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={type === "donut" ? 62 : 0}
                    outerRadius={94}
                    paddingAngle={2}
                    isAnimationActive
                  >
                    {data.map((d, i) => (
                      <Cell key={d.label} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Available doctors by state — grouped bar (available vs registered). */
function AvailableDoctorsChart() {
  const { t, lang } = useI18n();
  const { state: stateName } = useLocalNames();
  const { data, isLoading, isError, refetch } = useDoctorStats();

  if (isError) {
    return (
      <Card>
        <CardContent className="pt-6">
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
          <Skeleton className="mt-1.5 h-4 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const rows = data.byState.map((d) => ({
    label: stateName(d.label),
    available: d.value,
    registered: d.total,
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Stethoscope className="size-4 text-primary" aria-hidden />
          {t("dashboard.availableDoctors")}
        </CardTitle>
        <CardDescription>
          {data.userState
            ? t("dashboard.availableDoctorsSub", {
                n: data.userStateAvailable,
                state: stateName(data.userState),
              })
            : t("dashboard.noRegion")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.userState ? (
          <p className="mb-3 rounded-lg border bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
            {t("dashboard.yourRegion", {
              state: stateName(data.userState),
              n: data.userStateAvailable,
              m: data.userStateTotal,
            })}
          </p>
        ) : null}
        <div className="h-64" role="img" aria-label={t("dashboard.availableDoctors")}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                interval={0}
                angle={-30}
                textAnchor="end"
                height={58}
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={32} />
              <RechartsTooltip
                cursor={{ fill: "var(--muted)" }}
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
                      <p className="font-medium">{label}</p>
                      {payload.map((p) => (
                        <p key={String(p.name)} className="text-muted-foreground">
                          {String(p.name)}: {p.value}
                        </p>
                      ))}
                    </div>
                  ) : null
                }
              />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 4 }} formatter={(v: string) => (v === "available" ? t("dashboard.availableShort") : t("dashboard.registered"))} />
              <Bar dataKey="available" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="registered" fill="#2196f3" radius={[4, 4, 0, 0]} fillOpacity={0.45} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="sr-only">{lang === "ar" ? rows.map((r) => `${r.label}: ${r.available}/${r.registered}`).join(", ") : ""}</p>
      </CardContent>
    </Card>
  );
}

/** Disease x state heatmap. */
function DiseaseSpreadHeatmap() {
  const { t } = useI18n();
  const { disease: diseaseName, state: stateName } = useLocalNames();
  const { data, isLoading, isError, refetch } = useSpreadStats();

  if (isError) {
    return (
      <Card>
        <CardContent className="pt-6">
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
          <Skeleton className="mt-1.5 h-4 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const max = Math.max(1, ...data.matrix.flatMap((row) => row.states.map((s) => s.value)));
  const shade = (v: number) => {
    if (v === 0) return "bg-muted";
    const intensity = Math.ceil((v / max) * 4); // 1..4
    return intensity >= 4
      ? "bg-[#1976d2] text-white"
      : intensity === 3
        ? "bg-[#64b5f6]/70 text-foreground"
        : intensity === 2
          ? "bg-[#64b5f6]/40"
          : "bg-[#64b5f6]/20";
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="size-4 text-primary" aria-hidden />
          {t("dashboard.diseaseSpread")}
        </CardTitle>
        <CardDescription>{t("dashboard.diseaseSpreadSub")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="scrollbar-slim overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-0.5 text-xs">
            <thead>
              <tr>
                <th className="w-32 text-start font-medium text-muted-foreground">
                  {t("records.disease")} / {t("dashboard.state")}
                </th>
                {data.matrix[0]?.states.map((s) => (
                  <th key={s.state} className="px-1 pb-1 text-center font-medium text-muted-foreground">
                    <span className="block max-w-[52px] truncate" title={stateName(s.state)}>
                      {stateName(s.state)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.matrix.map((row) => (
                <tr key={row.disease}>
                  <td className="pe-2 text-start font-medium">
                    <span className="block max-w-[128px] truncate" title={diseaseName(row.disease)}>
                      {diseaseName(row.disease)}
                    </span>
                  </td>
                  {row.states.map((cell) => (
                    <td key={cell.state} className="p-0">
                      <span
                        title={`${diseaseName(row.disease)} · ${stateName(cell.state)}: ${cell.value} ${t("dashboard.cases")}`}
                        className={`flex h-8 min-w-9 items-center justify-center rounded-md tabular-nums ${shade(cell.value)}`}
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
        <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
          <span>{t("dashboard.topDiseases")}:</span>
          <div className="flex flex-wrap gap-1.5">
            {data.diseases.slice(0, 6).map((d) => (
              <Badge key={d.label} variant="outline" className="font-normal tabular-nums">
                {diseaseName(d.label)} · {d.value}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const VAX_TONE: Record<string, string> = {
  VACCINATED: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400",
  PARTIAL: "bg-[#2196f3]/12 text-[#1976d2] dark:bg-[#64b5f6]/15 dark:text-[#64b5f6]",
  DUE: "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
  OVERDUE: "bg-red-500/12 text-red-600 dark:bg-red-400/15 dark:text-red-400",
  NOT_SCHEDULED: "bg-muted text-muted-foreground",
};

function VaccinationSection() {
  const { t } = useI18n();
  const { vaccine } = useLocalNames();
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useVaccinations();

  if (isError) {
    return (
      <Card>
        <CardContent className="pt-6">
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
          <Skeleton className="mt-1.5 h-4 w-72" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPatient = data.role === "PATIENT";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Syringe className="size-4 text-primary" aria-hidden />
          {t("dashboard.vaccinationTitle")}
        </CardTitle>
        <CardDescription>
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
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Badge className="font-normal">
          {t("dashboard.upToDate", { a: data.summary.complete, b: data.summary.total })}
        </Badge>
        {data.summary.next ? (
          <Badge variant="outline" className="font-normal">
            {t("dashboard.nextDose")}: {vaccineName(data.summary.next.vaccine)} ·{" "}
            {formatDate(data.summary.next.date)}
          </Badge>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {data.items.map((v) => (
          <div key={v.id} className="rounded-xl border p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{vaccineName(v.vaccine)}</p>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${VAX_TONE[v.status]}`}>
                {t(`vax.${v.status}`)}
              </span>
            </div>
            <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div
                className="bg-primary transition-all"
                style={{ width: `${Math.round((v.dosesReceived / v.dosesRequired) * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] tabular-nums text-muted-foreground">
              {v.dosesReceived}/{v.dosesRequired} ·{" "}
              {v.nextDoseDate
                ? `${t("dashboard.nextDose")}: ${formatDate(v.nextDoseDate)}`
                : v.lastDoseDate
                  ? `${t("dashboard.lastDose")}: ${formatDate(v.lastDoseDate)}`
                  : ""}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

function DoctorVaccinationBody({ data }: { data: DoctorVaccinations }) {
  const { t } = useI18n();
  const { state: stateName } = useLocalNames();
  const { vaccine } = useLocalNames();

  if (!data.items.length) {
    return <p className="text-sm text-muted-foreground">{t("dashboard.noDuePatients")}</p>;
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
                <a
                  href={`#/records/${p.patientId}`}
                  className="font-medium text-primary hover:underline"
                >
                  {p.name}
                </a>
                <p className="font-mono text-[11px] text-muted-foreground">{p.patientId}</p>
              </TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">
                {stateName(p.state)}
              </TableCell>
              <TableCell className="text-end tabular-nums">
                <span className={p.overdue > 0 ? "font-semibold text-red-600" : ""}>
                  {p.complete}/{p.total}
                </span>
              </TableCell>
              <TableCell className="text-end">
                {p.next ? (
                  <span className="inline-flex flex-col items-end">
                    <span className="text-xs font-medium">{vaccine(p.next.vaccine)}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        p.next.status === "OVERDUE" ? "text-red-600" : "text-muted-foreground"
                      }`}
                    >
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
  const [chartType, setChartType] = useState<ChartType>("pie");

  const today = format(new Date(), "EEEE, d MMMM yyyy");
  const stats = statsQuery.data;
  const diseases = diseaseQuery.data;

  const kpiLoading = statsQuery.isLoading;
  const kpiError = statsQuery.isError;
  const chartLoading = diseaseQuery.isLoading;
  const chartError = diseaseQuery.isError;

  return (
    <div className="space-y-6">
      <PageHeader
        title={user ? t("dashboard.welcome", { name: firstName(user.name) }) : t("dashboard.title")}
        description={`${user ? roleLabel(user.role) : ""} · ${today}`}
      />

      {/* KPI row */}
      <section aria-label={t("dashboard.title")}>
        {kpiError ? (
          <ErrorState
            title={t("errors.UNKNOWN")}
            description=""
            onRetry={() => {
              statsQuery.refetch();
              diseaseQuery.refetch();
            }}
          />
        ) : kpiLoading || !stats ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl border bg-card p-5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-3 h-9 w-20" />
                <Skeleton className="mt-4 h-11 w-11 rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={t("dashboard.kpiPatients")} value={stats.patients} icon={Users} tone="blue" to="/records" />
            <StatCard
              label={t("dashboard.kpiDoctors")}
              value={stats.doctors}
              icon={Stethoscope}
              tone="green"
              to="/doctors"
              hint={`${stats.availableDoctors} ${t("dashboard.availableShort")}`}
            />
            <StatCard label={t("dashboard.kpiHealthCards")} value={stats.healthCards} icon={IdCard} tone="red" to="/profile" hint={t("dashboard.kpiHealthCardsHint")} />
            <StatCard label={t("dashboard.kpiEvents")} value={stats.events} icon={CalendarDays} tone="amber" to="/notifications?tab=events" />
          </div>
        )}
      </section>

      {/* Disease statistics */}
      <section aria-labelledby="disease-stats-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="disease-stats-heading" className="text-lg font-semibold tracking-tight">
              {t("dashboard.diseaseStats")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("dashboard.diseaseStatsSub")}</p>
          </div>
          <ToggleGroup
            type="single"
            value={chartType}
            onValueChange={(v) => v && setChartType(v as ChartType)}
            variant="outline"
            aria-label={t("dashboard.chart")}
          >
            <ToggleGroupItem value="pie" aria-label={t("dashboard.pie")}>
              <PieIcon className="size-4" aria-hidden /> {t("dashboard.pie")}
            </ToggleGroupItem>
            <ToggleGroupItem value="donut" aria-label={t("dashboard.donut")}>
              <CircleDot className="size-4" aria-hidden /> {t("dashboard.donut")}
            </ToggleGroupItem>
            <ToggleGroupItem value="bar" aria-label={t("dashboard.bar")}>
              <BarChart3 className="size-4" aria-hidden /> {t("dashboard.bar")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {chartError ? (
          <ErrorState title={t("errors.UNKNOWN")} onRetry={() => diseaseQuery.refetch()} />
        ) : chartLoading || !diseases ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <Skeleton className="h-72 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard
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
            <ChartCard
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

      {/* New charts: available doctors + disease spread */}
      <section aria-label={t("dashboard.availableDoctors")} className="grid gap-4 lg:grid-cols-2">
        <AvailableDoctorsChart />
        <DiseaseSpreadHeatmap />
      </section>

      {/* Vaccination tracking */}
      <section aria-label={t("dashboard.vaccinationTitle")}>
        <VaccinationSection />
      </section>
    </div>
  );
}
