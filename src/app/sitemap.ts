import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://saha-w-afia.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/ar", "/privacy", "/terms"].map((p) => ({ url: `${SITE}${p}` }));
}
