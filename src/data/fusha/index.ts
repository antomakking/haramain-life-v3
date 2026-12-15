import { A1 } from './a1';
import { A2 } from './a2';
import { B1 } from './b1';
import { B2 } from './b2';
import { C1 } from './c1';
import { C2 } from './c2';
import type { Level, Question, Skill, Unit } from './types';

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

/** Pasangan Arab–arti dari contoh tata bahasa, bacaan, dan percakapan di satu jenjang. */
function sentencePool(level: Level): { ar: string; id: string }[] {
  const out: { ar: string; id: string }[] = [];
  for (const u of level.units) {
    for (const g of u.grammar) for (const e of g.examples ?? []) out.push(e);
    if (u.reading) u.reading.ar.forEach((ar, i) => u.reading!.id[i] && out.push({ ar, id: u.reading!.id[i] }));
    for (const d of u.dialog?.lines ?? []) out.push({ ar: d.ar, id: d.id });
  }
  const seen = new Set<string>();
  return out.filter((x) => x.ar && x.id && !seen.has(x.ar) && seen.add(x.ar));
}

/** Soal "pilih artinya" dengan pengecoh dari arti lain di kumpulan yang sama. */
function meaningQuestions(pool: { ar: string; id: string }[], count: number, make: (ar: string) => Pick<Question, 'q' | 'audio'>, skill: Skill): Question[] {
  return shuffle(pool)
    .slice(0, count)
    .map((w) => {
      const others: string[] = [];
      for (const o of shuffle(pool)) {
        if (others.length === 3) break;
        if (o.id !== w.id && !others.includes(o.id)) others.push(o.id);
      }
      return { ...make(w.ar), opts: [w.id, ...others], skill };
    })
    .filter((q) => q.opts.length === 4);
}

/** Jumlah soal per keterampilan di ujian jenjang. */
export const EXAM_PER_SKILL = 7;
export const EXAM_SKILLS: Skill[] = ['istima', 'qiraah', 'kitabah'];

/**
 * Ujian jenjang: 21 soal, 7 per keterampilan.
 * - Istima': dengarkan kata/kalimat Arab, pilih artinya.
 * - Qira'ah: baca kalimat atau penggalan bacaan Arab, pilih artinya.
 * - Kitabah: soal bentuk dan tata bahasa dari tiap unit, ditambah menulis kata Arab yang tepat untuk arti yang diberikan.
 */
export function levelExam(level: Level): Question[] {
  const n = EXAM_PER_SKILL;
  const sentences = sentencePool(level);
  const words = level.units.flatMap((u) => u.vocab.map((v) => ({ ar: v.ar, id: v.id })));
  const short = [...words, ...sentences.filter((s) => s.ar.length <= 70)];

  const istima = meaningQuestions(short, n, (ar) => ({ q: 'Dengarkan, lalu pilih artinya.', audio: ar }), 'istima');
  const qiraah = meaningQuestions(sentences.length >= 4 ? sentences : short, n, (ar) => ({ q: `Baca, lalu pilih artinya: {${ar}}` }), 'qiraah');

  const handPer = Math.max(1, Math.ceil(4 / level.units.length));
  const hand = shuffle(level.units.flatMap((u) => shuffle(u.quiz).slice(0, handPer))).slice(0, 4);
  const vocab = shuffle(level.units.flatMap((u) => vocabQuestions(u, 2))).slice(0, n - hand.length);
  const kitabah = [...hand, ...vocab].map((q) => ({ ...q, skill: 'kitabah' as const }));

  return shuffle([...istima, ...qiraah, ...kitabah]);
}

/** Kuis unit tuntas bila nilainya ≥ PASS_SCORE. */
export const PASS_SCORE = 70;
