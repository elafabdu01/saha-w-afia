"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/core/store/auth";
import { useAppRouter, resolveRoute, routeTitle, setIntended } from "./index";
import { useI18n, translate, currentLang, useI18nStore } from "@/core/i18n";
import { AuthLayout } from "@/shared/layouts/AuthLayout";
import { AppShell } from "@/shared/layouts/AppShell";
import { Button } from "@/components/ui/button";

function NotFoundView({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-panel border border-dashed px-6 py-20 text-center">
      <p className="text-3xl font-medium tabular-nums text-muted-foreground">404</p>
      <h2 className="text-xl font-medium leading-7">{t("notFound.title")}</h2>
      <p className="max-w-sm text-sm leading-5 text-muted-foreground">{t("notFound.desc")}</p>
      <Button onClick={onBack} variant="outline" className="mt-2">
        {t("notFound.back")}
      </Button>
    </div>
  );
}

export function AppRouter() {
  const { path, navigate } = useAppRouter();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const isExpired = useAuthStore((s) => s.isExpired);
  const signOut = useAuthStore((s) => s.signOut);
  const lang = useI18nStore((s) => s.lang);

  // Give the URL a shareable hash from the very first paint.
  useEffect(() => {
    if (!window.location.hash) navigate(user ? "/dashboard" : "/");
  }, []);

  // Auto-logout the moment the access token expires.
  useEffect(() => {
    if (token && isExpired()) {
      signOut();
      toast.error(translate(currentLang(), "errors.sessionExpiredTitle"), {
        description: translate(currentLang(), "errors.sessionExpiredDesc"),
      });
    }
  }, [token, path, isExpired, signOut]);

  const match = useMemo(() => resolveRoute(path), [path]);

  // Guard chain: redirect in effects, render nothing while redirecting.
  const guard = useMemo<{ ok: boolean; to?: string; denied?: boolean }>(() => {
    // Logged-out visitors stay on the landing page; members go to the app.
    if (path === "/" && user) return { ok: false, to: "/dashboard" };
    if (!match) return { ok: true };
    const { route } = match;
    if (route.public && user) return { ok: false, to: "/dashboard" };
    if (!route.public && !user) return { ok: false, to: "/login" };
    if (route.roles && (!user || !route.roles.includes(user.role))) {
      return { ok: false, to: "/dashboard", denied: true };
    }
    return { ok: true };
  }, [match, user]);

  useEffect(() => {
    if (guard.ok) return;
    if (guard.denied) {
      toast.error(translate(currentLang(), "errors.doctorsOnly"), {
        description: translate(currentLang(), "errors.doctorsOnlyDesc"),
      });
    } else if (guard.to === "/login" && match) {
      setIntended(`${path}${window.location.hash.includes("?") ? `?${window.location.hash.split("?")[1]}` : ""}`);
    }
    navigate(guard.to ?? "/dashboard");
  }, [guard, navigate]);

  // Keep the tab title (in the UI language) and scroll position in sync with the route.
  // The timeout lands after Next's own head update on first hydration.
  useEffect(() => {
    const id = window.setTimeout(() => {
      document.title = `${routeTitle(path)} · ${translate(lang, "common.appName")}`;
    }, 0);
    return () => window.clearTimeout(id);
  }, [path, lang]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [path]);

  if (!guard.ok) return null;

  if (!match) {
    const notFound = <NotFoundView onBack={() => navigate("/dashboard")} />;
    return user ? <AppShell>{notFound}</AppShell> : <AuthLayout>{notFound}</AuthLayout>;
  }

  const { route } = match;
  if (route.fullBleed) return <>{route.element}</>;
  return route.public ? (
    <AuthLayout>{route.element}</AuthLayout>
  ) : (
    <AppShell>{route.element}</AppShell>
  );
}
