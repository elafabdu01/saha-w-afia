"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  BarChart3,
  CalendarDays,
  CircleDot,
  IdCard,
  PieChart as PieIcon,
  Stethoscope,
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ErrorState } from "@/shared/components/ErrorState";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatCard } from "@/shared/components/StatCard";
import { useAuthStore } from "@/core/store/auth";
import { firstName, roleLabel } from "@/core/utils/format";
import { useDiseaseStats, useStats } from "../hooks";
import type { Slice } from "../api";

const PIE_COLORS = [
  "#2196f3", "#22c55e", "#ef4444", "#eab308", "#a855f7",
  "#14b8a6", "#f97316", "#ec4899", "#84cc16", "#6366f1",
];

type ChartType = "pie" | "donut" | "bar";

function ChartTip({ active, payload, total }: { active?: boolean; payload?: Array<{ payload: Slice }>; total: number }) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload as Slice | undefined;
  if (!p) return null;
  const pct = total > 0 ? Math.round((p.value / total) * 100) : 0;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{p.label}</p>
      <p className="text-muted-foreground">
        {p.value} records · {pct}% of all visits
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
  dimension: "City" | "State";
}) {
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
              Chart
            </TabsTrigger>
            <TabsTrigger value="table" className="px-3 text-xs">
              Table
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
                <TableHead className="text-right">Records</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((d) => (
                <TableRow key={d.label}>
                  <TableCell className="font-medium">{d.label}</TableCell>
                  <TableCell className="text-right tabular-nums">{d.value}</TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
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
                  <RechartsTooltip content={<ChartTip total={total} />} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="var(--primary)" />
                </BarChart>
              ) : (
                <PieChart>
                  <RechartsTooltip content={<ChartTip total={total} />} />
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

export default function DashboardPage() {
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
        title={user ? `Welcome back, ${firstName(user.name)}` : "Dashboard"}
        description={`${user ? roleLabel(user.role) : ""} · ${today}`}
      />

      {/* KPI row — the app's 4 coloured stat tiles, now clickable */}
      <section aria-label="Key statistics">
        {kpiError ? (
          <ErrorState
            title="Couldn't load statistics"
            description="The numbers below feed every chart on this page."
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
            <StatCard label="Patients" value={stats.patients} icon={Users} tone="blue" to="/records" />
            <StatCard label="Doctors" value={stats.doctors} icon={Stethoscope} tone="green" />
            <StatCard label="Health Cards" value={stats.healthCards} icon={IdCard} tone="red" to="/profile" hint="Issued QR identity cards" />
            <StatCard label="Events" value={stats.events} icon={CalendarDays} tone="amber" to="/notifications?tab=events" />
          </div>
        )}
      </section>

      {/* Disease statistics — the app's two pie charts, side by side */}
      <section aria-labelledby="disease-stats-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="disease-stats-heading" className="text-lg font-semibold tracking-tight">
              Disease statistics
            </h2>
            <p className="text-sm text-muted-foreground">
              Medical records by treatment city and state — hover any slice for exact counts.
            </p>
          </div>
          <ToggleGroup
            type="single"
            value={chartType}
            onValueChange={(v) => v && setChartType(v as ChartType)}
            variant="outline"
            aria-label="Chart type"
          >
            <ToggleGroupItem value="pie" aria-label="Pie chart">
              <PieIcon className="size-4" aria-hidden /> Pie
            </ToggleGroupItem>
            <ToggleGroupItem value="donut" aria-label="Donut chart">
              <CircleDot className="size-4" aria-hidden /> Donut
            </ToggleGroupItem>
            <ToggleGroupItem value="bar" aria-label="Bar chart">
              <BarChart3 className="size-4" aria-hidden /> Bar
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {chartError ? (
          <ErrorState title="Couldn't load disease statistics" onRetry={() => diseaseQuery.refetch()} />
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
              heading="City-wise records"
              subtitle={`${diseases.byCity.reduce((s, d) => s + d.value, 0)} records across ${diseases.byCity.length} cities`}
              data={diseases.byCity}
              type={chartType}
              dimension="City"
            />
            <ChartCard
              heading="State-wise records"
              subtitle={`${diseases.byState.reduce((s, d) => s + d.value, 0)} records across ${diseases.byState.length} states`}
              data={diseases.byState}
              type={chartType}
              dimension="State"
            />
          </div>
        )}
      </section>
    </div>
  );
}
