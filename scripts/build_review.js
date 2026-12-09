const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Footer, PageNumber, NumberFormat, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, SectionType, TableOfContents,
  PageBreak, TableLayoutType, VerticalAlign,
} = require("docx");
const fs = require("fs");

// ── Palette: MC-1 Medical Blue ──────────────────────────────────────────────
const P = {
  bg: "F5F8FC", primary: "1A5276", accent: "2E86C1",
  cover: { titleColor: "1A5276", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0" },
  table: { headerBg: "2E86C1", headerText: "FFFFFF", accentLine: "1A5276", innerLine: "D0DDE8", surface: "EDF3F8" },
};

const FONT = { ascii: "Times New Roman", eastAsia: "SimHei", hAnsi: "Times New Roman" };
const FONT_H = { ascii: "Arial", eastAsia: "SimHei", hAnsi: "Arial" };

const allNoBorders = {
  top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
  insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
};

// ── Cover helpers (R1 recipe) ───────────────────────────────────────────────
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([..." ,.;:!?-_—–·/\t"]);
  const lines = [];
  let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const last = lines.pop();
    lines[lines.length - 1] += last;
  }
  return lines;
}

function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  const charWidth = (pt) => pt * 20;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt;
  let lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) {
    lines = splitTitleLines(title, charsPerLine(minPt));
    titlePt = minPt;
  }
  return { titlePt, titleLines: lines };
}

function calcCoverSpacing({ titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false, metaLineCount = 0, fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0 }) {
  const SAFETY = 1200;
  const usableHeight = pageHeight - marginTop - marginBottom - SAFETY;
  const titleHeight = titleLineCount * (titlePt * 23 + 200);
  const subtitleHeight = hasSubtitle ? (12 * 23 + 600) : 0;
  const englishLabelHeight = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaHeight = metaLineCount * (10 * 23 + 100);
  const implicitParaHeight = 3 * 300;
  const contentHeight = titleHeight + subtitleHeight + englishLabelHeight + metaHeight + fixedHeight + implicitParaHeight;
  const remainingSpace = usableHeight - contentHeight;
  const safeRemaining = Math.max(remainingSpace, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(safeRemaining * 0.45);
  const rawBottom = Math.floor(safeRemaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  const midSpacing = Math.max(safeRemaining - topSpacing - bottomSpacing, 0);
  return { topSpacing, midSpacing, bottomSpacing };
}

function buildCoverR1(config) {
  const pal = config.palette;
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length,
    fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: pal.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: pal.accent, space: 8 } },
      children: [new TextRun({
        text: config.englishLabel.split("").join("  "),
        size: 18, color: pal.accent, font: { ascii: "Arial", eastAsia: "SimHei" }, characterSpacing: 40,
      })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: pal.cover.titleColor, font: FONT_H })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL }, spacing: { after: 800 },
      children: [new TextRun({ text: config.subtitle, size: 24, color: pal.cover.subtitleColor, font: FONT_H })],
    }));
  }
  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      indent: { left: padL + 200 }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({ text: line, size: 24, color: pal.cover.metaColor, font: FONT_H })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: pal.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerLeft || "", size: 16, color: pal.cover.footerColor, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                                  " }),
      new TextRun({ text: config.footerRight || "", size: 16, color: pal.cover.footerColor, font: { ascii: "Arial" } }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: pal.bg }, borders: allNoBorders,
        children,
      })],
    })],
  })];
}

