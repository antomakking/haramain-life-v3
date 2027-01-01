/** Tipe bersama Pendamping Umrah & Pendamping Haji. */
import type { Bacaan } from './belajar';

export type Bi = { id: string; en: string };
export type Nusuk = 'tamattu' | 'ifrad' | 'qiran';
/** Titik mulai umrah: miqat kedatangan, atau tanah halal bagi yang sudah di Makkah (umrah kedua). */
export type Mulai = 'miqat' | 'makkah';

export interface PendampingCounter {
  /** Kunci unik penyimpanan hitungan. */
  key: string;
  kind: 'thawaf' | 'sai' | 'lempar';
  /** Nama penghitung bila satu langkah punya beberapa (mis. tiga jumrah). */
  label?: Bi;
  /** Tidak wajib dituntaskan untuk lanjut (seluruhnya, atau hanya pada jenis haji tertentu). */
  optional?: true | Nusuk[];
}

export interface PendampingCheck extends Bi {
  /** Hanya tampil untuk jenis haji tertentu. */
  nusuk?: Nusuk[];
}

export interface PendampingStep {
  id: string;
  /** Penanda hari, mis. "9 Dzulhijjah". */
  when?: Bi;
  /** Tempat langkah ini dilakukan. */
  where: Bi;
  title: Bi;
  intro: Bi;
  /** Hal yang perlu dipastikan; jamaah mencentangnya satu per satu. */
  checks: PendampingCheck[];
  /** Penghitung 7 putaran/lintasan/lemparan. */
  counters?: PendampingCounter[];
  bacaan?: Bacaan[];
  tips?: Bi[];
  /** Rujukan dalil singkat. */
  dalil?: Bi;
  hukum: 'rukun' | 'wajib' | 'sunnah' | 'persiapan';
  /** Hanya untuk jenis haji tertentu. */
  nusuk?: Nusuk[];
  /** Langkah boleh dilewati; teks tombolnya. */
  skippable?: Bi;
  /** Tautan bantu ke halaman lain. */
  link?: { to: string; label: Bi };
}
