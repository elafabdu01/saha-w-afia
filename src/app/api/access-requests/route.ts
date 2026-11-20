import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

function mapRequest(r: {
  id: number; patientId: string; doctorId: string; doctorName: string;
  patientName: string; status: string; requestedAt: string; decidedAt: string | null;
}) {
  return {
    id: r.id,
    patientId: r.patientId,
    doctorId: r.doctorId,
    doctorName: r.doctorName,
    patientName: r.patientName,
    status: r.status,
    requestedAt: r.requestedAt,
    decidedAt: r.decidedAt,
  };
}

/** GET — patients see requests for their records; doctors see their sent requests. */
export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const url = new URL(req.url);
  const patientId = url.searchParams.get("patientId"); // doctor: status of their request for one patient

  if (auth.role === "PATIENT") {
    const items = await db.accessRequest.findMany({
      where: { patientId: auth.sub },
      orderBy: [{ status: "asc" }, { requestedAt: "desc" }, { id: "desc" }],
    });
    return ok({
      items: items.map(mapRequest).map((r) => ({ ...r, mine: "incoming" as const })),
    });
  }

  const items = await db.accessRequest.findMany({
    where: patientId ? { doctorId: auth.sub, patientId } : { doctorId: auth.sub },
    orderBy: [{ requestedAt: "desc" }, { id: "desc" }],
  });
  return ok({ items: items.map(mapRequest).map((r) => ({ ...r, mine: "outgoing" as const })) });
}

/** POST — a doctor asks a patient for permission to view their records. */
export async function POST(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");
  if (auth.role !== "DOCTOR") return fail(403, "FORBIDDEN_ROLE", "Only doctors can request record access.");

  const body = (await req.json().catch(() => null)) as { patientId?: string } | null;
  const patientId = String(body?.patientId ?? "").trim();
  if (!patientId) return fail(400, "VALIDATION", "A patient id is required.");

  const patient = await db.user.findFirst({ where: { role: "PATIENT", patientId } });
  if (!patient) return fail(404, "PATIENT_NOT_FOUND", `No patient found with ID ${patientId}.`);

  // A doctor with an existing treatment session doesn't need permission.
  const hasSession = await db.patientRecord.findFirst({
    where: { patientId, doctorId: auth.sub },
  });
  if (hasSession) {
    return fail(409, "SESSION_EXISTS", "You already have a treatment session with this patient.");
  }

  const existing = await db.accessRequest.findUnique({
    where: { doctorId_patientId: { doctorId: auth.sub, patientId: patient.id } },
  });

  if (existing?.status === "PENDING") {
    return fail(409, "REQUEST_PENDING", "Your request is already waiting for the patient's decision.");
  }
  if (existing?.status === "APPROVED") {
    return fail(409, "REQUEST_APPROVED", "This patient has already approved your access.");
  }

  const today = new Date().toISOString().slice(0, 10);
  const row = existing
    ? await db.accessRequest.update({
        where: { id: existing.id },
        data: { status: "PENDING", requestedAt: today, decidedAt: null },
      })
    : await db.accessRequest.create({
        data: {
          patientId: patient.id,
          doctorId: auth.sub,
          doctorName: auth.name,
          patientName: patient.name,
          status: "PENDING",
          requestedAt: today,
        },
      });

  // Notify the patient about the (new) request.
  await db.notification.create({
    data: {
      userId: patient.id,
      title: "Access request",
      body: `${auth.name} asked for permission to view your medical records. Review it in the Requests tab.`,
      type: "request",
      date: today,
      isRead: false,
    },
  });

  return ok({ request: mapRequest(row) }, 201);
}