// ── Body helpers ───────────────────────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    keepNext: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 360, after: 180, line: 312 },
    children: [new TextRun({ text, bold: true, size: 32, color: P.primary, font: FONT_H })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true,
    spacing: { before: 280, after: 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: 28, color: P.primary, font: FONT_H })],
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    keepNext: true,
    spacing: { before: 220, after: 100, line: 312 },
    children: [new TextRun({ text, bold: true, size: 24, color: "1F2933", font: FONT_H })],
  });
}
function p(text) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { after: 140, line: 312 },
    children: [new TextRun({ text, size: 24, color: "000000", font: FONT })],
  });
}
function bullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.LEFT,
    spacing: { after: 80, line: 312 },
    children: [new TextRun({ text, size: 24, color: "000000", font: FONT })],
  });
}
function numbered(text, ref) {
  return new Paragraph({
    numbering: { reference: ref, level: 0 },
    alignment: AlignmentType.LEFT,
    spacing: { after: 100, line: 312 },
    children: [new TextRun({ text, size: 24, color: "000000", font: FONT })],
  });
}
function caption(text) {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 240, after: 100, line: 312 },
    children: [new TextRun({ text, bold: true, size: 21, color: P.primary, font: FONT_H })],
  });
}
function cell(text, widthPct, isHeader = false) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.CENTER,
    shading: isHeader ? { type: ShadingType.CLEAR, fill: P.table.headerBg } : undefined,
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 312 },
      children: [new TextRun({
        text: String(text),
        size: 20,
        bold: isHeader,
        color: isHeader ? "FFFFFF" : "000000",
        font: FONT_H,
      })],
    })],
  });
}
function table(headers, rows, widths) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((t, i) => cell(t, widths[i], true)) }),
      ...rows.map((r) => new TableRow({
        cantSplit: true,
        children: r.map((t, i) => cell(t, widths[i], false)),
      })),
    ],
  });
}

// ── Document content ───────────────────────────────────────────────────────
const body = [];

// 1. Executive Summary
body.push(h1("1. Executive Summary"));
body.push(p("The Saha w Afia landing page is a visually disciplined, credible piece of healthcare design that is not yet ready for production. Its strongest qualities are systemic: a restrained royal-blue palette, consistent 12 px card radii, hairline borders instead of shadows, and a three-font hierarchy that separates editorial voice (DM Sans), reading comfort (Hanken Grotesk) and clinical data (DM Mono). The page reads as one product rather than a collection of sections, which is the hardest thing to fake and the easiest thing to lose."));
body.push(p("The weaknesses are equally systemic, and three of them are blocking. First, keyboard and assistive-technology users are poorly served: focus rings are absent on most controls, neither tab group supports arrow-key navigation, and mobile users lose all four navigation links with no replacement menu. Second, the page is delivered through the Tailwind Play CDN with three unoptimised remote images and no metadata, which is a prototype stack rather than a production one. Third, the page asks for trust it has not yet earned: every statistic is unsourced, there is no privacy, security or regulatory content anywhere on the page, and eleven of the twenty-two links point to the same registration anchor, including links labelled Sign in and Privacy & encryption."));
body.push(p("None of these problems requires a redesign. The visual language and the information architecture are sound. The work is a hardening pass: restore accessible interaction patterns, replace the runtime CSS pipeline, put provenance and compliance content next to the claims, and give each call to action a real destination. On the evidence in this review, the page scores 6 out of 10 overall: strong enough to keep, not strong enough to ship."));
body.push(caption("Table 1. Overall scorecard"));
body.push(table(
  ["Dimension", "Score", "Verdict"],
  [
    ["Visual design and layout", "8 / 10", "Strong and coherent"],
    ["Design-system conformance", "6 / 10", "Partial; several explicit rules broken"],
    ["Copy and content quality", "6 / 10", "Clear voice, unsourced claims"],
    ["Conversion and trust", "5 / 10", "Weak; no proof, no compliance, dead CTAs"],
    ["Accessibility", "4 / 10", "Fails keyboard and focus requirements"],
    ["Responsive behaviour", "7 / 10", "Good, with one overflow defect"],
    ["Technical delivery", "3 / 10", "Prototype stack, not production"],
  ],
  [40, 18, 42]
));

