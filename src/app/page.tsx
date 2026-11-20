"use client";

import { useEffect, useState } from "react";
import { HeartPulse } from "lucide-react";
import { AppRouter } from "@/core/router/AppRouter";

/**
 * The app authenticates against sessionStorage, so the server always renders
 * logged-out HTML. Hydrating straight into a live session would mismatch the
 * server markup (dev overlay: hydration error). Render a static splash until
 * mounted, then hand over to the client router.
 */
export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <span className="bg-brand-gradient flex size-14 animate-pulse items-center justify-center rounded-2xl text-white shadow-md">
          <HeartPulse className="size-7" aria-hidden />
        </span>
      </div>
    );
  }

  return <AppRouter />;
}
