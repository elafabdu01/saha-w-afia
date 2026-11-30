import { parseISO } from "date-fns";
import { currentLang } from "@/core/i18n";

/** Western digits in both languages: never let the environment switch to Arabic-Indic numerals. */
function loc(): string {
  return currentLang() === "ar" ? "ar-u-nu-latn" : "en";
}

const cache = new Map<string, Intl.DateTimeFormat>();
function fmt(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${loc()}|${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(loc(), options);
    cache.set(key, f);
  }
  return f;
}

function toDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  try {
    const d = parseISO(iso);
    return Number.isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
}

export function formatDate(iso: string | null | undefined): string {
  const d = toDate(iso);
  return d ? fmt({ day: "numeric", month: "short", year: "numeric" }).format(d) : "—";
}

export function formatDateLong(iso: string | null | undefined): string {
  const d = toDate(iso);
  return d ? fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d) : "—";
}

export function formatDateTimeShort(iso: string | null | undefined): string {
  const d = toDate(iso);
  return d ? `${fmt({ day: "numeric", month: "short" }).format(d)} · ${fmt({ hour: "2-digit", minute: "2-digit", hour12: false }).format(d)}` : "—";
}

export function formatMonthYear(date: Date): string {
  return fmt({ month: "long", year: "numeric" }).format(date);
}

export function formatDayMonth(date: Date): string {
  return fmt({ day: "numeric", month: "long" }).format(date);
}

export function formatDay(date: Date): string {
  return fmt({ day: "numeric" }).format(date);
}

/** Narrow weekday label (one letter) for calendar headers. */
export function weekdayNarrow(date: Date): string {
  return fmt({ weekday: "narrow" }).format(date);
}

/** Today's long date for the dashboard context line. */
export function formatTodayLong(): string {
  return fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

const relCache = new Map<string, Intl.RelativeTimeFormat>();
function rel(): Intl.RelativeTimeFormat {
  let r = relCache.get(loc());
  if (!r) {
    r = new Intl.RelativeTimeFormat(loc(), { numeric: "auto" });
    relCache.set(loc(), r);
  }
  return r;
}

export function timeAgo(iso: string | null | undefined): string {
  const d = toDate(iso);
  if (!d) return "";
  const diff = d.getTime() - Date.now();
  const abs = Math.abs(diff);
  const minutes = Math.round(diff / 60_000);
  if (abs < 60_000) return rel().format(0, "minute");
  if (abs < 3_600_000) return rel().format(minutes, "minute");
  if (abs < 86_400_000) return rel().format(Math.round(diff / 3_600_000), "hour");
  if (abs < 2_592_000_000) return rel().format(Math.round(diff / 86_400_000), "day");
  return rel().format(Math.round(diff / 2_592_000_000), "month");
}

export function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function firstName(name: string): string {
  return name.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0] ?? name;
}

export function roleLabel(role: string, lang: "en" | "ar" = currentLang()): string {
  if (lang === "ar") return role === "DOCTOR" ? "طبيب" : "مريض";
  return role === "DOCTOR" ? "Doctor" : "Patient";
}
