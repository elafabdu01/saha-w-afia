"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, CircleUser, MapPin, Phone, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { PageHeader } from "@/shared/components/PageHeader";
import { StatusDot } from "@/shared/components/StatusDot";
import { SudanMap } from "@/shared/components/SudanMap";
import { useNearDoctors } from "../hooks";
import type { DoctorCard } from "../api";

/** Doctor list rows: hairline-separated, availability as a status dot. */
function DoctorRow({ doctor }: { doctor: DoctorCard }) {
  const { t } = useI18n();
  const { state: stateName, city: cityName } = useLocalNames();
  return (
    <li className="border-b py-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-base font-medium leading-6">{doctor.name}</p>
        <StatusDot
          tone={doctor.isAvailable ? "success" : "neutral"}
          label={doctor.isAvailable ? t("doctors.availableNow") : t("doctors.unavailable")}
        />
        {doctor.distanceKm != null ? (
          <span className="text-xs tabular-nums text-muted-foreground">{t("doctors.kmAway", { n: doctor.distanceKm })}</span>
        ) : null}
      </div>
      <p className="mt-1 text-sm leading-5 text-body">
        {doctor.specialization} · {doctor.hospital}
      </p>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-4 text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-4" strokeWidth={1.5} aria-hidden />
          {cityName(doctor.city)}, {stateName(doctor.state)}
        </span>
        {doctor.yearsExperience != null ? (
          <span className="inline-flex items-center gap-1">
            <BadgeCheck className="size-4" strokeWidth={1.5} aria-hidden />
            {t("doctors.yearsExp", { n: doctor.yearsExperience })}
          </span>
        ) : null}
        {doctor.phone ? (
          <a
            className="inline-flex items-center gap-1 text-primary hover:underline"
            href={`tel:${doctor.phone.replace(/\s/g, "")}`}
            dir="ltr"
          >
            <Phone className="size-4" strokeWidth={1.5} aria-hidden />
            <span className="[unicode-bidi:isolate]">{doctor.phone}</span>
          </a>
        ) : null}
      </p>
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
      <PageHeader title={t("doctors.title")} description={t("doctors.desc")} />

      {/* filters */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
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
        <div className="space-y-1">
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
        <p className="ms-auto pb-2 text-sm tabular-nums text-muted-foreground">
          {t("doctors.nearest", { n: visible.length })}
        </p>
      </div>

      {isError ? (
        <Card>
          <CardContent className="pt-5">
            <ErrorBlock onRetry={() => refetch()} />
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <ul className="divide-y">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="py-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-64" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Skeleton className="h-[420px] rounded-card" />
        </div>
      ) : !visible.length ? (
        <div className="rounded-card border border-dashed px-6 py-16 text-center">
          <SearchX className="mx-auto size-[18px] text-muted-foreground" strokeWidth={1.5} aria-hidden />
          <h2 className="mt-3 text-base font-medium leading-6">{t("doctors.emptyTitle")}</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-5 text-muted-foreground">
            {t("doctors.emptyDesc")}
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <ul className="divide-y rounded-card border bg-card px-5">
            {visible.map((d) => (
              <DoctorRow key={d.id} doctor={d} />
            ))}
          </ul>
          <Card>
            <CardHeader className="pb-3">
              <p className="text-sm leading-5 text-muted-foreground">{t("doctors.mapHint")}</p>
            </CardHeader>
            <CardContent className="pt-0">
              <SudanMap
                doctors={visible}
                origin={data?.origin ?? null}
                labels={{
                  you: t("doctors.you"),
                  available: t("doctors.availableNow"),
                  unavailable: t("doctors.unavailable"),
                  unknownDistance: t("doctors.unknownDistance"),
                  mapLabel: t("doctors.title"),
                }}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function ErrorBlock({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="py-10 text-center">
      <CircleUser className="mx-auto size-[18px] text-muted-foreground" strokeWidth={1.5} aria-hidden />
      <h2 className="mt-3 text-base font-medium leading-6">{t("doctors.couldnLoad")}</h2>
      <Button className="mt-4" variant="outline" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}
