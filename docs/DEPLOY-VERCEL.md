# Deploying Saha w Afia to Vercel

The app ships with **SQLite** (a file on disk). Vercel's serverless functions
have **no persistent disk**, so each request could see a different, empty
database. That is the only real blocker — everything else in this repo is
Vercel-ready already (Prisma client is generated on install via `postinstall`,
the query engine is packaged via `serverExternalPackages`, sessions are
cookie-based, and the database self-seeds on first request).

The fix: point Prisma at a hosted **Postgres** (free on Neon) and set two env
vars in Vercel. Total time is about 15 minutes.

## Step 1 — Create a hosted Postgres database (Neon, free tier)

1. Sign up at <https://neon.tech> (no credit card needed).
2. Create a project, e.g. `saha-w-afia`.
3. Copy **both** connection strings from the dashboard
   (Connect → *Pooled connection* and the direct one). They look like:

   ```text
   # pooled (for the running app on serverless)
   postgresql://USER:PASS@ep-xxxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require
   # direct (for schema pushes)
   postgresql://USER:PASS@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require
   ```

## Step 2 — Switch Prisma from SQLite to Postgres

Edit `prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

Then push the schema and verify locally:

```bash
# .env (never committed)
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require"
DIRECT_URL="postgresql://.../neondb?sslmode=require"

npm install        # triggers postinstall → prisma generate
npm run db:push    # creates the tables in Neon (uses DIRECT_URL)
npm run dev        # any API call auto-seeds the database on first request
```

Sign in with a demo account to confirm the cloud DB works
(see "Demo accounts" below).

## Step 3 — Deploy on Vercel

1. Push this repo to GitHub (origin already points at
   `elafabdu01/saha-w-afia`).
2. Go to <https://vercel.com/new> and **Import** the repository.
   Vercel auto-detects Next.js — leave build settings untouched.
3. Before clicking Deploy, add the environment variables:

   | Name | Value | Notes |
   | --- | --- | --- |
   | `DATABASE_URL` | pooled Neon URL + `&pgbouncer=true&connection_limit=1` | runtime queries |
   | `DIRECT_URL` | direct Neon URL | schema pushes |
   | `NEXT_PUBLIC_SITE_URL` | `https://<project>.vercel.app` | canonical links / metadata |
   | `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | `false` | flip to `true` only for demos |

4. Deploy. Build takes 2–3 minutes.

## Step 4 — Verify

- Open the deployment URL → the landing page loads, `GET /api/stats/public`
  seeds the database on first hit (check Vercel → Logs for `[api] seeded database`).
- Sign in as the demo doctor, open a record, scan the QR card.

## Demo accounts (seeded automatically)

| Role | Email | Password |
| --- | --- | --- |
| Doctor | `mohamed.alhassan@healthandbeyond.xyz` | `Doctor@123` |
| Patient | `ahmed.elsayed@healthandbeyond.xyz` | `Patient@123` |

Change or remove these before real use — they exist for the demo login panel
(hidden unless `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true`).

## Custom domain

Vercel → Project → Settings → Domains → add your domain, then update
`NEXT_PUBLIC_SITE_URL` to match and redeploy (metadata/OG links follow it).

## Alternative: keep SQLite, skip Vercel

If you would rather not migrate the database, deploy where the process gets a
persistent disk — the repo already builds a standalone Node server
(`npm run build && npm start`, port 3000):

- **Railway / Render** — connect the GitHub repo, keep SQLite as-is.
- **A $5 VPS (Ubuntu)** — `git clone`, `npm ci && npm run build`,
  run `node .next/standalone/server.js` under systemd or Docker.

On those platforms no schema change is needed; `DATABASE_URL` keeps pointing
at the SQLite file.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Build error: `@prisma/client did not initialize yet` | The `postinstall` script handles this — make sure your deployed commit includes it. |
| `P1001 can't reach database` | Use the **pooled** URL with `?sslmode=require` in `DATABASE_URL`. |
| `error: relation "User" does not exist` | Run `npm run db:push` against the Neon DB (Step 2). |
| Prepared-statement errors from the pooler | Append `&pgbouncer=true&connection_limit=1` to `DATABASE_URL`. |
| Arabic page flashes LTR/English briefly | Already handled pre-paint; only occurs if `NEXT_PUBLIC_SITE_URL` is unset (no canonical metadata). |
