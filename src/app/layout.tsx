import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Health & Beyond — Your health, beyond the clinic visit",
  description:
    "Track medical records, find doctors and health events near you across Sudan, and follow your vaccinations — all in one secure place, in Arabic and English.",
  applicationName: "Health & Beyond",
  keywords: [
    "health records", "Sudan", "medical records", "vaccination tracker",
    "find doctors", "patient platform", "صحة", "السودان", "سجلات طبية",
  ],
  icons: { icon: "/health-beyond.svg" },
  openGraph: {
    title: "Health & Beyond",
    description:
      "Your health file, always with you: records, vaccinations, nearby doctors and health events across Sudan — private by default, in Arabic and English.",
    type: "website",
    siteName: "Health & Beyond",
    locale: "en",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Health & Beyond" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Health & Beyond",
    description:
      "Track medical records, vaccinations and nearby doctors across Sudan — private by default.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
