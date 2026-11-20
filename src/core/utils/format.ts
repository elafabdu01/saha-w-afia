import { format, formatDistanceToNow, parseISO } from "date-fns";
import { enUS, arSA } from "date-fns/locale";
import { currentLang } from "@/core/i18n";

function loc() {
  return currentLang() === "ar" ? arSA : enUS;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "d MMM yyyy", { locale: loc() });
  } catch {
    return iso;
  }
}

export function formatDateLong(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "EEEE, d MMMM yyyy", { locale: loc() });
  } catch {
    return iso;
  }
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return currentLang() === "ar"
      ? `منذ ${formatDistanceToNow(parseISO(iso), { locale: arSA })}`
      : `${formatDistanceToNow(parseISO(iso), { locale: enUS })} ago`;
  } catch {
    return iso;
  }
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
