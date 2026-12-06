/** Hotel & tempat makan radius 10 km dari /api/places (OpenStreetMap). */
import type { City } from './prayer';
import type { PlaceKind } from '../data/hotelKuliner';

export interface OsmPlace {
  id: string;
  name: string;
  name_en: string | null;
  name_ar: string | null;
  lat: number;
  lon: number;
  dist: number;
  type: string;
  cuisine: string | null;
  stars: number | null;
  phone: string | null;
  website: string | null;
  hours: string | null;
}

const key = (city: City, kind: PlaceKind) => `hl:places:${city}:${kind}`;

/** Data tersimpan di perangkat (untuk tampil instan / saat offline). */
export function cachedPlaces(city: City, kind: PlaceKind): OsmPlace[] | null {
  try {
    const raw = localStorage.getItem(key(city, kind));
    if (!raw) return null;
    const { places } = JSON.parse(raw) as { at: number; places: OsmPlace[] };
    return Array.isArray(places) && places.length ? places : null;
  } catch {
    return null;
  }
}

export async function fetchPlaces(city: City, kind: PlaceKind): Promise<OsmPlace[]> {
  const res = await fetch(`/api/places?city=${city}&kind=${kind}`);
  const json = (await res.json().catch(() => ({}))) as { places?: OsmPlace[]; error?: string };
  if (!res.ok || !json.places?.length) throw new Error(json.error || `HTTP ${res.status}`);
  try {
    localStorage.setItem(key(city, kind), JSON.stringify({ at: Date.now(), places: json.places }));
  } catch {
    /* penyimpanan penuh */
  }
  return json.places;
}
