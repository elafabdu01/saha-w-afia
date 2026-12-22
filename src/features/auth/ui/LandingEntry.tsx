"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AppRouter } from "@/core/router/AppRouter";
import { useAppRouter } from "@/core/router";
import { useAuthStore } from "@/core/store/auth";
import type { Lang } from "@/core/i18n";
import LandingPage from "./LandingPage";

/**
 * Server and hydration render: the landing page, for everyone.
 * After mount: the app, but only for signed in users or deep links (#/something).
 * Logged out visitors on "/" never leave the landing page, so nothing remounts.
 */
export function LandingEntry({ lang }: { lang: Lang }) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const user = useAuthStore((s) => s.user);
  const { path } = useAppRouter();

  // First time visitors with an Arabic browser go to /ar (a client side hint, crawlers are not redirected).
  useEffect(() => {
    if (lang !== "en") return;
    try {
      const raw = localStorage.getItem("hb-lang");
      const stored = raw ? (JSON.parse(raw)?.state?.lang as string | undefined) : undefined;
      const prefersArabic = stored ? stored === "ar" : navigator.language?.toLowerCase().startsWith("ar");
      if (prefersArabic) window.location.replace("/ar" + window.location.hash);
    } catch {
      /* storage blocked: stay on English */
    }
  }, [lang]);

  const showApp = mounted && (!!user || path !== "/");
  return showApp ? <AppRouter /> : <LandingPage forceLang={lang} />;
}
