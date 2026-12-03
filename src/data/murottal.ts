/**
 * Video murottal (tilawah shalat fardhu) imam Masjidil Haram & Masjid Nabawi.
 * Dipakai halaman /imam/murottal dan fungsi server /api/murottal.
 *
 * Sumber:
 * - Masjidil Haram: kanal resmi Wakalah Syu'un Al-A'immah wal Mu'adzdzinin
 *   (@Emam_moathen, akun media sosial "moathemam").
 * - Masjid Nabawi: kanal @TILAWAT_AL_HARAMIN (rekaman siaran resmi Masjid Nabawi).
 */
import type { City } from '../lib/prayer';

type Bi = { id: string; en: string };

export interface MurottalSource {
  handle: string;
  name: string;
  /** Kota yang diambil dari kanal ini (video kota lain diabaikan agar tidak dobel). */
  city: City;
  /** Playlist tambahan (ID) selain tab Video kanal. */
  playlists: string[];
  /** Kata kunci pencarian di dalam kanal, untuk imam yang jarang muncul di unggahan terbaru. */
  searches?: string[];
}

export const MUROTTAL_SOURCES: MurottalSource[] = [
  // تلاوات الفروض 1448هـ
  { handle: 'Emam_moathen', name: 'شؤون الأئمة والمؤذنين', city: 'makkah', playlists: ['PLTynHrPb2k6Q'], searches: ['صلاة السديس'] },
  {
    handle: 'TILAWAT_AL_HARAMIN',
    name: 'تلاوات الحرمين الشريفين',
    city: 'madinah',
    // Playlist per imam Masjid Nabawi + Tarawih & Tahajud Nabawi 1447
    playlists: [
      'PL3_ajdGXvc8eBd0rAsdOROu5cLth-aLVV', // Abdul Muhsin Al-Qasim
      'PL3_ajdGXvc8fgvNr29nRPFsS45ZHLeGkX', // Husain Alu Syaikh
      'PL3_ajdGXvc8c35i5B3NiXcusfpCvnPzLB', // Abdullah Al-Bu'ayjan
      'PL3_ajdGXvc8c7hMPqTkMzZtXhaJMOOT2l', // Ali Al-Hudzaifi
      'PL3_ajdGXvc8cxNex1nECR0_ZYQvcDLBZ5', // Ahmad Al-Hudzaifi
      'PL3_ajdGXvc8e-ww3frtxQ6Kerz7KY2iSd', // Abdul Bari Ats-Tsubaiti
      'PL3_ajdGXvc8eoegEJAHKlIRsjjBGPxAJc', // Shalah Al-Budair
      'PL3_ajdGXvc8cJk1Xz4C4I902Kjx6GEu69', // Khalid Al-Muhanna
      'PL3_ajdGXvc8fw9b1HQUmEv3oIidpwyVPD', // Abdullah Al-Qarafi
      'PL3_ajdGXvc8fdfVoOyD4lCVeHr-QksoR3', // Muhammad Barhaji
      'PL3_ajdGXvc8cZIRgKJT0yntXjBDA2TG62', // Tarawih & Tahajud Nabawi 1447
    ],
  },
];

export interface MurottalImam {
  id: string;
  name: string;
  city: City;
  /** Potongan nama Arab untuk dicocokkan dengan judul video. */
  match: string[];
}

export const MUROTTAL_IMAMS: MurottalImam[] = [
  // Masjidil Haram
  { id: 'sudais', name: 'Abdurrahman As-Sudais', city: 'makkah', match: ['السديس'] },
  { id: 'muaiqly', name: 'Maher Al-Mu’aiqly', city: 'makkah', match: ['المعيقلي'] },
  { id: 'juhany', name: 'Abdullah Al-Juhany', city: 'makkah', match: ['الجهني'] },
  { id: 'baleelah', name: 'Bandar Baleelah', city: 'makkah', match: ['بليلة', 'بليله'] },
  { id: 'dosari', name: 'Yasser Ad-Dosari', city: 'makkah', match: ['الدوسري'] },
  { id: 'ghazzawi', name: 'Faisal Ghazzawi', city: 'makkah', match: ['غزاوي'] },
  { id: 'turki', name: 'Badr At-Turki', city: 'makkah', match: ['التركي'] },
  { id: 'shamsan', name: 'Al-Waleed Asy-Syamsan', city: 'makkah', match: ['الشمسان'] },
  { id: 'humaid', name: 'Shalih bin Humaid', city: 'makkah', match: ['بن حميد'] },
  { id: 'khayyat', name: 'Usamah Khayyat', city: 'makkah', match: ['خياط'] },
  { id: 'shuraim', name: 'Su’ud Asy-Syuraim', city: 'makkah', match: ['الشريم'] },
  // Masjid Nabawi
  { id: 'qasim', name: 'Abdul Muhsin Al-Qasim', city: 'madinah', match: ['القاسم'] },
  { id: 'alsheikh', name: 'Husain Alu Syaikh', city: 'madinah', match: ['آل الشيخ', 'ال الشيخ'] },
  { id: 'buayjan', name: 'Abdullah Al-Bu’ayjan', city: 'madinah', match: ['البعيجان'] },
  { id: 'hudhaify', name: 'Ali Al-Hudzaifi', city: 'madinah', match: ['علي الحذيفي'] },
  { id: 'hudhaify-a', name: 'Ahmad Al-Hudzaifi', city: 'madinah', match: ['أحمد الحذيفي', 'احمد الحذيفي'] },
  { id: 'thubaity', name: 'Abdul Bari Ats-Tsubaiti', city: 'madinah', match: ['الثبيتي'] },
  { id: 'budair', name: 'Shalah Al-Budair', city: 'madinah', match: ['البدير'] },
  { id: 'muhanna', name: 'Khalid Al-Muhanna', city: 'madinah', match: ['المهنا'] },
  { id: 'qarafi', name: 'Abdullah Al-Qarafi', city: 'madinah', match: ['القرافي'] },
  { id: 'barhaji', name: 'Muhammad Barhaji', city: 'madinah', match: ['برهجي'] },
  { id: 'khalifi', name: 'Ahmad Al-Khalifi', city: 'madinah', match: ['الخليفي'] },
];

