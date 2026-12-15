import { A1 } from './a1';
import { A2 } from './a2';
import { B1 } from './b1';
import { B2 } from './b2';
import { C1 } from './c1';
import { C2 } from './c2';
import type { Level, Question, Unit } from './types';

export * from './types';

export const LEVELS: Level[] = [A1, A2, B1, B2, C1, C2];

export function findLevel(id: string | undefined): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function findUnit(level: Level, id: string | undefined): Unit | undefined {
  return level.units.find((u) => u.id === id);
}

/** Acak urutan (Fisher–Yates) tanpa mengubah array asal. */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Soal kosakata otomatis dari daftar kosakata unit: arti → pilih kata Arab yang tepat. */
export function vocabQuestions(unit: Unit, count: number): Question[] {
  const pool = unit.vocab;
  if (pool.length < 4) return [];
  return shuffle(pool)
    .slice(0, count)
    .map((w) => {
      const others = shuffle(pool.filter((o) => o.ar !== w.ar && o.id !== w.id)).slice(0, 3);
      return { q: `Kata Arab untuk “${w.id}”`, opts: [w.ar, ...others.map((o) => o.ar)] };
    });
}

/** Soal kuis satu unit: soal tulisan tangan + 3 soal kosakata. */
export function unitQuestions(unit: Unit): Question[] {
  return [...unit.quiz, ...vocabQuestions(unit, 3)];
}

/** Ujian jenjang: 2 soal acak dari tiap unit + soal kosakata, total ±20. */
export function levelExam(level: Level): Question[] {
  const perUnit = Math.max(2, Math.ceil(14 / level.units.length));
  const hand = level.units.flatMap((u) => shuffle(u.quiz).slice(0, perUnit));
  const vocabPer = Math.max(1, Math.ceil((20 - hand.length) / level.units.length));
  const voc = level.units.flatMap((u) => vocabQuestions(u, vocabPer));
  return shuffle([...hand, ...voc]).slice(0, 20);
}

export const PASS_SCORE = 70;

