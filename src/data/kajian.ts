import type { City, PrayerKey } from '../lib/prayer';

/** Teks dwibahasa. */
type Bi = { id: string; en: string };

/**
 * Pola jadwal:
 * - 'tetap'     : rutin pada hari-hari di `days`.
 * - 'periodik'  : tidak setiap pekan; `days` = hari yang biasanya dipakai.
 * - 'musiman'   : daurah/musiman, mengikuti agenda resmi.
 */
export type KajianPattern = 'tetap' | 'periodik' | 'musiman';

export interface Kajian {
  id: string;
  city: City;
  name: string;
  /** Peran tambahan, mis. Imam Masjid Nabawi. */
  role?: Bi;
  topics: Bi;
  books?: string[];
  /** Indeks hari 0=Ahad … 6=Sabtu (waktu Arab Saudi). */
  days: number[];
  daysLabel: Bi;
  pattern: KajianPattern;
  /** Kajian dimulai ba'da shalat berikut. */
  after: PrayerKey[];
  /** Keterangan waktu tambahan (opsional). */
  timeNote?: Bi;
  location: Bi;
  /** Kajian berbahasa Indonesia. */
  indonesian?: boolean;
}

const ALL = [0, 1, 2, 3, 4, 5, 6];
const EXCEPT_FRI = [0, 1, 2, 3, 4, 6];
const IMAM_NABAWI: Bi = { id: 'Imam Masjid Nabawi', en: 'Imam of Masjid an-Nabawi' };
const IMAM_HARAM: Bi = { id: 'Imam Masjidil Haram', en: 'Imam of Masjid al-Haram' };

