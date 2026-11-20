"use client";

import type { ReactNode } from "react";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/core/i18n";

/** Full-screen purple-to-blue gradient used by the login / register screens. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  return (
    <div className="bg-brand-gradient relative flex min-h-svh flex-col items-center justify-center overflow-hidden p-4">
      <div aria-hidden className="absolute -start-32 -top-32 size-80 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -end-24 size-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute end-4 top-4 z-20">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-white hover:bg-white/10 hover:text-white"
          onClick={() => setLang(lang === "en" ? "ar" : "en")}
          aria-label={t("nav.language")}
        >
          <Languages className="size-4" aria-hidden />
          {lang === "en" ? "العربية" : "English"}
        </Button>
      </div>
      <main className="relative z-10 w-full max-w-md">{children}</main>
      <p className="relative z-10 mt-6 text-center text-xs text-white/80">
        {t("common.appName")} · {t("landing.footerNote").replace("·", "")}
      </p>
    </div>
  );
}
