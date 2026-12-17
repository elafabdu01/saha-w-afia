---
name: "Saha w Afia"
description: "Warm, calm, and trustworthy digital medical-records design system for Sudan, pairing clinical cobalt blue with alabaster paper surfaces."
---

## Overview

Saha w Afia (صحة وعافية) is a bilingual English and Arabic digital medical-records platform for Sudan connecting patients and doctors in one consent-first system. The visual language balances **warm paper-like minimalism** with **clinical clarity**: instead of cold, sterile hospital white, surfaces rest on soft alabaster and ivory tones that feel approachable and human, while crisp white elevated cards hold patient IDs, QR codes, and medical histories. Cobalt blue (`#1565C0`) serves as the singular anchor of trust, used for the pulse brand mark, primary actions, and verified clinical states.

## Colors

The palette pairs a clinical cobalt blue primary (`#1565C0` brand mark, `#004D99` accessible interactive role) with warm alabaster neutrals (`#FCF9F2` surface, `#F6F3EC` low container) inspired by physical health folders.

- **Primary:** Clinical cobalt blue for primary actions, active navigation, and medical trust signals.
- **Surface & Neutrals:** Warm alabaster (`#FCF9F2`) and soft parchment (`#F6F3EC`) backgrounds that reduce glare, paired with pure white (`#FFFFFF`) elevated cards for scannable medical records.
- **Success:** Reserved strictly for granted consent, verified doctor badges, and completed vaccinations.

```yaml
colors:
  brand-blue: "#1565C0"
  success: "#1B6E3A"
  on-success: "#FFFFFF"
  success-container: "#D3F2DD"
  on-success-container: "#0B3D1D"
  light:
    primary: "#004D99"
    on-primary: "#FFFFFF"
    primary-container: "#1565C0"
    on-primary-container: "#FFFFFF"
    secondary: "#4A5F83"
    on-secondary: "#FFFFFF"
    secondary-container: "#C0D5FF"
    on-secondary-container: "#1B3052"
    tertiary: "#813900"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A64C00"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FCF9F2"
    on-background: "#1C1C18"
    surface: "#FCF9F2"
    surface-dim: "#DCDAD3"
    surface-bright: "#FCF9F2"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F3EC"
    surface-container: "#F1EEE7"
    surface-container-high: "#EBE8E1"
    surface-container-highest: "#E5E2DB"
    on-surface: "#1C1C18"
    surface-variant: "#DEE2F0"
    on-surface-variant: "#424752"
    outline: "#727783"
    outline-variant: "#C2C6D4"
    inverse-surface: "#31312C"
    inverse-on-surface: "#F3F0E9"
    inverse-primary: "#A9C7FF"
  dark:
    primary: "#A9C7FF"
    on-primary: "#003063"
    primary-container: "#1565C0"
    on-primary-container: "#FFFFFF"
    secondary: "#B2C7F1"
    on-secondary: "#1B3052"
    secondary-container: "#32476A"
    on-secondary-container: "#D6E3FF"
    tertiary: "#FFB68C"
    on-tertiary: "#532200"
    tertiary-container: "#A64C00"
    on-tertiary-container: "#FFEDE5"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131410"
    on-background: "#E5E2DB"
    surface: "#131410"
    surface-dim: "#131410"
    surface-bright: "#3A3935"
    surface-container-lowest: "#0E0E0B"
    surface-container-low: "#1C1C18"
    surface-container: "#20201C"
    surface-container-high: "#2A2A26"
    surface-container-highest: "#353530"
    on-surface: "#E5E2DB"
    surface-variant: "#424752"
    on-surface-variant: "#C2C6D4"
    outline: "#8C919D"
    outline-variant: "#424752"
    inverse-surface: "#E5E2DB"
    inverse-on-surface: "#31312C"
    inverse-primary: "#005DB7"
```

## Typography

**Red Hat Text** leads display and section headings with an open, calm geometric clarity, paired with **Instrument Sans** for body copy, navigation, and controls. **Source Code Pro** renders Sudanese Patient IDs (`249874672148`), blood groups, and timestamps with tabular alignment. Arabic brand and UI copy (`صحة وعافية`) uses **IBM Plex Sans Arabic** loaded alongside the Latin families.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 56px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 26px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.2px
```

## Layout & Spacing

Desktop landing and web app views use a **Fixed-Max-Width Grid** (`max-w-6xl`, 1152px–1200px) centered on warm alabaster with generous vertical breathing room (`64px`–`80px` between sections). Mobile layouts collapse to a single-column fluid grid with `16px`–`24px` page margins. Every spacing step follows an `8px` base rhythm (`4px` half-step for micro-alignments).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` `#FCF9F2` -> `surface-container-low` `#F6F3EC` -> `surface-container-lowest` `#FFFFFF`) combined with **hairline borders** (`outline-variant`) and **soft ambient shadows** (`0 12px 32px -8px rgba(28, 28, 24, 0.08)`) reserved for primary focal cards like the Patient QR Card and interactive consent previews. Avoid heavy drop shadows or frosted-glass blurs.

## Shapes

Corners are calm, approachable, and structured—matching the rounded square (`7px` on `32px`) of the Saha w Afia pulse mark. Buttons and inputs use `8px` (`DEFAULT`) or `9999px` (`full`) for pill badges and language toggles, while record cards use `16px` (`lg`) or `24px` (`xl`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, deliberate, and reassuring. Interactive hover/focus states respond within `120ms` (`ease-out`), while consent drawers or language switches settle in `220ms`. No decorative looping animations or pulsing dots.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, reassuring, and grounded in everyday Sudanese healthcare reality. Avoid hype words ("revolutionize", "seamlessly", "AI-powered"). Speak directly to patients and doctors ("Your health record, with you at every clinic").
- **Capitalisation:** Sentence case for all headings, navigation items, and button labels.
- **Terminology:** Use "Health Record" (not "EHR"), "Patient ID" (`249…`), "Access Request" (for doctor consent), and "Clinic Desk".
- **Button labels:** Action-oriented verb phrases naming the outcome (`Create Your Health Record`, `Request Patient Access`, `Grant Access`).
- **Numbers & dates:** Use `tabular-nums` for all Patient IDs, patient counts (`125 patients`), and dates (`14 Dec 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
