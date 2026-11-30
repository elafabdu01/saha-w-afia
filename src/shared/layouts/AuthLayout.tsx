"use client";

import type { ReactNode } from "react";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/core/i18n";

/** Public auth screens: warm paper background, one centred column, quiet language link. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  return (
    <div className="theme-paper relative flex min-h-svh flex-col items-center justify-center bg-background p-4 text-foreground">
      <div className="absolute end-4 top-4 z-20">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={() => setLang(lang === "en" ? "ar" : "en")}
          aria-label={t("nav.language")}
        >
          <Languages className="size-4" strokeWidth={1.5} aria-hidden />
          {lang === "en" ? "العربية" : "English"}
        </Button>
      </div>
      <main className="relative z-10 w-full max-w-[440px]">{children}</main>
      <p className="relative z-10 mt-6 text-center text-xs text-muted-foreground">{t("common.appName")}</p>
    </div>
  );
}
