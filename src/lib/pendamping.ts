import { useCallback, useEffect, useState } from 'react';
import type { Mulai, Nusuk } from '../data/pendamping';
import { notifyProgressChanged } from './progressSync';

/** Progres Pendamping Umrah/Haji, disimpan di perangkat (localStorage). */
export interface PendampingRun {
  /** Indeks langkah yang sedang dikerjakan. */
  step: number;
  /** Jumlah langkah saat mulai (untuk ringkasan di beranda). */
  total: number;
  /** Indeks butir checklist yang sudah dicentang, per langkah. */
  checks: Record<string, number[]>;
  /** Hitungan 7 putaran/lintasan/lemparan, per penghitung. */
  counts: Record<string, number>;
  /** Langkah yang dilewati (mis. nafar awal). */
  skipped: string[];
  nusuk: Nusuk | null;
  /** Titik mulai umrah; null pada haji dan progres lama (= miqat). */
  mulai: Mulai | null;
  startedAt: string | null;
  finishedAt: string | null;
}
export interface PendampingStore {
  run: PendampingRun;
  /** Riwayat ibadah yang telah diselesaikan. */
  history: { startedAt: string; finishedAt: string; nusuk?: Nusuk | null }[];
}
export type PendampingKind = 'umrah' | 'haji';

const KEY: Record<PendampingKind, string> = { umrah: 'haramain_pendamping_umrah', haji: 'haramain_pendamping_haji' };
const EVT = 'haramain-pendamping';
const emptyRun = (): PendampingRun => ({ step: 0, total: 0, checks: {}, counts: {}, skipped: [], nusuk: null, mulai: null, startedAt: null, finishedAt: null });

export function loadPendamping(kind: PendampingKind): PendampingStore {
  try {
    const v = JSON.parse(localStorage.getItem(KEY[kind]) || 'null');
    if (v && v.run && typeof v.run.step === 'number') {
      const run = { ...emptyRun(), ...v.run } as PendampingRun & { thawaf?: number; sai?: number };
      // Format lama Pendamping Umrah menyimpan hitungan di run.thawaf / run.sai
      if (typeof run.thawaf === 'number' || typeof run.sai === 'number') {
        run.counts = { thawaf: run.thawaf ?? 0, sai: run.sai ?? 0, ...run.counts };
        delete run.thawaf;
        delete run.sai;
      }
      return { run, history: Array.isArray(v.history) ? v.history : [] };
    }
  } catch {
    /* penyimpanan tidak tersedia */
  }
  return { run: emptyRun(), history: [] };
}

function save(kind: PendampingKind, s: PendampingStore) {
  try {
    localStorage.setItem(KEY[kind], JSON.stringify(s));
  } catch {
    /* penyimpanan tidak tersedia */
  }
  window.dispatchEvent(new CustomEvent(EVT, { detail: kind }));
  notifyProgressChanged(KEY[kind]);
}

export function usePendamping(kind: PendampingKind) {
  const [store, setStore] = useState<PendampingStore>(() => loadPendamping(kind));

  useEffect(() => {
    setStore(loadPendamping(kind));
    const sync = () => setStore(loadPendamping(kind));
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [kind]);

  const update = useCallback(
    (fn: (s: PendampingStore) => PendampingStore) => {
      const next = fn(loadPendamping(kind));
      save(kind, next);
      setStore(next);
    },
    [kind],
  );

  return {
    store,
    start: (total: number, nusuk: Nusuk | null = null, mulai: Mulai | null = null) =>
      update((s) => ({ ...s, run: { ...emptyRun(), total, nusuk, mulai, startedAt: new Date().toISOString() } })),
    setStep: (step: number) => update((s) => ({ ...s, run: { ...s.run, step } })),
    skip: (id: string, step: number) => update((s) => ({ ...s, run: { ...s.run, step, skipped: [...s.run.skipped.filter((x) => x !== id), id] } })),
    toggleCheck: (id: string, i: number) =>
      update((s) => {
        const cur = s.run.checks[id] ?? [];
        const checks = { ...s.run.checks, [id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] };
        return { ...s, run: { ...s.run, checks } };
      }),
    setCount: (key: string, n: number) => update((s) => ({ ...s, run: { ...s.run, counts: { ...s.run.counts, [key]: Math.max(0, Math.min(7, n)) } } })),
    finish: () =>
      update((s) => {
        const finishedAt = new Date().toISOString();
        const startedAt = s.run.startedAt ?? finishedAt;
        return { run: { ...s.run, finishedAt }, history: [...s.history, { startedAt, finishedAt, nusuk: s.run.nusuk }] };
      }),
    reset: () => update((s) => ({ ...s, run: emptyRun() })),
  };
}
