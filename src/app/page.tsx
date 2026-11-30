"use client";

import { useSyncExternalStore } from "react";
import { AppRouter } from "@/core/router/AppRouter";
import { BrandGlyph } from "@/shared/components/Brand";

/**
 * The app authenticates against sessionStorage, so the server always renders
 * logged-out HTML. Hydrating straight into a live session would mismatch the
 * server markup (dev overlay: hydration error). Render a static splash until
 * mounted, then hand over to the client router.
 */
export default function Home() {
  // client-only mount flag without a setState-in-effect
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <BrandGlyph className="size-8" />
      </div>
    );
  }

  return <AppRouter />;
}
