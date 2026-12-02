/**
 * Jadwal shalat untuk lokasi mana pun (Makkah, Madinah, kota-kota Indonesia, atau GPS).
 * Metode otomatis: Arab Saudi → Umm Al-Qura, Indonesia → Kemenag RI (Subuh 20°, Isya 18°,
 * ihtiyath 2 menit), Malaysia/Singapura → JAKIM/MUIS (20°/18°), lainnya → Muslim World League.
 */
import { useSyncExternalStore } from 'react';
import { CalculationMethod, CalculationParameters, Coordinates, PrayerTimes, Qibla, Rounding } from 'adhan';

export type Country = 'SA' | 'ID' | 'MY' | 'SG' | 'other';
export interface PrayerLoc {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  tz: string;
  country: Country;
}
export type MethodId = 'auto' | 'ummalqura' | 'kemenag' | 'jakim' | 'mwl' | 'egypt';
export interface PrayerSettings {
  method: MethodId;
  /** Koreksi tanggal Hijriah (hari). */
  hijriShift: -1 | 0 | 1;
}

export type RowKey = 'fajr' | 'sunrise' | 'dhuha' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'midnight' | 'lastThird';
export const OBLIGATORY: RowKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const L = (id: string, name: string, region: string, lat: number, lng: number, tz: string, country: Country): PrayerLoc => ({ id, name, region, lat, lng, tz, country });

export const PRESET_LOCS: PrayerLoc[] = [
  L('makkah', 'Makkah Al-Mukarramah', 'Arab Saudi', 21.422487, 39.826206, 'Asia/Riyadh', 'SA'),
  L('madinah', 'Madinah Al-Munawwarah', 'Arab Saudi', 24.467215, 39.610885, 'Asia/Riyadh', 'SA'),
  L('jeddah', 'Jeddah', 'Arab Saudi', 21.5433, 39.1728, 'Asia/Riyadh', 'SA'),
  L('thaif', 'Thaif', 'Arab Saudi', 21.2703, 40.4158, 'Asia/Riyadh', 'SA'),
  L('riyadh', 'Riyadh', 'Arab Saudi', 24.7136, 46.6753, 'Asia/Riyadh', 'SA'),
  L('banda-aceh', 'Banda Aceh', 'Aceh', 5.5483, 95.3238, 'Asia/Jakarta', 'ID'),
  L('medan', 'Medan', 'Sumatera Utara', 3.5952, 98.6722, 'Asia/Jakarta', 'ID'),
  L('padang', 'Padang', 'Sumatera Barat', -0.9471, 100.4172, 'Asia/Jakarta', 'ID'),
  L('pekanbaru', 'Pekanbaru', 'Riau', 0.5071, 101.4478, 'Asia/Jakarta', 'ID'),
  L('batam', 'Batam', 'Kepulauan Riau', 1.0456, 104.0305, 'Asia/Jakarta', 'ID'),
  L('jambi', 'Jambi', 'Jambi', -1.6101, 103.6131, 'Asia/Jakarta', 'ID'),
  L('palembang', 'Palembang', 'Sumatera Selatan', -2.9761, 104.7754, 'Asia/Jakarta', 'ID'),
  L('bengkulu', 'Bengkulu', 'Bengkulu', -3.7928, 102.2608, 'Asia/Jakarta', 'ID'),
  L('lampung', 'Bandar Lampung', 'Lampung', -5.3971, 105.2668, 'Asia/Jakarta', 'ID'),
  L('jakarta', 'Jakarta', 'DKI Jakarta', -6.2088, 106.8456, 'Asia/Jakarta', 'ID'),
  L('bogor', 'Bogor', 'Jawa Barat', -6.595, 106.8166, 'Asia/Jakarta', 'ID'),
  L('bekasi', 'Bekasi', 'Jawa Barat', -6.2383, 106.9756, 'Asia/Jakarta', 'ID'),
  L('tangerang', 'Tangerang', 'Banten', -6.1783, 106.6319, 'Asia/Jakarta', 'ID'),
  L('serang', 'Serang', 'Banten', -6.1201, 106.1503, 'Asia/Jakarta', 'ID'),
  L('bandung', 'Bandung', 'Jawa Barat', -6.9175, 107.6191, 'Asia/Jakarta', 'ID'),
  L('semarang', 'Semarang', 'Jawa Tengah', -6.9667, 110.4167, 'Asia/Jakarta', 'ID'),
  L('solo', 'Surakarta (Solo)', 'Jawa Tengah', -7.5755, 110.8243, 'Asia/Jakarta', 'ID'),
  L('yogyakarta', 'Yogyakarta', 'DI Yogyakarta', -7.7956, 110.3695, 'Asia/Jakarta', 'ID'),
  L('surabaya', 'Surabaya', 'Jawa Timur', -7.2575, 112.7521, 'Asia/Jakarta', 'ID'),
  L('malang', 'Malang', 'Jawa Timur', -7.9666, 112.6326, 'Asia/Jakarta', 'ID'),
  L('pontianak', 'Pontianak', 'Kalimantan Barat', -0.0263, 109.3425, 'Asia/Jakarta', 'ID'),
  L('palangkaraya', 'Palangka Raya', 'Kalimantan Tengah', -2.2161, 113.9135, 'Asia/Jakarta', 'ID'),
  L('banjarmasin', 'Banjarmasin', 'Kalimantan Selatan', -3.3186, 114.5944, 'Asia/Makassar', 'ID'),
  L('balikpapan', 'Balikpapan', 'Kalimantan Timur', -1.2379, 116.8529, 'Asia/Makassar', 'ID'),
  L('samarinda', 'Samarinda', 'Kalimantan Timur', -0.5022, 117.1536, 'Asia/Makassar', 'ID'),
  L('denpasar', 'Denpasar', 'Bali', -8.6705, 115.2126, 'Asia/Makassar', 'ID'),
  L('mataram', 'Mataram', 'Nusa Tenggara Barat', -8.5833, 116.1167, 'Asia/Makassar', 'ID'),
  L('kupang', 'Kupang', 'Nusa Tenggara Timur', -10.1772, 123.607, 'Asia/Makassar', 'ID'),
  L('makassar', 'Makassar', 'Sulawesi Selatan', -5.1477, 119.4327, 'Asia/Makassar', 'ID'),
  L('gowa', 'Sungguminasa (Gowa)', 'Sulawesi Selatan', -5.2066, 119.4511, 'Asia/Makassar', 'ID'),
  L('maros', 'Maros', 'Sulawesi Selatan', -5.0055, 119.5732, 'Asia/Makassar', 'ID'),
  L('parepare', 'Parepare', 'Sulawesi Selatan', -4.0135, 119.6255, 'Asia/Makassar', 'ID'),
  L('bone', 'Watampone (Bone)', 'Sulawesi Selatan', -4.5386, 120.3279, 'Asia/Makassar', 'ID'),
  L('palopo', 'Palopo', 'Sulawesi Selatan', -2.9925, 120.1969, 'Asia/Makassar', 'ID'),
  L('kendari', 'Kendari', 'Sulawesi Tenggara', -3.9985, 122.513, 'Asia/Makassar', 'ID'),
  L('palu', 'Palu', 'Sulawesi Tengah', -0.8917, 119.8707, 'Asia/Makassar', 'ID'),
  L('gorontalo', 'Gorontalo', 'Gorontalo', 0.5435, 123.0568, 'Asia/Makassar', 'ID'),
  L('manado', 'Manado', 'Sulawesi Utara', 1.4748, 124.8421, 'Asia/Makassar', 'ID'),
  L('mamuju', 'Mamuju', 'Sulawesi Barat', -2.6748, 118.8885, 'Asia/Makassar', 'ID'),
  L('ternate', 'Ternate', 'Maluku Utara', 0.7893, 127.3772, 'Asia/Jayapura', 'ID'),
  L('ambon', 'Ambon', 'Maluku', -3.6954, 128.1814, 'Asia/Jayapura', 'ID'),
  L('sorong', 'Sorong', 'Papua Barat Daya', -0.8762, 131.2558, 'Asia/Jayapura', 'ID'),
  L('jayapura', 'Jayapura', 'Papua', -2.5916, 140.669, 'Asia/Jayapura', 'ID'),
  L('kuala-lumpur', 'Kuala Lumpur', 'Malaysia', 3.139, 101.6869, 'Asia/Kuala_Lumpur', 'MY'),
  L('singapura', 'Singapura', 'Singapura', 1.3521, 103.8198, 'Asia/Singapore', 'SG'),
];

