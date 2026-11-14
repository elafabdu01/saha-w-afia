"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/core/store/auth";
import { useAppRouter, resolveRoute, routeTitle, setIntended } from "./index";
import { AuthLayout } from "@/shared/layouts/AuthLayout";
import { AppShell } from "@/shared/layouts/AppShell";
import { Button } from "@/components/ui/button";

function NotFoundView({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-20 text-center">
      <p className="text-5xl font-semibold tabular-nums text-muted-foreground/40">404</p>
      <h2 className="text-lg font-semibold">This page moved or the link is wrong</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        The record or event you followed may have been removed, or the URL was mistyped.
      </p>
      <Button onClick={onBack} className="mt-2">
        Back to dashboard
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

  // Give the URL a shareable hash from the very first paint.
  useEffect(() => {
    if (!window.location.hash) navigate(user ? "/dashboard" : "/");
  }, []);

  // Auto-logout the moment the access token expires.
  useEffect(() => {
    if (token && isExpired()) {
      signOut();
      toast.error("Session expired", { description: "Please sign in again." });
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
      toast.error("Doctors only", {
        description: "That area is available to doctor accounts.",
      });
    } else if (guard.to === "/login" && match) {
      setIntended(`${path}${window.location.hash.includes("?") ? `?${window.location.hash.split("?")[1]}` : ""}`);
    }
    navigate(guard.to ?? "/dashboard");
  }, [guard, navigate]);

  // Keep the tab title and scroll position in sync with the route.
  useEffect(() => {
    document.title = `${routeTitle(path)} · Health & Beyond`;
  }, [path]);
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
