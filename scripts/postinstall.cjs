/**
 * postinstall: generate the Prisma client from the schema that matches the
 * environment.
 *
 *   - On Vercel (VERCEL=1): prisma/schema.postgres.prisma — the hosted
 *     Postgres (Neon) datasource the serverless runtime talks to.
 *   - Everywhere else: prisma/schema.prisma — SQLite for local development.
 *
 * Prisma pins the provider into the generated client, so the two
 * environments must generate from different schema files. Both schemas
 * define identical models.
 */
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const onVercel = process.env.VERCEL === "1";
const schema = onVercel ? "prisma/schema.postgres.prisma" : "prisma/schema.prisma";

// Resolve the Prisma CLI directly instead of relying on PATH: npm/bun put
// node_modules/.bin on PATH for lifecycle scripts, but a manual run of this
// file (or a CI runner with a trimmed PATH) would not find the binary.
let pkg;
try {
  pkg = require(require.resolve("prisma/package.json"));
} catch {
  console.log("[postinstall] prisma not installed (production install?) — skipping client generation");
  process.exit(0);
}

const binRel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin && pkg.bin.prisma;
if (!binRel) {
  console.error("[postinstall] cannot locate the prisma CLI entry in package.json");
  process.exit(1);
}
const prismaCli = path.join(path.dirname(require.resolve("prisma/package.json")), binRel);

console.log(`[postinstall] prisma generate --schema ${schema}${onVercel ? "  (Vercel build)" : ""}`);
execFileSync(process.execPath, [prismaCli, "generate", "--schema", schema], { stdio: "inherit" });
