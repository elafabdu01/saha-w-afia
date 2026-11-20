import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

function mapVax(v: {
  id: number; vaccine: string; status: string; dosesReceived: number;
  dosesRequired: number; lastDoseDate: string | null; nextDoseDate: string | null;
}) {
  return {
    id: v.id,
    vaccine: v.vaccine,
    status: v.status,
    dosesReceived: v.dosesReceived,
    dosesRequired: v.dosesRequired,
    lastDoseDate: v.lastDoseDate,
    nextDoseDate: v.nextDoseDate,
  };
}

/** next dose date used for ordering: earliest upcoming (or overdue) date. */
function upcomingDate(v: { nextDoseDate: string | null; status: string }): string | null {
  if (!v.nextDoseDate) return null;
  if (v.status === "VACCINATED" || v.status === "NOT_SCHEDULED") return null;
  return v.nextDoseDate;
}

/** GET /api/vaccinations — role aware. */
export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  if (auth.role === "PATIENT") {
    const me = await db.user.findUnique({ where: { id: auth.sub } });
    if (!me) return fail(401, "AUTH_REQUIRED", "Account no longer exists.");
    const items = await db.vaccination.findMany({ where: { patientId: me.id } });
    const mapped = items.map(mapVax).sort((a, b) => a.vaccine.localeCompare(b.vaccine));
    const complete = mapped.filter((v) => v.status === "VACCINATED").length;
    const next = mapped
      .map((v) => ({ vaccine: v.vaccine, date: upcomingDate(v) }))
      .filter((v): v is { vaccine: string; date: string } => Boolean(v.date))
      .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
    return ok({
      role: "PATIENT",
      items: mapped,
      summary: { total: mapped.length, complete, next },
    });
  }

  // Doctors: every patient with a dose due or overdue, soonest first.
  const patients = await db.user.findMany({
    where: { role: "PATIENT" },
    select: { id: true, name: true, patientId: true, city: true, state: true },
  });
  const vax = await db.vaccination.findMany();
  const byPatient = new Map<string, typeof vax>();
  for (const v of vax) {
    const list = byPatient.get(v.patientId) ?? [];
    list.push(v);
    byPatient.set(v.patientId, list);
  }

  const items = patients
    .map((p) => {
      const list = (byPatient.get(p.id) ?? []).map(mapVax);
      const complete = list.filter((v) => v.status === "VACCINATED").length;
      const upcoming = list
        .map((v) => ({ vaccine: v.vaccine, date: upcomingDate(v), status: v.status }))
        .filter((v): v is { vaccine: string; date: string; status: string } => Boolean(v.date))
        .sort((a, b) => a.date.localeCompare(b.date));
      const overdue = list.filter((v) => v.status === "OVERDUE").length;
      const due = list.filter((v) => v.status === "DUE").length;
      return {
        patientId: p.patientId,
        name: p.name,
        city: p.city,
        state: p.state,
        total: list.length,
        complete,
        overdue,
        due,
        next: upcoming[0] ?? null,
      };
    })
    .filter((p) => p.overdue > 0 || p.due > 0)
    .sort((a, b) => (a.next?.date ?? "9999").localeCompare(b.next?.date ?? "9999"));

  return ok({ role: "DOCTOR", items, summary: { patientsTracked: patients.length, dueSoon: items.length } });
}
