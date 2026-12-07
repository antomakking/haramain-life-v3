import type { City } from './prayer';

/** Kota di bagian Ziyarah: Makkah, Madinah, dan Thaif. */
export type ZCity = City | 'taif';

export const parseZCity = (v: string | null | undefined, fallback: ZCity = 'makkah'): ZCity =>
  v === 'makkah' || v === 'madinah' || v === 'taif' ? v : fallback;

export const ZCITY_NAME: Record<ZCity, string> = { makkah: 'Makkah', madinah: 'Madinah', taif: 'Thaif' };
