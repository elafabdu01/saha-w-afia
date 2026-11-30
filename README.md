<div align="center">

<img src="docs/banner.png" alt="Saha w Afia — Bilingual digital health companion for Sudan" width="720">

<br>

![Next.js 16](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=black)
![Prisma 6](https://img.shields.io/badge/Prisma_6-2D3748?style=flat-square&logo=prisma&logoColor=white)

**Saha w Afia (صحة وعافية)** — a bilingual (English ⇄ Arabic) digital health platform for Sudan:
medical records, vaccination tracking, QR health cards and doctor discovery in one place.

</div>

---

## About

Saha w Afia ("Health & Wellness") is a full-stack web application that connects **patients** and **doctors**. Patients carry their health history in their pocket — records, vaccinations and a QR health card — while doctors consult, scan and follow up through a clean, permission-based workflow. The entire interface flips between **English and Arabic with full right-to-left layout**, and ships with a bundled Arabic font so it looks right on every device.

Built with a Sudan context in mind: local cities and states, a real map of Sudan's states for doctor discovery and disease spread, and an immunization schedule that includes the vaccines used in Sudan (Cholera, Meningitis, Yellow Fever, Polio, Measles, COVID-19, Hepatitis B).

The design system follows the *unslop* method: one tinted neutral ramp, three text roles, a single accent (Material blue `#1565C0`), no gradients or glass, a 4 px spacing grid, and full right-to-left support with Western digits in both languages.

## Screenshots

**English interface**

| Landing page | Patient dashboard |
|:---:|:---:|
| ![Landing page](docs/screenshots/en-landing.png) | ![Patient dashboard](docs/screenshots/en-patient-dashboard.png) |
| **Doctor dashboard** | **Nearby doctors — geo-ranked** |
| ![Doctor dashboard](docs/screenshots/en-doctor-dashboard.png) | ![Nearby doctors](docs/screenshots/en-doctors.png) |
| **Medical records** | **QR scan — patient check-in** |
| ![Medical records](docs/screenshots/en-records.png) | ![QR scan flow](docs/screenshots/en-scan.png) |

**Arabic interface (full RTL)**

| صفحة البداية — Landing | لوحة تحكم المريض — Patient dashboard |
|:---:|:---:|
| ![Arabic landing page](docs/screenshots/ar-landing.png) | ![Arabic patient dashboard](docs/screenshots/ar-patient-dashboard.png) |

## Features

**For patients**

- **Medical records** — personal history of conditions, prescriptions and treatments, exportable to PDF
- **Vaccination tracking** — dose counts, next-due dates and status badges (vaccinated / partial / due / overdue) across 7 vaccines including the Sudan outbreak set
- **QR health card** — a scannable card that replaces paper records; doctors see your profile only after you **approve their access request**
- **Nearby doctors** — finder that ranks doctors by real distance from your state/city
- **Notifications** — access requests, approvals and reminders in one inbox

**For doctors**

- **Dashboard** — patient overview, treatment sessions and record management
- **Scan check-in** — scan a patient's QR card to pull up their record instantly (ZXing camera scanner)
- **Access requests** — request a patient's history when there is no active treatment session; the patient approves or denies
- **Disease trends** — spread and trend analytics by city and state

**Platform**

- **Bilingual EN ⇄ AR** with full RTL layout direction and self-hosted IBM Plex Sans Arabic
- **Open registration** for patients and doctors — bcrypt-hashed passwords, automatic sign-in
- **Awareness campaigns** and local health events pages
- Responsive layout built on shadcn/ui components

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) · React 19 · TypeScript |
| Styling | Tailwind CSS 4 · shadcn/ui (Radix primitives) · framer-motion |
| Type | IBM Plex Sans · IBM Plex Sans Arabic · IBM Plex Mono — self-hosted (OFL), no network request at build |
| Maps | Sudan's 18 states from OCHA COD-AB (CC BY 3.0 IGO), simplified to a 22 KB SVG module |
| Data | Prisma 6 · SQLite (`db/custom.db`) · Zustand · TanStack Query & Table |
| Visualization & export | Recharts · jsPDF |
| Auth & scanning | bcryptjs · ZXing · qrcode |

Client-side navigation uses a lightweight hash-based router (`#/login`, `#/records`, …), so every page works behind any reverse proxy without extra rewrite rules.

## Getting started

**Prerequisites:** Node.js ≥ 20.9 (22 LTS recommended). Bun is optional; every command below also works with npm.

