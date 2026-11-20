"use client";

import { useCallback } from "react";
import { en } from "./en";
import { ar } from "./ar";
import { useI18nStore, type Lang } from "./store";
import { ApiError } from "@/core/errors/api-error";

export type { Lang };
export { useI18nStore };

export const DICTS: Record<Lang, typeof en> = { en, ar };

/** Resolve "a.b.c" inside a dictionary object. */
function lookup(dict: unknown, path: string): string | undefined {
  let node: unknown = dict;
  for (const key of path.split(".")) {
    if (node && typeof node === "object" && key in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return typeof node === "string" ? node : undefined;
}

/** Replace {placeholders} with params. */
function fill(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in params ? String(params[k]) : m
  );
}

export type TFn = (path: string, params?: Record<string, string | number>) => string;

/** Raw translate without hook context (callbacks, module scope). */
export function translate(lang: Lang, path: string, params?: Record<string, string | number>): string {
  return fill(lookup(DICTS[lang], path) ?? lookup(en, path) ?? path, params);
}

/**
 * i18n hook: `const { t, lang, dir, setLang, toggle } = useI18n()`.
 * t("records.titlePatient") → translated string with {param} interpolation.
 */
export function useI18n() {
  const lang = useI18nStore((s) => s.lang);
  const setLang = useI18nStore((s) => s.setLang);
  const toggle = useI18nStore((s) => s.toggle);

  const t = useCallback<TFn>(
    (path, params) => translate(lang, path, params),
    [lang]
  );

  return { t, lang, dir: (lang === "ar" ? "rtl" : "ltr") as "rtl" | "ltr", setLang, toggle };
}

/** Translate a known API error code; falls back to the server message. */
export function apiErrorText(err: unknown, t: TFn): string {
  if (err instanceof ApiError) {
    const translated = lookup(DICTS[currentLang()], `errors.${err.code}`);
    if (translated) return translated;
    return err.message;
  }
  return t("errors.UNKNOWN");
}

/** Current language without a hook (client-side only). */
export function currentLang(): Lang {
  return useI18nStore.getState().lang;
}

/** Dictionary accessors for localized name maps (states, cities, diseases…). */
export function useLocalNames() {
  const { t, lang } = useI18n();
  const local = (kind: "states" | "cities" | "diseases", value: string | null | undefined): string => {
    if (!value) return "—";
    const translated = lookup(DICTS[lang], `${kind}.${value}`);
    return translated ?? value;
  };
  const disease = (v: string | null | undefined) => local("diseases", v);
  const state = (v: string | null | undefined) => local("states", v);
  const city = (v: string | null | undefined) => local("cities", v);
  const vaccine = (v: string | null | undefined): string => {
    if (!v) return "—";
    const key = v.toLowerCase();
    return lookup(DICTS[lang], `vax.${key}`) ?? v;
  };
  return { t, lang, disease, state, city, vaccine };
}