export const KAABA = { lat: 21.422487, lng: 39.826206 };

export function countryFromTz(tz: string): Country {
  if (/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(tz)) return 'ID';
  if (tz === 'Asia/Riyadh') return 'SA';
  if (tz === 'Asia/Kuala_Lumpur' || tz === 'Asia/Kuching') return 'MY';
  if (tz === 'Asia/Singapore') return 'SG';
  return 'other';
}

// ---------- penyimpanan (localStorage + subscribe) ----------
const LOC_KEY = 'hl-prayer-loc';
const SET_KEY = 'hl-prayer-settings';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

let locCache: PrayerLoc | null = null;
export function getPrayerLoc(): PrayerLoc {
  if (locCache) return locCache;
  const saved = readJson<PrayerLoc>(LOC_KEY);
  if (saved && typeof saved.lat === 'number' && typeof saved.lng === 'number' && saved.tz) {
    locCache = saved;
  } else {
    const city = readJson<string>('haramain_city');
    locCache = PRESET_LOCS[city === 'madinah' ? 1 : 0];
  }
  return locCache;
}
export function setPrayerLoc(loc: PrayerLoc) {
  locCache = loc;
  try {
    localStorage.setItem(LOC_KEY, JSON.stringify(loc));
  } catch {}
  emit();
}