```bash
# 1. Get the code
git clone https://github.com/<your-username>/saha-w-afia.git
cd saha-w-afia

# 2. Install dependencies
npm install              # or: bun install

# 3. Generate the Prisma client
npx prisma generate

# 4. Start the dev server
npm run dev              # Windows note: use `npx next dev -p 3000` (the npm script uses tee)
```

Open [http://localhost:3000](http://localhost:3000) — the landing page offers **Create your account** and **Sign in**.

**Database — zero setup.** The SQLite file ships pre-seeded with demo data: 146 users (16 doctors, 130 patients with Sudanese names, cities and `+249` numbers), 272 medical records, 875 vaccinations, 8 access requests, 8 health events and 17 notifications. If the users table is ever empty, the app re-seeds itself automatically on the first API request. To rebuild the schema from scratch: delete `db/custom.db` and run `npx prisma db push`.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Patient | `ahmed.elsayed@healthandbeyond.xyz` | `Patient@123` |
| Doctor | `mohamed.alhassan@healthandbeyond.xyz` | `Doctor@123` |

Or register your own patient or doctor account — signup works end to end and signs you in immediately. The one-click demo-account panel on the sign-in page is hidden by default; set `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true` in `.env` to show it for local demos only.

## Project structure

```
src/
  app/            Next.js layout + /api routes (auth/login, auth/register, me,
                  records, patients, events, stats, notifications, vaccinations,
                  access-requests, access-requests/decide, doctors/near)
  core/           hash router, client API layer, zustand stores, i18n (en + ar), model
  features/       auth (landing/login/register) · dashboard · history · scan · add-record
                  · doctors · requests · vaccinations · campaigns · notifications · profile · events
  server/         seed.ts, seed-data.generated.ts, session.ts, auth.ts, password.ts, geo.ts
  components/ui   shadcn/ui primitives
  shared/         layouts, reusable components, campaign & awareness-day content
prisma/           schema.prisma — User, PatientRecord, AccessRequest, Vaccination,
                  HealthEvent, Notification
db/custom.db      SQLite database (pre-seeded)
src/fonts/        IBM Plex Sans / Sans Arabic / Mono (woff2, OFL) loaded with next/font/local
src/shared/       AppShell, AuthLayout, StatusDot, FileNumber, HealthCard, SudanMap, sudan-map-data
docs/             screenshots + README assets
```

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Production build + standalone packaging |
| `npm run start` | Run the standalone server (uses Bun — see below for Node) |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync the Prisma schema to the database |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:migrate` / `db:reset` | Development migrations / full reset |

To run the standalone build with plain Node instead of Bun:

```bash
npm run build
NODE_ENV=production PORT=3000 node .next/standalone/server.js
```

## Deployment

**Node server / VPS** — build and run behind any reverse proxy (Nginx, Caddy):

```bash
npm run build
NODE_ENV=production PORT=3000 node .next/standalone/server.js
```

Keep the process alive with PM2 or systemd, and back up the database by simply copying the single `db/custom.db` file (e.g. via a nightly `sqlite3 … ".backup"` cron job). Set `NEXT_PUBLIC_SITE_URL` to the public origin (e.g. `https://sahawafia.example`) so Open Graph and Twitter images resolve to absolute URLs.

**Vercel** — serverless platforms have no persistent disk, so SQLite must move to a hosted database first (Neon Postgres works well with the free tier): switch `provider` in `prisma/schema.prisma` to `"postgresql"` — the schema is provider-agnostic — run `prisma db push` against your hosted database, and set `DATABASE_URL` in the Vercel project settings. Note that Vercel's Hobby plan is for non-commercial use; a production health service should use the Pro plan.

## Contributing

- Spacing is on a 4 px grid (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96); a 2 px nudge is allowed only inside a small control, to centre an icon.
- Every user-visible string goes through `t()` in `src/core/i18n/en.ts` and `ar.ts`; never one dictionary without the other.
- Layout classes are logical properties (`ps/pe/ms/me`, `start/end`, `border-s/e`) so Arabic mirrors correctly.
- Raw hex colours live only in `src/app/globals.css`; components use the tokens.

## Notes

- The seeded database contains demo accounts with publicly-known passwords — for any real deployment, review what you seed (the seed source lives in `src/server/seed-data.generated.ts`).
- All user-facing strings are bilingual — the dictionaries live in `src/core/i18n/en.ts` and `src/core/i18n/ar.ts`.
