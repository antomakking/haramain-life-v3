/**
 * Ujian praktik Belajar Fusha (SQL 0020): esai sesuai jenjang + wawancara lisan,
 * dinilai penguji admin. Lulus bila nilai kalam (wawancara) ≥ 60 dan nilai esai ≥ 60.
 * Jenjang berikutnya baru terbuka setelah ujian tertulis DAN ujian praktik lulus.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { getSupabase } from './supabaseLazy';

export type PraktikStatus = 'menunggu' | 'lulus' | 'belum_lulus';
export const PRAKTIK_MIN = 60;

export interface Praktik {
  id: string;
  level: string;
  nama: string | null;
  kontak: string;
  esai: string;
  skor_tulis: number | null;
  status: PraktikStatus;
  kalam: number | null;
  nilai_esai: number | null;
  catatan: string | null;
  dinilai_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminPraktik extends Praktik {
  user_id: string;
  email: string | null;
}

/** Tugas esai dan lama wawancara per jenjang. */
export const PRAKTIK_TUGAS: Record<string, { esai: string; esaiAr: string; min: number; max: number; menit: number }> = {
  a1: { esai: 'Perkenalkan diri Anda: nama, asal, keluarga, dan kegiatan sehari-hari.', esaiAr: 'عَرِّفْ بِنَفْسِكَ', min: 25, max: 40, menit: 10 },
  a2: { esai: 'Ceritakan satu hari libur atau perjalanan yang pernah Anda alami.', esaiAr: 'يَوْمٌ لَا أَنْسَاهُ', min: 50, max: 80, menit: 10 },
  b1: { esai: 'Tulis surat kepada seorang teman tentang rencana umrah atau haji Anda dan persiapannya.', esaiAr: 'رِسَالَةٌ إِلَى صَدِيقٍ', min: 100, max: 150, menit: 12 },
  b2: { esai: 'Tulis pendapat Anda tentang manfaat dan tantangan belajar bahasa Arab di Indonesia, dengan alasan dan contoh.', esaiAr: 'تَعَلُّمُ اللُّغَةِ الْعَرَبِيَّةِ: الْفَوَائِدُ وَالتَّحَدِّيَاتُ', min: 200, max: 250, menit: 12 },
  c1: { esai: 'Tulis esai argumentatif tentang peran teknologi dalam pendidikan Islam masa kini.', esaiAr: 'دَوْرُ التِّكْنُولُوجِيَا فِي التَّعْلِيمِ الْإِسْلَامِيِّ', min: 250, max: 350, menit: 15 },
  c2: { esai: 'Tulis esai analitis tentang keindahan bahasa Al-Qur\'an dan pengaruhnya pada sastra Arab.', esaiAr: 'بَلَاغَةُ الْقُرْآنِ وَأَثَرُهَا فِي الْأَدَبِ الْعَرَبِيِّ', min: 350, max: 500, menit: 15 },
};

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/* ---------- Penyimpanan status milik pengguna (untuk kunci jenjang) ---------- */
interface PraktikState {
  /** id pengguna yang datanya sudah dimuat; undefined = belum dimuat */
  uid: string | null | undefined;
  rows: Record<string, Praktik>;
}

let state: PraktikState = { uid: undefined, rows: {} };
let fetchedAt = 0;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
const getState = () => state;

function set(next: PraktikState) {
  state = next;
  listeners.forEach((l) => l());
}

const COLS = 'id,level,nama,kontak,esai,skor_tulis,status,kalam,nilai_esai,catatan,dinilai_at,created_at,updated_at';

async function load(uid: string | null) {
  if (!uid) {
    set({ uid: null, rows: {} });
    return;
  }
  const { data, error } = await (await getSupabase()).from('fusha_ujian_praktik').select(COLS).eq('user_id', uid);
  const rows: Record<string, Praktik> = {};
  if (!error) for (const r of (data ?? []) as Praktik[]) rows[r.level] = r;
  fetchedAt = Date.now();
  set({ uid, rows });
}

/** Muat ulang bila akun berganti atau data sudah lebih dari 30 detik. */
export function refreshPraktik(uid: string | null, force = false) {
  const stale = Date.now() - fetchedAt > 30_000;
  if (!force && state.uid === uid && (!uid || !stale)) return;
  if (inflight && !force) return;
  inflight = load(uid).finally(() => {
    inflight = null;
  });
}

/** Ujian praktik jenjang ini sudah lulus (dari data yang sudah dimuat). */
export function praktikPassed(levelId: string): boolean {
  return state.rows[levelId]?.status === 'lulus';
}

export function usePraktik(uid: string | null | undefined): PraktikState & { loaded: boolean } {
  const s = useSyncExternalStore(subscribe, getState, getState);
  useEffect(() => {
    if (uid !== undefined) refreshPraktik(uid);
  }, [uid]);
  return { ...s, loaded: uid !== undefined && s.uid === uid };
}

function friendly(msg: string): string {
  if (msg.includes('fusha_ujian_praktik') || msg.includes('fusha_ajukan_praktik') || msg.includes('admin_fusha_praktik') || msg.includes('admin_nilai_praktik'))
    return 'Fitur ujian praktik belum siap di server (SQL 0020 belum dijalankan).';
  return msg;
}

export async function submitPraktik(input: { level: string; esai: string; kontak: string; nama?: string | null; skorTulis?: number | null }): Promise<string | null> {
  const { data, error } = await (await getSupabase()).rpc('fusha_ajukan_praktik', {
    p_level: input.level,
    p_esai: input.esai.trim().slice(0, 8000),
    p_kontak: input.kontak.trim().slice(0, 40),
    p_nama: input.nama?.trim().slice(0, 120) || null,
    p_skor_tulis: input.skorTulis ?? null,
  });
  if (error) return friendly(error.message);
  const row = data as Praktik;
  set({ ...state, rows: { ...state.rows, [row.level]: row } });
  return null;
}

/* ---------- Admin ---------- */
export async function adminFetchPraktik(status: PraktikStatus | 'semua'): Promise<AdminPraktik[]> {
  const { data, error } = await (await getSupabase()).rpc('admin_fusha_praktik', { p_status: status === 'semua' ? null : status });
  if (error) throw new Error(friendly(error.message));
  return (data ?? []) as AdminPraktik[];
}

export async function adminCountPraktikMenunggu(): Promise<number> {
  const { count, error } = await (await getSupabase()).from('fusha_ujian_praktik').select('id', { count: 'exact', head: true }).eq('status', 'menunggu');
  if (error) return 0;
  return count ?? 0;
}

export async function adminNilaiPraktik(id: string, kalam: number, esai: number, catatan: string): Promise<Praktik> {
  const { data, error } = await (await getSupabase()).rpc('admin_nilai_praktik', { p_id: id, p_kalam: kalam, p_esai: esai, p_catatan: catatan || null });
  if (error) throw new Error(friendly(error.message));
  return data as Praktik;
}
