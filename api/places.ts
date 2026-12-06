/**
 * GET /api/places?city=makkah|madinah&kind=hotel|kuliner
 * Hotel / tempat makan dalam radius 10 km dari Ka'bah / Masjid Nabawi,
 * diambil dari OpenStreetMap (Overpass API, gratis, data ODbL).
 * Hasil diurutkan dari yang terdekat dan di-cache di CDN beberapa hari.
 */
const CENTER = {
  makkah: [21.422487, 39.826206],
  madinah: [24.467215, 39.610885],
} as const;

const RADIUS_M = 10_000;
const MAX_ITEMS = 600;

// Beberapa server Overpass publik; dicoba berurutan bila ada yang sibuk/mati.
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

type City = keyof typeof CENTER;
type Kind = 'hotel' | 'kuliner';

interface OsmEl {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface OsmPlace {
  id: string;
  name: string;
  name_en: string | null;
  name_ar: string | null;
  lat: number;
  lon: number;
  dist: number;
  /** tourism=* (hotel) atau amenity=* (kuliner) */
  type: string;
  cuisine: string | null;
  stars: number | null;
  phone: string | null;
  website: string | null;
  hours: string | null;
}

function distM(a: readonly [number, number], b: [number, number]) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

function query(city: City, kind: Kind) {
  const [lat, lon] = CENTER[city];
  const around = `(around:${RADIUS_M},${lat},${lon})`;
  const filter =
    kind === 'hotel'
      ? `nwr["tourism"~"^(hotel|apartment|guest_house|hostel|motel)$"]["name"]${around};`
      : `nwr["amenity"~"^(restaurant|fast_food|cafe|food_court)$"]["name"]${around};`;
  return `[out:json][timeout:40];(${filter});out center tags 3000;`;
}

async function overpass(q: string): Promise<OsmEl[]> {
  const errors: string[] = [];
  for (const url of ENDPOINTS) {
    try {
      // GET lebih didukung semua server Overpass dibanding POST
      const res = await fetch(`${url}?data=${encodeURIComponent(q)}`, {
        headers: { accept: 'application/json', 'user-agent': 'HaramainLife/3.0 (+https://haramainlife.com)' },
        signal: AbortSignal.timeout(25_000),
      });
      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!text.trimStart().startsWith('{')) throw new Error(text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120));
      const json = JSON.parse(text) as { elements?: OsmEl[]; remark?: string };
      if (!json.elements?.length) throw new Error(json.remark ?? 'tanpa data');
      return json.elements;
    } catch (e) {
      errors.push(`${new URL(url).host}: ${(e as Error).message}`);
    }
  }
  throw new Error(errors.join(' | '));
}

const pickName = (t: Record<string, string>) => t['name:id'] || t['name:en'] || t.name;

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const city = (url.searchParams.get('city') === 'madinah' ? 'madinah' : 'makkah') as City;
  const kind = (url.searchParams.get('kind') === 'kuliner' ? 'kuliner' : 'hotel') as Kind;

  try {
    const els = await overpass(query(city, kind));
    const seen = new Set<string>();
    const places: OsmPlace[] = [];
    for (const el of els) {
      const t = el.tags ?? {};
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (lat == null || lon == null || !t.name) continue;
      const name = pickName(t);
      // Satu nama di titik yang hampir sama (node + gedung) cukup sekali
      const key = `${name.toLowerCase()}|${lat.toFixed(3)}|${lon.toFixed(3)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const stars = Number.parseInt(t.stars ?? '', 10);
      places.push({
        id: `${el.type[0]}${el.id}`,
        name,
        name_en: t['name:en'] && t['name:en'] !== name ? t['name:en'] : null,
        name_ar: t['name:ar'] && t['name:ar'] !== name ? t['name:ar'] : /[؀-ۿ]/.test(t.name) && t.name !== name ? t.name : null,
        lat,
        lon,
        dist: distM(CENTER[city], [lat, lon]),
        type: kind === 'hotel' ? t.tourism : t.amenity,
        cuisine: t.cuisine ?? null,
        stars: Number.isFinite(stars) && stars > 0 && stars <= 7 ? stars : null,
        phone: t.phone ?? t['contact:phone'] ?? null,
        website: t.website ?? t['contact:website'] ?? null,
        hours: t.opening_hours ?? null,
      });
    }
    places.sort((a, b) => a.dist - b.dist);
    return new Response(JSON.stringify({ city, kind, radius_m: RADIUS_M, places: places.slice(0, MAX_ITEMS), source: 'OpenStreetMap', generated_at: new Date().toISOString() }), {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        // Data OSM jarang berubah: cache 3 hari, tetap disajikan (basi) sampai 14 hari sambil diperbarui
        'cache-control': 'public, s-maxage=259200, stale-while-revalidate=1209600',
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e), places: [] }), {
      status: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=60' },
    });
  }
}
