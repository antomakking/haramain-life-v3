/**
 * Kanal YouTube resmi kajian Haramain (daftar dari pemilik proyek).
 * Dipakai di halaman Video Kajian dan oleh fungsi server /api/videos
 * (sebagai daftar putih: hanya kanal di sini yang boleh diambil).
 */
type Bi = { id: string; en: string };

export type VideoCategory = 'haram' | 'nabawi' | 'khutbah' | 'syaikh' | 'indonesia';

export interface VideoChannel {
  /** Handle YouTube tanpa "@". */
  handle: string;
  name: string;
  category: VideoCategory;
  desc: Bi;
  /** Kanal multibahasa: hanya tampilkan video berbahasa Indonesia. */
  onlyIndonesian?: boolean;
}

/** Judul video terjemahan berbahasa Indonesia (bukan Melayu/bahasa lain). */
export function isIndonesianTitle(title: string): boolean {
  if (/melayu|الملايوية|jumaat/i.test(title)) return false;
  if (/indonesia|الإندونيسية/i.test(title)) return true;
  return /\b(khutbah|terjemahan|dengarkan|kajian|ceramah)\b/i.test(title);
}

export const VIDEO_CHANNELS: VideoChannel[] = [
  {
    handle: 'twjehDM',
    name: 'Lectures from Al-Masjid Al-Haram',
    category: 'haram',
    desc: { id: 'Siaran langsung & arsip kajian kitab di Masjidil Haram', en: 'Live and archived lessons at Masjid al-Haram' },
  },
  {
    handle: 'wmngovksa',
    name: 'دروس المسجد النبوي',
    category: 'nabawi',
    desc: { id: 'Siaran langsung & rekaman halaqah ilmiah di Masjid Nabawi', en: 'Live and recorded study circles at the Prophet’s Mosque' },
  },
  {
    handle: 'PRAGOVSA',
    name: 'Presidensi Urusan Agama Haramain',
    category: 'khutbah',
    onlyIndonesian: true,
    desc: { id: 'Kanal induk: dauroh, acara khusus, terjemahan khutbah Jumat', en: 'Main channel: courses, special events, Friday sermon translations' },
  },
  {
    handle: 'Al-haramain-Sermons',
    name: 'Al-haramain Sermons',
    category: 'khutbah',
    onlyIndonesian: true,
    desc: { id: 'Arsip khutbah Jumat dengan terjemahan Indonesia', en: 'Friday sermon archive with Indonesian & Malay translation' },
  },
  {
    handle: 'sualruhaily',
    name: 'Syaikh Sulaiman Ar-Ruhaily',
    category: 'syaikh',
    desc: { id: 'Syarah kitab di Masjid Nabawi & Masjid Quba', en: 'Book commentaries at the Prophet’s Mosque & Quba' },
  },
  {
    handle: 'rehyili',
    name: 'Syaikh Ibrahim Ar-Ruhaily',
    category: 'syaikh',
    desc: { id: 'Kajian akidah & manhaj di Masjid Nabawi', en: 'Creed & methodology lessons at the Prophet’s Mosque' },
  },
  {
    handle: 'ustadzarifulbahri6635',
    name: 'Ustadz Dr. Ariful Bahri',
    category: 'indonesia',
    desc: { id: 'Kajian berbahasa Indonesia, Pintu 19 Masjid Nabawi', en: 'Indonesian lessons, Gate 19 of the Prophet’s Mosque' },
  },
  {
    handle: 'ruam5310',
    name: 'Kajian Pintu 19',
    category: 'indonesia',
    desc: { id: 'Siaran ulang harian kajian Pintu 19 Masjid Nabawi', en: 'Daily replays of the Gate 19 lessons' },
  },
];

export const VIDEO_CATEGORIES: { value: VideoCategory; label: Bi }[] = [
  { value: 'haram', label: { id: 'Masjidil Haram', en: 'Masjid al-Haram' } },
  { value: 'nabawi', label: { id: 'Masjid Nabawi', en: 'Prophet’s Mosque' } },
  { value: 'indonesia', label: { id: 'Bahasa Indonesia', en: 'Indonesian' } },
  { value: 'syaikh', label: { id: 'Kanal Syaikh', en: 'Scholars' } },
  { value: 'khutbah', label: { id: 'Khutbah & Presidensi', en: 'Sermons & Presidency' } },
];

/** Tautan lain (bukan YouTube) yang menyimpan indeks kajian. */
export const EXTRA_LINKS: { name: string; url: string; desc: Bi }[] = [
  { name: 'al-badr.net', url: 'https://www.al-badr.net/', desc: { id: 'Arsip kajian Syaikh Abdurrazzaq Al-Badr', en: 'Lessons of Sheikh Abdurrazzaq Al-Badr' } },
  { name: 'alshathri.net', url: 'https://www.alshathri.net/media/youtube', desc: { id: 'Indeks video Syaikh Sa’ad Asy-Syatsri', en: 'Video index of Sheikh Sa’ad Ash-Shathri' } },
];
