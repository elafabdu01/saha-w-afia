import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const u = await db.user.findUnique({ where: { id: auth.sub } });
  if (!u) return fail(401, "AUTH_REQUIRED", "Account no longer exists.");

  if (u.role === "DOCTOR") {
    return ok({
      id: u.id, role: u.role, name: u.name, email: u.email, phone: u.phone,
      qualification: u.qualification, specialization: u.specialization,
      yearsExperience: u.yearsExperience, hospital: u.hospital, city: u.city,
      state: u.state, isAvailable: u.isAvailable,
    });
  }
  return ok({
    id: u.id, role: u.role, name: u.name, email: u.email, phone: u.phone,
    patientId: u.patientId, bloodGroup: u.bloodGroup, dob: u.dob,
    city: u.city, state: u.state, cardIssued: u.cardIssued,
  });
}
