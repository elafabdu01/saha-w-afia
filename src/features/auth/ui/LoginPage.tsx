"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  HeartPulse,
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
import { ApiError } from "@/core/errors/api-error";
import { takeIntended, useAppRouter } from "@/core/router";
import { loginInputSchema, type LoginInput } from "../api";
import { useLogin } from "../hooks";

const DEMO_ACCOUNTS = [
  {
    role: "DOCTOR" as const,
    label: "Doctor",
    email: "mohamed.alhassan@healthandbeyond.xyz",
    password: "Doctor@123",
  },
  {
    role: "PATIENT" as const,
    label: "Patient",
    email: "ahmed.elsayed@healthandbeyond.xyz",
    password: "Patient@123",
  },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { navigate } = useAppRouter();
  const loginMutation = useLogin();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { role: "DOCTOR", email: "", password: "" },
  });
  const role = form.watch("role");
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    loginMutation.mutate(values, {
      onSuccess: (data) => {
        toast.success("Welcome back", {
          description: `Signed in as ${data.user.name} (${data.user.role.toLowerCase()}).`,
        });
        navigate(takeIntended() ?? "/dashboard");
      },
      onError: (err) => {
        setServerError(
          err instanceof ApiError
            ? err.message
            : "Unable to sign in right now. Please try again."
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
    <div className="rounded-2xl border bg-card/95 p-6 shadow-xl backdrop-blur sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-md">
          <HeartPulse className="size-6" aria-hidden />
        </span>
        <div className="leading-tight">
          <h1 className="text-xl font-semibold">Health &amp; Beyond</h1>
          <p className="text-sm text-muted-foreground">Sign in to your health dashboard</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        {/* Role segmented control (was radio tabs in the app) */}
        <fieldset>
          <legend className="sr-only">Account type</legend>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" role="group" aria-label="Account type">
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
                  {r === "DOCTOR" ? "Doctor" : "Patient"}
                </button>
              );
            })}
          </div>
          {errors.role ? <p className="mt-1 text-xs text-destructive">{errors.role.message}</p> : null}
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-9"
              aria-invalid={Boolean(errors.email)}
              {...form.register("email")}
            />
          </div>
          {errors.email ? (
            <p className="text-xs text-destructive" role="alert">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              className="pl-9 pr-10"
              aria-invalid={Boolean(errors.password)}
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </div>
          {errors.password ? (
            <p className="text-xs text-destructive" role="alert">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        {serverError ? (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {serverError}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <div className="mt-6 rounded-xl border bg-muted/40 p-4">
        <p className="text-xs font-medium">Demo accounts</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          One click fills the form — passwords are case-sensitive.
        </p>
        <ul className="mt-3 space-y-2">
          {DEMO_ACCOUNTS.map((account) => (
            <li
              key={account.email}
              className="flex items-center justify-between gap-3 rounded-lg bg-background px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium">
                  {account.label}
                  <span className="ml-2 font-mono text-[11px] text-muted-foreground">{account.email}</span>
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">{account.password}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => fillDemo(account)}>
                Use
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
