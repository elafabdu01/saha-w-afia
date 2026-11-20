"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  FolderLock,
  HeartPulse,
  Languages,
  MapPinned,
  QrCode,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Syringe,
  User,
  Megaphone,
} from "lucide-react";
import { MotionConfig, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAppRouter } from "@/core/router";
import { useI18n } from "@/core/i18n";
import { CountUp } from "@/shared/components/CountUp";

/** Live public totals; used as instant fallback if the fetch has not landed yet. */
const FALLBACK_STATS = { patients: 130, records: 272, vaccinations: 875, states: 15 };

type PublicStats = typeof FALLBACK_STATS;

/** Full-bleed marketing page for signed-out visitors (route "/", fullBleed). */
export default function LandingPage() {
  const { navigate } = useAppRouter();
  const { t, lang, setLang } = useI18n();
  const [statsData, setStats] = useState<PublicStats>(FALLBACK_STATS);

  useEffect(() => {
    let alive = true;
    fetch("/api/stats/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const data = body?.data as PublicStats | undefined;
        if (alive && data) setStats(data);
      })
      .catch(() => {
        /* keep fallback numbers */
      });
    return () => {
      alive = false;
    };
  }, []);

  const stats = [
    { value: statsData.patients, suffix: "+", label: t("landing.statPatients") },
    { value: statsData.records, suffix: "+", label: t("landing.statRecords") },
    { value: statsData.vaccinations, suffix: "", label: t("landing.statVaccines") },
    { value: statsData.states, suffix: "", label: t("landing.statStates") },
  ];

  const features = [
    { icon: User, title: t("landing.f1t"), body: t("landing.f1d") },
    { icon: Stethoscope, title: t("landing.f2t"), body: t("landing.f2d") },
    { icon: ShieldCheck, title: t("landing.f3t"), body: t("landing.f3d") },
    { icon: MapPinned, title: t("landing.f4t"), body: t("landing.f4d") },
    { icon: Syringe, title: t("landing.f5t"), body: t("landing.f5d") },
    { icon: Megaphone, title: t("landing.f6t"), body: t("landing.f6d") },
  ];

  const steps = [
    { n: 1, title: t("landing.how1t"), body: t("landing.how1d") },
    { n: 2, title: t("landing.how2t"), body: t("landing.how2d") },
    { n: 3, title: t("landing.how3t"), body: t("landing.how3d") },
  ];

  const trustSteps = [
    { icon: ScanLine, title: t("landing.trust1t"), body: t("landing.trust1d") },
    { icon: BellRing, title: t("landing.trust2t"), body: t("landing.trust2d") },
    { icon: CheckCircle2, title: t("landing.trust3t"), body: t("landing.trust3d") },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className="bg-brand-gradient relative min-h-svh overflow-hidden text-white">
      {/* decorative glow layers */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-24 start-1/4 size-[420px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 end-0 size-[520px] rounded-full bg-black/10 blur-3xl" />
        <div className="absolute top-1/3 end-1/4 size-[260px] rounded-full bg-white/5 blur-2xl" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <HeartPulse className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold">{t("common.appName")}</span>
        </div>
        <div className="flex items-center gap-2">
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
          <Button
            variant="ghost"
            className="text-white hover:bg-white/10 hover:text-white"
            onClick={() => navigate("/login")}
          >
            {t("landing.signIn")}
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        {/* Hero */}
        <section className="pt-14 text-center sm:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide backdrop-blur">
              <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden />
              {t("landing.badge")}
            </p>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-tight text-balance sm:text-5xl">
              {t("landing.headline")}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-white/85 sm:text-lg">
              {t("landing.sub")}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                className="w-full bg-white text-[#5b21b6] shadow-lg hover:bg-white/90 sm:w-auto"
                onClick={() => navigate("/register")}
              >
                {t("landing.ctaCreate")}{" "}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full border-white/40 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto"
                onClick={() => navigate("/login")}
              >
                {t("landing.ctaHave")}
              </Button>
            </div>
          </motion.div>

          {/* stats strip */}
          <motion.dl
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/15 bg-white/10 px-4 py-5 backdrop-blur"
              >
                <dt className="order-2 mt-1 block text-xs text-white/80">{s.label}</dt>
                <dd className="order-1 text-2xl font-semibold tabular-nums sm:text-3xl">
                  <CountUp value={s.value} />
                  {s.suffix}
                </dd>
              </div>
            ))}
          </motion.dl>
        </section>

        {/* Features */}
        <section className="mt-24" aria-labelledby="features-heading">
          <div className="text-center">
            <h2 id="features-heading" className="text-2xl font-semibold sm:text-3xl">
              {t("landing.featuresTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">{t("landing.featuresSub")}</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 text-start sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur transition-colors hover:bg-white/10"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 transition-transform group-hover:scale-105">
                  <f.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{f.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mt-24" aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-center text-2xl font-semibold sm:text-3xl">
            {t("landing.howTitle")}
          </h2>
          <ol className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
            {steps.map((s, i) => (
              <motion.li
                key={s.n}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative rounded-2xl border border-white/15 bg-white/5 p-5"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-semibold tabular-nums">
                  {s.n}
                </span>
                <h3 className="mt-3 text-sm font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{s.body}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* Trust / privacy */}
        <section className="mt-24" aria-labelledby="trust-heading">
          <div className="text-center">
            <h2 id="trust-heading" className="text-2xl font-semibold sm:text-3xl">
              {t("landing.trustTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">{t("landing.trustSub")}</p>
          </div>
          <ol className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
            {trustSteps.map((s, i) => (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative rounded-2xl border border-white/15 bg-white/5 p-5 text-start"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/15">
                  <s.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{s.body}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* CTA band */}
        <section className="mt-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl border border-white/20 bg-white/10 p-8 text-center backdrop-blur sm:p-12"
          >
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white/15">
              <QrCode className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl font-semibold text-balance sm:text-3xl">
              {t("landing.ctaTitle")}
            </h2>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                className="w-full bg-white text-[#5b21b6] shadow-lg hover:bg-white/90 sm:w-auto"
                onClick={() => navigate("/register")}
              >
                {t("landing.ctaCreate")}{" "}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full border-white/40 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto"
                onClick={() => navigate("/login")}
              >
                <FolderLock className="size-4" aria-hidden /> {t("landing.ctaHave")}
              </Button>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/15">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <p className="text-center text-xs text-white/80">
            {t("landing.footerNote")}{" "}
            <button
              type="button"
              className="underline underline-offset-2 hover:text-white"
              onClick={() => navigate("/register")}
            >
              {t("landing.footerLink")}
            </button>{" "}
            {t("landing.footerLink2")}
          </p>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
