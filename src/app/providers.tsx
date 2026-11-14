"use client";

import { useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/core/store/auth";

/**
 * Clears the server-cache layer whenever the signed-in user changes, so a
 * new session can never be served the previous user's cached data.
 */
function AuthCacheSync() {
  const qc = useQueryClient();
  useEffect(
    () =>
      useAuthStore.subscribe((state, prev) => {
        if ((state.user?.id ?? null) !== (prev.user?.id ?? null)) {
          qc.clear();
        }
      }),
    [qc]
  );
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
            refetchOnWindowFocus: true,
          },
        },
      })
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={client}>
        <AuthCacheSync />
        {children}
        <Toaster richColors position="top-right" closeButton />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
