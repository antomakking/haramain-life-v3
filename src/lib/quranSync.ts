import { supabase } from './supabase';
import type { QuranMark, QuranStore, TadarusLog } from './quran';

/** Kirim yang belum tersinkron lalu ambil semua data akun; mengembalikan store gabungan. */
export async function syncStore(local: QuranStore): Promise<QuranStore> {
  const pending = local.logs.filter((l) => !l.synced);
  if (pending.length) {
    const { error } = await supabase.from('quran_logs').upsert(
      pending.map(({ synced: _s, ...l }) => l),
      { onConflict: 'id' },
    );
    if (error) throw error;
  }
  if (local.deleted.length) {
    const { error } = await supabase.from('quran_logs').delete().in('id', local.deleted);
    if (error) throw error;
  }

  const [{ data: logs, error: e1 }, { data: mark, error: e2 }] = await Promise.all([
    supabase.from('quran_logs').select('id,read_on,from_ayah,to_ayah,ayahs,pages,source,created_at').order('read_on', { ascending: false }).limit(5000),
    supabase.from('quran_marks').select('ayah,updated_at').maybeSingle(),
  ]);
  if (e1) throw e1;
  if (e2) throw e2;

  // Penanda: yang paling baru menang
  let finalMark: QuranMark | null = (mark as QuranMark | null) ?? null;
  if (local.mark && (!finalMark || (!local.markSynced && local.mark.updated_at > finalMark.updated_at))) {
    const { error } = await supabase.from('quran_marks').upsert({ ayah: local.mark.ayah, updated_at: local.mark.updated_at }, { onConflict: 'user_id' });
    if (error) throw error;
    finalMark = local.mark;
  }

  return {
    mark: finalMark,
    logs: ((logs ?? []) as TadarusLog[]).map((l) => ({ ...l, pages: Number(l.pages), synced: true })),
    deleted: [],
    markSynced: true,
  };
}

