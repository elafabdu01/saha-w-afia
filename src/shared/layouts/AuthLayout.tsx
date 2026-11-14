"use client";

import type { ReactNode } from "react";

/** Full-screen purple-to-blue gradient used by the login screen. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-brand-gradient relative flex min-h-svh flex-col items-center justify-center overflow-hidden p-4">
      <div aria-hidden className="absolute -left-32 -top-32 size-80 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
      <main className="relative z-10 w-full max-w-md">{children}</main>
      <p className="relative z-10 mt-6 text-center text-xs text-white/80">
        Health &amp; Beyond · responsive web edition of the Flutter app
      </p>
    </div>
  );
}
