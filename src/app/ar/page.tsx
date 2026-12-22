import type { Metadata } from "next";
import { LandingEntry } from "@/features/auth/ui/LandingEntry";

export const metadata: Metadata = {
  title: { absolute: "صحة وعافية | ملفك الصحي معك في كل عيادة" },
  description:
    "سجلك الطبي وتطعيماتك وصلاحيات الأطباء في ملف واحد. يفتحه الطبيب ببطاقة QR الخاصة بك، وبعد موافقتك فقط.",
  alternates: { canonical: "/ar", languages: { en: "/", ar: "/ar", "x-default": "/" } },
  openGraph: {
    title: "ملفك الصحي معك في كل عيادة",
    description: "السجلات والتطعيمات وأقرب الأطباء في السودان. خصوصية افتراضية، بالعربية والإنجليزية.",
    type: "website",
    siteName: "صحة وعافية",
    url: "/ar",
    locale: "ar_SD",
    alternateLocale: ["en_US"],
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "صحة وعافية" }],
  },
};

export default function ArabicHome() {
  return <LandingEntry lang="ar" />;
}
