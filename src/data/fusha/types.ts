/**
 * Kurikulum Bahasa Arab Fusha berjenjang A1–C2.
 * Jenjang mengikuti skala global CEFR (Common European Framework of Reference for Languages,
 * Council of Europe 2001 & Companion Volume 2020), dengan padanan perkiraan ACTFL Proficiency Guidelines.
 *
 * Penulisan di dalam teks Indonesia: {…} = potongan teks Arab (ditampilkan dengan huruf Arab).
 */
export type LevelId = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

export interface Vocab {
  ar: string;
  id: string;
  /** Cara baca latin (hanya level awal). */
  lat?: string;
}

export interface Example {
  ar: string;
  id: string;
}

export interface Grammar {
  title: string;
  /** Paragraf penjelasan; {…} = teks Arab. */
  body: string[];
  table?: { head: string[]; rows: string[][] };
  examples?: Example[];
}

export interface Reading {
  title: string;
  /** Paragraf/kalimat Arab berharakat, sejajar dengan terjemahan `id`. */
  ar: string[];
  id: string[];
  note?: string;
}

export interface DialogLine {
  /** 0 = penutur pertama, 1 = penutur kedua. */
  who: 0 | 1;
  ar: string;
  id: string;
}

export interface Dialog {
  title: string;
  people: [string, string];
  lines: DialogLine[];
}

/** Keterampilan yang diuji di ujian jenjang (kalam dinilai lewat ujian praktik). */
export type Skill = 'istima' | 'qiraah' | 'kitabah';

/** Soal pilihan ganda. Jawaban benar selalu `opts[0]`; urutan diacak saat ditampilkan. */
export interface Question {
  q: string;
  opts: string[];
  why?: string;
  /** Keterampilan yang diuji (hanya di ujian jenjang). */
  skill?: Skill;
  /** Teks Arab yang diperdengarkan (soal istima'); teksnya tidak ditampilkan. */
  audio?: string;
}

export interface Unit {
  id: string;
  title: string;
  titleAr: string;
  goals: string[];
  vocab: Vocab[];
  grammar: Grammar[];
  reading?: Reading;
  dialog?: Dialog;
  quiz: Question[];
}

export interface Level {
  id: LevelId;
  code: string;
  name: string;
  nameAr: string;
  /** Padanan perkiraan pada skala ACTFL. */
  actfl: string;
  summary: string;
  /** Deskriptor "saya bisa" (diringkas dari skala global CEFR). */
  canDo: string[];
  units: Unit[];
}

export const v = (ar: string, id: string, lat?: string): Vocab => (lat ? { ar, id, lat } : { ar, id });
export const ex = (ar: string, id: string): Example => ({ ar, id });
/** Soal: jawaban benar ditulis pertama. */
export const Q = (q: string, opts: string[], why?: string): Question => (why ? { q, opts, why } : { q, opts });
