import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");
  if (auth.role !== "DOCTOR") return fail(403, "FORBIDDEN_ROLE", "Only doctors can open patient profiles by ID.");

  const { id } = await params;
  const p = await db.user.findFirst({ where: { role: "PATIENT", patientId: id } });
  if (!p) return fail(404, "PATIENT_NOT_FOUND", `No patient found with ID ${id}.`);

  const recordCount = await db.patientRecord.count({ where: { patientId: id } });
  return ok({
    patientId: p.patientId, name: p.name, bloodGroup: p.bloodGroup ?? "—",
    dob: p.dob ?? null, city: p.city, state: p.state,
    recordCount, cardIssued: p.cardIssued,
  });
}
