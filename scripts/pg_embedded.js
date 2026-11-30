// Sandbox-only helper: runs a throwaway embedded PostgreSQL 17 for verifying the
// Prisma "postgresql" provider end-to-end (db push + lazy seed + API calls)
// without an external database. Not part of the app; nothing in src/ uses it.
//
//   node scripts/pg_embedded.js            # starts PG on 127.0.0.1:5432, db "saha"
//   node scripts/pg_embedded.js --stop     # stops it
//
// Requires the `embedded-postgres` package installed outside the project tree
// (e.g. /tmp/pgtest/node_modules) so it never lands in package.json.
/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("path");

const PG_PKG_DIR = process.env.PG_PKG_DIR || "/tmp/pgtest/node_modules";
const PG_DATA_DIR = process.env.PG_DATA_DIR || "/tmp/pgtest/data";
const PG_PORT = Number(process.env.PG_PORT || 5432);
const PG_USER = "postgres";
const PG_PASSWORD = "postgres";
const PG_DB = "saha";

const mod = require(path.join(PG_PKG_DIR, "embedded-postgres"));
const EmbeddedPostgres = mod.default || mod;

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: PG_DATA_DIR,
    user: PG_USER,
    password: PG_PASSWORD,
    port: PG_PORT,
    persistent: false,
    initdbFlags: ["--locale=C", "--encoding=UTF8"],
    onLog: () => {},
    onError: (m) => console.error("[pg]", m),
  });

  if (process.argv.includes("--stop")) {
    try {
      await pg.stop();
      console.log("[pg] stopped");
    } catch (e) {
      console.log("[pg] nothing to stop:", e.message);
    }
    return;
  }

  await pg.initialise();
  await pg.start();
  try {
    await pg.createDatabase(PG_DB);
  } catch (e) {
    // "already exists" is fine on warm restarts
    if (!/exists/i.test(e.message)) throw e;
  }
  console.log(
    `[pg] READY postgresql://${PG_USER}:${PG_PASSWORD}@127.0.0.1:${PG_PORT}/${PG_DB}`
  );
  // Keep the parent process alive so the server keeps running.
  setInterval(() => {}, 1 << 30);
}

main().catch((e) => {
  console.error("[pg] failed:", e);
  process.exit(1);
});
