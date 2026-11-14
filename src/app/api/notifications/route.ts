import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const items = await db.notification.findMany({
    where: { userId: auth.sub },
    orderBy: [{ date: "desc" }, { id: "desc" }],
  });
  return ok({
    items: items.map((n) => ({
      id: n.id, title: n.title, body: n.body, type: n.type, date: n.date, read: n.isRead,
    })),
  });
}
