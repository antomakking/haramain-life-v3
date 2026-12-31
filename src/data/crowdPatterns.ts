/**
 * Pola kepadatan per jam (%), indeks 0-23 = jam waktu Arab Saudi. Semuanya perkiraan, bukan sensor.
 *
 * Ramadan di Masjidil Haram mengikuti keterangan Kementerian Haji & Umrah Saudi (Gulf News, 2026):
 * paling padat 16.00-22.00 dan 05.00-08.00, sedang 23.00-04.00, lebih longgar 08.00-15.00.
 * Hari biasa di Masjidil Haram ada di translations.ts (hourly_crowd).
 */

/** Masjidil Haram, Ramadan. */
export const MAKKAH_RAMADAN = [68, 66, 68, 72, 80, 92, 90, 84, 62, 52, 50, 55, 66, 60, 58, 68, 86, 93, 98, 96, 98, 96, 90, 74];

/** Masjid Nabawi, Ramadan: puncak dari menjelang berbuka sampai usai Tarawih. */
export const MADINAH_RAMADAN = [50, 46, 50, 60, 76, 88, 66, 48, 44, 44, 46, 56, 70, 56, 54, 68, 76, 90, 96, 92, 96, 94, 78, 58];

/** Masjid Nabawi, hari biasa di luar waktu salat; jam salat memakai madinahPrayers di weeklyTrend.ts. */
export const MADINAH_BASE = [30, 26, 28, 38, 55, 60, 52, 40, 38, 40, 44, 54, 56, 50, 46, 54, 54, 64, 68, 66, 58, 50, 42, 34];

/** Sepuluh malam terakhir: jam 22.00-04.00 tetap padat karena salat malam berjamaah dan i'tikaf. */
export const LAST_TEN_NIGHT_MIN = { makkah: 93, madinah: 88 };
