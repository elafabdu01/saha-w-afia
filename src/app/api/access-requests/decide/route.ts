import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

/**
 * POST /api/access-requests/decide — the patient approves, denies or revokes.
 * body: { id: number, decision: "APPROVE" | "DENY" | "REVOKE" }
 */
export async function POST(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");
  if (auth.role !== "PATIENT") {
    return fail(403, "FORBIDDEN_ROLE", "Only patients can decide on access requests.");
  }

  const body = (await req.json().catch(() => null)) as
    | { id?: number; decision?: string }
    | null;
  const id = Number(body?.id);
  const decision = body?.decision;
  if (!Number.isFinite(id) || !["APPROVE", "DENY", "REVOKE"].includes(String(decision))) {
    return fail(400, "VALIDATION", "A request id and a valid decision (approve, deny, revoke) are required.");
  }

  const row = await db.accessRequest.findUnique({ where: { id } });
  if (!row || row.patientId !== auth.sub) {
    return fail(404, "REQUEST_NOT_FOUND", "That request does not exist for your account.");
  }

  const status =
    decision === "APPROVE" ? "APPROVED" : decision === "DENY" ? "DENIED" : "REVOKED";
  const today = new Date().toISOString().slice(0, 10);

  const updated = await db.accessRequest.update({
    where: { id },
    data: { status, decidedAt: today },
  });

  // Tell the doctor what happened (a silent revoke still notifies once).
  await db.notification.create({
    data: {
      userId: row.doctorId,
      title:
        status === "APPROVED"
          ? "Access request approved"
          : status === "DENIED"
            ? "Access request denied"
            : "Access revoked",
      body:
        status === "APPROVED"
          ? `${row.patientName} approved your request to view their records.`
          : status === "DENIED"
            ? `${row.patientName} declined your request to view their records.`
            : `${row.patientName} revoked your access to their records.`,
      type: "request",
      date: today,
      isRead: false,
    },
  });

  return ok({ request: { ...updated, id: updated.id } });
}
