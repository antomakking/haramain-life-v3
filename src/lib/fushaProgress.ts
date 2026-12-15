import { useSyncExternalStore } from 'react';
import { notifyProgressChanged } from './progressSync';

/**
 * Progres Belajar Fusha A1–C2, disimpan di perangkat dan di akun (user_progress, kunci belajar_fusha).
 * u: per unit { m: materi sudah dibaca, q: nilai kuis terbaik 0–100 }
 * x: nilai ujian jenjang terbaik per jenjang
 * c: indeks butir "saya bisa" yang dicentang per jenjang
 */
export interface FushaProgress {
  u: Record<string, { m?: 1; q?: number }>;
  x: Record<string, number>;
  c: Record<string, number[]>;
}

export const FUSHA_KEY = 'haramain_belajar_fusha';
const EVT = 'haramain-fusha';
const EMPTY: FushaProgress = { u: {}, x: {}, c: {} };

let cacheRaw: string | null = null;
let cacheVal: FushaProgress = EMPTY;

function parse(raw: string | null): FushaProgress {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<FushaProgress> | null;
    if (!v || typeof v !== 'object') return EMPTY;
    const obj = (o: unknown) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
    return { u: obj(v.u) as FushaProgress['u'], x: obj(v.x) as FushaProgress['x'], c: obj(v.c) as FushaProgress['c'] };
  } catch {
    return EMPTY;
  }
}

export function readFusha(): FushaProgress {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(FUSHA_KEY);
  } catch {
    /* abaikan */
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheVal = parse(raw);
  }
  return cacheVal;
}

function write(next: FushaProgress) {
  try {
    localStorage.setItem(FUSHA_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  notifyProgressChanged(FUSHA_KEY);
  window.dispatchEvent(new Event(EVT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function useFusha(): FushaProgress {
  return useSyncExternalStore(subscribe, readFusha, () => EMPTY);
}

export function markMaterialRead(unitId: string) {
  const p = readFusha();
  if (p.u[unitId]?.m) return;
  write({ ...p, u: { ...p.u, [unitId]: { ...p.u[unitId], m: 1 } } });
}

/** Simpan nilai kuis bila lebih baik dari sebelumnya. */
export function saveQuizScore(unitId: string, score: number) {
  const p = readFusha();
  const best = p.u[unitId]?.q ?? -1;
  if (score <= best) return;
  write({ ...p, u: { ...p.u, [unitId]: { ...p.u[unitId], q: score } } });
}

export function saveExamScore(levelId: string, score: number) {
  const p = readFusha();
  if (score <= (p.x[levelId] ?? -1)) return;
  write({ ...p, x: { ...p.x, [levelId]: score } });
}

export function toggleCanDo(levelId: string, index: number) {
  const p = readFusha();
  const list = p.c[levelId] ?? [];
  const next = list.includes(index) ? list.filter((i) => i !== index) : [...list, index].sort((a, b) => a - b);
  write({ ...p, c: { ...p.c, [levelId]: next } });
}

export function resetLevel(levelId: string, unitIds: string[]) {
  const p = readFusha();
  const u = { ...p.u };
  for (const id of unitIds) delete u[id];
  const x = { ...p.x };
  delete x[levelId];
  const c = { ...p.c };
  delete c[levelId];
  write({ u, x, c });
}

/** Unit dianggap tuntas bila nilai kuis terbaik ≥ nilai lulus. */
export const PASS = 70;
export const unitDone = (p: FushaProgress, unitId: string) => (p.u[unitId]?.q ?? 0) >= PASS;
export const levelDoneCount = (p: FushaProgress, unitIds: string[]) => unitIds.filter((id) => unitDone(p, id)).length;
