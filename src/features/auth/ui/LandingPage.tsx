"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Check,
  FileText,
  Languages,
  MapPinned,
  Megaphone,
  Menu,
  Stethoscope,
  Syringe,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppRouter } from "@/core/router";
import { useI18n } from "@/core/i18n";
import { BrandMark } from "@/shared/components/Brand";
import { HealthCard } from "@/shared/components/HealthCard";

/** Fictional sample ID for the hero card (same 12-digit format as real cards). */
const SAMPLE_FILE_NUMBER = "249874672148";

/** One focus treatment for the page's quiet, non-shadcn controls. */
const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const quietLink =
  "inline-flex h-9 items-center rounded-control px-3 text-sm text-body transition-colors hover:bg-accent hover:text-accent-foreground " +
  FOCUS_RING;

/** Marketing page for signed-out visitors (route "/", fullBleed). */
export default function LandingPage() {
  const { navigate } = useAppRouter();
  const { t, lang, setLang } = useI18n();

  const list: Array<{ icon: LucideIcon; title: string; body: string }> = [
    { icon: FileText, title: t("landing.listRecords"), body: t("landing.recordsRow") },
    { icon: Syringe, title: t("landing.listVaccinations"), body: t("landing.f5d") },
    { icon: MapPinned, title: t("landing.listDoctors"), body: t("landing.f4d") },
    { icon: Megaphone, title: t("landing.listAwareness"), body: t("landing.f6d") },
  ];

  const steps = [
    { n: "01", title: t("landing.how1t"), body: t("landing.how1d") },
    { n: "02", title: t("landing.how2t"), body: t("landing.how2d") },
    { n: "03", title: t("landing.how3t"), body: t("landing.how3d") },
  ];

  const languageSwitch = (
    <button
      type="button"
      onClick={() => setLang(lang === "en" ? "ar" : "en")}
      className={`inline-flex h-9 items-center gap-2 rounded-control px-3 text-sm text-body transition-colors hover:bg-accent hover:text-accent-foreground ${FOCUS_RING}`}
    >
      <Languages className="size-4" strokeWidth={1.5} aria-hidden />
      <span lang={lang === "en" ? "ar" : "en"}>{lang === "en" ? "العربية" : "English"}</span>
    </button>
  );

  return (
    <div className="theme-paper min-h-svh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t("nav.skipToContent")}
      </a>

      <header className="border-b">
        <div className="mx-auto flex h-[72px] w-full max-w-[1200px] items-center justify-between gap-4 px-6 lg:px-8">
          <BrandMark name={t("common.appName")} glyphClassName="size-5" className="[&_p]:text-base [&_p]:leading-6" />
          <nav aria-label={t("nav.primaryNav")} className="hidden items-center gap-1 md:flex">
            {languageSwitch}
            <button type="button" onClick={() => navigate("/login")} className={quietLink}>
              {t("landing.signIn")}
            </button>
            <Button className="ms-2" onClick={() => navigate("/register")}>
              {t("landing.navCreate")}
            </Button>
          </nav>
          <div className="flex items-center gap-1 md:hidden">
            <Button onClick={() => navigate("/register")}>{t("landing.navCreate")}</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t("nav.openNav")}>
                  <Menu className="size-[18px]" strokeWidth={1.5} aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/login")}>{t("landing.signIn")}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLang(lang === "en" ? "ar" : "en")}>
                  <span lang={lang === "en" ? "ar" : "en"}>{lang === "en" ? "العربية" : "English"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-6 focus:outline-none lg:px-8">
        {/* Hero: text on the start side, the health card on the end side */}
        <section className="grid items-center gap-12 py-16 lg:min-h-[calc(100svh-73px)] lg:grid-cols-2 lg:py-12">
          <div className="enter-rise">
            <h1 className="text-4xl font-medium leading-10 tracking-tight md:text-5xl md:leading-[52px]">
              {t("landing.headline")}
            </h1>
            <p className="mt-5 max-w-[52ch] text-lg leading-7 text-body">{t("landing.sub")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate("/register")}>
                {t("landing.ctaCreate")} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Button>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`inline-flex h-10 items-center rounded-control px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent ${FOCUS_RING}`}
              >
                {t("landing.signIn")}
              </button>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-sm leading-5 text-muted-foreground">
              <Languages className="size-4" strokeWidth={1.5} aria-hidden />
              {t("landing.bilingual")}
            </p>
          </div>

          <div className="enter-rise enter-rise-delay mx-auto w-full max-w-[420px] lg:mx-0 lg:justify-self-end">
            <HealthCard
              floating
              appName={t("common.appName")}
              name={t("landing.samplePatientName")}
              roleLabel={t("roles.patient")}
              fileNumber={SAMPLE_FILE_NUMBER}
              fileLabel={t("profile.idCard")}
              bloodGroup="O+"
              bloodGroupLabel={t("profile.bloodGroup")}
              qrValue={SAMPLE_FILE_NUMBER}
              cardIssued
              pendingLabel={t("profile.cardPending")}
              hint={t("landing.sampleHint")}
            />
          </div>
        </section>

        {/* Lead feature: private by default, with a real access-request row */}
        <section aria-labelledby="lead-heading" className="grid items-center gap-10 border-t py-16 lg:grid-cols-2 lg:py-20">
          <div>
            <h2 id="lead-heading" className="text-2xl font-medium leading-8">{t("landing.leadTitle")}</h2>
            <p className="mt-4 max-w-[48ch] text-base leading-6 text-body">{t("landing.leadBody")}</p>
          </div>
          <div className="mx-auto w-full max-w-[440px] lg:mx-0 lg:justify-self-end">
            <div
              role="img"
              aria-label={t("landing.requestMockLabel")}
              className="rounded-card border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium leading-4 text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                  {t("landing.accessRequestLabel")}
                </span>
                <span className="text-xs leading-4 text-muted-foreground">{t("landing.requestedAt")}</span>
              </div>
              <div className="mt-3 rounded-control border bg-background p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary/10 text-primary">
                    <UserCheck className="size-4" strokeWidth={1.5} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-5">{t("landing.sampleDoctorName")}</p>
                    <p className="mt-1 text-xs leading-4 text-muted-foreground">{t("landing.sampleDoctorMeta")}</p>
                    <p className="mt-2 text-sm leading-5 text-body">{t("landing.requestText")}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-end gap-2 border-t pt-3" aria-hidden>
                  <span className="inline-flex h-8 items-center gap-2 rounded-control border px-3 text-sm font-medium text-foreground">
                    <X className="size-4" strokeWidth={1.5} /> {t("requests.deny")}
                  </span>
                  <span className="inline-flex h-8 items-center gap-2 rounded-control bg-primary px-3 text-sm font-medium text-primary-foreground">
                    <Check className="size-4" strokeWidth={1.5} /> {t("requests.approve")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Everything else as a ruled list */}
        <section aria-labelledby="features-heading" className="border-t py-16 lg:py-20">
          <h2 id="features-heading" className="text-2xl font-medium leading-8">{t("landing.featuresTitle")}</h2>
          <ul className="mt-8 grid gap-x-12 border-t sm:grid-cols-2">
            {list.map((f) => (
              <li key={f.title} className="flex items-start gap-3 border-b py-4">
                <f.icon className="mt-1 size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                <div>
                  <h3 className="text-base font-medium leading-6">{f.title}</h3>
                  <p className="mt-1 text-sm leading-5 text-body">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border bg-card p-5">
              <div className="flex items-center gap-2">
                <UserRound className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                <h3 className="text-base font-medium leading-6">{t("landing.f1t")}</h3>
              </div>
              <p className="mt-2 text-sm leading-5 text-body">{t("landing.f1d")}</p>
            </div>
            <div className="rounded-card border bg-card p-5">
              <div className="flex items-center gap-2">
                <Stethoscope className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                <h3 className="text-base font-medium leading-6">{t("landing.f2t")}</h3>
              </div>
              <p className="mt-2 text-sm leading-5 text-body">{t("landing.f2d")}</p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-heading" className="border-t py-16 lg:py-20">
          <h2 id="how-heading" className="text-2xl font-medium leading-8">{t("landing.howTitle")}</h2>
          <ol className="mt-8 grid sm:grid-cols-3">
            {steps.map((s, i) => (
              <li
                key={s.n}
                className={`py-6 ${
                  i === 0 ? "pt-0 sm:pt-6 sm:pe-6" : "border-t sm:border-t-0 sm:border-s sm:ps-6"
                }`}
              >
                <span className="font-mono text-sm leading-5 tabular-nums text-muted-foreground">{s.n}</span>
                <h3 className="mt-3 text-base font-medium leading-6">{s.title}</h3>
                <p className="mt-1 text-sm leading-5 text-body">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Closing */}
        <section className="border-t py-16 lg:py-20">
          <div className="flex flex-col gap-6 rounded-panel border bg-card p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-2xl font-medium leading-8">{t("landing.closingTitle")}</h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate("/register")}>
                {t("landing.ctaCreate")} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Button>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`inline-flex h-10 items-center rounded-control px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent ${FOCUS_RING}`}
              >
                {t("landing.signIn")}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-muted-foreground lg:px-8">
          <span>{t("common.appName")}</span>
          <nav aria-label={t("nav.footerNav")} className="flex items-center gap-1">
            <button type="button" onClick={() => navigate("/login")} className={quietLink}>
              {t("landing.signIn")}
            </button>
            <button type="button" onClick={() => navigate("/register")} className={quietLink}>
              {t("landing.navCreate")}
            </button>
            {languageSwitch}
          </nav>
        </div>
      </footer>
    </div>
  );
}