export const KAJIAN: Kajian[] = [
  // ───────────── Masjid Nabawi ─────────────
  {
    id: 'abdurrazzaq-albadr',
    city: 'madinah',
    name: "Syaikh Prof. Dr. Abdurrazzaq bin Abdul Muhsin Al-Badr",
    topics: { id: 'Akidah, Adab, Fiqih, Syarah', en: 'Creed, manners, fiqh, commentary' },
    books: ['Al-Adab Al-Mufrad', 'Shahih Bukhari'],
    days: EXCEPT_FRI,
    daysLabel: { id: 'Setiap hari kecuali Jumat', en: 'Daily except Friday' },
    pattern: 'tetap',
    after: ['fajr', 'asr', 'maghrib'],
    timeNote: { id: "Ba'da Subuh, dan ba'da Ashar/Maghrib", en: 'After Fajr, and after Asr/Maghrib' },
    location: {
      id: 'Perluasan Barat, dekat Pintu 5 (Bab Quba) atau Pintu 7 — area belakang shaf utama pria',
      en: 'West extension, near Gate 5 (Bab Quba) or Gate 7 — behind the main men’s rows',
    },
  },
  {
    id: 'sulaiman-ruhaily',
    city: 'madinah',
    name: 'Syaikh Prof. Dr. Sulaiman bin Salimullah Ar-Ruhaily',
    topics: { id: 'Ushul Fiqih, Fiqih, Manhaj', en: 'Usul al-fiqh, fiqh, methodology' },
    books: ['Umdatul Ahkam', 'Kitab Tauhid', 'Al-Waraqat'],
    days: [0, 1, 2, 3],
    daysLabel: { id: 'Ahad – Rabu', en: 'Sunday – Wednesday' },
    pattern: 'tetap',
    after: ['asr', 'maghrib'],
    location: { id: 'Perluasan Barat, Pintu 7 / 8', en: 'West extension, Gate 7 / 8' },
  },
  {
    id: 'shalih-suhaimi',
    city: 'madinah',
    name: "Syaikh Prof. Dr. Shalih bin Sa'ad As-Suhaimi",
    topics: { id: 'Akidah & Tauhid', en: 'Creed & tawhid' },
    books: ['Al-Aqidah Al-Wasithiyah', 'Fathul Majid'],
    days: [1, 2, 3, 4],
    daysLabel: { id: 'Senin – Kamis', en: 'Monday – Thursday' },
    pattern: 'tetap',
    after: ['asr', 'maghrib'],
    timeNote: { id: "Ba'da Ashar atau Maghrib", en: 'After Asr or Maghrib' },
    location: { id: 'Perluasan Barat, Pintu 5 – 7', en: 'West extension, Gates 5 – 7' },
  },
  {
    id: 'ibrahim-ruhaily',
    city: 'madinah',
    name: 'Syaikh Prof. Dr. Ibrahim bin Amir Ar-Ruhaily',
    topics: { id: 'Akidah & Manhaj', en: 'Creed & methodology' },
    days: [1, 2, 3],
    daysLabel: { id: 'Senin – Rabu', en: 'Monday – Wednesday' },
    pattern: 'tetap',
    after: ['maghrib'],
    location: { id: 'Perluasan Barat, Pintu 5 (Bab Quba)', en: 'West extension, Gate 5 (Bab Quba)' },
  },
  {
    id: 'abdulmuhsin-qasim',
    city: 'madinah',
    name: 'Syaikh Dr. Abdul Muhsin bin Muhammad Al-Qasim',
    role: IMAM_NABAWI,
    topics: { id: 'Fiqih, Hadits, Program Mutun Ilmiyyah', en: 'Fiqh, hadith, classical texts programme' },
    days: ALL,
    daysLabel: { id: 'Harian / pekan tertentu', en: 'Daily / certain weeks' },
    pattern: 'periodik',
    after: ['fajr', 'maghrib'],
    timeNote: { id: "Ba'da Subuh atau Maghrib", en: 'After Fajr or Maghrib' },
    location: {
      id: 'Area Utama / Raudhah Lama dekat Mihrab — akses Pintu 1 – 3 atau Pintu 37',
      en: 'Main area / old Rawdah near the mihrab — via Gates 1 – 3 or Gate 37',
    },
  },
  {
    id: 'abdullah-buaijan',
    city: 'madinah',
    name: "Syaikh Dr. Abdullah bin Abdurrahman Al-Bu'aijan",
    role: IMAM_NABAWI,
    topics: { id: 'Fiqih & Tafsir', en: 'Fiqh & tafsir' },
    books: ["Zadul Mustaqni'", "Tafsir As-Sa'di"],
    days: [0, 1, 2, 3],
    daysLabel: { id: 'Ahad – Rabu', en: 'Sunday – Wednesday' },
    pattern: 'tetap',
    after: ['maghrib'],
    location: { id: 'Perluasan Barat, Pintu 7 – 9', en: 'West extension, Gates 7 – 9' },
  },
  {
    id: 'khalid-muhanna',
    city: 'madinah',
    name: 'Syaikh Dr. Khalid bin Sulaiman Al-Muhanna',
    role: IMAM_NABAWI,
    topics: { id: 'Hadits & Musthalah', en: 'Hadith & hadith terminology' },
    days: [1, 2],
    daysLabel: { id: 'Senin & Selasa', en: 'Monday & Tuesday' },
    pattern: 'tetap',
    after: ['maghrib'],
    location: { id: 'Perluasan Barat, Pintu 7', en: 'West extension, Gate 7' },
  },
  {
    id: 'ariful-bahri',
    city: 'madinah',
    name: 'Ustadz Dr. Ariful Bahri, Lc., M.A.',
    role: { id: 'Kajian berbahasa Indonesia', en: 'Lessons in Indonesian' },
    topics: { id: 'Sirah, Fiqih Umrah, Fawaid Hadits', en: 'Seerah, fiqh of Umrah, hadith benefits' },
    days: ALL,
    daysLabel: { id: 'Setiap hari (kecuali libur resmi)', en: 'Daily (except official breaks)' },
    pattern: 'tetap',
    after: ['maghrib'],
    timeNote: { id: "Ba'da Maghrib s.d. menjelang Isya", en: 'After Maghrib until just before Isha' },
    location: { id: 'Pelataran luar Pintu 19 (sisi utara, area payung)', en: 'Outer courtyard by Gate 19 (north side, umbrella area)' },
    indonesian: true,
  },

  // ───────────── Masjidil Haram ─────────────
  {
    id: 'sudais',
    city: 'makkah',
    name: 'Syaikh Prof. Dr. Abdurrahman As-Sudais',
    role: IMAM_HARAM,
    topics: { id: 'Tafsir, Tadabbur, Akidah', en: 'Tafsir, reflection, creed' },
    days: [1],
    daysLabel: { id: 'Senin / periodik', en: 'Monday / periodic' },
    pattern: 'periodik',
    after: ['maghrib', 'isha'],
    timeNote: { id: "Ba'da Maghrib atau Isya", en: 'After Maghrib or Isha' },
    location: {
      id: 'Kursi Imam di Mataf — searah Hijr Ismail / Pintu King Fahd (79)',
      en: 'Imam’s chair in the Mataf — facing Hijr Ismail / King Fahd Gate (79)',
    },
  },
  {
    id: 'maher',
    city: 'makkah',
    name: "Syaikh Dr. Maher Al-Mu'aiqly",
    role: IMAM_HARAM,
    topics: { id: 'Fiqih & Tafsir', en: 'Fiqh & tafsir' },
    days: ALL,
    daysLabel: { id: 'Periodik / musiman', en: 'Periodic / seasonal' },
    pattern: 'musiman',
    after: ['maghrib'],
    location: { id: 'Mataf atau Lantai 1 dekat Pintu 79 / 84', en: 'Mataf or 1st floor near Gate 79 / 84' },
  },
  {
    id: 'yasir-dawsary',
    city: 'makkah',
    name: 'Syaikh Dr. Yasir Ad-Dawsary',
    role: IMAM_HARAM,
    topics: { id: "Tafsir, Qira'at, Tazkiyah", en: "Tafsir, qira'at, purification of the soul" },
    days: [1, 2],
    daysLabel: { id: 'Periodik (biasanya Senin / Selasa)', en: 'Periodic (usually Monday / Tuesday)' },
    pattern: 'periodik',
    after: ['maghrib'],
    location: { id: 'Lantai Dasar / Mataf, Pintu 89 – 90', en: 'Ground floor / Mataf, Gates 89 – 90' },
  },
  {
    id: 'bandar-balilah',
    city: 'makkah',
    name: 'Syaikh Dr. Bandar Balilah',
    role: IMAM_HARAM,
    topics: { id: 'Fiqih', en: 'Fiqh' },
    books: ['Bidayatul Mujtahid', 'Umdatul Fiqh'],
    days: [0, 1, 2],
    daysLabel: { id: 'Ahad – Selasa', en: 'Sunday – Tuesday' },
    pattern: 'tetap',
    after: ['maghrib'],
    location: {
      id: 'Lantai 1 Perluasan Raja Fahd, dekat tangga Pintu 84 atau 91',
      en: '1st floor King Fahd extension, near the stairs of Gate 84 or 91',
    },
  },
  {
    id: 'ibn-humaid',
    city: 'makkah',
    name: 'Syaikh Prof. Dr. Shalih bin Abdullah bin Humaid',
    role: IMAM_HARAM,
    topics: { id: 'Tafsir, Fiqih, Akhlak', en: 'Tafsir, fiqh, character' },
    days: [0, 1],
    daysLabel: { id: 'Ahad & Senin (periodik)', en: 'Sunday & Monday (periodic)' },
    pattern: 'periodik',
    after: ['asr', 'maghrib'],
    timeNote: { id: "Ba'da Ashar atau Maghrib", en: 'After Asr or Maghrib' },
    location: { id: 'Lantai Dasar, berhadapan Pintu 89 – 90', en: 'Ground floor, facing Gates 89 – 90' },
  },
  {
    id: 'saad-shathri',
    city: 'makkah',
    name: "Syaikh Prof. Dr. Sa'ad bin Nashir Asy-Syatsri",
    topics: { id: 'Ushul Fiqih, Maqashid, Hadits', en: 'Usul al-fiqh, maqasid, hadith' },
    days: [4, 5, 6],
    daysLabel: { id: 'Kamis – Sabtu (periodik)', en: 'Thursday – Saturday (periodic)' },
    pattern: 'periodik',
    after: ['fajr', 'asr', 'maghrib'],
    location: { id: 'Lantai 1, Pintu 74 / 84', en: '1st floor, Gate 74 / 84' },
  },
  {
    id: 'wasiullah-abbas',
    city: 'makkah',
    name: 'Syaikh Dr. Wasiullah bin Muhammad Abbas',
    topics: { id: 'Hadits', en: 'Hadith' },
    books: ['Shahih Muslim', 'Sunan Tirmidzi'],
    days: ALL,
    daysLabel: { id: 'Harian / pekan tertentu', en: 'Daily / certain weeks' },
    pattern: 'periodik',
    after: ['asr', 'maghrib'],
    location: { id: 'Lantai 1, Pintu 64 – 74', en: '1st floor, Gates 64 – 74' },
  },
  {
    id: 'abdulkarim-khudhair',
    city: 'makkah',
    name: 'Syaikh Prof. Dr. Abdul Karim Al-Khudhair',
    topics: { id: 'Hadits & Syarah', en: 'Hadith & commentary' },
    books: ['Shahih Bukhari', "Al-Muwaththa'"],
    days: ALL,
    daysLabel: { id: 'Daurah / musiman', en: 'Intensive course / seasonal' },
    pattern: 'musiman',
    after: ['asr', 'maghrib'],
    location: { id: 'Lantai 1, Pintu 84 – 91', en: '1st floor, Gates 84 – 91' },
  },
];

