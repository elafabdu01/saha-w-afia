import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const b = (await req.json().catch(() => null)) as { id?: number; all?: boolean } | null;
  if (b?.all) {
    await db.notification.updateMany({ where: { userId: auth.sub }, data: { isRead: true } });
  } else if (b?.id) {
    await db.notification.updateMany({
      where: { userId: auth.sub, id: b.id },
      data: { isRead: true },
    });
  } else {
    return fail(400, "VALIDATION", "Provide a notification id or all=true.");
  }
  return ok({ ok: true });
}
