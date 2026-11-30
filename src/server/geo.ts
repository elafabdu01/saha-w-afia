/** Sudan city/state coordinates for the doctor locator and registration. */

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** city -> [state, lat, lng] — correct state/city pairs of Sudan. */
export const CITY_COORDS: Record<string, { state: string; lat: number; lng: number }> = {
  "Khartoum": { state: "Khartoum", lat: 15.5007, lng: 32.5599 },
  "Omdurman": { state: "Khartoum", lat: 15.6446, lng: 32.4789 },
  "Bahri": { state: "Khartoum", lat: 15.6262, lng: 32.5353 },
  "Port Sudan": { state: "Red Sea", lat: 19.6297, lng: 37.2184 },
  "Kassala": { state: "Kassala", lat: 15.4515, lng: 36.4023 },
  "Gedaref": { state: "Gedaref", lat: 14.0353, lng: 35.3767 },
  "Wad Madani": { state: "Gezira", lat: 14.4017, lng: 33.5238 },
  "Atbara": { state: "River Nile", lat: 17.6978, lng: 33.9784 },
  "Shendi": { state: "River Nile", lat: 16.6913, lng: 33.4263 },
  "Dongola": { state: "Northern", lat: 19.1689, lng: 30.4785 },
  "El Obeid": { state: "North Kordofan", lat: 13.1842, lng: 30.2138 },
  "Nyala": { state: "South Darfur", lat: 12.0484, lng: 24.8817 },
  "El Fasher": { state: "North Darfur", lat: 13.6279, lng: 25.3614 },
  "Kusti": { state: "White Nile", lat: 13.1667, lng: 32.6667 },
  "Sennar": { state: "Sennar", lat: 13.5675, lng: 33.9344 },
  "Damazin": { state: "Blue Nile", lat: 11.7667, lng: 34.35 },
  "Kadugli": { state: "South Kordofan", lat: 11.015, lng: 29.657 },
  "Fula": { state: "West Kordofan", lat: 11.7347, lng: 28.3544 },
  "El Geneina": { state: "West Darfur", lat: 13.45, lng: 22.45 },
  "Ed Daein": { state: "East Darfur", lat: 11.4667, lng: 26.1333 },
  "Zalingei": { state: "Central Darfur", lat: 12.9, lng: 23.47 },
};

/** Look up coordinates for a city name (case-insensitive). */
export function coordsForCity(city: string | null | undefined): GeoPoint | null {
  if (!city) return null;
  const hit = CITY_COORDS[city.trim()];
  if (hit) return { lat: hit.lat, lng: hit.lng };
  const lower = city.trim().toLowerCase();
  const key = Object.keys(CITY_COORDS).find((k) => k.toLowerCase() === lower);
  return key ? { lat: CITY_COORDS[key].lat, lng: CITY_COORDS[key].lng } : null;
}

/** Haversine great-circle distance in kilometres. */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}
