import { reactTranslations, type Language } from '../translations';
import { WEEKLY_TREND_DATA } from '../data/weeklyTrend';
import { astDateParts, type City } from './prayer';

export interface CrowdNow {
  density: number;
  status: string;
  advice: string;
}

/**
 * Perkiraan kepadatan saat ini: pola per jam (Masjidil Haram) dikalikan
 * rasio hari ini terhadap rata-rata mingguan. Untuk Madinah dipakai rata-rata
 * harian Masjid Nabawi. Ini estimasi dari pola historis, bukan sensor langsung.
 */
export function crowdNow(city: City, now: Date, lang: Language): CrowdNow {
  const t = reactTranslations[lang];
  const hour = Number(now.toLocaleString('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', hour12: false })) % 24;
  const hourly = t.hourly_crowd.find((h) => h.hour === hour) ?? t.hourly_crowd[0];
  const { weekday } = astDateParts(now);
  const day = WEEKLY_TREND_DATA[weekday];
  const weekAvg = WEEKLY_TREND_DATA.reduce((s, d) => s + (city === 'makkah' ? d.makkahAvg : d.madinahAvg), 0) / 7;
  const dayAvg = city === 'makkah' ? day.makkahAvg : day.madinahAvg;
  const density = Math.max(5, Math.min(100, Math.round(hourly.density * (dayAvg / weekAvg))));
  return { density, status: statusFor(density, lang), advice: hourly.advice };
}

export function statusFor(density: number, lang: Language): string {
  const id = density < 40 ? 'Lengang' : density < 60 ? 'Longgar' : density < 80 ? 'Sedang' : density < 92 ? 'Padat' : 'Puncak';
  const en = density < 40 ? 'Quiet' : density < 60 ? 'Light' : density < 80 ? 'Moderate' : density < 92 ? 'Busy' : 'Peak';
  return lang === 'en' ? en : id;
}
