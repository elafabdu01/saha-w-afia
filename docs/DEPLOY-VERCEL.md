# Deploying Saha w Afia to Vercel

The app ships with **SQLite** (a file on disk). Vercel's serverless functions
have **no persistent disk**, so each request could see a different, empty
database. That is the only real blocker — everything else in this repo is
Vercel-ready already (the query engine is packaged via `serverExternalPackages`,
sessions are cookie-based, and the database self-seeds on first request).

The Postgres switch is already wired up in this repo:

- `prisma/schema.postgres.prisma` — PostgreSQL datasource (`DATABASE_URL` +
  `DIRECT_URL`), identical models to the SQLite schema.
- `scripts/postinstall.cjs` — generates the client from the **Postgres** schema
  when `VERCEL=1`, and from the **SQLite** schema everywhere else. No manual
  schema editing before deploying.

Your only job: create the hosted database, push the schema once, and set the
env vars in Vercel — about 15 minutes total.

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

## Step 2 — Create the tables in Neon (once, from your machine)

```bash
DATABASE_URL="postgresql://.../neondb?sslmode=require" \
DIRECT_URL="postgresql://.../neondb?sslmode=require" \
npm run db:push:pg
```

`db:push:pg` uses the committed `prisma/schema.postgres.prisma` and the
non-pooled `DIRECT_URL`. No local `.env` changes needed — local development
keeps running on SQLite via `prisma/schema.prisma`. The demo data seeds
itself on the first request after deploy (see Step 4).

## Step 3 — Deploy on Vercel

1. Push this repo to GitHub (origin already points at
   `elafabdu01/saha-w-afia`).
2. Go to <https://vercel.com/new> and **Import** the repository.
   Vercel auto-detects Next.js — leave build settings untouched.
3. Before clicking Deploy, add the environment variables
   (the build generates the Prisma client from the Postgres schema
   automatically — `VERCEL=1` is set by Vercel itself):

   | Name | Value | Notes |
   | --- | --- | --- |
   | `DATABASE_URL` | pooled Neon URL + `&pgbouncer=true&connection_limit=1` | runtime queries |
   | `DIRECT_URL` | direct Neon URL | schema pushes |
   | `NEXT_PUBLIC_SITE_URL` | `https://<project>.vercel.app` | canonical links / metadata |
   | `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | `false` | flip to `true` only for demos (e.g. the university defense) |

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
