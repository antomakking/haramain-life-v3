import { supabase } from './supabase';

export type JournalKind =
  | 'umrah'
  | 'haji'
  | 'tawaf'
  | 'sai'
  | 'jamaah'
  | 'sunnah'
  | 'raudhah'
  | 'quba'
  | 'quran'
  | 'dzikir'
  | 'dua'
  | 'zamzam'
  | 'itikaf'
  | 'puasa'
  | 'sedekah'
  | 'kajian'
  | 'ziarah'
  | 'other';
export type JournalPlace = 'makkah' | 'madinah' | 'other';

export interface JournalEntry {
  id: string;
  kind: JournalKind;
  detail: string | null;
  amount: number | null;
  place: JournalPlace | null;
  note: string | null;
  done_at: string;
}

export type JournalGroup = 'manasik' | 'shalat' | 'amalan';

export interface KindMeta {
  group: JournalGroup;
  /** Satuan jumlah (kunci i18n `ju_*`); tanpa satuan = tidak ada isian jumlah. */
  unit?: string;
  defaultAmount?: number;
  /** Ibadah yang hanya ada di satu kota. */
  city?: 'makkah' | 'madinah';
  /** Pilihan rincian (kunci i18n `jd_<kind>_<detail>`). */
  details?: string[];
}

/** Semua jenis ibadah yang bisa dicatat, sesuai urutan tampilan. `sai` hanya untuk data lama (kini bagian dari umrah/haji). */
export const KIND_META: Record<Exclude<JournalKind, 'sai'>, KindMeta> = {
  umrah: { group: 'manasik', unit: 'kali', defaultAmount: 1, city: 'makkah' },
  haji: { group: 'manasik', city: 'makkah', details: ['tamattu', 'ifrad', 'qiran'] },
  tawaf: { group: 'manasik', city: 'makkah', details: ['umrah', 'qudum', 'ifadhah', 'wada', 'sunnah'] },
  jamaah: { group: 'shalat', unit: 'waktu', defaultAmount: 1, details: ['subuh', 'zhuhur', 'ashar', 'maghrib', 'isya', 'jumat'] },
  sunnah: { group: 'shalat', unit: 'rakaat', defaultAmount: 2, details: ['tahajjud', 'witir', 'dhuha', 'rawatib', 'tahiyyat', 'lainnya'] },
  raudhah: { group: 'shalat', city: 'madinah' },
  quba: { group: 'shalat', unit: 'rakaat', defaultAmount: 2, city: 'madinah' },
  quran: { group: 'amalan', unit: 'halaman', defaultAmount: 20 },
  dzikir: { group: 'amalan', unit: 'kali', defaultAmount: 100 },
  dua: { group: 'amalan' },
  zamzam: { group: 'amalan' },
  itikaf: { group: 'amalan', unit: 'jam', defaultAmount: 1 },
  puasa: { group: 'amalan', details: ['senin_kamis', 'ayyamul_bidh', 'arafah', 'lainnya'] },
  sedekah: { group: 'amalan' },
  kajian: { group: 'amalan' },
  ziarah: { group: 'amalan', details: ['makam_nabi', 'baqi', 'uhud', 'sejarah'] },
  other: { group: 'amalan' },
};

export const KINDS = Object.keys(KIND_META) as Exclude<JournalKind, 'sai'>[];
export const GROUPS: JournalGroup[] = ['manasik', 'shalat', 'amalan'];

/** Satuan untuk menampilkan data lama yang kini tidak lagi punya isian jumlah. */
export const LEGACY_UNIT: Partial<Record<JournalKind, string>> = { tawaf: 'putaran', sai: 'putaran' };

const COLS = 'id, kind, detail, amount, place, note, done_at';

export async function listJournal(limit = 200): Promise<JournalEntry[]> {
  const { data, error } = await supabase.from('journal_entries').select(COLS).order('done_at', { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as JournalEntry[];
}

export async function addJournal(entry: {
  kind: JournalKind;
  detail: string | null;
  amount: number | null;
  place: JournalPlace | null;
  note: string | null;
}): Promise<JournalEntry> {
  const { data, error } = await supabase.from('journal_entries').insert(entry).select(COLS).single();
  if (error) throw error;
  return data as JournalEntry;
}

export async function deleteJournal(id: string): Promise<void> {
  const { error } = await supabase.from('journal_entries').delete().eq('id', id);
  if (error) throw error;
}
