/**
 * Ringkasan kecil kurikulum Fusha untuk beranda, agar halaman beranda
 * tidak memuat seluruh materi. Harus sejalan dengan src/data/fusha/*.ts.
 */
export const FUSHA_META: { id: string; code: string; units: string[] }[] = [
  { id: 'a1', code: 'A1', units: ['a1-1', 'a1-2', 'a1-3', 'a1-4', 'a1-5', 'a1-6'] },
  { id: 'a2', code: 'A2', units: ['a2-1', 'a2-2', 'a2-3', 'a2-4', 'a2-5', 'a2-6'] },
  { id: 'b1', code: 'B1', units: ['b1-1', 'b1-2', 'b1-3', 'b1-4', 'b1-5'] },
  { id: 'b2', code: 'B2', units: ['b2-1', 'b2-2', 'b2-3', 'b2-4', 'b2-5'] },
  { id: 'c1', code: 'C1', units: ['c1-1', 'c1-2', 'c1-3', 'c1-4'] },
  { id: 'c2', code: 'C2', units: ['c2-1', 'c2-2', 'c2-3', 'c2-4'] },
];

export const FUSHA_UNIT_TOTAL = FUSHA_META.reduce((n, l) => n + l.units.length, 0);
