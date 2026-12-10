/**
 * Aktivitas per akun untuk Dasbor Admin: sesi, fitur yang dipakai, lama penggunaan, aksi.
 * Sumber: tabel page_views & events (dibaca admin lewat RLS).
 * Lama penggunaan memakai event "page_time" (detik halaman terlihat di layar) bila ada;
 * untuk data lama dipakai perkiraan dari jarak antar-halaman (maks. 10 menit).
 */
import { supabase } from './supabase';

export interface ViewRow {
  path: string;
  created_at: string;
}
export interface ActRow {
  name: string;
  path: string | null;
  props: Record<string, unknown> | null;
  created_at: string;
}

const PAGE = 1000;
const MAX_ROWS = 5000;

async function fetchAll<T>(table: 'page_views' | 'events', cols: string, userId: string, sinceIso: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select(cols)
      .eq('user_id', userId)
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

export async function fetchUserActivity(userId: string, days: number): Promise<{ views: ViewRow[]; acts: ActRow[] }> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const [views, acts] = await Promise.all([
    fetchAll<ViewRow>('page_views', 'path, created_at', userId, since),
    fetchAll<ActRow>('events', 'name, path, props, created_at', userId, since),
  ]);
  return { views, acts };
}

/** Kelompok fitur berdasarkan awalan alamat halaman (yang terpanjang menang). */
const FEATURES: [string, string][] = [
  ['/', 'Beranda'],
  ['/store', 'Store'],
  ['/masuk', 'Masuk / Daftar'],
  ['/riwayat', 'Riwayat'],
  ['/profil', 'Profil'],
  ['/live', 'Live Haramain'],
  ['/jadwal-shalat', 'Jadwal Shalat'],
  ['/jadwal-shalat/kalender', 'Kalender Shalat'],
  ['/jadwal-shalat/kiblat', 'Arah Kiblat'],
  ['/cuaca', 'Cuaca'],
  ['/darurat', 'Kontak Darurat'],
  ['/berita', 'Berita'],
  ['/imam', 'Imam & Muadzin'],
  ['/imam/murottal', 'Video Murottal'],
  ['/audio-adzan', 'Audio Adzan'],
  ['/estimasi', 'Estimasi Manasik'],
  ['/peta', 'Peta & Fasilitas'],
  ['/fasilitas', 'Peta & Fasilitas'],
  ['/tren', 'Tren Keramaian'],
  ['/jurnal', 'Jurnal Ibadah'],
  ['/doa', 'Dzikir & Doa'],
  ['/hotel-kuliner', 'Hotel & Kuliner'],
  ['/kuliner', 'Hotel & Kuliner'],
  ['/roaming', 'Paket Roaming'],
  ['/roaming/pesanan', 'Pesanan Roaming'],
  ['/store/pesanan', 'Pesanan Store'],
  ['/kajian', 'Jadwal Kajian'],
  ['/belajar/haji', 'Belajar Haji'],
  ['/belajar/umrah', 'Belajar Umrah'],
  ['/bahasa-arab', 'Bahasa Arab'],
  ['/fawaid', 'Fawaid'],
  ['/video-kajian', 'Video Kajian'],
  ['/quran', "Al-Qur'an"],
  ['/quran/tadarus', 'Rekap Tadarus'],
  ['/sirah', 'Sirah Nabawiyah'],
  ['/pendamping-umrah', 'Pendamping Umrah'],
  ['/pendamping-haji', 'Pendamping Haji'],
  ['/ziyarah', 'Tempat Ziyarah'],
  ['/ziyarah/sejarah', 'Sejarah Kota'],
  ['/ziyarah/museum', 'Museum'],
  ['/admin', 'Admin'],
  ['/tentang', 'Tentang'],
  ['/privasi', 'Kebijakan Privasi'],
];

export function featureOf(path: string): string {
  let best = '';
  let label = path;
  for (const [prefix, name] of FEATURES) {
    const hit = prefix === '/' ? path === '/' : path === prefix || path.startsWith(`${prefix}/`);
    if (hit && prefix.length > best.length) {
      best = prefix;
      label = name;
    }
  }
  return label;
}

export interface FeatureUse {
  name: string;
  views: number;
  seconds: number;
  last: string;
}

export interface SessionPage {
  path: string;
  feature: string;
  at: string;
  seconds: number;
}

export interface Session {
  start: string;
  end: string;
  seconds: number;
  pages: SessionPage[];
}

