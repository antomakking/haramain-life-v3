import { CalculationMethod, Coordinates, PrayerTimes } from 'adhan';

export type City = 'makkah' | 'madinah';
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const CITY_COORDS: Record<City, [number, number]> = {
  makkah: [21.422487, 39.826206],
  madinah: [24.467215, 39.610885],
};

export const AST_TZ = 'Asia/Riyadh';

export interface PrayerEntry {
  key: PrayerKey;
  time: Date;
  /** "HH:MM" waktu Arab Saudi */
  label: string;
}

export function formatAst(date: Date): string {
  return date.toLocaleTimeString('en-GB', { timeZone: AST_TZ, hour: '2-digit', minute: '2-digit', hour12: false });
}

/** Tanggal kalender Arab Saudi (tahun, bulan 0-11, tanggal) untuk instan tertentu. */
export function astDateParts(now: Date): { y: number; m: number; d: number; weekday: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: AST_TZ,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    y: Number(get('year')),
    m: Number(get('month')) - 1,
    d: Number(get('day')),
    weekday: weekdays.indexOf(get('weekday')),
  };
}

/** Bulan Hijriah (1-12) menurut kalender Umm Al-Qura. */
const HIJRI_MONTHS = {
  id: ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'],
  en: ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah'],
};

/** Tanggal Hijriah (kalender Umm al-Qura, waktu Saudi), mis. "22 Jumadil Akhir 1448 H". */
export function hijriLabel(date: Date, lang: string, tz: string = AST_TZ, shiftDays = 0): string {
  try {
    if (shiftDays) date = new Date(date.getTime() + shiftDays * 86400000);
    // Ambil angka saja lalu pakai nama bulan sendiri: sebagian peramban (mis. Chrome Android
    // berbahasa Indonesia) menampilkan nama bulan Masehi dan akhiran "SM" untuk kalender Islam.
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: tz,
    }).formatToParts(date);
    const num = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
    const d = num('day');
    const m = num('month');
    const y = num('year');
    if (!d || !m || !y || m < 1 || m > 12) return '';
    const en = lang === 'en';
    return `${d} ${(en ? HIJRI_MONTHS.en : HIJRI_MONTHS.id)[m - 1]} ${y} ${en ? 'AH' : 'H'}`;
  } catch {
    return '';
  }
}

/** Tanggal & bulan Hijriah (Umm Al-Qura) hari AST tertentu, tanpa memperhitungkan pergantian saat Maghrib. */
export function hijriParts(date: Date): { d: number; m: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', timeZone: AST_TZ }).formatToParts(date);
    const num = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
    return num('day') && num('month') ? { d: num('day'), m: num('month') } : null;
  } catch {
    return null;
  }
}

/** Waktu shalat hari AST tertentu (metode Umm Al-Qura; Isya +120 menit saat Ramadhan). */
export function prayerTimesFor(city: City, now: Date, dayOffset = 0): PrayerEntry[] {
  const { y, m, d } = astDateParts(now);
  // adhan memakai komponen tanggal lokal; buat Date di tengah hari agar stabil lintas zona waktu
  const day = new Date(y, m, d + dayOffset, 12);
  const params = CalculationMethod.UmmAlQura();
  const pt = new PrayerTimes(new Coordinates(...CITY_COORDS[city]), day, params);
  let isha = pt.isha;
  if (hijriParts(pt.dhuhr)?.m === 9) {
    isha = new Date(pt.maghrib.getTime() + 120 * 60 * 1000);
  }
  const times: Record<PrayerKey, Date> = {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha,
  };
  return PRAYER_KEYS.map((key) => ({ key, time: times[key], label: formatAst(times[key]) }));
}

/** Shalat berikutnya (termasuk Subuh esok hari setelah Isya). */
export function nextPrayer(city: City, now: Date): PrayerEntry {
  const today = prayerTimesFor(city, now);
  const upcoming = today.find((p) => p.time.getTime() > now.getTime());
  if (upcoming) return upcoming;
  return prayerTimesFor(city, now, 1)[0];
}

/** Sisa waktu dalam jam & menit (dibulatkan ke atas per menit). */
export function remaining(target: Date, now: Date): { h: number; m: number } {
  const mins = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 60000));
  return { h: Math.floor(mins / 60), m: mins % 60 };
}

export function isFridayAst(now: Date): boolean {
  return astDateParts(now).weekday === 5;
}
