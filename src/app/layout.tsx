import type { Metadata, Viewport } from "next";
import { redHatText, instrumentSans, sourceCodePro, plexArabic } from "@/fonts/plex";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Saha w Afia — Your health record, with you at every clinic",
  description:
    "Keep your medical history, vaccinations and doctor access in one file. A doctor opens it with your QR card, and only after you approve — in Arabic and English.",
  applicationName: "Saha w Afia",
  keywords: [
    "health records", "Sudan", "medical records", "vaccination tracker",
    "find doctors", "patient platform", "صحة", "السودان", "سجلات طبية",
  ],
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Saha w Afia",
    description:
      "Your health record, with you at every clinic: records, vaccinations, nearby doctors across Sudan — private by default, in Arabic and English.",
    type: "website",
    siteName: "Saha w Afia",
    locale: "en",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Saha w Afia" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saha w Afia",
    description:
      "Records, vaccinations and nearby doctors across Sudan — private by default.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FCF9F2" },
    { media: "(prefers-color-scheme: dark)", color: "#131410" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        {/* Apply the saved UI language before first paint so Arabic visitors do not
            see an English left-to-right flash while the store hydrates. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var s=JSON.parse(localStorage.getItem("hb-lang")||"null");if(s&&s.state&&s.state.lang==="ar"){var d=document.documentElement;d.lang="ar";d.dir="rtl";}}catch(e){}})();',
          }}
        />
      </head>
      <body
        className={`${redHatText.variable} ${instrumentSans.variable} ${sourceCodePro.variable} ${plexArabic.variable} antialiased bg-background text-foreground`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
