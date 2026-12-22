"use client";

import { useEffect, useState } from "react";
import { Translate } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/shared/components/Brand";
import { cn } from "@/lib/utils";

const CURVE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const LINK = cn(
  "button-sm inline-flex items-center gap-2 rounded-control px-3 py-2 text-body transition-colors duration-300 hover:bg-accent hover:text-accent-foreground active:scale-[0.98]",
  CURVE,
  FOCUS
);

interface Props {
  t: (path: string) => string;
  lang: "en" | "ar";
  onSwitchLang: () => void; // setLang(other) before the browser follows the link
}

/** Floating translucent bar (16px radius, 8px padding; inner controls 8px). */
export function LandingNav({ t, lang, onSwitchLang }: Props) {
  const [open, setOpen] = useState(false);
  const switchHref = lang === "en" ? "/ar" : "/";
  const switchLabel = lang === "en" ? "العربية" : "English";

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = [
    <a key="in" href="#/login" onClick={() => setOpen(false)} className={LINK}>
      {t("landing.signIn")}
    </a>,
    <a key="lang" href={switchHref} onClick={onSwitchLang} hrefLang={lang === "en" ? "ar" : "en"} className={LINK}>
      <Translate className="size-5" aria-hidden /> {switchLabel}
    </a>,
  ];

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <div className="pointer-events-auto flex w-fit max-w-full items-center gap-6 rounded-card border bg-background/70 p-2 backdrop-blur-xl md:gap-8">
          <a href="#/" className={cn("rounded-control px-2 py-1", FOCUS)} aria-label={t("common.appName")}>
            <BrandMark name={t("common.appName")} glyphClassName="size-5" />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {items}
            <Button asChild size="landingSm" className="ms-2">
              <a href="#/register">{t("landing.navCreate")}</a>
            </Button>
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <Button asChild size="landingSm">
              <a href="#/register">{t("landing.navCreate")}</a>
            </Button>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="landing-menu"
              aria-label={open ? t("landing.closeMenu") : t("landing.menu")}
              onClick={() => setOpen((o) => !o)}
              className={cn("relative size-10 rounded-control", FOCUS)}
            >
              <span
                className={cn(
                  "absolute left-1/2 top-1/2 block h-0.5 w-6 -translate-x-1/2 rounded-full bg-current transition-transform duration-500",
                  CURVE,
                  open ? "translate-y-0 rotate-45" : "-translate-y-1"
                )}
              />
              <span
                className={cn(
                  "absolute left-1/2 top-1/2 block h-0.5 w-6 -translate-x-1/2 rounded-full bg-current transition-transform duration-500",
                  CURVE,
                  open ? "translate-y-0 -rotate-45" : "translate-y-1"
                )}
              />
            </button>
          </div>
        </div>
      </header>

      <div
        id="landing-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t("landing.menu")}
        inert={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-background/95 px-6 pb-8 pt-24 backdrop-blur-2xl transition-opacity duration-500 md:hidden",
          CURVE,
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <ul className="flex flex-col gap-2">
          {items.map((node, i) => (
            <li
              key={i}
              style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : "0ms" }}
              className={cn(
                "title-1 transition-[opacity,transform] duration-500 motion-reduce:translate-y-0",
                CURVE,
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              )}
            >
              {node}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
