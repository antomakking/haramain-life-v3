import type { Bi } from './portal';

export interface ScholarProfile {
  name: string;
  fullName?: string;
  arabic?: string;
  mosqueName?: Bi;
  roleBadge?: Bi;
  birth?: { short?: Bi; desc?: Bi };
  highestDegree?: Bi;
  education?: { id: string[]; en: string[] };
  career?: { id: string[]; en: string[] };
  tilawah?: Bi;
}

let cache: Record<string, ScholarProfile> | null = null;

/** Profil ulama dimuat terpisah (±110 KB) hanya saat dibutuhkan. */
async function loadAll(): Promise<Record<string, ScholarProfile>> {
  if (!cache) cache = (await import('./portal/scholars.json')).default as unknown as Record<string, ScholarProfile>;
  return cache;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/syekh|syaikh|sheikh|prof\.|dr\.|\bbin\b|al-|as-|asy-|ats-|ad-|ash-|at-|an-|ar-/g, ' ')
    .replace(/[^a-z]/g, '');

/** Nama keluarga (kata terakhir) yang dinormalisasi, misal "Al-Budair" → "budair". */
const surname = (s: string) => {
  const words = s.split(/\s+/).filter(Boolean);
  return norm(words[words.length - 1] ?? '');
};

/** Cari profil berdasarkan nama imam di jadwal (ejaan bisa berbeda). */
export async function findScholar(name: string): Promise<ScholarProfile | null> {
  const all = await loadAll();
  if (all[name]) return all[name];
  const target = norm(name);
  const list = Object.values(all);
  const exact = list.find((p) => norm(p.name) === target);
  if (exact) return exact;
  const last = surname(name);
  if (last.length < 4) return null;
  // Toleransi ejaan ringan: Hudhaify/Hudaify, Qasim/Qassim
  // Kerangka konsonan: Ahmed≈Ahmad, Qurafi≈Qarafi, Shamsan≈Syamsan, Hudhaify≈Hudaify
  const loose = (s: string) => s.slice(0, 1) + s.slice(1).replace(/[aeiouyh]/g, '').replace(/(.)\1/g, '$1');
  const candidates = list.filter((p) => loose(surname(p.name)) === loose(last));
  if (candidates.length === 1) return candidates[0];
  // Nama keluarga sama (misal dua Al-Hudhaify): cocokkan juga nama depan
  const given = firstName(name);
  return candidates.find((p) => loose(firstName(p.name)) === loose(given)) ?? null;
}

/** Nama depan setelah gelar, misal "Syekh Dr. Ali Al-Hudhaify" → "ali". */
function firstName(s: string): string {
  const words = s.split(/\s+/).filter((w) => !/^(syekh|syaikh|sheikh|prof\.?|dr\.?)$/i.test(w));
  return norm(words[0] ?? '');
}
