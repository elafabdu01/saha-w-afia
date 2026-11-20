import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";

export const dynamic = "force-dynamic";

/**
 * GET /api/stats/spread — disease x state case matrix for the dashboard
 * heatmap, plus the ranked top diseases.
 */
export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const rows = await db.patientRecord.findMany({ select: { disease: true, state: true } });

  const diseases = new Map<string, Map<string, number>>();
  const stateTotals = new Map<string, number>();

  for (const r of rows) {
    if (!diseases.has(r.disease)) diseases.set(r.disease, new Map());
    const states = diseases.get(r.disease)!;
    states.set(r.state, (states.get(r.state) ?? 0) + 1);
    stateTotals.set(r.state, (stateTotals.get(r.state) ?? 0) + 1);
  }

  const diseaseTotals = [...diseases.entries()]
    .map(([disease, states]) => ({
      disease,
      total: [...states.values()].reduce((a, b) => a + b, 0),
    }))
    .sort((a, b) => b.total - a.total || a.disease.localeCompare(b.disease));

  const topDiseases = diseaseTotals.slice(0, 8).map((d) => d.disease);
  const states = [...stateTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([state]) => state);

  const matrix = topDiseases.map((disease) => ({
    disease,
    states: states.map((s) => ({
      state: s,
      value: diseases.get(disease)?.get(s) ?? 0,
    })),
  }));

  return ok({
    diseases: diseaseTotals.map((d) => ({ label: d.disease, value: d.total })),
    states: states.map((s) => ({ label: s, value: stateTotals.get(s) ?? 0 })),
    matrix,
    total: rows.length,
  });
}
