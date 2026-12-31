import { reactTranslations, type Language } from '../translations';
import { WEEKLY_TREND_DATA } from '../data/weeklyTrend';
import { LAST_TEN_NIGHT_MIN, MADINAH_BASE, MADINAH_RAMADAN, MAKKAH_RAMADAN } from '../data/crowdPatterns';
import { astDateParts, formatAst, hijriParts, prayerTimesFor, type City } from './prayer';

export interface CrowdNow {
  density: number;
  status: string;
  /** Saran untuk tawaf; hanya untuk Masjidil Haram. */
  advice?: string;
  ramadan: boolean;
}

const hourOf = (d: Date) => Number(formatAst(d).slice(0, 2));

/** Malam Ramadan ke berapa (1-30), 0 bila di luar Ramadan. Hari Hijriah berganti saat Maghrib. */
export function ramadanNight(city: City, now: Date): number {
  const maghrib = prayerTimesFor(city, now).find((p) => p.key === 'maghrib')!.time;
  const h = hijriParts(new Date(now.getTime() + (now >= maghrib ? 24 * 3600_000 : 0)));
  return h?.m === 9 ? h.d : 0;
}

/**
 * Perkiraan kepadatan pada waktu tertentu. Hari biasa: pola per jam disesuaikan dengan
 * hari dalam sepekan. Ramadan memakai polanya sendiri. Ini estimasi, bukan sensor langsung.
 */
export function crowdNow(city: City, now: Date, lang: Language): CrowdNow {
  const makkah = city === 'makkah';
  const hour = hourOf(now);
  const { weekday } = astDateParts(now);
  const night = ramadanNight(city, now);
  let density: number;
  let advice: string | undefined;

  if (night) {
    density = (makkah ? MAKKAH_RAMADAN : MADINAH_RAMADAN)[hour];
    const late = night >= 21 && (hour >= 22 || hour <= 4);
    if (late) density = Math.max(density, LAST_TEN_NIGHT_MIN[city]);
    if (weekday === 5 && (hour === 11 || hour === 12)) density = Math.max(density, 95);
    if (makkah) advice = ramadanAdvice(density, lang);
  } else {
    const day = WEEKLY_TREND_DATA[weekday];
    const avg = (d: typeof day) => (makkah ? d.makkahAvg : d.madinahAvg);
    const ratio = avg(day) / (WEEKLY_TREND_DATA.reduce((s, d) => s + avg(d), 0) / 7);
    if (makkah) {
      const hourly = reactTranslations[lang].hourly_crowd.find((h) => h.hour === hour)!;
      density = hourly.density * ratio;
      advice = hourly.advice;
    } else {
      density = MADINAH_BASE[hour] * ratio;
      // Jam berlangsungnya salat berjamaah mengikuti jadwal salat hari itu
      for (const p of prayerTimesFor(city, now)) {
        if (p.key !== 'sunrise' && hourOf(p.time) === hour) density = Math.max(density, day.madinahPrayers[p.key]);
      }
    }
  }
  density = Math.max(5, Math.min(100, Math.round(density)));
  return { density, status: statusFor(density, lang), advice, ramadan: night > 0 };
}

function ramadanAdvice(density: number, lang: Language): string {
  const en = lang === 'en';
  if (density >= 84) return en ? 'Ramadan peak: expect the ground Mataf to be full and access to be redirected' : 'Puncak Ramadan: mataf bawah biasanya penuh dan jalur masuk dialihkan';
  if (density >= 64) return en ? 'Fairly busy; in Ramadan, 08:00–15:00 is usually lighter' : 'Cukup ramai; saat Ramadan, pukul 08.00–15.00 biasanya lebih longgar';
  return en ? 'Among the lighter Ramadan hours; mind the heat and your fast' : 'Termasuk jam yang lebih longgar di Ramadan; jaga tenaga karena berpuasa';
}

export function statusFor(density: number, lang: Language): string {
  const id = density < 40 ? 'Lengang' : density < 60 ? 'Longgar' : density < 80 ? 'Sedang' : density < 92 ? 'Padat' : 'Puncak';
  const en = density < 40 ? 'Quiet' : density < 60 ? 'Light' : density < 80 ? 'Moderate' : density < 92 ? 'Busy' : 'Peak';
  return lang === 'en' ? en : id;
}
