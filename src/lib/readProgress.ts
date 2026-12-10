import { useCallback, useEffect, useState } from 'react';
import { notifyProgressChanged } from './progressSync';

/**
 * Progres membaca materi bergaya bab (Sirah Nabawiyah, dll.), disimpan di perangkat
 * (localStorage) seperti progres Belajar Haji/Umrah.
 */
export interface ReadProgress {
  done: string[];
  last?: string;
}

const EVT = 'haramain-read-progress';
const keyOf = (k: string) => `haramain_baca_${k}`;

export function loadProgress(k: string): ReadProgress {
  try {
    const v = JSON.parse(localStorage.getItem(keyOf(k)) || 'null');
    if (v && Array.isArray(v.done)) return { done: v.done.filter((x: unknown) => typeof x === 'string'), last: typeof v.last === 'string' ? v.last : undefined };
  } catch {
    /* penyimpanan tidak tersedia */
  }
  return { done: [] };
}

function save(k: string, p: ReadProgress) {
  try {
    localStorage.setItem(keyOf(k), JSON.stringify(p));
  } catch {
    /* penyimpanan tidak tersedia */
  }
  window.dispatchEvent(new CustomEvent(EVT, { detail: k }));
  notifyProgressChanged(keyOf(k));
}

export function useReadProgress(k: string | undefined) {
  const [p, setP] = useState<ReadProgress>(() => (k ? loadProgress(k) : { done: [] }));

  useEffect(() => {
    if (!k) return;
    setP(loadProgress(k));
    const sync = (e: Event) => {
      if (e instanceof CustomEvent ? e.detail === k : (e as StorageEvent).key === keyOf(k)) setP(loadProgress(k));
    };
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [k]);

  const update = useCallback(
    (fn: (cur: ReadProgress) => ReadProgress) => {
      if (!k) return;
      const next = fn(loadProgress(k));
      save(k, next);
      setP(next);
    },
    [k],
  );

  const toggleDone = useCallback(
    (id: string) => update((c) => ({ ...c, done: c.done.includes(id) ? c.done.filter((x) => x !== id) : [...c.done, id] })),
    [update],
  );
  const setLast = useCallback((id: string) => update((c) => (c.last === id ? c : { ...c, last: id })), [update]);
  const reset = useCallback(() => update(() => ({ done: [] })), [update]);

  return { progress: p, toggleDone, setLast, reset };
}
