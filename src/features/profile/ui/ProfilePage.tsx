"use client";

import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  CalendarDays,
  Briefcase,
  Droplets,
  GraduationCap,
  Hospital,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppRouter } from "@/core/router";
import { useI18n, useLocalNames } from "@/core/i18n";
import { formatDate, roleLabel } from "@/core/utils/format";
import { ErrorState } from "@/shared/components/ErrorState";
import { HealthCard } from "@/shared/components/HealthCard";
import { PageHeader } from "@/shared/components/PageHeader";
import { StatusDot } from "@/shared/components/StatusDot";
import { useProfile } from "../hooks";
import type { Profile } from "../api";

function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b py-3 last:border-b-0">
      <span className="mt-1 flex size-5 shrink-0 items-center justify-center">
        <Icon className="size-4 text-muted-foreground" strokeWidth={1.5} aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs leading-4 text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-sm font-medium leading-5">{value ?? "—"}</p>
      </div>
    </div>
  );
}

function QrIdentityCard({ profile }: { profile: Profile }) {
  const { t } = useI18n();
  const isPatient = profile.role === "PATIENT";
  const identityValue = isPatient ? profile.patientId : profile.id;
  const identityLabel = isPatient ? t("profile.idCard") : t("profile.regId");

  return (
    <HealthCard
      appName={t("common.appName")}
      name={profile.name}
      roleLabel={roleLabel(profile.role)}
      fileNumber={identityValue}
      fileLabel={identityLabel}
      copyLabel={t("profile.copyId", { label: identityLabel })}
      bloodGroup={"bloodGroup" in profile ? profile.bloodGroup : null}
      bloodGroupLabel={t("profile.bloodGroup")}
      qrValue={identityValue}
      cardIssued={isPatient ? profile.cardIssued : true}
      pendingLabel={t("profile.cardPending")}
      hint={t("profile.scanHint")}
      downloadLabel={t("profile.downloadQr")}
      downloadedTitle={t("profile.qrToast")}
    />
  );
}

export default function ProfilePage() {
  const { t } = useI18n();
  const { navigate } = useAppRouter();
  const { city: cityName, state: stateName } = useLocalNames();
  const { data: profile, isLoading, isError } = useProfile();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("profile.title")}
        description={
          profile
            ? profile.role === "DOCTOR"
              ? t("profile.descDoctor")
              : t("profile.descPatient")
            : t("profile.loading")
        }
      />

      {isError ? (
        <ErrorState title={t("profile.couldnLoad")} onRetry={() => window.location.reload()} />
      ) : isLoading || !profile ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
          <Card className="p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-4 h-7 w-56" />
            <Skeleton className="mt-3 h-5 w-40" />
            <div className="mt-4 flex justify-center">
              <Skeleton className="size-44" />
            </div>
            <Skeleton className="mt-4 h-4 w-full" />
          </Card>
          <Card className="p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="mb-4 h-10 w-full" />
            ))}
          </Card>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
          <QrIdentityCard profile={profile} />

          <Card className="p-6">
            {profile.role === "DOCTOR" ? (
              <>
                <DetailRow icon={GraduationCap} label={t("profile.qualification")} value={profile.qualification} />
                <DetailRow icon={Stethoscope} label={t("profile.specialization")} value={profile.specialization} />
                <DetailRow
                  icon={Briefcase}
                  label={t("profile.years")}
                  value={profile.yearsExperience != null ? t("profile.yearsValue", { n: profile.yearsExperience }) : null}
                />
                <DetailRow icon={Hospital} label={t("profile.hospital")} value={profile.hospital} />
                <DetailRow icon={MapPin} label={t("profile.city")} value={cityName(profile.city)} />
              </>
            ) : (
              <>
                <DetailRow icon={Droplets} label={t("profile.bloodGroup")} value={profile.bloodGroup} />
                <DetailRow icon={CalendarDays} label={t("profile.dob")} value={formatDate(profile.dob)} />
                <DetailRow
                  icon={MapPin}
                  label={t("profile.cityState")}
                  value={`${cityName(profile.city)}, ${stateName(profile.state)}`}
                />
                <DetailRow
                  icon={BadgeCheck}
                  label={t("profile.healthCard")}
                  value={
                    <StatusDot
                      tone={profile.cardIssued ? "success" : "neutral"}
                      label={profile.cardIssued ? t("profile.issued") : t("profile.pending")}
                    />
                  }
                />
              </>
            )}

            <Separator className="my-4" />
            <DetailRow
              icon={Mail}
              label={t("profile.email")}
              value={
                profile.email ? (
                  <a className="text-primary hover:underline" href={`mailto:${profile.email}`} dir="ltr" style={{ unicodeBidi: "isolate" }}>
                    {profile.email}
                  </a>
                ) : null
              }
            />
            <DetailRow
              icon={Phone}
              label={t("profile.phone")}
              value={
                profile.phone ? (
                  <a
                    className="text-primary hover:underline [unicode-bidi:isolate]"
                    dir="ltr"
                    href={`tel:${profile.phone.replace(/\s/g, "")}`}
                  >
                    {profile.phone}
                  </a>
                ) : null
              }
            />

            <div className="mt-6 flex flex-wrap gap-2">
              {profile.role === "PATIENT" ? (
                <Button variant="outline" onClick={() => navigate("/records")}>
                  <User className="size-4" strokeWidth={1.5} aria-hidden /> {t("profile.viewMyRecords")}
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={() => navigate("/records")}>
                    <Stethoscope className="size-4" strokeWidth={1.5} aria-hidden /> {t("profile.openRecords")}
                  </Button>
                  <Button variant="outline" onClick={() => navigate("/scan")}>
                    <BadgeCheck className="size-4" strokeWidth={1.5} aria-hidden /> {t("profile.scanQrBtn")}
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
