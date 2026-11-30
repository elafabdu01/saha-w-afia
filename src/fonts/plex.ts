import localFont from "next/font/local";

/**
 * IBM Plex superfamily, self-hosted (OFL 1.1 — see OFL.txt beside the files).
 * Matched x-height and weight across Latin and Arabic; Plex Mono for IDs and
 * figures. No network request at build time.
 */
export const plexSans = localFont({
  src: [
    { path: "./IBMPlexSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./IBMPlexSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "./IBMPlexSans-SemiBold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-sans",
  display: "swap",
});

export const plexArabic = localFont({
  src: [
    { path: "./IBMPlexSansArabic-Regular.woff2", weight: "400", style: "normal" },
    { path: "./IBMPlexSansArabic-Medium.woff2", weight: "500", style: "normal" },
    { path: "./IBMPlexSansArabic-SemiBold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const plexMono = localFont({
  src: [
    { path: "./IBMPlexMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "./IBMPlexMono-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});
