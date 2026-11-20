"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Droplets,
  Eye,
  EyeOff,
  HeartPulse,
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
    <div className="rounded-2xl border bg-card/95 p-6 shadow-xl backdrop-blur sm:p-8">
      <div className="flex items-center gap-3">
        <span className="bg-brand-gradient flex size-12 items-center justify-center rounded-2xl text-white shadow-md">
          <HeartPulse className="size-6" aria-hidden />
        </span>
        <div className="leading-tight">
          <h1 className="text-xl font-semibold">{t("register.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("register.subtitle")}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
        {/* Role segmented control */}
        <fieldset>
          <legend className="sr-only">{t("register.accountType")}</legend>
          <div
            className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1"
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
                    "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-ring",
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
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
                placeholder="+249 91 234 5678"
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
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {serverError}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> {t("register.submitting")}
            </>
          ) : (
            <>
              {t("register.submit")} <ArrowRight className="size-4" aria-hidden />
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
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