// 2. Scope & Method
body.push(h1("2. Scope and Method"));
body.push(p("This review covers the single static landing page supplied as saha_w_afia_landing_page.html and its accompanying design system, saha_w_afia_design_system.md. It is a heuristic evaluation, not a user study: no interviews, analytics, A/B results or medical-content verification were available, so judgements about persuasion are reasoned from the page rather than measured against behaviour."));
body.push(p("The page was rendered in Chromium at 1440 x 900 and 390 x 844, with additional checks at 320, 360, 768 and 1024 px. Measurements were taken from the live DOM: document height, horizontal overflow, image natural and rendered sizes, font loading state, focus-ring computation, keyboard response and link destinations. Colour contrast was calculated with the WCAG relative-luminance formula against the actual background colours used on the page. The full numeric results appear in Section 5."));
body.push(p("The review does not assess cross-browser rendering beyond Chromium, does not run Lighthouse or throttled-network profiling, and does not verify whether the clinical figures are accurate. Where a claim would require data the page does not provide, this review says so rather than estimating."));

// 3. What Works
body.push(h1("3. What Works"));
body.push(h2("3.1 A visual system that is actually applied"));
body.push(p("Most generated landing pages drift: one section uses 8 px radius, another 16 px, shadows appear from nowhere. This one does not. Card radius is 12 px throughout, buttons are full pills, borders are consistently 1 px outline-variant, and section padding follows a clean 80 px desktop and 48 px mobile rhythm. The result is calm in a way that suits a clinical product, and it matches the design system's promise of flat elevation achieved through tonal surface shifts rather than shadows."));
body.push(h2("3.2 Typography with a job for each face"));
body.push(p("The three-font decision is not decoration. DM Sans carries the display and UI voice, Hanken Grotesk keeps long health copy readable at 16 to 18 px, and DM Mono with tabular figures is reserved for values such as 118/76, 5.4% and 26.4%. Numbers line up, dates feel like records rather than prose, and the page never uses a display face for body text. This is the most professional part of the implementation."));
body.push(h2("3.3 The dual-role model is conceptually right"));
body.push(p("Separating patient and doctor journeys at the top of the page is the correct information architecture for a two-sided health product, and the tab implementation is better than average. Both tab groups use role=tablist and role=tabpanel, set aria-selected correctly, manage tabindex on the tabs, point aria-controls at the right panels, and toggle the hidden attribute so inactive panels leave the accessibility tree. The wiring is sound; only the keyboard behaviour is missing."));
body.push(h2("3.4 The record preview is the best asset on the page"));
body.push(p("The structured medical record card in Section 2 does more persuasive work than any headline. It is specific: a named patient, a record identifier, a blood pressure reading with an interpretation, an HbA1c value, two active prescriptions with a refill date, and a visit history with dates and a named physician. A prospective user can see in five seconds what the product stores and how it will look. The same cannot be said for the hero, which relies on a stock photograph instead."));
body.push(h2("3.5 Copy voice is plain and mostly specific"));
body.push(p("The page avoids jargon, uses sentence case throughout, and favours concrete verbs: store, book, review, download, verify. Section headings describe outcomes rather than features, and the awareness cards commit to a reading time and a named reviewer. This is close to the design system's stated voice, warm but clinically grounded, and it is worth protecting through any redesign."));

// 4. Findings by severity
body.push(h1("4. Findings by Severity"));
body.push(p("Twenty-one issues were identified. They are grouped by the risk they carry for a public healthcare page: critical issues block release, high issues materially damage trust or reach, medium issues are quality debt, and low issues are cleanup. Each finding names the evidence behind it."));

