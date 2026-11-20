import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const [patients, doctors, healthCards, events, availableDoctors] = await Promise.all([
    db.user.count({ where: { role: "PATIENT" } }),
    db.user.count({ where: { role: "DOCTOR" } }),
    db.user.count({ where: { role: "PATIENT", cardIssued: true } }),
    db.healthEvent.count(),
    db.user.count({ where: { role: "DOCTOR", isAvailable: true } }),
  ]);
  return ok({ patients, doctors, healthCards, events, availableDoctors });
}
