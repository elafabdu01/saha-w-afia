"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  Droplets,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useI18n, apiErrorText } from "@/core/i18n";
import { useLocalNames } from "@/core/i18n";
import { takeIntended, useAppRouter } from "@/core/router";
import { BrandMark } from "@/shared/components/Brand";
import { makeRegisterSchema, type RegisterInput } from "../api";
import { useRegister } from "../hooks";
import { STATES, CITIES, CITY_TO_STATE } from "@/features/add-record/api";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export default function RegisterPage() {
  const { t } = useI18n();
  const { state: stateName } = useLocalNames();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { navigate } = useAppRouter();
  const registerMutation = useRegister();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(makeRegisterSchema(t)),
    mode: "onTouched",
    defaultValues: {
      role: "PATIENT",
      name: "",
      email: "",
      password: "",
      phone: "",
      city: "",
      state: "",
      bloodGroup: "O+",
      dob: "",
      qualification: "",
      specialization: "",
      hospital: "",
      yearsExperience: 0,
    } as RegisterInput,
  });
  const role = form.watch("role");
  const errors = form.formState.errors;
  /** Union form: role-specific fields need a permissive error lookup. */
  const roleError = (key: string) =>
    (errors as Record<string, { message?: string } | undefined>)[key]?.message;
  /** Red summary box: shown once a submit failed and the form is still invalid. */
  const errorCount = Object.keys(errors).length;
  const showSummary = form.formState.isSubmitted && errorCount > 0;

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    registerMutation.mutate(values, {
      onSuccess: (data) => {
        toast.success(t("register.createdToast"), {
          description: t("register.createdDesc", {
            name: data.user.name,
            role: t(`roles.${data.user.role.toLowerCase()}`),
          }),
        });
        navigate(takeIntended() ?? "/dashboard");
      },
      onError: (err) => {
        setServerError(err ? apiErrorText(err, t) : t("errors.UNKNOWN"));
      },
    });
  });

  return (
    <div className="rounded-panel border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-4">
        <BrandMark name={t("common.appName")} glyphClassName="size-5" />
        <div>
          <h1 className="text-2xl font-medium leading-8">{t("register.submit")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("register.subtitle")}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        {/* Role segmented control */}
        <fieldset>
          <legend className="sr-only">{t("register.accountType")}</legend>
          <div
            className="grid grid-cols-2 gap-1 rounded-control bg-muted p-0.5"
            role="group"
            aria-label={t("register.accountType")}
          >
            {(["PATIENT", "DOCTOR"] as const).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    form.setValue("role", r, { shouldValidate: true });
                    setServerError(null);
                  }}
                  className={cn(
                    "flex h-8 items-center justify-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    active
                      ? "border-border bg-card text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {r === "DOCTOR" ? (
                    <Stethoscope className="size-4" aria-hidden />
                  ) : (
                    <User className="size-4" aria-hidden />
                  )}
                  {t(`roles.${r.toLowerCase()}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {showSummary ? (
          <div
            role="alert"
            aria-live="polite"
            className="flex items-start gap-3 rounded-control border border-destructive/40 bg-destructive/10 px-4 py-3"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
            <div>
              <p className="text-sm font-medium leading-5 text-destructive">
                {t("register.fixTitle")}
              </p>
              <p className="mt-0.5 text-xs leading-4 text-destructive">
                {t("register.fixCount", { count: errorCount })}
              </p>
            </div>
          </div>
        ) : null}

        <Field label={t("register.fullName")} error={errors.name?.message as string | undefined}>
          <div className="relative">
            <User
              className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              className="ps-9"
              autoComplete="name"
              placeholder={t("register.fullNamePh")}
              aria-invalid={Boolean(errors.name)}
              {...form.register("name")}
            />
          </div>
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("register.email")} error={errors.email?.message as string | undefined}>
            <div className="relative">
              <Mail
                className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="email"
                className="ps-9"
                autoComplete="email"
                placeholder={t("login.emailPh")}
                aria-invalid={Boolean(errors.email)}
                {...form.register("email")}
              />
            </div>
          </Field>
          <Field label={t("register.phone")} error={errors.phone?.message as string | undefined}>
            <div className="relative">
              <Phone
                className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="tel"
                className="ps-9"
                autoComplete="tel"
                placeholder={t("register.phonePh")}
                aria-invalid={Boolean(errors.phone)}
                {...form.register("phone")}
              />
            </div>
          </Field>
        </div>

        <Field label={t("register.password")} error={errors.password?.message as string | undefined}>
          <div className="relative">
            <Lock
              className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type={showPassword ? "text" : "password"}
              className="ps-9 pe-10"
              autoComplete="new-password"
              placeholder={t("register.passwordPh")}
              aria-invalid={Boolean(errors.password)}
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("register.hide") : t("register.show")}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          </div>
          <p className="text-xs leading-4 text-muted-foreground">{t("register.vPasswordHint")}</p>
        </Field>

        {role === "DOCTOR" ? (
          <div className="space-y-4 rounded-xl border bg-muted/30 p-4">
            <Field
              label={t("register.qualification")}
              error={roleError("qualification")}
            >
              <Input
                placeholder={t("register.qualificationPh")}
                aria-invalid={Boolean(roleError("qualification"))}
                {...form.register("qualification")}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label={t("register.specialization")}
                error={roleError("specialization")}
              >
                <Input
                  placeholder={t("register.specializationPh")}
                  aria-invalid={Boolean(roleError("specialization"))}
                  {...form.register("specialization")}
                />
              </Field>
              <Field
                label={t("register.hospital")}
                error={roleError("hospital")}
              >
                <div className="relative">
                  <Building2
                    className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    className="ps-9"
                    placeholder={t("register.hospitalPh")}
                    aria-invalid={Boolean(roleError("hospital"))}
                    {...form.register("hospital")}
                  />
                </div>
              </Field>
            </div>
            <Field
              label={t("register.years")}
              error={roleError("yearsExperience")}
            >
              <Input
                type="number"
                min={0}
                max={70}
                placeholder="5"
                aria-invalid={Boolean(roleError("yearsExperience"))}
                {...form.register("yearsExperience", { valueAsNumber: true })}
              />
            </Field>
          </div>
        ) : (
          <div className="space-y-4 rounded-xl border bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label={t("register.bloodGroup")}
                error={roleError("bloodGroup")}
              >
                <div className="relative">
                  <Droplets
                    className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Select
                    value={form.watch("bloodGroup")}
                    onValueChange={(v) =>
                      form.setValue("bloodGroup", v as (typeof BLOOD_GROUPS)[number], {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="ps-9">
                      <SelectValue placeholder={t("common.view")} />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map((g) => (
                        <SelectItem key={g} value={g}>
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </Field>
              <Field label={t("register.dob")} error={roleError("dob")}>
                <div className="relative">
                  <CalendarDays
                    className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    type="date"
                    className="ps-9"
                    aria-invalid={Boolean(roleError("dob"))}
                    {...form.register("dob")}
                  />
                </div>
              </Field>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("register.city")} error={errors.city?.message as string | undefined}>
            <Select
              value={form.watch("city")}
              onValueChange={(v) => {
                form.setValue("city", v, { shouldValidate: true });
                // keep the state consistent with the chosen city
                const st = CITY_TO_STATE[v];
                if (st) form.setValue("state", st, { shouldValidate: true });
              }}
            >
              <SelectTrigger className="w-full" aria-label={t("register.city")}>
                <SelectValue placeholder={t("addRecord.cityPh")} />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {stateName(c)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t("register.state")} error={errors.state?.message as string | undefined}>
            <Select
              value={form.watch("state")}
              onValueChange={(v) => form.setValue("state", v, { shouldValidate: true })}
            >
              <SelectTrigger className="w-full" aria-label={t("register.state")}>
                <SelectValue placeholder={t("register.statePh")} />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {stateName(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs leading-4 text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{serverError}</span>
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> {t("register.submitting")}
            </>
          ) : (
            <>
              {t("register.submit")} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        {t("register.haveAccount")}{" "}
        <button
          type="button"
          className="font-medium text-foreground underline-offset-2 hover:underline"
          onClick={() => navigate("/login")}
        >
          {t("common.signIn")}
        </button>
      </p>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? (
        <div
          role="alert"
          className="rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs leading-4 text-destructive"
        >
          {error}
        </div>
      ) : null}
    </div>
  );
}