export type MurottalPrayer = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'jumuah' | 'tarawih';

export const MUROTTAL_PRAYERS: { value: MurottalPrayer; match: string[]; label: Bi }[] = [
  { value: 'fajr', match: ['الفجر'], label: { id: 'Subuh', en: 'Fajr' } },
  { value: 'dhuhr', match: ['الظهر'], label: { id: 'Dzuhur', en: 'Dhuhr' } },
  { value: 'asr', match: ['العصر'], label: { id: 'Ashar', en: 'Asr' } },
  { value: 'maghrib', match: ['المغرب'], label: { id: 'Maghrib', en: 'Maghrib' } },
  { value: 'isha', match: ['العشاء'], label: { id: 'Isya', en: 'Isha' } },
  { value: 'jumuah', match: ['الجمعة'], label: { id: 'Jumat', en: 'Jumu’ah' } },
  { value: 'tarawih', match: ['التراويح', 'التهجد'], label: { id: 'Tarawih & Tahajud', en: 'Tarawih & Tahajjud' } },
];

const HIJRI_MONTHS: [string, number][] = [
  ['محرم', 1],
  ['صفر', 2],
  ['ربيع الأول', 3],
  ['ربيع الاول', 3],
  ['ربيع الآخر', 4],
  ['ربيع الثاني', 4],
  ['ربيع الاخر', 4],
  ['جمادى الأولى', 5],
  ['جمادى الاولى', 5],
  ['جمادي الأولى', 5],
  ['جمادي الاولى', 5],
  ['جمادى الآخرة', 6],
  ['جمادى الاخرة', 6],
  ['جمادي الآخرة', 6],
  ['جمادي الاخرة', 6],
  ['جمادى الثانية', 6],
  ['رجب', 7],
  ['شعبان', 8],
  ['رمضان', 9],
  ['شوال', 10],
  ['ذو القعدة', 11],
  ['ذي القعدة', 11],
  ['ذو الحجة', 12],
  ['ذي الحجة', 12],
];

export const HIJRI_MONTH_NAMES: Bi[] = [
  { id: 'Muharram', en: 'Muharram' },
  { id: 'Safar', en: 'Safar' },
  { id: 'Rabiul Awal', en: 'Rabi al-Awwal' },
  { id: 'Rabiul Akhir', en: 'Rabi al-Akhir' },
  { id: 'Jumadil Awal', en: 'Jumada al-Ula' },
  { id: 'Jumadil Akhir', en: 'Jumada al-Akhirah' },
  { id: 'Rajab', en: 'Rajab' },
  { id: 'Syakban', en: 'Shaban' },
  { id: 'Ramadhan', en: 'Ramadan' },
  { id: 'Syawal', en: 'Shawwal' },
  { id: 'Dzulqa’dah', en: 'Dhu al-Qadah' },
  { id: 'Dzulhijjah', en: 'Dhu al-Hijjah' },
];

export interface MurottalVideo {
  id: string;
  title: string;
  city: City;
  imam: string | null;
  prayer: MurottalPrayer | null;
  /** Tanggal Hijriah dari judul: [tahun, bulan, hari] */
  hijri: [number, number, number] | null;
  duration?: string;
  channel: string;
}

/** Ubah angka Arab-Indik (٠-٩) menjadi angka Latin. */
export function latinDigits(s: string): string {
  return s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function parseHijri(title: string): [number, number, number] | null {
  // Samakan variasi ejaan: "ذوالقعدة" → "ذو القعدة", "جمادي" → "جمادى", hamzah → alif polos
  const s = latinDigits(title)
    .replace(/(ذو|ذي)(?=ال)/g, '$1 ')
    .replace(/جمادي/g, 'جمادى')
    .replace(/[أإآ]/g, 'ا');
  for (const [raw, month] of HIJRI_MONTHS) {
    const name = raw.replace(/[أإآ]/g, 'ا');
    const i = s.indexOf(name);
    if (i < 0) continue;
    const day = s.slice(0, i).match(/(\d{1,2})\s*$/);
    const year = s.slice(i + name.length).match(/^\s*(\d{4})/);
    if (day && year) return [Number(year[1]), month, Number(day[1])];
  }
  return null;
}

/**
 * Klasifikasikan judul video. Hanya tilawah shalat (bukan khutbah, doa, atau adzan)
 * yang dikembalikan; selain itu null.
 */
export function classifyMurottal(id: string, title: string, channel: string, duration?: string): MurottalVideo | null {
  if (!/صلاة|صلاتي|المصحف الصوتي/.test(title)) return null;
  if (/خطبة|دعاء|أذان|اذان|إقامة|اقامة/.test(title)) return null;
  const city: City | null = /النبوي|المدينة/.test(title) ? 'madinah' : /المكي|الحرام|مكة/.test(title) ? 'makkah' : null;
  if (!city) return null;
  const imam = MUROTTAL_IMAMS.find((im) => im.city === city && im.match.some((m) => title.includes(m)))?.id ?? null;
  const prayer = MUROTTAL_PRAYERS.find((p) => p.match.some((m) => title.includes(m)))?.value ?? null;
  return { id, title, city, imam, prayer, hijri: parseHijri(title), duration, channel };
}