body.push(h2("4.1 Critical — blocks release"));
body.push(h3("C1. Keyboard focus is invisible on most controls"));
body.push(p("The hero primary button, both role tabs, the statistics tabs and the two registration buttons render no focus indicator. Measured on the Register as a patient link after programmatic focus, the computed style is outline-style: none, outline-width: 0 px and box-shadow: none. Only the header logo and the header Get started button define a focus-visible ring. This fails WCAG 2.2 Success Criterion 2.4.7 Focus Visible and makes the page effectively unusable for keyboard-only users, who cannot see where they are."));
body.push(h3("C2. Neither tab group supports arrow keys"));
body.push(p("The ARIA Authoring Practices pattern requires Left and Right Arrow to move focus and selection within a tab list. Dispatching ArrowRight on the patient tab leaves focus on the patient tab and leaves the doctor tab at aria-selected=false. The groups work by mouse only. Because the role switcher is the primary interaction above the fold, this is a functional defect, not a compliance footnote."));
body.push(h3("C3. Mobile navigation disappears without a replacement"));
body.push(p("Below 768 px the four primary navigation links are hidden and the Sign in link is hidden below 640 px, leaving only the logo and a Get started button. There is no hamburger, no disclosure, and no footer navigation until the very bottom of a 6,641 px page. On mobile, four of the five main destinations cannot be reached from the header."));
body.push(h3("C4. The statistics tab list overflows on narrow phones"));
body.push(p("The Cardiovascular, Respiratory and Metabolic pills sit in a non-wrapping inline-flex row 349 px wide. At 390 px the row ends at 373 px and just fits; at 360 px it produces 13 px of horizontal overflow, and at 320 px the document scroll width reaches 373 px against a 320 px viewport, a 53 px sideways scroll. Every viewport narrower than roughly 374 px is affected, which includes iPhone SE and several common Android widths."));
body.push(h3("C5. Tailwind is loaded from the Play CDN"));
body.push(p("The page loads cdn.tailwindcss.com and compiles classes in the browser at runtime. The browser console warns explicitly that this build should not be used in production. The practical consequences are a flash of unstyled content while the script executes, a large blocking script, no hashed CSS cache, and a Content Security Policy that must permit the CDN. A production page should ship precompiled CSS."));

body.push(h2("4.2 High — damages trust, reach or performance"));
body.push(h3("H1. No trust or compliance content anywhere on the page"));
body.push(p("This is a product that asks patients to upload medical records and asks doctors to verify a licence. The page asserts encryption twice, in the record card badge and in the feature copy, but never explains how data is protected, where it is stored, who can access it, or which regulations apply. There is no security section, no privacy summary, no data-residency statement and no clinical-governance note. For a healthcare audience this is the single largest conversion gap on the page."));
body.push(h3("H2. Every statistic is unsourced"));
body.push(p("The page publishes 1,420+ verified physicians, 24,800+ synced records, 26.4% hypertension prevalence, 68.2% lipid screening coverage, 74.9% controlled blood pressure, 11.3% influenza positivity, 14.7% diabetes registry and 184 participating clinics. None carries a source, a date or a method note. The phrase Down 1.8% year-over-year is also ambiguous: it does not say whether the change is 1.8 percentage points or 1.8 per cent relative. Unsourced health statistics are a credibility risk and, in some jurisdictions, a regulatory one."));
body.push(h3("H3. Calls to action are decorative"));
body.push(p("Eleven of the twenty-two links resolve to #register. That includes Sign in, which should lead to authentication, and Privacy & encryption in the footer, which should lead to a policy. The two registration buttons, Create patient account and Verify medical license, are type=button elements with no handler at all. A landing page may reasonably prototype its flows, but the labels promise destinations that do not exist, and the repetition of one anchor eleven times flattens the page's conversion logic."));
body.push(h3("H4. The image pipeline is not production-ready"));
body.push(p("All three photographs are loaded from lh3.googleusercontent.com, a third-party host, and are capped by the URL at 512 px wide. The doctor-collaboration image renders at 534 CSS px, so it is already upscaled on a standard display and roughly doubly undersampled on a retina screen. No image carries width or height attributes, none uses loading=lazy, and there is no srcset or sizes. The layout reserves space through aspect-ratio classes, which limits layout shift, but sharpness, bandwidth and availability all depend on an external host with no fallback."));
body.push(h3("H5. No metadata for search or social sharing"));
body.push(p("The document has a title but no meta description, no Open Graph or Twitter Card tags, no canonical URL, no favicon and no structured data. There is also no theme-color. This is a public marketing page, so these omissions affect click-through from search, the appearance of shared links, and basic brand presentation in a browser tab."));