const DEFAULT_SETTINGS: PrayerSettings = { method: 'auto', hijriShift: 0 };
let setCache: PrayerSettings | null = null;
export function getPrayerSettings(): PrayerSettings {
  if (!setCache) setCache = { ...DEFAULT_SETTINGS, ...(readJson<PrayerSettings>(SET_KEY) ?? {}) };
  return setCache;
}
export function setPrayerSettings(s: PrayerSettings) {
  setCache = s;
  try {
    localStorage.setItem(SET_KEY, JSON.stringify(s));
  } catch {}
  emit();
}

export function usePrayerLoc(): PrayerLoc {
  return useSyncExternalStore(subscribe, getPrayerLoc, getPrayerLoc);
}
export function usePrayerSettings(): PrayerSettings {
  return useSyncExternalStore(subscribe, getPrayerSettings, getPrayerSettings);
}

// ---------- perhitungan ----------
export function resolveMethod(loc: PrayerLoc, s: PrayerSettings): Exclude<MethodId, 'auto'> {
  if (s.method !== 'auto') return s.method;
  if (loc.country === 'SA') return 'ummalqura';
  if (loc.country === 'ID') return 'kemenag';
  if (loc.country === 'MY' || loc.country === 'SG') return 'jakim';
  return 'mwl';
}

function params(method: Exclude<MethodId, 'auto'>): CalculationParameters {
  switch (method) {
    case 'ummalqura':
      return CalculationMethod.UmmAlQura();
    case 'kemenag': {
      // Kemenag RI: Subuh -20°, Isya -18°, ihtiyath +2 menit (terbit -2 menit)
      const p = new CalculationParameters('Other', 20, 18);
      p.methodAdjustments = { fajr: 2, sunrise: -2, dhuhr: 2, asr: 2, maghrib: 2, isha: 2 };
      p.rounding = Rounding.Up;
      return p;
    }
    case 'jakim':
      return CalculationMethod.Singapore();
    case 'egypt':
      return CalculationMethod.Egyptian();
    default:
      return CalculationMethod.MuslimWorldLeague();
  }
}

/** Tanggal kalender (y, m 0-11, d) pada zona waktu tertentu. */
export function datePartsIn(tz: string, instant: Date): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(instant);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: g('year'), m: g('month') - 1, d: g('day') };
}

export function fmtTime(tz: string, d: Date, seconds = false): string {
  return d.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, hour12: false });
}

function isRamadan(instant: Date): boolean {
  try {
    const p = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { month: 'numeric', timeZone: 'Asia/Riyadh' }).formatToParts(instant);
    return Number(p.find((x) => x.type === 'month')?.value) === 9;
  } catch {
    return false;
  }
}

export interface DayRow {
  key: RowKey;
  time: Date;
  label: string;
}

/** Jadwal lengkap untuk tanggal (y, m, d) pada lokasi tersebut. */
export function computeDay(loc: PrayerLoc, s: PrayerSettings, y: number, m: number, d: number): DayRow[] {
  const coords = new Coordinates(loc.lat, loc.lng);
  const method = resolveMethod(loc, s);
  const day = new Date(y, m, d, 12);
  const pt = new PrayerTimes(coords, day, params(method));
  let isha = pt.isha;
  if (method === 'ummalqura' && isRamadan(pt.dhuhr)) isha = new Date(pt.maghrib.getTime() + 120 * 60000);
  // Malam: dari Maghrib hingga Subuh esok hari
  const next = new PrayerTimes(coords, new Date(y, m, d + 1, 12), params(method));
  const night = next.fajr.getTime() - pt.maghrib.getTime();
  const times: Record<RowKey, Date> = {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuha: new Date(pt.sunrise.getTime() + 15 * 60000),
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha,
    midnight: new Date(pt.maghrib.getTime() + night / 2),
    lastThird: new Date(pt.maghrib.getTime() + (night * 2) / 3),
  };
  const order: RowKey[] = ['fajr', 'sunrise', 'dhuha', 'dhuhr', 'asr', 'maghrib', 'isha', 'midnight', 'lastThird'];
  return order.map((key) => ({ key, time: times[key], label: fmtTime(loc.tz, times[key]) }));
}

/** Jadwal hari ini (+offset hari) menurut tanggal setempat. */
export function computeToday(loc: PrayerLoc, s: PrayerSettings, now: Date, offset = 0): DayRow[] {
  const { y, m, d } = datePartsIn(loc.tz, now);
  return computeDay(loc, s, y, m, d + offset);
}

export function qiblaBearing(loc: { lat: number; lng: number }): number {
  return Qibla(new Coordinates(loc.lat, loc.lng));
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Nama tempat dari koordinat (OpenStreetMap Nominatim). */
export async function reverseGeocode(lat: number, lng: number, lang: string): Promise<{ name: string; region: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}&accept-language=${lang === 'en' ? 'en' : 'id'}`,
    );
    if (!res.ok) return null;
    const j = (await res.json()) as { address?: Record<string, string> };
    const a = j.address ?? {};
    const name = a.village || a.suburb || a.neighbourhood || a.town || a.city_district || a.city || a.county || '';
    const district = a.city_district || a.county || a.city || '';
    const region = [district !== name ? district : '', a.state].filter(Boolean).join(' - ');
    return name ? { name, region } : null;
  } catch {
    return null;
  }
}
