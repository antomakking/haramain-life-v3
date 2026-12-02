import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './Auth';
import { loadStore, newLog, readingRange, saveStore, todayLocal, type QuranStore, type TadarusLog } from '../lib/quran';
import { syncStore } from '../lib/quranSync';
import { trackEvent } from '../lib/analytics';

export type SyncState = 'local' | 'syncing' | 'synced' | 'error' | 'no-table';

/**
 * Penanda batas bacaan & catatan tadarus.
 * Selalu tersimpan di perangkat; bila pengguna masuk, disinkronkan ke akun.
 */
export function useQuran() {
  const { user } = useAuth();
  const [store, setStore] = useState<QuranStore>(loadStore);
  const [sync, setSync] = useState<SyncState>(user ? 'syncing' : 'local');
  const timer = useRef<number | undefined>(undefined);

  // Perubahan dari tab/halaman lain
  useEffect(() => {
    const on = () => setStore(loadStore());
    window.addEventListener('haramain-quran', on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener('haramain-quran', on);
      window.removeEventListener('storage', on);
    };
  }, []);

  const runSync = useCallback(async () => {
    if (!user) return;
    setSync('syncing');
    try {
      const merged = await syncStore(loadStore());
      saveStore(merged);
      setStore(merged);
      setSync('synced');
    } catch (e) {
      const msg = (e as { message?: string }).message ?? '';
      setSync(/quran_logs|quran_marks|schema cache/.test(msg) ? 'no-table' : 'error');
    }
  }, [user]);

  useEffect(() => {
    if (user) runSync();
    else setSync('local');
  }, [user, runSync]);

  const commit = useCallback(
    (next: QuranStore) => {
      saveStore(next);
      setStore(next);
      if (user) {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(runSync, 800);
      }
    },
    [user, runSync],
  );

  /**
   * Pindahkan penanda ke `ayah`.
   * mode: 'log' catat bacaan sejak penanda sebelumnya; 'khatam' catat sampai akhir mushaf + dari awal;
   * 'move' hanya pindahkan penanda; startFrom: untuk penanda pertama, catat dari ayat ini.
   */
  const setMark = useCallback(
    (ayah: number, mode: 'log' | 'khatam' | 'move', startFrom?: number) => {
      const cur = loadStore();
      const logs = [...cur.logs];
      let range: ReturnType<typeof readingRange> = null;
      if (mode !== 'move') {
        if (cur.mark) range = readingRange(cur.mark.ayah, ayah, mode === 'khatam');
        else if (startFrom && startFrom <= ayah) range = readingRange(startFrom - 1, ayah, false);
      }
      if (range && range.pages > 0) {
        logs.unshift(newLog({ read_on: todayLocal(), from_ayah: range.from, to_ayah: range.to, ayahs: range.ayahs, pages: range.pages, source: 'mark' }));
        trackEvent('quran_mark', { ayahs: range.ayahs });
      }
      commit({ ...cur, logs, mark: { ayah, updated_at: new Date().toISOString() }, markSynced: false });
      return range;
    },
    [commit],
  );

  const addManual = useCallback(
    (pages: number, day: string) => {
      const cur = loadStore();
      const log = newLog({ read_on: day, from_ayah: null, to_ayah: null, ayahs: null, pages, source: 'manual' });
      commit({ ...cur, logs: [log, ...cur.logs] });
    },
    [commit],
  );

  const removeLog = useCallback(
    (log: TadarusLog) => {
      const cur = loadStore();
      commit({
        ...cur,
        logs: cur.logs.filter((l) => l.id !== log.id),
        deleted: log.synced ? [...cur.deleted, log.id] : cur.deleted,
      });
    },
    [commit],
  );

  return { store, sync, setMark, addManual, removeLog, retrySync: runSync, loggedIn: Boolean(user) };
}
