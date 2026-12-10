import { useCallback, useEffect, useState } from 'react';

/** Progres Pendamping Umrah, disimpan di perangkat (localStorage). */
export interface UmrahRun {
  /** Indeks langkah yang sedang dikerjakan. */
  step: number;
  /** Indeks butir checklist yang sudah dicentang, per langkah. */
  checks: Record<string, number[]>;
  thawaf: number;
  sai: number;
  startedAt: string | null;
  finishedAt: string | null;
}
export interface UmrahStore {
  run: UmrahRun;
  /** Riwayat umrah yang telah diselesaikan. */
  history: { startedAt: string; finishedAt: string }[];
}

/** Jumlah langkah Pendamping Umrah (lihat data/pendampingUmrah.ts); dipisah agar beranda tidak memuat datanya. */
export const PENDAMPING_TOTAL = 8;

const KEY = 'haramain_pendamping_umrah';
const EVT = 'haramain-pendamping-umrah';
const emptyRun = (): UmrahRun => ({ step: 0, checks: {}, thawaf: 0, sai: 0, startedAt: null, finishedAt: null });

export function loadUmrah(): UmrahStore {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && v.run && typeof v.run.step === 'number') {
      return { run: { ...emptyRun(), ...v.run }, history: Array.isArray(v.history) ? v.history : [] };
    }
  } catch {
    /* penyimpanan tidak tersedia */
  }
  return { run: emptyRun(), history: [] };
}

function save(s: UmrahStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* penyimpanan tidak tersedia */
  }
  window.dispatchEvent(new Event(EVT));
}

export function usePendampingUmrah() {
  const [store, setStore] = useState<UmrahStore>(loadUmrah);

  useEffect(() => {
    const sync = () => setStore(loadUmrah());
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const update = useCallback((fn: (s: UmrahStore) => UmrahStore) => {
    const next = fn(loadUmrah());
    save(next);
    setStore(next);
  }, []);

  return {
    store,
    start: () => update((s) => ({ ...s, run: { ...emptyRun(), startedAt: new Date().toISOString() } })),
    setStep: (step: number) => update((s) => ({ ...s, run: { ...s.run, step } })),
    toggleCheck: (id: string, i: number) =>
      update((s) => {
        const cur = s.run.checks[id] ?? [];
        const checks = { ...s.run.checks, [id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] };
        return { ...s, run: { ...s.run, checks } };
      }),
    setCount: (kind: 'thawaf' | 'sai', n: number) => update((s) => ({ ...s, run: { ...s.run, [kind]: Math.max(0, Math.min(7, n)) } })),
    finish: () =>
      update((s) => {
        const finishedAt = new Date().toISOString();
        const startedAt = s.run.startedAt ?? finishedAt;
        return { run: { ...s.run, finishedAt }, history: [...s.history, { startedAt, finishedAt }] };
      }),
    reset: () => update((s) => ({ ...s, run: emptyRun() })),
  };
}
