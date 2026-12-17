import localFont from "next/font/local";

/**
 * v2 design system type stack (all self-hosted, OFL):
 *   Red Hat Text      — display + section headings (calm geometric)
 *   Instrument Sans   — body, navigation, controls
 *   Source Code Pro   — patient IDs, blood groups, tabular timestamps
 *   IBM Plex Sans Arabic — Arabic UI + brand copy (صحة وعافية)
 * The three Latin families are variable fonts served from one woff2 each.
 */
export const redHatText = localFont({
  src: "./RedHatText.var.woff2",
  weight: "300 700",
  variable: "--font-red-hat-text",
  display: "swap",
});

export const instrumentSans = localFont({
  src: "./InstrumentSans.var.woff2",
  weight: "400 700",
  variable: "--font-instrument-sans",
  display: "swap",
});

export const sourceCodePro = localFont({
  src: "./SourceCodePro-500.woff2",
  weight: "400 700",
  variable: "--font-source-code-pro",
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
