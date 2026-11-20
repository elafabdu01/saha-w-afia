"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Lang = "en" | "ar";

interface I18nState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
}

/** UI language store. Arabic switches the whole app to RTL layout. */
export const useI18nStore = create<I18nState>()(
  persist(
    (set, get) => ({
      lang: "en",
      setLang: (lang) => set({ lang }),
      toggle: () => set({ lang: get().lang === "en" ? "ar" : "en" }),
    }),
    {
      name: "hb-lang",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
