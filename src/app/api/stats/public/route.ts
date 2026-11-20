import { db } from "@/lib/db";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

/**
 * Public aggregate counts for the landing page. No auth, no personal data —
 * only totals, so the marketing stats stay live as the platform grows.
 */
export async function GET() {
  try {
    await ensureSeeded();
    const [patients, doctors, records, vaccinations, states] = await Promise.all([
      db.user.count({ where: { role: "PATIENT" } }),
      db.user.count({ where: { role: "DOCTOR" } }),
      db.patientRecord.count(),
      db.vaccination.count(),
      db.user.findMany({
        where: { state: { not: null } },
        select: { state: true },
        distinct: ["state"],
      }),
    ]);
    return ok({ patients, doctors, records, vaccinations, states: states.length });
  } catch {
    return fail(500, "STATS_UNAVAILABLE", "Public stats are temporarily unavailable.");
  }
}
