import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

const mapRecord = (r: {
  id: number; patientId: string; patientName: string; disease: string;
  description: string; prescription: string; city: string; state: string;
  doctorName: string; date: string;
}) => ({
  id: r.id, patientId: r.patientId, patientName: r.patientName, disease: r.disease,
  description: r.description, prescription: r.prescription, city: r.city,
  state: r.state, doctor: r.doctorName, date: r.date,
});

const recordsOf = async (pid: string) =>
  (await db.patientRecord.findMany({
    where: { patientId: pid },
    orderBy: [{ date: "desc" }, { id: "desc" }],
  })).map(mapRecord);

/** Which records may this doctor open? Own sessions + patients who granted access. */
async function accessiblePatientIds(doctorId: string): Promise<Set<string>> {
  const [ownRecords, approved] = await Promise.all([
    db.patientRecord.findMany({ where: { doctorId }, select: { patientId: true } }),
    db.accessRequest.findMany({ where: { doctorId, status: "APPROVED" }, select: { patientId: true } }),
  ]);
  // PatientRecords use the 12-digit patientId; AccessRequests use the User.id.
  const patientUsers = await db.user.findMany({
    where: { id: { in: approved.map((a) => a.patientId) } },
    select: { patientId: true },
  });
  return new Set<string>([
    ...ownRecords.map((r) => r.patientId),
    ...patientUsers.map((p) => p.patientId as string),
  ]);
}

export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");
  const patientId = new URL(req.url).searchParams.get("patientId");

  if (auth.role === "PATIENT") {
    const self = await db.user.findUnique({ where: { id: auth.sub } });
    const own = self?.patientId;
    if (!own) return ok({ items: [] });
    if (patientId && patientId !== own) {
      return fail(403, "FORBIDDEN", "Patients can only view their own records.");
    }
    return ok({ items: await recordsOf(own) });
  }

  if (patientId) {
    const patient = await db.user.findFirst({ where: { role: "PATIENT", patientId } });
    if (!patient) return fail(404, "PATIENT_NOT_FOUND", `No patient found with ID ${patientId}.`);

    // A treatment session with this patient opens their history.
    const hasSession = await db.patientRecord.findFirst({
      where: { patientId, doctorId: auth.sub },
    });
    if (hasSession) return ok({ items: await recordsOf(patientId) });

    // Otherwise the patient must have granted permission.
    const request = await db.accessRequest.findUnique({
      where: { doctorId_patientId: { doctorId: auth.sub, patientId: patient.id } },
    });
    if (request?.status === "APPROVED") {
      return ok({ items: await recordsOf(patientId) });
    }
    if (request?.status === "PENDING") {
      return fail(403, "REQUEST_PENDING", "Your access request is waiting for the patient's decision.");
    }
    return fail(403, "ACCESS_REQUEST_REQUIRED", "This patient's records are private. Request permission to view them.");
  }

  // Doctor-wide list: own sessions + granted patients only (privacy by default).
  const allowed = await accessiblePatientIds(auth.sub);
  const items = await db.patientRecord.findMany({
    where: { patientId: { in: [...allowed] } },
    orderBy: [{ date: "desc" }, { id: "desc" }],
  });
  return ok({ items: items.map(mapRecord) });
}

async function genPatientId(): Promise<string> {
  for (;;) {
    const pid = String(Math.floor(100000000000 + Math.random() * 900000000000));
    const clash = await db.user.findFirst({ where: { role: "PATIENT", patientId: pid } });
    if (!clash) return pid;
  }
}

export async function POST(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");
  if (auth.role !== "DOCTOR") return fail(403, "FORBIDDEN_ROLE", "Only doctors can add patient records.");

  const b = (await req.json().catch(() => null)) as Record<string, string> | null;
  const patientName = String(b?.patientName ?? "").trim();
  const disease = String(b?.disease ?? "").trim();
  const description = String(b?.description ?? "").trim();
  const prescription = String(b?.prescription ?? "").trim();
  const city = String(b?.city ?? "").trim();
  const state = String(b?.state ?? "").trim();

  if (patientName.length < 3 || patientName.length > 80) return fail(400, "VALIDATION", "Patient name must be 3-80 characters.");
  if (!disease || disease.length > 60) return fail(400, "VALIDATION", "Disease is required (max 60 characters).");
  if (description.length < 10 || description.length > 150) return fail(400, "VALIDATION", "Description must be 10-150 characters.");
  if (prescription.length < 10 || prescription.length > 150) return fail(400, "VALIDATION", "Prescription must be 10-150 characters.");
  if (!city || !state) return fail(400, "VALIDATION", "City and state are required.");

  const patients = await db.user.findMany({ where: { role: "PATIENT" } });
  let patient = patients.find((p) => p.name.toLowerCase() === patientName.toLowerCase());
  let isNewPatient = false;
  if (!patient) {
    // Doctor typed a name not yet in the system — register the patient.
    isNewPatient = true;
    const id = `U${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const pid = await genPatientId();
    patient = await db.user.create({
      data: {
        id, role: "PATIENT", name: patientName, patientId: pid,
        bloodGroup: "—", city, state, cardIssued: false,
      },
    });
  }
  const patientId = patient.patientId as string;
  const date = new Date().toISOString().slice(0, 10);
  const created = await db.patientRecord.create({
    data: {
      patientId, patientName, disease, description, prescription,
      city, state, doctorName: auth.name, doctorId: auth.sub, date,
    },
  });

  if (!isNewPatient && patient.email) {
    await db.notification.create({
      data: {
        userId: patient.id, title: "New record added",
        body: `${auth.name} added a ${disease} record to your history.`,
        type: "record", date, isRead: false,
      },
    });
  }
  return ok({ record: mapRecord(created), patientId, isNewPatient }, 201);
}
