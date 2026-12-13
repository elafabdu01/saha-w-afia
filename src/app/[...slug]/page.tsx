import { redirect } from "next/navigation";

type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * The whole app is a hash-routed SPA served from "/" (see src/core/router).
 * Path deep links like /login or /dashboard have no Next.js page and would 404,
 * so send them to their hash equivalents (#/login, #/dashboard) instead.
 */
export default async function PathToHashRedirect({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;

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
