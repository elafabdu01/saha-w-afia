import localFont from "next/font/local";

/**
 * One typeface family: IBM Plex Sans (+ IBM Plex Sans Arabic for the RTL
 * pages, Plex Mono for patient IDs, blood groups and landing step numbers).
 * All self-hosted under the OFL. The landing skill's approved fonts (Geist,
 * Manrope, Poppins) carry no Arabic glyphs, so Plex stays — a documented
 * exception, not an oversight.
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
