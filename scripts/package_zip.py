#!/usr/bin/env python3
"""Repackage the Saha w Afia web project into a downloadable zip.

Builds `download/health-beyond-web.zip` containing the full source tree
plus a pre-seeded SQLite DB and the SETUP-LOCAL.md guide, while excluding
sandbox-only files and dev artifacts.
"""
import os
import shutil
import zipfile
from pathlib import Path

ROOT = Path("/home/z/my-project")
OUT = ROOT / "download" / "health-beyond-web.zip"
PKG_NAME = "health-beyond-web"

# Files / dirs we never ship
EXCLUDE_DIRS = {
    "node_modules", ".next", ".git", ".zscripts", "tests", "skills",
    "upload", "download", "scripts", ".cache", ".turbo", "coverage",
    "tool-results", "examples", "agent-ctx",
}
EXCLUDE_FILES = {
    "dev.log", "dev.pid", "server.log", ".DS_Store", "tsconfig.tsbuildinfo",
    "bunfig.toml",  # sandbox-only
}

def should_skip(rel_path: Path) -> bool:
    parts = rel_path.parts
    if parts and parts[0] in EXCLUDE_DIRS:
        return True
    if rel_path.name in EXCLUDE_FILES:
        return True
    # Skip .env.*.local / sandbox-specific
    if rel_path.name == "Caddyfile":
        return True
    return False

# Make sure output dir is clean
if OUT.exists():
    OUT.unlink()

# Stage into a temp dir for clean packaging
STAGE = Path("/tmp/health-beyond-web-stage")
if STAGE.exists():
    shutil.rmtree(STAGE)
STAGE.mkdir(parents=True)
PKG_DIR = STAGE / PKG_NAME
PKG_DIR.mkdir()

copied = 0
total_bytes = 0

for path in ROOT.rglob("*"):
    if path.is_dir():
        continue
    rel = path.relative_to(ROOT)
    if should_skip(rel):
        continue
    dst = PKG_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(path, dst)
    copied += 1
    total_bytes += path.stat().st_size

