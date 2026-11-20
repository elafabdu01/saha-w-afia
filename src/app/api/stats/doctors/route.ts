import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

/** GET /api/stats/doctors — available vs registered doctors by state. */
export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const me = await db.user.findUnique({ where: { id: auth.sub } });
  const doctors = await db.user.findMany({ where: { role: "DOCTOR" } });

  const byState = new Map<string, { state: string; total: number; available: number }>();
  for (const d of doctors) {
    const state = d.state && d.state !== "—" ? d.state : "Unspecified";
    const entry = byState.get(state) ?? { state, total: 0, available: 0 };
    entry.total += 1;
    if (d.isAvailable) entry.available += 1;
    byState.set(state, entry);
  }

  const items = [...byState.values()].sort(
    (a, b) => b.available - a.available || b.total - a.total || a.state.localeCompare(b.state)
  );

  const myState = me?.state && me.state !== "—" ? me.state : null;
  const mine = myState ? byState.get(myState) ?? null : null;

  return ok({
    byState: items.map((i) => ({ label: i.state, value: i.available, total: i.total })),
    userState: myState,
    userStateAvailable: mine?.available ?? 0,
    userStateTotal: mine?.total ?? 0,
  });
}