body.push(h2("4.3 Medium — quality debt"));
body.push(h3("M1. The role choice is asked twice"));
body.push(p("The hero presents a patient/doctor switcher, and the registration band near the bottom presents the same choice again as two cards. The two experiences are also nearly identical: each panel contains one paragraph and two buttons. Repeating the decision adds length without adding information, and the doctor panel does not show anything a physician would recognise as their workspace."));
body.push(h3("M2. The page breaks its own design-system rules"));
body.push(p("The design system states that button labels must be verb-led and outcome-specific and never generic. The header CTA is Get started, the most generic label in the pattern library. The system also requires Patient and Doctor to be used consistently, but the page alternates between doctor, physician and specialists, including the eyebrow patients and physicians, the badge Doctor connections and the button Apply as a physician. Finally, the amber accent that the system reserves for awareness and statistical callouts is never used; the only warm element is a brown tertiary-container badge on Public health index, which reads as a warning rather than a brand accent."));
body.push(h3("M3. The mobile first screen is text only"));
body.push(p("At 390 px the hero image begins roughly 800 px down the page, below the headline, the paragraph, the tabs, the panel and two buttons. The first screen contains no product visual and no proof, only copy and a generic Get started button. For a consumer health product, where reassurance drives conversion, this is a missed opportunity to lead with the record preview or the physician image."));
body.push(h3("M4. Six static badges are marked as live regions"));
body.push(p("Five badges and the hero status dot carry role=status. Live regions are intended for content that changes after load; applied to static labels they cause screen readers to announce text that has not changed, and they add noise to an otherwise clean landmark structure."));
body.push(h3("M5. No skip link"));
body.push(p("The page has proper main, header and footer landmarks, but no skip-to-content link. Keyboard users must tab through the logo, four navigation links and two header actions on every visit before reaching the hero."));
body.push(h3("M6. Generator metadata leaks into the markup"));
body.push(p("The HTML carries more than a hundred data-design-text-token attributes plus data-component-id, data-component-type, data-component-variant and a data-stitch-vh attribute from the authoring tool. These have no runtime function, inflate the document, and make the page read as an export rather than a maintained artefact."));

body.push(h2("4.4 Low — cleanup"));
body.push(p("The page wrapper sets min-h-[1024px], which forces a minimum height on every viewport even when content is short. The role switcher and statistics switcher use inline onclick handlers with global functions, which requires unsafe-inline in a Content Security Policy; addEventListener would be cleaner. The record card is labelled data-component-variant=outlined while its id says card-elevated, a small metadata inconsistency. The footer has no privacy policy, terms or contact link, and its copyright repeats the brand name. Transitions are colour-only and short, so the absence of a prefers-reduced-motion rule is low impact but still worth adding."));

