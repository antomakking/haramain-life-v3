import { useSyncExternalStore } from 'react';
import { notifyProgressChanged } from './progressSync';
import { FUSHA_META } from '../data/fushaMeta';
import { praktikPassed } from './fushaPraktik';

/**
 * Progres Belajar Fusha A1–C2, disimpan di perangkat dan di akun (user_progress, kunci belajar_fusha).
 * u: per unit { m: materi sudah dibaca, q: nilai kuis terbaik 0–100 }
 * x: nilai total ujian jenjang terbaik per jenjang (untuk tampilan)
 * e: hasil ujian jenjang terbaik per jenjang: t = nilai total, s = nilai per keterampilan
 * c: indeks butir "saya bisa" yang dicentang per jenjang
 */
export interface ExamResult {
  t: number;
  s: Record<string, number>;
}

export interface FushaProgress {
  u: Record<string, { m?: 1; q?: number }>;
  x: Record<string, number>;
  e: Record<string, ExamResult>;
  c: Record<string, number[]>;
}

export const FUSHA_KEY = 'haramain_belajar_fusha';
const EVT = 'haramain-fusha';
const EMPTY: FushaProgress = { u: {}, x: {}, e: {}, c: {} };

let cacheRaw: string | null = null;
let cacheVal: FushaProgress = EMPTY;

function parse(raw: string | null): FushaProgress {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<FushaProgress> | null;
    if (!v || typeof v !== 'object') return EMPTY;
    const obj = (o: unknown) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
    return { u: obj(v.u) as FushaProgress['u'], x: obj(v.x) as FushaProgress['x'], e: obj(v.e) as FushaProgress['e'], c: obj(v.c) as FushaProgress['c'] };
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

/**
 * Standar kelulusan ujian jenjang: nilai total ≥ EXAM_PASS dan tidak ada keterampilan
 * (istima', qira'ah, kitabah) di bawah SKILL_MIN.
 */
export const EXAM_PASS = 75;
export const SKILL_MIN = 60;

export function examPassed(r: ExamResult | undefined): boolean {
  if (!r || r.t < EXAM_PASS) return false;
  const vals = Object.values(r.s ?? {});
  return vals.length > 0 && vals.every((v) => v >= SKILL_MIN);
}

/** Simpan hasil ujian: hasil yang lulus selalu menang; sesama lulus/belum lulus, nilai total tertinggi. */
export function saveExamResult(levelId: string, result: ExamResult) {
  const p = readFusha();
  const old = p.e[levelId];
  const better = !old || (examPassed(result) && !examPassed(old)) || (examPassed(result) === examPassed(old) && result.t > old.t);
  const x = result.t > (p.x[levelId] ?? -1) ? { ...p.x, [levelId]: result.t } : p.x;
  if (!better && x === p.x) return;
  write({ ...p, x, e: better ? { ...p.e, [levelId]: result } : p.e });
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
  const e = { ...p.e };
  delete e[levelId];
  const c = { ...p.c };
  delete c[levelId];
  write({ u, x, e, c });
}

/** Unit dianggap tuntas bila nilai kuis terbaik ≥ nilai lulus. */
export const PASS = 70;
export const unitDone = (p: FushaProgress, unitId: string) => (p.u[unitId]?.q ?? 0) >= PASS;
export const levelDoneCount = (p: FushaProgress, unitIds: string[]) => unitIds.filter((id) => unitDone(p, id)).length;

/* ---------- Kunci berjenjang ----------
 * Belajar dibuka berurutan dari dasar:
 * - A1 selalu terbuka; jenjang berikutnya terbuka setelah jenjang sebelumnya lulus (levelPassed):
 *   ujian tertulis lulus (examPassed) dan ujian praktik dinilai lulus oleh penguji admin.
 * - Di dalam jenjang, unit 1 terbuka; unit berikutnya terbuka setelah kuis unit sebelumnya tuntas (≥ PASS).
 * - Ujian jenjang terbuka setelah semua unit di jenjang itu tuntas.
 */
const levelIndex = (levelId: string) => FUSHA_META.findIndex((l) => l.id === levelId);

/** Jenjang sebelum levelId, atau undefined untuk A1. */
export function prevLevel(levelId: string) {
  const i = levelIndex(levelId);
  return i > 0 ? FUSHA_META[i - 1] : undefined;
}

/** Jenjang lulus penuh: ujian tertulis lulus dan ujian praktik lulus. */
export function levelPassed(p: FushaProgress, levelId: string): boolean {
  return examPassed(p.e[levelId]) && praktikPassed(levelId);
}

export function levelOpen(p: FushaProgress, levelId: string): boolean {
  const i = levelIndex(levelId);
  if (i < 0) return false;
  if (i === 0) return true;
  return levelPassed(p, FUSHA_META[i - 1].id);
}

export function unitOpen(p: FushaProgress, levelId: string, unitId: string): boolean {
  if (!levelOpen(p, levelId)) return false;
  const units = FUSHA_META[levelIndex(levelId)].units;
  const j = units.indexOf(unitId);
  if (j < 0) return false;
  return j === 0 || unitDone(p, units[j - 1]);
}

export function examOpen(p: FushaProgress, levelId: string): boolean {
  if (!levelOpen(p, levelId)) return false;
  return FUSHA_META[levelIndex(levelId)].units.every((id) => unitDone(p, id));
}
