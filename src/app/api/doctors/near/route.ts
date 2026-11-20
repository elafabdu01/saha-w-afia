import { db } from "@/lib/db";
import { getAuth } from "@/server/session";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";
import { coordsForCity, haversineKm } from "@/server/geo";

export const dynamic = "force-dynamic";

/** GET /api/doctors/near — all doctors sorted by distance from the caller. */
export async function GET(req: Request) {
  await ensureSeeded();
  const auth = await getAuth(req);
  if (!auth) return fail(401, "AUTH_REQUIRED", "Your session has expired. Please sign in again.");

  const me = await db.user.findUnique({ where: { id: auth.sub } });
  const doctors = await db.user.findMany({
    where: { role: "DOCTOR" },
    orderBy: { name: "asc" },
  });

  const origin =
    me?.lat != null && me?.lng != null
      ? { lat: me.lat, lng: me.lng }
      : coordsForCity(me?.city);

  const items = doctors
    .map((d) => {
      const docPoint =
        d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : coordsForCity(d.city);
      const distanceKm =
        origin && docPoint ? haversineKm(origin, docPoint) : null;
      return {
        id: d.id,
        name: d.name,
        email: d.email,
        phone: d.phone,
        specialization: d.specialization,
        qualification: d.qualification,
        yearsExperience: d.yearsExperience,
        hospital: d.hospital,
        city: d.city,
        state: d.state,
        lat: docPoint?.lat ?? null,
        lng: docPoint?.lng ?? null,
        isAvailable: d.isAvailable,
        distanceKm,
      };
    })
    .sort((a, b) => {
      if (a.distanceKm == null && b.distanceKm == null) return a.name.localeCompare(b.name);
      if (a.distanceKm == null) return 1;
      if (b.distanceKm == null) return -1;
      return a.distanceKm - b.distanceKm || a.name.localeCompare(b.name);
    });

  return ok({
    origin: origin
      ? { lat: origin.lat, lng: origin.lng, city: me?.city ?? null, state: me?.state ?? null }
      : null,
    items,
  });
}
