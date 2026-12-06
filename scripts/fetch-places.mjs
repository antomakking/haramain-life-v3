/**
 * Ambil hotel & tempat makan radius 10 km dari Ka'bah / Masjid Nabawi dari OpenStreetMap
 * (Overpass) lalu simpan ke public/data/places/<kota>-<jenis>.json.
 *
 * Dijalankan GitHub Actions sebulan sekali (.github/workflows/places.yml), hasilnya
 * diajukan sebagai PR. Server Overpass publik sering sibuk, jadi aplikasi membaca
 * berkas statis ini lebih dulu dan tidak bergantung pada Overpass saat dibuka.
 * Bila satu kombinasi gagal, berkas lamanya dibiarkan apa adanya.
 */
import { mkdir, writeFile } from 'node:fs/promises';

const CENTER = { makkah: [21.422487, 39.826206], madinah: [24.467215, 39.610885] };
const RADIUS_M = 10_000;
const MAX_ITEMS = 800;
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function distM(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

function query(city, kind) {
  const [lat, lon] = CENTER[city];
  const around = `(around:${RADIUS_M},${lat},${lon})`;
  const f =
    kind === 'hotel'
      ? `nwr["tourism"~"^(hotel|apartment|guest_house|hostel|motel)$"]["name"]${around};`
      : `nwr["amenity"~"^(restaurant|fast_food|cafe|food_court)$"]["name"]${around};`;
  return `[out:json][timeout:120];(${f});out center tags 5000;`;
}

async function overpass(q) {
  const errors = [];
  for (let round = 0; round < 4; round++) {
    for (const url of ENDPOINTS) {
      try {
        const res = await fetch(`${url}?data=${encodeURIComponent(q)}`, {
          headers: { accept: 'application/json', 'user-agent': 'HaramainLife/3.0 (+https://haramainlife.com)' },
          signal: AbortSignal.timeout(150_000),
        });
        const text = await res.text();
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!text.trimStart().startsWith('{')) throw new Error(text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120));
        const json = JSON.parse(text);
        if (!json.elements?.length) throw new Error(json.remark ?? 'tanpa data');
        return json.elements;
      } catch (e) {
        errors.push(`${new URL(url).host}: ${e.message}`);
      }
    }
    await sleep(30_000);
  }
  throw new Error(errors.join(' | '));
}

const pickName = (t) => t['name:id'] || t['name:en'] || t.name;

function normalize(els, city, kind) {
  const seen = new Set();
  const out = [];
  for (const el of els) {
    const t = el.tags ?? {};
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat == null || lon == null || !t.name) continue;
    const name = pickName(t);
    const key = `${name.toLowerCase()}|${lat.toFixed(3)}|${lon.toFixed(3)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const stars = Number.parseInt(t.stars ?? '', 10);
    out.push({
      id: `${el.type[0]}${el.id}`,
      name,
      name_en: t['name:en'] && t['name:en'] !== name ? t['name:en'] : null,
      name_ar: t['name:ar'] && t['name:ar'] !== name ? t['name:ar'] : /[؀-ۿ]/.test(t.name) && t.name !== name ? t.name : null,
      lat: +lat.toFixed(6),
      lon: +lon.toFixed(6),
      dist: distM(CENTER[city], [lat, lon]),
      type: kind === 'hotel' ? t.tourism : t.amenity,
      cuisine: t.cuisine ?? null,
      stars: Number.isFinite(stars) && stars > 0 && stars <= 7 ? stars : null,
      phone: t.phone ?? t['contact:phone'] ?? null,
      website: t.website ?? t['contact:website'] ?? null,
      hours: t.opening_hours ?? null,
    });
  }
  return out.sort((a, b) => a.dist - b.dist).slice(0, MAX_ITEMS);
}

await mkdir('public/data/places', { recursive: true });
let ok = 0;
for (const city of ['makkah', 'madinah']) {
  for (const kind of ['hotel', 'kuliner']) {
    try {
      const places = normalize(await overpass(query(city, kind)), city, kind);
      await writeFile(
        `public/data/places/${city}-${kind}.json`,
        JSON.stringify({ city, kind, radius_m: RADIUS_M, source: 'OpenStreetMap', generated_at: new Date().toISOString(), places }) + '\n',
      );
      console.log(`${city}-${kind}: ${places.length} tempat`);
      ok++;
    } catch (e) {
      console.error(`${city}-${kind} GAGAL: ${e.message}`);
    }
    await sleep(10_000);
  }
}
if (ok === 0) process.exit(1);
