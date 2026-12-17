"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Bell,
  Check,
  FolderOpen,
  History,
  IdCard,
  Languages,
  Lock,
  Menu,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Syringe,
  UserCheck,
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
const SAMPLE_FILE_NUMBER_2 = "249114082391";

/** One focus treatment for the page's quiet, non-shadcn controls. */
const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Smooth-scroll to a section id — anchors would fight the hash router. */
const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

/** Consent-demo states for the interactive preview card. */
type ConsentState = "pending" | "granted" | "denied";

/** Marketing page for signed-out visitors (route "/", fullBleed). */
export default function LandingPage() {
  const { navigate } = useAppRouter();
  const { t, lang, setLang } = useI18n();
  const [consent, setConsent] = useState<ConsentState>("pending");

  const languageSwitch = (
    <button
      type="button"
      onClick={() => setLang(lang === "en" ? "ar" : "en")}
      className={`inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-ring ${FOCUS_RING}`}
    >
      <Languages className="size-4 text-primary" strokeWidth={1.5} aria-hidden />
      <span>{lang === "en" ? "EN / عربي" : "عربي / EN"}</span>
    </button>
  );

  const navLinks: Array<{ id: string; label: string }> = [
    { id: "patients", label: t("landing.navPatients") },
    { id: "doctors", label: t("landing.navDoctors") },
    { id: "consent", label: t("landing.navConsent") },
    { id: "extras", label: t("landing.navCampaigns") },
  ];

  const trustSignals: Array<{ icon: LucideIcon; label: string }> = [
    { icon: IdCard, label: t("landing.trustId") },
    { icon: ShieldCheck, label: t("landing.trustConsent") },
    { icon: Languages, label: t("landing.trustBilingual") },
  ];

  const timeline = [
    { left: t("landing.tl1l"), date: t("landing.tl1d") },
    { left: t("landing.tl2l"), date: t("landing.tl2d") },
    { left: t("landing.tl3l"), date: t("landing.tl3d") },
  ];

  const consentBullets: Array<{ icon: LucideIcon; label: string }> = [
    { icon: Bell, label: t("landing.consentB1") },
    { icon: UserCheck, label: t("landing.consentB2") },
    { icon: History, label: t("landing.consentB3") },
  ];

  const extras: Array<{ icon: LucideIcon; title: string; body: string }> = [
    { icon: Syringe, title: t("landing.campaignsTitle"), body: t("landing.campaignsBody") },
    { icon: Stethoscope, title: t("landing.directoryTitle"), body: t("landing.directoryBody") },
    { icon: Languages, title: t("landing.bilingualTitle"), body: t("landing.bilingualBody") },
  ];

  const badgeClass =
    consent === "granted"
      ? "bg-success-container text-on-success-container"
      : consent === "denied"
        ? "bg-danger-container text-on-danger-container"
        : "bg-secondary-container text-on-secondary-container";
  const badgeText =
    consent === "granted"
      ? t("landing.consentGranted")
      : consent === "denied"
        ? t("landing.consentDenied")
        : t("landing.consentPending");

  return (
    <div className="theme-paper min-h-svh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {t("nav.skipToContent")}
      </a>

      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-4 px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={`flex shrink-0 items-center gap-2 rounded-control ${FOCUS_RING}`}
            aria-label={t("common.appName")}
          >
            <BrandMark
              name={t("common.appName")}
              glyphClassName="size-6"
              className="[&_p]:text-base [&_p]:leading-6"
            />
            <span className="hidden text-sm text-muted-foreground sm:inline" dir="rtl" lang="ar">
              صحة وعافية
            </span>
          </button>

          <nav aria-label={t("nav.primaryNav")} className="hidden items-center gap-6 md:flex">
            {navLinks.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => scrollTo(l.id)}
                className={`text-sm text-muted-foreground transition-colors hover:text-primary ${FOCUS_RING}`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {languageSwitch}
            <Button className="hidden sm:inline-flex" onClick={() => navigate("/register")}>
              {t("landing.ctaCreate")}
            </Button>
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t("nav.openNav")}>
                  <Menu className="size-[18px]" strokeWidth={1.5} aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {navLinks.map((l) => (
                  <DropdownMenuItem key={l.id} onClick={() => scrollTo(l.id)}>
                    {l.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem onClick={() => navigate("/login")}>
                  {t("landing.signIn")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLang(lang === "en" ? "ar" : "en")}>
                  <span>{lang === "en" ? "العربية" : "English"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="w-full focus:outline-none">
        {/* Hero */}
        <section className="mx-auto w-full max-w-6xl px-6 py-16 md:py-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="enter-rise flex flex-col gap-5 lg:col-span-7">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-medium text-primary" dir="rtl" lang="ar">
                  صحة وعافية
                </span>
                <span aria-hidden>·</span>
                <span>{t("landing.kickerTagline")}</span>
              </p>

              <h1 className="font-display text-[32px] font-normal leading-[38px] tracking-tight text-balance md:text-[48px] md:leading-[56px]">
                {t("landing.headline")}
              </h1>

              <p className="max-w-prose text-pretty text-lg leading-7 text-body">
                {t("landing.sub")}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button size="lg" onClick={() => navigate("/register")}>
                  {t("landing.ctaCreate")} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => scrollTo("doctors")}
                >
                  {t("landing.ctaDoctors")}
                </Button>
              </div>

              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-muted-foreground">
                {trustSignals.map((s) => (
                  <li key={s.label} className="flex items-center gap-2 text-sm">
                    <s.icon className="size-4 text-primary" strokeWidth={1.5} aria-hidden />
                    {s.label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Patient digital ID & QR card */}
            <div className="enter-rise enter-rise-delay mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0 lg:justify-self-end">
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
                hint={t("landing.cardScanHint")}
              />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  {t("landing.tagConditions")}
                </span>
                <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
                  {t("landing.tagVaccinations")}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Patients & doctors */}
        <section id="patients" className="scroll-mt-20 border-y bg-muted py-16 md:py-20">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 lg:px-8">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="font-display text-[26px] font-medium leading-8 text-balance md:text-[36px] md:leading-[44px]">
                {t("landing.connectedTitle")}
              </h2>
              <p className="text-pretty text-lg leading-7 text-body">{t("landing.connectedBody")}</p>
            </div>

            <div id="doctors" className="grid scroll-mt-20 items-stretch gap-6 lg:grid-cols-2">
              {/* Patient card */}
              <article className="flex h-full flex-col justify-between gap-6 rounded-card border bg-card p-6 shadow-card md:p-8">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="size-6 text-primary" strokeWidth={1.5} aria-hidden />
                    <h3 className="font-display text-2xl font-medium leading-8">
                      {t("landing.forPatientsTitle")}
                    </h3>
                  </div>
                  <p className="text-pretty text-[15px] leading-6 text-body">
                    {t("landing.forPatientsBody")}
                  </p>

                  <div className="flex flex-col gap-3 rounded-card border bg-muted p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-semibold">{t("landing.recentHistoryTitle")}</span>
                      <span className="font-mono text-sm font-medium tabular-nums text-primary">
                        ID {SAMPLE_FILE_NUMBER}
                      </span>
                    </div>
                    <ul className="flex flex-col gap-3 border-t pt-3">
                      {timeline.map((row) => (
                        <li key={row.left} className="flex items-center justify-between gap-4">
                          <span className="text-[15px]">{row.left}</span>
                          <span className="tabular-nums text-sm text-muted-foreground">{row.date}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Check className="size-4" strokeWidth={1.5} aria-hidden />
                  {t("landing.retrievable")}
                </p>
              </article>

              {/* Doctor card */}
              <article className="flex h-full flex-col justify-between gap-6 rounded-card border bg-card p-6 shadow-card md:p-8">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="size-6 text-primary" strokeWidth={1.5} aria-hidden />
                      <h3 className="font-display text-2xl font-medium leading-8">
                        {t("landing.forDoctorsTitle")}
                      </h3>
                    </div>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold tabular-nums text-on-secondary-container">
                      {t("landing.patientsBadge")}
                    </span>
                  </div>
                  <p className="text-pretty text-[15px] leading-6 text-body">
                    {t("landing.forDoctorsBody")}
                  </p>

                  <div className="flex flex-col gap-3 rounded-card border bg-muted p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-semibold">{t("landing.rosterTitle")}</span>
                      <span className="text-xs font-semibold text-primary">
                        {t("landing.rosterKhartoum")}
                      </span>
                    </div>
                    <ul className="flex flex-col gap-3 border-t pt-3">
                      <li className="flex items-center justify-between gap-4">
                        <div className="flex min-w-0 flex-col">
                          <span className="text-[15px]">{t("landing.samplePatientName")}</span>
                          <span className="font-mono text-sm tabular-nums text-muted-foreground">
                            {SAMPLE_FILE_NUMBER} · O+
                          </span>
                        </div>
                        <span className="rounded-full bg-success-container px-2.5 py-1 text-xs font-medium text-on-success-container">
                          {t("landing.accessGranted")}
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-4">
                        <div className="flex min-w-0 flex-col">
                          <span className="text-[15px]">{t("landing.samplePatient2Name")}</span>
                          <span className="font-mono text-sm tabular-nums text-muted-foreground">
                            {SAMPLE_FILE_NUMBER_2} · A+
                          </span>
                        </div>
                        <span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-medium text-on-secondary-container">
                          {t("landing.pendingConsent")}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <QrCode className="size-4" strokeWidth={1.5} aria-hidden />
                  {t("landing.qrFooter")}
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Consent built-in */}
        <section id="consent" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                <Lock className="size-5" strokeWidth={1.5} aria-hidden />
                {t("landing.consentLabel")}
              </p>
              <h2 className="font-display text-[26px] font-medium leading-8 text-balance md:text-[36px] md:leading-[44px]">
                {t("landing.consentTitle")}
              </h2>
              <p className="max-w-prose text-pretty text-lg leading-7 text-body">
                {t("landing.consentBody")}
              </p>
              <ul className="flex flex-col gap-3 pt-1">
                {consentBullets.map((b) => (
                  <li key={b.label} className="flex items-center gap-3 text-[15px]">
                    <b.icon className="size-4 shrink-0 text-primary" strokeWidth={1.5} aria-hidden />
                    {b.label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive consent request preview */}
            <div className="flex justify-center lg:col-span-6 lg:justify-end">
              <article className="flex w-full max-w-md flex-col gap-4 rounded-card border bg-card p-6 shadow-card md:p-8">
                <header className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-primary">
                      {t("landing.consentCardLabel")}
                    </span>
                    <h3 className="font-display text-xl font-semibold leading-7">
                      {t("landing.consentCardTitle")}
                    </h3>
                    <p className="text-sm text-muted-foreground">{t("landing.consentCardMeta")}</p>
                  </div>
                  <span
                    role="status"
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ${badgeClass}`}
                  >
                    {badgeText}
                  </span>
                </header>

                <div className="rounded-card border bg-muted p-4">
                  <p className="text-[15px] leading-6 text-body">{t("landing.consentCardBody")}</p>
                </div>

                <footer className="flex flex-wrap items-center gap-2 pt-1">
                  {consent === "pending" ? (
                    <>
                      <Button onClick={() => setConsent("granted")}>
                        <Check className="size-4" strokeWidth={1.5} aria-hidden />
                        {t("requests.approve")}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setConsent("denied")}
                        className="border-input hover:bg-danger-container hover:text-on-danger-container"
                      >
                        <X className="size-4" strokeWidth={1.5} aria-hidden />
                        {t("requests.deny")}
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" onClick={() => setConsent("pending")}>
                      <History className="size-4" strokeWidth={1.5} aria-hidden />
                      {t("landing.consentTryAgain")}
                    </Button>
                  )}
                </footer>
              </article>
            </div>
          </div>
        </section>

        {/* Extras */}
        <section id="extras" className="scroll-mt-20 border-t bg-muted py-16 md:py-20">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 lg:px-8">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className="font-display text-[26px] font-medium leading-8 text-balance md:text-[36px] md:leading-[44px]">
                {t("landing.extrasTitle")}
              </h2>
              <p className="text-pretty text-lg leading-7 text-body">{t("landing.extrasBody")}</p>
            </div>

            <div className="grid items-stretch gap-6 md:grid-cols-3">
              {extras.map((x) => (
                <article
                  key={x.title}
                  className="flex h-full flex-col gap-3 rounded-card border bg-card p-6"
                >
                  <x.icon className="size-6 text-primary" strokeWidth={1.5} aria-hidden />
                  <h3 className="font-display text-xl font-semibold leading-7">{x.title}</h3>
                  <p className="text-pretty text-[15px] leading-6 text-body">{x.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-16 text-center md:py-20 lg:px-8">
          <h2 className="font-display text-[26px] font-medium leading-8 text-balance md:text-[36px] md:leading-[44px]">
            {t("landing.closingTitle")}
          </h2>
          <p className="max-w-xl text-pretty text-lg leading-7 text-body">
            {t("landing.closingBody")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={() => navigate("/register")}>
              {t("landing.ctaCreate")} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/register")}>
              {t("landing.closingClinic")}
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-6 px-6 text-sm text-muted-foreground lg:px-8">
          <div className="flex items-center gap-2">
            <BrandMark name={t("common.appName")} glyphClassName="size-4" />
          </div>
          <nav aria-label={t("nav.footerNav")} className="flex flex-wrap items-center gap-4">
            {navLinks.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => scrollTo(l.id)}
                className={`transition-colors hover:text-primary ${FOCUS_RING}`}
              >
                {l.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className={`transition-colors hover:text-primary ${FOCUS_RING}`}
            >
              {t("landing.signIn")}
            </button>
          </nav>
          <p>{t("landing.copyright")}</p>
        </div>
      </footer>
    </div>
  );
}
