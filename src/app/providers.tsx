"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/core/store/auth";
import { useI18nStore } from "@/core/i18n/store";

/**
 * Clears the server-cache layer whenever the signed-in user changes, so a
 * new session can never be served the previous user's cached data.
 */
function AuthCacheSync() {
  const qc = useQueryClient();
  useEffect(
    () =>
      useAuthStore.subscribe((state, prev) => {
        if ((state.user?.id ?? null) !== (prev.user?.id ?? null)) {
          qc.clear();
        }
      }),
    [qc]
  );
  return null;
}

/** Keeps <html lang> and direction in sync with the selected UI language. */
function LangSync() {
  const lang = useI18nStore((s) => s.lang);
  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
            refetchOnWindowFocus: true,
          },
        },
      })
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={client}>
        <AuthCacheSync />
        <LangSync />
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <Toaster richColors position="top-right" closeButton />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
