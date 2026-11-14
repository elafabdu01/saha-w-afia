"use client";

import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Copy,
  Download,
  Droplets,
  GraduationCap,
  Hospital,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  User,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppRouter } from "@/core/router";
import { formatDate, roleLabel } from "@/core/utils/format";
import { ErrorState } from "@/shared/components/ErrorState";
import { PageHeader } from "@/shared/components/PageHeader";
import type { LucideIcon } from "lucide-react";
import { useProfile } from "../hooks";
import type { Profile } from "../api";

function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate text-sm font-medium">{value ?? "—"}</p>
      </div>
    </div>
  );
}

function QrIdentityCard({ profile }: { profile: Profile }) {
  const qrBoxRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const isPatient = profile.role === "PATIENT";
  const identityValue = isPatient ? profile.patientId : profile.id;
  const identityLabel = isPatient ? "Patient ID" : "Doctor ID";

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(identityValue);
      setCopied(true);
      toast.success(`${identityLabel} copied`, { description: identityValue });
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Copy failed", { description: "Your browser blocked clipboard access." });
    }
  };

  const downloadQr = () => {
    const canvas = qrBoxRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `health-beyond-card-${identityValue}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success("QR card image downloaded", { description: `health-beyond-card-${identityValue}.png` });
  };

  return (
    <Card className="overflow-hidden p-0">
      <div className="bg-brand-gradient p-5 text-white">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/15">
            {isPatient ? (
              <User className="size-5" aria-hidden />
            ) : (
              <Stethoscope className="size-5" aria-hidden />
            )}
          </span>
          <div className="leading-tight">
            <p className="font-semibold">{profile.name}</p>
            <p className="text-xs text-white/80">{roleLabel(profile.role)} · Health &amp; Beyond</p>
          </div>
          {isPatient && !profile.cardIssued ? (
            <Badge variant="outline" className="ml-auto border-white/40 bg-white/10 text-white">
              Card pending
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-col items-center gap-4">
          <div ref={qrBoxRef} className="inline-flex rounded-xl bg-white p-3 shadow-sm ring-1 ring-border">
            <QRCodeCanvas value={identityValue} size={168} level="M" />
          </div>
          <p className="max-w-[240px] text-center text-xs text-muted-foreground">
            Scan this at the clinic desk — the code opens the patient&apos;s record history on any device.
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{identityLabel}</p>
            <p className="font-mono text-sm font-semibold">{identityValue}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={copyId} aria-label={`Copy ${identityLabel}`}>
            {copied ? (
              <Check className="size-4 text-emerald-600" aria-hidden />
            ) : (
              <Copy className="size-4" aria-hidden />
            )}
          </Button>
        </div>

        <Button onClick={downloadQr} className="mt-3 w-full">
          <Download className="size-4" aria-hidden /> Download QR
        </Button>
      </div>
    </Card>
  );
}

export default function ProfilePage() {
  const { navigate } = useAppRouter();
  const { data: profile, isLoading, isError } = useProfile();

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description={profile ? `${roleLabel(profile.role)} account details and your QR identity card.` : "Loading your profile…"}
      />

      {isError ? (
        <ErrorState title="Couldn't load your profile" onRetry={() => window.location.reload()} />
      ) : isLoading || !profile ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <Card className="p-5">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="mt-6 flex justify-center">
              <Skeleton className="size-[186px] rounded-xl" />
            </div>
            <Skeleton className="mt-4 h-14 w-full rounded-xl" />
          </Card>
          <Card className="p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="mb-3 h-12 w-full" />
            ))}
          </Card>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <QrIdentityCard profile={profile} />

          <Card className="p-6">
            {profile.role === "DOCTOR" ? (
              <>
                <DetailRow icon={GraduationCap} label="Qualification" value={profile.qualification} />
                <DetailRow icon={Stethoscope} label="Specialization" value={profile.specialization} />
                <DetailRow icon={Briefcase} label="Years of experience" value={`${profile.yearsExperience ?? "—"} years`} />
                <DetailRow icon={Hospital} label="Hospital / Clinic" value={profile.hospital} />
                <DetailRow icon={MapPin} label="City" value={profile.city} />
              </>
            ) : (
              <>
                <DetailRow icon={Droplets} label="Blood group" value={profile.bloodGroup ? <Badge variant="secondary" className="font-normal">{profile.bloodGroup}</Badge> : null} />
                <DetailRow icon={CalendarDays} label="Date of birth" value={formatDate(profile.dob)} />
                <DetailRow icon={MapPin} label="City / State" value={`${profile.city ?? "—"}, ${profile.state ?? "—"}`} />
                <DetailRow
                  icon={BadgeCheck}
                  label="Health card"
                  value={
                    profile.cardIssued ? (
                      <Badge className="font-normal">Issued</Badge>
                    ) : (
                      <Badge variant="outline" className="font-normal text-muted-foreground">Pending issue</Badge>
                    )
                  }
                />
              </>
            )}

            <Separator className="my-4" />
            <DetailRow
              icon={Mail}
              label="Email"
              value={
                profile.email ? (
                  <a className="text-primary hover:underline" href={`mailto:${profile.email}`}>
                    {profile.email}
                  </a>
                ) : null
              }
            />
            <DetailRow
              icon={Phone}
              label="Phone"
              value={
                profile.phone ? (
                  <a className="text-primary hover:underline" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
                    {profile.phone}
                  </a>
                ) : null
              }
            />

            <div className="mt-6 flex flex-wrap gap-2">
              {profile.role === "PATIENT" ? (
                <Button variant="outline" onClick={() => navigate("/records")}>
                  <User className="size-4" aria-hidden /> View my records
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={() => navigate("/records")}>
                    <Stethoscope className="size-4" aria-hidden /> Open patient records
                  </Button>
                  <Button variant="outline" onClick={() => navigate("/scan")}>
                    <BadgeCheck className="size-4" aria-hidden /> Scan a patient QR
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
