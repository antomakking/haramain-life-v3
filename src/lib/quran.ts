/**
 * Al-Qur'an Mushaf Madinah: posisi ayat/halaman, teks (api.alquran.cloud),
 * penanda batas bacaan & catatan tadarus (perangkat + Supabase), statistik rekap.
 */
import { JUZ_START, PAGE_START, SURAH, TOTAL_AYAH, TOTAL_PAGES } from '../data/quranMeta';

// ───────────── Posisi ─────────────

/** Cari indeks terbesar i dengan arr[i] <= v (arr urut naik). */
function floorIndex(arr: number[], v: number): number {
  let lo = 0;
  let hi = arr.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (arr[mid] <= v) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export const clampAyah = (a: number) => Math.min(TOTAL_AYAH, Math.max(1, Math.round(a)));
export const pageOfAyah = (ayah: number) => floorIndex(PAGE_START, clampAyah(ayah)) + 1;
export const juzOfAyah = (ayah: number) => floorIndex(JUZ_START, clampAyah(ayah)) + 1;
export const surahOfAyah = (ayah: number) => floorIndex(SURAH.map((s) => s[3]), clampAyah(ayah)) + 1;
export const firstAyahOfPage = (page: number) => PAGE_START[page - 1];
export const lastAyahOfPage = (page: number) => (page >= TOTAL_PAGES ? TOTAL_AYAH : PAGE_START[page] - 1);
export const pageOfSurah = (surah: number) => pageOfAyah(SURAH[surah - 1][3]);
export const pageOfJuz = (juz: number) => pageOfAyah(JUZ_START[juz - 1]);

/** Surah & nomor ayat dalam surah untuk ID ayat global. */
export function surahAyah(ayah: number): { surah: number; ayah: number; name: string; arabic: string } {
  const s = surahOfAyah(ayah);
  const [name, arabic, , first] = SURAH[s - 1];
  return { surah: s, ayah: ayah - first + 1, name, arabic };
}

/** Posisi pecahan dalam satuan halaman: awal ayat ke-n (0 = awal mushaf, 604 = akhir). */
export function pagePosition(ayahStart: number): number {
  if (ayahStart > TOTAL_AYAH) return TOTAL_PAGES;
  const p = pageOfAyah(ayahStart);
  const first = firstAyahOfPage(p);
  const count = lastAyahOfPage(p) - first + 1;
  return p - 1 + (ayahStart - first) / count;
}

/** Jumlah halaman (pecahan) dari ayat `from` sampai `to` (inklusif). */
export const pagesBetween = (from: number, to: number) => Math.max(0, pagePosition(to + 1) - pagePosition(from));

// ───────────── Teks ─────────────

export interface Ayah {
  number: number;
  numberInSurah: number;
  surah: number;
  text: string;
  /** Basmalah yang dipisah dari ayat pertama (selain Al-Fatihah & At-Taubah). */
  bismillah?: string;
  juz: number;
  sajda: boolean;
}

const BASMALAH = /^(بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ|بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ)\s*/;
const API = 'https://api.alquran.cloud/v1/page';

interface ApiAyah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  sajda: boolean | object;
  surah: { number: number };
}

export async function fetchPageText(page: number): Promise<Ayah[]> {
  const res = await fetch(`${API}/${page}/quran-uthmani`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { data: { ayahs: ApiAyah[] } };
  return json.data.ayahs.map((a) => {
    let text = a.text;
    let bismillah: string | undefined;
    if (a.numberInSurah === 1 && a.surah.number !== 1 && a.surah.number !== 9) {
      const m = text.match(BASMALAH);
      if (m) {
        bismillah = m[1];
        text = text.slice(m[0].length);
      }
    }
    return { number: a.number, numberInSurah: a.numberInSurah, surah: a.surah.number, text, bismillah, juz: a.juz, sajda: Boolean(a.sajda) };
  });
}

/** Terjemahan Kementerian Agama RI per halaman: map ID ayat → teks. */
export async function fetchPageTranslation(page: number): Promise<Record<number, string>> {
  const res = await fetch(`${API}/${page}/id.indonesian`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { data: { ayahs: { number: number; text: string }[] } };
  return Object.fromEntries(json.data.ayahs.map((a) => [a.number, a.text]));
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const toArabicDigits = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

// ───────────── Penyimpanan ─────────────

export interface TadarusLog {
  id: string;
  /** YYYY-MM-DD menurut jam perangkat. */
  read_on: string;
  from_ayah: number | null;
  to_ayah: number | null;
  ayahs: number | null;
  pages: number;
  source: 'mark' | 'manual';
  created_at: string;
  /** Sudah tersimpan di akun (Supabase). */
  synced?: boolean;
}

export interface QuranMark {
  ayah: number;
  updated_at: string;
}

export interface QuranStore {
  mark: QuranMark | null;
  logs: TadarusLog[];
  /** ID log yang dihapus saat luring, untuk dihapus juga di akun. */
  deleted: string[];
  /** Penanda sudah dikirim ke akun. */
  markSynced?: boolean;
}

const KEY = 'haramain_quran';
const EMPTY: QuranStore = { mark: null, logs: [], deleted: [] };

export function loadStore(): QuranStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const s = JSON.parse(raw) as Partial<QuranStore>;
    return { mark: s.mark ?? null, logs: Array.isArray(s.logs) ? s.logs : [], deleted: Array.isArray(s.deleted) ? s.deleted : [], markSynced: s.markSynced };
  } catch {
    return { ...EMPTY };
  }
}

export function saveStore(s: QuranStore): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* penyimpanan penuh/tidak tersedia */
  }
  window.dispatchEvent(new Event('haramain-quran'));
}

