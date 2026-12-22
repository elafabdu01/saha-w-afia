import { notFound, redirect } from "next/navigation";

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * The signed-in app is a hash-routed SPA served from "/" (see src/core/router).
 * Path deep links to KNOWN app sections (/login, /dashboard, …) have no Next.js
 * page and would 404, so send them to their hash equivalents (#/login, …).
 * Anything else is genuinely unknown and gets the real 404 page.
 */
const APP_SEGMENTS = new Set([
  "login",
  "register",
  "dashboard",
  "records",
  "scan",
  "campaigns",
  "doctors",
  "notifications",
  "events",
  "profile",
]);

export default async function PathToHashRedirect({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;

  const first = slug[0] ?? "";
  if (!APP_SEGMENTS.has(first)) notFound();

  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === "string") {
      qs.set(key, value);
    } else if (Array.isArray(value) && value.length > 0) {
      qs.set(key, value[0]);
    }
  }

  const path = slug.map(encodeURIComponent).join("/");
  redirect(`/#/${path}${qs.size ? `?${qs.toString()}` : ""}`);
}