// 5. Measured results
body.push(h1("5. Measured Results"));
body.push(p("The numbers below were read from the rendered document. Contrast ratios use the WCAG relative-luminance formula and are rounded to two decimal places. All text pairings on the page pass WCAG 2.2 Level AA for normal text; the tightest are the badge pairings at 4.56:1 and 4.57:1, which leave almost no margin if the palette is adjusted later."));
body.push(caption("Table 2. Colour contrast of the combinations actually used"));
body.push(table(
  ["Foreground / background", "Ratio", "AA (4.5:1)"],
  [
    ["Body text #191C21 on #FAF9F6", "16.22:1", "Pass"],
    ["Muted text #424752 on #FAF9F6", "8.85:1", "Pass"],
    ["Muted text #424752 on #F2F3FB", "8.42:1", "Pass"],
    ["Link #1565C0 on #FAF9F6", "5.46:1", "Pass"],
    ["White on primary #1565C0", "5.75:1", "Pass"],
    ["Badge text #475C80 on #C0D5FF", "4.57:1", "Pass (tight)"],
    ["Tertiary #FFDFC8 on #9C5300", "4.56:1", "Pass (tight)"],
    ["Success #15803D on #FFFFFF", "5.02:1", "Pass"],
    ["Warning #B45309 on #FFFFFF", "5.02:1", "Pass"],
  ],
  [52, 20, 28]
));
body.push(caption("Table 3. Layout measurements by viewport"));
body.push(table(
  ["Viewport", "Document height", "Horizontal overflow", "Primary navigation"],
  [
    ["1440 x 900", "4,027 px", "None", "Visible"],
    ["1024 x 800", "—", "None", "Visible"],
    ["768 x 800", "—", "None", "Hidden"],
    ["390 x 844", "6,641 px", "None", "Hidden"],
    ["360 x 800", "—", "13 px", "Hidden"],
    ["320 x 800", "—", "53 px", "Hidden"],
  ],
  [24, 24, 26, 26]
));
body.push(p("Two further measurements complete the picture. The page contains one h1, five h2 and six h3 elements in correct order, with no skipped levels. The document loads three images, seven buttons and twenty-two links; eleven of those links share the #register destination."));

// 6. Design system conformance
body.push(h1("6. Design System Conformance"));
body.push(p("The implementation follows the design system closely on tokens and spacing, and loosely on voice. The table below compares the written rules with what the page actually does. The pattern is consistent: structural rules are respected, editorial rules are treated as suggestions."));
body.push(caption("Table 4. Rule-by-rule conformance check"));
body.push(table(
  ["Design-system rule", "Required", "On the page", "Status"],
  [
    ["Brand blue anchors primary CTAs", "#1565C0 on primary actions", "Applied consistently", "Met"],
    ["Warm alabaster canvas", "#FAF9F6 surfaces", "Three of six bands use cool #F2F3FB", "Partial"],
    ["Amber for awareness and statistics", "#D97706 accents", "Never used; brown badge instead", "Not met"],
    ["Verb-led, specific button labels", "No generic Submit or Learn more", "Header CTA reads Get started", "Not met"],
    ["Patient and Doctor terminology", "Consistent role names", "Doctor, physician and specialists mixed", "Not met"],
    ["Monospace tabular figures for data", "DM Mono with tabular-nums", "Applied to values and dates", "Met"],
    ["12 px cards, pill buttons", "rounded-md and rounded-full", "Applied throughout", "Met"],
    ["Flat elevation, hairline borders", "No shadows or blur", "No shadows present", "Met"],
    ["80 px desktop section rhythm", "py-section-lg", "Applied on all six sections", "Met"],
  ],
  [30, 26, 30, 14]
));
body.push(p("The amber omission matters more than it appears. The design system uses amber to signal health awareness and statistical emphasis, which gives the page a second voice for preventative content. Without it, the page is almost entirely blue and white, and the Public health index badge, the only warm element, reads as a warning rather than as a brand accent. Restoring amber on one awareness badge and one statistic would make the system feel intentional rather than incomplete."));

