"use client";

import {
  ArrowRight,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppRouter } from "@/core/router";

/** Full-bleed marketing page for signed-out visitors (route "/", fullBleed). */
export default function LandingPage() {
  const { navigate } = useAppRouter();
  return (
    <div className="bg-brand-gradient min-h-svh text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <HeartPulse className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold">Health &amp; Beyond</span>
        </div>
        <Button
          variant="ghost"
          className="text-white hover:bg-white/10 hover:text-white"
          onClick={() => navigate("/login")}
        >
          Sign in
        </Button>
      </header>

      <main className="mx-auto max-w-3xl px-6 pt-16 pb-24 text-center">
        <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide">
          Web edition · Sudan
        </p>
        <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-5xl">
          Your health, beyond the clinic visit.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/85">
          Track medical records, find health events near you and stay on top of
          appointments — all in one secure place.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => navigate("/register")}
          >
            Create your account <ArrowRight className="size-4" aria-hidden />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="w-full border-white/40 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto"
            onClick={() => navigate("/login")}
          >
            I already have an account
          </Button>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
          <Feature
            icon={<User className="size-5" aria-hidden />}
            title="For patients"
            body="View your history, blood group and upcoming appointments any time."
          />
          <Feature
            icon={<Stethoscope className="size-5" aria-hidden />}
            title="For doctors"
            body="Add records, scan patient QR cards and browse disease trends by city."
          />
          <Feature
            icon={<ShieldCheck className="size-5" aria-hidden />}
            title="Private by default"
            body="Your data stays on your own device in this demo edition."
          />
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-6 pb-8">
        <p className="mt-auto border-t border-white/15 pt-6 text-center text-xs text-white/70">
          Health &amp; Beyond · responsive web edition of the Flutter app ·{" "}
          <button
            type="button"
            className="underline underline-offset-2 hover:text-white"
            onClick={() => navigate("/register")}
          >
            Create an account
          </button>{" "}
          to get started
        </p>
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
        {icon}
      </span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-white/80">{body}</p>
    </div>
  );
}
