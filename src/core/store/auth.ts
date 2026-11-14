"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Role, SessionUser } from "@/core/model";

interface AuthState {
  user: SessionUser | null;
  token: string | null;
  expiresAt: number | null;
  signIn: (s: { user: SessionUser; token: string; expiresAt: number }) => void;
  signOut: () => void;
  isExpired: () => boolean;
}

/**
 * Session store. The access token lives in memory + sessionStorage (cleared
 * when the tab closes). A production medical app keeps only a short-lived
 * token in memory and rotates it with an HttpOnly refresh cookie served by
 * the platform/BFF.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      expiresAt: null,
      signIn: ({ user, token, expiresAt }) => set({ user, token, expiresAt }),
      signOut: () => set({ user: null, token: null, expiresAt: null }),
      isExpired: () => {
        const { token, expiresAt } = get();
        return Boolean(token) && (expiresAt ?? 0) < Date.now();
      },
    }),
    {
      name: "hb-session",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({ user: s.user, token: s.token, expiresAt: s.expiresAt }),
    }
  )
);

export type { Role, SessionUser };
