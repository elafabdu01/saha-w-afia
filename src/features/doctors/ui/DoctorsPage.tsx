"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CircleUser,
  Crosshair,
  MapPin,
  Phone,
  SearchX,
  Stethoscope,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/core/i18n";
import { useLocalNames } from "@/core/i18n";
import { useNearDoctors } from "../hooks";
import type { DoctorCard } from "../api";

/** Simple relative-position plot of Sudan (lat 8.5-23.5, lng 21.5-39). */
function PositionMap({
  doctors,
  origin,
  youLabel,
}: {
  doctors: DoctorCard[];
  origin: { lat: number; lng: number } | null;
  youLabel: string;
}) {
  const { t } = useI18n();
  const { state: stateName, city: cityName } = useLocalNames();

  const project = (lat: number, lng: number) => ({
    x: ((lng - 21.5) / (39 - 21.5)) * 100,
    y: ((23.5 - lat) / (23.5 - 8.5)) * 100,
  });

  const points = doctors
    .filter((d) => d.lat != null && d.lng != null)
    .slice(0, 12)
    .map((d) => ({ ...project(d.lat!, d.lng!), doctor: d }));

  const me = origin ? project(origin.lat, origin.lng) : null;

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b bg-muted/40 px-5 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <MapPin className="size-4 text-primary" aria-hidden />
          {t("doctors.mapHint")}
        </p>
      </div>
      <CardContent className="p-4">
        <div className="relative aspect-[17/16] w-full overflow-hidden rounded-xl border bg-gradient-to-b from-[#e0f2fe] to-[#f0f9ff] dark:from-slate-800 dark:to-slate-900">
          {/* faint graticule */}
          <div aria-hidden className="absolute inset-0">
            {[25, 50, 75].map((p) => (
              <span key={`h${p}`} className="absolute inset-x-0 border-t border-dashed border-sky-300/40 dark:border-slate-600/40" style={{ top: `${p}%` }} />
            ))}
            {[25, 50, 75].map((p) => (
              <span key={`v${p}`} className="absolute inset-y-0 border-s border-dashed border-sky-300/40 dark:border-slate-600/40" style={{ left: `${p}%` }} />
            ))}
          </div>

          {/* doctors */}
          {points.map((p, i) => (
            <span
              key={p.doctor.id}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              title={`${p.doctor.name} · ${cityName(p.doctor.city)} · ${p.doctor.distanceKm ?? "?"} km`}
            >
              <span
                className={`block size-3 rounded-full border-2 border-white shadow ${
                  p.doctor.isAvailable ? "bg-emerald-500" : "bg-slate-400"
                }`}
                aria-label={p.doctor.name}
              />
              <span className="pointer-events-none absolute start-3 top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border bg-popover px-1.5 py-0.5 text-[10px] shadow group-hover:block">
                {p.doctor.name.replace(/^Dr\.?\s*/i, "")} · {p.doctor.distanceKm ?? "—"} km
              </span>
              <span className="sr-only">{`${i + 1}. ${p.doctor.name}, ${stateName(p.doctor.state)}`}</span>
            </span>
          ))}

          {/* user marker */}
          {me ? (
            <span
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${me.x}%`, top: `${me.y}%` }}
              title={youLabel}
            >
              <Crosshair className="size-5 text-[#7c3aed] drop-shadow" aria-label={youLabel} />
              <span className="absolute start-5 top-0 rounded-md border bg-popover px-1.5 py-0.5 text-[10px] font-semibold shadow">
                {youLabel}
              </span>
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          {t("doctors.mapHint")}
        </p>
      </CardContent>
    </Card>
  );
}

function DoctorRow({ doctor }: { doctor: DoctorCard }) {
  const { t } = useI18n();
  const { state: stateName, city: cityName } = useLocalNames();
  return (
    <li className="rounded-2xl border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
            doctor.isAvailable
              ? "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Stethoscope className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="font-semibold leading-tight">{doctor.name}</p>
            {doctor.isAvailable ? (
              <Badge className="font-normal">{t("doctors.availableNow")}</Badge>
            ) : (
              <Badge variant="outline" className="font-normal text-muted-foreground">
                {t("doctors.unavailable")}
              </Badge>
            )}
            {doctor.distanceKm != null ? (
              <Badge variant="outline" className="font-normal tabular-nums">
                {t("doctors.kmAway", { n: doctor.distanceKm })}
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {doctor.specialization} · {doctor.hospital}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden />
              {cityName(doctor.city)}, {stateName(doctor.state)}
            </span>
            {doctor.yearsExperience != null ? (
              <span className="inline-flex items-center gap-1">
                <BadgeCheck className="size-3.5" aria-hidden />
                {t("doctors.yearsExp", { n: doctor.yearsExperience })}
              </span>
            ) : null}
            {doctor.phone ? (
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href={`tel:${doctor.phone.replace(/\s/g, "")}`}
              >
                <Phone className="size-3.5" aria-hidden />
                {doctor.phone}
              </a>
            ) : null}
          </p>
        </div>
      </div>
    </li>
  );
}

export default function DoctorsPage() {
  const { t } = useI18n();
  const { state: stateName } = useLocalNames();
  const { data, isLoading, isError, refetch } = useNearDoctors();

  const [stateFilter, setStateFilter] = useState("any");
  const [specFilter, setSpecFilter] = useState("any");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const doctors = data?.items ?? [];
  const specs = useMemo(
    () =>
      [...new Set(doctors.map((d) => d.specialization).filter(Boolean))].sort() as string[],
    [doctors]
  );
  const states = useMemo(
    () =>
      [...new Set(doctors.map((d) => d.state).filter((s) => s && s !== "—"))].sort() as string[],
    [doctors]
  );

  const visible = doctors.filter(
    (d) =>
      (stateFilter === "any" || d.state === stateFilter) &&
      (specFilter === "any" || d.specialization === specFilter) &&
      (!onlyAvailable || d.isAvailable)
  );

  return (
    <div className="space-y-6">
      <PageHeaderBlock />

      {/* filters */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">{t("doctors.filterState")}</Label>
          <Select value={stateFilter} onValueChange={setStateFilter}>
            <SelectTrigger className="w-44" aria-label={t("doctors.filterState")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              <SelectItem value="any">{t("doctors.anyState")}</SelectItem>
              {states.map((s) => (
                <SelectItem key={s} value={s}>
                  {stateName(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">{t("doctors.filterSpec")}</Label>
          <Select value={specFilter} onValueChange={setSpecFilter}>
            <SelectTrigger className="w-44" aria-label={t("doctors.filterSpec")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              <SelectItem value="any">{t("doctors.anySpec")}</SelectItem>
              {specs.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 pb-2">
          <Switch
            id="only-available"
            checked={onlyAvailable}
            onCheckedChange={setOnlyAvailable}
            aria-label={t("doctors.onlyAvailable")}
          />
          <Label htmlFor="only-available" className="text-sm">
            {t("doctors.onlyAvailable")}
          </Label>
        </div>
        <p className="pb-2 text-sm text-muted-foreground ms-auto tabular-nums">
          {t("doctors.nearest", { n: visible.length })}
        </p>
      </div>

      {isError ? (
        <Card>
          <CardContent className="pt-6">
            <ErrorBlock onRetry={() => refetch()} />
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
          <ul className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="rounded-2xl border p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-11 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : !visible.length ? (
        <div className="rounded-2xl border border-dashed px-6 py-16 text-center">
          <SearchX className="mx-auto size-10 text-muted-foreground/50" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold">{t("doctors.emptyTitle")}</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {t("doctors.emptyDesc")}
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
          <ul className="space-y-3">
            {visible.map((d) => (
              <DoctorRow key={d.id} doctor={d} />
            ))}
          </ul>
          <PositionMap
            doctors={visible}
            origin={data?.origin ?? null}
            youLabel={t("doctors.you")}
          />
        </div>
      )}
    </div>
  );
}

function PageHeaderBlock() {
  const { t } = useI18n();
  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">{t("doctors.title")}</h1>
      <p className="text-sm text-muted-foreground">{t("doctors.desc")}</p>
    </div>
  );
}

function ErrorBlock({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="py-10 text-center">
      <CircleUser className="mx-auto size-10 text-muted-foreground/50" aria-hidden />
      <h2 className="mt-3 text-lg font-semibold">{t("doctors.couldnLoad")}</h2>
      <Button className="mt-4" variant="outline" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}
