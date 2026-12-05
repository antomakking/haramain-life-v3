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
  /** Kanal multibahasa: tampilkan pilihan bahasa (bawaan Indonesia). */
  multilingual?: boolean;
}

export type VideoLang = 'id' | 'ms' | 'en' | 'ar' | 'fr' | 'ru' | 'tr' | 'bn' | 'ur' | 'zh' | 'other';

/** Pilihan bahasa video khutbah (urutan tampil). */
export const VIDEO_LANGS: { value: VideoLang; label: string }[] = [
  { value: 'id', label: 'Indonesia' },
  { value: 'ms', label: 'Melayu' },
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'fr', label: 'Français' },
  { value: 'tr', label: 'Türkçe' },
  { value: 'ru', label: 'Русский' },
  { value: 'ur', label: 'اردو' },
  { value: 'bn', label: 'বাংলা' },
  { value: 'zh', label: '中文' },
  { value: 'other', label: 'Lainnya' },
];

/** Tebak bahasa video dari judulnya (kanal khutbah mengunggah terjemahan belasan bahasa). */
export function videoLang(title: string): VideoLang {
  const t = title.toLowerCase();
  if (/melayu|الملايوية|jumaat|mendengar terjemahan/.test(t)) return 'ms';
  if (/indonesia|الإندونيسية/.test(t) || /\b(khutbah|terjemahan|dengarkan|kajian|ceramah)\b/.test(t)) return 'id';
  if (/[Ѐ-ӿ]/.test(title)) return 'ru';
  if (/[ঀ-৿]/.test(title)) return 'bn';
  if (/[一-鿿]/.test(title)) return 'zh';
  if (/français|الفرنسية|sermon du|extraits du|mosquée/.test(t)) return 'fr';
  if (/türk|hutbe|mescid|\bcuma\b/.test(t)) return 'tr';
  if (/english|الإنجليزية|\blisten to\b|\bsermon\b|\bexcerpts\b|\bfriday\b/.test(t)) return 'en';
  if (/[ٹڈڑںےہکگپچژ]/.test(title)) return 'ur';
  if (/[؀-ۿ]/.test(title)) return 'ar';
  return 'other';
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
    multilingual: true,
    desc: { id: 'Kanal induk: dauroh, acara khusus, terjemahan khutbah Jumat', en: 'Main channel: courses, special events, Friday sermon translations' },
  },
  {
    handle: 'Al-haramain-Sermons',
    name: 'Al-haramain Sermons',
    category: 'khutbah',
    multilingual: true,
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
