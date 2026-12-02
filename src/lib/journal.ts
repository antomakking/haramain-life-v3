import { supabase } from './supabase';

export type JournalKind = 'tawaf' | 'sai' | 'quran' | 'jamaah' | 'dua' | 'other';
export type JournalPlace = 'makkah' | 'madinah' | 'other';

export interface JournalEntry {
  id: string;
  kind: JournalKind;
  amount: number | null;
  place: JournalPlace | null;
  note: string | null;
  done_at: string;
}

export const KINDS: JournalKind[] = ['tawaf', 'sai', 'quran', 'jamaah', 'dua', 'other'];

/** Ibadah yang hanya ada di Masjidil Haram (Makkah): thawaf & sa'i. */
export const MAKKAH_ONLY: ReadonlySet<JournalKind> = new Set<JournalKind>(['tawaf', 'sai']);

/** Jumlah bawaan per jenis (7 putaran untuk thawaf & sa'i). */
export const DEFAULT_AMOUNT: Partial<Record<JournalKind, number>> = { tawaf: 7, sai: 7, quran: 20, jamaah: 1 };

export async function listJournal(limit = 100): Promise<JournalEntry[]> {
  const { data, error } = await supabase
    .from('journal_entries')
    .select('id, kind, amount, place, note, done_at')
    .order('done_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as JournalEntry[];
}

export async function addJournal(entry: { kind: JournalKind; amount: number | null; place: JournalPlace | null; note: string | null }): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .insert(entry)
    .select('id, kind, amount, place, note, done_at')
    .single();
  if (error) throw error;
  return data as JournalEntry;
}

export async function deleteJournal(id: string): Promise<void> {
  const { error } = await supabase.from('journal_entries').delete().eq('id', id);
  if (error) throw error;
}