export interface ActivitySummary {
  views: number;
  sessions: Session[];
  logins: number;
  activeDays: number;
  totalSeconds: number;
  lastActive: string | null;
  features: FeatureUse[];
  actions: { name: string; n: number }[];
  daily: { day: string; views: number; seconds: number }[];
  measuredFrom: string | null;
}

const SESSION_GAP = 30 * 60_000;
const EST_CAP = 10 * 60;
const LAST_PAGE_EST = 30;

const dayKey = (iso: string, tz: string) =>
  new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: tz }).format(new Date(iso));

export function summarize(views: ViewRow[], acts: ActRow[], days: number, tz: string): ActivitySummary {
  // Waktu terukur (page_time) dipasangkan ke kunjungan halaman terakhir dengan path sama sebelum event itu.
  const timed = acts.filter((a) => a.name === 'page_time' && a.path);
  const measuredFrom = timed[0]?.created_at ?? null;
  const secondsOf = new Map<number, number>();
  let vi = 0;
  const lastIdxByPath = new Map<string, number>();
  for (const a of timed) {
    const t = Date.parse(a.created_at);
    while (vi < views.length && Date.parse(views[vi].created_at) <= t) {
      lastIdxByPath.set(views[vi].path, vi);
      vi++;
    }
    const idx = lastIdxByPath.get(a.path as string);
    const sec = Number((a.props as { seconds?: number } | null)?.seconds ?? 0);
    if (idx !== undefined && sec > 0) secondsOf.set(idx, (secondsOf.get(idx) ?? 0) + sec);
  }

  const sessions: Session[] = [];
  let cur: Session | null = null;
  views.forEach((v, i) => {
    const t = Date.parse(v.created_at);
    if (!cur || t - Date.parse(cur.end) > SESSION_GAP) {
      cur = { start: v.created_at, end: v.created_at, seconds: 0, pages: [] };
      sessions.push(cur);
    }
    const next = views[i + 1];
    const gap = next ? (Date.parse(next.created_at) - t) / 1000 : Infinity;
    const sameSession = gap * 1000 <= SESSION_GAP;
    const measured = secondsOf.get(i);
    const sec = measured ?? (sameSession ? Math.min(gap, EST_CAP) : LAST_PAGE_EST);
    cur.pages.push({ path: v.path, feature: featureOf(v.path), at: v.created_at, seconds: Math.round(sec) });
    cur.end = v.created_at;
    cur.seconds += Math.round(sec);
  });

  const feat = new Map<string, FeatureUse>();
  for (const s of sessions)
    for (const p of s.pages) {
      const f = feat.get(p.feature) ?? { name: p.feature, views: 0, seconds: 0, last: p.at };
      f.views += 1;
      f.seconds += p.seconds;
      if (p.at > f.last) f.last = p.at;
      feat.set(p.feature, f);
    }

  const actionCount = new Map<string, number>();
  for (const a of acts) if (a.name !== 'page_time') actionCount.set(a.name, (actionCount.get(a.name) ?? 0) + 1);

  const dailyMap = new Map<string, { views: number; seconds: number }>();
  for (const s of sessions)
    for (const p of s.pages) {
      const k = dayKey(p.at, tz);
      const d = dailyMap.get(k) ?? { views: 0, seconds: 0 };
      d.views += 1;
      d.seconds += p.seconds;
      dailyMap.set(k, d);
    }
  const daily: ActivitySummary['daily'] = [];
  for (let i = Math.min(days, 30) - 1; i >= 0; i--) {
    const k = dayKey(new Date(Date.now() - i * 86_400_000).toISOString(), tz);
    daily.push({ day: k, ...(dailyMap.get(k) ?? { views: 0, seconds: 0 }) });
  }

  const totalSeconds = sessions.reduce((n, s) => n + s.seconds, 0);
  return {
    views: views.length,
    sessions: sessions.reverse(),
    logins: acts.filter((a) => a.name === 'sign_in').length,
    activeDays: dailyMap.size,
    totalSeconds,
    lastActive: views[views.length - 1]?.created_at ?? acts[acts.length - 1]?.created_at ?? null,
    features: [...feat.values()].sort((a, b) => b.seconds - a.seconds || b.views - a.views),
    actions: [...actionCount.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n),
    daily,
    measuredFrom,
  };
}

/** "1 jam 5 mnt", "12 mnt", "40 dtk" */
export function fmtDuration(sec: number): string {
  if (sec < 60) return `${Math.round(sec)} dtk`;
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} mnt`;
  return `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} mnt` : ''}`;
}