/** Panduan praktis per kota. */
export const KAJIAN_TIPS: Record<City, Bi[]> = {
  madinah: [
    { id: 'Datang 15–20 menit sebelum shalat agar dapat tempat dekat kursi syaikh.', en: 'Arrive 15–20 minutes before the prayer to sit near the sheikh’s chair.' },
    {
      id: 'Jamaah wanita: area wanita Perluasan Barat (Pintu 16 & 17) atau Perluasan Timur (Pintu 25 – 29); suara kajian disalurkan lewat pengeras.',
      en: 'Women: the women’s area of the West extension (Gates 16 & 17) or East extension (Gates 25 – 29); lessons are relayed by loudspeaker.',
    },
    { id: 'Cek status siaran sekitar 10 menit setelah adzan di laman resmi atau kanal YouTube Presidensi.', en: 'Check the live status about 10 minutes after the adhan on the official page or the Presidency’s YouTube channel.' },
  ],
  makkah: [
    { id: 'Kajian diadakan di kursi-kursi bernomor di Mataf, Lantai Dasar, dan Lantai 1 Perluasan Raja Fahd.', en: 'Lessons take place at numbered chairs in the Mataf, ground floor and 1st floor of the King Fahd extension.' },
    { id: 'Datang 15–20 menit sebelum shalat agar dapat tempat dekat kursi syaikh.', en: 'Arrive 15–20 minutes before the prayer to sit near the sheikh’s chair.' },
    { id: 'Jamaah wanita: mushalla wanita Lantai 1 sejajar Pintu 74, 84, dan 91.', en: 'Women: the women’s prayer areas on the 1st floor in line with Gates 74, 84 and 91.' },
    { id: 'Cek status siaran sekitar 10 menit setelah adzan di kanal YouTube Presidensi.', en: 'Check the live status about 10 minutes after the adhan on the Presidency’s YouTube channel.' },
  ],
};

export const KAJIAN_OFFICIAL_URL = 'https://prh.gov.sa/ar/almasjed_alnabawi/dourous-madina';
