import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const { id } = await params;
  const numeric = Number(id);
  const e = Number.isInteger(numeric)
    ? await db.healthEvent.findUnique({ where: { id: numeric } })
    : null;
  if (!e) return fail(404, "EVENT_NOT_FOUND", "Unknown health event.");
  return ok(e);
}