// 7. Content, trust & conversion
body.push(h1("7. Content, Trust and Conversion"));
body.push(p("The copy is well written at sentence level and under-powered at page level. The headline, Your medical records, trusted doctors, and public health data in one place, is a accurate description of the product and a weak argument for it. It lists three nouns and a container; it does not say who the page is for, what changes for them, or why this product rather than a clinic portal. A sharper alternative would lead with the outcome, for example: Every record your doctor needs, ready before your appointment."));
body.push(p("The subheadline is better: a single calm workspace is a genuinely differentiating phrase, and it reflects the visual design. The section copy maintains that register, with concrete verbs and specific objects. The weakness is what is missing rather than what is written. There is no pricing or free-tier explanation beyond one mention of a free patient account, no description of what doctor verification involves, no FAQ addressing the obvious questions about data access, and no social proof beyond two unsourced counts."));
body.push(p("Trust is the binding constraint. A patient deciding whether to upload records wants to know who can see them, how long they are retained, whether they can delete them, and whether the platform meets local health-data rules. A doctor deciding whether to join wants to know how verification works and what the platform costs. The page answers none of these. Adding a compact trust band between the statistics and awareness sections, with three or four factual statements and links to real policies, would do more for conversion than any visual change."));
body.push(p("The calls to action also need a hierarchy. At present the page offers a primary button in the header, two buttons in each hero panel, two in the doctor section, two in the registration band and a text link in the awareness section, all at similar visual weight. One primary action per screen, with secondary actions visually demoted, would make the page easier to scan and easier to measure."));

// 8. Technical delivery
body.push(h1("8. Technical Delivery"));
body.push(p("The page is a single HTML file with no build step, and it behaves like one. Beyond the Tailwind CDN, three technical choices matter for production. The first is the image pipeline described in H4: remote, low-resolution, unoptimised and without dimensions. The second is the script layer: two global functions, switchRole and switchStats, manipulate class lists directly. The logic works, but it duplicates state in both the aria-selected attribute and the CSS classes, so the two can drift. A single source of truth driven by aria-selected, or a small framework component, would remove the risk."));
body.push(p("The third is the hand-maintained Tailwind configuration. The entire design token set, roughly seventy colour values plus type and spacing scales, is copied from the design system into an inline script. Any future change to the system must be made twice, and nothing enforces synchronisation. The configuration also includes a complete dark palette that the page never uses: there is no dark-class toggle and no dark: variant anywhere in the markup. That is dead weight in the critical path and a promise the page does not keep."));
body.push(p("None of these issues is visible in a screenshot, which is why they tend to survive design review. They determine how fast the page loads, how it behaves under a strict content security policy, and how confidently it can be maintained. For a health product, where a broken image or a failed stylesheet is a trust event, they belong in the definition of done."));

// 9. Action plan
body.push(h1("9. Action Plan"));
body.push(p("The plan below sequences the work by risk. The P0 items are release blockers and should be completed before the page is linked from any campaign. P1 items close the trust and performance gap. P2 items are polish and can be folded into the next design iteration. Effort estimates are for a single front-end developer familiar with the page."));
body.push(caption("Table 5. Prioritised remediation plan"));
body.push(table(
  ["Priority", "Action", "Effort"],
  [
    ["P0", "Add visible focus rings to every link, button and tab", "S"],
    ["P0", "Add arrow-key navigation to both tab groups", "S"],
    ["P0", "Restore mobile navigation with a menu or inline links", "M"],
    ["P0", "Make the statistics tabs wrap or scroll at 320 px", "S"],
    ["P0", "Replace the Tailwind Play CDN with precompiled CSS", "M"],
    ["P1", "Add a trust band with security, privacy and policy links", "M"],
    ["P1", "Source every statistic with publisher, date and method", "S"],
    ["P1", "Wire Sign in, Privacy and registration to real destinations", "S"],
    ["P1", "Self-host images; add dimensions, srcset and lazy loading", "M"],
    ["P1", "Add meta description, Open Graph, canonical and favicon", "S"],
    ["P2", "Consolidate the role choice; differentiate the doctor panel", "M"],
    ["P2", "Align labels and terminology with the design system", "S"],
    ["P2", "Move a product visual above the fold on mobile", "M"],
    ["P2", "Remove generator metadata; add a skip link", "S"],
  ],
  [12, 74, 14]
));
body.push(p("Two sequencing notes. The accessibility items are small and independent, so they can ship in a single patch without touching the layout. The trust band and the statistic sourcing should be written together, because a trust band that repeats unsourced numbers simply moves the problem. If time is limited, C1, C2, C3 and H1 are the four changes that most affect whether a real visitor can use and believe the page."));

