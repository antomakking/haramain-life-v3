/**
 * Judul & deskripsi halaman detail. Dipakai di aplikasi (useSeo) dan saat prerender
 * (src/seo/prerender.ts) agar keduanya selalu sama. Hanya impor tipe, jadi tetap ringan.
 */
import type { DoaCategory } from '../data/doaDzikir';
import type { Bab } from '../data/sejarahKota';
import type { HistoryBook } from '../data/sirah';
import type { Ziyarah } from '../data/ziyarah';
import { ZCITY_NAME } from '../lib/zcity';

export interface DetailMeta {
  title: string;
  description: string;
}

/** Pemendek deskripsi agar muat di hasil pencarian (±160 karakter). */
export function clip(text: string, max = 158): string {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 80)).replace(/[,;:.\s]+$/, '') + '…';
}

export const ziyarahMeta = (z: Ziyarah): DetailMeta => ({
  title: `${z.name.id}: Sejarah & Keutamaan (${ZCITY_NAME[z.city]})`,
  description: clip(z.summary.id),
});

export function babMeta(h: HistoryBook, bab?: Bab): DetailMeta {
  if (!bab) return { title: h.title, description: clip(h.intro) };
  const firstPara = bab.blocks.find((b) => b.t === 'p')?.text ?? '';
  return { title: `${bab.title} – ${h.title}`, description: clip(`${bab.subtitle}. ${firstPara}`) };
}

export const doaCategoryMeta = (c: DoaCategory): DetailMeta => ({
  title: `${c.title}: Teks Arab, Latin & Artinya`,
  description: clip(`${c.desc.replace(/\.$/, '')}. Lengkap dengan teks Arab, latin, arti, dan sumber dalilnya.`),
});

/** Aturan pratinjau tamu (sama di aplikasi & prerender). */
export const PREVIEW = {
  /** Jumlah blok bab yang terbuka untuk tamu. */
  babBlocks: (n: number) => Math.max(2, Math.ceil(n / 3)),
  doaItems: 3,
  belajarSteps: 2,
};
