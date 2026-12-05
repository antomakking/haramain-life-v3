/** Pola historis rata-rata kepadatan mingguan (%) di Masjidil Haram & Masjid Nabawi. */

export interface DayTrendData {
  dayKey: string;
  dayShort: { id: string; en: string };
  dayFull: { id: string; en: string };
  makkahAvg: number;
  madinahAvg: number;
  makkahPrayers: { fajr: number; dhuhr: number; asr: number; maghrib: number; isha: number };
  madinahPrayers: { fajr: number; dhuhr: number; asr: number; maghrib: number; isha: number };
  note: { id: string; en: string };
}

export const WEEKLY_TREND_DATA: DayTrendData[] = [
  {
    dayKey: 'sun',
    dayShort: { id: 'Ahad', en: 'Sun' },
    dayFull: { id: 'Ahad (Sunday)', en: 'Sunday' },
    makkahAvg: 68,
    madinahAvg: 66,
    makkahPrayers: { fajr: 72, dhuhr: 65, asr: 62, maghrib: 75, isha: 70 },
    madinahPrayers: { fajr: 70, dhuhr: 62, asr: 60, maghrib: 73, isha: 68 },
    note: {
      id: 'Awal pekan kerja Arab Saudi. Kepadatan tergolong sedang.',
      en: 'Start of the Saudi work week. Crowd level is generally moderate.',
    },
  },
  {
    dayKey: 'mon',
    dayShort: { id: 'Senin', en: 'Mon' },
    dayFull: { id: 'Senin (Monday)', en: 'Monday' },
    makkahAvg: 72,
    madinahAvg: 70,
    makkahPrayers: { fajr: 78, dhuhr: 68, asr: 65, maghrib: 80, isha: 75 },
    madinahPrayers: { fajr: 75, dhuhr: 66, asr: 63, maghrib: 78, isha: 72 },
    note: {
      id: 'Hari puasa sunnah Senin. Ramai jamaah berbuka puasa di pelataran Maghrib.',
      en: 'Sunnah fasting day. Pilgrims gather for iftar around Maghrib prayer.',
    },
  },
  {
    dayKey: 'tue',
    dayShort: { id: 'Selasa', en: 'Tue' },
    dayFull: { id: 'Selasa (Tuesday)', en: 'Tuesday' },
    makkahAvg: 58,
    madinahAvg: 55,
    makkahPrayers: { fajr: 65, dhuhr: 54, asr: 52, maghrib: 68, isha: 62 },
    madinahPrayers: { fajr: 62, dhuhr: 52, asr: 50, maghrib: 65, isha: 58 },
    note: {
      id: 'Hari terlonggar dalam sepekan! Sangat ideal untuk Thawaf & Ziarah Raudhah.',
      en: 'Calmest day of the week! Very ideal for Tawaf and Rawdah visitation.',
    },
  },
  {
    dayKey: 'wed',
    dayShort: { id: 'Rabu', en: 'Wed' },
    dayFull: { id: 'Rabu (Wednesday)', en: 'Wednesday' },
    makkahAvg: 60,
    madinahAvg: 58,
    makkahPrayers: { fajr: 66, dhuhr: 56, asr: 54, maghrib: 70, isha: 64 },
    madinahPrayers: { fajr: 64, dhuhr: 54, asr: 52, maghrib: 68, isha: 60 },
    note: {
      id: 'Kepadatan tergolong rendah hingga sedang. Akses pintu utama sangat lancar.',
      en: 'Low to moderate crowd density. Main entrance gates are easily accessible.',
    },
  },
  {
    dayKey: 'thu',
    dayShort: { id: 'Kamis', en: 'Thu' },
    dayFull: { id: 'Kamis (Thursday)', en: 'Thursday' },
    makkahAvg: 82,
    madinahAvg: 84,
    makkahPrayers: { fajr: 75, dhuhr: 78, asr: 80, maghrib: 90, isha: 88 },
    madinahPrayers: { fajr: 72, dhuhr: 80, asr: 82, maghrib: 92, isha: 90 },
    note: {
      id: 'Malam Jumat (Friday Eve). Lonjakan jamaah lokal & ziarah Raudhah.',
      en: 'Eve of Friday. Notable influx of local visitors and Rawdah pilgrims.',
    },
  },
  {
    dayKey: 'fri',
    dayShort: { id: 'Jumat', en: 'Fri' },
    dayFull: { id: "Jumat (Friday - Jumu'ah)", en: 'Friday (Jumu\'ah)' },
    makkahAvg: 95,
    madinahAvg: 92,
    makkahPrayers: { fajr: 90, dhuhr: 98, asr: 92, maghrib: 96, isha: 94 },
    madinahPrayers: { fajr: 88, dhuhr: 96, asr: 88, maghrib: 94, isha: 92 },
    note: {
      id: 'PUNCAK KERAMAIAN DALAM SEPEKAN! Pelataran Shalat Jumat penuh sejak 10:00 AST.',
      en: 'WEEKLY CAPACITY PEAK! Friday congregational rows full from 10:00 AST.',
    },
  },
  {
    dayKey: 'sat',
    dayShort: { id: 'Sabtu', en: 'Sat' },
    dayFull: { id: 'Sabtu (Saturday)', en: 'Saturday' },
    makkahAvg: 78,
    madinahAvg: 75,
    makkahPrayers: { fajr: 80, dhuhr: 74, asr: 72, maghrib: 84, isha: 80 },
    madinahPrayers: { fajr: 78, dhuhr: 70, asr: 68, maghrib: 82, isha: 76 },
    note: {
      id: 'Akhir pekan lokal. Arus jamaah melandai kembali menjelang malam.',
      en: 'Local weekend. Pilgrim flows gradually ease into the night.',
    },
  },
];