// 10. Appendix
body.push(h1("10. Appendix: Review Checklist"));
body.push(p("The following checks were performed against the rendered page and are recorded so the review can be repeated after remediation. Each line states the check and the result at the time of review."));
body.push(bullet("Heading order: one h1, five h2, six h3, no skipped levels. Passed."));
body.push(bullet("Landmarks: header, main and footer present; primary nav labelled. Passed."));
body.push(bullet("Image alternative text: three of three images described. Passed."));
body.push(bullet("Contrast: nine measured pairings, all at or above 4.5:1. Passed, with two tight margins."));
body.push(bullet("Focus visibility: failed on hero CTA, both tab groups and both registration buttons."));
body.push(bullet("Keyboard tabs: arrow keys inactive in both groups. Failed."));
body.push(bullet("Mobile navigation: four destinations unreachable below 768 px. Failed."));
body.push(bullet("Horizontal overflow: none at 390 px and above; 13 px at 360 px; 53 px at 320 px. Failed below 374 px."));
body.push(bullet("Link destinations: eleven of twenty-two links point to #register, including mislabelled Sign in and Privacy links. Failed."));
body.push(bullet("Metadata: no description, Open Graph, canonical or favicon. Failed."));
body.push(bullet("Image delivery: three remote images capped at 512 px, no dimensions, no lazy loading. Failed."));
body.push(bullet("Live regions: six static elements carry role=status. Advisory."));
body.push(bullet("Design-system voice: generic Get started label and mixed role terminology. Failed."));

// ── Assemble document ──────────────────────────────────────────────────────
const pageNumFooter = () => new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080", font: FONT })],
  })],
});

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 24, color: "000000" },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT_H, size: 32, bold: true, color: P.primary },
        paragraph: { spacing: { before: 360, after: 180, line: 312 }, outlineLevel: 0 },
      },
      heading2: {
        run: { font: FONT_H, size: 28, bold: true, color: P.primary },
        paragraph: { spacing: { before: 280, after: 120, line: 312 }, outlineLevel: 1 },
      },
      heading3: {
        run: { font: FONT_H, size: 24, bold: true, color: "1F2933" },
        paragraph: { spacing: { before: 220, after: 100, line: 312 }, outlineLevel: 2 },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 0, bottom: 0, left: 0, right: 0 },
        },
      },
      children: buildCoverR1({
        englishLabel: "DESIGN REVIEW",
        title: "Saha w Afia Landing Page Review",
        subtitle: "Heuristic evaluation of the public landing page against the Saha w Afia clinical design system",
        metaLines: [
          "Prepared for: Product and Design",
          "Review date: 9 December 2026",
          "Scope: Desktop 1440 px, mobile 390 px, WCAG 2.2 AA",
        ],
        footerLeft: "Saha w Afia Health",
        footerRight: "Internal review",
        palette: P,
      }),
    },
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
        },
      },
      footers: { default: pageNumFooter() },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 480, after: 360 },
          children: [new TextRun({ text: "Table of Contents", bold: true, size: 32, color: P.primary, font: FONT_H })],
        }),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
        new Paragraph({
          spacing: { before: 200 },
          children: [new TextRun({
            text: "Note: This Table of Contents is generated via field codes. To ensure page number accuracy after editing, please right-click the TOC and select \"Update Field.\"",
            italics: true, size: 18, color: "888888", font: FONT,
          })],
        }),
      ],
    },
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      footers: { default: pageNumFooter() },
      children: body,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("/home/z/my-project/download/saha-w-afia-landing-page-review.docx", buf);
  console.log("written", buf.length);
});
