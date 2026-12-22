"use client";

import { useEffect, useMemo } from "react";
import {
  ArrowRight, Check, FileText, MapPinArea, MegaphoneSimple, Syringe, UserCheck, X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { translate, useI18n, type Lang, type TFn } from "@/core/i18n";
import { HealthCard } from "@/shared/components/HealthCard";
import { LandingNav } from "./landing/LandingNav";
import { Reveal } from "./landing/Reveal";
import { TaglineReveal } from "./landing/TaglineReveal";
import { PublicStats } from "./landing/PublicStats";
import { FaqSection, faqJsonLd } from "./landing/FaqSection";
import { LandingFooter } from "./landing/LandingFooter";

/** Fictional sample ID for the hero card (same 12 digit format as real cards). */
const SAMPLE_FILE_NUMBER = "249874672148";

export default function LandingPage({ forceLang }: { forceLang?: Lang }) {
  const store = useI18n();
  const lang: Lang = forceLang ?? store.lang;
  const t = useMemo<TFn>(() => (p, params) => translate(lang, p, params), [lang]);

  // /ar keeps the app language in sync. "/" never overwrites a stored choice.
  useEffect(() => {
    if (forceLang === "ar" && store.lang !== "ar") store.setLang("ar");
  }, [forceLang]); // eslint-disable-line react-hooks/exhaustive-deps

  const benefits = [
    { icon: FileText, title: t("landing.b1t"), body: t("landing.b1d") },
    { icon: Syringe, title: t("landing.b2t"), body: t("landing.b2d") },
    { icon: MapPinArea, title: t("landing.b3t"), body: t("landing.b3d") },
    { icon: MegaphoneSimple, title: t("landing.b4t"), body: t("landing.b4d") },
  ];
  const steps = [1, 2, 3].map((n) => ({
    n: `0${n}`, title: t(`landing.how${n}t`), body: t(`landing.how${n}d`),
  }));

  return (
    <div
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="theme-paper min-h-svh bg-background text-foreground"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(t)) }}
      />
      <a
        href="#main"
        className="button-sm sr-only rounded-control bg-card px-3 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:ring-2 focus:ring-ring"
      >
        {t("nav.skipToContent")}
      </a>

      <LandingNav
        t={t}
        lang={lang}
        onSwitchLang={() => store.setLang(lang === "en" ? "ar" : "en")}
      />

      <main id="main" className="mx-auto w-full max-w-[1200px] px-6 lg:px-8">
        {/* 1. Hero */}
        <section className="grid items-center gap-12 pb-16 pt-24 lg:grid-cols-[minmax(0,680px)_minmax(0,1fr)] lg:pb-24">
          <Reveal>
            <h1 className="heading-4 sm:heading-2 lg:heading-1 max-w-[680px] bg-linear-to-r from-[#000000] to-[#666666] bg-clip-text text-transparent rtl:bg-linear-to-l dark:from-[#FFFFFF] dark:to-[#9B9B9B]">
              <span className="block">{t("landing.headline1")}</span>
              <span className="block">{t("landing.headline2")}</span>
              <span className="block">{t("landing.headline3")}</span>
            </h1>
            <p className="title-2 mt-6 max-w-[680px] text-body text-pretty">{t("landing.sub")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="landing">
                <a href="#/register">
                  {t("landing.ctaCreate")}
                  <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden />
                </a>
              </Button>
              <Button asChild variant="ghost" size="landing">
                <a href="#/login">{t("landing.signIn")}</a>
              </Button>
            </div>
            <p className="caption-2 mt-4 max-w-[680px] text-muted-foreground">{t("landing.proofLine")}</p>
          </Reveal>

          <Reveal delay={0.1} className="w-full max-w-[420px] lg:justify-self-end">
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
              hint={t("profile.scanHint")}
            />
          </Reveal>
        </section>

        {/* 2. Problem to solution, with the approval mock */}
        <section aria-labelledby="lead-heading" className="grid items-center gap-10 border-t py-16 lg:grid-cols-2 lg:py-24">
          <Reveal>
            <h2 id="lead-heading" className="heading-5 md:heading-3">{t("landing.leadTitle")}</h2>
            <p className="body-3 mt-4 max-w-[48ch] text-body">{t("landing.problemBody")}</p>
            <p className="body-3 mt-4 max-w-[48ch] text-body">{t("landing.leadBody")}</p>
          </Reveal>
          {/* outer 16px radius, 8px padding, so the inner row is 8px (nested radius formula) */}
          <Reveal delay={0.1}>
            <div className="rounded-card border bg-card p-2" aria-hidden>
              <div className="flex flex-wrap items-center gap-3 rounded-control border bg-background p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-muted text-muted-foreground">
                  <UserCheck className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="body-5">{t("landing.sampleDoctorName")}</p>
                  <p className="caption-5 mt-1 text-muted-foreground">
                    {t("landing.sampleDoctorMeta")} · {t("landing.requestedAt")}
                  </p>
                  <p className="body-6 mt-1 text-body">{t("landing.requestText")}</p>
                </div>
                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <span className="button-sm inline-flex flex-1 items-center justify-center gap-2 rounded-control border px-3 py-2 sm:flex-none">
                    <X className="size-5" aria-hidden /> {t("requests.deny")}
                  </span>
                  <span className="button-sm inline-flex flex-1 items-center justify-center gap-2 rounded-control bg-primary px-3 py-2 text-primary-foreground sm:flex-none">
                    <Check className="size-5" aria-hidden /> {t("requests.approve")}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 3. Benefits (4, outcome first) */}
        <section aria-labelledby="benefits-heading" className="border-t py-16 lg:py-24">
          <h2 id="benefits-heading" className="heading-5 md:heading-3">{t("landing.benefitsTitle")}</h2>
          <ul className="mt-8 grid gap-x-12 sm:grid-cols-2">
            {benefits.map((b) => (
              <li key={b.title} className="flex items-start gap-3 border-b py-6">
                <b.icon className="mt-1 size-5 shrink-0 text-muted-foreground" aria-hidden />
                <div>
                  <h3 className="title-2">{b.title}</h3>
                  <p className="body-6 mt-1 text-body">{b.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Tagline reveal (mandatory) */}
        <section aria-label={t("landing.tagline")} className="border-t py-24">
          <TaglineReveal text={t("landing.tagline")} />
        </section>

        {/* 5. Patients and doctors: two different messages */}
        <section aria-labelledby="audience-heading" className="border-t py-16 lg:py-24">
          <h2 id="audience-heading" className="heading-5 md:heading-3">{t("landing.audienceTitle")}</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <div className="rounded-card border bg-card p-6">
              <h3 className="title-1">{t("landing.patientsT")}</h3>
              <p className="body-3 mt-2 text-body">{t("landing.patientsD")}</p>
              <Button asChild size="landing" className="mt-6">
                <a href="#/register">{t("landing.ctaCreate")}</a>
              </Button>
            </div>
            <div className="rounded-card border bg-card p-6">
              <h3 className="title-1">{t("landing.doctorsT")}</h3>
              <p className="body-3 mt-2 text-body">{t("landing.doctorsD")}</p>
              {/* TODO: if RegisterPage gains a ?role=doctor default, link to "#/register?role=doctor" */}
              <Button asChild variant="outline" size="landing" className="mt-6">
                <a href="#/register">{t("landing.doctorsCta")}</a>
              </Button>
            </div>
          </div>
        </section>

        {/* 6. How it works */}
        <section aria-labelledby="how-heading" className="border-t py-16 lg:py-24">
          <h2 id="how-heading" className="heading-5 md:heading-3">{t("landing.howTitle")}</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-0">
            {steps.map((s, i) => (
              <li key={s.n} className={i > 0 ? "sm:border-s sm:ps-6" : "sm:pe-6"}>
                <span className="caption-2 font-mono tabular-nums text-muted-foreground">{s.n}</span>
                <h3 className="title-2 mt-3">{s.title}</h3>
                <p className="body-6 mt-1 text-body">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 7. Proof (renders nothing until SHOW_PUBLIC_STATS is true) */}
        <PublicStats t={t} />

        {/* 8. FAQ */}
        <FaqSection t={t} />

        {/* 9. Closing CTA, identical to the hero button */}
        <section className="border-t py-16 lg:py-24">
          <div className="flex flex-col gap-6 rounded-card border bg-card p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="heading-5">{t("landing.closingTitle")}</h2>
              {t("landing.riskLine") ? (
                <p className="caption-2 mt-2 text-muted-foreground">{t("landing.riskLine")}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="landing">
                <a href="#/register">
                  {t("landing.ctaCreate")}
                  <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden />
                </a>
              </Button>
              <Button asChild variant="ghost" size="landing">
                <a href="#/login">{t("landing.signIn")}</a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter t={t} />
    </div>
  );
}