# Write the SETUP-LOCAL.md from the previous zip into the package (overwrite any local copy)
setup_md = """# Saha w Afia — Web Edition (local development)

Full-stack Next.js app: **Next.js 16 (Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui (Radix) · Prisma 6 + SQLite · Zustand · TanStack Query/Table · Recharts · ZXing (QR) · bcryptjs**

New in this version:
- **Unslop redesign**: paper-themed landing with the QR health card as the hero, real Sudan map (18 states, OCHA COD-AB), neutral dashboard with the disease heatmap as the main chart, StatusDot / FileNumber / HealthCard components, Plex fonts, an ESLint guard against hardcoded UI strings, reduced-motion support.
- **Bilingual UI — Arabic ⇄ English with full RTL**: a language toggle flips the entire interface (layout direction included); IBM Plex Sans / Sans Arabic / Mono are self-hosted, so no system fonts are required.
- **Doctors Nearby**: geo-aware doctor finder (`#/doctors`) that ranks doctors by distance from your state/city using the seeded Sudanese coordinates (Khartoum, Bahri, Omdurman, Port Sudan, Nyala, El Fasher, Wad Madani, …).
- **Record access requests**: doctors request access to a patient's records from the QR scan flow; patients approve or deny from their notifications. Seeded with 8 requests in all three states (approved / pending / denied).
- **Vaccination tracking**: immunization schedules per patient with dose counts, next-due dates and status badges — 875 seeded vaccinations across 7 vaccines including the Sudan outbreak set (Cholera, Meningitis, Yellow Fever, Polio, Measles, COVID-19, Hepatitis B).
- **Awareness Campaigns page** (`#/campaigns`): themed health-awareness campaign and event content.
- **Account registration** for patients and doctors (open self-signup with role selection) at `#/register`, bcrypt-hashed passwords and auto-login on success; landing page at `#/` for signed-out visitors.
- **Larger Sudanese seed built from the uploaded user list**: 146 users (16 doctors, 130 patients), 272 medical records, 875 vaccinations, 8 health events and 17 notifications — Sudanese names, cities, states and `+249` phone numbers throughout.

## 1. Prerequisites (the only things you install yourself)

| Tool | Version | Notes |
|---|---|---|
| Node.js | >= 20.9 (22 LTS recommended) | Required by Next 16 / React 19 / Prisma 6 |
| Bun (optional) | >= 1.2 | `bun install` matches `bun.lock` exactly; `npm install` also works |
| VS Code | latest | Accept the workspace extension prompts (ESLint, Tailwind CSS IntelliSense); Prisma and Prettier are nice-to-have |

The design system follows the unslop spec: one graphite ramp, one accent (#1565C0), IBM Plex fonts, a 4 px grid, full RTL. Demo accounts on the sign-in page are hidden unless `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true` is set in `.env`.

No other global packages — every library (including `bcryptjs`) comes from `package.json` during install.

## 2. Run it

```bash
bun install            # or: npm install
npx prisma generate    # regenerates the Prisma client (safe to re-run)
```

Start the dev server:

- macOS / Linux / WSL: `bun run dev`  (or `npm run dev`)
- Windows (plain cmd/PowerShell): `npx next dev -p 3000`
  (the `dev` script uses `tee`, which does not exist in cmd)

Open http://localhost:3000 — the landing page offers **Create your account** (registration) and **Sign in**.

## 3. Database (zero setup)

- SQLite file: `db/custom.db` — **already included and pre-seeded** (146 users = 16 doctors + 130 patients, 272 medical records, 875 vaccinations, 8 access requests, 8 health events, 17 notifications). All seeded passwords are stored as bcrypt hashes.
- Connection: `.env` → `DATABASE_URL=file:../db/custom.db` (resolved relative to `prisma/schema.prisma`, works on any machine).
- The app re-seeds itself lazily on the first API request if the users table is empty.
- To start from an empty DB: delete `db/custom.db`, run `npx prisma db push`, restart the server, then visit any page (the first API request re-seeds).

### Demo logins

| Role | Email | Password |
|---|---|---|
| Patient | ahmed.elsayed@healthandbeyond.xyz | Patient@123 |
| Doctor | mohamed.alhassan@healthandbeyond.xyz | Doctor@123 |

You can also create your own patient or doctor account from the landing page — registration works end-to-end and logs you in immediately.

## 4. Production build (locally)

```bash
npx next build
npx next start -p 3000
```
(The `build`/`start` scripts in `package.json` are tuned for the original sandbox — they use `cp`/`tee`/`bun`; on Windows use the direct commands above.)

## 5. Folder map

```
src/
  app/            Next.js pages + /api routes (auth/login, auth/register, me, records,
                  patients, events, stats, notifications, vaccinations,
                  access-requests, access-requests/decide, doctors/near)
  core/           hash router, client API layer, zustand stores, i18n (en + ar), model
  features/       auth (landing/login/register) · dashboard · history · scan · add-record
                  · doctors · requests · vaccinations · campaigns · notifications · profile · events
  server/         seed.ts, seed-data.generated.ts, session.ts, auth.ts, password.ts (bcrypt), geo.ts
  components/ui   shadcn/ui primitives
  shared/         layouts, reusable components, campaign & awareness-day content
prisma/           schema.prisma (User, PatientRecord, AccessRequest, Vaccination, HealthEvent, Notification)
db/custom.db      SQLite data (pre-seeded, hashed passwords)
src/fonts/        IBM Plex Sans / Sans Arabic / Mono (woff2, OFL) — self-hosted via next/font/local
src/shared/       AppShell, AuthLayout, StatusDot, FileNumber, HealthCard, SudanMap, sudan-map-data.ts
```
"""
(PKG_DIR / "SETUP-LOCAL.md").write_text(setup_md)

# Write the portable .env (relative DB path)
(PKG_DIR / ".env").write_text("DATABASE_URL=file:../db/custom.db\n")

# Build the zip
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for fpath in sorted(PKG_DIR.rglob("*")):
        if fpath.is_file():
            arcname = fpath.relative_to(STAGE)
            zf.write(fpath, arcname)

print(f"built: {OUT}")
print(f"size: {OUT.stat().st_size} bytes")
print(f"files: {copied + 1} (source) + SETUP-LOCAL.md + .env")
print(f"raw size of staged tree: {total_bytes} bytes")
