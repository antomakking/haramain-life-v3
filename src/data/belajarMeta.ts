/** Id langkah Belajar Haji/Umrah (lihat data/belajar.ts); dipisah agar beranda tidak memuat seluruh materi. */
export const BELAJAR_STEP_IDS = {
  umrah: ['persiapan', 'ihram', 'talbiyah', 'thawaf', 'shalat-thawaf', 'sai', 'tahallul'],
  haji: ['umrah-tamattu', 'tarwiyah', 'arafah', 'muzdalifah', 'nahr', 'thawaf', 'sai', 'tasyriq', 'wada'],
} as const;
