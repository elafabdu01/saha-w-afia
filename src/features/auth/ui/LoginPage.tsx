"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Stethoscope,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useI18n, apiErrorText } from "@/core/i18n";
import { takeIntended, useAppRouter } from "@/core/router";
import { BrandMark } from "@/shared/components/Brand";
import { useLogin } from "../hooks";
import { makeLoginSchema, type LoginInput } from "../api";

/** Demo credentials are opt-in: set NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true for local demos only. */
const SHOW_DEMO_ACCOUNTS = process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS === "true";

const DEMO_ACCOUNTS = [
  {
    role: "DOCTOR" as const,
    labelKey: "login.doctorDemo",
    email: "mohamed.alhassan@healthandbeyond.xyz",
    password: "Doctor@123",
  },
  {
    role: "DOCTOR" as const,
    labelKey: "login.doctor2Demo",
    email: "entessar.alnaeem@healthandbeyond.xyz",
    password: "Doctor@123",
  },
  {
    role: "PATIENT" as const,
    labelKey: "login.patientDemo",
    email: "ahmed.elsayed@healthandbeyond.xyz",
    password: "Patient@123",
  },
];

export default function LoginPage() {
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { navigate } = useAppRouter();
  const loginMutation = useLogin();

  const form = useForm<LoginInput>({
    resolver: zodResolver(makeLoginSchema(t)),
    defaultValues: { role: "DOCTOR", email: "", password: "" },
  });
  const role = form.watch("role");
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    loginMutation.mutate(values, {
      onSuccess: (data) => {
        toast.success(t("login.welcomeToast"), {
          description: t("login.welcomeDesc", {
            name: data.user.name,
            role: t(`roles.${data.user.role.toLowerCase()}`),
          }),
        });
        navigate(takeIntended() ?? "/dashboard");
      },
      onError: (err) => {
        setServerError(
          err ? apiErrorText(err, t) : t("errors.UNKNOWN")
        );
      },
    });
  });

  const fillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    form.setValue("role", account.role, { shouldValidate: true });
    form.setValue("email", account.email, { shouldValidate: true });
    form.setValue("password", account.password, { shouldValidate: true });
    setServerError(null);
  };

  return (
    <div className="rounded-panel border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-4">
        <BrandMark name={t("common.appName")} glyphClassName="size-5" />
        <div>
          <h1 className="text-2xl font-medium leading-8">{t("common.signIn")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("login.subtitle")}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
        {/* Role segmented control */}
        <fieldset>
          <legend className="sr-only">{t("login.accountType")}</legend>
          <div className="grid grid-cols-2 gap-1 rounded-control bg-muted p-0.5" role="group" aria-label={t("login.accountType")}>
            {(["DOCTOR", "PATIENT"] as const).map((r) => {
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
          {errors.role ? (
            <div
              role="alert"
              className="rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs leading-4 text-destructive"
            >
              {errors.role.message}
            </div>
          ) : null}
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="login-email">{t("login.email")}</Label>
          <div className="relative">
            <Mail className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder={t("login.emailPh")}
              className="ps-9"
              aria-invalid={Boolean(errors.email)}
              {...form.register("email")}
            />
          </div>
          {errors.email ? (
            <div
              role="alert"
              className="rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs leading-4 text-destructive"
            >
              {errors.email.message}
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">{t("login.password")}</Label>
          <div className="relative">
            <Lock className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t("login.passwordPh")}
              className="ps-9 pe-10"
              aria-invalid={Boolean(errors.password)}
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("login.hide") : t("login.show")}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </div>
          {errors.password ? (
            <div
              role="alert"
              className="rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs leading-4 text-destructive"
            >
              {errors.password.message}
            </div>
          ) : null}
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

        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> {t("login.submitting")}
            </>
          ) : (
            t("login.submit")
          )}
        </Button>
      </form>

      {SHOW_DEMO_ACCOUNTS ? (
      <div className="mt-6 rounded-control border bg-muted/40 p-4">
        <p className="text-xs font-medium leading-4">{t("login.demoTitle")}</p>
        <p className="mt-1 text-xs leading-4 text-muted-foreground">{t("login.demoHint")}</p>
        <ul className="mt-3 space-y-2">
          {DEMO_ACCOUNTS.map((account) => (
            <li
              key={account.email}
              className="flex items-center justify-between gap-3 rounded-control bg-background px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium leading-4">
                  {t(account.labelKey)}
                  <span className="ms-2 font-mono text-xs text-muted-foreground">{account.email}</span>
                </p>
                <p className="font-mono text-xs leading-4 text-muted-foreground">{account.password}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => fillDemo(account)}>
                {t("login.use")}
              </Button>
            </li>
          ))}
        </ul>
      </div>
      ) : null}
    </div>
  );
}
