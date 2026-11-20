import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

/**
 * GET /api/patients/:id — basic identity (doctor lookup) plus:
 *  - accessState: SESSION | APPROVED | PENDING | DENIED | NONE
 *  - vaccination summary for the patient card
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");
  if (auth.role !== "DOCTOR") return fail(403, "FORBIDDEN_ROLE", "Only doctors can open patient profiles by ID.");

  const { id } = await params;
  const p = await db.user.findFirst({ where: { role: "PATIENT", patientId: id } });
  if (!p) return fail(404, "PATIENT_NOT_FOUND", `No patient found with ID ${id}.`);

  const recordCount = await db.patientRecord.count({ where: { patientId: id } });

  let accessState: "SESSION" | "APPROVED" | "PENDING" | "DENIED" | "NONE" = "NONE";
  const hasSession = await db.patientRecord.findFirst({ where: { patientId: id, doctorId: auth.sub } });
  if (hasSession) {
    accessState = "SESSION";
  } else {
    const request = await db.accessRequest.findUnique({
      where: { doctorId_patientId: { doctorId: auth.sub, patientId: p.id } },
    });
    if (request?.status === "APPROVED") accessState = "APPROVED";
    else if (request?.status === "PENDING") accessState = "PENDING";
    else if (request?.status === "DENIED" || request?.status === "REVOKED") accessState = "DENIED";
  }

  // Vaccination summary for the patient card.
  const vax = await db.vaccination.findMany({ where: { patientId: p.id } });
  const complete = vax.filter((v) => v.status === "VACCINATED").length;
  const upcoming = vax
    .filter((v) => v.nextDoseDate && (v.status === "DUE" || v.status === "OVERDUE" || v.status === "PARTIAL"))
    .sort((a, b) => (a.nextDoseDate ?? "").localeCompare(b.nextDoseDate ?? ""))[0];

  return ok({
    patientId: p.patientId, name: p.name, bloodGroup: p.bloodGroup ?? "—",
    dob: p.dob ?? null, city: p.city, state: p.state,
    recordCount, cardIssued: p.cardIssued,
    accessState,
    vaccination: {
      total: vax.length,
      complete,
      next: upcoming ? { vaccine: upcoming.vaccine, date: upcoming.nextDoseDate } : null,
    },
  });
}