export const todayLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const uuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });

export function newLog(p: Omit<TadarusLog, 'id' | 'created_at' | 'synced'>): TadarusLog {
  return { ...p, pages: Math.round(p.pages * 100) / 100, id: uuid(), created_at: new Date().toISOString(), synced: false };
}

/**
 * Ayat yang dibaca bila penanda dipindah dari `prev` ke `next`.
 * khatam=true: membaca sampai akhir mushaf lalu mulai lagi dari awal.
 */
export function readingRange(prev: number, next: number, khatam: boolean): { from: number; to: number; ayahs: number; pages: number } | null {
  if (next > prev) return { from: prev + 1, to: next, ayahs: next - prev, pages: pagesBetween(prev + 1, next) };
  if (khatam) {
    const ayahs = TOTAL_AYAH - prev + next;
    const pages = (prev < TOTAL_AYAH ? pagesBetween(prev + 1, TOTAL_AYAH) : 0) + pagesBetween(1, next);
    return { from: prev + 1 > TOTAL_AYAH ? 1 : prev + 1, to: next, ayahs, pages };
  }
  return null;
}

// ───────────── Statistik ─────────────

export type Period = 'day' | 'week' | 'month' | 'year';

const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
/** Senin sebagai awal pekan. */
const weekStart = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

export function bucketKey(day: string, period: Period): string {
  const d = parseDay(day);
  if (period === 'day') return day;
  if (period === 'week') return todayLocal(weekStart(d));
  if (period === 'month') return day.slice(0, 7);
  return day.slice(0, 4);
}

export interface Bucket {
  key: string;
  /** Tanggal awal ember. */
  start: Date;
  pages: number;
  ayahs: number;
  sessions: number;
}

const COUNTS: Record<Period, number> = { day: 14, week: 12, month: 12, year: 5 };

/** Ember berurutan (terlama → terbaru) untuk grafik, termasuk yang kosong. */
export function buckets(logs: TadarusLog[], period: Period, now = new Date()): Bucket[] {
  const n = COUNTS[period];
  const list: Bucket[] = [];
  for (let i = n - 1; i >= 0; i--) {
    let start: Date;
    if (period === 'day') start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    else if (period === 'week') {
      start = weekStart(now);
      start.setDate(start.getDate() - 7 * i);
    } else if (period === 'month') start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    else start = new Date(now.getFullYear() - i, 0, 1);
    list.push({ key: bucketKey(todayLocal(start), period), start, pages: 0, ayahs: 0, sessions: 0 });
  }
  const idx = new Map(list.map((b, i) => [b.key, i]));
  for (const l of logs) {
    const i = idx.get(bucketKey(l.read_on, period));
    if (i === undefined) continue;
    list[i].pages += l.pages;
    list[i].ayahs += l.ayahs ?? 0;
    list[i].sessions += 1;
  }
  return list;
}

export interface Summary {
  totalPages: number;
  totalAyahs: number;
  activeDays: number;
  /** Rata-rata halaman per hari sejak catatan pertama. */
  avgPerDay: number;
  avgPerWeek: number;
  avgPerMonth: number;
  /** Hari berturut-turut bertadarus sampai hari ini (atau kemarin). */
  streak: number;
  bestStreak: number;
  /** Jumlah khatam setara (total halaman / 604). */
  khatam: number;
  firstDay: string | null;
}

export function summarize(logs: TadarusLog[], now = new Date()): Summary {
  const byDay = new Map<string, number>();
  let totalPages = 0;
  let totalAyahs = 0;
  for (const l of logs) {
    totalPages += l.pages;
    totalAyahs += l.ayahs ?? 0;
    byDay.set(l.read_on, (byDay.get(l.read_on) ?? 0) + l.pages);
  }
  const days = [...byDay.keys()].sort();
  const firstDay = days[0] ?? null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const spanDays = firstDay ? Math.max(1, Math.round((today.getTime() - parseDay(firstDay).getTime()) / 86400000) + 1) : 0;

  // Hari beruntun
  let streak = 0;
  const cursor = new Date(today);
  if (!byDay.has(todayLocal(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (byDay.has(todayLocal(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  let bestStreak = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const d of days) {
    const cur = parseDay(d);
    run = prev && Math.round((cur.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    prev = cur;
  }

  return {
    totalPages,
    totalAyahs,
    activeDays: byDay.size,
    avgPerDay: spanDays ? totalPages / spanDays : 0,
    avgPerWeek: spanDays ? (totalPages / spanDays) * 7 : 0,
    avgPerMonth: spanDays ? (totalPages / spanDays) * 30.44 : 0,
    streak,
    bestStreak,
    khatam: totalPages / TOTAL_PAGES,
    firstDay,
  };
}

/** Format angka halaman: 1 desimal bila pecahan. */
export const fmtPages = (n: number, lang: string) =>
  new Intl.NumberFormat(lang === 'en' ? 'en' : 'id-ID', { maximumFractionDigits: n >= 100 ? 0 : 1 }).format(n);
